#!/usr/bin/env python3
"""
CineChroma — sync_weekly.py
Script de synchronisation hebdomadaire automatisée :
1. Intègre les nouveautés : films à l'affiche et à venir en France (sans minimum de votes),
   films et séries tendance / populaires dans le monde (50 votes TMDb au moins).
2. Actualise entièrement (résumés, affiches, palettes, notes) les œuvres récentes :
   sorties depuis <= days_window jours, à venir, ou ajoutées au site depuis <= days_window jours.
3. Actualise les données financières (box-office / recettes) des sorties récentes.
4. Équilibre et sauvegarde les fichiers partitionnés films_part1/2/3.json.
"""

import argparse
import datetime
import json
import os
import sys
from concurrent.futures import ThreadPoolExecutor

# Support UTF-8 sur Windows
if sys.stdout and hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')
if sys.stderr and hasattr(sys.stderr, 'reconfigure'):
    sys.stderr.reconfigure(encoding='utf-8')

# Import du moteur CineChroma
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, SCRIPT_DIR)

from pipeline_core import (
    load_database,
    save_database,
    get_tmdb_session,
    fetch_tmdb_movie_full,
    extract_improved_palette,
    select_textless_posters,
    select_origin_posters,
    select_world_posters,
    build_poster_object,
    fetch_tmdb_media_full
)


def _parse_date(date_str):
    try:
        y, m, d = [int(p) for p in str(date_str).split("-")[:3]]
        return datetime.date(y, m, d)
    except Exception:
        return None


def is_recently_added(film: dict, today: datetime.date, max_days: int) -> bool:
    """Œuvre ajoutée au site depuis <= max_days jours (champ date_ajout, écrit à l'ajout)."""
    d = _parse_date(film.get("date_ajout"))
    return d is not None and (today - d).days <= max_days


def is_film_in_window_for_poster_refresh(film: dict, today: datetime.date, max_days: int = 7) -> bool:
    """
    Une œuvre est éligible à l'actualisation complète (résumés, affiches, notes) si :
    - Sa date de sortie est dans le futur (film à venir), OU
    - Sa date de sortie est comprise entre (Aujourd'hui - max_days jours) et Aujourd'hui.
    Au-delà, seule la popularité est actualisée (étape 2).
    """
    date_str = film.get("date_sortie")
    if not date_str:
        return False
    try:
        parts = [int(p) for p in date_str.split("-")]
        if len(parts) < 3:
            return False
        rel_date = datetime.date(parts[0], parts[1], parts[2])
        days_since_release = (today - rel_date).days
        # Film à venir (days_since_release < 0) ou sorti il y a <= max_days
        return days_since_release <= max_days
    except Exception:
        return False


FR_MAX_PAGES = 5   # listes françaises : 20 œuvres par page
# Genres TV écartés : journal (10763), téléréalité (10764), feuilleton (10766), talk-show (10767)
GENRES_TV_EXCLUS = {10763, 10764, 10766, 10767}


def _collect(session, url, media_type, source, seen, out):
    """Ajoute à `out` les œuvres d'une liste TMDb (une page). Retourne le nombre total de pages."""
    try:
        resp = session.get(url, timeout=15, verify=False)
        if resp.status_code != 200:
            print(f"  ⚠️ {url} : HTTP {resp.status_code}")
            return 0
        data = resp.json()
        for m in data.get("results", []):
            mid = m.get("id")
            key = (mid, media_type)
            if not mid or key in seen or m.get("adult", False):
                continue
            if media_type == "tv" and GENRES_TV_EXCLUS & set(m.get("genre_ids") or []):
                continue
            seen.add(key)
            out.append({
                "id": mid,
                "title": m.get("title") or m.get("name") or m.get("original_title") or m.get("original_name"),
                "release_date": m.get("release_date") or m.get("first_air_date", ""),
                "popularity": m.get("popularity", 0),
                "vote_count": m.get("vote_count", 0),
                "vote_average": m.get("vote_average", 0),
                "media_type": media_type,
                "source": source,
            })
        return int(data.get("total_pages") or 1)
    except Exception as err:
        print(f"  ⚠️ Erreur liste {url} : {err}")
        return 0


