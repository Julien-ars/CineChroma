#!/usr/bin/env python3
"""
CineChroma — export_supabase.py
Envoie le contenu des films_part1/2/3.json vers Supabase (schéma : supabase/schema.sql).
Les JSON ne sont jamais modifiés. Seules les œuvres nouvelles ou changées sont envoyées.

Variables d'environnement :
  SUPABASE_URL         ex. https://xxxx.supabase.co
  SUPABASE_SECRET_KEY  clé secrète (jamais dans le code ni dans le dépôt)

Usage :
  python scripts/export_supabase.py --dry-run   # prépare et compte, n'envoie rien
  python scripts/export_supabase.py
"""

import argparse
import hashlib
import json
import math
import os
import re
import sys
import time
import unicodedata

for flux in (sys.stdout, sys.stderr):
    if hasattr(flux, "reconfigure"):
        flux.reconfigure(encoding="utf-8")

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FICHIERS = [os.path.join(RACINE, f"films_part{i}.json") for i in (1, 2, 3)]
TAILLE_LOT = 200
RETRAITS_MAX = 0.02  # au-delà de 2 % d'œuvres disparues, on s'arrête : les JSON sont sans doute incomplets

# Copie de GENRE_ALIASES (app.js)
GENRES = {
    "Drama": ["Drame"], "Comedy": ["Comédie"], "Family": ["Familial"], "Mystery": ["Mystère"],
    "Horror": ["Horreur"], "Fantasy": ["Fantastique"], "History": ["Histoire"], "War": ["Guerre"],
    "Adventure": ["Aventure"], "Documentary": ["Documentaire"], "Music": ["Musique"],
    "Science Fiction": ["Science-Fiction"], "TV Movie": ["Téléfilm"],
    "Sci-Fi & Fantasy": ["Science-Fiction", "Fantastique"], "Action & Adventure": ["Action", "Aventure"],
    "War & Politics": ["Guerre"], "Kids": ["Familial"], "Soap": ["Feuilleton"],
    "Reality": ["Télé-réalité"], "Talk": ["Talk-show"], "News": ["Actualités"],
}

# Champs rangés dans leurs propres colonnes, ou inutiles au site
HORS_DETAIL = {
    "id", "type_media", "titre", "titre_en", "titre_ja", "titre_original", "realisateur", "date_sortie",
    "langue_origine", "genres", "est_serie", "est_anime", "note_moyenne", "popularite",
    "affiches_globales", "affiches", "v2_complete", "statut_traitement", "affiches_valides",
}


def normaliser(texte):
    """normalizeStr (app.js)"""
    t = unicodedata.normalize("NFD", str(texte or "").lower())
    t = re.sub(r"[\u0300-\u036f]", "", t)
    return re.sub(r"[^a-z0-9]", " ", t).strip()


