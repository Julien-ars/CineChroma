# CineChroma — notes pour Claude

Projet final de Julien Arsena (CPES Sciences des données, art et culture). Répondre en français.
Moteur de recherche de films, séries et animés par la couleur de leurs affiches.
Site statique (JavaScript sans framework), déployé par Vercel depuis la branche `main` : https://cinechroma.vercel.app/

## Règles de travail
- Ne jamais modifier `films_part*.json` sans demande explicite.
- Ne rien affirmer sans mesure ou code lu ; dire quand on n'est pas sûr.
- Pas de changement de comportement du site sans l'annoncer. Un commit par thème, messages clairs.
- Ne pas pousser sur `main` sans demande.
- Le bot GitHub Actions pousse sur `main` chaque lundi (synchro TMDb) : faire `git pull` avant tout commit.
- Pour tester en local : `python -m http.server 8000`. Ne pas utiliser `serve.py` pour de simples tests : son API réécrit les JSON.
- Dans le navigateur intégré, le serveur local coupe parfois des transferts parallèles : recharger la page ou relancer `loadData()`.

## Données
- `films_part1/2/3.json` : listes d'œuvres. Clé unique = (`id`, `type_media`) ; un film et une série peuvent partager un `id` TMDb.
- Affiches : `affiches_globales[]` avec `categorie` (`textless` | `origine` | `monde`), `affiche_w500`, `affiche_original`, `palette` (5 couleurs `{hex, weight}`, poids en %).
- Les chiffres changent chaque semaine : toujours re-mesurer. 16 234 œuvres / 99 252 affiches au 15/11 ; 16 247 / 99 347 au 30/11.
- Textless = affiche TMDb sans langue (`iso_639_1` vide). Palettes : MiniBatchKMeans k=5 en LAB (`scripts/pipeline_core.py`).

## Moteur (app.js)
- `colorDistance` = ΔE CIE76 en LAB. `getSingleColorScoreForPoster` → `getFilmMultiColorScore` (ET = produit des scores, OU = somme).
- `applyFiltersAndRender` filtre les œuvres. Le filtre de style d'affiche ne joue que sur l'affiche affichée (`getMatchingPosterUrl`).
- URL : `readURL` / `updateURL` (vers la ligne 4060). Paramètres `colors` (sans `#`), `tol`, `mode` (écrit seulement si `or`). Défauts : ET, tolérance 30, tri par popularité.
- Un lien avec recherche (`colors`, `q`, `genres`, `langs`) masque le hero d'accueil (`initLandingHero`).
- Références (tolérance 30, base du 15/11) : `#0F7C8C` + `#E07B1A` → 2 626 œuvres / 4 514 affiches ; `#E50914` → 6 488 / 16 104.

## Points connus
- Les 3 JSON (106 Mo, ~19 Mo en brotli) sont téléchargés en entier au démarrage : ne passera pas à 100 000 œuvres.
- Comptes, favoris et collections : stockés uniquement dans le localStorage du navigateur.
- Le jeton TMDb est en clair dans `app.js`.
- Critère de réussite du MVP (moins de 15 s, ≥ 85 % de 10 testeurs) : pas encore mesuré.
