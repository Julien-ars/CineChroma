/**
 * CineChroma — pages.js (Upgraded Lightweight Script for Sub-pages)
 * Handles theme toggles, detailed translation updates, user profile status,
 * Formspree submissions, and 4-tab routing logic.
 */

'use strict';

const I18N = {
  fr: {
    ab_lead: 'CineChroma range les affiches de films, séries et animés selon leurs couleurs. Choisissez une teinte : le site vous montre les affiches qui la contiennent.',
    ab_counts: '{affiches} affiches · {oeuvres} œuvres · 5 couleurs par affiche',
    ab_cta: 'Ouvrir le site →',
    ab_video_title: 'Le site en une minute',
    ab_try_label: 'Essayez ici',
    ab_try_intro: 'Touchez une ou plusieurs couleurs : ce sont les vrais résultats du site, en direct.',
    ab_try_pick: 'Couleurs · 3 au plus ici',
    ab_try_custom: 'Autre couleur',
    ab_try_image: 'Depuis une image',
    ab_try_image_note: 'Le site tire trois couleurs de votre image. Elle est analysée sur votre appareil et n\'est envoyée nulle part.',
    ab_try_tol: 'Précision',
    ab_try_strict: 'stricte',
    ab_try_loose: 'large',
    ab_try_and: 'Toutes les couleurs',
    ab_try_or: 'Au moins une',
    ab_try_count: '{n} œuvres',
    ab_try_count_one: '1 œuvre',
    ab_try_none: 'Aucune œuvre : élargissez la précision.',
    ab_try_loading: 'Recherche…',
    ab_try_error: 'Le serveur ne répond pas pour l\'instant.',
    ab_try_retry: 'Réessayer',
    ab_try_choose: 'Choisissez au moins une couleur.',
    ab_try_share: 'Lien de cette recherche',
    ab_try_copy: 'Copier',
    ab_try_copied: 'Copié',
    ab_try_all: 'Voir tous les résultats →',
    ab_try_share_note: 'L\'adresse garde les couleurs et la précision : envoyez-la, on verra les mêmes affiches.',
    ab_how_label: 'Comment ça marche',
    ab_how1_t: 'Les affiches',
    ab_how1_d: 'Elles viennent de TMDb, une base de cinéma collaborative. Chaque œuvre en a plusieurs : sans texte, dans sa langue d\'origine et ses versions du monde entier. Un robot met la base à jour chaque lundi.',
    ab_how2_t: 'Cinq couleurs par affiche',
    ab_how2_d: 'Chaque affiche est réduite à ses cinq couleurs dominantes, avec la part de l\'image qu\'elles occupent. Le calcul (méthode des k-moyennes) se fait dans l\'espace CIELAB, où l\'écart entre deux couleurs suit ce que perçoit l\'œil.',
    ab_how3_t: 'La recherche',
    ab_how3_d: 'Une affiche répond à une couleur quand des teintes proches couvrent au moins 10 % de sa surface. La « précision » règle ce qui compte comme proche. Avec plusieurs couleurs, l\'affiche doit toutes les contenir, ou au moins une si vous le choisissez.',
    ab_lab_title: 'Sous le capot',
    ab_lab_intro: 'Choisissez une affiche et une couleur, ou touchez une couleur de l\'affiche : voici le calcul que fait le moteur pour décider si l\'affiche répond.',
    ab_lab_color: 'Couleur cherchée',
    ab_lab_col_color: 'Couleur de l\'affiche',
    ab_lab_col_share: 'Part',
    ab_lab_col_dist: 'Écart ΔE',
    ab_lab_close: 'proche',
    ab_lab_far: 'trop loin',
    ab_lab_yes: 'L\'affiche répond : {p} % de sa surface est proche de cette couleur (il en faut 10 %).',
    ab_lab_no: 'L\'affiche ne répond pas : les teintes proches ne couvrent que {p} % de sa surface (il en faut 10 %).',
    ab_lab_note: 'ΔE mesure l\'écart entre deux couleurs en CIELAB : vers 2, l\'œil voit à peine la différence ; au-delà de 50, ce sont deux couleurs franchement différentes. Une couleur est « proche » quand son écart est inférieur à la précision.',
    ab_do_label: 'Et aussi',
    ab_do4_t: 'Garder ses affiches',
    ab_do4_d: 'Avec un compte : favoris et collections, retrouvés sur tous vos appareils.',
    ab_do5_t: 'Proposer une œuvre',
    ab_do5_d: 'Un film manque ? Proposez-le depuis TMDb ; il est relu avant d\'entrer dans la base.',
    ab_do6_t: 'Jouer',
    ab_do6_d: 'Quatre jeux autour des couleurs : CouleurQuiz, PalettePure, ChronoChroma et AfficheFlou.',
    ab_do7_t: 'Lire les chiffres',
    ab_do7_d: 'La page Stats montre les couleurs de toute la base, par époque et par genre.',
    ab_project_label: 'Le projet',
    ab_project_d1: 'CineChroma est un projet étudiant de fin d\'année, mené en CPES Sciences des données, art et culture. Il est gratuit, sans publicité et non commercial.',
    ab_project_d2: 'Le site est écrit en JavaScript, sans framework. Il est hébergé par Vercel ; les comptes et la recherche passent par Supabase (serveurs à Francfort) ; les données et les affiches viennent de TMDb.',
    ab_contact_link: 'Écrire au projet →',
    ab_legal_label: 'Mentions légales',
    ab_legal_updated: 'Dernière mise à jour : 22 décembre 2026.',
    ab_l_edit_t: 'Éditeur',
    ab_l_edit_d: 'CineChroma (cinechroma.fr) est un site non professionnel, réalisé dans le cadre d\'un projet étudiant (CPES Sciences des données, art et culture). Il est gratuit, sans publicité et ne vend rien. Pour joindre l\'éditeur : la page Contact.',
    ab_l_host_t: 'Hébergement',
    ab_l_host_d1: 'Site : Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis — vercel.com.',
    ab_l_host_d2: 'Comptes, favoris et recherche : Supabase — supabase.com, serveurs situés à Francfort (Allemagne).',
    ab_l_ip_t: 'Propriété intellectuelle',
    ab_l_ip_d1: 'Les textes, la mise en page et le code du site appartiennent à son auteur, sauf mention contraire.',
    ab_l_ip_d2: 'Les affiches, titres, résumés et informations sur les œuvres viennent de TMDb (The Movie Database). Ce site utilise l\'API de TMDb sans être approuvé ni certifié par TMDb. Les affiches restent la propriété de leurs ayants droit (studios, distributeurs, graphistes) ; elles sont montrées pour illustrer et étudier leurs couleurs, sans usage commercial.',
    ab_l_ip_d3: 'Vous êtes ayant droit et souhaitez qu\'une affiche ou une œuvre soit retirée ? Écrivez par la page Contact et elle sera retirée.',
    ab_l_data_t: 'Données personnelles',
    ab_l_data_who: 'Responsable du traitement : l\'éditeur du site, joignable par la page Contact.',
    ab_l_data_none: 'Sans compte, le site ne collecte aucune donnée personnelle : vos réglages, favoris et collections restent dans votre navigateur.',
    ab_l_data_account: 'Avec un compte, sont enregistrés : votre adresse email, votre pseudo, vos favoris, vos collections et les œuvres que vous proposez. Ils servent seulement à faire fonctionner votre compte : connexion, synchronisation entre vos appareils, suivi de vos propositions. Base légale : l\'exécution du service que vous demandez en créant un compte.',
    ab_l_data_keep: 'Ces données sont gardées tant que le compte existe. Vous pouvez supprimer votre compte à tout moment depuis votre profil : email, pseudo, favoris et collections sont alors effacés ; les œuvres déjà proposées restent, sans lien avec vous.',
    ab_l_data_contact: 'Le formulaire de contact transmet votre message, et l\'adresse email que vous indiquez, par le service Formspree, pour que l\'éditeur puisse vous répondre.',
    ab_l_data_rights: 'Vous pouvez demander l\'accès à vos données, leur correction, leur effacement ou leur export, et vous opposer à leur utilisation, en écrivant par la page Contact. Si vous estimez que vos droits ne sont pas respectés, vous pouvez adresser une réclamation à la CNIL (cnil.fr).',
    ab_l_third_t: 'Services tiers',
    ab_l_third_d: 'Pour s\'afficher, le site charge des éléments depuis d\'autres serveurs, qui voient donc votre adresse IP : les affiches depuis TMDb, les polices depuis Google Fonts, la recherche et les comptes depuis Supabase. Vercel (hébergement) et Formspree (contact) sont des sociétés américaines ; les données des comptes restent chez Supabase, à Francfort.',
    ab_l_cookies_t: 'Cookies et stockage local',
    ab_l_cookies_d: 'Le site ne dépose aucun cookie publicitaire et n\'utilise aucun outil de mesure d\'audience. Il garde seulement, dans le stockage local de votre navigateur, ce qui lui sert à fonctionner : langue, thème, favoris, collections, scores du jeu et, si vous êtes connecté, votre session. Vous pouvez tout effacer depuis les réglages de votre navigateur.',
    ab_l_resp_t: 'Responsabilité',
    ab_l_resp_d: 'Les informations sur les œuvres viennent de TMDb et peuvent contenir des erreurs. Les palettes sont calculées automatiquement. Le site peut être interrompu, notamment pour maintenance. Les sites vers lesquels il renvoie (TMDb, plateformes) ne dépendent pas de CineChroma.',
    ab_l_law_t: 'Droit applicable',
    ab_l_law_d: 'Ces mentions sont régies par le droit français.',
    nav_gallery:         'Explorer',
    favorites:           'Favoris',
    nav_collections:     'Collections',
    nav_profile:         'Mon Profil',
    nav_contact:         'Contact',
    nav_about:           'En savoir plus',
    nav_game:            'Le Jeu',
    nav_stats:           'Stats',
    logout:              'Déconnexion',
    tab_likes:           'Mes Favoris',
    tab_collections:     'Mes Collections',
    
    // Contact translations
    contact_badge_text:  'Canaux Officiels CineChroma',
    contact_title:       'Contactez-nous',
    contact_hero_title:  'Restons connectés.',
    contact_subtitle:    'Une question, un retour ou une suggestion pour CineChroma ? Envoyez-nous un message et nous vous répondrons dans les plus brefs délais.',
    contact_name:        'Nom / Pseudo',
    contact_email:       'Adresse Email',
    contact_message:     'Message',
    contact_send:        'Envoyer le message',
    contact_success:     'Message envoyé avec succès ! Merci de votre intérêt pour CineChroma.',
    contact_error:       'Une erreur est survenue lors de la soumission du message. Veuillez réessayer.',
    
    // About headers and badge
    about_badge_text:    'Version 1.0 — Atlas Colorimétrique',
    about_hero_title:    "Révéler l'âme chromatique du 7e art.",
    about_hero_subtitle: 'CineChroma est une expérience interactive de Data Science et de Design Web qui décompose les affiches du cinéma mondial sous le spectre de la couleur.',
    
    // Metrics
    stat_posters_val:    '{affiches}',
    stat_posters_lbl:    'Affiches HD',
    stat_space_val:      'LAB',
    stat_space_lbl:      'Espace Perceptuel',
    stat_kmeans_val:     'K-Means',
    stat_kmeans_lbl:     'Extraction Locale',
    stat_clientside_val: '100%',
    stat_clientside_lbl: 'Gratuit & Libre',
    
    back_gallery:        "Retourner à la galerie d'affiches",
    
    // Tabs
    about_project_tab:   'Le Projet',
    about_tech_tab:      'Science & Algorithme',
    about_features_tab:  'Fonctionnalités',
    about_legal_tab:     'Mentions Légales',
    
    // Tab 1: Project
    project_heading:     "Une Nouvelle Façon d'Explorer le Cinéma",
    project_intro:       "Chaque œuvre cinématographique possède une empreinte visuelle unique. Avant même que le premier plan ne s'affiche à l'écran, l'affiche de film transmet l'émotion, le genre et la tension psychologique à travers sa palette de couleurs. Les teintes dominantes choisies par les graphistes et directeurs artistiques ne sont jamais le fruit du hasard. CineChroma a été créé pour offrir aux cinéphiles, aux designers et aux curieux un moteur de recherche visuel fondé sur cette signature chromatique, permettant de redécouvrir l'histoire du cinéma sous l'angle de la couleur. En naviguant à travers notre catalogue, vous constaterez des correspondances fascinantes : les rouges vibrants des films de tension psychologique, les bleus froids et désaturés des drames mélancoliques, ou encore les palettes saturées et contrastées caractéristiques de réalisateurs à l'identité visuelle forte comme Wes Anderson, Stanley Kubrick ou Denis Villeneuve.",
    project_feat1_title: 'Curation Cinématographique',
    project_feat1_desc:  "Une sélection rigoureuse et constamment enrichie de {affiches} affiches issues du patrimoine cinématographique mondial. Des classiques en noir et blanc aux blockbusters contemporains, chaque film est minutieusement indexé avec ses métadonnées officielles de TMDb, permettant d'associer la palette visuelle à des critères comme le genre, l'année ou le réalisateur.",
    project_feat2_title: 'Analyse LAB Haute Fidélité',
    project_feat2_desc:  "Les palettes de couleurs dominantes ne sont pas estimées de manière approximative : elles sont calculées pixel par pixel en analysant la densité et la répartition chromatique de l'affiche originale. Les teintes extraites sont triées par importance relative pour restituer fidèlement la structure esthétique voulue par les créateurs visuels du film.",
    visualizer_title:    'Exemple de Palette Extraite (Blade Runner 2049)',
    visualizer_sub:      '5 Clusters K-Means',
    
    // Tab 2: Science & Algorithm
    tech_heading:        'Sous le Capot : Traitement Colorimétrique',
    tech_intro:          "Pour comparer des couleurs de manière humaine et réaliste, l'espace RVB (Red, Green, Blue) traditionnel ne suffit pas. CineChroma utilise la conversion dans l'espace colorimétrique tridimensionnel CIELAB (LAB) et l'algorithme de partitionnement K-Means. Cette combinaison mathématique garantit que les proximités de teintes affichées à l'écran correspondent de manière optimale à la façon dont l'œil humain perçoit réellement la couleur dans le monde réel.",
    tech_feat1_title:    "1. L'Espace Perceptuel CIELAB",
    tech_feat1_desc:     "Contrairement au format de stockage RVB (qui dépend directement de l'affichage technique de chaque écran), l'espace CIELAB sépare la clarté (L) des axes de couleurs chromatiques a (axe vert-rouge) et b (axe bleu-jaune). En calculant la distance euclidienne delta E (CIE76) entre deux couleurs dans cet espace tridimensionnel, nous mesurons l'écart perceptuel réel. Cela permet de trouver des affiches partageant une même ambiance colorée même si les codes hexadécimaux stricts diffèrent légèrement.",
    tech_feat2_title:    '2. Clustering K-Means In-Browser',
    tech_feat2_desc:     "Lorsque vous importez votre propre image, un script de calcul local extrait sa palette instantanément. K-Means est un algorithme non supervisé qui regroupe les pixels en 5 clusters distincts en réajustant itérativement les coordonnées des centroïdes colorés. Ce processus s'exécute à 100% sur le client via l'API Canvas HTML5 de votre navigateur, garantissant qu'aucun fichier n'est envoyé sur nos serveurs.",
    code_comment:        '// Calcul de distance Delta E dans l\'espace CIELAB',
    
    // Tab 3: Features
    features_heading:    'Fonctionnalités Clés de CineChroma',
    features_intro:      "Pensé pour une utilisation fluide sur mobile comme sur grand écran, le site regorge d'attentions UX pour rendre l'exploration visuelle agréable. Vous disposez d'un ensemble complet d'outils professionnels pour mener à bien vos recherches d'inspiration graphique.",
    features_feat1_title:'Sélecteur 2D Style Cosmos.so',
    features_feat1_desc: "Choisissez précisément votre teinte cible via notre nuanceur bidimensionnel (Saturation × Clarté) et combinez jusqu'à 5 teintes simultanées. Ce sélecteur vous permet de filtrer finement la base de données de films selon des accords de couleurs complexes.",
    features_feat2_title:'Recherche par Image (Dropzone)',
    features_feat2_desc: "Glissez-déposez n'importe quel visuel, capture d'écran ou photo dans le module d'importation. L'algorithme K-Means intégré extrait sa palette en quelques millisecondes et identifie instantanément les affiches possédant la même signature esthétique.",
    features_feat3_title:'Ajout d\'Œuvres & Import TMDb en Direct',
    features_feat3_desc: "Un film, une série télévisée ou un animé n'est pas encore répertorié ? Recherchez-le directement parmi les millions de titres du catalogue mondial TMDb. En un instant, CineChroma télécharge les affiches officielles, calcule ses palettes dominantes K-Means et l'intègre immédiatement à votre galerie.",
    features_feat4_title:'Synchronisation & Actualisation Automatisée',
    features_feat4_desc: "Pour garantir des données toujours fraîches sans intervention manuelle, un pipeline automatisé interroge l'API TMDb chaque semaine et pour les sorties récentes. Les chiffres du box-office, budgets, notes critiques et nouvelles affiches officielles sont automatiquement synchronisés et intégrés à la base.",
    features_feat5_title:'Deep Linking par URL',
    features_feat5_desc: "Partagez vos explorations en un clic. Chaque combinaison de filtres, choix de tri ou tolérance chromatique est encodée en temps réel dans les paramètres de la barre d'adresse. Le destinataire du lien verra exactement la même sélection d'affiches.",
    features_feat6_title:'Favoris & Collections Locales',
    features_feat6_desc: "Aucune inscription obligatoire pour commencer ! Organisez vos inspirations en créant des collections thématiques personnalisées ou en ajoutant vos coups de cœur. Vos listes de sélection sont enregistrées localement dans votre navigateur via localStorage.",
    features_coming_soon:'Prochainement',
    features_feat7_title:'Nuage Chromatique 3D',
    features_feat7_desc: "Plongez dans un espace tridimensionnel où chaque affiche est représentée comme un point coloré dans l'espace CIELAB. Ce nuage interactif, rendu en temps réel via WebGL (Three.js), vous permet de naviguer physiquement dans la carte colorimétrique du cinéma mondial.",
    features_feat8_title:'Le Jeu — Quiz Chromatique',
    features_feat8_desc: "Identifiez un film rien qu'à partir de sa palette de couleurs. Ce mini-jeu vous met au défi en 5 manches progressives. Trois indices sont disponibles si vous bloquez, et votre score tient compte de la vitesse et du nombre d'aides demandées.",
    features_feat9_title:'Catalogue Universel d\'Affiches',
    features_feat9_desc: "Explorez la diversité esthétique du cinéma mondial : filtrez et visualisez les affiches textless (sans texte, pour une lecture chromatique pure), les affiches par pays d'origine et les déclinaisons internationales sur chaque fiche de film.",
    features_feat10_title:'Système de Compte & Profil',
    features_feat10_desc: "Créez un compte CineChroma pour personnaliser votre expérience. Choisissez votre avatar, organisez vos favoris en collections nommées et consultez vos statistiques de jeu. Tout reste stocké localement — votre confidentialité est totale.",
    
    // Tab 4: Legal (Amplified)
    about_legal_title:   'Mentions Légales & Crédits',
    legal_section_editor:'Édition & Responsabilité du site',
    legal_editor_desc:   'Le site internet CineChroma (cinechroma.fr) est édité et géré par un collectif indépendant d\'artistes numériques, de cinéphiles et de développeurs de logiciels. Ce projet constitue une vitrine d\'expérimentation technique et artistique à but non lucratif visant à analyser et valoriser la composition chromatique des affiches du cinéma mondial. Pour toute question, suggestion ou signalement, un formulaire de contact officiel est accessible depuis la navigation.',
    legal_section_host:  'Hébergement & Sécurité',
    legal_host_desc:     'Le site CineChroma est déployé de manière statique et sécurisée sur une infrastructure cloud internationale à haute disponibilité. Toutes les communications sont protégées par chiffrement HTTPS de bout en bout (protocole TLS 1.3). Aucun serveur applicatif tiers n\'intercepte vos actions de navigation.',
    legal_section_data:  'Données TMDb, Ajout de Films & Propriété Intellectuelle',
    legal_data_desc:     'CineChroma utilise l\'API publique de TMDb (The Movie Database) pour la récupération des métadonnées (titres, dates, genres, budgets, recettes) et l\'importation à la demande de nouvelles œuvres cinématographiques par les utilisateurs. CineChroma n\'est ni affilié ni certifié par TMDb. Les affiches de films, logos et visuels originaux demeurent la propriété intellectuelle exclusive et inaliénable de leurs producteurs, distributeurs et ayants droit respectifs. Leur affichage et leur décomposition colorimétrique (K-Means / CIELAB) sont effectués à titre d\'illustration culturelle, d\'analyse artistique et de recherche non commerciale (Fair Use / droit de courte citation). Si vous êtes titulaire de droits sur une œuvre et souhaitez son retrait immédiat, contactez-nous via notre formulaire : nous traiterons votre demande dans les plus brefs délais.',
    legal_section_cookies:'Données Personnelles, Cookies & Conformité RGPD',
    legal_cookies_desc:  'Conformément au Règlement Général sur la Protection des Données (RGPD) et aux recommandations de la CNIL, CineChroma applique une politique de confidentialité totale par conception (Privacy by Design). Aucun cookie publicitaire, traceur tiers ni outil d\'analyse intrusive (Google Analytics, pixels publicitaires) n\'est déposé sur votre terminal. Vos préférences de navigation, sélections de favoris, collections personnalisées, scores de jeux et films importés sont stockés exclusivement en local dans la mémoire de votre navigateur (localStorage). Vous conservez la maîtrise absolue de vos données et pouvez les réinitialiser à tout moment.',
    
    // Game translations
    game_start_title:    'CINECHROMA QUIZ',
    game_start_desc:     'Testez votre culture cinématographique à travers la couleur.',
    game_rule_1:         'Identifiez l\'œuvre par sa signature chromatique',
    game_rule_2:         '5 manches de difficulté progressive',
    game_rule_3:         '3 indices disponibles en cas de doute',
    game_btn_start:      'Jouer',
    game_round:          'Manche',
    game_score:          'Score :',
    game_difficulty_easy:'Facile',
    game_difficulty_medium:'Moyen',
    game_difficulty_hard:'Difficile',
    game_hint_prefix:    'Indice',
    game_use_hint:       'Obtenir un indice',
    game_hint_3_text:    'Une silhouette floutée de l\'affiche est maintenant visible en arrière-plan.',
    game_next_round:     'Suivant ➔',
    game_see_results:    'Voir les résultats',
    game_hints_used_label:'Indices utilisés : ',
    game_end_title:      'Partie Terminée',
    game_end_score:      'Score final :',
    game_btn_replay:     'Rejouer',

    // Hub & Config
    game_hub_kicker:     'ARCADE CINÉMA',
    game_hub_badge:      'DÉFIS CHROMATIQUES',
    game_hub_title:      'Mini-Jeux',
    game_hub_subtitle:   'Choisissez votre défi chromatique',
    game_hub_back:       '← Retour',
    game_config_title:   'Configuration',
    game_config_start:   'Lancer la partie',
    game_config_difficulty: 'Difficulté',
    game_config_universe: 'Univers',
    game_config_rounds:  'Manches',
    game_config_time:    'Durée',
    game_diff_easy:      'Facile',
    game_diff_medium:    'Moyen',
    game_diff_hard:      'Expert',
    game_diff_mixed:     'Mixte',
    game_universe_all:   'Tous les films',
    game_universe_popular: '🔥 Populaires',
    game_universe_animation: '🎨 Animation',
    game_universe_disney: '🏰 Disney',
    game_universe_marvel: '⚡ Marvel',
    game_universe_dc:    '🦇 DC Comics',
    game_universe_anime: '🌸 Anime',
    game_universe_horreur: '👻 Horreur',
    game_universe_scifi: '🚀 Sci-Fi',
    game_universe_series: '📺 Séries',
    game_rounds_5:       '5 manches',
    game_rounds_10:      '10 manches',
    game_rounds_20:      '20 manches',
    game_time_30:        '30 secondes',
    game_time_60:        '60 secondes',
    game_time_90:        '90 secondes',

    // Quick Play
    game_quick_name:     'Jeu Rapide',
    game_quick_tag:      '⚡ Express',
    game_quick_desc:     'Lancez instantanément une partie de 5 films cultes sans attendre.',

    // CouleurQuiz
    game_cq_name:        'CouleurQuiz',
    game_cq_desc:        'Identifiez le film depuis sa palette de 5 couleurs.',
    game_cq_tag:         'Classique',

    // PalettePure
    game_pp_name:        'PalettePure',
    game_pp_desc:        'Trouvez la couleur manquante parmi les propositions.',
    game_pp_tag:         'Œil Chromatique',
    game_pp_question:    'Quelle est la couleur manquante ?',
    game_pp_correct:     'Bonne couleur !',
    game_pp_wrong:       'Mauvaise couleur',

    // ChronoChroma
    game_cc_name:        'ChronoChroma',
    game_cc_desc:        'Course contre la montre. Maximum de bonnes réponses avant la fin du temps.',
    game_cc_tag:         'Vitesse',
    game_cc_time_left:   'Temps restant',
    game_cc_films_done:  'Films répondus',
    game_cc_end_title:   'Temps écoulé !',
    game_cc_end_score:   'Films trouvés :',

    // AfficheFlou
    game_af_name:        'AfficheFlou',
    game_af_desc:        'Une affiche floue, un titre à deviner. L\'image se révèle progressivement.',
    game_af_tag:         'Visuel',
    game_af_reveal_more: 'Révéler un peu plus',
    game_af_blur_tip:    'Flou',
    game_af_blur_tip_1:  'Très flou',
    game_af_blur_tip_2:  'Flou',
    game_af_blur_tip_3:  'Moins flou',
    game_af_blur_tip_4:  'Révélé',

    game_best_score:     'Meilleur score',
    game_accuracy:       'Précision',
    game_hints_total:    'Indices utilisés',
    game_play_again:     'Rejouer',
    game_change_game:    'Changer de jeu',

    // Shared Profile & Index missing translations
    download_poster:     'Télécharger l\'affiche',
    watch_trailer:       'Bande-annonce',
    director:            'Réalisateur',
    release:             'Sortie',
    runtime:             'Durée',
    language:            'Langue',
    budget:              'Budget',
    revenue:             'Recettes',
    refresh_data_hint:   'Actualisation recommandée : film récent ou données financières manquantes',
    refresh_data_std:    'Actualiser les données TMDb (budget, recettes, note...)',
    refresh_tmdb_data:   'Actualiser les données TMDb (budget, recettes...)',
    data_updated_success:'Données TMDb actualisées avec succès !',
    recent_release_badge:'Film Récent',
    nav_add_movie:       'Proposer une œuvre',
    add_movie_title:     'Proposer une œuvre',
    add_movie_desc:      'Cherchez-la sur TMDb et envoyez-la. Chaque proposition est relue avant d\'entrer dans la base.',
    add_movie_placeholder:'Titre du film, de la série ou de l\'animé...',
    add_movie_from_tmdb: 'Proposez-la →',
    film_not_found_prompt:'Elle n\'est pas encore sur CineChroma ?',
    film_added_success:  'Œuvre ajoutée avec succès !',
    tmdb_direct_import:  'IMPORTATION TMDB',
    chromatic_palette:   'Palette',
    palette_hint:        'cliquer pour filtrer',
    learn_more:          'Source : TMDb',
    collection_name:     'Nom de la collection',
    collection_desc:     'Description (optionnelle)',
    create_collection_btn:'Créer la collection',
    auth_choose_avatar:  'Choisissez votre avatar',
    auth_username:       'Nom d\'utilisateur',
    auth_email:          'Adresse Email',
    auth_username_email: 'Email ou Pseudo',
    auth_password:       'Mot de passe',
    register_btn:        'Créer mon compte',
    register:            'Créer un compte',
    login:               'Se connecter',
    new_collection:      'Nouvelle Collection',
    copied_hex:          'Code copié dans le presse-papier !',
    register_hero_desc:  'Rejoignez la communauté CineChroma et organisez vos collections d\'affiches.',
    register_step1_title: 'Quelle est votre adresse e-mail ?',
    register_step1_desc: 'Nous utiliserons cette adresse pour sécuriser votre compte et synchroniser vos collections.',
    register_step1_placeholder: 'alexandre@exemple.com',
    register_step1_error: 'Veuillez entrer une adresse e-mail valide.',
    register_step2_title: 'Choisissez un mot de passe',
    register_step2_desc: 'Choisissez un mot de passe solide : il doit remplir les cinq règles ci-dessous.',
    register_step2_error: 'Le mot de passe ne remplit pas toutes les règles, ou les deux saisies diffèrent.',
    register_step3_title: 'Quel est votre nom ?',
    register_step3_desc: 'Comment devrions-nous vous appeler ? Entrez votre nom complet.',
    register_step3_placeholder: 'Alexandre Dupont',
    register_step3_error: 'Veuillez entrer votre nom.',
    register_step4_title: 'Quel âge avez-vous ?',
    register_step4_desc: 'Cette information nous aide à personnaliser votre expérience (doit être supérieur ou égal à 13 ans).',
    register_step4_error: 'Veuillez entrer un âge valide (minimum 13 ans).',
    register_step5_title: 'Pseudo & Avatar',
    register_step5_desc: 'Choisissez votre pseudonyme unique et votre avatar d\'animal coloré pour finaliser la création.',
    register_step5_error: 'Veuillez entrer un nom d\'utilisateur.',
    suggestions:         'Suggestions :',
    choose_avatar:       'Choisissez votre avatar :',
    already_registered:  'Déjà inscrit ?',
    register_step_x_of_y: 'Étape {current} sur {total}',
    next:                'Suivant',
    back:                'Retour',
    register_toast_success: 'Compte créé avec succès !',
    auth_forgot: 'Mot de passe oublié ?',
    auth_forgot_title: 'Réinitialiser le mot de passe',
    auth_forgot_desc: 'Entrez l\u2019adresse de votre compte : vous recevrez un lien pour choisir un nouveau mot de passe.',
    auth_forgot_btn: 'Envoyer le lien',
    auth_forgot_sent: 'Si un compte existe avec cette adresse, un email vient de partir.',
    auth_back_login: 'Retour à la connexion',
    auth_resend: 'Renvoyer l\u2019email de confirmation',
    auth_resent: 'Email de confirmation renvoyé.',
    auth_email_confirmed: 'Adresse confirmée : bienvenue sur CineChroma !',
    auth_email_changed: 'Nouvelle adresse email confirmée.',
    auth_recovery_prompt: 'Choisissez votre nouveau mot de passe ci-dessous.',
    auth_email_change_sent: 'Un lien de confirmation a été envoyé : l\u2019adresse changera une fois le lien ouvert.',
    auth_new_password: 'Nouveau mot de passe',
    auth_confirm_password: 'Confirmer le mot de passe',
    auth_change_password_btn: 'Changer le mot de passe',
    auth_password_changed: 'Mot de passe modifié.',
    auth_password_short: 'Le mot de passe doit contenir au moins 8 caractères, dont une minuscule, une majuscule, un chiffre et un symbole.',
    auth_password_mismatch: 'Les deux mots de passe ne correspondent pas.',
    profile_security: 'Sécurité du compte',
    profile_delete_account: 'Supprimer mon compte',
    profile_delete_confirm: 'Supprimer définitivement votre compte, vos favoris et vos collections ? C\u2019est irréversible.',
    profile_account_deleted: 'Compte supprimé.',
    register_pw_confirm_placeholder: 'Confirmez le mot de passe',
    register_username_invalid: '3 à 20 caractères : lettres, chiffres, « _ », « . » ou « - ».',
    register_username_taken: 'Ce pseudo est déjà pris.',
    register_check_title: 'Vérifiez votre boîte mail',
    register_check_desc: 'Un lien de confirmation vient d\u2019être envoyé à {email}. Ouvrez-le pour activer votre compte (pensez aux indésirables).',
    register_creating: 'Création…',
    profile_settings: 'Paramètres du compte',
    profile_member_since: 'Membre depuis {date}',
    profile_stat_favs: 'Favoris',
    profile_stat_cols: 'Collections',
    profile_stat_sorted: 'Affiches classées',
    profile_palette_title: 'La palette de vos favoris',
    profile_palette_hint: 'Cliquez sur une couleur pour la retrouver dans la galerie',
    profile_section_profile: 'Profil',
    profile_section_password: 'Mot de passe',
    profile_section_danger: 'Supprimer le compte',
    profile_danger_desc: 'Efface définitivement votre compte, vos favoris et vos collections.',
    profile_avatar_url: 'Ou l\u2019adresse d\u2019une image :',
    welcome_kicker: 'Compte activé',
    welcome_title: 'Bienvenue, {nom}.',
    welcome_desc: 'Votre espace est prêt : vos favoris et vos collections vous suivent désormais sur tous vos appareils.',
    welcome_s1_t: 'Choisissez une couleur',
    welcome_s1_d: 'La galerie montre les affiches qui la portent.',
    welcome_s2_t: 'Gardez vos coups de cœur',
    welcome_s2_d: 'Le cœur range une affiche dans vos favoris.',
    welcome_s3_t: 'Classez-les',
    welcome_s3_d: 'Créez des collections à votre goût.',
    welcome_cta: 'Commencer à explorer',
    welcome_profile: 'Voir mon profil',
    sort_open: 'Classer',
    sort_review: 'Revoir le classement',
    sort_pending_one: '{n} affiche à classer',
    sort_pending_many: '{n} affiches à classer',
    sort_all_done: 'Tous vos favoris sont rangés.',
    sort_mode_title: 'Classer mes favoris',
    sort_mode_review: 'Revoir le classement',
    sort_hint: 'Rangez cette affiche dans une collection.',
    sort_no_collection: 'Pas encore de collection : créez la première ci-dessous.',
    sort_new_placeholder: 'Nouvelle collection…',
    sort_new_btn: 'Créer et ranger',
    sort_back: 'Retour',
    sort_skip: 'Passer',
    sort_close: 'Fermer',
    sort_keys: '1–9 ranger · Maj + 1–9 ranger sans avancer · → passer · ← retour · N nouvelle collection',
    sort_type_movie: 'Film',
    sort_type_tv: 'Série',
    sort_done_title: 'C\u2019est rangé.',
    sort_done_title_none: 'Fin de la pile.',
    sort_done_desc: '{r} affiche{rs} rangée{rs}, {p} passée{ps}.',
    sort_see_collections: 'Voir mes collections',
    register_email_taken: 'Un compte existe déjà avec cette adresse. Connectez-vous plutôt.',
    register_email_checking: 'Vérification…',
    pw_rule_longueur: '8 caractères minimum',
    pw_rule_minuscule: 'Une minuscule',
    pw_rule_majuscule: 'Une majuscule',
    pw_rule_chiffre: 'Un chiffre',
    pw_rule_symbole: 'Un symbole (! ? # @ …)',
    search_by_image:     'Rechercher par image',
    pick_color_btn_title: 'Choisir une couleur',
    change_language:     'Changer la langue',
    toggle_theme:        'Inverser les couleurs',
    user_profile_title:  'Mon Profil / Connexion',
    navigation:          'Navigation',
    filter_mode_or_desc_short: 'une couleur suffit',
    filter_mode_and_desc_short: 'toutes requises',
    filters_menu_short:  'Filtres',
    pick_color:          'Couleur',

    // Profile page translations
    profile_full_name:   'Nom complet',
    profile_age:         'Âge',
    profile_save_btn:    'Sauvegarder les modifications',
    profile_login_title: 'Connexion à votre espace',
    profile_login_subtitle:'Connectez-vous pour retrouver vos favoris et vos collections d\'affiches.',
    profile_no_account:  'Pas encore de compte ?',
    profile_info_name:   'Nom complet :',
    profile_info_age:    'Âge :',
    profile_info_joined: 'Rejoint le :',
    profile_btn_edit:    'Modifier mon profil',
    profile_empty_likes_title:'Aucun favori pour le moment',
    profile_empty_likes_desc:'Explorez le catalogue et ajoutez des affiches à vos favoris en cliquant sur l\'icône de cœur.',
    profile_btn_explore_gallery:'Explorer la galerie',
    profile_collections_subtitle:'Vos collections',
    profile_btn_create_collection:'+ Nouvelle collection',
    profile_empty_cols_title:'Aucune collection créée',
    profile_empty_cols_desc:'Regroupez vos affiches préférées dans des collections thématiques personnalisées.',
    profile_btn_back_to_cols:'Retour aux collections',
    profile_btn_edit_col:'Modifier',
    profile_btn_delete_col:'Supprimer',
    profile_empty_col_detail_title:'Cette collection est vide',
    profile_empty_col_detail_desc:'Naviguez sur la galerie principale et utilisez l\'icône de marque-page d\'une affiche pour l\'ajouter à cette collection.',
    profile_btn_browse_posters:'Parcourir les affiches',
    profile_toast_saved: 'Profil enregistré !',
    profile_toast_col_updated:'Collection mise à jour.',
    profile_toast_col_created:'Collection créée avec succès !',
    profile_toast_empty_cols:'Aucune collection créée pour le moment.',
    profile_confirm_delete_col:'Voulez-vous vraiment supprimer la collection "{name}" ?',
    profile_toast_col_deleted:'Collection supprimée.',
    profile_toast_fav_removed:'Retiré des favoris.',
    profile_toast_fav_added: 'Ajouté aux favoris !',
    profile_toast_col_removed:'Retiré de la collection.',
    profile_toast_col_added_to:'Ajouté à la collection "{name}"',
    profile_toast_col_removed_from:'Retiré de la collection "{name}"',
    profile_toast_login_success:'Connexion réussie !',
    profile_toast_logout_success:'Déconnecté avec succès.',
    profile_toast_db_error:'Erreur de chargement de la base de données.',
    profile_col_empty_folder:'Dossier vide',
    profile_col_no_desc: 'Sans description',
    profile_col_any_no_desc:'Aucune description',
    profile_summary_no_available:'Résumé non disponible.',
    profile_unknown_title:'Titre inconnu',
    profile_unknown_director:'Inconnu',
    profile_unknown_year: 'Inconnue',
    season_general:      'Général',
    season_special:      'Spécial',
    season_short:        'S',
    season_singular:     'saison',
    seasons_plural:      'saisons',
    episode_singular:    'épisode',
    episodes_plural:     'épisodes'
  },
  en: {
    ab_lead: 'CineChroma sorts film, series and anime posters by colour. Pick a shade and the site shows you the posters that contain it.',
    ab_counts: '{affiches} posters · {oeuvres} titles · 5 colours per poster',
    ab_cta: 'Open the site →',
    ab_video_title: 'The site in one minute',
    ab_try_label: 'Try it here',
    ab_try_intro: 'Tap one or more colours: these are the site\'s real results, live.',
    ab_try_pick: 'Colours · up to 3 here',
    ab_try_custom: 'Other colour',
    ab_try_image: 'From an image',
    ab_try_image_note: 'The site takes three colours from your image. It is analysed on your device and sent nowhere.',
    ab_try_tol: 'Precision',
    ab_try_strict: 'strict',
    ab_try_loose: 'loose',
    ab_try_and: 'All colours',
    ab_try_or: 'At least one',
    ab_try_count: '{n} titles',
    ab_try_count_one: '1 title',
    ab_try_none: 'No titles: loosen the precision.',
    ab_try_loading: 'Searching…',
    ab_try_error: 'The server is not responding right now.',
    ab_try_retry: 'Try again',
    ab_try_choose: 'Pick at least one colour.',
    ab_try_share: 'Link to this search',
    ab_try_copy: 'Copy',
    ab_try_copied: 'Copied',
    ab_try_all: 'See all results →',
    ab_try_share_note: 'The address keeps the colours and precision: send it and others will see the same posters.',
    ab_how_label: 'How it works',
    ab_how1_t: 'The posters',
    ab_how1_d: 'They come from TMDb, a collaborative film database. Each title has several: textless, in its original language, and its versions from around the world. A bot updates the database every Monday.',
    ab_how2_t: 'Five colours per poster',
    ab_how2_d: 'Each poster is reduced to its five dominant colours, with the share of the image each one covers. The calculation (k-means) is done in the CIELAB space, where the gap between two colours follows what the eye perceives.',
    ab_how3_t: 'The search',
    ab_how3_d: 'A poster matches a colour when similar shades cover at least 10% of its surface. The “precision” setting decides what counts as similar. With several colours, the poster must contain all of them, or at least one if you choose.',
    ab_lab_title: 'Under the hood',
    ab_lab_intro: 'Pick a poster and a colour, or tap one of the poster\'s colours: here is the calculation the engine makes to decide whether the poster matches.',
    ab_lab_color: 'Colour searched',
    ab_lab_col_color: 'Poster colour',
    ab_lab_col_share: 'Share',
    ab_lab_col_dist: 'Gap ΔE',
    ab_lab_close: 'close',
    ab_lab_far: 'too far',
    ab_lab_yes: 'The poster matches: {p}% of its surface is close to this colour (10% is needed).',
    ab_lab_no: 'The poster does not match: close shades cover only {p}% of its surface (10% is needed).',
    ab_lab_note: 'ΔE measures the gap between two colours in CIELAB: around 2 the eye barely sees a difference; above 50 they are clearly different colours. A colour is “close” when its gap is below the precision.',
    ab_do_label: 'And also',
    ab_do4_t: 'Keep your posters',
    ab_do4_d: 'With an account: favourites and collections, on all your devices.',
    ab_do5_t: 'Suggest a title',
    ab_do5_d: 'A film is missing? Suggest it from TMDb; it is reviewed before joining the database.',
    ab_do6_t: 'Play',
    ab_do6_d: 'Four colour games: CouleurQuiz, PalettePure, ChronoChroma and AfficheFlou.',
    ab_do7_t: 'Read the numbers',
    ab_do7_d: 'The Stats page shows the colours of the whole database, by era and by genre.',
    ab_project_label: 'The project',
    ab_project_d1: 'CineChroma is an end-of-year student project, made in the CPES Data Science, Art and Culture programme. It is free, ad-free and non-commercial.',
    ab_project_d2: 'The site is written in JavaScript, without a framework. It is hosted by Vercel; accounts and search run on Supabase (servers in Frankfurt); data and posters come from TMDb.',
    ab_contact_link: 'Write to the project →',
    ab_legal_label: 'Legal notice',
    ab_legal_updated: 'Last updated: 22 December 2026.',
    ab_l_edit_t: 'Publisher',
    ab_l_edit_d: 'CineChroma (cinechroma.fr) is a non-professional website, made as a student project (CPES Data Science, Art and Culture). It is free, ad-free and sells nothing. To reach the publisher: the Contact page.',
    ab_l_host_t: 'Hosting',
    ab_l_host_d1: 'Website: Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, United States — vercel.com.',
    ab_l_host_d2: 'Accounts, favourites and search: Supabase — supabase.com, servers located in Frankfurt (Germany).',
    ab_l_ip_t: 'Intellectual property',
    ab_l_ip_d1: 'The site\'s texts, layout and code belong to its author, unless stated otherwise.',
    ab_l_ip_d2: 'Posters, titles, synopses and information about the titles come from TMDb (The Movie Database). This product uses the TMDb API but is not endorsed or certified by TMDb. Posters remain the property of their rights holders (studios, distributors, designers); they are shown to illustrate and study their colours, with no commercial use.',
    ab_l_ip_d3: 'Are you a rights holder who wants a poster or title removed? Write through the Contact page and it will be removed.',
    ab_l_data_t: 'Personal data',
    ab_l_data_who: 'Data controller: the site\'s publisher, reachable through the Contact page.',
    ab_l_data_none: 'Without an account, the site collects no personal data: your settings, favourites and collections stay in your browser.',
    ab_l_data_account: 'With an account, the following are stored: your email address, username, favourites, collections and the titles you suggest. They are used only to run your account: sign-in, syncing between your devices, tracking your suggestions. Legal basis: providing the service you ask for by creating an account.',
    ab_l_data_keep: 'This data is kept as long as the account exists. You can delete your account at any time from your profile: your email, username, favourites and collections are then erased; titles you already suggested remain, no longer linked to you.',
    ab_l_data_contact: 'The contact form sends your message, and the email address you give, through the Formspree service, so the publisher can reply.',
    ab_l_data_rights: 'You can ask to access, correct, erase or export your data, and object to its use, by writing through the Contact page. If you feel your rights are not respected, you can file a complaint with the CNIL (cnil.fr), the French data protection authority.',
    ab_l_third_t: 'Third-party services',
    ab_l_third_d: 'To display, the site loads elements from other servers, which therefore see your IP address: posters from TMDb, fonts from Google Fonts, search and accounts from Supabase. Vercel (hosting) and Formspree (contact) are US companies; account data stays with Supabase, in Frankfurt.',
    ab_l_cookies_t: 'Cookies and local storage',
    ab_l_cookies_d: 'The site sets no advertising cookies and uses no audience measurement tool. It only keeps, in your browser\'s local storage, what it needs to work: language, theme, favourites, collections, game scores and, if you are signed in, your session. You can erase all of it from your browser settings.',
    ab_l_resp_t: 'Liability',
    ab_l_resp_d: 'Information about the titles comes from TMDb and may contain errors. Palettes are calculated automatically. The site may be interrupted, for example for maintenance. Sites it links to (TMDb, platforms) are not controlled by CineChroma.',
    ab_l_law_t: 'Governing law',
    ab_l_law_d: 'This notice is governed by French law.',
    nav_gallery:         'Explore',
    favorites:           'Favorites',
    nav_collections:     'Collections',
    nav_profile:         'My Profile',
    nav_contact:         'Contact',
    nav_about:           'Learn more',
    nav_game:            'The Game',
    nav_stats:           'Stats',
    logout:              'Log out',
    tab_likes:           'My Favorites',
    tab_collections:     'My Collections',
    
    // Contact translations
    contact_badge_text:  'CineChroma Official Channels',
    contact_title:       'Contact Us',
    contact_hero_title:  'Let\'s stay connected.',
    contact_subtitle:    'Any question, feedback or suggestion for CineChroma? Send us a message and we will get back to you as soon as possible.',
    contact_name:        'Name / Username',
    contact_email:       'Email Address',
    contact_message:     'Message',
    contact_send:        'Send Message',
    contact_success:     'Message sent successfully! Thank you for your interest in CineChroma.',
    contact_error:       'An error occurred while submitting the message. Please try again.',
    
    // About headers and badge
    about_badge_text:    'Version 1.0 — Chromatic Atlas',
    about_hero_title:    'Revealing the chromatic soul of the 7th art.',
    about_hero_subtitle: 'CineChroma is an interactive Web Design and Data Science experience that decomposes movie posters through the spectrum of color.',
    
    // Metrics
    stat_posters_val:    '{affiches}',
    stat_posters_lbl:    'HD Posters',
    stat_space_val:      'LAB',
    stat_space_lbl:      'Perceptual Space',
    stat_kmeans_val:     'K-Means',
    stat_kmeans_lbl:     'Local Extraction',
    stat_clientside_val: '100%',
    stat_clientside_lbl: 'Free & Open',
    
    back_gallery:        'Back to the poster gallery',
    
    // Tabs
    about_project_tab:   'The Project',
    about_tech_tab:      'Science & Algorithm',
    about_features_tab:  'Features',
    about_legal_tab:     'Legal Notice',
    
    // Tab 1: Project
    project_heading:     'A New Way to Explore Cinema',
    project_intro:       'Every cinematic work has a unique visual print. Even before the first shot is displayed on the screen, the movie poster conveys emotion, genre, and psychological tension through its color palette. The dominant colors chosen by graphic designers and art directors are never accidental. CineChroma was created to offer movie lovers, designers, and curious minds a visual search engine based on this chromatic signature, allowing them to rediscover the history of cinema through the angle of color. Browsing our catalog, you will notice fascinating correlations: vibrant reds in psychological thrillers, cold, desaturated blues in melancholic dramas, or the saturated, high-contrast palettes characteristic of directors with strong visual identities like Wes Anderson, Stanley Kubrick, or Denis Villeneuve.',
    project_feat1_title: 'Cinematic Curation',
    project_feat1_desc:  'A rigorous and constantly enriched selection of {affiches} posters from the world\'s film heritage. From black-and-white classics to contemporary blockbusters, each film is carefully indexed with its official TMDb metadata, allowing the visual palette to be instantly linked to criteria such as genre, release year, or director.',
    project_feat2_title: 'High-Fidelity LAB Analysis',
    project_feat2_desc:  'Dominant color palettes are not estimated roughly: they are calculated pixel by pixel by analyzing the density and chromatic distribution of the original poster. Extracted shades are sorted by relative importance to faithfully reproduce the aesthetic structure intended by the film\'s visual creators.',
    visualizer_title:    'Extracted Palette Example (Blade Runner 2049)',
    visualizer_sub:      '5 K-Means Clusters',
    
    // Tab 2: Science & Algorithm
    tech_heading:        'Under the Hood: Color Processing',
    tech_intro:          'To compare colors in a realistic and human way, the traditional RGB (Red, Green, Blue) space is not enough. CineChroma uses CIELAB (LAB) space conversion and the K-Means clustering algorithm. This mathematical combination ensures that color proximities displayed on screen closely match how the human eye actually perceives color in the physical world.',
    tech_feat1_title:    '1. The CIELAB Perceptual Space',
    tech_feat1_desc:     'Unlike the RGB storage format (which directly depends on the technical attributes of each screen), the CIELAB space separates lightness (L) from the chromatic color axes a (green-red axis) and b (blue-yellow axis). By calculating the delta E Euclidean distance (CIE76) between two colors in this three-dimensional space, we measure the actual perceptual distance. This makes it possible to find posters sharing the same colored atmosphere even if their strict hex codes differ slightly.',
    tech_feat2_title:    '2. In-Browser K-Means Clustering',
    tech_feat2_desc:     'When you import your own image, a local calculation script extracts its palette instantly. K-Means is an unsupervised clustering algorithm that groups pixels into 5 distinct clusters by iteratively adjusting the coordinates of colored centroids. This process runs 100% on the client side using your browser\'s native HTML5 Canvas API, ensuring that no file is ever sent to our servers.',
    code_comment:        '// Delta E distance calculation in CIELAB space',
    
    // Tab 3: Features
    features_heading:    'Key Features of CineChroma',
    features_intro:      'Designed for smooth navigation on both mobile and desktop screens, the site is packed with UX refinements to make visual exploration delightful. You have a complete set of professional tools at your disposal to carry out your graphic design research and organize your inspirations.',
    features_feat1_title:'Cosmos.so Style 2D Picker',
    features_feat1_desc: 'Precisely choose your target shade via our two-dimensional shader (Saturation × Lightness) and combine up to 5 simultaneous colors. This picker allows you to finely filter the movie database according to complex color harmonies.',
    features_feat2_title:'Image Search (Dropzone)',
    features_feat2_desc: 'Drag and drop any visual, screenshot, or photo into the dropzone. The built-in K-Means algorithm extracts its palette in milliseconds and instantly identifies posters sharing the same aesthetic signature.',
    features_feat3_title:'Direct TMDb Import for Movies, Series & Anime',
    features_feat3_desc: 'Can\'t find a recent film, TV show, or anime? Search directly across millions of titles in the global TMDb catalog. In seconds, CineChroma downloads official posters, computes K-Means dominant color palettes, and seamlessly adds the title to your live gallery.',
    features_feat4_title:'Automated Data Synchronization',
    features_feat4_desc: 'To ensure data remains accurate without manual intervention, an automated background pipeline polls the TMDb API weekly and for recent releases. Box office numbers, budgets, ratings, and newly published official posters are automatically refreshed and committed to the database.',
    features_feat5_title:'URL Deep Linking',
    features_feat5_desc: 'Share your explorations in one click. Every filter combination, sorting option, or color tolerance threshold is encoded in real time in address bar parameters (deep linking). Anyone opening the link will see the exact same poster selection.',
    features_feat6_title:'Favorites & Local Collections',
    features_feat6_desc: 'No registration required to start! Organize your inspirations by creating custom themed collections or adding films to your favorites. Your lists are stored locally in your browser via localStorage.',
    features_coming_soon:'Coming Soon',
    features_feat7_title:'3D Chromatic Cloud',
    features_feat7_desc: 'Dive into a three-dimensional space where each poster is represented as a colored point in CIELAB space. This interactive cloud, rendered in real time via WebGL (Three.js), lets you physically navigate through the colorimetric map of world cinema.',
    features_feat8_title:'The Game — Chromatic Quiz',
    features_feat8_desc: 'Can you identify a film just from its color palette? This cinematic mini-game challenges you across 5 rounds of progressive difficulty. Three hints are available if you get stuck, and your score factors in speed and hints used.',
    features_feat9_title:'Universal Poster Catalog',
    features_feat9_desc: 'Explore the aesthetic diversity of world cinema: filter and discover textless posters (typography-free, for pure chromatic reading), posters by country of origin, and international variants on every movie card.',
    features_feat10_title:'Account System & Profile',
    features_feat10_desc: 'Create a CineChroma account to personalize your experience. Choose your avatar, organize your favorites into named collections, and track your game statistics. Everything stays stored locally — your privacy is total.',
    
    // Tab 4: Legal (Amplified)
    about_legal_title:   'Legal Notice & Credits',
    legal_section_editor:'Website Publication & Governance',
    legal_editor_desc:   'The CineChroma website (cinechroma.fr) is published and managed by an independent collective of digital artists, film lovers, and software developers. This project constitutes a non-profit technical and artistic showcase aimed at exploring and analyzing the chromatic composition of world cinema posters. For inquiries or feedback, a dedicated contact form is available directly from the navigation menu.',
    legal_section_host:  'Hosting & Security',
    legal_host_desc:     'The CineChroma website is statically and securely deployed on global high-availability cloud infrastructure. All communications are protected by end-to-end HTTPS encryption (TLS 1.3). No third-party dynamic application servers intercept your browsing actions.',
    legal_section_data:  'TMDb Data, Movie Additions & Intellectual Property',
    legal_data_desc:     'CineChroma uses the public API of TMDb (The Movie Database) to retrieve metadata (titles, release dates, genres, budgets, revenues) and support on-demand movie additions by users. CineChroma is neither affiliated with nor certified by TMDb. Original film posters, artwork, and logos remain the exclusive intellectual property of their respective production studios, distributors, and copyright owners. Display and colorimetric decomposition (K-Means / CIELAB) are conducted strictly for cultural illustration, artistic critique, and non-commercial visual analysis under Fair Use and citation rights. If you hold rights to an artwork and request its immediate removal, please contact us through our form.',
    legal_section_cookies:'Personal Data, Cookies & GDPR Compliance',
    legal_cookies_desc:  'In strict compliance with the General Data Protection Regulation (GDPR), CineChroma operates on a Privacy by Design model. No tracking cookies, ad trackers, or invasive analytics pixels (e.g. Google Analytics) are installed on your device. Your browsing preferences, favorites, custom collections, game scores, and newly imported movies are stored solely in your browser\'s local storage (localStorage). You retain full ownership and control over your data and can reset it at any time.',

    // Game translations
    game_start_title:    'CINECHROMA QUIZ',
    game_start_desc:     'Test your movie knowledge through color.',
    game_rule_1:         'Identify the movie by its chromatic signature',
    game_rule_2:         '5 rounds of progressive difficulty',
    game_rule_3:         '3 hints available if you are stuck',
    game_btn_start:      'Play',
    game_round:          'Round',
    game_score:          'Score:',
    game_difficulty_easy:'Easy',
    game_difficulty_medium:'Medium',
    game_difficulty_hard:'Hard',
    game_hint_prefix:    'Hint',
    game_use_hint:       'Get a hint',
    game_hint_3_text:    'A blurry silhouette of the poster is now visible in the background.',
    game_next_round:     'Next ➔',
    game_see_results:    'See Results',
    game_hints_used_label:'Hints used: ',
    game_end_title:      'Game Over',
    game_end_score:      'Final score:',
    game_btn_replay:     'Play Again',

    // Hub & Config
    game_hub_kicker:     'CINEMA ARCADE',
    game_hub_badge:      'CHROMATIC CHALLENGES',
    game_hub_title:      'Mini-Games',
    game_hub_subtitle:   'Choose your chromatic challenge',
    game_hub_back:       '← Back',
    game_config_title:   'Configuration',
    game_config_start:   'Start Game',
    game_config_difficulty: 'Difficulty',
    game_config_universe: 'Universe',
    game_config_rounds:  'Rounds',
    game_config_time:    'Duration',
    game_diff_easy:      'Easy',
    game_diff_medium:    'Medium',
    game_diff_hard:      'Expert',
    game_diff_mixed:     'Mixed',
    game_universe_all:   'All Films',
    game_universe_popular: '🔥 Popular Films',
    game_universe_animation: '🎨 Animation',
    game_universe_disney: '🏰 Disney',
    game_universe_marvel: '⚡ Marvel',
    game_universe_dc:    '🦇 DC Comics',
    game_universe_anime: '🌸 Anime',
    game_universe_horreur: '👻 Horror',
    game_universe_scifi: '🚀 Sci-Fi',
    game_universe_series: '📺 TV Series',
    game_rounds_5:       '5 rounds',
    game_rounds_10:      '10 rounds',
    game_rounds_20:      '20 rounds',
    game_time_30:        '30 seconds',
    game_time_60:        '60 seconds',
    game_time_90:        '90 seconds',

    // Quick Play
    game_quick_name:     'Quick Play',
    game_quick_tag:      '⚡ Express',
    game_quick_desc:     'Instantly start a 5-round classic game with no setup.',

    // CouleurQuiz
    game_cq_name:        'ColorQuiz',
    game_cq_desc:        'Identify the film from its 5-color palette.',
    game_cq_tag:         'Classic',

    // PalettePure
    game_pp_name:        'PalettePure',
    game_pp_desc:        'Find the missing color among the options.',
    game_pp_tag:         'Chromatic Eye',
    game_pp_question:    'Which color is missing?',
    game_pp_correct:     'Correct color!',
    game_pp_wrong:       'Wrong color',

    // ChronoChroma
    game_cc_name:        'ChronoChroma',
    game_cc_desc:        'Race against the clock. Get as many correct answers as possible.',
    game_cc_tag:         'Speed',
    game_cc_time_left:   'Time left',
    game_cc_films_done:  'Films answered',
    game_cc_end_title:   'Time\'s up!',
    game_cc_end_score:   'Films found:',

    // AfficheFlou
    game_af_name:        'BlurryPoster',
    game_af_desc:        'A blurry poster, a title to guess. The image is gradually revealed.',
    game_af_tag:         'Visual',
    game_af_reveal_more: 'Reveal a bit more',
    game_af_blur_tip:    'Blurry',
    game_af_blur_tip_1:  'Very blurry',
    game_af_blur_tip_2:  'Blurry',
    game_af_blur_tip_3:  'Less blurry',
    game_af_blur_tip_4:  'Revealed',

    game_best_score:     'Best score',
    game_accuracy:       'Accuracy',
    game_hints_total:    'Hints used',
    game_play_again:     'Play Again',
    game_change_game:    'Change Game',

    // Shared Profile & Index missing translations
    download_poster:     'Download poster',
    watch_trailer:       'Trailer',
    director:            'Director',
    release:             'Release',
    runtime:             'Runtime',
    language:            'Language',
    budget:              'Budget',
    revenue:             'Revenue',
    refresh_data_hint:   'Recommended refresh: recent release or missing financials',
    refresh_data_std:    'Refresh TMDb data (budget, box office, rating...)',
    refresh_tmdb_data:   'Refresh TMDb data (budget, revenue...)',
    data_updated_success:'TMDb data refreshed successfully!',
    recent_release_badge:'Recent Release',
    nav_add_movie:       'Suggest a title',
    add_movie_title:     'Suggest a title',
    add_movie_desc:      'Find it on TMDb and send it. Every suggestion is reviewed before it joins the collection.',
    add_movie_placeholder:'Title of movie, series, or anime...',
    add_movie_from_tmdb: 'Suggest it →',
    film_not_found_prompt:'Not on CineChroma yet?',
    film_added_success:  'Title added successfully!',
    tmdb_direct_import:  'TMDB IMPORT',
    chromatic_palette:   'Palette',
    palette_hint:        'click to filter',
    learn_more:          'Source: TMDb',
    collection_name:     'Collection name',
    collection_desc:     'Description (optional)',
    create_collection_btn:'Create collection',
    auth_choose_avatar:  'Choose your avatar',
    auth_username:       'Username',
    auth_email:          'Email address',
    auth_username_email: 'Email or Username',
    auth_password:       'Password',
    register_btn:        'Create my account',
    register:            'Create an account',
    login:               'Log in',
    new_collection:      'New Collection',
    copied_hex:          'Hex code copied to clipboard!',
    register_hero_desc:  'Join the CineChroma community and organize your poster collections.',
    register_step1_title: 'What is your email address?',
    register_step1_desc: 'We will use this address to secure your account and sync your collections.',
    register_step1_placeholder: 'alex@example.com',
    register_step1_error: 'Please enter a valid email address.',
    register_step2_title: 'Choose a password',
    register_step2_desc: 'Choose a strong password: it must meet the five rules below.',
    register_step2_error: 'The password does not meet every rule, or the two entries differ.',
    register_step3_title: 'What is your name?',
    register_step3_desc: 'How should we call you? Enter your full name.',
    register_step3_placeholder: 'Alex Smith',
    register_step3_error: 'Please enter your name.',
    register_step4_title: 'How old are you?',
    register_step4_desc: 'This information helps us personalize your experience (must be 13 or older).',
    register_step4_error: 'Please enter a valid age (minimum 13 years old).',
    register_step5_title: 'Username & Avatar',
    register_step5_desc: 'Choose your unique username and your colored animal avatar to complete registration.',
    register_step5_error: 'Please enter a username.',
    suggestions:         'Suggestions:',
    choose_avatar:       'Choose your avatar:',
    already_registered:  'Already registered?',
    register_step_x_of_y: 'Step {current} of {total}',
    next:                'Next',
    back:                'Back',
    register_toast_success: 'Account successfully created!',
    auth_forgot: 'Forgot your password?',
    auth_forgot_title: 'Reset your password',
    auth_forgot_desc: 'Enter your account email: you will receive a link to choose a new password.',
    auth_forgot_btn: 'Send the link',
    auth_forgot_sent: 'If an account exists with this address, an email is on its way.',
    auth_back_login: 'Back to log in',
    auth_resend: 'Resend the confirmation email',
    auth_resent: 'Confirmation email sent again.',
    auth_email_confirmed: 'Email confirmed: welcome to CineChroma!',
    auth_email_changed: 'New email address confirmed.',
    auth_recovery_prompt: 'Choose your new password below.',
    auth_email_change_sent: 'A confirmation link was sent: your address will change once you open it.',
    auth_new_password: 'New password',
    auth_confirm_password: 'Confirm password',
    auth_change_password_btn: 'Change password',
    auth_password_changed: 'Password changed.',
    auth_password_short: 'The password needs at least 8 characters, including a lowercase, an uppercase, a digit and a symbol.',
    auth_password_mismatch: 'The two passwords do not match.',
    profile_security: 'Account security',
    profile_delete_account: 'Delete my account',
    profile_delete_confirm: 'Permanently delete your account, favorites and collections? This cannot be undone.',
    profile_account_deleted: 'Account deleted.',
    register_pw_confirm_placeholder: 'Confirm the password',
    register_username_invalid: '3 to 20 characters: letters, digits, "_", "." or "-".',
    register_username_taken: 'This username is already taken.',
    register_check_title: 'Check your inbox',
    register_check_desc: 'A confirmation link was sent to {email}. Open it to activate your account (check your spam folder).',
    register_creating: 'Creating…',
    profile_settings: 'Account settings',
    profile_member_since: 'Member since {date}',
    profile_stat_favs: 'Favorites',
    profile_stat_cols: 'Collections',
    profile_stat_sorted: 'Posters sorted',
    profile_palette_title: 'The palette of your favorites',
    profile_palette_hint: 'Click a colour to find it in the gallery',
    profile_section_profile: 'Profile',
    profile_section_password: 'Password',
    profile_section_danger: 'Delete account',
    profile_danger_desc: 'Permanently erases your account, favorites and collections.',
    profile_avatar_url: 'Or an image address:',
    welcome_kicker: 'Account activated',
    welcome_title: 'Welcome, {nom}.',
    welcome_desc: 'Your space is ready: your favorites and collections now follow you on all your devices.',
    welcome_s1_t: 'Pick a colour',
    welcome_s1_d: 'The gallery shows the posters that wear it.',
    welcome_s2_t: 'Keep what you love',
    welcome_s2_d: 'The heart saves a poster to your favorites.',
    welcome_s3_t: 'Sort them',
    welcome_s3_d: 'Build collections your own way.',
    welcome_cta: 'Start exploring',
    welcome_profile: 'See my profile',
    sort_open: 'Sort',
    sort_review: 'Review',
    sort_pending_one: '{n} poster to sort',
    sort_pending_many: '{n} posters to sort',
    sort_all_done: 'All your favorites are sorted.',
    sort_mode_title: 'Sort my favorites',
    sort_mode_review: 'Review my sorting',
    sort_hint: 'Put this poster in a collection.',
    sort_no_collection: 'No collection yet: create the first one below.',
    sort_new_placeholder: 'New collection…',
    sort_new_btn: 'Create and add',
    sort_back: 'Back',
    sort_skip: 'Skip',
    sort_close: 'Close',
    sort_keys: '1–9 add · Shift + 1–9 add and stay · → skip · ← back · N new collection',
    sort_type_movie: 'Movie',
    sort_type_tv: 'Series',
    sort_done_title: 'All sorted.',
    sort_done_title_none: 'End of the pile.',
    sort_done_desc: '{r} poster{rs} sorted, {p} skipped.',
    sort_see_collections: 'See my collections',
    register_email_taken: 'An account already exists with this address. Log in instead.',
    register_email_checking: 'Checking…',
    pw_rule_longueur: 'At least 8 characters',
    pw_rule_minuscule: 'A lowercase letter',
    pw_rule_majuscule: 'An uppercase letter',
    pw_rule_chiffre: 'A digit',
    pw_rule_symbole: 'A symbol (! ? # @ …)',
    search_by_image:     'Search by image',
    pick_color_btn_title: 'Choose a color',
    change_language:     'Change language',
    toggle_theme:        'Toggle theme',
    user_profile_title:  'My Profile / Login',
    navigation:          'Navigation',
    filter_mode_or_desc_short: 'one color is enough',
    filter_mode_and_desc_short: 'all colors required',
    filters_menu_short:  'Filters',
    pick_color:          'Color',

    // Profile page translations
    profile_full_name:   'Full name',
    profile_age:         'Age',
    profile_save_btn:    'Save changes',
    profile_login_title: 'Log in to your space',
    profile_login_subtitle:'Log in to retrieve your favorites and poster collections.',
    profile_no_account:  'No account yet?',
    profile_info_name:   'Full name:',
    profile_info_age:    'Age:',
    profile_info_joined: 'Joined on:',
    profile_btn_edit:    'Edit profile',
    profile_empty_likes_title:'No favorites yet',
    profile_empty_likes_desc:'Explore the catalog and add posters to your favorites by clicking the heart icon.',
    profile_btn_explore_gallery:'Explore gallery',
    profile_collections_subtitle:'Your collections',
    profile_btn_create_collection:'+ New collection',
    profile_empty_cols_title:'No collections created',
    profile_empty_cols_desc:'Group your favorite posters into custom themed collections.',
    profile_btn_back_to_cols:'Back to collections',
    profile_btn_edit_col:'Edit',
    profile_btn_delete_col:'Delete',
    profile_empty_col_detail_title:'This collection is empty',
    profile_empty_col_detail_desc:'Browse the main gallery and use the bookmark icon of a poster to add it to this collection.',
    profile_btn_browse_posters:'Browse posters',
    profile_toast_saved: 'Profile saved!',
    profile_toast_col_updated:'Collection updated.',
    profile_toast_col_created:'Collection created successfully!',
    profile_toast_empty_cols:'No collections created yet.',
    profile_confirm_delete_col:'Are you sure you want to delete the collection "{name}"?',
    profile_toast_col_deleted:'Collection deleted.',
    profile_toast_fav_removed:'Removed from favorites.',
    profile_toast_fav_added: 'Added to favorites!',
    profile_toast_col_removed:'Removed from collection.',
    profile_toast_col_added_to:'Added to collection "{name}"',
    profile_toast_col_removed_from:'Removed from collection "{name}"',
    profile_toast_login_success:'Log in successful!',
    profile_toast_logout_success:'Logged out successfully.',
    profile_toast_db_error:'Error loading database.',
    profile_col_empty_folder:'Empty folder',
    profile_col_no_desc: 'No description',
    profile_col_any_no_desc:'No description',
    profile_summary_no_available:'Summary not available.',
    profile_unknown_title:'Unknown title',
    profile_unknown_director:'Unknown',
    profile_unknown_year: 'Unknown',
    season_general:      'General',
    season_special:      'Special',
    season_short:        'S',
    season_singular:     'season',
    seasons_plural:      'seasons',
    episode_singular:    'episode',
    episodes_plural:     'episodes'
  },
  ja: {
    ab_lead: 'CineChromaは映画・ドラマ・アニメのポスターを色で整理しています。色を選ぶと、その色を含むポスターが表示されます。',
    ab_counts: 'ポスター{affiches}枚 · 作品{oeuvres}本 · 1枚につき5色',
    ab_cta: 'サイトを開く →',
    ab_video_title: '1分でわかるCineChroma',
    ab_try_label: 'ここで試す',
    ab_try_intro: '色をタップしてください。サイトの実際の検索結果がその場で表示されます。',
    ab_try_pick: '色 · ここでは3色まで',
    ab_try_custom: 'ほかの色',
    ab_try_image: '画像から',
    ab_try_image_note: '画像から3色を抽出します。画像はお使いの端末内で解析され、どこにも送信されません。',
    ab_try_tol: '精度',
    ab_try_strict: '厳しめ',
    ab_try_loose: 'ゆるめ',
    ab_try_and: 'すべての色',
    ab_try_or: 'いずれか1色',
    ab_try_count: '{n}作品',
    ab_try_count_one: '1作品',
    ab_try_none: '該当なし：精度をゆるめてください。',
    ab_try_loading: '検索中…',
    ab_try_error: 'サーバーが応答していません。',
    ab_try_retry: '再試行',
    ab_try_choose: '色を1つ以上選んでください。',
    ab_try_share: 'この検索のリンク',
    ab_try_copy: 'コピー',
    ab_try_copied: 'コピーしました',
    ab_try_all: 'すべての結果を見る →',
    ab_try_share_note: 'URLに色と精度が保存されるので、送ればそのまま同じポスターが表示されます。',
    ab_how_label: '仕組み',
    ab_how1_t: 'ポスター',
    ab_how1_d: 'ポスターは共同編集の映画データベースTMDbから取得しています。各作品に複数のポスター（文字なし・原語版・世界各国版）があり、毎週月曜日にロボットが更新します。',
    ab_how2_t: 'ポスターごとに5色',
    ab_how2_d: '各ポスターを主要な5色と、それぞれが占める割合に分解します。計算（k-means法）は、色の差が人の知覚に近いCIELAB色空間で行います。',
    ab_how3_t: '検索',
    ab_how3_d: '近い色がポスターの面積の10%以上を占めると、その色に一致します。「精度」で近さの基準を調整できます。複数の色を選ぶと、すべての色を含むポスター（または、いずれか1色を含むポスター）が表示されます。',
    ab_lab_title: '内部のしくみ',
    ab_lab_intro: 'ポスターと色を選ぶか、ポスターの色をタップしてください。そのポスターが一致するかどうかをエンジンがどう判定するかが見られます。',
    ab_lab_color: '探す色',
    ab_lab_col_color: 'ポスターの色',
    ab_lab_col_share: '割合',
    ab_lab_col_dist: '色差 ΔE',
    ab_lab_close: '近い',
    ab_lab_far: '遠い',
    ab_lab_yes: '一致：面積の{p}%がこの色に近い（10%以上で一致）。',
    ab_lab_no: '不一致：近い色は面積の{p}%しかありません（10%以上が必要）。',
    ab_lab_note: 'ΔEはCIELABでの2色の差です。2前後ならほとんど見分けがつかず、50を超えるとはっきり別の色です。差が精度より小さい色を「近い」とみなします。',
    ab_do_label: 'ほかにも',
    ab_do4_t: 'ポスターを保存する',
    ab_do4_d: 'アカウントがあれば、お気に入りとコレクションをすべての端末で使えます。',
    ab_do5_t: '作品を提案する',
    ab_do5_d: '作品が見つからない場合はTMDbから提案できます。確認後にデータベースへ追加されます。',
    ab_do6_t: '遊ぶ',
    ab_do6_d: '色をテーマにした4つのゲーム：CouleurQuiz、PalettePure、ChronoChroma、AfficheFlou。',
    ab_do7_t: '数字で見る',
    ab_do7_d: '統計ページでは、データベース全体の色を年代別・ジャンル別に見られます。',
    ab_project_label: 'プロジェクト',
    ab_project_d1: 'CineChromaは、CPES「データサイエンス・芸術・文化」課程の学年末の学生プロジェクトです。無料・広告なし・非営利です。',
    ab_project_d2: 'サイトはフレームワークなしのJavaScriptで作られています。ホスティングはVercel、アカウントと検索はSupabase（フランクフルトのサーバー）、データとポスターはTMDbを利用しています。',
    ab_contact_link: 'お問い合わせ →',
    ab_legal_label: '法的情報',
    ab_legal_updated: '最終更新：2026年12月22日',
    ab_l_edit_t: '運営者',
    ab_l_edit_d: 'CineChroma（cinechroma.fr）は、学生プロジェクト（CPES「データサイエンス・芸術・文化」課程）として制作された非営利のサイトです。無料・広告なし・販売なし。運営者への連絡はお問い合わせページから。',
    ab_l_host_t: 'ホスティング',
    ab_l_host_d1: 'サイト：Vercel Inc.（440 N Barranca Ave #4133, Covina, CA 91723, アメリカ合衆国）— vercel.com',
    ab_l_host_d2: 'アカウント・お気に入り・検索：Supabase — supabase.com（サーバーはドイツ・フランクフルト）',
    ab_l_ip_t: '知的財産',
    ab_l_ip_d1: '本サイトの文章・デザイン・コードは、特記のない限り制作者に帰属します。',
    ab_l_ip_d2: 'ポスター・タイトル・あらすじなどの作品情報はTMDb（The Movie Database）から取得しています。本サイトはTMDb APIを使用していますが、TMDbによる承認・認定は受けていません。ポスターの権利は各権利者（スタジオ・配給会社・デザイナー）に帰属し、色の紹介と研究のために非営利で表示しています。',
    ab_l_ip_d3: '権利者の方でポスターや作品の削除をご希望の場合は、お問い合わせページからご連絡ください。削除いたします。',
    ab_l_data_t: '個人データ',
    ab_l_data_who: '管理責任者：本サイトの運営者（お問い合わせページから連絡可能）。',
    ab_l_data_none: 'アカウントなしの場合、個人データは収集しません。設定・お気に入り・コレクションはブラウザ内にのみ保存されます。',
    ab_l_data_account: 'アカウントがある場合、メールアドレス・ユーザー名・お気に入り・コレクション・提案した作品を保存します。用途はアカウントの運用（ログイン、端末間の同期、提案の確認）のみです。法的根拠：アカウント作成によりご依頼いただいたサービスの提供。',
    ab_l_data_keep: 'データはアカウントが存在する間保存されます。プロフィールからいつでもアカウントを削除でき、メールアドレス・ユーザー名・お気に入り・コレクションは消去されます。提案済みの作品は、あなたとの紐付けなしで残ります。',
    ab_l_data_contact: 'お問い合わせフォームのメッセージと入力されたメールアドレスは、返信のためFormspreeを経由して送信されます。',
    ab_l_data_rights: 'データの開示・訂正・削除・エクスポート、利用への異議は、お問い合わせページからご請求いただけます。権利が尊重されていないと思われる場合は、フランスのデータ保護機関CNIL（cnil.fr）に申し立てができます。',
    ab_l_third_t: '外部サービス',
    ab_l_third_d: '表示のため、本サイトは外部サーバーから要素を読み込みます（これらのサーバーにはIPアドレスが伝わります）：ポスターはTMDb、フォントはGoogle Fonts、検索とアカウントはSupabaseから。Vercel（ホスティング）とFormspree（お問い合わせ）は米国企業です。アカウントのデータはフランクフルトのSupabaseに保存されます。',
    ab_l_cookies_t: 'Cookieとローカルストレージ',
    ab_l_cookies_d: '本サイトは広告Cookieやアクセス解析ツールを使用しません。動作に必要な情報（言語、テーマ、お気に入り、コレクション、ゲームのスコア、ログイン中はセッション）のみをブラウザのローカルストレージに保存します。ブラウザの設定からいつでも削除できます。',
    ab_l_resp_t: '免責',
    ab_l_resp_d: '作品情報はTMDbから取得しており、誤りを含む場合があります。パレットは自動で計算されています。メンテナンスなどでサイトが停止することがあります。リンク先のサイト（TMDb、配信サービスなど）はCineChromaの管理外です。',
    ab_l_law_t: '準拠法',
    ab_l_law_d: '本表示はフランス法に準拠します。',
      nav_gallery:         'ギャラリー',
      favorites:           'お気に入り',
      nav_collections:     'コレクション',
      nav_profile:         'プロフィール',
      login:               'ログイン',
      register:            '登録',
      logout:              'ログアウト',
      nav_contact:         'お問い合わせ',
      nav_about:           '詳細情報',
      nav_game:            'クイズ',
      nav_stats:           '統計',
      tab_likes:           'お気に入り',
      tab_collections:     'コレクション',
      
      // Contact translations
      contact_badge_text:  'CineChroma 公式チャンネル',
      contact_title:       'お問い合わせ',
      contact_hero_title:  'つながりを保つ',
      contact_subtitle:    'CineChromaに関するご質問、フィードバック、ご提案がございましたら、メッセージをお送りください。できる限り早く返信いたします。',
      contact_name:        '名前 / ニックネーム',
      contact_email:       'メールアドレス',
      contact_message:     'メッセージ',
      contact_send:        'メッセージを送信',
      contact_success:     'メッセージが正常に送信されました！(デモモード - contact.htmlでFormspree IDを設定してください)',
      contact_error:       'メッセージの送信中にエラーが発生しました。もう一度お試しください。',
      
      // About headers and badge
      about_badge_text:    'バージョン 1.0 — 色彩地図',
      about_hero_title:    '映画の色彩豊かな魂を明らかにする',
      about_hero_subtitle: 'CineChromaは、世界の映画ポスターを色彩スペクトルを通じて分解する、インタラクティブなウェブデザインとデータサイエンスの実験です。',
      
      // Metrics
      stat_posters_val:    '{affiches}',
      stat_posters_lbl:    'HDポスター',
      stat_space_val:      'LAB',
      stat_space_lbl:      '知覚空間',
      stat_kmeans_val:     'K-Means',
      stat_kmeans_lbl:     'ローカル抽出',
      stat_clientside_val: '100%',
      stat_clientside_lbl: '無料＆オープン',
      
      back_gallery:        'ポスターギャラリーに戻る',
      
      // Tabs
      about_project_tab:   'プロジェクト',
      about_tech_tab:      '科学とアルゴリズム',
      about_features_tab:  '機能',
      about_legal_tab:     '法的通知',
      
      // Tab 1: Project
      project_heading:     '映画を探索する新しい方法',
      project_intro:       'すべての映画作品には、独自の視覚的刻印があります。スクリーンに最初のカットが表示される前から、映画ポスターは色のパレットを通じて感情、ジャンル、心理的緊張感を伝えています。グラフィックデザイナーやアートディレクターが選ぶ主要な色は、決して偶然ではありません。CineChromaは、映画ファン、デザイナー、そして知的好奇心旺盛な人々に、この色彩シグネチャに基づく視覚的な検索エンジンを提供し、色彩という角度から映画の歴史を再発見してもらうために作成されました。カタログを閲覧すると、魅力的な相関関係に気づくでしょう。心理スリラーの鮮やかな赤、メランコリックなドラマの冷たく不飽和な青、あるいはウェス・アンダーソン、スタンリー・キューブリック、デニス・ヴィルヌーヴといった強い視覚的アイデンティティを持つ監督に特徴的な、飽和した高コントラスト of パレットなどです。',
      project_feat1_title: '映画のキュレーション',
      project_feat1_desc:  '世界の映画遺産から厳選され、常に充実している{affiches}枚のポスターセレクション。白黒のクラシックから現代のブロックバスターまで、各映画は公式のTMDbメタデータで詳細に索引付けされており、視覚パレットをジャンル、公開年、監督などの基準に即座に関連付けることができます。',
      project_feat2_title: '高精度LAB分析',
      project_feat2_desc:  '主要なカラーパレットはおおよそで推定されているわけではありません。オリジナルポスターの色彩分布と密度をピクセルごとに分析して計算されています。抽出された色合いは、映画の視覚クリエイターが意図した美的構造を忠実に再現するために、相対的な重要度順にソートされています。',
      visualizer_title:    '抽出パレット例 (ブレードランナー 2049)',
      visualizer_sub:      '5つのK-Meansクラスター',
      
      // Tab 2: Science & Algorithm
      tech_heading:        '仕組み：色彩処理',
      tech_intro:          '人間的で現実的な方法で色を比較するために、従来のRGB（赤、緑、青）空間だけでは不十分です。CineChromaは、CIELAB（LAB）空間変換とK-Meansクラスタリングアルゴリズムを使用しています。この数学的組み合わせにより、画面に表示される色の近接性が、人間の目が物理世界で実際に色を知覚する方法と密接に一致します。',
      tech_feat1_title:    '1. CIELAB知覚空間',
      tech_feat1_desc:     '各画面の技術的特性に直接依存するRGBストレージ形式とは異なり、CIELAB空間は明度（L）を色彩色軸a（緑-赤軸）およびb（青-黄軸）から分離します。この3次元空間における2つの色間のデルタEユークリッド距離（CIE76）を計算することにより、実際の知覚距離を測定します。これにより、厳密な16進コードがわずかに異なる場合でも、同じ色の雰囲気を共有するポスターを見つけることができます。',
      tech_feat2_title:    '2. ブラウザ内K-Meansクラスタリング',
      tech_feat2_desc:     '独自の画像をインポートすると、ローカル計算スクリプトがパレットを即座に抽出します。K-Meansは、カラーセントロイドの座標を反復的に調整することにより、ピクセルを5つの明確なクラスターにグループ化する非監視クラスタリングアルゴリズムです。このプロセスは、ブラウザのネイティブHTML5 Canvas APIを使用してクライアント側で100%実行されるため、ファイルがサーバーに送信されることはありません。',
      code_comment:        '// CIELAB空間でのデルタE距離計算',
      
      // Tab 3: Features
      features_heading:    'CineChromaの主な機能',
      features_intro:      'モバイルとデスクトップ画面の両方でスムーズにナビゲーションできるように設計されており、視覚的な探索を楽しいものにするためのUXの工夫が満載です。グラフィックデザインのインスピレーションを得て、アイデアを整理するためのプロフェッショナルなツールが揃っています。',
      features_feat1_title:'Cosmos.so風2Dピッカー',
      features_feat1_desc: '2次元シェーダー（彩度 × 明度）を介してターゲットの色合いを正確に選択し、最大5色を同時に組み合わせることができます。このピッカーにより、複雑な色彩調和に従って映画データベースを細かくフィルタリングできます。',
      features_feat2_title:'画像検索 (ドロップゾーン)',
      features_feat2_desc: '画像、スクリーンショット、または写真をドロップゾーンにドラッグ＆ドロップします。内蔵のK-Meansアルゴリズムがミリ秒単位でパレットを抽出し、同じ美的シグネチャを持つポスターを即座に特定します。',
      features_feat3_title:'映画・ドラマ・アニメのTMDb直接インポート',
      features_feat3_desc: '見たい映画、ドラマ、アニメがまだ登録されていませんか？TMDbの世界カタログから直接検索できます。ワンクリックで公式ポスターをダウンロードし、K-Meansカラーパレットを計算して、リアルタイムでギャラリーに追加できます。',
      features_feat4_title:'自動データ同期・更新',
      features_feat4_desc: '手動操作なしで常に最新データを維持するため、バックグラウンドの自動パイプラインが毎週および最新公開作についてTMDb APIと連携します。興行収入、予算、評価、最新の公式ポスターが自動的に更新・同期されます。',
      features_feat5_title:'URLディープリンク',
      features_feat5_desc: 'ワンクリックで探索を共有。フィルターの組み合わせ、ソートオプション、または色の許容基準のしきい値はすべて、アドレスバーのパラメータにリアルタイムでエンコードされます（ディープリンク）。リンクを開いた人は、まったく同じポスターの選択を目にすることになります。',
      features_feat6_title:'お気に入りとローカルコレクション',
      features_feat6_desc: '登録なしですぐに開始できます！カスタムテーマ別コレクションを作成したり、お気に入りに映画を追加してアイデアを整理できます。リストはブラウザのlocalStorageにローカルに保存されます。',
      features_coming_soon:'近日公開',
      features_feat7_title:'3D色彩クラウド',
      features_feat7_desc: '各ポスターがCIELAB空間のカラーポイントとして表される3次元空間に飛び込みましょう。WebGL (Three.js)でリアルタイムに描画されるこのインタラクティブなクラウドにより、世界映画の色彩マップを物理的にナビゲートできます。',
      features_feat8_title:'ゲーム — 色彩クイズ',
      features_feat8_desc: '色彩パレットだけで映画を特定できますか？この映画ミニゲームでは、難易度が上がる5つのラウンドで挑戦します。行き詰まった場合は3つのヒントが利用可能で、スコアは速度と使用したヒントによって決まります。',
      features_feat9_title:'ユニバーサルポスターカタログ',
      features_feat9_desc: '世界映画の多彩な美学を探求：テキストなしポスター（純粋な色彩探索のための文字なしポスター）、原産国別ポスター、国際版ポスターを各映画詳細から自由にフィルタリングして鑑賞できます。',
      features_feat10_title:'アカウントシステムとプロフィール',
      features_feat10_desc: 'CineChromaアカウントを作成して体験をパーソナライズ。アバターを選択し、お気に入りを名前付きコレクションに整理し、ゲーム統計を追跡します。すべてローカルに保存され、プライバシーは完全に守られます。',
      
      // Tab 4: Legal (Amplified)
      about_legal_title:   '法的通知とクレジット',
      legal_section_editor:'サイト運営・管理',
      legal_editor_desc:   'CineChromaウェブサイト（cinechroma.fr）は、デジタルアーティスト、映画ファン、ソフトウェア開発者の独立したコレクティブによって運営・管理されています。本プロジェクトは、世界映画ポスターの色彩構成を分析・可視化することを目的とした、非営利の技術的・芸術的実験ショーケースです。ご質問やご連絡は、ナビゲーション内のお問い合わせフォームより承っております。',
      legal_section_host:  'ホスティングとセキュリティ',
      legal_host_desc:     'CineChromaウェブサイトは、グローバルなクラウドインフラサーバー上で静的かつ安全にホストされており、高い可用性と最適な読み込み速度を保証します。通信はエンドツーエンドのHTTPS暗号化（TLS 1.3）で保護されています。サードパーティの動的アプリケーションサーバーはお客様の閲覧操作に介入しません。',
      legal_section_data:  'TMDbデータ、映画の追加および知的財産権',
      legal_data_desc:     'CineChromaは、メタデータ（タイトル、公開日、ジャンル、予算、興行収入）の取得およびユーザーによる映画のオンデマンド追加のために、TMDb (The Movie Database)の公開APIを使用しています。本サイトはTMDbと提携しておらず、公式認定も受けていません。映画のポスター、ロゴ、オリジナルビジュアルは、それぞれの制作スタジオ、配給会社、権利所有者の独占的な知的財産です。その表示および色彩分析（K-Means / CIELAB）は、引用権およびフェアユース（公正利用）の規定に基づき、文化的な図解、芸術的批評、非商業的な視覚分析のみを目的として行われています。もし作品の権利所有者であり、掲載の取り消しをご希望される場合は、お問い合わせフォームよりご連絡いただければ速やかに対応いたします。',
      legal_section_cookies:'個人データ、クッキーおよびGDPRコンプライアンス',
      legal_cookies_desc:  '一般データ保護規則（GDPR）に従い、CineChromaはプライバシー・バイ・デザイン（設計段階からのプライバシー保護）を採用しています。トラッキングクッキー、広告追跡、侵入的な行動分析ツール（Google Analytics等）はお使いの端末に一切配置されません。お気に入り、コレクション、ゲーム履歴、追加された映画はすべてお客様のブラウザのローカルストレージ（localStorage）内にのみ保存されます。ご自身のデータを完全に管理でき、いつでも初期化できます。',
      
      // Game translations
      game_start_title:    'CINECHROMA クイズ',
      game_start_desc:     '色彩を通して映画の知識をテストしましょう。',
      game_rule_1:         '色彩の特徴から映画を特定します',
      game_rule_2:         '難易度が上がる全5ラウンド',
      game_rule_3:         '迷ったときに使える3つのヒント',
      game_btn_start:      'プレイ',
      game_round:          'ラウンド',
      game_score:          'スコア:',
      game_difficulty_easy:'初級',
      game_difficulty_medium:'中級',
      game_difficulty_hard:'上級',
      game_hint_prefix:    'ヒント',
      game_use_hint:       'ヒントを使用',
      game_hint_3_text:    'ポスターのぼやけたシルエットが背景に表示されています。',
      game_next_round:     '次へ ➔',
      game_see_results:    '結果を見る',
      game_hints_used_label:'使用したヒント：',
      game_end_title:      'ゲーム終了',
      game_end_score:      '最終スコア：',
      game_btn_replay:     'もう一度プレイ',

      // Hub & Config
      game_hub_kicker:     'シネマアーケード',
      game_hub_badge:      '色彩の挑戦',
      game_hub_title:      'ミニゲーム',
      game_hub_subtitle:   '色彩チャレンジを選んでください',
      game_hub_back:       '← 戻る',
      game_config_title:   '設定',
      game_config_start:   'ゲームを開始',
      game_config_difficulty: '難易度',
      game_config_universe: 'ユニバース',
      game_config_rounds:  'ラウンド',
      game_config_time:    '時間',
      game_diff_easy:      '初級',
      game_diff_medium:    '中級',
      game_diff_hard:      '上級',
      game_diff_mixed:     'ランダム',
      game_universe_all:   'すべての映画',
      game_universe_popular: '🔥 人気作品',
      game_universe_animation: '🎨 アニメーション',
      game_universe_disney: '🏰 ディズニー',
      game_universe_marvel: '⚡ マーベル',
      game_universe_dc:    '🦇 DCコミックス',
      game_universe_anime: '🌸 日本アニメ',
      game_universe_horreur: '👻 ホラー',
      game_universe_scifi: '🚀 SF作品',
      game_universe_series: '📺 ドラマ・シリーズ',
      game_rounds_5:       '5ラウンド',
      game_rounds_10:      '10ラウンド',
      game_rounds_20:      '20ラウンド',
      game_time_30:        '30秒',
      game_time_60:        '60秒',
      game_time_90:        '90秒',

      // Quick Play
      game_quick_name:     'クイックプレイ',
      game_quick_tag:      '⚡ 即時',
      game_quick_desc:     '設定不要で名作5問のゲームを今すぐ開始します。',

      // CouleurQuiz
      game_cq_name:        'カラークイズ',
      game_cq_desc:        '5色のパレットから映画を当ててください。',
      game_cq_tag:         'クラシック',

      // PalettePure
      game_pp_name:        'パレットピュア',
      game_pp_desc:        '提案の中から欠けている色を見つけてください。',
      game_pp_tag:         '色彩眼',
      game_pp_question:    '欠けている色はどれですか？',
      game_pp_correct:     '正解の色！',
      game_pp_wrong:       '色が違います',

      // ChronoChroma
      game_cc_name:        'クロノクロマ',
      game_cc_desc:        '制限時間内に最大数の映画を当ててください。',
      game_cc_tag:         'スピード',
      game_cc_time_left:   '残り時間',
      game_cc_films_done:  '回答済み',
      game_cc_end_title:   '時間切れ！',
      game_cc_end_score:   '正解数：',

      // AfficheFlou
      game_af_name:        'ポスタークイズ',
      game_af_desc:        'ぼかしたポスターから映画を当ててください。段階的に明らかになっていきます。',
      game_af_tag:         'ビジュアル',
      game_af_reveal_more: 'もっと見せる',
      game_af_blur_tip:    'ぼかし',
      game_af_blur_tip_1:  'とてもぼやけている',
      game_af_blur_tip_2:  'ぼやけている',
      game_af_blur_tip_3:  '少しクリア',
      game_af_blur_tip_4:  '公開',

      game_best_score:     'ベストスコア',
      game_accuracy:       '正答率',
      game_hints_total:    'ヒント使用数',
      game_play_again:     'もう一度',
      game_change_game:    'ゲームを変更',

      // Shared Profile & Index missing translations
      download_poster:     'ポスターをダウンロード',
      watch_trailer:       '予告編',
      director:            '監督',
      release:             '公開日',
      runtime:             '上映時間',
      language:            '言語',
      budget:              '予算',
      revenue:             '興行収入',
      refresh_data_hint:   '推奨される更新：最近の公開作品または未完全な財務データ',
      refresh_data_std:    'TMDbデータを更新（予算、興行収入、評価など）',
      refresh_tmdb_data:   'TMDbデータを更新（予算、興行収入など）',
      data_updated_success:'TMDbデータが正常に更新されました！',
      recent_release_badge:'新作映画',
      nav_add_movie:       '作品を提案',
      add_movie_title:     '作品を提案',
      add_movie_desc:      'TMDbで探して送信してください。提案はすべて確認してから追加されます。',
      add_movie_placeholder:'映画・ドラマ・アニメのタイトル...',
      add_movie_from_tmdb: '提案する →',
      film_not_found_prompt:'まだCineChromaにありませんか？',
      film_added_success:  '作品が正常に追加されました！',
      tmdb_direct_import:  'TMDBインポート',
      chromatic_palette:   'パレット',
      palette_hint:        'クリックしてフィルタリング',
      learn_more:          'ソース: TMDb',
      collection_name:     'コレクション名',
      collection_desc:     '説明（任意）',
      create_collection_btn:'コレクションを作成',
      auth_choose_avatar:  'アバターを選択',
      auth_username:       'ユーザー名',
      auth_email:          'メールアドレス',
      auth_username_email: 'メールまたはユーザー名',
      auth_password:       'パスワード',
      register_btn:        'アカウントを作成',
      new_collection:      '新しいコレクション',
      copied_hex:          '16進数コードがクリップボードにコピーされました！',
      register_hero_desc:  'CineChromaコミュニティに参加して、ポスターコレクションを整理しましょう。',
      register_step1_title: 'メールアドレスを教えてください。',
      register_step1_desc: 'このアドレスは、アカウントの保護とコレクションの同期に使用されます。',
      register_step1_placeholder: 'name@example.com',
      register_step1_error: '有効なメールアドレスを入力してください。',
      register_step2_title: 'パスワードを設定してください。',
      register_step2_desc: '下の5つの条件を満たす安全なパスワードを設定してください。',
      register_step2_error: 'すべての条件を満たしていないか、2回の入力が一致しません。',
      register_step3_title: 'お名前を教えてください。',
      register_step3_desc: 'どのようにお呼びすればよろしいですか？フルネームを入力してください。',
      register_step3_placeholder: '田中 太郎',
      register_step3_error: 'お名前を入力してください。',
      register_step4_title: 'ご年齢を教えてください。',
      register_step4_desc: 'この情報は体験をパーソナライズするのに役立ちます（13歳以上である必要があります）。',
      register_step4_error: '有効な年齢を入力してください（最低13歳）。',
      register_step5_title: 'ユーザー名とアバター',
      register_step5_desc: '固有のユーザー名とカラフルな動物のアバターを選択して、登録を完了します。',
      register_step5_error: 'ユーザー名を入力してください。',
      suggestions:         '候補：',
      choose_avatar:       'アバターを選択してください：',
      already_registered:  '登録済みですか？',
      register_step_x_of_y: 'ステップ {current} / {total}',
      next:                '次へ',
      back:                '戻る',
      register_toast_success: 'アカウントが正常に作成されました！',
      auth_forgot: 'パスワードをお忘れですか？',
      auth_forgot_title: 'パスワードの再設定',
      auth_forgot_desc: 'アカウントのメールアドレスを入力してください。新しいパスワードを設定するリンクをお送りします。',
      auth_forgot_btn: 'リンクを送信',
      auth_forgot_sent: 'このアドレスのアカウントがあれば、メールを送信しました。',
      auth_back_login: 'ログインに戻る',
      auth_resend: '確認メールを再送信',
      auth_resent: '確認メールを再送信しました。',
      auth_email_confirmed: 'メールアドレスを確認しました。CineChromaへようこそ！',
      auth_email_changed: '新しいメールアドレスを確認しました。',
      auth_recovery_prompt: '下で新しいパスワードを設定してください。',
      auth_email_change_sent: '確認リンクを送信しました。リンクを開くとアドレスが変更されます。',
      auth_new_password: '新しいパスワード',
      auth_confirm_password: 'パスワードの確認',
      auth_change_password_btn: 'パスワードを変更',
      auth_password_changed: 'パスワードを変更しました。',
      auth_password_short: 'パスワードは8文字以上で、小文字・大文字・数字・記号を含めてください。',
      auth_password_mismatch: 'パスワードが一致しません。',
      profile_security: 'アカウントのセキュリティ',
      profile_delete_account: 'アカウントを削除',
      profile_delete_confirm: 'アカウント、お気に入り、コレクションを完全に削除しますか？元に戻せません。',
      profile_account_deleted: 'アカウントを削除しました。',
      register_pw_confirm_placeholder: 'パスワードを再入力',
      register_username_invalid: '3〜20文字：英数字、「_」「.」「-」。',
      register_username_taken: 'このユーザー名は使用されています。',
      register_check_title: 'メールを確認してください',
      register_check_desc: '{email} に確認リンクを送信しました。リンクを開いてアカウントを有効にしてください（迷惑メールもご確認ください）。',
      register_creating: '作成中…',
      profile_settings: 'アカウント設定',
      profile_member_since: '{date}から利用',
      profile_stat_favs: 'お気に入り',
      profile_stat_cols: 'コレクション',
      profile_stat_sorted: '整理したポスター',
      profile_palette_title: 'お気に入りのパレット',
      profile_palette_hint: '色をクリックするとギャラリーで検索します',
      profile_section_profile: 'プロフィール',
      profile_section_password: 'パスワード',
      profile_section_danger: 'アカウントの削除',
      profile_danger_desc: 'アカウント、お気に入り、コレクションを完全に削除します。',
      profile_avatar_url: 'または画像のURL：',
      welcome_kicker: 'アカウントが有効になりました',
      welcome_title: 'ようこそ、{nom}さん。',
      welcome_desc: '準備が整いました。お気に入りとコレクションはすべてのデバイスで同期されます。',
      welcome_s1_t: '色を選ぶ',
      welcome_s1_d: 'その色を持つポスターが表示されます。',
      welcome_s2_t: 'お気に入りを保存',
      welcome_s2_d: 'ハートでポスターをお気に入りに追加します。',
      welcome_s3_t: '整理する',
      welcome_s3_d: '自分だけのコレクションを作成できます。',
      welcome_cta: '探索をはじめる',
      welcome_profile: 'プロフィールを見る',
      sort_open: '整理する',
      sort_review: '見直す',
      sort_pending_one: '未整理のポスター {n} 枚',
      sort_pending_many: '未整理のポスター {n} 枚',
      sort_all_done: 'お気に入りはすべて整理済みです。',
      sort_mode_title: 'お気に入りを整理',
      sort_mode_review: '整理を見直す',
      sort_hint: 'このポスターをコレクションに追加しましょう。',
      sort_no_collection: 'コレクションがまだありません。下で作成してください。',
      sort_new_placeholder: '新しいコレクション…',
      sort_new_btn: '作成して追加',
      sort_back: '戻る',
      sort_skip: 'スキップ',
      sort_close: '閉じる',
      sort_keys: '1–9 追加 · Shift + 1–9 追加して留まる · → スキップ · ← 戻る · N 新規コレクション',
      sort_type_movie: '映画',
      sort_type_tv: 'シリーズ',
      sort_done_title: '整理完了。',
      sort_done_title_none: 'おしまい。',
      sort_done_desc: '{r} 枚を整理、{p} 枚をスキップ。',
      sort_see_collections: 'コレクションを見る',
      register_email_taken: 'このアドレスのアカウントは既に存在します。ログインしてください。',
      register_email_checking: '確認中…',
      pw_rule_longueur: '8文字以上',
      pw_rule_minuscule: '小文字を1つ',
      pw_rule_majuscule: '大文字を1つ',
      pw_rule_chiffre: '数字を1つ',
      pw_rule_symbole: '記号を1つ（! ? # @ …）',
      search_by_image:     '画像で検索',
      pick_color_btn_title: '色を選択',
      change_language:     '言語を変更',
      toggle_theme:        'テーマを切り替え',
      user_profile_title:  'プロフィール / ログイン',
      navigation:          'ナビゲーション',
      filter_mode_or_desc_short: 'いずれかの色に一致',
      filter_mode_and_desc_short: 'すべての色に一致',
      filters_menu_short:  'フィルター',
      pick_color:          '色',

      // Profile page translations
      profile_full_name:   'フルネーム',
      profile_age:         '年齢',
      profile_save_btn:    '変更を保存',
      profile_login_title: 'スペースへログイン',
      profile_login_subtitle:'ログインしてお気に入りやコレクションを同期します。',
      profile_no_account:  'アカウントをお持ちでないですか？',
      profile_info_name:   'フルネーム：',
      profile_info_age:    '年齢：',
      profile_info_joined: '登録日：',
      profile_btn_edit:    'プロフィールを編集',
      profile_empty_likes_title:'お気に入りはまだありません',
      profile_empty_likes_desc:'カタログを探索し、ハートアイコンをクリックしてお気に入りにポスターを追加してください。',
      profile_btn_explore_gallery:'ギャラリーを探索',
      profile_collections_subtitle:'コレクション一覧',
      profile_btn_create_collection:'＋ 新しいコレクション',
      profile_empty_cols_title:'作成されたコレクションはありません',
      profile_empty_cols_desc:'お気に入りのポスターをカスタムテーマ別コレクションにグループ化します。',
      profile_btn_back_to_cols:'コレクションに戻る',
      profile_btn_edit_col:'編集',
      profile_btn_delete_col:'削除',
      profile_empty_col_detail_title:'このコレクションは空です',
      profile_empty_col_detail_desc:'メインギャラリーを探索し、ポスターのブックマークアイコンを使用してお気に入りに追加します。',
      profile_btn_browse_posters:'ポスターをブラウズ',
      profile_toast_saved: 'プロフィールを保存しました！',
      profile_toast_col_updated:'コレクションを更新しました。',
      profile_toast_col_created:'コレクションを作成しました！',
      profile_toast_empty_cols:'コレクションはまだ作成されていません。',
      profile_confirm_delete_col:'コレクション「{name}」を削除してもよろしいですか？',
      profile_toast_col_deleted:'コレクションを削除しました。',
      profile_toast_fav_removed:'お気に入りから削除しました。',
      profile_toast_fav_added: 'お気に入りに追加しました！',
      profile_toast_col_removed:'コレクションから削除しました。',
      profile_toast_col_added_to:'コレクション「{name}」に追加しました',
      profile_toast_col_removed_from:'コレクション「{name}」から削除しました',
      profile_toast_login_success:'ログインに成功しました！',
      profile_toast_logout_success:'ログアウトしました。',
      profile_toast_db_error:'データベースの読み込みエラー。',
      profile_col_empty_folder:'空のフォルダ',
      profile_col_no_desc: '説明なし',
      profile_col_any_no_desc:'説明なし',
      profile_summary_no_available:'概要は利用できません。',
      profile_unknown_title:'不明なタイトル',
      profile_unknown_director:'不明',
      profile_unknown_year: '不明',
      season_general:      '全体',
      season_special:      '特別',
      season_short:        'S',
      season_singular:     'シーズン',
      seasons_plural:      'シーズン',
      episode_singular:    '話',
      episodes_plural:     '話'
    }
};

