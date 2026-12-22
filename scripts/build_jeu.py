"""
CineChroma — build_jeu.py
Écrit jeu.json : la version allégée des œuvres pour la page Jeu (game.js), qui n'a besoin
que de la première affiche, de sa palette et de quelques champs. Évite de télécharger
les trois films_part*.json (≈ 110 Mo). Appelé par build_stats.py ; les JSON ne sont jamais modifiés.

Usage :
  python scripts/build_jeu.py
"""

import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from export_supabase import FICHIERS, RACINE

SORTIE = os.path.join(RACINE, "jeu.json")

# Même filtre que game.js : titres en écriture japonaise, chinoise ou coréenne écartés
CJK = re.compile(r"[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7af]")
# Seuls les studios qui servent aux univers du jeu (Disney, Marvel, DC) sont gardés
STUDIO_UTILE = re.compile(r"disney|marvel|dc comics|warner bros|^dc$", re.I)


def version_jeu(film):
    """Une œuvre des JSON -> sa version pour le jeu, ou None si elle n'y a pas sa place."""
    affiches = film.get("affiches") or film.get("affiches_globales") or []
    if not affiches:
        return None
    a = affiches[0]
    palette = a.get("palette") or []
    url = a.get("affiche_w500") or a.get("affiche_original") or ""
    if len(palette) != 5 or not url or CJK.search(film.get("titre") or film.get("titre_original") or ""):
        return None
    o = {
        "id": film["id"],
        "type_media": film.get("type_media") or ("tv" if film.get("est_serie") else "movie"),
        "titre": film.get("titre") or film.get("titre_original") or "",
        "realisateur": film.get("realisateur") or "",
        "date_sortie": film.get("date_sortie") or "",
        "genres": film.get("genres") or [],
        "popularite": round(float(film.get("popularite") or film.get("popularity") or 0), 2),
        "vote_count": int(film.get("vote_count") or film.get("nombre_votes") or 0),
        # nom du fichier TMDb (« /abc.jpg ») : game.js reconstruit les adresses w500 et original
        "affiche": "/" + url.rsplit("/", 1)[-1],
        "palette": [[p["hex"].lstrip("#").lower(), round(float(p.get("weight") or 20), 1)] for p in palette],
    }
    # titres traduits seulement s'ils diffèrent du titre (game.js retombe sur « titre »)
    for cle in ("titre_en", "titre_ja"):
        if film.get(cle) and film[cle] != o["titre"]:
            o[cle] = film[cle]
    if film.get("est_serie"):
        o["est_serie"] = True
    if film.get("est_anime"):
        o["est_anime"] = True
    studios = [s for s in (film.get("studios") or []) + (film.get("reseaux") or []) if STUDIO_UTILE.search(str(s))]
    if studios:
        o["studios"] = studios
    return o


def ecrire_jeu(films):
    jeu = [o for o in map(version_jeu, films) if o]
    with open(SORTIE, "w", encoding="utf-8") as f:
        json.dump(jeu, f, ensure_ascii=False, separators=(",", ":"))
        f.write("\n")
    print(f"jeu.json : {len(jeu)} œuvres, {os.path.getsize(SORTIE) // 1024} Ko")


if __name__ == "__main__":
    for flux in (sys.stdout, sys.stderr):
        if hasattr(flux, "reconfigure"):
            flux.reconfigure(encoding="utf-8")
    tous = []
    for chemin in FICHIERS:
        with open(chemin, encoding="utf-8") as f:
            tous += json.load(f)
    ecrire_jeu(tous)
