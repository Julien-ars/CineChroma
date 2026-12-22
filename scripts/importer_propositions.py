#!/usr/bin/env python3
"""
CineChroma — importer_propositions.py
Ajoute à la base (films_part*.json) les œuvres proposées par les membres et
acceptées par l'administrateur (page admin.html, table Supabase « propositions »).

Deux temps, pour ne jamais marquer « ajoutée » une œuvre qui n'a pas été publiée :
  python scripts/importer_propositions.py importer --sortie resultats.json
      lit les propositions acceptées, calcule fiches et palettes (pipeline_core),
      enregistre les JSON et écrit le résultat de chaque proposition ;
  python scripts/importer_propositions.py marquer --sortie resultats.json
      après le push : passe chaque proposition en « ajoutee » ou « echec ».

Variables : SUPABASE_URL, SUPABASE_SECRET_KEY (jamais dans le code), TMDB_BEARER_TOKEN.
"""

import argparse
import json
import os
import datetime
import sys

if sys.stdout and hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

MAX_PAR_PASSAGE = 20


def session_supabase():
    import requests
    url = os.environ.get("SUPABASE_URL", "").rstrip("/")
    cle = os.environ.get("SUPABASE_SECRET_KEY", "")
    if not url or not cle:
        sys.exit("SUPABASE_URL et SUPABASE_SECRET_KEY doivent être définies.")
    s = requests.Session()
    s.headers.update({"apikey": cle, "Content-Type": "application/json"})
    if cle.startswith("eyJ"):  # ancien format de clé (service_role)
        s.headers["Authorization"] = f"Bearer {cle}"
    return s, url


def importer(sortie):
    from pipeline_core import fetch_tmdb_media_full, get_tmdb_session, load_database, save_database

    sb, url = session_supabase()
    r = sb.get(f"{url}/rest/v1/propositions", params={
        "select": "id,tmdb_id,type_media,titre", "statut": "eq.acceptee",
        "order": "traite_le.asc", "limit": str(MAX_PAR_PASSAGE)}, timeout=60)
    r.raise_for_status()
    propositions = r.json()
    print(f"📬 {len(propositions)} proposition(s) acceptée(s) à traiter.")
    resultats = []
    if not propositions:
        json.dump(resultats, open(sortie, "w", encoding="utf-8"))
        return

    films = load_database()
    presentes = {(f.get("id"), f.get("type_media", "movie")) for f in films}
    tmdb = get_tmdb_session()
    ajoutes = 0
    for p in propositions:
        cle = (p["tmdb_id"], p["type_media"])
        print(f"\n🎬 {p['titre']} ({p['type_media']} {p['tmdb_id']})")
        if cle in presentes:
            print("   ℹ️ Déjà dans la base.")
            resultats.append({"id": p["id"], "statut": "ajoutee"})
            continue
        try:
            oeuvre = fetch_tmdb_media_full(p["tmdb_id"], p["type_media"], tmdb)
        except Exception as e:  # œuvre retirée de TMDb, panne réseau…
            print(f"   ❌ {e}")
            oeuvre = None
        if oeuvre and oeuvre.get("affiches_globales"):
            oeuvre["date_ajout"] = datetime.date.today().isoformat()   # revue par la synchro pendant 60 jours
            films.insert(0, oeuvre)   # comme la synchro du lundi
            presentes.add(cle)
            ajoutes += 1
            resultats.append({"id": p["id"], "statut": "ajoutee"})
            print(f"   ✅ Ajoutée ({len(oeuvre['affiches_globales'])} affiches).")
        else:
            resultats.append({"id": p["id"], "statut": "echec"})
            print("   ❌ Impossible à ajouter (introuvable ou sans affiche exploitable).")

    if ajoutes:
        save_database(films)
    json.dump(resultats, open(sortie, "w", encoding="utf-8"))
    print(f"\n🎉 {ajoutes} œuvre(s) ajoutée(s), {sum(r['statut'] == 'echec' for r in resultats)} échec(s).")


def marquer(sortie):
    if not os.path.exists(sortie):
        print("Aucun résultat à enregistrer.")
        return
    resultats = json.load(open(sortie, encoding="utf-8"))
    sb, url = session_supabase()
    for r in resultats:
        # seulement si elle est toujours « acceptee » (l'admin a pu annuler entre-temps)
        rep = sb.patch(f"{url}/rest/v1/propositions",
                       params={"id": f"eq.{r['id']}", "statut": "eq.acceptee"},
                       data=json.dumps({"statut": r["statut"]}), timeout=60)
        rep.raise_for_status()
    print(f"✅ {len(resultats)} proposition(s) mise(s) à jour.")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("etape", choices=["importer", "marquer"])
    ap.add_argument("--sortie", default="propositions_resultats.json")
    a = ap.parse_args()
    (importer if a.etape == "importer" else marquer)(a.sortie)


if __name__ == "__main__":
    main()