const state = {
  lang: localStorage.getItem('cinechroma_lang') || 'fr',
  theme: localStorage.getItem('cinechroma_theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
};

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

function t(key) {
  return avecCompteurs((I18N[state.lang] || I18N.fr)[key] || key);
}

// Nombres d'œuvres et d'affiches : « {oeuvres} » et « {affiches} » dans les textes traduits.
// Valeurs de secours ici ; les vraies viennent de compteurs.json, recalculé chaque lundi par la synchro.
const COMPTEURS = { oeuvres: 16256, affiches: 99499 };
function avecCompteurs(texte) {
  if (typeof texte !== 'string' || !texte.includes('{')) return texte;
  const loc = { fr: 'fr-FR', en: 'en-US', ja: 'ja-JP' }[state.lang] || 'fr-FR';
  return texte.replace(/\{(oeuvres|affiches)\}/g, (_, k) => COMPTEURS[k].toLocaleString(loc));
}
function chargerCompteurs() {
  fetch('./compteurs.json', { cache: 'no-cache' })
    .then(r => (r.ok ? r.json() : null))
    .then(c => {
      if (!c || !(c.oeuvres > 0) || !(c.affiches > 0)) return;
      Object.assign(COMPTEURS, c);
      document.querySelectorAll('[data-i18n]').forEach(el => {
        const brut = (I18N[state.lang] || I18N.fr)[el.getAttribute('data-i18n')];
        if (typeof brut === 'string' && brut.includes('{')) el.textContent = avecCompteurs(brut);
      });
      document.querySelectorAll('[data-compte]').forEach(el => {
        const k = el.getAttribute('data-compte');
        if (COMPTEURS[k]) el.textContent = COMPTEURS[k].toLocaleString({ en: 'en-US', ja: 'ja-JP' }[state.lang] || 'fr-FR');
      });
    })
    .catch(() => {});   // hors ligne : on garde les valeurs de secours
}


// --- GENRE DICTIONARY (FR / EN / JA) ---
const GENRE_I18N = {
  'Science-Fiction': { fr: 'Science-Fiction', en: 'Sci-Fi', ja: 'SF' },
  'Action': { fr: 'Action', en: 'Action', ja: 'アクション' },
  'Thriller': { fr: 'Thriller', en: 'Thriller', ja: 'スリラー' },
  'Drame': { fr: 'Drame', en: 'Drama', ja: 'ドラマ' },
  'Aventure': { fr: 'Aventure', en: 'Adventure', ja: 'アドベンチャー' },
  'Crime': { fr: 'Crime', en: 'Crime', ja: '犯罪' },
  'Comédie': { fr: 'Comédie', en: 'Comedy', ja: 'コメディ' },
  'Comédie musicale': { fr: 'Comédie musicale', en: 'Musical', ja: 'ミュージカル' },
  'Biographie': { fr: 'Biographie', en: 'Biography', ja: '伝記' },
  'Histoire': { fr: 'Histoire', en: 'History', ja: '歴史' },
  'Romance': { fr: 'Romance', en: 'Romance', ja: 'ロマンス' },
  'Fantastique': { fr: 'Fantastique', en: 'Fantasy', ja: 'ファンタジー' },
  'Guerre': { fr: 'Guerre', en: 'War', ja: '戦争' },
  'Animation': { fr: 'Animation', en: 'Animation', ja: 'アニメーション' },
  'Horreur': { fr: 'Horreur', en: 'Horror', ja: 'ホラー' },
  'Documentaire': { fr: 'Documentaire', en: 'Documentary', ja: 'ドキュメンタリー' },
  'Mystère': { fr: 'Mystère', en: 'Mystery', ja: 'ミステリー' },
  'Familial': { fr: 'Familial', en: 'Family', ja: 'ファミリー' },
  'Western': { fr: 'Western', en: 'Western', ja: '西部劇' },
  'Musique': { fr: 'Musique', en: 'Music', ja: '音楽' },
  'Téléfilm': { fr: 'Téléfilm', en: 'TV Movie', ja: 'テレビ映画' }
};

function translateGenre(g, lang) {
  if (GENRE_I18N[g]) return GENRE_I18N[g][lang] || g;
  return g;
}

// Splits titles into interactive colored letters
function initTitleLetters() {
  // .title-letters : titres créés après coup (page Stats), qui rappellent initTitleLetters()
  const titles = $$('.about-hero-title, .contact-hero-title, .title-letters:not([data-letters])');
  const colors = ['#FF3B30', '#FF9500', '#FFCC00', '#34C759', '#007AFF', '#5856D6', '#AF52DE', '#FF2D55', '#00D2FF', '#FF0055'];

  titles.forEach(titleEl => {
    const text = titleEl.textContent.trim();
    if (!text) return;
    titleEl.dataset.letters = '1';

    const words = text.split(/\s+/);
    titleEl.innerHTML = words.map(word => {
      const lettersHtml = word.split('').map(char => `<span class="hero-letter">${char}</span>`).join('');
      return `<span class="hero-word">${lettersHtml}</span>`;
    }).join(' ');

    titleEl.querySelectorAll('.hero-letter').forEach(letter => {
      letter.addEventListener('mouseenter', () => {
        const randColor = colors[Math.floor(Math.random() * colors.length)];
        letter.classList.add('letter-hovered');
        letter.style.color = randColor;
        letter.style.textShadow = `0 0 14px ${hexToRgba(randColor, 0.45)}`;

        setTimeout(() => {
          letter.classList.remove('letter-hovered');
          letter.style.color = '';
          letter.style.textShadow = '';
        }, 1500);
      });
    });
  });
}

function hexToRgba(hex, alpha = 0.2) {
  hex = hex.replace('#', '');
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

// Check user local storage user state & sync avatar button
function initUserSession() {
  const userTrigger = $('#user-profile-trigger');
  const avatarImg = $('#header-avatar-img');
  const placeholder = $('#header-avatar-placeholder');
  const profileLink = $('#nav-link-profile');
  const logoutLink = $('#nav-link-logout');
  
  if (!userTrigger) return;

  // L'utilisateur vient de la copie locale tenue par auth.js (session Supabase vérifiée).
  const afficher = () => {
    let userObj = null;
    try { userObj = JSON.parse(localStorage.getItem('cinechroma_user')); } catch (_) {}
    const enLigne = !!userObj;
    if (avatarImg) {
      if (enLigne && userObj.avatar) { avatarImg.src = userObj.avatar; avatarImg.removeAttribute('hidden'); }
      else avatarImg.setAttribute('hidden', '');
    }
    if (placeholder) placeholder.style.display = enLigne && userObj.avatar ? 'none' : '';
    if (profileLink) {
      const span = profileLink.querySelector('span');
      if (span) span.textContent = enLigne
        ? (state.lang === 'en' ? 'My Profile' : state.lang === 'ja' ? 'マイプロフィール' : 'Mon Profil')
        : (state.lang === 'en' ? 'Log in' : state.lang === 'ja' ? 'ログイン' : 'Se connecter');
    }
    if (logoutLink) logoutLink.toggleAttribute('hidden', !enLigne);
  };
  afficher();
  window.CCAuth?.pret.then(afficher);
  window.rafraichirEnTete = afficher;

  // Redirect click to standalone profile page
  userTrigger.addEventListener('click', () => {
    window.location.href = './profile.html';
  });

  if (logoutLink) {
    logoutLink.addEventListener('click', (e) => {
      e.preventDefault();
      const fin = () => { window.location.href = './'; };
      if (window.CCAuth) CCAuth.deconnecter().finally(fin); else fin();
    });
  }
}

// Apply language updates
function applyLang(lang) {
  const current = localStorage.getItem('cinechroma_lang') || 'fr';
  const isInitialLoad = !document.documentElement.lang;
  localStorage.setItem('cinechroma_lang', lang);
  state.lang = lang;
  
  if (lang !== current && !isInitialLoad) {
    location.reload();
    return;
  }

  document.documentElement.lang = lang;

  // Sync drawer pill buttons
  $$('.lang-switch-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.langVal === lang);
  });

  // Sync header dropdown items + label
  $$('.lang-dropdown-item').forEach(item => {
    item.classList.toggle('active', item.dataset.langVal === lang);
  });
  const headerLangBtn = $('#header-lang-btn');
  if (headerLangBtn) headerLangBtn.textContent = lang.toUpperCase();

  const drawerLangLabel = $('#drawer-lang-label');
  if (drawerLangLabel) {
    drawerLangLabel.textContent = lang === 'fr' ? 'Langue : Français (FR)' : (lang === 'en' ? 'Language: English (EN)' : '言語: 日本語 (JA)');
  }

  // Translate all
  $$('[data-i18n]').forEach(el => {
    el.textContent = t(el.getAttribute('data-i18n'));
  });
  $$('[data-i18n-title]').forEach(el => {
    el.setAttribute('title', t(el.getAttribute('data-i18n-title')));
  });
  $$('[data-i18n-placeholder]').forEach(el => {
    el.setAttribute('placeholder', t(el.getAttribute('data-i18n-placeholder')));
  });
  $$('[data-i18n-aria-label]').forEach(el => {
    el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria-label')));
  });

  const contactName = $('#contact-name');
  const contactEmail = $('#contact-email');
  const contactMessage = $('#contact-message');
  if (contactName) contactName.placeholder = lang === 'en' ? 'Your name' : (lang === 'ja' ? 'お名前' : 'Votre nom');
  if (contactEmail) contactEmail.placeholder = lang === 'en' ? 'name@example.com' : (lang === 'ja' ? 'name@example.com' : 'nom@exemple.com');
  if (contactMessage) contactMessage.placeholder = lang === 'en' ? 'Your message...' : (lang === 'ja' ? 'メッセージ...' : 'Votre message...');

  // Initialize/rebuild letters hover effects on current translated titles
  initTitleLetters();
}

// Apply theme updates
function applyTheme(theme) {
  state.theme = theme;
  localStorage.setItem('cinechroma_theme', theme);
  document.documentElement.setAttribute('data-theme', theme);
}

function toggleTheme() {
  const next = state.theme === 'light' ? 'dark' : 'light';
  applyTheme(next);
}

// Navigation Menu Handlers
function openNavMenu() {
  const menu = $('#nav-menu');
  const trigger = $('#burger-trigger');
  if (menu) menu.removeAttribute('hidden');
  if (trigger) trigger.classList.add('open');
  document.body.style.overflow = 'hidden';
}

// 4-Tab switcher logic for About page (natural body flow)
const ABOUT_TABS = [
  { btn: 'about-tab-project', view: 'about-project-view' },
  { btn: 'about-tab-tech', view: 'about-tech-view' },
  { btn: 'about-tab-features', view: 'about-features-view' },
  { btn: 'about-tab-legal', view: 'about-legal-view' }
];

let _isScrollingToTab = false;
let _scrollTimeout = null;

function switchAboutTab(activeBtnId) {
  const tab = ABOUT_TABS.find(t => t.btn === activeBtnId);
  if (!tab) return;
  const view = document.getElementById(tab.view);
  if (view) {
    _isScrollingToTab = true;
    clearTimeout(_scrollTimeout);

    // Highlight button immediately on click
    ABOUT_TABS.forEach(t => {
      const btn = document.getElementById(t.btn);
      if (btn) btn.classList.toggle('active', t.btn === activeBtnId);
    });

    // Offset: header (80px) + sticky tab bar (~54px) + small gap
    const yOffset = -148;
    const y = view.getBoundingClientRect().top + window.pageYOffset + yOffset;
    
    window.scrollTo({ top: y, behavior: 'smooth' });

    // Allow scroll tracking to resume after smooth scroll ends
    _scrollTimeout = setTimeout(() => {
      _isScrollingToTab = false;
    }, 800);
  }
}

// Track page scroll to highlight current active section button
function handleAboutScroll() {
  if (_isScrollingToTab) return;

  let activeTab = ABOUT_TABS[0].btn;
  ABOUT_TABS.forEach(tab => {
    const view = document.getElementById(tab.view);
    if (!view) return;
    const rect = view.getBoundingClientRect();
    // Check if the top of the section has reached near sticky bar height (header + tab bar)
    if (rect.top <= 160) {
      activeTab = tab.btn;
    }
  });

  ABOUT_TABS.forEach(tab => {
    const btn = document.getElementById(tab.btn);
    if (btn) {
      btn.classList.toggle('active', tab.btn === activeTab);
    }
  });
}

function closeNavMenu() {
  const menu = $('#nav-menu');
  const trigger = $('#burger-trigger');
  if (menu) menu.setAttribute('hidden', '');
  if (trigger) trigger.classList.remove('open');
  document.body.style.overflow = '';
}

// Custom simple toast alert
let _toastTimer = null;
function showToast(msg) {
  const toast = $('#toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(_toastTimer);
  _toastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
}

// Formspree Submissions Handler via Fetch API
async function handleContactSubmit(e) {
  e.preventDefault();
  const form = e.target;
  const action = form.action;

  if (action.includes('YOUR_FORMSPREE_ID_HERE')) {
    // Show user feedback explaining config requirements
    showToast(t('contact_success') + ' (Mode démo - configurer votre ID Formspree dans contact.html)');
    form.reset();
    return;
  }

  const submitBtn = form.querySelector('button[type="submit"]');
  const originalText = submitBtn.textContent;
  submitBtn.disabled = true;
  submitBtn.textContent = state.lang === 'en' ? 'Sending...' : 'Envoi en cours...';

  try {
    const data = new FormData(form);
    const response = await fetch(action, {
      method: 'POST',
      body: data,
      headers: {
        'Accept': 'application/json'
      }
    });

    if (response.ok) {
      showToast(t('contact_success'));
      form.reset();
    } else {
      showToast(t('contact_error'));
    }
  } catch (error) {
    showToast(state.lang === 'en' ? 'Network error, please check connection.' : 'Erreur réseau, veuillez vérifier votre connexion.');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = originalText;
  }
}

function bindEvents() {
  const themeToggle = $('#theme-toggle');
  if (themeToggle) themeToggle.addEventListener('click', toggleTheme);

  const burgerTrigger = $('#burger-trigger');
  if (burgerTrigger) burgerTrigger.addEventListener('click', openNavMenu);

  const menuClose = $('#nav-menu-close');
  if (menuClose) menuClose.addEventListener('click', closeNavMenu);

  const backdrop = $('#nav-menu-backdrop');
  if (backdrop) backdrop.addEventListener('click', closeNavMenu);

  const langDrawer = $('#lang-switch-drawer');
  if (langDrawer) {
    langDrawer.addEventListener('change', (e) => { applyLang(e.target.value); });
  }

  // Drawer pill language buttons
  $$('.lang-switch-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      applyLang(btn.dataset.langVal);
    });
  });

  // Header dropdown language picker
  const headerLangBtn = $('#header-lang-btn');
  const headerLangDropdown = $('#header-lang-dropdown');
  if (headerLangBtn && headerLangDropdown) {
    headerLangBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = !headerLangDropdown.hasAttribute('hidden');
      if (isOpen) {
        headerLangDropdown.setAttribute('hidden', '');
        headerLangBtn.setAttribute('aria-expanded', 'false');
      } else {
        headerLangDropdown.removeAttribute('hidden');
        headerLangBtn.setAttribute('aria-expanded', 'true');
      }
    });
    document.addEventListener('click', () => {
      headerLangDropdown.setAttribute('hidden', '');
      headerLangBtn.setAttribute('aria-expanded', 'false');
    });
  }
  $$('.lang-dropdown-item').forEach(item => {
    item.addEventListener('click', (e) => {
      e.stopPropagation();
      applyLang(item.dataset.langVal);
      if (headerLangDropdown) headerLangDropdown.setAttribute('hidden', '');
      if (headerLangBtn) headerLangBtn.setAttribute('aria-expanded', 'false');
    });
  });

  // Bind 4-tab click events
  ABOUT_TABS.forEach(tab => {
    const btn = document.getElementById(tab.btn);
    if (btn) {
      btn.addEventListener('click', () => switchAboutTab(tab.btn));
    }
  });

  // Bind about scroll listener if on about page
  if (document.getElementById('about-tab-project')) {
    window.addEventListener('scroll', handleAboutScroll);
    handleAboutScroll();
  }

  const contactForm = $('#contact-form');
  if (contactForm) contactForm.addEventListener('submit', handleContactSubmit);

  // Close with Escape key
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      const menu = $('#nav-menu');
      if (menu && !menu.hasAttribute('hidden')) closeNavMenu();
    }
  });
}