def get_trending_movie_ids(session, limit: int = 40) -> list:
    """
    Nouveautés candidates, sans doublon (clé = id TMDb + type) :
    - source "fr"    : films à l'affiche et à venir en France (toutes les pages, FR_MAX_PAGES au plus) ;
    - source "monde" : films et séries tendance / populaires dans le monde (1re page).
    Les sorties françaises passent en premier ; dans chaque groupe, les plus populaires d'abord.
    """
    print("🌐 Récupération des sorties en France et des tendances mondiales depuis TMDb...")
    seen, fr, monde = set(), [], []

    base = "https://api.themoviedb.org/3"
    for liste in ("now_playing", "upcoming"):
        page, total = 1, 1
        while page <= min(total, FR_MAX_PAGES):
            total = _collect(session, f"{base}/movie/{liste}?language=fr-FR&region=FR&page={page}", "movie", "fr", seen, fr)
            page += 1

    for url, media_type in [
        (f"{base}/trending/movie/week?language=fr-FR", "movie"),
        (f"{base}/movie/now_playing?language=fr-FR&page=1", "movie"),
        (f"{base}/movie/popular?language=fr-FR&page=1", "movie"),
        (f"{base}/trending/tv/week?language=fr-FR", "tv"),
        (f"{base}/tv/popular?language=fr-FR&page=1", "tv"),
    ]:
        _collect(session, url, media_type, "monde", seen, monde)

    fr.sort(key=lambda x: x.get("popularity", 0), reverse=True)
    monde.sort(key=lambda x: x.get("popularity", 0), reverse=True)
    print(f"  📋 {len(fr)} sortie(s) en France, {len(monde)} œuvre(s) tendance dans le monde.")
    return fr + monde


def refresh_catalog_popularities(session, all_films: list, min_pop_threshold: float = 35.0, max_workers: int = 10) -> int:
    """
    Réactualise la popularité réelle, le nombre de votes et la note des œuvres
    du catalogue dont la popularité enregistrée est élevée (ou obsolète), évitant
    que d'anciens buzz temporaires restent figés en tête du site pendant des mois.
    """
    candidates = [
        f for f in all_films
        if float(f.get("popularite") or f.get("popularity") or 0) >= min_pop_threshold
    ]
    if not candidates:
        return 0

    print(f"  🔄 Réactualisation de {len(candidates)} œuvres à forte popularité du catalogue...")

    def update_one(film):
        mid = film.get("id")
        if not mid:
            return False
        is_tv = bool(film.get("est_serie") or film.get("est_anime") or film.get("type_media") == "tv")
        primary = "tv" if is_tv else "movie"
        fallback = "movie" if is_tv else "tv"

        url = f"https://api.themoviedb.org/3/{primary}/{mid}?language=fr-FR"
        try:
            resp = session.get(url, timeout=6, verify=False)
            if resp.status_code == 404:
                resp = session.get(f"https://api.themoviedb.org/3/{fallback}/{mid}?language=fr-FR", timeout=6, verify=False)
            if resp.status_code == 200:
                data = resp.json()
                new_pop = round(data.get("popularity", 0), 2)
                new_votes = data.get("vote_count", 0)
                new_note = round(data.get("vote_average", 0), 2)

                changed = False
                if new_pop > 0 and film.get("popularite") != new_pop:
                    film["popularite"] = new_pop
                    changed = True
                if new_votes > 0 and film.get("vote_count") != new_votes:
                    film["vote_count"] = new_votes
                    changed = True
                if new_note > 0 and film.get("note_moyenne") != new_note:
                    film["note_moyenne"] = new_note
                    changed = True
                return changed
        except Exception:
            pass
        return False

    updated_count = 0
    with ThreadPoolExecutor(max_workers=max_workers) as executor:
        for res in executor.map(update_one, candidates):
            if res:
                updated_count += 1

    return updated_count


def _is_empty(value) -> bool:
    return value is None or value == "" or value == [] or value == {} or value == 0


def refresh_recent_media(session, film: dict) -> list:
    """
    Recharge depuis TMDb toutes les données d'une œuvre récente (résumés, affiches,
    palettes, notes, bandes-annonces...) avec le même code que lors de son ajout
    (fetch_tmdb_media_full), puis fusionne : une valeur vide renvoyée par TMDb
    n'efface jamais une valeur déjà présente.
    Retourne la liste des champs modifiés (vide si rien n'a changé ou en cas d'échec).

    Remplace refresh_single_film_posters, qui repassait des affiches déjà construites
    dans build_poster_object : celle-ci renvoyait toujours None (file_path retiré),
    si bien qu'aucune affiche n'était jamais actualisée.
    """
    media_id = film.get("id")
    media_type = film.get("type_media") or ("tv" if film.get("est_serie") else "movie")
    if not media_id:
        return []
    try:
        fresh = fetch_tmdb_media_full(media_id, media_type, session=session)
    except Exception as err:
        print(f"  ⚠️ Erreur actualisation {media_type} {media_id} : {err}")
        return []
    if not fresh:
        return []

    changed = []
    for key, value in fresh.items():
        # date_sortie est conservée : avec le titre, elle sert de clé aux favoris côté site.
        if key in ("id", "type_media", "date_sortie") or _is_empty(value):
            continue
        if film.get(key) != value:
            film[key] = value
            changed.append(key)
    if "affiches_globales" in changed and "affiches" in film:
        film["affiches"] = film["affiches_globales"]
    return changed


