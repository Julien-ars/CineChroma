# CineChroma — notes pour Claude

Projet final de Julien Arsena (CPES Sciences des données, art et culture). Répondre en français.
Moteur de recherche de films, séries et animés par la couleur de leurs affiches.
Site statique (JavaScript sans framework), déployé par Vercel depuis la branche `main` : https://cinechroma.fr/

## Règles de travail
- Ne jamais modifier `films_part*.json` sans demande explicite.
- Ne rien affirmer sans mesure ou code lu ; dire quand on n'est pas sûr.
- Pas de changement de comportement du site sans l'annoncer. Un commit par thème, messages clairs.
- Ne pas pousser sur `main` sans demande.
- Le bot GitHub Actions pousse sur `main` chaque lundi (synchro TMDb) : faire `git pull` avant tout commit.
- Synchro du lundi (`scripts/sync_weekly.py`, 80 ajouts max) : films à l'affiche et à venir en France (sans minimum de votes, `region=FR`, 5 pages), puis tendances mondiales films + séries (50 votes TMDb min., un quart de la limite ; séries journal / talk-show / téléréalité / feuilleton exclues). Elle recharge entièrement les œuvres sorties ou ajoutées (`date_ajout`) depuis ≤ 60 jours, et les œuvres à venir.
- Pour tester en local : `python -m http.server 8000`. Ne pas utiliser `serve.py` pour de simples tests : son API réécrit les JSON.
- Sur le PC de Julien, la connexion coupe plusieurs gros téléchargements simultanés (ERR_CONNECTION_RESET), en local comme sur Vercel ; `curl` n'est pas touché. Les JSON sont donc chargés un par un avec 3 essais (`loadData`, `game.js`, `profile.js`) : ne pas revenir à `Promise.all`.

## Données
- `films_part1/2/3.json` : listes d'œuvres. Clé unique = (`id`, `type_media`) ; un film et une série peuvent partager un `id` TMDb.
- Affiches : `affiches_globales[]` avec `categorie` (`textless` | `origine` | `monde`), `affiche_w500`, `affiche_original`, `palette` (5 couleurs `{hex, weight}`, poids en %).
- Les chiffres changent chaque semaine : toujours re-mesurer. 16 234 œuvres / 99 252 affiches au 15/11 ; 16 247 / 99 347 au 30/11.
- Textless = affiche TMDb sans langue (`iso_639_1` vide). Palettes : MiniBatchKMeans k=5 en LAB (`scripts/pipeline_core.py`).