function setupPageTransitions() {
  document.body.classList.add('page-ready');
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a');
    if (!link) return;
    const href = link.getAttribute('href');
    const target = link.getAttribute('target');
    if (!href || href.startsWith('#') || href.startsWith('javascript:') || target === '_blank' || href.startsWith('mailto:')) {
      return;
    }
    // Check if staying on the same page
    const pathname = window.location.pathname;
    const isSamePage = href === '#' || href === './#' || href === './' && /^\/(index(\.html)?)?$/.test(pathname) || 
                       (href.includes('about') && /\/about(\.html)?$/.test(pathname)) ||
                       (href.includes('contact') && /\/contact(\.html)?$/.test(pathname));
    if (isSamePage) return;
    
    e.preventDefault();
    document.body.classList.add('page-exit');
    setTimeout(() => {
      window.location.href = href;
    }, 250);
  });
}

(function init() {
  applyTheme(state.theme);
  applyLang(state.lang);
  chargerCompteurs();   // nombres d'œuvres et d'affiches à jour (compteurs.json)
  initUserSession();
  bindEvents();
  setupPageTransitions();
  
  // Listen to system theme updates
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
    if (!localStorage.getItem('cinechroma_theme')) {
      applyTheme(e.matches ? 'dark' : 'light');
    }
  });
})();