def run_weekly_sync(max_new_films: int = 40, days_window: int = 60, dry_run: bool = False,
                    skip_new: bool = False, skip_refresh: bool = False):
    print("=" * 65)
    print("🎬 CINECHROMA — SYNCHRONISATION HEBDOMADAIRE AUTOMATISÉE")
    print(f"📅 Date : {datetime.date.today().isoformat()}")
    print(f"🎯 Limite nouveaux films : {max_new_films} | Fenêtre affiches : <= {days_window} jours")
    print("=" * 65)

    session = get_tmdb_session()
    all_films = load_database()
    existing_keys = {(f.get("id"), f.get("type_media") or ("tv" if f.get("est_serie") else "movie"))
                     for f in all_films if f.get("id")}
    today = datetime.date.today()

    # ─────────────────────────────────────────────────────────────
    # ÉTAPE 1 : Actualisation complète des œuvres récentes
    # (sorties depuis <= days_window jours ou à venir) : résumés, affiches, notes...
    # ─────────────────────────────────────────────────────────────
    refreshed_posters_count = 0
    refreshed_media_count = 0
    if not skip_refresh:
        print(f"\n🔍 [1/2] Actualisation des œuvres récentes (sorties ou ajoutées <= {days_window}j, ou à venir)...")
        # Sorties récentes ou à venir, et œuvres ajoutées récemment (ex. une série commencée
        # il y a des années : sa date de sortie est ancienne, mais TMDb peut encore se remplir)
        eligible_films = [f for f in all_films
                          if is_film_in_window_for_poster_refresh(f, today, days_window)
                          or is_recently_added(f, today, days_window)]
        print(f"  📌 {len(eligible_films)} œuvre(s) dans la fenêtre d'actualisation.")

        for idx, film in enumerate(eligible_films, 1):
            f_title = film.get("titre") or film.get("titre_original")
            f_date = film.get("date_sortie")
            print(f"  [{idx}/{len(eligible_films)}] Vérification : {f_title} ({f_date})")
            changed = refresh_recent_media(session, film)
            if changed:
                refreshed_media_count += 1
                if "affiches_globales" in changed:
                    refreshed_posters_count += 1
                print(f"    ✨ Mis à jour : {', '.join(changed)}")
    else:
        print("\n⏩ [1/2] Actualisation des affiches ignorée (--skip-refresh).")

    # ─────────────────────────────────────────────────────────────
    # ÉTAPE 2 : Découverte des nouveautés & Actualisation de popularité
    # ─────────────────────────────────────────────────────────────
    added_films_count = 0
    updated_pop_count = 0

    print(f"\n🚀 [2/2] Analyse des tendances TMDb & Actualisation des scores de popularité...")
    trending = get_trending_movie_ids(session, limit=100)

    # 2a. Mise à jour instantanée de la popularité pour les films du catalogue présents dans le Top TMDb
    # clé (id, type) : un film et une série peuvent partager un id TMDb
    film_id_map = {(f.get("id"), f.get("type_media") or ("tv" if f.get("est_serie") else "movie")): f
                   for f in all_films if f.get("id")}
    for m in trending:
        key = (m.get("id"), m.get("media_type"))
        if key in film_id_map:
            film = film_id_map[key]
            new_pop = round(m.get("popularity", 0), 2)
            new_votes = m.get("vote_count", 0)
            new_note = round(m.get("vote_average", 0), 2)
            if new_pop > 0:
                film["popularite"] = new_pop
                if new_votes > 0:
                    film["vote_count"] = new_votes
                if new_note > 0:
                    film["note_moyenne"] = new_note
                updated_pop_count += 1

    # 2b. Réactualisation des œuvres ayant une popularité élevée obsolète dans la base
    catalog_updated = refresh_catalog_popularities(session, all_films, min_pop_threshold=35.0)
    updated_pop_count += catalog_updated

    if updated_pop_count > 0:
        print(f"  📈 Scores de popularité actualisés au total pour {updated_pop_count} œuvre(s) du catalogue.")

    # 2c. Ajout des nouveautés (films et séries)
    #     Sorties en France : pas de minimum de votes (un film qui sort a encore peu de votes).
    #     Tendances mondiales : 50 votes TMDb au moins (MIN_VOTES_THRESHOLD).
    if not skip_new:
        from import_community_films import evaluate_quality_gate
        candidates = [m for m in trending if (m["id"], m["media_type"]) not in existing_keys]
        print(f"  📌 {len(candidates)} nouveauté(s) potentielle(s) trouvée(s) (limite: {max_new_films}).")
        # Les tendances mondiales (dont les séries) passent d'abord, avec un quart de la limite :
        # sinon, les sorties françaises, nombreuses, prendraient toutes les places.
        quota_monde = max(1, max_new_films // 4)
        monde = [m for m in candidates if m["source"] == "monde"]
        fr = [m for m in candidates if m["source"] == "fr"]
        ajoutes_monde = 0

        for m in monde + fr:
            if added_films_count >= max_new_films:
                break
            if m["source"] == "monde" and ajoutes_monde >= quota_monde:
                continue
            mid, mtype, mtitle = m["id"], m["media_type"], m["title"]
            print(f"\n  👉 [{added_films_count + 1}/{max_new_films}] {mtitle} ({mtype}, {m['source']}, ID {mid})...")

            is_valid, reason, _ = evaluate_quality_gate(session, mid, mtype,
                                                        min_votes=0 if m["source"] == "fr" else None)
            if not is_valid:
                print(f"    ⏩ Écarté ({reason}).")
                continue

            full = fetch_tmdb_media_full(mid, mtype, session=session)
            if full and full.get("affiches_globales"):
                full["date_ajout"] = today.isoformat()
                all_films.insert(0, full)
                existing_keys.add((mid, mtype))
                added_films_count += 1
                if m["source"] == "monde":
                    ajoutes_monde += 1
                print(f"    ✅ Ajouté ({len(full['affiches_globales'])} affiches).")
            else:
                print(f"    ⏩ Ignoré (pas d'affiches valides).")
    else:
        print("\n⏩ Ajout des nouveaux films ignoré (--skip-new).")

    # ─────────────────────────────────────────────────────────────
    # RÉCAPITULATIF & SAUVEGARDE
    # ─────────────────────────────────────────────────────────────
    print("\n" + "=" * 65)
    print("📊 BILAN DE LA SYNCHRONISATION :")
    print(f"  • Nouvelles œuvres ajoutées : {added_films_count}")
    print(f"  • Œuvres récentes actualisées : {refreshed_media_count} (dont affiches : {refreshed_posters_count})")
    print(f"  • Scores de popularité actualisés : {updated_pop_count}")
    print(f"  • Total films dans la base : {len(all_films)}")
    print("=" * 65)

    if (added_films_count > 0 or refreshed_media_count > 0 or updated_pop_count > 0) and not dry_run:
        save_database(all_films)
        print("\n🎉 Base de données mise à jour avec succès !")
    elif dry_run:
        print("\n🔍 Mode simulation (--dry-run) : aucune modification écrite sur le disque.")
    else:
        print("\n✨ Aucune modification nécessaire, la base est déjà à jour.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Synchronisation hebdomadaire CineChroma")
    parser.add_argument("--max-new-films", type=int, default=40, help="Nombre max de nouvelles œuvres à ajouter (défaut: 40)")
    parser.add_argument("--days-window", type=int, default=60, help="Fenêtre en jours pour actualiser les œuvres récentes : résumés, affiches, notes (défaut: 60)")
    parser.add_argument("--dry-run", action="store_true", help="Simuler l'exécution sans sauvegarder les JSON")
    parser.add_argument("--skip-new", action="store_true", help="Ne pas ajouter de nouveaux films")
    parser.add_argument("--skip-refresh", action="store_true", help="Ne pas actualiser les affiches des films récents")

    args = parser.parse_args()
    run_weekly_sync(
        max_new_films=args.max_new_films,
        days_window=args.days_window,
        dry_run=args.dry_run,
        skip_new=args.skip_new,
        skip_refresh=args.skip_refresh
    )
