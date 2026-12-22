"""
CineChroma — build_stats.py
Calcule les statistiques de la page « Stats » (stats.html) à partir des films_part*.json
et de l'historique git (ajouts récents). Écrit stats.json, petit fichier lu par stats.js,
compteurs.json et jeu.json (page Jeu, voir build_jeu.py).
Les JSON ne sont jamais modifiés.

Usage :
  python scripts/build_stats.py
"""

import json
import math
import os
import subprocess
import sys
from collections import Counter, defaultdict
from datetime import date, datetime, timedelta, timezone

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from export_supabase import FICHIERS, RACINE, convertir, hex_vers_lab  # mêmes règles que la base en ligne
from build_jeu import ecrire_jeu  # jeu.json, version allégée pour la page Jeu

for flux in (sys.stdout, sys.stderr):
    if hasattr(flux, "reconfigure"):
        flux.reconfigure(encoding="utf-8")

SORTIE = os.path.join(RACINE, "stats.json")
COMPTEURS = os.path.join(RACINE, "compteurs.json")   # minuscule, lu par l'accueil et « À propos »
NOMS_JSON = [os.path.basename(f) for f in FICHIERS]
SEMAINES_AJOUTS = 12        # historique des ajouts montré
DERNIERS_AJOUTS = 12        # œuvres récentes montrées avec leur affiche
MIN_DECENNIE = 40           # œuvres minimum pour montrer une décennie
NB_GENRES = 14
NB_LANGUES = 8
POP_RECORDS = 4000          # records choisis parmi les œuvres les plus populaires (reconnaissables)

# ── Couleurs ───────────────────────────────────────────────────────────

SEUIL_NEUTRE = 12           # chroma LAB en dessous : couleur neutre (noir, gris, blanc)
NB_TEINTES = 18             # tranches de 20°
NEUTRES = [(20, "Noirs"), (40, "Gris foncés"), (60, "Gris"), (80, "Gris clairs"), (101, "Blancs")]


def lab_vers_hex(l, a, b):
    y = (l + 16) / 116
    x, z = a / 500 + y, y - b / 200
    x, y, z = (v ** 3 if v ** 3 > 0.008856 else (v - 16 / 116) / 7.787 for v in (x, y, z))
    x, z = x * 0.9505, z * 1.0890
    r = x * 3.2406 + y * -1.5372 + z * -0.4986
    g = x * -0.9689 + y * 1.8758 + z * 0.0415
    bl = x * 0.0557 + y * -0.2040 + z * 1.0570
    out = []
    for v in (r, g, bl):
        v = 1.055 * v ** (1 / 2.4) - 0.055 if v > 0.0031308 else 12.92 * v
        out.append(max(0, min(255, round(v * 255))))
    return "#%02x%02x%02x" % tuple(out)


_cache_lab = {}


def lab(h):
    if h not in _cache_lab:
        _cache_lab[h] = hex_vers_lab(h)
    return _cache_lab[h]