def hex_vers_lab(h):
    """rgbToLab (app.js)"""
    h = h.lstrip("#")
    r, g, b = (int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))
    r, g, b = (v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in (r, g, b))
    x = (r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.9505
    y = r * 0.2126 + g * 0.7152 + b * 0.0722
    z = (r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.0890
    x, y, z = (v ** (1 / 3) if v > 0.008856 else 7.787 * v + 16 / 116 for v in (x, y, z))
    return 116 * y - 16, 500 * (x - y), 200 * (y - z)


def score_popularite(pop, note, votes):
    """getFilmPopularityScore (app.js)"""
    if votes > 0:
        return pop + math.sqrt(votes) * max(0, note - 3.5) * 0.7
    for seuil, bonus in ((8.3, 160), (8.0, 110), (7.7, 60), (7.4, 25)):
        if note >= seuil:
            return pop + bonus
    return pop


def est_classique(annee, note, pop):
    """isFilmClassic (app.js)"""
    if not annee or annee > 2024:
        return False
    return (note >= 8.0
            or (annee >= 2000 and note >= 7.6 and (pop >= 15 or note >= 7.8))
            or (annee < 2000 and note >= 7.4)
            or (annee < 1980 and note >= 7.2))


def convertir(film):
    """Un film des JSON -> (ligne oeuvres, lignes affiches)"""
    note = float(film.get("note_moyenne") or 0)
    pop = float(film.get("popularite") or 0)
    votes = float(film.get("vote_count") or 0)
    date = film.get("date_sortie") or None
    type_media = film.get("type_media") or ("tv" if film.get("est_serie") else "movie")
    genres = list(dict.fromkeys(g for brut in film.get("genres") or [] for g in GENRES.get(brut, [brut])))
    langue = (film.get("langue_origine") or "").lower()

    oeuvre = {
        "id": film["id"], "type_media": type_media,
        "titre": film.get("titre") or film.get("titre_original") or "",
        "titre_en": film.get("titre_en"), "titre_ja": film.get("titre_ja"),
        "titre_original": film.get("titre_original"), "realisateur": film.get("realisateur"),
        "date_sortie": date, "langue": langue, "genres": genres,
        "est_serie": bool(film.get("est_serie")) or type_media == "tv",
        "est_anime": bool(film.get("est_anime")) or ("Animation" in genres and langue == "ja"),
        "est_classique": est_classique(int(date[:4]) if date else 0, note, pop),
        "note": note, "popularite": pop, "score_pop": score_popularite(pop, note, votes),
        "mots": " ".join(normaliser(film.get(c)) for c in ("titre", "titre_original", "realisateur")),
        "detail": {c: v for c, v in film.items() if c not in HORS_DETAIL},
    }

    affiches = []
    for position, a in enumerate(film.get("affiches_globales") or []):
        palette = a.get("palette") or []
        ligne = {
            "oeuvre_id": film["id"], "type_media": type_media, "position": position,
            "categorie": a.get("categorie") or a.get("type") or ("textless" if position == 0 else "monde"),
            "chemin": "/" + a["affiche_w500"].rsplit("/", 1)[-1],
            "hexs": ["#" + p["hex"].lstrip("#").upper() for p in palette],
        }
        for i, p in enumerate(palette[:5], 1):
            ligne[f"l{i}"], ligne[f"a{i}"], ligne[f"b{i}"] = hex_vers_lab(p["hex"])
            ligne[f"p{i}"] = p.get("weight") or 20
        affiches.append(ligne)

    contenu = json.dumps([oeuvre, affiches], sort_keys=True, ensure_ascii=False)
    oeuvre["empreinte"] = hashlib.md5(contenu.encode()).hexdigest()
    return oeuvre, affiches


def charger():
    films = []
    for chemin in FICHIERS:
        with open(chemin, encoding="utf-8") as f:
            films += json.load(f)
    return [convertir(f) for f in films]


def lots(lignes):
    for i in range(0, len(lignes), TAILLE_LOT):
        morceau = lignes[i:i + TAILLE_LOT]
        yield {"p_oeuvres": [o for o, _ in morceau], "p_affiches": [a for _, liste in morceau for a in liste]}


def main():
    args = argparse.ArgumentParser(description="Envoie les données CineChroma vers Supabase")
    args.add_argument("--dry-run", action="store_true", help="prépare et compte, sans rien envoyer")
    args = args.parse_args()

    lignes = charger()
    print(f"{len(lignes)} œuvres, {sum(len(a) for _, a in lignes)} affiches préparées.")
    if args.dry_run:
        return 0

    url = os.environ.get("SUPABASE_URL", "").rstrip("/")
    cle = os.environ.get("SUPABASE_SECRET_KEY", "")
    if not url or not cle:
        print("SUPABASE_URL et SUPABASE_SECRET_KEY doivent être définies.", file=sys.stderr)
        return 1

    import requests
    session = requests.Session()
    session.headers.update({"apikey": cle, "Content-Type": "application/json"})
    if cle.startswith("eyJ"):  # ancien format de clé (service_role), qui exige aussi cet en-tête
        session.headers["Authorization"] = f"Bearer {cle}"

    def appeler(fonction, corps):
        for essai in range(1, 4):
            try:
                r = session.post(f"{url}/rest/v1/rpc/{fonction}", data=json.dumps(corps).encode(), timeout=120)
                if r.ok:
                    return r.json()
                erreur = f"HTTP {r.status_code} : {r.text[:300]}"
                if r.status_code < 500 and r.status_code != 429:
                    break
            except requests.RequestException as e:
                erreur = type(e).__name__
            if essai < 3:
                time.sleep(2 * essai)
        raise SystemExit(f"Échec de {fonction} — {erreur}")

    en_ligne = appeler("empreintes", {})
    ici = {f"{o['type_media']}:{o['id']}": o["empreinte"] for o, _ in lignes}
    a_envoyer = [(o, a) for o, a in lignes if en_ligne.get(f"{o['type_media']}:{o['id']}") != o["empreinte"]]
    a_retirer = [c for c in en_ligne if c not in ici]
    if en_ligne and len(a_retirer) > RETRAITS_MAX * len(en_ligne):
        raise SystemExit(f"Arrêt : {len(a_retirer)} œuvres seraient retirées. Vérifier les JSON.")

    print(f"{len(a_envoyer)} à envoyer, {len(a_retirer)} à retirer.")
    envoyees = 0
    for lot in lots(a_envoyer):
        envoyees += appeler("importer_lot", lot)
        print(f"  {envoyees}/{len(a_envoyer)}")
    if a_retirer:
        appeler("retirer_oeuvres", {"p_cles": a_retirer})

    total = len(appeler("empreintes", {}))
    if total != len(ici):
        raise SystemExit(f"Incohérence : {total} œuvres en ligne, {len(ici)} attendues.")
    print(f"Terminé : {total} œuvres en ligne.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