## Base en ligne (Supabase, projet `fibqurmgmgrnxmzutihc`, Francfort, offre gratuite)
- `supabase/schema.sql` = état installé sur le serveur : `recherche`, `fiche`, `fiches`, `palettes_proches`, `listes` (lecture publique), `importer_lot`, `retirer_oeuvres`, `empreintes` (clé secrète). Toute modification SQL se fait dans ce fichier ET sur le serveur.
- `app.js` : `state.remote = true` → recherche, fiches et palettes proches viennent du serveur ; les œuvres sont « légères » (`_light`) jusqu'à l'ouverture (`loadFilmDetails`). Repli automatique sur les JSON en cas de panne, et pour le filtre « Favoris ». `?source=fichiers` force les JSON.
- Les règles de couleur existent en double (SQL et `app.js`) : les changer des deux côtés. `game.js` lit `jeu.json`, `profile.js` la fonction `fiches`.
- Les JSON restent la source : `scripts/export_supabase.py` les envoie (workflow « Export vers Supabase », chaque jour et après la synchro). Secret GitHub : `SUPABASE_SECRET_KEY`, jamais dans le code.
- La clé publique a 6 s par requête (3 s avant le 22/12 : 3 à 11 % d'échecs sur les pics du serveur gratuit). Ne pas lancer plusieurs calculs en même temps au démarrage.

## Page Stats
- `stats.html` + `stats.js` + `stats.css` lisent `stats.json` (≈ 35 Ko), calculé par `scripts/build_stats.py` à partir des JSON et de l'historique git (ajouts récents). Recalculé par la synchro du lundi ; en local : `python scripts/build_stats.py` (≈ 40 s).
- Le même script écrit `compteurs.json` (œuvres, affiches) : `{oeuvres}` / `{affiches}` dans les textes traduits (`app.js`, `pages.js`) et `data-compte` dans le HTML. Ne plus écrire ces nombres en dur.
- Chaque œuvre compte pour 1 (partagée entre ses affiches). Neutres : chroma LAB < 12 ; teintes en tranches de 20°.

## Moteur (app.js)
- `colorDistance` = ΔE CIE76 en LAB. `getSingleColorScoreForPoster` → `getFilmMultiColorScore` (ET = produit des scores, OU = somme).
- Une couleur ne compte que si les couleurs de la palette proches d'elle couvrent au moins `CONFIG.MIN_COLOR_COVERAGE` = 10 % de l'affiche (depuis le 4/12).
- L'affiche montrée (`getMatchingPosterUrl`) est la meilleure du style préféré (sans texte) qui contient la couleur ; sinon la meilleure toutes catégories.
- `applyFiltersAndRender` filtre les œuvres. Le filtre de style d'affiche ne joue que sur l'affiche affichée (`getMatchingPosterUrl`).
- URL : `readURL` / `updateURL` (vers la ligne 4110). Paramètres `colors` (sans `#`), `tol`, `mode` (écrit seulement si `or`), `sort`. Défauts : ET, tolérance 30, tri par popularité ; tri par pertinence dès qu'une couleur est choisie (accueil, sélecteur, lien sans `sort`).
- Tris : `popularity`, `relevance`, `rating`, `recent` (déjà sorties), `upcoming` (sorties futures, la plus proche d'abord). Filtre de date en double (SQL `recherche` et `filterFilms`). Anciens liens : `sort=date` → `recent`, `sort=title` → popularité.
- Un lien avec recherche (`colors`, `q`, `genres`, `langs`) masque le hero d'accueil (`initLandingHero`).
- Références (tolérance 30, base de 16 249 œuvres, règle des 10 %) : `#0F7C8C` + `#E07B1A` → 1 395 œuvres / 2 254 affiches ; `#E50914` → 3 923 / 8 436. Avant la règle des 10 % (base du 15/11, chiffres du PDF MVP) : 2 626 / 4 514 et 6 488 / 16 104.

## Points connus
- Page Jeu : lit `jeu.json` (≈ 2 Mo compressé, première affiche + champs utiles), écrit par `scripts/build_jeu.py` via `build_stats.py` ; repli sur les 3 JSON. Page Profil : seulement les œuvres des favoris et collections, via la fonction SQL `fiches` (500 clés max) ; 3 JSON seulement pour convertir d'anciennes clés ou si la base ne répond pas. Base Supabase : 77 Mo sur 500 pour 16 256 œuvres.
- Comptes : Supabase Auth (email + mot de passe, vérification par email). `auth.js` (chargé avant `app.js` / `pages.js` / `profile.js`) gère session, inscription, connexion par email ou pseudo (Edge Function `connexion`, `supabase/functions/`), mot de passe oublié, suppression. Tables `profils`, `favoris`, `collections`, `collection_affiches` (RLS : chacun ses lignes). `cinechroma_user` / `_favorites` / `_collections` restent des copies locales ; connecté, la base fait foi. Sans compte : local seulement, versé dans le compte à la connexion.
- Clé d'affiche stable `movie_123:2` (`getFilmId` = type + id TMDb). Les anciennes clés titre_date sont converties quand la liste complète des œuvres est chargée (`CCAuth.migrerCles`).
- Mot de passe : 8 caractères, minuscule, majuscule, chiffre, symbole (`CCAuth.reglesMotDePasse`) ; même règle à régler dans Supabase > Auth > Providers > Email. Inscription : `email_disponible` refuse un email déjà inscrit dès l'étape 1.
- Modèles d'email (confirmation, mot de passe) : `supabase/emails/`, à coller dans Supabase > Authentication > Emails. Écran de bienvenue du profil : une fois par compte (`cinechroma_bienvenue_<id>`), dans les 3 jours suivant l'inscription.
- Emails d'Auth : SMTP par défaut de Supabase, qui n'envoie qu'aux membres de l'équipe du projet. Ajouter un SMTP (Brevo, Resend) avant d'ouvrir les inscriptions au public. URL du site et adresses de retour : Supabase > Authentication > URL Configuration.
- Propositions d'œuvres : « Proposer une œuvre » (compte requis) → table `propositions` via `proposer_oeuvre` (pas de doublon, 10/jour). L'admin (`profils.admin`, réglé à la main sur le serveur ; compte de Julien) tranche dans `admin.html`. Le workflow « Propositions acceptées » (chaque nuit 04:00 UTC ou à la main) lance `scripts/importer_propositions.py` : ajout aux JSON, publication, puis statut `ajoutee`/`echec` ; l'export Supabase suit.
- Le jeton TMDb est en clair dans `app.js`.
- Critère de réussite du MVP (moins de 15 s, ≥ 85 % de 10 testeurs) : pas encore mesuré.