def tranche(l, a, b):
    """Numéro de tranche : 0..17 teintes (depuis le rouge), 18..22 neutres (du noir au blanc)"""
    c = math.hypot(a, b)
    if c < SEUIL_NEUTRE:
        return NB_TEINTES + next(i for i, (lim, _) in enumerate(NEUTRES) if l < lim)
    h = (math.degrees(math.atan2(b, a)) - 10) % 360   # 10° : le rouge pur au début de la 1re tranche
    return int(h // (360 / NB_TEINTES))


class Spectre:
    """Accumule des couleurs pondérées : part de chaque tranche, couleur moyenne de chaque tranche,
    luminosité et saturation moyennes."""

    def __init__(self):
        self.poids = [0.0] * (NB_TEINTES + len(NEUTRES))
        self.somme = [[0.0, 0.0, 0.0] for _ in self.poids]
        self.total = self.l = self.c = self.vif = 0.0
        self.labs = [0.0, 0.0, 0.0]
        # nuances de chaque tranche : sous-paliers de saturation (teintes) ou de luminosité (neutres)
        self.paliers = [defaultdict(lambda: [0.0, 0.0, 0.0, 0.0]) for _ in self.poids]

    def ajouter(self, palette, poids_oeuvre=1.0):
        tot = sum(float(p.get("weight") or 0) for p in palette) or 1
        for p in palette:
            w = float(p.get("weight") or 0) / tot * poids_oeuvre
            if w <= 0:
                continue
            l, a, b = lab(p["hex"])
            k = tranche(l, a, b)
            self.poids[k] += w
            c = math.hypot(a, b)
            pal = self.paliers[k][int(c // 4) if k < NB_TEINTES else int(l // 2)]
            pal[0] += w
            pal[1] += l * w
            pal[2] += a * w
            pal[3] += b * w
            for i, v in enumerate((l, a, b)):
                self.somme[k][i] += v * w
                self.labs[i] += v * w
            self.total += w
            self.l += l * w
            self.c += c * w
            self.vif += w if c >= 40 else 0

    def nuances(self, k):
        """Couleurs réelles de la tranche aux 10e, 50e et 90e centiles (du plus terne au plus vif,
        ou du plus sombre au plus clair pour les neutres)"""
        paliers = sorted(self.paliers[k].items())
        total = sum(p[0] for _, p in paliers)
        out, cumul, i = [], 0.0, 0
        for q in (0.1, 0.5, 0.9):
            while i < len(paliers) - 1 and cumul + paliers[i][1][0] < q * total:
                cumul += paliers[i][1][0]
                i += 1
            w, l, a, b = paliers[i][1]
            out.append(lab_vers_hex(l / w, a / w, b / w))
        return out

    def resume(self):
        t = self.total or 1
        bandes = []
        for k, w in enumerate(self.poids):
            if w / t < 0.002:
                continue
            s = self.somme[k]
            bandes.append({"k": k, "part": round(w / t * 100, 2), "hex": lab_vers_hex(s[0] / w, s[1] / w, s[2] / w),
                           "nuances": self.nuances(k)})
        return {
            "bandes": bandes,
            "luminosite": round(self.l / t, 1),
            "saturation": round(self.c / t, 1),
            "vives": round(self.vif / t * 100, 1),
            "moyenne": lab_vers_hex(*(v / t for v in self.labs)),
        }


# ── Données ────────────────────────────────────────────────────────────

def charger(rev=None):
    films = []
    for nom, chemin in zip(NOMS_JSON, FICHIERS):
        if rev is None:
            with open(chemin, encoding="utf-8") as f:
                films += json.load(f)
        else:
            brut = subprocess.run(["git", "show", f"{rev}:{nom}"], cwd=RACINE, capture_output=True, check=True).stdout
            films += json.loads(brut)
    return films


def cle(film):
    return f"{film.get('type_media') or ('tv' if film.get('est_serie') else 'movie')}:{film['id']}"


def miniature(film, a=None):
    a = a or (film.get("affiches_globales") or [{}])[0]
    url = a.get("affiche_w500") or ""
    return url.replace("/w500/", "/w185/")


def titre(o):
    return o["titre"] or o["titre_original"] or ""


def ajouts_recents(actuels):
    """Ajouts semaine par semaine d'après l'historique git des JSON"""
    depuis = (date.today() - timedelta(weeks=SEMAINES_AJOUTS)).isoformat()
    log = subprocess.run(["git", "log", "--first-parent", "--format=%H %cI", f"--since={depuis}", "--", *NOMS_JSON],
                         cwd=RACINE, capture_output=True, text=True, check=True).stdout.split()
    revs = list(zip(log[0::2], log[1::2]))[::-1]          # du plus ancien au plus récent
    if revs:
        base = subprocess.run(["git", "rev-parse", f"{revs[0][0]}~1"], cwd=RACINE, capture_output=True, text=True).stdout.strip()
        avant = {cle(f) for f in charger(base)} if base else set()
    else:
        avant = {cle(f) for f in charger("HEAD")}
    # la synchro du lundi lance ce script avant d'enregistrer ses ajouts : les fichiers
    # actuels comptent comme une mise à jour du jour s'ils diffèrent du dernier commit
    etapes = [(rev, quand) for rev, quand in revs] + [(None, datetime.now(timezone.utc).isoformat())]
    par_jour, nouveaux = [], []
    for rev, quand in etapes:
        cles = set(actuels) if rev is None else {cle(f) for f in charger(rev)}
        if rev is None and cles == avant:
            break
        ajout = cles - avant
        jour = quand[:10]
        par_jour.append({"date": jour, "n": len(ajout)})
        nouveaux += [(jour, k) for k in ajout]
        avant = cles
        print(f"  {jour} : +{len(ajout)}")
    # œuvres encore présentes aujourd'hui, les plus récentes d'abord, puis les plus populaires
    recents = []
    for jour, k in sorted(nouveaux, key=lambda x: (x[0], actuels[x[1]][1]["score_pop"] if x[1] in actuels else 0), reverse=True):
        if k in actuels and len(recents) < DERNIERS_AJOUTS:
            film, o = actuels[k]
            recents.append({"titre": titre(o), "annee": (o["date_sortie"] or "")[:4], "ajout": jour,
                            "type": "anime" if o["est_anime"] else ("serie" if o["est_serie"] else "film"),
                            "img": miniature(film)})
    return par_jour, recents


def en_vrac(fiches, realisateurs, mois):
    """Petits faits amusants. « Connues » = les œuvres les plus populaires, pour des records reconnaissables."""
    fiches.sort(key=lambda x: -x[0])
    connues = fiches[:POP_RECORDS]
    films = [(o, f) for _, o, f in fiches if not o["est_serie"]]
    def oeuvre(o, f, valeur):
        return {"titre": titre(o), "annee": (o["date_sortie"] or "")[:4], "img": miniature(f), "valeur": valeur}
    def maxi(liste, champ, filtre=lambda o, f: True):
        ok = [(o, f) for o, f in liste if filtre(o, f) and (f.get(champ) or 0) > 0]
        if not ok:
            return None
        o, f = max(ok, key=lambda x: x[1].get(champ) or 0)
        return oeuvre(o, f, f.get(champ))
    durees = [f.get("duree_minutes") for o, f in films if (f.get("duree_minutes") or 0) > 0]
    datees = [(o, f) for _, o, f in fiches if o["date_sortie"]]
    o0, f0 = min(datees, key=lambda x: x[0]["date_sortie"])
    connus_films = [(o, f) for _, o, f in connues if not o["est_serie"]]
    series = [(o, f) for _, o, f in fiches if o["est_serie"]]
    return {
        "marathon_minutes": sum(durees),
        "nb_films_duree": len(durees),
        "duree_moyenne": round(sum(durees) / len(durees)) if durees else 0,
        "plus_long": maxi(connus_films, "duree_minutes"),
        "plus_ancien": oeuvre(o0, f0, o0["date_sortie"]),
        "budget": maxi(films, "budget"),
        "recettes": maxi(films, "revenue"),
        "recettes_total": sum(f.get("revenue") or 0 for o, f in films),
        "episodes": maxi(series, "nombre_episodes"),
        "realisateurs": realisateurs.most_common(5),
        "mois": [mois[m] for m in range(1, 13)],
    }


def main():
    films = charger()
    print(f"{len(films)} œuvres")
    actuels, spectre_total = {}, Spectre()
    decennies, genres, langues = defaultdict(Spectre), defaultdict(Spectre), defaultdict(Spectre)
    n_dec, n_genre, n_langue = Counter(), Counter(), Counter()
    categories, n_types = Counter(), Counter()
    nb_affiches, annees = 0, []
    candidats = []
    par_annee, mois = Counter(), Counter()
    realisateurs = Counter()
    fiches = []   # (score_pop, œuvre, film) pour les « en vrac »

    for film in films:
        o, lignes = convertir(film)
        actuels[cle(film)] = (film, o)
        affiches = film.get("affiches_globales") or []
        nb_affiches += len(affiches)
        for ligne in lignes:
            categories[ligne["categorie"]] += 1
        n_types["anime" if o["est_anime"] else ("serie" if o["est_serie"] else "film")] += 1
        palettes = [a.get("palette") or [] for a in affiches if a.get("palette")]
        if not palettes:
            continue
        annee = int(o["date_sortie"][:4]) if o["date_sortie"] else 0
        # chaque œuvre compte pour 1, partagée entre ses affiches
        part = 1 / len(palettes)
        for p in palettes:
            spectre_total.ajouter(p, part)
            if annee:
                decennies[annee // 10 * 10].ajouter(p, part)
            for g in o["genres"]:
                genres[g].ajouter(p, part)
            if o["langue"]:
                langues[o["langue"]].ajouter(p, part)
        fiches.append((o["score_pop"], o, film))
        if o["date_sortie"] and len(o["date_sortie"]) >= 7:
            mois[int(o["date_sortie"][5:7])] += 1
        if not o["est_serie"]:
            for nom in (o["realisateur"] or "").split(","):
                if nom.strip() and nom.strip().lower() not in ("inconnu", "unknown"):
                    realisateurs[nom.strip()] += 1
        if annee:
            par_annee[annee] += 1
            annees.append(annee)
            n_dec[annee // 10 * 10] += 1
        for g in o["genres"]:
            n_genre[g] += 1
        if o["langue"]:
            n_langue[o["langue"]] += 1
        # première affiche = celle de la galerie par défaut (sans texte si elle existe)
        a0 = affiches[0]
        s = Spectre()
        s.ajouter(a0.get("palette") or [])
        r = s.resume()
        dominante = max(float(p.get("weight") or 0) for p in a0.get("palette") or [{"weight": 0}])
        candidats.append((o["score_pop"], {"titre": titre(o), "annee": str(annee or ""), "img": miniature(film, a0),
                                           "palette": [p["hex"] for p in a0.get("palette") or []],
                                           "l": r["luminosite"], "c": r["saturation"], "dom": dominante,
                                           "n": len(affiches)}))

    # records parmi les œuvres populaires
    candidats.sort(key=lambda x: -x[0])
    pop = [c for _, c in candidats[:POP_RECORDS]]
    def record(cle_tri, inverse, valeur, unite):
        c = sorted(pop, key=lambda x: x[cle_tri], reverse=inverse)[0]
        return {**{k: c[k] for k in ("titre", "annee", "img", "palette")}, "valeur": valeur(c), "unite": unite}
    records = {
        "sombre": record("l", False, lambda c: round(c["l"]), "luminosité"),
        "claire": record("l", True, lambda c: round(c["l"]), "luminosité"),
        "vive": record("c", True, lambda c: round(c["c"]), "saturation"),
        "mono": record("dom", True, lambda c: round(c["dom"]), "% d'une seule couleur"),
    }

    vrac = en_vrac(fiches, realisateurs, mois)

    print("Ajouts récents (historique git) :")
    par_jour, recents = ajouts_recents(actuels)

    stats = {
        "maj": datetime.now(timezone.utc).strftime("%Y-%m-%d"),
        "chiffres": {
            "oeuvres": len(films), "affiches": nb_affiches, "couleurs": nb_affiches * 5,
            "films": n_types["film"], "series": n_types["serie"], "animes": n_types["anime"],
            "langues": len(n_langue), "genres": len(n_genre),
            "plus_ancienne": min(annees) if annees else None, "plus_recente": max(annees) if annees else None,
            "sans_texte": categories["textless"], "origine": categories["origine"], "monde": categories["monde"],
        },
        "tranches": [f"{i * 20 + 10}°" for i in range(NB_TEINTES)] + [nom for _, nom in NEUTRES],
        "spectre": spectre_total.resume(),
        "decennies": [{"decennie": d, "n": n_dec[d], **decennies[d].resume()}
                      for d in sorted(decennies) if n_dec[d] >= MIN_DECENNIE],
        "genres": sorted(({"nom": g, "n": n, **genres[g].resume()} for g, n in n_genre.most_common(NB_GENRES)),
                         key=lambda x: x["luminosite"]),
        "langues": [{"code": l, "n": n, **langues[l].resume()} for l, n in n_langue.most_common(NB_LANGUES)],
        "records": records,
        "par_annee": [[a, par_annee[a]] for a in range(min(par_annee), max(par_annee) + 1)] if par_annee else [],
        "vrac": vrac,
        "ajouts": {"par_maj": par_jour, "recents": recents},
    }
    with open(SORTIE, "w", encoding="utf-8") as f:
        json.dump(stats, f, ensure_ascii=False, separators=(",", ":"))
    print(f"stats.json : {os.path.getsize(SORTIE) // 1024} Ko")
    with open(COMPTEURS, "w", encoding="utf-8") as f:
        json.dump({k: stats["chiffres"][k] for k in ("oeuvres", "affiches")}, f)
        f.write("\n")
    ecrire_jeu(films)


if __name__ == "__main__":
    main()
