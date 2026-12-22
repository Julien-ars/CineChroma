/**
 * CineChroma — app.js  v8.0 (Cosmos.so Aesthetic & Flex Multi-Column Engine)
 *
 * 1. Download movie posters directly from modal
 * 2. Cosmos.so style active color list (Dot + #HEX code line + '+' & Trash icon + Plain text 'Effacer la sélection')
 * 3. True Flexbox Multi-Column Masonry Grid (handles large datasets & property aliases smoothly)
 * 4. Minimal '+' button replacing 'Couleur' text in search bar
 */

'use strict';

/* ============================================================
   CONFIGURATION
============================================================ */
const CONFIG = {
  DATA_URLS:         ['./films_part1.json', './films_part2.json', './films_part3.json'],
  // Clé publique (lecture seule) : elle peut figurer dans le code
  SUPABASE_URL:      'https://fibqurmgmgrnxmzutihc.supabase.co',
  SUPABASE_KEY:      'sb_publishable_WCrbXRGra2ELND1PQ2YvAw_QaJCH52M',
  SUPABASE_TIMEOUT:  8000,
  PAGE_SIZE:         60,
  DEFAULT_SORT:      'popularity',
  DEFAULT_THRESHOLD: 30,
  MAX_COLORS:        5,
  MIN_COLOR_COVERAGE: 10, // % minimal de l'affiche couvert par la couleur demandée
  SCROLL_TOP_OFFSET: 350,
};

const rawSvgs = [
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="50" fill="url(#fox-grad)"/><linearGradient id="fox-grad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FF5E3A"/><stop offset="100%" stop-color="#FF2A68"/></linearGradient><polygon points="50,75 25,45 75,45" fill="#FFFFFF" opacity="0.9"/><polygon points="50,75 40,45 60,45" fill="#FF5E3A"/><polygon points="25,45 15,20 40,38" fill="#FFFFFF" opacity="0.9"/><polygon points="75,45 85,20 60,38" fill="#FFFFFF" opacity="0.9"/><polygon points="25,45 15,20 30,45" fill="#FF2A68" opacity="0.3"/><polygon points="75,45 85,20 70,45" fill="#FF2A68" opacity="0.3"/><circle cx="38" cy="48" r="3" fill="#1A1A1A"/><circle cx="62" cy="48" r="3" fill="#1A1A1A"/><polygon points="50,75 46,70 54,70" fill="#1A1A1A"/></svg>`,
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="50" fill="url(#panda-grad)"/><linearGradient id="panda-grad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#87F1FF"/><stop offset="100%" stop-color="#0078FF"/></linearGradient><circle cx="30" cy="30" r="14" fill="#2C3E50"/><circle cx="70" cy="30" r="14" fill="#2C3E50"/><circle cx="50" cy="55" r="30" fill="#FFFFFF"/><ellipse cx="38" cy="52" rx="9" ry="12" fill="#2C3E50" transform="rotate(-15 38 52)"/><ellipse cx="62" cy="52" rx="9" ry="12" fill="#2C3E50" transform="rotate(15 62 52)"/><circle cx="38" cy="50" r="3" fill="#FFFFFF"/><circle cx="62" cy="50" r="3" fill="#FFFFFF"/><polygon points="50,65 44,60 56,60" fill="#2C3E50"/></svg>`,
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="50" fill="url(#owl-grad)"/><linearGradient id="owl-grad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#B388FF"/><stop offset="100%" stop-color="#651FFF"/></linearGradient><polygon points="50,45 25,25 35,45" fill="#FFFFFF" opacity="0.8"/><polygon points="50,45 75,25 65,45" fill="#FFFFFF" opacity="0.8"/><circle cx="35" cy="50" r="12" fill="#FFFFFF"/><circle cx="65" cy="50" r="12" fill="#FFFFFF"/><circle cx="35" cy="50" r="6" fill="#2D3748"/><circle cx="65" cy="50" r="6" fill="#2D3748"/><circle cx="37" cy="48" r="2.5" fill="#FFFFFF"/><circle cx="67" cy="48" r="2.5" fill="#FFFFFF"/><polygon points="50,50 45,62 55,62" fill="#FFC107"/></svg>`,
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="50" fill="url(#lion-grad)"/><linearGradient id="lion-grad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FAD961"/><stop offset="100%" stop-color="#F76B1C"/></linearGradient><polygon points="50,15 62,30 78,25 72,42 88,48 74,58 78,75 60,70 50,85 40,70 22,75 26,58 12,48 28,42 22,25 38,30" fill="#D84B16"/><polygon points="50,30 65,48 60,68 40,68 35,48" fill="#FFFFFF" opacity="0.95"/><polygon points="50,30 45,48 55,48" fill="#FAD961"/><polygon points="50,56 46,50 54,50" fill="#2D3748"/><circle cx="42" cy="44" r="2.5" fill="#2D3748"/><circle cx="58" cy="44" r="2.5" fill="#2D3748"/></svg>`,
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="50" fill="url(#koala-grad)"/><linearGradient id="koala-grad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#E2E8F0"/><stop offset="100%" stop-color="#94A3B8"/></linearGradient><circle cx="28" cy="38" r="16" fill="#64748B"/><circle cx="28" cy="38" r="10" fill="#FFD2D2"/><circle cx="72" cy="38" r="16" fill="#64748B"/><circle cx="72" cy="38" r="10" fill="#FFD2D2"/><circle cx="50" cy="56" r="26" fill="#64748B"/><circle cx="41" cy="50" r="2.5" fill="#1E293B"/><circle cx="59" cy="50" r="2.5" fill="#1E293B"/><ellipse cx="50" cy="58" rx="6" ry="10" fill="#1E293B"/></svg>`
];
const PRESET_AVATARS = rawSvgs.map(svg => 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svg))));

/* ============================================================
   GENRE DICTIONARY (FR / EN)
============================================================ */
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
  'Téléfilm': { fr: 'Téléfilm', en: 'TV Movie', ja: 'テレビ映画' },
  'Feuilleton': { fr: 'Feuilleton', en: 'Soap', ja: 'ソープオペラ' },
  'Télé-réalité': { fr: 'Télé-réalité', en: 'Reality', ja: 'リアリティ' },
  'Talk-show': { fr: 'Talk-show', en: 'Talk', ja: 'トーク番組' },
  'Actualités': { fr: 'Actualités', en: 'News', ja: 'ニュース' }
};

// Une partie de la base (surtout les séries) a ses genres en anglais, tels que
// renvoyés par TMDb : on les ramène aux genres français pour éviter les doublons
// dans les filtres (« Comédie » / « Comedy »). Les genres combinés des séries
// sont répartis sur les genres simples correspondants.
const GENRE_ALIASES = {
  'Drama': ['Drame'], 'Comedy': ['Comédie'], 'Family': ['Familial'], 'Mystery': ['Mystère'],
  'Horror': ['Horreur'], 'Fantasy': ['Fantastique'], 'History': ['Histoire'], 'War': ['Guerre'],
  'Adventure': ['Aventure'], 'Documentary': ['Documentaire'], 'Music': ['Musique'],
  'Science Fiction': ['Science-Fiction'], 'TV Movie': ['Téléfilm'],
  'Sci-Fi & Fantasy': ['Science-Fiction', 'Fantastique'], 'Action & Adventure': ['Action', 'Aventure'],
  'War & Politics': ['Guerre'], 'Kids': ['Familial'], 'Soap': ['Feuilleton'],
  'Reality': ['Télé-réalité'], 'Talk': ['Talk-show'], 'News': ['Actualités'],
};
function normalizeGenres(genres) {
  if (!Array.isArray(genres)) return genres;
  return [...new Set(genres.flatMap(g => GENRE_ALIASES[g] || [g]))];
}

function translateGenre(g, lang) {
  if (GENRE_I18N[g]) return GENRE_I18N[g][lang] || g;
  return g;
}

/* ============================================================
   i18n DICTIONARY
============================================================ */
const I18N = {
  fr: {
    search_placeholder:  'Titre, réalisateur, couleur…',
    search:              'Rechercher',
    validate:            'Valider',
    pick_color:          'Couleur',
    search_go:           'Rechercher',
    add_color_btn:       '+ Couleur',
    clear_selection:     'Effacer la sélection',
    add_color_btn_short: 'Ajouter',
    search_by_image:     'Rechercher par image',
    pick_color_btn_title: 'Choisir une couleur',
    change_language:     'Changer la langue',
    toggle_theme:        'Inverser les couleurs',
    user_profile_title:  'Mon Profil / Connexion',
    navigation:          'Navigation',
    filter_mode_or_desc_short: 'une couleur suffit',
    filter_mode_and_desc_short: 'toutes requises',
    filters_menu_short:  'Filtres',
    tolerance:           'Précision des nuances',
    splash_loading:      'Chargement de la bibliothèque...',
    splash_init:         'Initialisation...',
    splash_db:           'Connexion à la base de données...',
    splash_download:     'Chargement de la bibliothèque...',
    splash_index:        'Indexation des œuvres...',
    splash_gallery:      'Génération de la galerie...',
    splash_ready:        'Prêt !',
    filter_mode:         'Mode de filtre couleur',
    filter_mode_or_desc: 'OU (au moins 1 couleur)',
    filter_mode_and_desc:'ET (toutes les couleurs)',
    filters_menu:        'Filtres & Navigation',
    filters_menu_short:  'Filtres',
    sort_by:             'Trier par',
    sort_relevance:      'Pertinence colorimétrique',
    sort_popularity:     'Popularité',
    sort_rating:         'Note moyenne',
    sort_recent:         'Récent',
    sort_upcoming:       'À venir',
    genres:              'Genres cinématographiques (multi-sélection)',
    reset_all:           'Tout réinitialiser',
    apply:               'Appliquer',
    error_title:         'Impossible de charger la base',
    retry:               'Réessayer',
    no_results:          'Aucune affiche trouvée',
    no_results_hint:     'Essayez de modifier votre recherche ou vos filtres.',
    empty_title:         'Aucune affiche',
    empty_hint_colors:   'Ces couleurs ne se croisent sur aucune affiche.',
    empty_hint_query:    '« {q} » n’est pas encore sur CineChroma.',
    empty_hint_filters:  'Rien ne correspond à ces filtres.',
    empty_widen:         'Élargir les nuances',
    empty_propose:       'Proposer cette œuvre',
    empty_reset:         'Tout effacer',
    reset_filters:       'Réinitialiser',
    download_poster:     'Télécharger',
    similar_title:       'Palettes proches',
    share_card:          '📸 Partager la carte',
    generating_card:     'Génération de la carte...',
    watch_trailer:       'Bande-annonce',
    chromatic_palette:   'Palette',
    palette_hint:        'cliquer pour filtrer',
    director:            'Réalisateur',
    release:             'Sortie',
    runtime:             'Durée',
    language:            'Langue',
    budget:              'Budget',
    revenue:             'Recettes',
    popularity:          'popularité',
    color_added:         'Couleur ajoutée',
    color_max:           'Maximum 5 couleurs',
    picker_title:        'Votre palette',
    details_error:       'Fiche indisponible, réessayez.',
    picker_sub:          'Jusqu\'à 5 couleurs. Chaque affiche trouvée les contient toutes.',
    picker_presets:      'Nuancier',
    picker_custom:       'Choisir une couleur',
    picker_clear:        'Tout retirer',
    picker_empty:        'Aucune couleur. Touchez une teinte du nuancier ou réglez une couleur précise.',
    picker_remove:       'Retirer',
    picker_replace:      'Remplacer',
    picker_added:        'Déjà ajoutée',
    picker_add:          'Ajouter à la palette',
    picker_add_another:  '+ Ajouter une autre couleur',
    picker_apply:        'Voir les affiches',
    picker_apply_none:   'Retirer les couleurs',
    color_removed:       'Couleur retirée',
    favorites:           'Favoris',
    fav_added:           'Ajouté aux favoris',
    fav_removed:         'Retiré des favoris',
    sel_count_one:       '1 affiche sélectionnée',
    sel_count:           '{n} affiches sélectionnées',
    sel_all:             'Tout sélectionner',
    sel_like:            'J\'aime',
    sel_unlike:          'Retirer des favoris',
    sel_collect:         'Ajouter à une collection',
    sel_clear:           'Annuler la sélection',
    sel_check:           'Sélectionner cette affiche',
    sel_liked:           '{n} affiche(s) ajoutée(s) aux favoris',
    sel_unliked:         '{n} affiche(s) retirée(s) des favoris',
    sel_col_desc:        'Collections pour les {n} affiches sélectionnées :',
    sel_hint:            'Maj + clic : sélectionner une plage · Échap : annuler',
    copied_hex:          'Code copié dans le presse-papier !',
    downloading:         'Téléchargement de l\'affiche...',
    read_more:           'Lire la suite',
    read_less:           'Réduire',
    more_details:        "Plus d'infos",
    less_details:        "Moins d'infos",
    hero_subtitle_short: 'Touchez une couleur : CineChroma vous montre les affiches qui la contiennent.',
    hero_other_color:    'Autre couleur',
    poster_long_press:   "Appuyez longuement sur l'affiche pour l'enregistrer",
    download_error:      'Impossible de télécharger directement (clic droit pour enregistrer)',
    nav_gallery:         'Explorer',
      nav_game:            'Le Jeu',
      nav_stats:           'Stats',
    nav_collections:     'Collections',
    collections_title:   'Collections thématiques',
    nav_profile:         'Mon Profil',
    guest_like_prompt:   'Vous pouvez liker sans compte ! Créez un compte gratuit pour synchroniser vos favoris sur tous vos appareils.',
    login:               'Se connecter',
    register:            'Créer un compte',
    logout:              'Se déconnecter',
    tab_likes:           'Mes Favoris',
    tab_collections:     'Mes Collections',
    create_collection:   '+ Créer une collection',
    new_collection:      'Nouvelle Collection',
    collection_name:     'Nom de la collection',
    collection_desc:     'Description (optionnelle)',
    create_collection_btn:'Créer la collection',
    auth_username:       'Nom d\'utilisateur',
    auth_email:          'Adresse Email',
    auth_username_email: 'Email ou Pseudo',
    auth_password:       'Mot de passe',
    auth_forgot:         'Mot de passe oublié ?',
    auth_choose_avatar:  'Choisissez votre avatar',
    register_btn:        'Créer mon compte',
    login_success:       'Connexion réussie ! Bienvenue',
    register_success:    'Compte créé avec succès !',
    collection_created:  'Collection créée avec succès !',
    collection_deleted:  'Collection supprimée',
    hero_tagline:        'EXPÉRIENCE VISUELLE & CINÉMATOGRAPHIQUE',
    hero_title:          'L\'art du cinéma révélé par la couleur',
    hero_subtitle:       'Explorez {affiches} affiches sous un nouvel angle. Choisissez une teinte et découvrez instantanément les œuvres qui partagent la même signature esthétique.',
    hero_try_colors:     'Explorez les nuances :',
    hero_btn_explore:    'Explorer la galerie ↓',
    hero_btn_picker:     '🎨 Tester le nuancier',
    hero_btn_signup:     'Créer un compte',
    hero_scroll_hint:    'Découvrir les affiches',
    learn_more:          'Source : TMDb',
    languages:           'Langue d\'origine',
    lang_search_placeholder: 'Rechercher une langue…',
    poster_style:        'Style d\'affiche',
    style_textless:      'Sans texte',
    style_origine:       'Langue d\'origine',
    style_monde:         'International',
    filter_mode_or_short:'AU MOINS 1',
    filter_mode_and_short:'TOUTES',
    nav_contact:         'Contact',
    nav_about:           'En savoir plus',
    contact_title:       'Contactez-nous',
    contact_name:        'Nom / Pseudo',
    contact_email:       'Adresse Email',
    contact_message:     'Message',
    contact_send:        'Envoyer le message',
    contact_success:     'Message envoyé avec succès ! (Mode démo)',
    about_project_tab:   'Le Projet',
    about_legal_tab:     'Mentions Légales',
    about_project_title: 'À propos de CineChroma',
    about_project_p1:    'CineChroma est une galerie d\'exploration cinématographique par la couleur. Conçu pour les cinéphiles et les designers, le site permet de naviguer dans une sélection d\'affiches de films à travers leur spectre colorimétrique.',
    about_project_p2:    'Grâce à notre outil d\'analyse locale (K-Means), vous pouvez également téléverser n\'importe quelle image pour en extraire la palette de couleurs dominante et trouver instantanément les affiches possédant une signature chromatique similaire.',
    about_feat1_title:   'Recherche Chromatique',
    about_feat1_desc:    'Sélectionnez une ou plusieurs couleurs pour filtrer la base de données.',
    about_feat2_title:   'Extraction Intelligente',
    about_feat2_desc:    'Algorithme K-Means s\'exécutant à 100% dans votre navigateur.',
    about_legal_title:   'Mentions Légales',
    legal_section_editor:'Édition du site',
    legal_editor_desc:   'Le site CineChroma est édité à des fins de démonstration technique et artistique.',
    legal_section_host:  'Hébergement',
    legal_host_desc:     'Hébergé localement ou sur une plateforme d\'hébergement statique sécurisée.',
    legal_section_data:  'Données et API',
    legal_data_desc:     'Les données des films et affiches proviennent de l\'API publique de TMDb (The Movie Database). Les affiches restent la propriété exclusive de leurs producteurs et studios respectifs.',
    legal_section_cookies:'Données personnelles',
    legal_cookies_desc:  'Aucun cookie traceur tiers n\'est utilisé. Vos favoris et collections sont stockés exclusivement en local dans votre navigateur (localStorage).',
    nav_add_movie:       'Proposer une œuvre',
    add_movie_title:     'Proposer une œuvre',
    add_movie_desc:      'Cherchez-la sur TMDb et envoyez-la. Chaque proposition est relue avant d\'entrer dans la base.',
    add_movie_placeholder:'Titre du film, de la série ou de l\'animé...',
    add_movie_from_tmdb: 'Proposez-la →',
    film_not_found_prompt:'Elle n\'est pas encore sur CineChroma ?',
    film_added_success:  'Œuvre ajoutée avec succès !',
    tmdb_direct_import:  'IMPORTATION TMDB',
    refresh_data_hint:   'Actualisation recommandée : film récent ou données financières manquantes',
    refresh_data_std:    'Actualiser les données TMDb (budget, recettes, note...)',
    refresh_tmdb_data:   'Actualiser les données TMDb (budget, recettes...)',
    recent_release_badge:'Film Récent',
    data_updated_success:'Données TMDb actualisées avec succès !',
    new_to_cinechroma:   'Nouveau sur CineChroma ?',
    add_to_collections_title: 'Ajouter aux collections',
    add_to_collections_desc: 'Sélectionnez les collections thématiques pour cette affiche :',
    close:               'Fermer',
    image_search_title:  'Recherche par image',
    image_search_desc:   'Déposez une affiche pour filtrer par sa palette de couleurs.',
    dropzone_drag:       'Glissez une image ici ou',
    dropzone_browse:     'parcourez vos fichiers',
    dropzone_subtext:    'JPG, PNG, WEBP — Analyse 100% locale',
    extracting_colors:   'Extraction des couleurs',
    add_movie_extracting:'Téléchargement des affiches et extraction des palettes...',
    add_btn_text:        'Proposer',
    propose_login: 'Connectez-vous pour proposer une œuvre.',
    propose_login_btn: 'Se connecter',
    propose_ok: 'Proposition envoyée, merci ! Elle sera relue avant d\'être ajoutée.',
    propose_sent: 'Proposée',
    propose_already: 'Déjà proposée',
    propose_limit: 'Limite atteinte : 10 propositions par jour.',
    propose_error: 'La proposition n\'a pas pu être envoyée. Réessayez.',
    add_already_present: 'Déjà sur CineChroma',
    season_poster_no_save: 'Les affiches de saison ne peuvent pas être enregistrées',
    add_fav:             'Ajouter aux favoris',
    add_to_col:          'Ajouter à une collection',
    add_already_toast:   'Cette œuvre est déjà sur CineChroma.',
    tmdb_search_searching:'Recherche sur TMDb...',
    tmdb_search_no_results:'Aucun film trouvé sur TMDb pour cette recherche.',
    classics_filter:     'Grands Classiques',
    media_type_title:    'Type de média',
    media_all:           'Tous',
    media_movies:        'Films',
    media_series:        'Séries',
    media_animes:        'Animés',
    badge_movie:         'Film',
    badge_tv:            'Série TV',
    badge_anime:         'Animé',
    creator:             'Créateur',
    format:              'Format',
    airing:              'Diffusion',
    seasons_title:       'Saisons',
    episodes_title:      'Épisodes',
    status_title:        'Statut',
    network_title:       'Diffuseur',
    studio_title:        'Studio',
    status_ended:        'Terminée',
    status_returning:    'En cours',
    status_in_production:'En production',
    status_canceled:     'Annulée',
    status_miniseries:   'Mini-série',
    ep_runtime_unit:     'min / ép.',
    ongoing_present:     'Présent',
    seasons_selector_label: 'Saisons :',
    season_general:      'Général',
    season_special:      'Spécial',
    season_short:        'S',
    season_singular:     'saison',
    seasons_plural:      'saisons',
    episode_singular:    'épisode',
    episodes_plural:     'épisodes',
    profile_unknown_director: 'Inconnu',
    profile_unknown_title: 'Titre inconnu',
  },
  en: {
    search_placeholder:  'Title, director, colour…',
    search:              'Search',
    validate:            'Confirm',
    pick_color:          'Color',
    search_go:           'Search',
    add_color_btn:       '+ Color',
    clear_selection:     'Clear selection',
    add_color_btn_short: 'Add',
    search_by_image:     'Search by image',
    pick_color_btn_title: 'Choose a color',
    change_language:     'Change language',
    toggle_theme:        'Toggle theme',
    user_profile_title:  'My Profile / Login',
    navigation:          'Navigation',
    filter_mode_or_desc_short: 'one color is enough',
    filter_mode_and_desc_short: 'all colors required',
    filters_menu_short:  'Filters',
    tolerance:           'Shade Precision',
    splash_loading:      'Loading library...',
    splash_init:         'Initializing...',
    splash_db:           'Connecting to database...',
    splash_download:     'Loading library...',
    splash_index:        'Indexing artworks...',
    splash_gallery:      'Generating gallery...',
    splash_ready:        'Ready!',
    filter_mode:         'Color Filter Mode',
    filter_mode_or_desc: 'OR (matches at least 1)',
    filter_mode_and_desc:'AND (matches all colors)',
    filters_menu:        'Filters & Navigation',
    filters_menu_short:  'Filters',
    sort_by:             'Sort by',
    sort_relevance:      'Chromatic Relevance',
    sort_popularity:     'Popularity',
    sort_rating:         'Average Rating',
    sort_recent:         'Recent',
    sort_upcoming:       'Upcoming',
    genres:              'Movie Genres (multi-select)',
    reset_all:           'Reset All',
    apply:               'Apply',
    error_title:         'Failed to load database',
    retry:               'Retry',
    no_results:          'No posters found',
    no_results_hint:     'Try adjusting your search or filters.',
    empty_title:         'No posters',
    empty_hint_colors:   'These colours never meet on a poster.',
    empty_hint_query:    '“{q}” isn’t on CineChroma yet.',
    empty_hint_filters:  'Nothing matches these filters.',
    empty_widen:         'Widen the shades',
    empty_propose:       'Suggest this title',
    empty_reset:         'Clear all',
    reset_filters:       'Reset',
    download_poster:     'Download',
    similar_title:       'Similar palettes',
    share_card:          '📸 Share Card',
    generating_card:     'Generating card...',
    watch_trailer:       'Trailer',
    chromatic_palette:   'Palette',
    palette_hint:        'click to filter',
    director:            'Director',
    release:             'Release',
    runtime:             'Runtime',
    language:            'Language',
    budget:              'Budget',
    revenue:             'Revenue',
    popularity:          'popularity',
    color_added:         'Color added',
    color_max:           'Maximum 5 colors',
    picker_title:        'Your palette',
    details_error:       'Details unavailable, please retry.',
    picker_sub:          'Up to 5 colors. Every poster found contains all of them.',
    picker_presets:      'Swatches',
    picker_custom:       'Pick a color',
    picker_clear:        'Remove all',
    picker_empty:        'No color yet. Tap a swatch or set an exact color.',
    picker_remove:       'Remove',
    picker_replace:      'Replace',
    picker_added:        'Already added',
    picker_add:          'Add to palette',
    picker_add_another:  '+ Add another color',
    picker_apply:        'Show posters',
    picker_apply_none:   'Clear colors',
    color_removed:       'Color removed',
    favorites:           'Favorites',
    fav_added:           'Added to favorites',
    fav_removed:         'Removed from favorites',
    sel_count_one:       '1 poster selected',
    sel_count:           '{n} posters selected',
    sel_all:             'Select all',
    sel_like:            'Like',
    sel_unlike:          'Remove from favorites',
    sel_collect:         'Add to a collection',
    sel_clear:           'Clear selection',
    sel_check:           'Select this poster',
    sel_liked:           '{n} poster(s) added to favorites',
    sel_unliked:         '{n} poster(s) removed from favorites',
    sel_col_desc:        'Collections for the {n} selected posters:',
    sel_hint:            'Shift + click: select a range · Esc: cancel',
    copied_hex:          'Hex code copied to clipboard!',
    downloading:         'Downloading poster...',
    read_more:           'Read more',
    read_less:           'Show less',
    more_details:        'More details',
    less_details:        'Fewer details',
    hero_subtitle_short: 'Tap a colour: CineChroma shows you the posters that contain it.',
    hero_other_color:    'Another colour',
    poster_long_press:   'Press and hold the poster to save it',
    download_error:      'Direct download failed (right-click to save)',
    nav_gallery:         'Explore',
    nav_game:            'The Game',
    nav_stats:           'Stats',
    nav_collections:     'Collections',
    collections_title:   'Thematic Collections',
    nav_profile:         'My Profile',
    guest_like_prompt:   'You can like without an account! Create a free account to sync your favorites across devices.',
    login:               'Log in',
    register:            'Sign up',
    logout:              'Log out',
    tab_likes:           'My Favorites',
    tab_collections:     'My Collections',
    create_collection:   '+ Create collection',
    new_collection:      'New Collection',
    collection_name:     'Collection name',
    collection_desc:     'Description (optional)',
    create_collection_btn:'Create collection',
    auth_username:       'Username',
    auth_email:          'Email address',
    auth_username_email: 'Email or Username',
    auth_password:       'Password',
    auth_forgot:         'Forgot your password?',
    auth_choose_avatar:  'Choose your avatar',
    register_btn:        'Create my account',
    login_success:       'Log in successful! Welcome',
    register_success:    'Account created successfully!',
    collection_created:  'Collection created successfully!',
    collection_deleted:  'Collection deleted',
    hero_tagline:        'VISUAL & CINEMATIC EXPERIENCE',
    hero_title:          'The art of cinema revealed by color',
    hero_subtitle:       'Explore {affiches} movie posters from a new perspective. Pick a shade and instantly discover posters sharing the same aesthetic signature.',
    hero_try_colors:     'Explore shades:',
    hero_btn_explore:    'Explore gallery ↓',
    hero_btn_picker:     '🎨 Try color picker',
    hero_btn_signup:     'Sign up',
    hero_scroll_hint:    'Discover posters',
    learn_more:          'Source: TMDb',
    languages:           'Original language',
    lang_search_placeholder: 'Search a language…',
    poster_style:        'Poster style',
    style_textless:      'Textless',
    style_origine:       'Original language',
    style_monde:         'International',
    filter_mode_or_short:'AT LEAST 1',
    filter_mode_and_short:'ALL',
    nav_contact:         'Contact',
    nav_about:           'Learn more',
    contact_title:       'Contact Us',
    contact_name:        'Name / Username',
    contact_email:       'Email Address',
    contact_message:     'Message',
    contact_send:        'Send Message',
    contact_success:     'Message sent successfully! (Demo mode)',
    about_project_tab:   'The Project',
    about_legal_tab:     'Legal Notice',
    about_project_title: 'About CineChroma',
    about_project_p1:    'CineChroma is a cinematic exploration gallery based on color. Built for film lovers and designers, it lets you browse film posters through their chromatic spectrum.',
    about_project_p2:    'Using our local color extraction tool (K-Means), you can also upload any image to extract its dominant palette and find posters sharing the same aesthetic signature.',
    about_feat1_title:   'Chromatic Search',
    about_feat1_desc:    'Select one or multiple colors to filter the movie database.',
    about_feat2_title:   'Smart Extraction',
    about_feat2_desc:    'K-Means clustering algorithm running 100% locally in your browser.',
    about_legal_title:   'Legal Information',
    legal_section_editor:'Website Publication',
    legal_editor_desc:   'CineChroma is published as a technical and artistic demonstration.',
    legal_section_host:  'Hosting',
    legal_host_desc:     'Hosted locally or on a secure static hosting provider.',
    legal_section_data:  'Data & API Sources',
    legal_data_desc:     'Movie data and posters are provided by the TMDb API. Posters remain the property of their respective production companies.',
    legal_section_cookies:'Privacy & GDPR',
    legal_cookies_desc:  'No third-party trackers are used. Your favorites and collections are stored exclusively in your browser\'s local storage.',
    nav_add_movie:       'Suggest a title',
    add_movie_title:     'Suggest a title',
    add_movie_desc:      'Find it on TMDb and send it. Every suggestion is reviewed before it joins the collection.',
    add_movie_placeholder:'Title of movie, series, or anime...',
    add_movie_from_tmdb: 'Suggest it →',
    film_not_found_prompt:'Not on CineChroma yet?',
    film_added_success:  'Title added successfully!',
    tmdb_direct_import:  'TMDB IMPORT',
    refresh_data_hint:   'Recommended refresh: recent release or missing financials',
    refresh_data_std:    'Refresh TMDb data (budget, box office, rating...)',
    refresh_tmdb_data:   'Refresh TMDb data (budget, revenue...)',
    recent_release_badge:'Recent Release',
    data_updated_success:'TMDb data updated successfully!',
    new_to_cinechroma:   'New to CineChroma?',
    add_to_collections_title: 'Add to Collections',
    add_to_collections_desc: 'Select thematic collections for this poster:',
    close:               'Close',
    image_search_title:  'Image Search',
    image_search_desc:   'Drop a poster to filter by its color palette.',
    dropzone_drag:       'Drag & drop an image here or',
    dropzone_browse:     'browse files',
    dropzone_subtext:    'JPG, PNG, WEBP — 100% local analysis',
    extracting_colors:   'Extracting colors',
    add_movie_extracting:'Downloading posters and extracting palettes...',
    add_btn_text:        'Suggest',
    propose_login: 'Sign in to suggest a title.',
    propose_login_btn: 'Sign in',
    propose_ok: 'Suggestion sent, thank you! It will be reviewed before being added.',
    propose_sent: 'Suggested',
    propose_already: 'Already suggested',
    propose_limit: 'Limit reached: 10 suggestions a day.',
    propose_error: 'The suggestion could not be sent. Please try again.',
    add_already_present: 'Already on CineChroma',
    season_poster_no_save: 'Season posters cannot be saved',
    add_fav:             'Add to favourites',
    add_to_col:          'Add to a collection',
    add_already_toast:   'This title is already on CineChroma.',
    tmdb_search_searching:'Searching TMDb...',
    tmdb_search_no_results:'No movies found on TMDb for this search.',
    classics_filter:     'Timeless Classics',
    media_type_title:    'Media Type',
    media_all:           'All',
    media_movies:        'Movies',
    media_series:        'Series',
    media_animes:        'Anime',
    badge_movie:         'Movie',
    badge_tv:            'TV Show',
    badge_anime:         'Anime',
    creator:             'Creator',
    format:              'Format',
    airing:              'Broadcast',
    seasons_title:       'Seasons',
    episodes_title:      'Episodes',
    status_title:        'Status',
    network_title:       'Network',
    studio_title:        'Studio',
    status_ended:        'Ended',
    status_returning:    'Ongoing',
    status_in_production:'In production',
    status_canceled:     'Canceled',
    status_miniseries:   'Limited Series',
    ep_runtime_unit:     'min / ep.',
    ongoing_present:     'Present',
    seasons_selector_label: 'Seasons:',
    season_general:      'General',
    season_special:      'Special',
    season_short:        'S',
    season_singular:     'season',
    seasons_plural:      'seasons',
    episode_singular:    'episode',
    episodes_plural:     'episodes',
    profile_unknown_director: 'Unknown',
    profile_unknown_title: 'Unknown title',
  },
  ja: {
      search_placeholder:  '映画や監督を検索…',
      search:              '検索',
      validate:            '確認',
      pick_color:          '色',
      search_go:           '検索',
      add_color_btn:       '+ 色',
      clear_selection:     '選択をクリア',
      add_color_btn_short: '追加',
      search_by_image:     '画像で検索',
      pick_color_btn_title: '色を選択',
      change_language:     '言語を変更',
      toggle_theme:        'テーマを切り替え',
      user_profile_title:  'プロフィール / ログイン',
      navigation:          'ナビゲーション',
      filter_mode_or_desc_short: 'いずれかの色に一致',
      filter_mode_and_desc_short: 'すべての色に一致',
      filters_menu_short:  'フィルター',
      tolerance:           '許容範囲',
      splash_loading:      'ライブラリを読み込み中...',
      splash_init:         '初期化中...',
      splash_db:           'データベースに接続中...',
      splash_download:     'ライブラリを読み込み中...',
      splash_index:        '作品をインデックス中...',
      splash_gallery:      'ギャラリーを生成中...',
      splash_ready:        '準備完了！',
      filter_mode:         'カラーフィルターモード',
      filter_mode_or_desc: 'OR (少なくとも1つに一致)',
      filter_mode_and_desc:'AND (すべての色に一致)',
      filters_menu:        'フィルターとナビゲーション',
      filters_menu_short:  'フィルター',
      sort_by:             '並べ替え',
      sort_relevance:      '色の関連性',
      sort_popularity:     '人気度',
      sort_rating:         '平均評価',
      sort_recent:         '新着',
      sort_upcoming:       '近日公開',
      genres:              '映画のジャンル (複数選択可)',
      reset_all:           'すべてリセット',
      apply:               '適用',
      error_title:         'データベースの読み込みに失敗しました',
      retry:               '再試行',
      no_results:          'ポスターが見つかりません',
      no_results_hint:     '検索やフィルターを調整してください。',
      empty_title:         'ポスターなし',
      empty_hint_colors:   'これらの色を含むポスターはありません。',
      empty_hint_query:    '「{q}」はまだCineChromaにありません。',
      empty_hint_filters:  '条件に合う作品はありません。',
      empty_widen:         '色の範囲を広げる',
      empty_propose:       'この作品を提案する',
      empty_reset:         'すべてクリア',
      reset_filters:       'リセット',
      download_poster:     'ダウンロード',
      share_card:          'カードを共有',
      generating_card:     'カードを生成中...',
      watch_trailer:       '予告編',
      chromatic_palette:   'パレット',
      palette_hint:        'クリックしてフィルタリング',
      director:            '監督',
      release:             '公開',
      runtime:             '上映時間',
      language:            '言語',
      budget:              '予算',
      revenue:             '興行収入',
      popularity:          '人気度',
      color_added:         '色が追加されました',
      color_max:           '最大5色',
      picker_title:        'あなたのパレット',
      details_error:       '詳細を読み込めません。もう一度お試しください。',
      picker_sub:          '最大5色。見つかるポスターはすべての色を含みます。',
      picker_presets:      'カラーパレット',
      picker_custom:       '色を選ぶ',
      picker_clear:        'すべて削除',
      picker_empty:        '色が選ばれていません。パレットの色をタップするか、色を指定してください。',
      picker_remove:       '削除',
      picker_replace:      '置き換え',
      picker_added:        '追加済み',
      picker_add:          'パレットに追加',
      picker_add_another:  '+ 別の色を追加',
      picker_apply:        'ポスターを表示',
      picker_apply_none:   '色をクリア',
      color_removed:       '色が削除されました',
      favorites:           'お気に入り',
      fav_added:           'お気に入りに追加しました',
      fav_removed:         'お気に入りから削除しました',
      sel_count_one:       '1枚のポスターを選択中',
      sel_count:           '{n}枚のポスターを選択中',
      sel_all:             'すべて選択',
      sel_like:            'いいね',
      sel_unlike:          'いいねを解除',
      sel_collect:         'コレクションに追加',
      sel_clear:           '選択を解除',
      sel_check:           'このポスターを選択',
      sel_liked:           '{n}枚のポスターをいいねに追加しました',
      sel_unliked:         '{n}枚のポスターをいいねから削除しました',
      sel_col_desc:        '選択した{n}枚のポスターのコレクション：',
      sel_hint:            'Shift + クリック：範囲選択 · Esc：キャンセル',
      copied_hex:          '16進数コードがクリップボードにコピーされました！',
      downloading:         'ポスターをダウンロード中...',
      read_more:           '続きを読む',
      read_less:           '閉じる',
      more_details:        '詳細を見る',
      less_details:        '詳細を閉じる',
      hero_subtitle_short: '色をタップすると、その色を含むポスターが表示されます。',
      hero_other_color:    'ほかの色',
      poster_long_press:   'ポスターを長押しして保存してください',
      download_error:      '直接ダウンロードに失敗しました (右クリックで保存)',
      nav_gallery:         '探検',
      nav_game:            'クイズ',
      nav_stats:           '統計',
      nav_collections:     'コレクション',
      collections_title:   'テーマ別コレクション',
      nav_profile:         'プロフィール',
      guest_like_prompt:   'アカウントなしでも「いいね」できます！無料アカウントを作成して、すべてのデバイスでお気に入りを同期しましょう。',
      login:               'ログイン',
      register:            '登録',
      logout:              'ログアウト',
      tab_likes:           'お気に入り',
      tab_collections:     'コレクション',
      create_collection:   '+ コレクションを作成',
      new_collection:      '新しいコレクション',
      collection_name:     'コレクション名',
      collection_desc:     '説明（任意）',
      create_collection_btn:'コレクションを作成',
      auth_username:       'ユーザー名',
      auth_email:          'メールアドレス',
      auth_username_email: 'メールまたはユーザー名',
      auth_password:       'パスワード',
      auth_forgot:         'パスワードをお忘れですか？',
      auth_choose_avatar:  'アバターを選択',
      register_btn:        'アカウントを作成',
      login_success:       'ログイン成功！ようこそ',
      register_success:    'アカウントが正常に作成されました！',
      collection_created:  'コレクションが正常に作成されました！',
      collection_deleted:  'コレクションが削除されました',
      hero_tagline:        '視覚的かつ映画的な体験',
      hero_title:          '色彩で明らかになる映画の芸術',
      hero_subtitle:       '{affiches}枚の映画ポスターを新しい視点から探求。色合いを選び、同じ美的シグネチャを共有するポスターを瞬時に発見します。',
      hero_try_colors:     '色合いを探る:',
      hero_btn_explore:    'ギャラリーを見る',
      hero_btn_picker:     'カラーチャートをテスト',
      hero_btn_signup:     'アカウントを作成',
      hero_scroll_hint:    'ポスターを発見',
      learn_more:          'ソース: TMDb',
      languages:           'オリジナル言語',
      lang_search_placeholder: '言語を検索…',
      poster_style:        'ポスタースタイル',
      style_textless:      'テキストなし',
      style_origine:       'オリジナル言語',
      style_monde:         '国際版',
      filter_mode_or_short:'少なくとも1つ',
      filter_mode_and_short:'すべて',
      nav_contact:         'お問い合わせ',
      nav_about:           'もっと詳しく',
      contact_title:       'お問い合わせ',
      contact_name:        '名前 / ニックネーム',
      contact_email:       'メールアドレス',
      contact_message:     'メッセージ',
      contact_send:        'メッセージを送信',
      contact_success:     'メッセージが正常に送信されました！(デモモード)',
      about_project_tab:   'プロジェクト',
      about_legal_tab:     '法的通知',
      about_project_title: 'CineChromaについて',
      about_project_p1:    'CineChromaは色彩による映画探求ギャラリーです。映画ファンやデザイナー向けに設計されており、色彩スペクトルを通じて映画ポスターのセレクションをナビゲートできます。',
      about_project_p2:    'ローカル解析ツール(K-Means)を使用すると、任意の画像をアップロードして主要なカラーパレットを抽出し、類似した色彩シグネチャを持つポスターを即座に見つけることができます。',
      about_feat1_title:   '色彩検索',
      about_feat1_desc:    '1つまたは複数の色を選択してデータベースをフィルタリングします。',
      about_feat2_title:   'インテリジェント抽出',
      about_feat2_desc:    'K-Meansアルゴリズムがブラウザで100%実行されます。',
      about_legal_title:   '法的通知',
      about_legal_desc:   'CineChromaサイトは技術的および芸術的なデモンストレーションを目的として公開されています。',
      legal_section_editor:'サイト編集',
      legal_editor_desc:   'CineChromaサイトは技術的および芸術的なデモンストレーションを目的として公開されています。',
      legal_section_host:  'ホスティング',
      legal_host_desc:     'ローカルまたは安全な静的ホスティングプラットフォームでホストされています。',
      legal_section_data:  'データとAPI',
      legal_data_desc:     '映画とポスターのデータはTMDb (The Movie Database)の公開APIから提供されています。ポスターは各プロデューサーとスタジオの独占的な財産です。',
      legal_section_cookies:'個人データ',
      legal_cookies_desc:  'サードパーティのトラッキングクッキーは使用されていません。お気に入りやコレクションは、ブラウザ(localStorage)にローカルにのみ保存されます。',
      nav_add_movie:       '作品を提案',
      add_movie_title:     '作品を提案',
      add_movie_desc:      'TMDbで探して送信してください。提案はすべて確認してから追加されます。',
      add_movie_placeholder:'映画・ドラマ・アニメのタイトル...',
      add_movie_from_tmdb: '提案する →',
      film_not_found_prompt:'まだCineChromaにありませんか？',
      film_added_success:  '作品が正常に追加されました！',
      tmdb_direct_import:  'TMDBインポート',
      refresh_data_hint:   '推奨される更新：最近の公開作品または未完全な財務データ',
      refresh_data_std:    'TMDbデータを更新（予算、興行収入、評価...）',
      refresh_tmdb_data:   'TMDbデータを更新（予算、興行収入...）',
      recent_release_badge:'新作映画',
      data_updated_success:'TMDbデータが正常に更新されました！',
      similar_title:       '近いパレット',
      new_to_cinechroma:   'CineChromaは初めてですか？',
      add_to_collections_title: 'コレクションに追加',
      add_to_collections_desc: 'このポスターのテーマ別コレクションを選択:',
      close:               '閉じる',
      image_search_title:  '画像で検索',
      image_search_desc:   'ポスターをドロップしてカラーパレットで検索します。',
      dropzone_drag:       '画像をドラッグ＆ドロップするか、',
      dropzone_browse:     'ファイルを参照',
      dropzone_subtext:    'JPG、PNG、WEBP — 100%ローカル分析',
      extracting_colors:   '色を抽出中',
      add_movie_extracting:'ポスターをダウンロードしてパレットを抽出中...',
      add_btn_text:        '提案',
      propose_login: '作品を提案するにはログインしてください。',
      propose_login_btn: 'ログイン',
      propose_ok: '提案を送信しました。確認後に追加されます。',
      propose_sent: '提案済み',
      propose_already: '提案済み',
      propose_limit: '上限に達しました（1日10件まで）。',
      propose_error: '提案を送信できませんでした。もう一度お試しください。',
      add_already_present: 'CineChroma に登録済み',
      season_poster_no_save: 'シーズンのポスターは保存できません',
      add_fav:             'お気に入りに追加',
      add_to_col:          'コレクションに追加',
      add_already_toast:   'この作品はすでに CineChroma にあります。',
      tmdb_search_searching:'TMDbを検索中...',
      tmdb_search_no_results:'この検索でTMDbに映画が見つかりませんでした。',
      classics_filter:     '名作クラシック',
      media_type_title:    'メディアタイプ',
      media_all:           'すべて',
      media_movies:        '映画',
      media_series:        'シリーズ',
      media_animes:        'アニメ',
      badge_movie:         '映画',
      badge_tv:            'TVシリーズ',
      badge_anime:         'アニメ',
      creator:             'クリエイター',
      format:              'フォーマット',
      airing:              '放送期間',
      seasons_title:       'シーズン数',
      episodes_title:      'エピソード数',
      status_title:        'ステータス',
      network_title:       '放送局・配信',
      studio_title:        '制作スタジオ',
      status_ended:        '放送終了',
      status_returning:    '放送中',
      status_in_production:'制作中',
      status_canceled:     '打ち切り',
      status_miniseries:   'ミニシリーズ',
      ep_runtime_unit:     '分 / 話',
      ongoing_present:     '現在',
      seasons_selector_label: 'シーズン一覧:',
      season_general:      '全体',
      season_special:      '特別',
      season_short:        'S',
      season_singular:     'シーズン',
      seasons_plural:      'シーズン',
      episode_singular:    '話',
      episodes_plural:     '話',
      profile_unknown_director: '不明',
      profile_unknown_title: 'タイトル不明',
    }
};

function safeGetJSON(key, fallback) {
  try {
    const val = localStorage.getItem(key);
    return val ? JSON.parse(val) : fallback;
  } catch (e) {
    return fallback;
  }
}

function saveFilmOverride(filmId, overrides) {
  try {
    const stored = safeGetJSON('cinechroma_film_overrides', {});
    stored[String(filmId)] = { ...(stored[String(filmId)] || {}), ...overrides, updated_at: Date.now() };
    localStorage.setItem('cinechroma_film_overrides', JSON.stringify(stored));
  } catch (e) {
    console.error('Erreur sauvegarde override film :', e);
  }
}

function applyFilmOverrides(films) {
  try {
    const stored = safeGetJSON('cinechroma_film_overrides', {});
    if (!stored || Object.keys(stored).length === 0) return;
    for (const film of films) {
      const fid = String(film.id || film.tmdb_id || '');
      if (fid && stored[fid]) {
        Object.assign(film, stored[fid]);
      }
    }
  } catch (e) {}
}

/* ============================================================
   STATE
============================================================ */
const state = {
  allFilms:        [],
  filtered:        [],
  sorted:          [],
  currentPage:     1,
  searchQuery:     '',
  mediaType:       'all',
  activeGenres:    new Set(),
  activeLanguages: new Set(),
  activePosterStyles: new Set(['textless']),
  activeColors:    [],
  filterMode:      'and',
  colorThreshold:  CONFIG.DEFAULT_THRESHOLD,
  sort:            CONFIG.DEFAULT_SORT,
  lang:            localStorage.getItem('cinechroma_lang') || 'fr',
  theme:           localStorage.getItem('cinechroma_theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'),
  modalFilm:       null,
  modalPosterIndex:0,
  isLoadingMore:   false,
  favorites:       new Set(), // initialized below after migration
  user:                    safeGetJSON('cinechroma_user', null),
  collections:             safeGetJSON('cinechroma_collections', []),
  hasSeenGuestLikePrompt:  localStorage.getItem('cinechroma_guest_prompt_seen') === 'true',
  selectedRegisterAvatar:  PRESET_AVATARS[0],
  activeImageSrc:          null,
  
  // Cosmos 2D Picker State
  pickerHue:       0,
  pickerSat:       1,
  pickerVal:       1,
  pickerHex:       '#FF0000',
  pickerTouched:   false,   // la couleur en cours de réglage a été touchée : elle compte sans validation
  editingColorHex: null,
  remote:          false, // true = données en ligne (Supabase), false = films_part*.json
  remoteReady:     false,
  remoteOffset:    0,
  remoteDone:      true,
  total:           0,
  lists:           null,
  pickerDraft:     [],   // couleurs choisies dans le sélecteur, appliquées au clic sur « Voir les affiches »
  isDragging2D:    false,
};

/* ============================================================
   DOM REFERENCES
============================================================ */
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

const dom = {
  searchInput:          $('#search-input'),
  searchClear:          $('#search-clear'),
  searchColorDot:       $('#search-color-dot'),
  colorPickerTrigger:   $('#color-picker-trigger'),
  themeToggle:          $('#theme-toggle'),
  burgerTrigger:        $('#burger-trigger'),
  langSwitch:           $('#lang-switch'),

  // Sub-navbar
  filterTrigger:        $('#filter-trigger'),
  sortTrigger:          $('#sort-trigger'),
  activeFilterBadge:    $('#active-filter-badge'),
  activeSortLabel:      $('#active-sort-label'),

  // Active Filter Header Bar (Cosmos.so Style)
  activeFilterBar:      $('#active-filter-bar'),
  cosmosColorsRows:     $('#cosmos-colors-rows'),
  activeCountBadge:     $('#active-count-badge'),
  clearAllColorsBtn:    $('#clear-all-colors-btn'),
  
  // Grid / States
  filmGrid:             $('#film-grid'),
  skeletonGrid:         $('#skeleton-grid'),
  errorState:           $('#error-state'),
  errorMessage:         $('#error-message'),
  emptyState:           $('#empty-state'),
  retryBtn:             $('#retry-btn'),
  resetFiltersBtn:      $('#reset-filters-btn'),
  scrollSentinel:       $('#scroll-sentinel'),
  scrollTopBtn:         $('#scroll-top-btn'),

  // Cosmos 2D Color Picker Modal
  cosmosColorModal:     $('#cosmos-color-modal'),
  colorModalBackdrop:   $('#color-modal-backdrop'),
  colorModalClose:      $('#color-modal-close'),
  picker2dBox:          $('#picker-2d-box'),
  picker2dBg:           $('#picker-2d-bg'),
  picker2dCursor:       $('#picker-2d-cursor'),
  pickerHueSlider:      $('#picker-hue-slider'),
  pickerSwatchDot:      $('#picker-swatch-dot'),
  pickerHexInput:       $('#picker-hex-input'),
  pickerAddColorBtn:    $('#picker-add-color-btn'),
  pickerSearchBtn:      $('#picker-search-btn'),
  pickerValidationRow:  $('#picker-validation-row'),
  modalActiveColorsRow: $('#modal-active-colors-row'),
  ccClearBtn:           $('#cc-clear-btn'),
  modalAmbientGlow:     $('#modal-ambient-glow'),

  // Image Search Modal
  imageSearchTrigger:   $('#image-search-trigger'),
  imageSearchModal:     $('#image-search-modal'),
  imageModalBackdrop:   $('#image-modal-backdrop'),
  imageModalClose:      $('#image-modal-close'),
  imageDropzone:        $('#image-dropzone'),
  imageDropzoneState:   $('#image-dropzone-state'),
  imageExtractionState: $('#image-extraction-state'),
  extractionPreviewImg: $('#extraction-preview-img'),
  extractionMessage:    $('#extraction-message'),
  extractionColors:     $('#extraction-colors'),
  imageFileInput:       $('#image-file-input'),

  // Burger Drawer
  burgerDrawer:           $('#burger-drawer'),
  drawerBackdrop:         $('#drawer-backdrop'),
  drawerClose:            $('#drawer-close'),
  drawerSortOptions:      $('#drawer-sort-options'),
  drawerToleranceSlider:  $('#drawer-tolerance-slider'),
  drawerTolValue:         $('#drawer-tol-value'),
  drawerGenreChips:       $('#drawer-genre-chips'),
  drawerLanguageChips:    $('#drawer-language-chips'),
  drawerLanguageSelect:   $('#drawer-language-select'),
  drawerResetBtn:         $('#drawer-reset-btn'),
  drawerApplyBtn:         $('#drawer-apply-btn'),

  // Nav Menu
  navMenu:              $('#nav-menu'),
  navMenuBackdrop:      $('#nav-menu-backdrop'),
  navMenuClose:         $('#nav-menu-close'),
  langSwitchDrawer:     $('#lang-switch-drawer'),
  drawerLangLabel:      $('#drawer-lang-label'),
  navLinkGallery:       $('#nav-link-gallery'),
  navLinkProfile:       $('#nav-link-profile'),
  navLinkLogout:        $('#nav-link-logout'),
  navLinkContact:       $('#nav-link-contact'),
  navLinkAbout:         $('#nav-link-about'),


  // Header Avatar
  userProfileTrigger:   $('#user-profile-trigger'),
  headerAvatarImg:      $('#header-avatar-img'),
  headerAvatarPlaceholder: $('#header-avatar-placeholder'),

  // Landing Hero
  landingHero:          $('#landing-hero'),
  heroAmbientGlow:      $('#hero-ambient-glow'),
  heroCloseBtn:         $('#hero-close-btn'),
  heroCtaExplore:       $('#hero-cta-explore'),
  heroCtaPicker:        $('#hero-cta-picker'),
  heroCtaSignup:        $('#hero-cta-signup'),
  heroScrollIndicator:  $('#hero-scroll-indicator'),

  // Auth Modal
  authModal:            $('#auth-modal'),
  authModalBackdrop:    $('#auth-modal-backdrop'),
  authModalClose:       $('#auth-modal-close'),
  authTabLogin:         $('#auth-tab-login'),
  authTabRegister:      $('#auth-tab-register'),
  authFormLogin:        $('#auth-form-login'),
  authFormRegister:     $('#auth-form-register'),
  loginEmail:           $('#login-email'),
  loginPassword:        $('#login-password'),
  regUsername:          $('#reg-username'),
  regEmail:             $('#reg-email'),
  regPassword:          $('#reg-password'),
  avatarSelectGrid:     $('#avatar-select-grid'),

  // Profile Modal
  profileModal:         $('#profile-modal'),
  profileModalBackdrop: $('#profile-modal-backdrop'),
  profileModalClose:    $('#profile-modal-close'),
  profileAvatarImg:     $('#profile-avatar-img'),
  profileUsername:      $('#profile-username'),
  profileEmail:         $('#profile-email'),
  profileLikesCount:    $('#profile-likes-count'),
  profileCollectionsCount: $('#profile-collections-count'),
  profileLogoutBtn:     $('#profile-logout-btn'),
  profileTabLikes:      $('#profile-tab-likes'),
  profileTabCollections:$('#profile-tab-collections'),
  profileLikesView:     $('#profile-likes-view'),
  profileLikesGrid:     $('#profile-likes-grid'),
  profileCollectionsView:$('#profile-collections-view'),
  collectionsListGrid:  $('#collections-list-grid'),
  createCollectionBtn:  $('#create-collection-btn'),

  // Collection Modal
  createCollectionModal:$('#create-collection-modal'),
  createCollectionBackdrop:$('#create-collection-backdrop'),
  createCollectionClose:$('#create-collection-close'),
  createCollectionForm: $('#create-collection-form'),
  colTitle:             $('#col-title'),
  colDesc:              $('#col-desc'),

  // Sort Popover
  sortPopover:          $('#sort-popover'),

  // Film Detail Modal
  filmModal:            $('#film-modal'),
  modalBackdrop:        $('#modal-backdrop'),
  modalClose:           $('#modal-close'),
  modalPosterImg:       $('#modal-poster-img'),
  modalPosterSelector:  $('#modal-poster-selector'),
  modalDownloadBtn:     $('#modal-download-btn'),
  modalShareCardBtn:    $('#modal-share-card-btn'),
  modalLikeBtn:         $('#modal-like-btn'),
  modalColBtn:          $('#modal-col-btn'),
  
  // Collection Chooser Modal
  colChooserModal:      $('#collection-chooser-modal'),
  colChooserBackdrop:   $('#col-chooser-backdrop'),
  colChooserClose:      $('#col-chooser-close'),
  colChooserList:       $('#col-chooser-list'),
  colChooserBtnCreate:  $('#col-chooser-btn-create'),
  colChooserBtnClose:   $('#col-chooser-btn-close'),
  
  modalTrailerBtn:      $('#modal-trailer-btn'),
  modalPalette:         $('#modal-palette'),
  modalCertification:   $('#modal-certification'),
  modalGenres:          $('#modal-genres'),
  modalTitle:           $('#modal-title'),
  modalOriginalTitle:   $('#modal-original-title'),
  modalStars:           $('#modal-stars'),
  modalRating:          $('#modal-rating'),
  modalPopularity:      $('#modal-popularity'),
  modalDirector:        $('#modal-director'),
  modalDate:            $('#modal-date'),
  modalRuntime:         $('#modal-runtime'),
  modalLanguage:        $('#modal-language'),
  modalBudget:          $('#modal-budget'),
  modalRevenue:         $('#modal-revenue'),
  modalSummary:         $('#modal-summary'),

  // Metadata Blocks & Dynamic Series Elements
  modalDirectorBlock:   $('#modal-director-block'),
  modalDateBlock:       $('#modal-date-block'),
  modalSeasonsBlock:    $('#modal-seasons-block'),
  modalEpisodesBlock:   $('#modal-episodes-block'),
  modalRuntimeBlock:    $('#modal-runtime-block'),
  modalStatusBlock:     $('#modal-status-block'),
  modalNetworkBlock:    $('#modal-network-block'),
  modalBudgetBlock:     $('#modal-budget-block'),
  modalRevenueBlock:    $('#modal-revenue-block'),
  modalDirectorLabel:   $('#modal-director-label'),
  modalDateLabel:       $('#modal-date-label'),
  modalRuntimeLabel:    $('#modal-runtime-label'),
  modalLanguageLabel:   $('#modal-language-label'),
  modalNetworkLabel:    $('#modal-network-label'),
  modalSeasonsCount:    $('#modal-seasons-count'),
  modalEpisodesCount:   $('#modal-episodes-count'),
  modalStatus:          $('#modal-status'),
  modalNetwork:         $('#modal-network'),
  
  lightbox:             $('#poster-lightbox'),
  lightboxImg:          $('#lightbox-img'),
  lightboxGlow:         $('#lightbox-ambient-glow'),
  
  // Add Movie Modal (TMDb)
  addMovieModal:        $('#add-movie-modal'),
  addMovieBackdrop:     $('#add-movie-backdrop'),
  addMovieClose:        $('#add-movie-close'),
  addMovieInput:        $('#add-movie-input'),
  addMovieSearchBtn:    $('#add-movie-search-btn'),
  addMovieResults:      $('#add-movie-results'),
  addMovieLoading:      $('#add-movie-loading'),
  addMovieLoadingMsg:   $('#add-movie-loading-msg'),
  navLinkAddMovie:      $('#nav-link-add-movie'),
  emptyAddMovieBtn:     $('#empty-add-movie-btn'),
  
  toast:                $('#toast'),
};

/* ============================================================
   i18n & THEME
============================================================ */
function t(key) { return avecCompteurs((I18N[state.lang] || I18N.fr)[key] || key); }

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
  if (dom.langSwitch) dom.langSwitch.value = lang;
  if (dom.langSwitchDrawer) dom.langSwitchDrawer.value = lang;

  // Sync drawer pill buttons active state
  $$('.lang-switch-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.langVal === lang);
  });

  // Sync header dropdown items active state + button label
  $$('.lang-dropdown-item').forEach(item => {
    item.classList.toggle('active', item.dataset.langVal === lang);
  });
  const headerLangBtn = $('#header-lang-btn');
  if (headerLangBtn) headerLangBtn.textContent = lang.toUpperCase();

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

  if (dom.searchInput) {
    dom.searchInput.placeholder = t('search_placeholder');
  }
  if (dom.drawerTolValue) {
    dom.drawerTolValue.textContent = getToleranceLabel(state.colorThreshold, state.lang);
  }

  if (state.modalFilm && dom.modalSummary) {
    dom.modalSummary.textContent = state.lang === 'ja' ? (state.modalFilm.resume_ja || state.modalFilm.resume_en || state.modalFilm.resume_fr || '') : (state.lang === 'en' ? (state.modalFilm.resume_en || state.modalFilm.resume_fr || '') : (state.modalFilm.resume_fr || state.modalFilm.resume_en || ''));
    if (dom.modalGenres) {
      dom.modalGenres.innerHTML = (state.modalFilm.genres || [])
        .map(g => `<span class="genre-tag">${esc(translateGenre(g, state.lang))}</span>`).join('');
    }
  }

  buildDrawerGenreChips();
}

function applyTheme(theme) {
  state.theme = theme;
  localStorage.setItem('cinechroma_theme', theme);
  document.documentElement.setAttribute('data-theme', theme);
}

function toggleTheme() {
  const next = state.theme === 'light' ? 'dark' : 'light';
  applyTheme(next);
}

function getToleranceLabel(val, lang) {
  const precisionPct = Math.round(100 - ((val - 5) / 75) * 60);
  if (lang === 'ja') {
    return val === 15 ? '厳格' : (val === 25 ? '中程度' : '広範');
  }
  if (lang === 'en') {
    if (val <= 15) return `Exact match (${precisionPct}%)`;
    if (val <= 35) return `High precision (${precisionPct}%)`;
    if (val <= 55) return `Medium nuances (${precisionPct}%)`;
    return `Broad shades (${precisionPct}%)`;
  }
  if (val <= 15) return `Correspondance exacte (${precisionPct}%)`;
  if (val <= 35) return `Haute précision (${precisionPct}%)`;
  if (val <= 55) return `Nuances proches (${precisionPct}%)`;
  return `Large spectre (${precisionPct}%)`;
}

/* ============================================================
   COLOR MATH & PROMINENCE-WEIGHTED RELEVANCE ALGORITHM
============================================================ */
const _distCache = new Map();

function hexToRgb(hex) {
  const c = hex.replace('#', '').trim();
  if (!/^[0-9a-fA-F]{6}$/.test(c)) return null;
  return { r: parseInt(c.slice(0,2),16), g: parseInt(c.slice(2,4),16), b: parseInt(c.slice(4,6),16) };
}

function rgbToHex({ r, g, b }) {
  return '#' + [r,g,b].map(v => Math.round(v).toString(16).padStart(2,'0')).join('');
}

function hsvToRgb(h, s, v) {
  h = (h % 360) / 60;
  const i = Math.floor(h);
  const f = h - i;
  const p = v * (1 - s);
  const q = v * (1 - s * f);
  const t = v * (1 - s * (1 - f));
  let r = 0, g = 0, b = 0;
  switch (i) {
    case 0: r = v; g = t; b = p; break;
    case 1: r = q; g = v; b = p; break;
    case 2: r = p; g = v; b = t; break;
    case 3: r = p; g = q; b = v; break;
    case 4: r = t; g = p; b = v; break;
    case 5: r = v; g = p; b = q; break;
  }
  return { r: r * 255, g: g * 255, b: b * 255 };
}

function rgbToHsv(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const d = max - min;
  let h = 0, s = max === 0 ? 0 : d / max, v = max;
  if (max !== min) {
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }
  return { h: Math.round(h * 360), s, v };
}

function linearize(c) {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

function rgbToLab({ r, g, b }) {
  const rl = linearize(r), gl = linearize(g), bl = linearize(b);
  let x = rl*0.4124 + gl*0.3576 + bl*0.1805;
  let y = rl*0.2126 + gl*0.7152 + bl*0.0722;
  let z = rl*0.0193 + gl*0.1192 + bl*0.9505;
  x /= 0.9505; y /= 1.0000; z /= 1.0890;
  const f = v => v > 0.008856 ? Math.cbrt(v) : (7.787 * v) + (16/116);
  const [fx,fy,fz] = [f(x),f(y),f(z)];
  return { L: 116*fy-16, a: 500*(fx-fy), b: 200*(fy-fz) };
}

function colorDistance(hexA, hexB) {
  const a = hexA.toLowerCase(), b = hexB.toLowerCase();
  const key = a < b ? `${a}|${b}` : `${b}|${a}`;
  if (_distCache.has(key)) return _distCache.get(key);
  const ra = hexToRgb(a), rb = hexToRgb(b);
  if (!ra || !rb) { _distCache.set(key, Infinity); return Infinity; }
  const la = rgbToLab(ra), lb = rgbToLab(rb);
  const d = Math.sqrt((la.L-lb.L)**2 + (la.a-lb.a)**2 + (la.b-lb.b)**2);
  _distCache.set(key, d);
  return d;
}

function getSingleColorScoreForPoster(affiche, targetHex, threshold) {
  let totalScore = 0;
  let matchedWeight = 0; // part de l'affiche (en %) couverte par des couleurs proches
  for (const item of (affiche.palette || [])) {
    const hex = typeof item === 'string' ? item : (item.hex || '');
    if (!hex) continue;
    const weight = (typeof item === 'object' && item.weight) ? item.weight : 1.0;
    const d = colorDistance(hex, targetHex);
    if (d <= threshold) {
      const proximity = Math.pow(1 - d / threshold, 1.5);
      const coverage = weight;
      totalScore += proximity * coverage;
      matchedWeight += weight;
    }
  }
  // Une simple touche de la couleur ne suffit pas : elle doit couvrir
  // au moins CONFIG.MIN_COLOR_COVERAGE % de l'affiche.
  if (matchedWeight < CONFIG.MIN_COLOR_COVERAGE) return 0;
  return totalScore;
}

function getFilmMultiColorScore(film) {
  if (film._score !== undefined) return film._score; // calculé par le serveur
  if (!state.activeColors.length || !film.affiches || !film.affiches.length) return 0;
  
  let bestFilmScore = 0;

  for (const affiche of film.affiches) {
    let posterScore = 0;
    if (state.filterMode === 'and') {
      let product = 1;
      for (const targetHex of state.activeColors) {
        const s = getSingleColorScoreForPoster(affiche, targetHex, state.colorThreshold);
        if (s <= 0) { product = 0; break; }
        product *= s;
      }
      posterScore = product;
    } else {
      for (const targetHex of state.activeColors) {
        posterScore += getSingleColorScoreForPoster(affiche, targetHex, state.colorThreshold);
      }
    }
    if (posterScore > bestFilmScore) bestFilmScore = posterScore;
  }

  return bestFilmScore;
}

function filmMatchesColors(film, colors, mode, threshold) {
  if (!colors.length) return true;
  return getFilmMultiColorScore(film) > 0;
}

function getMatchingPosterUrl(film) {
  if (film._poster) return film._poster.affiche_w500; // choisie par le serveur
  if (!film.affiches || !film.affiches.length) return null;

  // Filter by active poster style if any
  const styleFiltered = state.activePosterStyles.size > 0
    ? film.affiches.filter(a => state.activePosterStyles.has(a.categorie || a.type))
    : film.affiches;
  const candidates = styleFiltered.length > 0 ? styleFiltered : film.affiches;

  if (!state.activeColors.length) {
    const defaultPoster = candidates[0];
    return defaultPoster.affiche_w500 || defaultPoster.affiche_original || null;
  }

  const posterScore = (affiche) => {
    if (state.filterMode === 'and') {
      let product = 1;
      for (const targetHex of state.activeColors) {
        const s = getSingleColorScoreForPoster(affiche, targetHex, state.colorThreshold);
        if (s <= 0) return 0;
        product *= s;
      }
      return product;
    }
    let sum = 0;
    for (const targetHex of state.activeColors) {
      sum += getSingleColorScoreForPoster(affiche, targetHex, state.colorThreshold);
    }
    return sum;
  };
  const bestOf = (list) => list.reduce((best, a) => (posterScore(a) > posterScore(best) ? a : best), list[0]);

  // Le style préféré (ex. « sans texte ») ne l'emporte que s'il contient la couleur :
  // sinon on montre l'affiche qui a fait retenir l'œuvre, quelle que soit sa catégorie.
  let bestPoster = bestOf(candidates);
  if (posterScore(bestPoster) <= 0) bestPoster = bestOf(film.affiches);

  return bestPoster.affiche_w500 || bestPoster.affiche_original || null;
}

function normalizeFilmObject(film) {
  if (!film) return film;
  
  film.est_serie = Boolean(film.est_serie || film.type_media === 'tv');
  film.genres = normalizeGenres(film.genres);
  const isAnimation = Array.isArray(film.genres) && film.genres.includes('Animation');
  const isJapan = (film.langue_origine === 'ja' || film.langue_originale === 'ja' || (Array.isArray(film.pays_origine) && film.pays_origine.includes('JP')));
  film.est_anime = Boolean(film.est_anime || (isAnimation && isJapan));
  film.type_media = film.type_media || (film.est_serie ? 'tv' : 'movie');
  
  let affiches = [];
  if (film.affiches_globales && Array.isArray(film.affiches_globales)) {
    affiches = affiches.concat(film.affiches_globales);
  }
  if (film.saisons && Array.isArray(film.saisons)) {
    for (const saison of film.saisons) {
      if (saison.affiche_path) {
        saison.affiche_w500 = saison.affiche_path.startsWith('http') ? saison.affiche_path : `https://image.tmdb.org/t/p/w500${saison.affiche_path}`;
        saison.affiche_original = saison.affiche_path.startsWith('http') ? saison.affiche_path : `https://image.tmdb.org/t/p/original${saison.affiche_path}`;
      }
      if (saison.affiches && Array.isArray(saison.affiches)) {
        affiches = affiches.concat(saison.affiches);
      }
    }
  }
  if (affiches.length === 0 && film.affiches && Array.isArray(film.affiches)) {
    affiches = film.affiches;
  }
  
  film.affiches = affiches.map((a, idx) => {
    let rawPalette = a.palette || a.palette_brute || [];
    let normalizedPalette = [];
    if (Array.isArray(rawPalette)) {
      normalizedPalette = rawPalette.map(item => {
        let hex = typeof item === 'string' ? item : (item.hex || item.color || '#000000');
        if (!hex.startsWith('#')) hex = `#${hex}`;
        let weight = (typeof item === 'object' && item.weight) ? item.weight : 20;
        return { hex: hex.toUpperCase(), weight };
      });
    }
    
    const cat = a.categorie || a.type || (idx === 0 ? 'textless' : 'monde');
    const w500 = a.affiche_w500 || a.affiche_original || (a.file_path ? `https://image.tmdb.org/t/p/w500${a.file_path}` : '');
    const orig = a.affiche_original || a.affiche_w500 || (a.file_path ? `https://image.tmdb.org/t/p/original${a.file_path}` : '');

    return {
      ...a,
      categorie: cat,
      type: cat,
      affiche_w500: w500,
      affiche_original: orig,
      palette: normalizedPalette,
      palette_brute: normalizedPalette
    };
  });
  
  film.affiches_globales = film.affiches;
  return film;
}

/* ============================================================
   DATA LOADING
============================================================ */
async function loadData() {
  showState('loading');
  updateSplash(10, t('splash_init'));
  try {
    // ?source=fichiers force l'ancien chargement (pour comparer)
    state.remote = new URLSearchParams(location.search).get('source') !== 'fichiers';
    if (state.remote) {
      updateSplash(40, t('splash_db'));
    } else {
      await loadLocalData();
    }
    updateSplash(80, t('splash_gallery'));
    await initApp();
    updateSplash(100, t('splash_ready'));
    setTimeout(hideSplashScreen, 300);
    // après les premières affiches : deux calculs simultanés ralentiraient la première recherche
    if (state.remote && !state.lists) loadRemoteLists();
  } catch (err) {
    console.error('[CineChroma]', err);
    dom.errorMessage.textContent = err.message;
    showState('error');
    hideSplashScreen();
  }
}

async function loadLocalData() {
  updateSplash(30, t('splash_db'));
  // Les 3 fichiers sont téléchargés l'un après l'autre, avec 3 essais chacun :
  // sur certaines connexions (box, antivirus, pare-feu), plusieurs gros
  // téléchargements simultanés sont coupés (ERR_CONNECTION_RESET) — mesuré :
  // 7 échecs sur 8 en parallèle, 0 sur 5 en séquentiel.
  const fetchJsonWithRetry = async (url, tries = 3) => {
    let lastErr;
    for (let attempt = 1; attempt <= tries; attempt++) {
      try {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status} sur ${res.url}`);
        return await res.json();
      } catch (err) {
        lastErr = err;
        console.warn(`[CineChroma] ${url} : essai ${attempt}/${tries} échoué`, err);
        if (attempt < tries) await new Promise(r => setTimeout(r, 400 * attempt));
      }
    }
    throw lastErr;
  };
  const rawDataArray = [];
  for (let i = 0; i < CONFIG.DATA_URLS.length; i++) {
    rawDataArray.push(await fetchJsonWithRetry(CONFIG.DATA_URLS[i]));
    updateSplash(30 + Math.round(50 * (i + 1) / CONFIG.DATA_URLS.length), t('splash_download'));
  }
  
  updateSplash(80, t('splash_index'));
  let films = [];
  for (const raw of rawDataArray) {
    const partFilms = Array.isArray(raw) ? raw : raw.films || raw.data || Object.values(raw);
    films = films.concat(partFilms);
  }
  
  // Apply live TMDb refresh overrides saved locally
  applyFilmOverrides(films);

  // Normalize all films
  films = films.map(normalizeFilmObject);

  if (!films.length) throw new Error('Aucun film trouvé.');
  state.allFilms = films;
}

/* ============================================================
   DONNÉES EN LIGNE (Supabase — voir supabase/schema.sql)
   state.remote = true : la recherche, les fiches et les palettes proches
   sont calculées par le serveur ; le navigateur ne reçoit que les affiches
   à montrer. state.allFilms ne contient alors que les films ajoutés
   localement. En cas de panne, repli automatique sur les films_part*.json.
============================================================ */
let _searchSeq = 0;
let _searchTimer = null;
let _searchAbort = null;
let _searchResolve = null;
let _openSeq = 0;

async function supabaseRpc(fn, params = {}, { signal, tries = 2 } = {}) {
  for (let attempt = 1; ; attempt++) {
    const ctrl = new AbortController();
    const cancel = () => ctrl.abort();
    if (signal) {
      if (signal.aborted) throw new DOMException('Annulé', 'AbortError');
      signal.addEventListener('abort', cancel, { once: true });
    }
    const timer = setTimeout(cancel, CONFIG.SUPABASE_TIMEOUT);
    try {
      const res = await fetch(`${CONFIG.SUPABASE_URL}/rest/v1/rpc/${fn}`, {
        method: 'POST',
        headers: { apikey: CONFIG.SUPABASE_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
        signal: ctrl.signal,
      });
      if (!res.ok) throw new Error(`Supabase ${fn} : HTTP ${res.status}`);
      return await res.json();
    } catch (err) {
      if (signal?.aborted) throw new DOMException('Annulé', 'AbortError');
      if (attempt >= tries) throw err;
      await new Promise(r => setTimeout(r, 300));
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener('abort', cancel);
    }
  }
}

const filmKey = f => `${f.type_media}:${f.id}`;

function remotePoster(a) {
  return {
    categorie: a.categorie || '', type: a.categorie || '',
    affiche_w500: `https://image.tmdb.org/t/p/w500${a.chemin}`,
    affiche_original: `https://image.tmdb.org/t/p/original${a.chemin}`,
    palette: a.palette || (a.hexs || []).map(hex => ({ hex, weight: 20 })),
  };
}

// Œuvre « légère » : de quoi dessiner une carte. La fiche complète est chargée à l'ouverture.
function remoteFilm(o) {
  const film = { ...o, affiches: [], _light: true, _score: o.score };
  film.date_sortie = o.date_sortie || '';
  if (o.affiche) {
    film._poster = remotePoster(o.affiche);
    // l'affiche garde son rang réel : les favoris sont enregistrés par rang
    for (let i = 0; i < o.affiche.position; i++) film.affiches.push({ palette: [] });
    film.affiches.push(film._poster);
  }
  return film;
}

function loadFilmDetails(film) {
  if (!film._light) return Promise.resolve(film);
  if (!film._loading) {
    film._loading = supabaseRpc('fiche', { p_id: film.id, p_type: film.type_media }).then(data => {
      if (!data) throw new Error('Fiche introuvable');
      data.affiches_globales = data.affiches_globales.map(remotePoster);
      Object.assign(film, data);
      applyFilmOverrides([film]);
      normalizeFilmObject(film);
      film._light = false;
      return film;
    }).finally(() => { film._loading = null; });
  }
  return film._loading;
}

function remoteParams(limit, offset) {
  return {
    p_couleurs:   state.activeColors,
    p_tolerance:  state.colorThreshold,
    p_mode:       state.filterMode,
    p_media:      state.mediaType,
    p_texte:      normalizeStr(state.searchQuery).slice(0, 100),
    p_genres:     [...state.activeGenres].filter(g => !g.startsWith('__')),
    p_classiques: state.activeGenres.has('__classics__'),
    p_langues:    [...state.activeLanguages],
    p_styles:     [...state.activePosterStyles],
    p_tri:        state.sort,
    p_limite:     limit,
    p_decalage:   offset,
  };
}

function addRemotePage(data) {
  const shown = new Set(state.sorted.map(filmKey));
  state.remoteOffset += data.oeuvres.length;
  state.remoteDone = data.oeuvres.length < CONFIG.PAGE_SIZE;
  state.sorted.push(...data.oeuvres.filter(o => !shown.has(filmKey(o))).map(remoteFilm));
  state.filtered = state.sorted;
}

// Plusieurs changements rapprochés (curseur de tolérance) = une seule requête
function scheduleRemoteSearch() {
  _searchAbort?.abort();
  clearTimeout(_searchTimer);
  const seq = ++_searchSeq;
  dom.filmGrid.style.opacity = '0.45';
  syncUIFromState();
  _searchResolve?.(); // la recherche remplacée ne sera jamais lancée : libérer qui l'attend
  return new Promise(resolve => {
    _searchResolve = resolve;
    _searchTimer = setTimeout(() => runRemoteSearch(seq).then(resolve), state.remoteReady ? 80 : 0);
  });
}

async function runRemoteSearch(seq) {
  const ctrl = _searchAbort = new AbortController();
  try {
    const data = await supabaseRpc('recherche', remoteParams(CONFIG.PAGE_SIZE, 0), { signal: ctrl.signal });
    if (seq !== _searchSeq) return;
    const local = sortFilms(filterFilms(state.allFilms), state.sort); // vide en mode en ligne
    state.sorted = local;
    state.total = data.total + local.length; // avant addRemotePage, qui complète ce même tableau
    state.remoteOffset = 0;
    addRemotePage(data);
    state.currentPage = 1;
    state.isLoadingMore = false;
    state.remoteReady = true;
    dom.filmGrid.style.opacity = '';
    renderGrid(true);
    syncUIFromState();
  } catch (err) {
    if (seq !== _searchSeq || err.name === 'AbortError') return;
    console.warn('[CineChroma] Base en ligne indisponible, repli sur les fichiers.', err);
    await switchToLocalData();
  }
}

// Panne de la base, ou filtre « Favoris » (enregistrés dans le navigateur) : moteur local
async function switchToLocalData() {
  _searchAbort?.abort();
  _searchSeq++;
  state.remote = false;
  dom.filmGrid.style.opacity = '';
  showState('loading');
  try {
    await loadLocalData();
    buildDrawerGenreChips();
    buildDrawerLanguageChips();
    applyFiltersAndRender();
  } catch (err) {
    console.error('[CineChroma]', err);
    dom.errorMessage.textContent = err.message;
    showState('error');
  }
}

// Ancien bouton « Ajouter une œuvre » : il enregistrait l'œuvre dans ce navigateur seulement,
// et elle passait toujours en tête des résultats. Remplacé par les propositions : on efface.
try { localStorage.removeItem('cinechroma_custom_films'); } catch (_) {}

async function loadRemoteLists() {
  try {
    state.lists = await supabaseRpc('listes');
    if (!state.remote) return;
    buildDrawerGenreChips();
    buildDrawerLanguageChips();
  } catch (err) {
    console.warn('[CineChroma] Listes de filtres indisponibles', err);
  }
}

/* ============================================================
   APP INIT
============================================================ */
let _appReady = false;

async function initApp() {
  if (_appReady) return applyFiltersAndRender(); // « Réessayer » : ne pas rebrancher les boutons
  _appReady = true;
  applyLang(state.lang);
  applyTheme(state.theme);
  buildDrawerGenreChips();
  buildDrawerLanguageChips();
  buildPosterStyleChips();
  setupCosmosColorPicker();
  setupImageSearchDragAndDrop();
  renderHeaderUserAvatar();
  if (!state.remote && CCAuth.migrerCles(state.allFilms, ancienIdsFilm)) rechargerDonneesCompte();
  initLandingHero();
  chargerCompteurs();   // nombres d'œuvres et d'affiches à jour (compteurs.json)
  syncUIFromState();
  setupScrollObserver();
  setupScrollTopBtn();
  initRectangleSelection();
  await applyFiltersAndRender();
}

function syncUIFromState() {
  renderHeaderUserAvatar();
  // Jamais pendant la frappe : la réponse du serveur arrive souvent alors que d'autres
  // lettres ont été tapées, et les remplacer par l'ancienne recherche les « mangeait ».
  // Sinon, seulement si le texte a vraiment changé (l'espace final reste en place).
  if (document.activeElement !== dom.searchInput && dom.searchInput.value.trim() !== state.searchQuery) {
    dom.searchInput.value = state.searchQuery;
  }
  window.updateSearchTrigger?.();
  
  // Point 3: Strictly hide search clear button when empty
  dom.searchClear.hidden = (state.searchQuery.trim().length === 0);

  if (state.activeColors.length > 0) {
    dom.searchColorDot.hidden = false;
    dom.searchColorDot.style.background = state.activeColors[state.activeColors.length - 1];
  } else {
    dom.searchColorDot.hidden = true;
  }

  renderActiveFilterBar();

  dom.drawerToleranceSlider.value = state.colorThreshold;
  dom.drawerTolValue.textContent = getToleranceLabel(state.colorThreshold, state.lang);

  const emptyTolSlider = $('#empty-tolerance-slider');
  const emptyTolValue = $('#empty-tol-value');
  const emptyTolContainer = $('#empty-tolerance-container');
  if (emptyTolSlider) emptyTolSlider.value = state.colorThreshold;
  if (emptyTolValue) emptyTolValue.textContent = getToleranceLabel(state.colorThreshold, state.lang);
  if (emptyTolContainer) emptyTolContainer.hidden = (state.activeColors.length === 0);
  syncDrawerSortButtons();
  syncDrawerModeButtons();
  syncDrawerLanguageChips();
  syncDirectorButtons();

  // Sync Media Type Pills and Drawer options
  $$('.media-pill-btn').forEach(btn => {
    btn.classList.toggle('active', (btn.getAttribute('data-media-type') || 'all') === state.mediaType);
  });
  $$('#drawer-media-options .drawer-option-btn').forEach(btn => {
    btn.classList.toggle('active', (btn.getAttribute('data-media-type') || 'all') === state.mediaType);
  });

  // Sync Popover Sort Active state
  $$('.sort-popover-item').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-sort') === state.sort);
  });

  // Sync sub-navbar labels and badges
  const sortLabelKey = TRIS.includes(state.sort) ? `sort_${state.sort}` : 'sort_popularity';
  dom.activeSortLabel.textContent = t(sortLabelKey); // le « : » est ajouté en CSS (masqué sur mobile)

  // Show active genres & languages count badge on filters button
  const totalActiveFilters = state.activeGenres.size + state.activeLanguages.size;
  if (totalActiveFilters > 0) {
    dom.activeFilterBadge.hidden = false;
    dom.activeFilterBadge.textContent = totalActiveFilters;
  } else {
    dom.activeFilterBadge.hidden = true;
  }

  syncPosterStyleChips();

  // Clear selections button inside sub-navbar
  dom.clearAllColorsBtn.hidden = (state.activeColors.length === 0 && state.activeGenres.size === 0 && state.activeLanguages.size === 0 && !state.activeImageSrc);

}

/* ============================================================
   STATE DISPLAY TOGGLE
============================================================ */
function showState(s) {
  dom.skeletonGrid.hidden = (s !== 'loading');
  dom.errorState.hidden   = (s !== 'error');
  dom.emptyState.hidden   = (s !== 'empty');
  dom.filmGrid.hidden     = (s !== 'grid');
  if (s === 'empty') ccRenderEmpty();
}

// Écran « aucune affiche » : la pile prend les couleurs cherchées,
// la phrase et les actions dépendent de ce qui a été demandé.
function ccRenderEmpty() {
  const colors = state.activeColors || [];
  const query = (state.searchQuery || '').trim();
  const stack = dom.emptyState.querySelector('.cc-empty-stack');
  if (stack) {
    stack.classList.toggle('has-colors', colors.length > 0);
    [...stack.children].forEach((card, i) => {
      card.style.background = colors.length ? colors[i % colors.length] : '';
    });
  }
  const hint = document.getElementById('empty-hint');
  if (hint) {
    hint.textContent = colors.length ? t('empty_hint_colors')
      : query ? t('empty_hint_query').replace('{q}', query.length > 40 ? query.slice(0, 40) + '…' : query)
      : t('empty_hint_filters');
  }
  const widen = document.getElementById('empty-widen-btn');
  if (widen) widen.hidden = !colors.length || state.colorThreshold >= 80;
  if (dom.emptyAddMovieBtn) dom.emptyAddMovieBtn.hidden = !query;
}


/* ============================================================
   ACTIVE FILTER BAR — COSMOS.SO STYLE (Point 2)
============================================================ */
function getFormattedCountText(count, mediaType, lang) {
  const isSingular = count === 1;
  if (lang === 'en') {
    if (mediaType === 'movie') return `${count} ${isSingular ? 'movie' : 'movies'}`;
    if (mediaType === 'tv') return `${count} ${isSingular ? 'series' : 'series'}`;
    if (mediaType === 'anime') return `${count} anime`;
    return `${count} ${isSingular ? 'title' : 'titles'}`;
  }
  if (lang === 'ja') {
    if (mediaType === 'movie') return `${count} 映画`;
    if (mediaType === 'tv') return `${count} シリーズ`;
    if (mediaType === 'anime') return `${count} アニメ`;
    return `${count} 作品`;
  }
  // Français (défaut)
  if (mediaType === 'movie') return `${count} ${isSingular ? 'film' : 'films'}`;
  if (mediaType === 'tv') return `${count} ${isSingular ? 'série' : 'séries'}`;
  if (mediaType === 'anime') return `${count} ${isSingular ? 'animé' : 'animés'}`;
  return `${count} ${isSingular ? 'œuvre' : 'œuvres'}`;
}

function renderActiveFilterBar() {
  const hasColors = state.activeColors.length > 0;
  const hasGenres = state.activeGenres.size > 0;
  const hasImage = !!state.activeImageSrc;

  if (dom.activeCountBadge) {
    dom.activeCountBadge.textContent = getFormattedCountText(state.remote ? state.total : state.filtered.length, state.mediaType, state.lang);
  }

  if (!hasColors && !hasGenres && !state.searchQuery && !hasImage && state.mediaType === 'all') {
    dom.activeFilterBar.hidden = true;
    return;
  }

  dom.activeFilterBar.hidden = false;
  dom.cosmosColorsRows.innerHTML = '';

  // Render Image Thumbnail Row first if present
  if (hasImage) {
    const imgRow = document.createElement('div');
    imgRow.className = 'cosmos-image-thumbnail-row';
    imgRow.innerHTML = `
      <div class="cosmos-image-thumbnail-left">
        <img src="${state.activeImageSrc}" class="cosmos-image-thumbnail-img" alt="Analyse" />
        <span class="cosmos-image-thumbnail-title">${state.lang === 'en' ? 'Analyzed Image' : (state.lang === 'ja' ? '解析された画像' : 'Image analysée')}</span>
      </div>
      <button class="cosmos-icon-action-btn btn-delete-image" title="${state.lang === 'en' ? 'Remove Image' : (state.lang === 'ja' ? '画像を削除' : 'Supprimer l\'image')}" aria-label="Delete image">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
          <path d="M18 6 6 18M6 6l12 12"/>
        </svg>
      </button>
    `;
    imgRow.querySelector('.btn-delete-image').addEventListener('click', () => {
      state.activeImageSrc = null;
      state.activeColors = [];
      applyFiltersAndRender();
      updateURL();
    });
    dom.cosmosColorsRows.appendChild(imgRow);
  }

  // Point 2: Cosmos.so color row matching attached screenshot
  if (hasColors) {
    for (const hex of state.activeColors) {
      const line = document.createElement('div');
      line.className = 'cosmos-color-line-item';
      line.innerHTML = `
        <div class="cosmos-color-left">
          <div class="cosmos-color-dot-lg" style="background:${hex}" title="Modifier cette couleur"></div>
          <span class="cosmos-color-hex-title" title="Cliquer pour copier le code hexadécimal">${hex}</span>
        </div>
        <div class="cosmos-color-actions-right">
          <button class="cosmos-icon-action-btn btn-add-color" title="Ajouter une couleur" aria-label="Ajouter une couleur">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="16" height="16">
              <path d="M12 5v14M5 12h14"/>
            </svg>
          </button>
          <button class="cosmos-icon-action-btn btn-delete-color" title="Supprimer cette couleur" aria-label="Supprimer ${hex}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
              <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
            </svg>
          </button>
        </div>
      `;

      // Click dot -> modify/edit color in modal
      line.querySelector('.cosmos-color-dot-lg').addEventListener('click', () => {
        openColorModal(hex);
      });

      // Click #HEX text -> copy to clipboard
      line.querySelector('.cosmos-color-hex-title').addEventListener('click', () => {
        copyToClipboard(hex);
      });

      // Click '+' icon -> open modal to add color
      line.querySelector('.btn-add-color').addEventListener('click', () => {
        openColorModal();
      });

      // Click trash icon -> remove ONLY this specific color
      line.querySelector('.btn-delete-color').addEventListener('click', () => {
        state.activeColors.splice(state.activeColors.indexOf(hex), 1);
        applyFiltersAndRender();
        updateURL();
        showToast(t('color_removed'));
      });

      dom.cosmosColorsRows.appendChild(line);
    }
  }

  // Mobile : « Effacer » au bout de la rangée de couleurs (affiché en CSS ≤ 640 px),
  // à la place du lien de la sous-barre qui tombait seul sur une ligne.
  const hasChips = state.activeColors.length > 0;
  document.getElementById('sub-navbar')?.classList.toggle('has-color-chips', hasChips);
  if (hasChips) {
    const clearInline = document.createElement('button');
    clearInline.type = 'button';
    clearInline.className = 'cosmos-clear-inline';
    clearInline.textContent = ({ fr: 'Effacer', en: 'Clear', ja: 'クリア' })[state.lang] || 'Effacer';
    clearInline.setAttribute('aria-label', t('clear_selection'));
    clearInline.addEventListener('click', () => dom.clearAllColorsBtn.click());
    dom.cosmosColorsRows.appendChild(clearInline);
  }
}

function copyToClipboard(text) {
  navigator.clipboard.writeText(text).then(() => {
    showToast(`${t('copied_hex')} (${text})`);
  }).catch(() => {
    showToast(text);
  });
}

/* ============================================================
   COSMOS 2D COLOR PICKER MODAL
============================================================ */
function setupCosmosColorPicker() {
  const box = dom.picker2dBox;

  function update2DPickerFromPos(clientX, clientY) {
    const rect = box.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));

    state.pickerSat = x;
    state.pickerVal = 1 - y;

    dom.picker2dCursor.style.left = `${x * 100}%`;
    dom.picker2dCursor.style.top  = `${y * 100}%`;

    state.pickerTouched = true;
    updatePickerColorOutputs();
  }

  box.addEventListener('mousedown', e => {
    state.isDragging2D = true;
    update2DPickerFromPos(e.clientX, e.clientY);
  });

  window.addEventListener('mousemove', e => {
    if (state.isDragging2D) update2DPickerFromPos(e.clientX, e.clientY);
  });

  window.addEventListener('mouseup', () => {
    state.isDragging2D = false;
  });

  box.addEventListener('touchstart', e => {
    state.isDragging2D = true;
    const t = e.touches[0];
    update2DPickerFromPos(t.clientX, t.clientY);
  }, { passive: true });

  window.addEventListener('touchmove', e => {
    if (state.isDragging2D) {
      const t = e.touches[0];
      update2DPickerFromPos(t.clientX, t.clientY);
    }
  }, { passive: true });

  window.addEventListener('touchend', () => { state.isDragging2D = false; });

  dom.pickerHueSlider.addEventListener('input', e => {
    state.pickerHue = parseInt(e.target.value, 10);
    dom.picker2dBg.style.background = `hsl(${state.pickerHue}, 100%, 50%)`;
    state.pickerTouched = true;
    updatePickerColorOutputs();
  });

  dom.pickerHexInput.addEventListener('input', () => {
    let hex = dom.pickerHexInput.value.trim();
    if (!hex.startsWith('#')) hex = `#${hex}`;
    if (/^#[0-9a-fA-F]{6}$/.test(hex)) {
      state.pickerTouched = true;
      setPickerColorFromHex(hex);
    }
  });

  // Ajouter (ou remplacer) la couleur précise dans le brouillon
  // La couleur réglée est fixée dans la palette, puis le réglage repart sur une nouvelle couleur
  dom.pickerAddColorBtn.addEventListener('click', () => {
    if (!state.editingColorHex && !state.pickerDraft.includes(state.pickerHex)
        && state.pickerDraft.length >= CONFIG.MAX_COLORS) { showToast(t('color_max')); return; }
    commitPickerColor(true);
    if (state.pickerDraft.length < CONFIG.MAX_COLORS) setPickerColorFromHex(nextStarterColor());
    renderModalActiveColorsRow();
  });

  // Seule action qui modifie la recherche
  dom.pickerSearchBtn.addEventListener('click', () => {
    commitPickerColor(false);
    const changed = state.pickerDraft.join() !== state.activeColors.join();
    state.activeColors = [...state.pickerDraft];
    if (state.activeColors.length > 0) {
      // Comme avant : les 3 styles d'affiche et le tri par pertinence couleur
      state.activePosterStyles = new Set(['textless', 'origine', 'monde']);
      if (changed && state.sort !== 'relevance') state.sort = 'relevance';
    } else if (state.sort === 'relevance') {
      state.sort = CONFIG.DEFAULT_SORT;
    }
    closeColorModal();
    applyFiltersAndRender();
    updateURL();
    syncUIFromState();
  });

  if (dom.ccClearBtn) {
    dom.ccClearBtn.addEventListener('click', () => {
      state.pickerDraft = [];
      state.editingColorHex = null;
      state.pickerTouched = false;
      renderModalActiveColorsRow();
    });
  }


  dom.colorPickerTrigger.addEventListener('click', openColorModal);
  dom.colorModalClose.addEventListener('click', closeColorModal);
  dom.colorModalBackdrop.addEventListener('click', closeColorModal);
}

// editHex : couleur active à modifier (clic sur sa pastille dans la barre des couleurs)
function openColorModal(editHex) {
  dom.cosmosColorModal.removeAttribute('hidden');
  document.body.style.overflow = 'hidden';
  state.pickerDraft = [...state.activeColors];
  state.editingColorHex = (typeof editHex === 'string' && state.activeColors.includes(editHex)) ? editHex : null;
  // Démarrer le réglage sur une couleur qui n'est pas encore dans la palette
  state.pickerTouched = false;
  setPickerColorFromHex(state.editingColorHex || nextStarterColor());
  renderModalActiveColorsRow();
}

// Couleur de départ du réglage : une couleur qui n'est pas encore dans la palette
function nextStarterColor() {
  const starters = ['#E50914', '#1D4ED8', '#FFD60A', '#2A9D8F', '#8B5CF6', '#E85D04'];
  return starters.find(h => !state.pickerDraft.includes(h)) || '#808080';
}

// La couleur en cours de réglage, si l'utilisateur l'a touchée, compte sans bouton à valider :
// elle remplace la couleur reprise, ou s'ajoute à la palette s'il reste une case.
function pickerPendingColor() {
  if (!state.pickerTouched) return null;
  const hex = state.pickerHex;
  const draft = state.pickerDraft;
  if (state.editingColorHex && draft.includes(state.editingColorHex)) {
    return hex === state.editingColorHex ? null : { hex, replace: state.editingColorHex };
  }
  if (draft.includes(hex) || draft.length >= CONFIG.MAX_COLORS) return null;
  return { hex, replace: null };
}

// force : ajoute aussi une couleur non touchée (clic explicite sur « Ajouter »)
function commitPickerColor(force) {
  const draft = state.pickerDraft;
  let p = pickerPendingColor();
  if (!p && force) {
    const hex = state.pickerHex;
    if (state.editingColorHex && draft.includes(state.editingColorHex)) p = { hex, replace: state.editingColorHex };
    else if (!draft.includes(hex) && draft.length < CONFIG.MAX_COLORS) p = { hex, replace: null };
  }
  if (p) {
    if (p.replace) draft[draft.indexOf(p.replace)] = p.hex;
    else draft.push(p.hex);
  }
  state.pickerDraft = [...new Set(draft)];
  state.editingColorHex = null;
  state.pickerTouched = false;
}

function closeColorModal() {
  dom.cosmosColorModal.setAttribute('hidden', '');
  document.body.style.overflow = '';
  state.editingColorHex = null;
}

function setPickerColorFromHex(hex) {
  state.pickerHex = hex.toUpperCase();
  const rgb = hexToRgb(hex);
  if (!rgb) return;
  const { h, s, v } = rgbToHsv(rgb.r, rgb.g, rgb.b);

  state.pickerHue = h;
  state.pickerSat = s;
  state.pickerVal = v;

  dom.pickerHueSlider.value = h;
  dom.picker2dBg.style.background = `hsl(${h}, 100%, 50%)`;

  dom.picker2dCursor.style.left = `${s * 100}%`;
  dom.picker2dCursor.style.top  = `${(1 - v) * 100}%`;

  dom.pickerSwatchDot.style.background = state.pickerHex;
  dom.pickerHexInput.value = state.pickerHex;
  if (!dom.cosmosColorModal.hidden) renderModalActiveColorsRow();
}

function updatePickerColorOutputs() {
  const rgb = hsvToRgb(state.pickerHue, state.pickerSat, state.pickerVal);
  state.pickerHex = rgbToHex(rgb).toUpperCase();

  dom.pickerSwatchDot.style.background = state.pickerHex;
  dom.pickerHexInput.value = state.pickerHex;
  if (!dom.cosmosColorModal.hidden) renderModalActiveColorsRow();
}

function renderModalActiveColorsRow() {
  const draft = state.pickerDraft;
  const strip = dom.modalActiveColorsRow;
  strip.innerHTML = '';
  const pending = pickerPendingColor();
  // ce qui sera cherché : la palette avec la couleur en cours de réglage
  const shown = [...draft];
  if (pending) {
    if (pending.replace) shown[shown.indexOf(pending.replace)] = pending.hex;
    else shown.push(pending.hex);
  }

  // 5 cases, comme les palettes des affiches : couleurs choisies puis cases libres
  for (let i = 0; i < CONFIG.MAX_COLORS; i++) {
    const hex = shown[i];
    const slot = document.createElement('div');
    if (!hex) {
      slot.className = 'cc-slot is-empty';
      // la première case libre montre (en filet) la couleur en cours de réglage, pas encore touchée
      if (i === shown.length && !pending && !state.editingColorHex && !draft.includes(state.pickerHex)) {
        slot.classList.add('is-preview');
        slot.style.setProperty('--preview', state.pickerHex);
      }
      // la première case libre porte un « + » : ajouter une couleur
      if (i === shown.length) {
        const plus = document.createElement('button');
        plus.type = 'button';
        plus.className = 'cc-slot-plus';
        plus.setAttribute('aria-label', t('picker_add'));
        plus.title = t('picker_add');
        plus.textContent = '+';
        plus.addEventListener('click', () => {
          if (!pending && !state.editingColorHex && draft.includes(state.pickerHex)) {
            // la couleur réglée est déjà dans la palette : en proposer une nouvelle
            setPickerColorFromHex(nextStarterColor());
            renderModalActiveColorsRow();
          } else {
            dom.pickerAddColorBtn.click();
          }
        });
        slot.appendChild(plus);
      }
      strip.appendChild(slot);
      continue;
    }
    const rgb = hexToRgb(hex);
    const light = rgb && (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) > 150;
    const enReglage = pending && hex === pending.hex;
    const reprise = enReglage ? pending.replace : hex;
    slot.className = 'cc-slot' + ((enReglage || hex === state.editingColorHex) ? ' is-editing' : '') + (light ? ' is-light' : '');
    slot.style.background = hex;
    slot.title = hex;
    slot.innerHTML = `<span class="cc-slot-hex">${hex.replace('#', '')}</span>`;
    // toucher la case : la reprendre pour l'ajuster
    slot.addEventListener('click', () => {
      if (enReglage) return;   // déjà en cours de réglage
      state.editingColorHex = (state.editingColorHex === hex) ? null : hex;
      state.pickerTouched = false;
      setPickerColorFromHex(hex);
      renderModalActiveColorsRow();
    });
    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'cc-slot-del';
    del.setAttribute('aria-label', `${t('picker_remove')} ${hex}`);
    del.textContent = '×';
    del.addEventListener('click', (e) => {
      e.stopPropagation();
      if (enReglage && !reprise) {
        // couleur en cours de réglage, pas encore dans la palette : on l'abandonne
        state.pickerTouched = false;
      } else {
        draft.splice(draft.indexOf(reprise), 1);
        if (state.editingColorHex === reprise) { state.editingColorHex = null; state.pickerTouched = false; }
      }
      renderModalActiveColorsRow();
    });
    slot.appendChild(del);
    strip.appendChild(slot);
  }

  // Bouton « Ajouter » : dit ce qu'il va faire
  const pickerIn = draft.includes(state.pickerHex);
  if (pending) {
    // la couleur compte déjà : le bouton sert à en régler une autre
    dom.pickerAddColorBtn.textContent = t('picker_add_another');
    dom.pickerAddColorBtn.disabled = shown.length >= CONFIG.MAX_COLORS;
  } else if (state.editingColorHex && draft.includes(state.editingColorHex)) {
    dom.pickerAddColorBtn.textContent = t('picker_add_another');
    dom.pickerAddColorBtn.disabled = draft.length >= CONFIG.MAX_COLORS;
  } else {
    dom.pickerAddColorBtn.textContent = pickerIn ? t('picker_added') : t('picker_add');
    dom.pickerAddColorBtn.disabled = pickerIn || draft.length >= CONFIG.MAX_COLORS;
  }

  // Bouton principal : compte la couleur en cours de réglage
  const n = shown.length;
  if (n === 0) {
    dom.pickerSearchBtn.textContent = state.activeColors.length ? t('picker_apply_none') : t('picker_apply');
    dom.pickerSearchBtn.disabled = state.activeColors.length === 0;
  } else {
    dom.pickerSearchBtn.textContent = `${t('picker_apply')} (${n})`;
    dom.pickerSearchBtn.disabled = false;
  }
  if (dom.ccClearBtn) dom.ccClearBtn.hidden = n === 0;
}

/* ============================================================
   BURGER DRAWER
============================================================ */
function isFilmClassic(film) {
  if (!film) return false;
  const note = Number(film.note_moyenne || film.vote_average || 0);
  const pop = Number(film.popularite || film.popularity || 0);
  const dateStr = film.date_sortie || '';
  const year = parseInt((dateStr.split('-')[0] || ''), 10);
  
  // Doit être un film déjà sorti (pas un projet non sorti 2025/2026/2027+)
  if (!year || year > 2024) {
    return false;
  }
  
  // 1. Chefs-d'œuvre majeurs universels (note >= 8.0, ex: Interstellar, Chihiro, Pulp Fiction, Le Parrain, Les Évadés...)
  if (note >= 8.0) return true;
  
  // 2. Classiques modernes acclamés (2000-2024, note >= 7.6 et popularité établie)
  if (year >= 2000 && note >= 7.6 && (pop >= 15 || note >= 7.8)) return true;
  
  // 3. Classiques du XXe siècle (avant 2000, note >= 7.4)
  if (year < 2000 && note >= 7.4) return true;
  
  // 4. Âge d'or du cinéma (avant 1980, note >= 7.2)
  if (year < 1980 && note >= 7.2) return true;

  return false;
}

function getFilmPopularityScore(film) {
  if (!film) return 0;
  const rawPop = Number(film.popularite || film.popularity || 0);
  const voteAvg = Number(film.note_moyenne || film.vote_average || 0);
  const voteCount = Number(film.vote_count || film.votes || 0);
  
  // Si le nombre de votes est disponible (depuis sync_weekly ou TMDb direct)
  if (voteCount > 0) {
    const scoreBase = Math.max(0, voteAvg - 3.5);
    const voteBonus = Math.sqrt(voteCount) * scoreBase * 0.7;
    return rawPop + voteBonus;
  }
  
  // Bonus de notoriété intemporelle pour les œuvres cultes basées sur la note critique
  let qualityBonus = 0;
  if (voteAvg >= 8.3) qualityBonus = 160;
  else if (voteAvg >= 8.0) qualityBonus = 110;
  else if (voteAvg >= 7.7) qualityBonus = 60;
  else if (voteAvg >= 7.4) qualityBonus = 25;
  
  return rawPop + qualityBonus;
}

function buildDrawerGenreChips() {
  const genres = [...new Set(state.allFilms.flatMap(f => f.genres || []).concat((state.remote && state.lists?.genres) || []))].sort();
  dom.drawerGenreChips.innerHTML = '';

  const isFavActive = state.activeGenres.has('__favorites__');
  const favChip = document.createElement('button');
  favChip.className = `drawer-chip drawer-chip--fav${isFavActive ? ' active' : ''}`;
  favChip.textContent = t('favorites');
  favChip.addEventListener('click', () => toggleDrawerGenre('__favorites__', favChip));
  dom.drawerGenreChips.appendChild(favChip);

  const isClassicsActive = state.activeGenres.has('__classics__');
  const classicsChip = document.createElement('button');
  classicsChip.className = `drawer-chip drawer-chip--classics${isClassicsActive ? ' active' : ''}`;
  classicsChip.textContent = t('classics_filter');
  classicsChip.addEventListener('click', () => toggleDrawerGenre('__classics__', classicsChip));
  dom.drawerGenreChips.appendChild(classicsChip);

  for (const g of genres) {
    const isActive = state.activeGenres.has(g);
    const chip = document.createElement('button');
    chip.className = `drawer-chip${isActive ? ' active' : ''}`;
    chip.textContent = translateGenre(g, state.lang);
    chip.addEventListener('click', () => toggleDrawerGenre(g, chip));
    dom.drawerGenreChips.appendChild(chip);
  }
}

function toggleDrawerGenre(genre, chipEl) {
  if (state.activeGenres.has(genre)) {
    state.activeGenres.delete(genre);
    chipEl.classList.remove('active');
  } else {
    state.activeGenres.add(genre);
    chipEl.classList.add('active');
  }
}

/* Language names for display — keyed by ISO code */
const LANG_NAMES_FR = {
  fr: 'Français', en: 'Anglais', es: 'Espagnol', de: 'Allemand',
  it: 'Italien', ja: 'Japonais', ko: 'Coréen', zh: 'Chinois',
  pt: 'Portugais', ru: 'Russe', ar: 'Arabe', hi: 'Hindi',
  sv: 'Suédois', da: 'Danois', nl: 'Néerlandais', pl: 'Polonais',
  tr: 'Turc', cs: 'Tchèque', ro: 'Roumain', hu: 'Hongrois',
  no: 'Norvégien', fi: 'Finnois', he: 'Hébreu', el: 'Grec',
  th: 'Thaï', uk: 'Ukrainien', vi: 'Vietnamien', id: 'Indonésien',
  nb: 'Norvégien', sk: 'Slovaque', hr: 'Croate', bg: 'Bulgare',
  sr: 'Serbe', lt: 'Lituanien', lv: 'Letton', sl: 'Slovène',
  ca: 'Catalan', eu: 'Basque', gl: 'Galicien', is: 'Islandais',
  ms: 'Malais', tl: 'Philippin', ta: 'Tamoul', te: 'Télougou',
  bn: 'Bengali', fa: 'Persan', ur: 'Ourdou', sw: 'Swahili',
  af: 'Afrikaans', sq: 'Albanais', hy: 'Arménien', ka: 'Géorgien',
  mk: 'Macédonien', mn: 'Mongol', az: 'Azerbaïdjanais',
};
const LANG_NAMES_EN = {
  fr: 'French', en: 'English', es: 'Spanish', de: 'German',
  it: 'Italian', ja: 'Japanese', ko: 'Korean', zh: 'Chinese',
  pt: 'Portuguese', ru: 'Russian', ar: 'Arabic', hi: 'Hindi',
  sv: 'Swedish', da: 'Danish', nl: 'Dutch', pl: 'Polish',
  tr: 'Turkish', cs: 'Czech', ro: 'Romanian', hu: 'Hungarian',
  no: 'Norwegian', fi: 'Finnish', he: 'Hebrew', el: 'Greek',
  th: 'Thai', uk: 'Ukrainian', vi: 'Vietnamese', id: 'Indonesian',
  nb: 'Norwegian', sk: 'Slovak', hr: 'Croatian', bg: 'Bulgarian',
  sr: 'Serbian', lt: 'Lithuanian', lv: 'Latvian', sl: 'Slovenian',
  ca: 'Catalan', eu: 'Basque', gl: 'Galician', is: 'Icelandic',
  ms: 'Malay', tl: 'Filipino', ta: 'Tamil', te: 'Telugu',
  bn: 'Bengali', fa: 'Persian', ur: 'Urdu', sw: 'Swahili',
  af: 'Afrikaans', sq: 'Albanian', hy: 'Armenian', ka: 'Georgian',
  mk: 'Macedonian', mn: 'Mongolian', az: 'Azerbaijani',
};
const LANG_NAMES_JA = {
  fr: 'フランス語', en: '英語', es: 'スペイン語', de: 'ドイツ語',
  it: 'イタリア語', ja: '日本語', ko: '韓国語', zh: '中国語',
  pt: 'ポルトガル語', ru: 'ロシア語', ar: 'アラビア語', hi: 'ヒンディー語',
  sv: 'スウェーデン語', da: 'デンマーク語', nl: 'オランダ語', pl: 'ポーランド語',
  tr: 'トルコ語', cs: 'チェコ語', ro: 'ルーマニア語', hu: 'ハンガリー語',
};

function getLangName(code) {
  const names = state.lang === 'en' ? LANG_NAMES_EN : state.lang === 'ja' ? LANG_NAMES_JA : LANG_NAMES_FR;
  return names[code] || code.toUpperCase();
}

function buildDrawerLanguageChips() {
  const allLangCodes = [...new Set(state.allFilms.map(f => (f.langue_origine || f.langue_originale || '').toLowerCase()).filter(Boolean).concat((state.remote && state.lists?.langues) || []))].sort();

  // Build the search input UI replacing the old select
  const container = $('#drawer-language-container');
  if (!container) return;
  container.innerHTML = '';

  // --- Search input ---
  const searchWrap = document.createElement('div');
  searchWrap.className = 'lang-search-wrap';

  const searchInput = document.createElement('input');
  searchInput.type = 'text';
  searchInput.id = 'drawer-lang-search-input';
  searchInput.className = 'lang-search-input';
  searchInput.placeholder = t('lang_search_placeholder');
  searchInput.autocomplete = 'off';
  searchInput.setAttribute('aria-label', t('languages'));

  const searchIcon = document.createElement('span');
  searchIcon.className = 'lang-search-icon';
  searchIcon.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>`;

  searchWrap.appendChild(searchIcon);
  searchWrap.appendChild(searchInput);
  container.appendChild(searchWrap);

  // --- Active selection chips row ---
  const activeRow = document.createElement('div');
  activeRow.id = 'lang-active-chips';
  activeRow.className = 'lang-active-chips';
  container.appendChild(activeRow);

  // --- Suggestions dropdown ---
  const dropdown = document.createElement('div');
  dropdown.id = 'lang-dropdown';
  dropdown.className = 'lang-dropdown';
  dropdown.setAttribute('hidden', '');
  container.appendChild(dropdown);

  function renderActiveChips() {
    activeRow.innerHTML = '';
    state.activeLanguages.forEach(code => {
      const chip = document.createElement('button');
      chip.className = 'lang-chip-active';
      chip.innerHTML = `<span>${getLangName(code)}</span><span class="lang-chip-del" aria-label="Retirer">×</span>`;
      chip.querySelector('.lang-chip-del').addEventListener('click', (e) => {
        e.stopPropagation();
        state.activeLanguages.delete(code);
        renderActiveChips();
        renderDropdown(searchInput.value);
      });
      activeRow.appendChild(chip);
    });
    activeRow.hidden = state.activeLanguages.size === 0;
  }

  function renderDropdown(query) {
    const q = query.trim().toLowerCase();
    const filtered = allLangCodes.filter(code => {
      if (state.activeLanguages.has(code)) return false;
      if (!q) return true;
      const name = getLangName(code).toLowerCase();
      return name.includes(q) || code.includes(q);
    }).slice(0, 8);

    dropdown.innerHTML = '';
    if (filtered.length === 0 || !q) {
      dropdown.setAttribute('hidden', '');
      return;
    }
    dropdown.removeAttribute('hidden');
    filtered.forEach(code => {
      const item = document.createElement('button');
      item.className = 'lang-dropdown-item';
      item.innerHTML = `<span class="lang-item-name">${getLangName(code)}</span><span class="lang-item-code">${code.toUpperCase()}</span>`;
      item.addEventListener('click', () => {
        state.activeLanguages.add(code);
        searchInput.value = '';
        dropdown.setAttribute('hidden', '');
        renderActiveChips();
        renderDropdown('');
      });
      dropdown.appendChild(item);
    });
  }

  searchInput.addEventListener('input', () => renderDropdown(searchInput.value));
  searchInput.addEventListener('focus', () => { if (searchInput.value) renderDropdown(searchInput.value); });
  document.addEventListener('click', (e) => {
    if (!container.contains(e.target)) dropdown.setAttribute('hidden', '');
  }, { capture: false });

  renderActiveChips();

  // Legacy compat — keep old elements non-blocking
  if (dom.drawerLanguageSelect) dom.drawerLanguageSelect.style.display = 'none';
  if (dom.drawerLanguageChips) dom.drawerLanguageChips.hidden = true;
}

function syncDrawerLanguageChips() {
  // Sync active chips display in the new UI
  const activeRow = $('#lang-active-chips');
  if (!activeRow) return;
  // Trigger re-render by calling buildDrawerLanguageChips if container exists
  const container = $('#drawer-language-container');
  if (container && container.querySelector('#drawer-lang-search-input')) {
    // Already built, just refresh the active chips
    activeRow.innerHTML = '';
    state.activeLanguages.forEach(code => {
      const chip = document.createElement('button');
      chip.className = 'lang-chip-active';
      chip.innerHTML = `<span>${getLangName(code)}</span><span class="lang-chip-del" aria-label="Retirer">×</span>`;
      chip.querySelector('.lang-chip-del').addEventListener('click', (e) => {
        e.stopPropagation();
        state.activeLanguages.delete(code);
        syncDrawerLanguageChips();
      });
      activeRow.appendChild(chip);
    });
    activeRow.hidden = state.activeLanguages.size === 0;
  }
}

function buildPosterStyleChips() {
  const container = $('#drawer-poster-style-chips');
  if (!container) return;
  container.innerHTML = '';
  const styles = [
    { val: 'textless', key: 'style_textless' },
    { val: 'origine',  key: 'style_origine' },
    { val: 'monde',    key: 'style_monde' },
  ];
  styles.forEach(({ val, key }) => {
    const btn = document.createElement('button');
    btn.className = `drawer-chip poster-style-chip${state.activePosterStyles.has(val) ? ' active' : ''}`;
    btn.dataset.styleVal = val;
    btn.textContent = t(key);
    btn.addEventListener('click', () => {
      if (state.activePosterStyles.has(val)) {
        // Don't deselect if it's the last one
        if (state.activePosterStyles.size > 1) state.activePosterStyles.delete(val);
      } else {
        state.activePosterStyles.add(val);
      }
      btn.classList.toggle('active', state.activePosterStyles.has(val));
    });
    container.appendChild(btn);
  });
}

function syncPosterStyleChips() {
  $$('.poster-style-chip').forEach(btn => {
    const val = btn.dataset.styleVal;
    btn.classList.toggle('active', state.activePosterStyles.has(val));
  });
}

function syncDirectorButtons() {
  const btns = document.querySelectorAll('.director-preset-btn');
  btns.forEach(btn => {
    const presetColors = btn.getAttribute('data-colors').split(',').map(c => `#${c}`);
    const isMatching = presetColors.length === state.activeColors.length && 
                       presetColors.every((c, i) => c === state.activeColors[i]);
    btn.classList.toggle('active', isMatching);
  });
}

function syncDrawerSortButtons() {
  $$('#drawer-sort-options .drawer-option-btn').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-sort') === state.sort);
  });
}

function syncDrawerModeButtons() {
  // Support both old .drawer-toggle-btn and new .drawer-mode-btn
  $$('.drawer-toggle-btn, .drawer-mode-btn').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-mode') === state.filterMode);
  });
}

function openDrawer() {
  dom.burgerDrawer.removeAttribute('hidden');
  document.body.style.overflow = 'hidden';
}

function closeDrawer() {
  dom.burgerDrawer.setAttribute('hidden', '');
  document.body.style.overflow = '';
}

function openNavMenu() {
  dom.navMenu.removeAttribute('hidden');
  dom.burgerTrigger.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeNavMenu() {
  dom.navMenu.setAttribute('hidden', '');
  dom.burgerTrigger.classList.remove('open');
  document.body.style.overflow = '';
}

function toggleSortPopover(e) {
  if (e) e.stopPropagation();
  const isHidden = dom.sortPopover.hasAttribute('hidden');
  if (isHidden) {
    const rect = dom.sortTrigger.getBoundingClientRect();
    dom.sortPopover.style.top = `${rect.bottom + window.scrollY + 6}px`;
    dom.sortPopover.style.left = `${rect.left + window.scrollX}px`;
    dom.sortPopover.removeAttribute('hidden');
  } else {
    dom.sortPopover.setAttribute('hidden', '');
  }
}

function closeSortPopover() {
  dom.sortPopover.setAttribute('hidden', '');
}

/* ============================================================
   FILTERING & SORTING
============================================================ */
function applyFiltersAndRender() {
  syncDrawerModeButtons();
  if (state.remote) {
    return state.activeGenres.has('__favorites__') ? switchToLocalData() : scheduleRemoteSearch();
  }
  state.filtered = filterFilms(state.allFilms);
  state.sorted   = sortFilms(state.filtered, state.sort);
  state.currentPage = 1;
  renderGrid(true);
  syncUIFromState();
}

function filterFilms(films) {
  // Media Type Filter (all / movie / tv / anime)
  if (state.mediaType === 'movie') {
    films = films.filter(f => !f.est_anime && !f.est_serie && f.type_media !== 'tv');
  } else if (state.mediaType === 'tv') {
    films = films.filter(f => f.est_serie && !f.est_anime);
  } else if (state.mediaType === 'anime') {
    films = films.filter(f => f.est_anime);
  }

  if (state.searchQuery) {
    const qNorm = normalizeStr(state.searchQuery);
    const qTokens = qNorm.split(/\s+/).filter(Boolean);

    films = films.filter(f => {
      const titleNorm     = normalizeStr(f.titre || f.title || '');
      const origTitleNorm = normalizeStr(f.titre_original || f.original_title || '');
      const directorNorm  = normalizeStr(f.realisateur || f.director || '');
      const dbWords       = `${titleNorm} ${origTitleNorm} ${directorNorm}`.split(/\s+/).filter(Boolean);

      return qTokens.every(token => fuzzyMatch(token, dbWords));
    });
  }

  if (state.activeGenres.size > 0) {
    if (state.activeGenres.has('__favorites__')) {
      films = films.filter(f => { const prefix = getFilmId(f) + ':'; return [...state.favorites].some(k => k.startsWith(prefix)); });
    }
    if (state.activeGenres.has('__classics__')) {
      films = films.filter(f => isFilmClassic(f));
    }
    const regularGenres = [...state.activeGenres].filter(g => !g.startsWith('__'));
    if (regularGenres.length > 0) {
      films = films.filter(f =>
        regularGenres.some(g => (f.genres||[]).includes(g))
      );
    }
  }

  // NOTE: poster style filter applies in getMatchingPosterUrl (card display), not in film-level filter
  if (state.activeLanguages.size > 0) {
    films = films.filter(f => {
      const flang = (f.langue_origine || f.langue_originale || '').toLowerCase();
      return state.activeLanguages.has(flang);
    });
  }

  // « Récent » : œuvres déjà sorties ; « À venir » : sorties futures (règle aussi dans supabase/schema.sql)
  if (state.sort === 'recent' || state.sort === 'upcoming') {
    const auj = aujourdhui();
    films = films.filter(f => {
      const d = f.date_sortie || '';
      return state.sort === 'upcoming' ? d > auj : (!d || d <= auj);
    });
  }

  if (state.activeColors.length) {
    films = films.filter(f => filmMatchesColors(f, state.activeColors, state.filterMode, state.colorThreshold));
  }

  return films;
}

// Date du jour au format des données (AAAA-MM-JJ), heure locale
function aujourdhui() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

const TRIS = ['popularity', 'relevance', 'rating', 'recent', 'upcoming'];

function sortFilms(films, key) {
  if (key === 'relevance' && state.activeColors.length) {
    const scored = films.map(f => ({
      film: f,
      score: getFilmMultiColorScore(f),
    }));
    scored.sort((a,b) => b.score - a.score);
    return scored.map(s => s.film);
  }
  return [...films].sort((a,b) => {
    switch(key) {
      case 'popularity': return getFilmPopularityScore(b) - getFilmPopularityScore(a);
      case 'rating':     return (b.note_moyenne||0) - (a.note_moyenne||0);
      case 'recent':     return (b.date_sortie||'').localeCompare(a.date_sortie||'');
      case 'upcoming':   return (a.date_sortie||'').localeCompare(b.date_sortie||'');
      default:           return getFilmPopularityScore(b) - getFilmPopularityScore(a);
    }
  });
}

/* ============================================================
   TRUE FLEX MULTI-COLUMN MASONRY GRID RENDERING (Point 3)
   Fixes layout reflow for large datasets. Guarantees top row
   left-to-right ordering across 5 flex columns.
============================================================ */
function renderGrid(reset = false) {
  if (reset) dom.filmGrid.innerHTML = '';

  if (!state.sorted.length) {
    showState('empty');
    dom.scrollSentinel.innerHTML = '';
    return;
  }

  showState('grid');

  const numColumns = getResponsiveColumnCount();
  
  // Create or retrieve 5 flex columns
  let colEls = $$('#film-grid .masonry-col');
  if (reset || colEls.length !== numColumns) {
    dom.filmGrid.innerHTML = '';
    colEls = [];
    for (let c = 0; c < numColumns; c++) {
      const colDiv = document.createElement('div');
      colDiv.className = 'masonry-col';
      dom.filmGrid.appendChild(colDiv);
      colEls.push(colDiv);
    }
  }

  const start = reset ? 0 : (state.currentPage - 1) * CONFIG.PAGE_SIZE;
  const end   = state.currentPage * CONFIG.PAGE_SIZE;
  const page  = state.sorted.slice(start, end);

  const ratioClasses = ['ratio-tall', 'ratio-square', 'ratio-medium', 'ratio-wide'];

  // Read actual heights once per batch to avoid layout thrashing
  let colHeights = colEls.map(col => col.offsetHeight || 0);

  // Distribute items to the shortest column dynamically
  page.forEach((film, index) => {
    let minHeight = Infinity;
    let shortestColIndex = 0;
    for (let i = 0; i < numColumns; i++) {
      if (colHeights[i] < minHeight) {
        minHeight = colHeights[i];
        shortestColIndex = i;
      }
    }

    const ratioClass = ratioClasses[(start + index) % ratioClasses.length];
    colEls[shortestColIndex].appendChild(buildCard(film, ratioClass));

    // Update virtual height with estimated card height
    let estimatedH = 300;
    if (ratioClass === 'ratio-tall') estimatedH = 450;
    else if (ratioClass === 'ratio-square') estimatedH = 300;
    else if (ratioClass === 'ratio-medium') estimatedH = 400;
    else if (ratioClass === 'ratio-wide') estimatedH = 170;
    
    colHeights[shortestColIndex] += estimatedH;
  });

  const loaded = Math.min(end, state.sorted.length);
  dom.scrollSentinel.innerHTML = loaded < state.sorted.length || (state.remote && !state.remoteDone)
    ? '<div class="scroll-loading"></div>' : '';
}

function getResponsiveColumnCount() {
  const w = window.innerWidth;
  if (w <= 600) return 2;
  if (w <= 900) return 3;
  if (w <= 1200) return 4;
  return 5;
}

/* ============================================================
   CARD BUILDER
============================================================ */
// Couleurs de l'affiche, pour le visuel de remplacement (poster-guard.js)
const paletteAttr = poster => (poster?.palette || []).map(p => p.hex).join(',');

function buildCard(film, ratioClass) {
  const card = document.createElement('article');
  card.className = `film-card ${ratioClass}`;
  card.setAttribute('tabindex', '0');
  card.setAttribute('role', 'button');
  card.setAttribute('aria-label', (state.lang === 'ja' && film.titre_ja ? film.titre_ja : (state.lang === 'en' && film.titre_en ? film.titre_en : (film.titre || film.titre_original))) || 'Film');

  const filmId  = getFilmId(film);
  card.setAttribute('data-id', filmId);
  const src     = getMatchingPosterUrl(film);
  const year    = formatYear(film.date_sortie);
  const affiches = film.affiches || [];
  const clickedPosterIndex = Math.max(0, affiches.findIndex(a => (a.affiche_w500 || a.affiche_original) === src));
  const posterKey = getPosterKey(filmId, clickedPosterIndex);
  card.dataset.posterKey = posterKey;
  // état de CETTE affiche, pas de l'œuvre : chaque affiche se like et se range à part
  const isFav   = state.favorites.has(posterKey);
  const isColActive = afficheEnCollection(posterKey);

  let matchScore = null;
  if (state.activeColors.length) {
    const score = getFilmMultiColorScore(film);
    if (score > 0) {
      matchScore = Math.min(99, Math.round(score));
    }
  }

  const colButtonHtml = state.user ? `
    <button class="card-col-btn${isColActive ? ' active' : ''}" aria-label="Organiser dans les collections" tabindex="-1">
      <svg viewBox="0 0 24 24" fill="${isColActive ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" width="13" height="13">
        <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
      </svg>
    </button>
  ` : '';

  card.innerHTML = `
    ${src
      ? `<img class="card-poster" src="${esc(src)}" alt="${esc(film.titre||'Affiche')}" loading="lazy" decoding="async" />`
      : `<div class="card-poster-placeholder">◻</div>`
    }
    ${matchScore !== null ? `<div class="card-match-badge">${matchScore}%</div>` : ''}
    ${`<button class="card-select${selection.keys.has(posterKey) ? ' selected' : ''}" aria-label="${esc(t('sel_check'))}" aria-pressed="${selection.keys.has(posterKey)}" tabindex="-1">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" width="12" height="12"><polyline points="20 6 9 17 4 12"/></svg>
    </button>`}
    <button class="card-fav-btn${isFav ? ' active' : ''}" aria-label="${isFav ? 'Retirer des favoris' : 'Ajouter aux favoris'}" tabindex="-1">
      <svg viewBox="0 0 24 24" fill="${isFav ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" width="13" height="13">
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
      </svg>
    </button>
    ${colButtonHtml}
      <div class="card-overlay" aria-hidden="true">
        <div class="card-title">${esc((state.lang === 'ja' && film.titre_ja ? film.titre_ja : (state.lang === 'en' && film.titre_en ? film.titre_en : (film.titre || film.titre_original))) || '')}</div>
        <div class="card-meta">${(() => {
          const typeBadge = film.est_anime ? t('badge_anime') : (film.est_serie ? t('badge_tv') : '');
          const author = (film.est_serie ? (film.createur || film.realisateur) : film.realisateur) || '';
          const metaList = [];
          if (typeBadge) metaList.push(typeBadge);
          if (author) metaList.push(author);
          if (year) metaList.push(year);
          if (film.est_serie) {
            const sCount = film.nombre_saisons || film.nb_saisons || (film.saisons ? film.saisons.length : 0);
            if (sCount > 0) metaList.push(`${sCount} ${sCount > 1 ? t('seasons_plural') : t('season_singular')}`);
          }
          return metaList.join(' · ');
        })()}</div>
      </div>
  `;

  // En attendant l'image : la couleur dominante de l'affiche, puis un fondu
  const img = card.querySelector('img.card-poster');
  if (img) img.dataset.palette = paletteAttr(film._poster || affiches[clickedPosterIndex]);
  if (img && !img.complete) {
    const dominant = (film._poster || affiches[clickedPosterIndex])?.palette?.[0]?.hex;
    if (dominant) card.style.backgroundColor = dominant;
    card.classList.add('is-loading');
    // en cas d'échec, poster-guard.js réessaie puis charge un visuel de remplacement
    img.addEventListener('load', () => card.classList.remove('is-loading'), { once: true });
  }

  const affiches2 = film.affiches || [];
  const clickedPosterIndex2 = Math.max(0, affiches2.findIndex(a => (a.affiche_w500 || a.affiche_original) === src));
  card.classList.add('selectable');
  if (selection.keys.has(posterKey)) card.classList.add('is-selected');
  // souris : glisser sur une affiche trace le rectangle au lieu de déplacer l'image
  // (au doigt, rien ne change : l'appui long garde « Enregistrer l'image »)
  if (img && SOURIS.matches) img.draggable = false;
  card.querySelector('.card-select').addEventListener('click', e => {
    e.stopPropagation();
    basculerSelection(card, e.shiftKey);
  });
  card.addEventListener('click', e => {
    // juste après un rectangle de sélection : ce clic n'ouvre rien
    if (selection.ignorerClic) { e.preventDefault(); return; }
    // en mode sélection (ou Ctrl / Cmd + clic), un clic coche au lieu d'ouvrir la fiche
    if (selection.keys.size || e.ctrlKey || e.metaKey || e.shiftKey) {
      e.preventDefault();
      basculerSelection(card, e.shiftKey);
      return;
    }
    openModal(film, clickedPosterIndex2);
  });
  if (film._light) {
    // la fiche est demandée dès le survol ou l'appui, pour s'ouvrir sans attente
    let hover = null;
    const prefetch = () => loadFilmDetails(film).catch(() => {});
    card.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hover = setTimeout(prefetch, 120); });
    card.addEventListener('pointerleave', () => clearTimeout(hover));
    card.addEventListener('pointerdown', prefetch);
  }
  card.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openModal(film, clickedPosterIndex2); }
  });
  card.querySelector('.card-fav-btn').addEventListener('click', e => {
    e.stopPropagation();
    toggleFavorite(posterKey, e.currentTarget);
  });
  
  const colBtn = card.querySelector('.card-col-btn');
  if (colBtn) {
    colBtn.addEventListener('click', e => {
      e.stopPropagation();
      openCollectionChooser(film, clickedPosterIndex2, colBtn);
    });
  }
  
  return card;
}

/* ============================================================
   INFINITE SCROLL & SCROLL TO TOP
============================================================ */
let _obs = null;
function setupScrollObserver() {
  if (_obs) _obs.disconnect();
  _obs = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting && !state.isLoadingMore) loadNextPage();
  }, { rootMargin: '400px' });
  _obs.observe(dom.scrollSentinel);
}

function loadNextPage() {
  const end = state.currentPage * CONFIG.PAGE_SIZE;
  if (state.isLoadingMore) return;
  if (state.remote && state.sorted.length && !state.remoteDone && state.sorted.length < end + CONFIG.PAGE_SIZE) {
    const seq = _searchSeq;
    state.isLoadingMore = true;
    supabaseRpc('recherche', remoteParams(CONFIG.PAGE_SIZE, state.remoteOffset), { signal: _searchAbort?.signal })
      .then(data => {
        if (seq !== _searchSeq) return;
        addRemotePage(data);
        state.isLoadingMore = false;
        if (state.sorted.length > end) { state.currentPage++; renderGrid(false); }
      })
      .catch(err => {
        if (seq !== _searchSeq) return;
        state.isLoadingMore = false;
        if (err.name !== 'AbortError') console.warn('[CineChroma] Suite des résultats indisponible', err);
      });
    return;
  }
  if (end >= state.sorted.length) return;
  state.isLoadingMore = true;
  state.currentPage++;
  requestAnimationFrame(() => {
    renderGrid(false);
    state.isLoadingMore = false;
  });
}

function setupScrollTopBtn() {
  window.addEventListener('scroll', () => {
    const show = window.scrollY > CONFIG.SCROLL_TOP_OFFSET;
    dom.scrollTopBtn.classList.toggle('visible', show);
    dom.scrollTopBtn.hidden = !show;
  }, { passive: true });
  dom.scrollTopBtn.addEventListener('click', () => window.scrollTo({ top:0, behavior:'smooth' }));
}

/* ============================================================
   SÉLECTION MULTIPLE (ordinateur) : cocher plusieurs affiches,
   puis les mettre en favoris ou dans une collection d'un coup
============================================================ */
const selection = { keys: new Set(), derniere: null, barre: null, ignorerClic: false };
const SOURIS = window.matchMedia('(pointer: fine)');

const avecN = (cle, n) => t(cle).replace('{n}', n);

// Position d'une carte dans l'ordre des résultats (la grille en colonnes mélange l'ordre du DOM)
function rangCarte(card) {
  const id = card.dataset.id;
  return state.sorted.findIndex(f => getFilmId(f) === id);
}

function marquerCarte(card) {
  const on = selection.keys.has(card.dataset.posterKey);
  card.classList.toggle('is-selected', on);
  const b = card.querySelector('.card-select');
  if (b) { b.classList.toggle('selected', on); b.setAttribute('aria-pressed', on); }
}

function basculerSelection(card, plage = false) {
  const key = card.dataset.posterKey;
  if (!key) return;
  if (plage && selection.derniere && selection.derniere !== card && selection.derniere.isConnected) {
    // Maj + clic : tout ce qui se trouve entre la dernière carte cochée et celle-ci
    const a = rangCarte(selection.derniere), b = rangCarte(card);
    const [lo, hi] = a < b ? [a, b] : [b, a];
    $$('.film-card.selectable[data-poster-key]').forEach(c => {
      const r = rangCarte(c);
      if (r >= lo && r <= hi) { selection.keys.add(c.dataset.posterKey); marquerCarte(c); }
    });
  } else if (selection.keys.has(key)) {
    selection.keys.delete(key);
  } else {
    selection.keys.add(key);
  }
  selection.derniere = card;
  marquerCarte(card);
  majBarreSelection();
}

function viderSelection() {
  selection.keys.clear();
  selection.derniere = null;
  $$('.film-card.is-selected').forEach(marquerCarte);
  majBarreSelection();
}

function construireBarreSelection() {
  const barre = document.createElement('div');
  barre.className = 'selection-bar';
  barre.setAttribute('role', 'toolbar');
  barre.hidden = true;
  barre.innerHTML = `
    <button class="selection-bar-close" data-act="clear" type="button">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14"><path d="M18 6 6 18M6 6l12 12"/></svg>
    </button>
    <div class="selection-bar-text">
      <span class="selection-bar-count"></span>
      <span class="selection-bar-hint"></span>
    </div>
    <button class="selection-bar-btn" data-act="all" type="button"></button>
    <span class="selection-bar-sep" aria-hidden="true"></span>
    <button class="selection-bar-btn" data-act="like" type="button">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
      <span></span>
    </button>
    <button class="selection-bar-btn primary" data-act="collect" type="button">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
      <span></span>
    </button>`;
  barre.addEventListener('click', e => {
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (act === 'clear') viderSelection();
    else if (act === 'all') toutSelectionner();
    else if (act === 'like') aimerSelection();
    else if (act === 'collect') openCollectionChooserLot();
  });
  document.body.appendChild(barre);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && selection.keys.size && dom.colChooserModal.hasAttribute('hidden') && !state.modalFilm) viderSelection();
  });
  selection.barre = barre;
  return barre;
}

function majBarreSelection() {
  const n = selection.keys.size;
  const barre = selection.barre || (n ? construireBarreSelection() : null);
  document.body.classList.toggle('selection-active', n > 0);
  if (!barre) return;
  if (!n) { barre.classList.remove('visible'); setTimeout(() => { if (!selection.keys.size) barre.hidden = true; }, 220); return; }
  barre.hidden = false;
  requestAnimationFrame(() => barre.classList.add('visible'));
  const tousAimes = [...selection.keys].every(k => state.favorites.has(k));
  barre.querySelector('.selection-bar-count').textContent = n === 1 ? t('sel_count_one') : avecN('sel_count', n);
  barre.querySelector('.selection-bar-hint').textContent = t('sel_hint');
  barre.querySelector('[data-act="clear"]').setAttribute('aria-label', t('sel_clear'));
  barre.querySelector('[data-act="clear"]').title = t('sel_clear');
  barre.querySelector('[data-act="all"]').textContent = t('sel_all');
  const like = barre.querySelector('[data-act="like"]');
  like.querySelector('span').textContent = tousAimes ? t('sel_unlike') : t('sel_like');
  like.classList.toggle('active', tousAimes);
  like.title = like.querySelector('span').textContent;
  like.setAttribute('aria-label', like.title);
  const collect = barre.querySelector('[data-act="collect"]');
  collect.querySelector('span').textContent = t('sel_collect');
  collect.title = t('sel_collect');
  collect.setAttribute('aria-label', t('sel_collect'));
  collect.hidden = !state.user; // les collections demandent un compte, comme sur les cartes
}

/* Rectangle de sélection (souris) : on appuie dans la galerie, on glisse,
   tout ce que le cadre touche est coché, en plus de ce qui l'était déjà. */
function initRectangleSelection() {
  const zone = document.getElementById('app-main');
  if (!zone) return;
  const SEUIL = 6;              // px de déplacement avant de tracer (en dessous : simple clic)
  const BORD = 70;              // px près du bord de la fenêtre : la page défile toute seule
  let depart = null, cadre = null, base = null, cartes = [], dernierePos = null, defil = 0;

  const surControle = el => el.closest('button, a, input, select, textarea, label, [contenteditable], .selection-bar, .cosmos-modal, .film-modal');

  zone.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.button !== 0 || surControle(e.target)) return;
    if (!document.querySelector('#film-grid .film-card')) return;
    depart = { x: e.pageX, y: e.pageY };
    dernierePos = { x: e.clientX, y: e.clientY };
  });

  const majCadre = () => {
    const x2 = dernierePos.x + window.scrollX, y2 = dernierePos.y + window.scrollY;
    const g = Math.min(depart.x, x2), h = Math.min(depart.y, y2);
    const l = Math.abs(x2 - depart.x), ht = Math.abs(y2 - depart.y);
    Object.assign(cadre.style, { left: g + 'px', top: h + 'px', width: l + 'px', height: ht + 'px' });
    let change = false;
    cartes.forEach(c => {
      const r = c.getBoundingClientRect();
      const cx = r.left + window.scrollX, cy = r.top + window.scrollY;
      const dedans = cx < g + l && cx + r.width > g && cy < h + ht && cy + r.height > h;
      const key = c.dataset.posterKey;
      const doit = dedans || base.has(key);
      if (doit !== selection.keys.has(key)) {
        doit ? selection.keys.add(key) : selection.keys.delete(key);
        marquerCarte(c);
        change = true;
      }
    });
    if (change) majBarreSelection();
  };

  const defiler = () => {
    if (!cadre) return;
    const y = dernierePos.y;
    const v = y < BORD ? -Math.ceil((BORD - y) / 6) : (y > innerHeight - BORD ? Math.ceil((y - innerHeight + BORD) / 6) : 0);
    if (v) { window.scrollBy(0, v); majCadre(); }
    defil = requestAnimationFrame(defiler);
  };

  document.addEventListener('pointermove', e => {
    if (!depart) return;
    dernierePos = { x: e.clientX, y: e.clientY };
    if (!cadre) {
      if (Math.hypot(e.pageX - depart.x, e.pageY - depart.y) < SEUIL) return;
      cadre = document.createElement('div');
      cadre.className = 'selection-marquee';
      document.body.appendChild(cadre);
      document.body.classList.add('selection-dragging');
      base = new Set(selection.keys);
      cartes = $$('#film-grid .film-card.selectable[data-poster-key]');
      window.getSelection()?.removeAllRanges();
      defil = requestAnimationFrame(defiler);
    }
    e.preventDefault();
    majCadre();
  });

  const fin = () => {
    if (cadre) {
      cancelAnimationFrame(defil);
      cadre.remove();
      cadre = null;
      document.body.classList.remove('selection-dragging');
      // le relâchement sur une carte déclenche un clic : on l'ignore
      selection.ignorerClic = true;
      setTimeout(() => { selection.ignorerClic = false; }, 0);
    }
    depart = null;
  };
  document.addEventListener('pointerup', fin);
  document.addEventListener('pointercancel', fin);
  window.addEventListener('blur', fin);
}

function toutSelectionner() {
  $$('.film-card.selectable[data-poster-key]').forEach(c => { selection.keys.add(c.dataset.posterKey); marquerCarte(c); });
  majBarreSelection();
}

// Met toutes les affiches cochées en favoris (ou les retire si elles y sont toutes déjà).
function aimerSelection() {
  const keys = [...selection.keys];
  if (!keys.length) return;
  const retirer = keys.every(k => state.favorites.has(k));
  const changees = keys.filter(k => retirer || !state.favorites.has(k));
  changees.forEach(k => retirer ? state.favorites.delete(k) : state.favorites.add(k));

  if (!state.user && !state.hasSeenGuestLikePrompt) {
    state.hasSeenGuestLikePrompt = true;
    localStorage.setItem('cinechroma_guest_prompt_seen', 'true');
    showToast(t('guest_like_prompt'));
  } else {
    showToast(avecN(retirer ? 'sel_unliked' : 'sel_liked', changees.length));
  }
  localStorage.setItem('cinechroma_favorites', JSON.stringify([...state.favorites]));
  if (state.user) {
    const valides = changees.filter(k => CCAuth.CLE_AFFICHE.test(k));
    (retirer ? CCAuth.retirerFavoris(valides) : CCAuth.ajouterFavoris(valides)).catch(erreurSynchro);
  }
  $$('.film-card[data-poster-key]').forEach(majBoutonsCarte);
  buildDrawerGenreChips();
  viderSelection();
  if (state.activeGenres.has('__favorites__')) applyFiltersAndRender();
}

function openCollectionChooserLot() {
  if (!selection.keys.size) return;
  state.chooserKeys = [...selection.keys];
  state.chooserFilm = null;
  const desc = dom.colChooserModal.querySelector('.col-chooser-desc');
  if (desc) desc.textContent = avecN('sel_col_desc', state.chooserKeys.length);
  renderCollectionChooserList();
  dom.colChooserModal.removeAttribute('hidden');
  document.body.style.overflow = 'hidden';
}

/* ============================================================
   FAVORITES & GUEST PROMPT
============================================================ */
function toggleFavorite(posterKey, btnEl) {
  if (!state.user && !state.hasSeenGuestLikePrompt) {
    state.hasSeenGuestLikePrompt = true;
    localStorage.setItem('cinechroma_guest_prompt_seen', 'true');
    showToast(t('guest_like_prompt'));
  }

  const isRemoving = state.favorites.has(posterKey);
  if (isRemoving) {
    state.favorites.delete(posterKey);
    showToast(t('fav_removed'));
  } else {
    state.favorites.add(posterKey);
    if (state.user || state.hasSeenGuestLikePrompt) {
      showToast(t('fav_added'));
    }
  }

  const { filmId } = parsePosterKey(posterKey);
  $$(`.film-card[data-id="${filmId}"]`).forEach(majBoutonsCarte);

  // Update details modal button: reflect the CURRENT poster's specific key
  if (state.modalFilm && getFilmId(state.modalFilm) === filmId) {
    const currentKey = getPosterKey(filmId, state.modalPosterIndex);
    const currentFav = state.favorites.has(currentKey);
    if (dom.modalLikeBtn) {
      dom.modalLikeBtn.classList.toggle('active-like', currentFav);
      dom.modalLikeBtn.querySelector('svg').setAttribute('fill', currentFav ? 'currentColor' : 'none');
    }
  }

  localStorage.setItem('cinechroma_favorites', JSON.stringify([...state.favorites]));
  if (state.user && CCAuth.CLE_AFFICHE.test(posterKey)) {
    (isRemoving ? CCAuth.retirerFavori(posterKey) : CCAuth.ajouterFavori(posterKey)).catch(erreurSynchro);
  }
  buildDrawerGenreChips();
  if (state.activeGenres.has('__favorites__')) applyFiltersAndRender();
}

/* ============================================================
   COMPTE EN LIGNE (auth.js) : copies locales ↔ état de la page
============================================================ */
// Relit l'utilisateur, les favoris et les collections tenus à jour par auth.js.
function rechargerDonneesCompte() {
  state.user = safeGetJSON('cinechroma_user', null);
  state.favorites = new Set(safeGetJSON('cinechroma_favorites', []).map(String));
  state.collections = safeGetJSON('cinechroma_collections', []);
  migrateLegacyCollections();
  renderHeaderUserAvatar();
  $$('.film-card[data-id]').forEach(majBoutonsCarte);
  buildDrawerGenreChips();
  if (state.activeGenres.has('__favorites__')) applyFiltersAndRender();
}

// Un envoi a échoué : on le dit, puis on reprend l'état réel de la base.
function erreurSynchro(err) {
  console.warn('[CineChroma] Synchronisation du compte', err);
  showToast(CCAuth.message(err));
  CCAuth.chargerDonnees().then(rechargerDonneesCompte).catch(() => {});
}

/* ============================================================
   USER AUTHENTICATION & PROFILE
============================================================ */
function renderHeaderUserAvatar() {
  if (state.user) {
    dom.headerAvatarImg.src = state.user.avatar || PRESET_AVATARS[0];
    dom.headerAvatarImg.hidden = false;
    dom.headerAvatarPlaceholder.hidden = true;
    
    // Set Profile link text to Mon Profil and show Logout
    if (dom.navLinkProfile) {
      const span = dom.navLinkProfile.querySelector('span');
      if (span) span.textContent = t('nav_profile');
    }
    if (dom.navLinkLogout) {
      dom.navLinkLogout.hidden = false;
    }
  } else {
    dom.headerAvatarImg.hidden = true;
    dom.headerAvatarPlaceholder.hidden = false;
    
    // Set Profile link text to Se connecter and hide Logout
    if (dom.navLinkProfile) {
      const span = dom.navLinkProfile.querySelector('span');
      if (span) span.textContent = t('login');
    }
    if (dom.navLinkLogout) {
      dom.navLinkLogout.hidden = true;
    }
  }
}

function openAuthModal(tab = 'login') {
  dom.authModal.removeAttribute('hidden');
  document.body.style.overflow = 'hidden';
  switchAuthTab(tab);
  renderPresetAvatars();
}

function closeAuthModal() {
  dom.authModal.setAttribute('hidden', '');
  document.body.style.overflow = '';
}

function switchAuthTab(tab) {
  const isLogin = (tab === 'login');
  if (dom.authTabLogin) dom.authTabLogin.classList.toggle('active', isLogin);
  if (dom.authTabRegister) dom.authTabRegister.classList.toggle('active', !isLogin);
  if (dom.authFormLogin) dom.authFormLogin.hidden = !isLogin;
  if (dom.authFormRegister) dom.authFormRegister.hidden = isLogin;
}

function renderPresetAvatars() {
  if (!dom.avatarSelectGrid || dom.avatarSelectGrid.children.length > 0) return;
  dom.avatarSelectGrid.innerHTML = PRESET_AVATARS.map((url, idx) => `
    <img src="${url}" class="avatar-select-item${idx === 0 ? ' selected' : ''}" data-url="${url}" alt="Avatar ${idx+1}" />
  `).join('');

  $$('.avatar-select-item').forEach(img => {
    img.addEventListener('click', () => {
      $$('.avatar-select-item').forEach(el => el.classList.remove('selected'));
      img.classList.add('selected');
      state.selectedRegisterAvatar = img.getAttribute('data-url');
    });
  });
}

async function handleLogin(e) {
  e.preventDefault();
  const identifier = dom.loginEmail.value.trim();
  const password = dom.loginPassword.value;
  if (!identifier || !password) return;

  const btn = dom.authFormLogin.querySelector('.auth-submit-btn');
  const erreur = $('#auth-error');
  if (erreur) erreur.hidden = true;
  btn.disabled = true;
  try {
    const user = await CCAuth.connecter(identifier, password);
    rechargerDonneesCompte();
    dom.authFormLogin.reset();
    closeAuthModal();
    showToast(`${t('login_success')}, ${user.username} !`);
  } catch (err) {
    if (erreur) { erreur.textContent = CCAuth.message(err); erreur.hidden = false; }
    else showToast(CCAuth.message(err));
  } finally {
    btn.disabled = false;
  }
}

async function logoutUser() {
  await CCAuth.deconnecter();
  rechargerDonneesCompte();
  closeProfileModal();
  showToast(t('logout'));
}

/* ============================================================
   PROFILE VIEW & TABS
============================================================ */
function openProfileModal(tab = 'likes') {
  if (!state.user) {
    openAuthModal('login');
    return;
  }

  dom.profileModal.removeAttribute('hidden');
  document.body.style.overflow = 'hidden';
  
  dom.profileAvatarImg.src = state.user.avatar || PRESET_AVATARS[0];
  dom.profileUsername.textContent = state.user.username;
  dom.profileEmail.textContent = state.user.email;
  dom.profileLikesCount.textContent = `${state.favorites.size} favoris`;
  dom.profileCollectionsCount.textContent = `${state.collections.length} collections`;

  switchProfileTab(tab);
}

function closeProfileModal() {
  dom.profileModal.setAttribute('hidden', '');
  document.body.style.overflow = '';
}

function switchProfileTab(tab) {
  const isLikes = (tab === 'likes');
  dom.profileTabLikes.classList.toggle('active', isLikes);
  dom.profileTabCollections.classList.toggle('active', !isLikes);
  dom.profileLikesView.hidden = !isLikes;
  dom.profileCollectionsView.hidden = isLikes;

  if (isLikes) renderProfileLikes();
  else renderProfileCollections();
}

function renderProfileLikes() {
  const favKeys = [...state.favorites]; // array of posterKeys e.g. "filmId:2"
  if (!favKeys.length) {
    dom.profileLikesGrid.innerHTML = `<div style="grid-column: 1/-1; padding: 24px; text-align: center; color: var(--text-3); font-size: 0.82rem;">Aucun favori pour le moment. Cliquez sur le cœur d'une affiche pour l'ajouter !</div>`;
    return;
  }

  // Resolve each posterKey to {film, posterIndex}
  const resolved = [];
  favKeys.forEach(key => {
    const { filmId, posterIndex } = parsePosterKey(key);
    const film = state.allFilms.find(f => getFilmId(f) === filmId);
    if (film) resolved.push({ film, posterIndex, key });
  });

  dom.profileLikesGrid.innerHTML = resolved.map(({ film, posterIndex, key }) => {
    const affiches = film.affiches || [];
    const poster = affiches[posterIndex] || affiches[0] || {};
    const posterUrl = poster.affiche_w500 || poster.affiche_original || getMatchingPosterUrl(film);
    return `
      <div class="profile-like-card" data-poster-key="${esc(key)}">
        <img src="${esc(posterUrl)}" alt="${esc(film.titre)}" class="profile-like-img" loading="lazy" />
      </div>
    `;
  }).join('');

  $$('#profile-likes-grid .profile-like-card').forEach(card => {
    card.addEventListener('click', () => {
      const key = card.getAttribute('data-poster-key');
      const { filmId, posterIndex } = parsePosterKey(key);
      const film = state.allFilms.find(f => getFilmId(f) === filmId);
      if (film) {
        closeProfileModal();
        openModal(film, posterIndex);
      }
    });
  });
}

function renderProfileCollections() {
  if (!state.collections.length) {
    dom.collectionsListGrid.innerHTML = `<div style="grid-column: 1/-1; padding: 24px; text-align: center; color: var(--text-3); font-size: 0.82rem;">Aucune collection créée. Cliquez sur "+ Créer une collection" pour organiser vos affiches !</div>`;
    return;
  }

  dom.collectionsListGrid.innerHTML = state.collections.map(col => `
    <div class="collection-card" data-id="${col.id}">
      <button class="collection-delete-btn" data-id="${col.id}" title="Supprimer la collection">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14"><path d="M18 6 6 18M6 6l12 12"/></svg>
      </button>
      <div class="collection-card-name">${esc(col.title)}</div>
      <div class="collection-card-desc">${esc(col.desc || 'Sans description')}</div>
      <div class="collection-card-count">${col.posterKeys ? col.posterKeys.length : 0} affiches</div>
    </div>
  `).join('');

  $$('.collection-delete-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const colId = btn.getAttribute('data-id');
      state.collections = state.collections.filter(c => c.id !== colId);
      localStorage.setItem('cinechroma_collections', JSON.stringify(state.collections));
      if (state.user) CCAuth.supprimerCollection(colId).catch(erreurSynchro);
      renderProfileCollections();
      dom.profileCollectionsCount.textContent = `${state.collections.length} collections`;
      showToast(t('collection_deleted'));
    });
  });
}

/* ============================================================
   COLLECTIONS MODAL
============================================================ */
function openCreateCollectionModal() {
  dom.createCollectionModal.removeAttribute('hidden');
}

function closeCreateCollectionModal() {
  dom.createCollectionModal.setAttribute('hidden', '');
  dom.colTitle.value = '';
  dom.colDesc.value = '';
}

async function handleCreateCollection(e) {
  e.preventDefault();
  const title = dom.colTitle.value.trim();
  const desc = dom.colDesc.value.trim();
  if (!title) return;

  let newCol = { id: 'col_' + Date.now(), title, desc, posterKeys: [] };
  if (state.user) {
    try { newCol = await CCAuth.creerCollection(title, desc); }
    catch (err) { showToast(CCAuth.message(err)); return; }
  }

  state.collections.push(newCol);
  localStorage.setItem('cinechroma_collections', JSON.stringify(state.collections));
  closeCreateCollectionModal();
  renderProfileCollections();
  dom.profileCollectionsCount.textContent = `${state.collections.length} collections`;
  showToast(t('collection_created'));
  
  if (state.chooserFilm || state.chooserKeys) {
    renderCollectionChooserList();
  }
}

/* ============================================================
   COLLECTION CHOOSER POPUP & HELPERS
============================================================ */
function openCollectionChooser(film, posterIndex, triggerEl) {
  state.chooserKeys = null;
  state.chooserFilm = film;
  state.chooserPosterIndex = (posterIndex !== undefined) ? posterIndex : state.modalPosterIndex;
  renderCollectionChooserList();
  dom.colChooserModal.removeAttribute('hidden');
  document.body.style.overflow = 'hidden';
}

function closeCollectionChooser() {
  dom.colChooserModal.setAttribute('hidden', '');
  document.body.style.overflow = '';
  state.chooserFilm = null;
  if (state.chooserKeys) {
    // fenêtre ouverte depuis la sélection multiple : la sélection a servi, on la vide
    const servi = state.chooserLotModifie;
    state.chooserKeys = null;
    state.chooserLotModifie = false;
    const desc = dom.colChooserModal.querySelector('.col-chooser-desc');
    if (desc) desc.textContent = t('add_to_collections_desc');
    if (servi) viderSelection();
  }
}

function renderCollectionChooserList() {
  dom.colChooserList.innerHTML = '';
  if (state.chooserKeys) return renderCollectionChooserLot();
  if (!state.chooserFilm) return;
  const filmId = getFilmId(state.chooserFilm);
  const posterKey = getPosterKey(filmId, state.chooserPosterIndex || 0);
  
  if (state.collections.length === 0) {
    dom.colChooserList.innerHTML = `<div style="text-align:center; padding:16px; font-size:0.78rem; color:var(--text-3);">Aucune collection. Créez-en une ci-dessous !</div>`;
    return;
  }
  
  state.collections.forEach(col => {
    if (!col.posterKeys) col.posterKeys = [];
    const isChecked = col.posterKeys.includes(posterKey);
    const item = document.createElement('div');
    item.className = 'col-chooser-item';
    item.innerHTML = `
      <div class="col-chooser-item-left">
        <div class="col-chooser-checkbox${isChecked ? ' checked' : ''}">
          ${isChecked ? `
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" width="10" height="10">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
          ` : ''}
        </div>
        <span class="col-chooser-name">${esc(col.title)}</span>
      </div>
      <span class="col-chooser-count">${col.posterKeys.length}</span>
    `;
    
    item.addEventListener('click', () => {
      const idx = col.posterKeys.indexOf(posterKey);
      if (idx > -1) {
        col.posterKeys.splice(idx, 1);
        showToast(state.lang === 'en' ? `Removed from "${col.title}"` : `Retiré de la collection "${col.title}"`);
      } else {
        col.posterKeys.push(posterKey);
        showToast(state.lang === 'en' ? `Added to "${col.title}"` : `Ajouté à la collection "${col.title}"`);
      }
      localStorage.setItem('cinechroma_collections', JSON.stringify(state.collections));
      if (state.user && CCAuth.CLE_AFFICHE.test(posterKey)) {
        (idx > -1 ? CCAuth.retirerDeCollection(col.id, posterKey) : CCAuth.ajouterACollection(col.id, posterKey))
          .catch(erreurSynchro);
      }
      
      renderCollectionChooserList();
      if (dom.profileCollectionsCount) {
        dom.profileCollectionsCount.textContent = `${state.collections.length} collections`;
      }
      syncCardCollectionStates(filmId);
      updateDetailsModalCollectionBtn(filmId);
    });
    
    dom.colChooserList.appendChild(item);
  });
}

// Même liste, pour plusieurs affiches : cochée si elles y sont toutes ; un clic ajoute
// celles qui manquent, ou retire tout le lot s'il y est déjà en entier.
function renderCollectionChooserLot() {
  const keys = state.chooserKeys;
  if (state.collections.length === 0) {
    dom.colChooserList.innerHTML = `<div style="text-align:center; padding:16px; font-size:0.78rem; color:var(--text-3);">Aucune collection. Créez-en une ci-dessous !</div>`;
    return;
  }
  state.collections.forEach(col => {
    if (!col.posterKeys) col.posterKeys = [];
    const dedans = keys.filter(k => col.posterKeys.includes(k)).length;
    const toutes = dedans === keys.length;
    const item = document.createElement('div');
    item.className = 'col-chooser-item';
    item.innerHTML = `
      <div class="col-chooser-item-left">
        <div class="col-chooser-checkbox${toutes ? ' checked' : (dedans ? ' partial' : '')}">
          ${toutes ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" width="10" height="10"><polyline points="20 6 9 17 4 12"/></svg>`
                   : (dedans ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" width="10" height="10"><path d="M6 12h12"/></svg>` : '')}
        </div>
        <span class="col-chooser-name">${esc(col.title)}</span>
      </div>
      <span class="col-chooser-count">${col.posterKeys.length}</span>
    `;
    item.addEventListener('click', () => {
      const changees = toutes ? keys.slice() : keys.filter(k => !col.posterKeys.includes(k));
      if (toutes) col.posterKeys = col.posterKeys.filter(k => !keys.includes(k));
      else col.posterKeys.push(...changees);
      const n = changees.length;
      showToast(state.lang === 'en'
        ? `${n} poster(s) ${toutes ? 'removed from' : 'added to'} "${col.title}"`
        : `${n} affiche(s) ${toutes ? 'retirée(s) de' : 'ajoutée(s) à'} la collection "${col.title}"`);
      localStorage.setItem('cinechroma_collections', JSON.stringify(state.collections));
      if (state.user) {
        const valides = changees.filter(k => CCAuth.CLE_AFFICHE.test(k));
        (toutes ? CCAuth.retirerDeCollectionLot(col.id, valides) : CCAuth.ajouterACollectionLot(col.id, valides))
          .catch(erreurSynchro);
      }
      state.chooserLotModifie = true;
      renderCollectionChooserList();
      new Set(keys.map(k => parsePosterKey(k).filmId)).forEach(syncCardCollectionStates);
    });
    dom.colChooserList.appendChild(item);
  });
}

function syncCardCollectionStates(filmId) {
  $$(`.film-card[data-id="${filmId}"]`).forEach(majBoutonsCarte);
}

function updateDetailsModalCollectionBtn(filmId) {
  if (state.modalFilm && getFilmId(state.modalFilm) === filmId) {
    if (dom.modalColBtn) {
      const isCol = afficheEnCollection(getPosterKey(filmId, state.modalPosterIndex));
      dom.modalColBtn.classList.toggle('active-col', isCol);
      dom.modalColBtn.querySelector('svg').setAttribute('fill', isCol ? 'currentColor' : 'none');
    }
  }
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
    // Check if staying on same page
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

function updateSplash(percent, text) {
  const progress = document.getElementById('splash-progress');
  const status = document.getElementById('splash-status');
  if (progress) progress.style.width = `${percent}%`;
  if (status && text) status.textContent = text;
}

function hideSplashScreen() {
  const splash = document.getElementById('splash-screen');
  if (splash) {
    splash.classList.add('splash-hidden');
  }
}



/* ============================================================
   LANDING HERO SECTION
============================================================ */
function initLandingHero() {
  const isHiddenByPref = localStorage.getItem('cinechroma_hide_hero') === 'true';
  // Lien partagé (recherche pré-remplie dans l'URL) : afficher directement les résultats,
  // sans enregistrer de préférence (le hero reviendra lors d'une visite sans paramètres).
  const hasUrlSearch = state.activeColors.length > 0 || !!state.searchQuery
    || state.activeGenres.size > 0 || state.activeLanguages.size > 0;
  if (isHiddenByPref || state.user || hasUrlSearch) {
    dom.landingHero.setAttribute('hidden', '');
  } else {
    dom.landingHero.removeAttribute('hidden');
    setupHeroTitleLetters();
    setupHeroMouseSpotlight();
    setupHeroColorRibbon();
    startHeroGlowCycle();
  }
}

let _selectedHeroColor = null;

function setupHeroColorRibbon() {
  const dots = $$('.hero-color-dot');
  dots.forEach(dot => {
    dot.addEventListener('mouseenter', () => {
      const colorHex = dot.getAttribute('data-color');
      const colorName = dot.getAttribute('data-name') || '';
      applyHeroColorSelection(colorHex, colorName);
    });

    dot.addEventListener('click', () => {
      const colorHex = dot.getAttribute('data-color');
      const colorName = dot.getAttribute('data-name') || '';
      applyHeroColorSelection(colorHex, colorName);
      triggerHeroColorSearch(colorHex);
    });
  });
}

function applyHeroColorSelection(colorHex, colorName) {
  _selectedHeroColor = colorHex;
  $$('.hero-color-dot').forEach(d => {
    if (d.getAttribute('data-color') === colorHex) d.classList.add('active');
    else d.classList.remove('active');
  });

  if (dom.heroCtaExplore) {
    dom.heroCtaExplore.style.background = colorHex;
    dom.heroCtaExplore.style.borderColor = colorHex;
    dom.heroCtaExplore.style.color = '#ffffff';
    dom.heroCtaExplore.style.boxShadow = `0 6px 20px ${hexToRgba(colorHex, 0.45)}`;
    dom.heroCtaExplore.textContent = colorName ? `Explorer les affiches ${colorName} ↓` : `Explorer la galerie ↓`;
  }
}

function triggerHeroColorSearch(colorHex) {
  if (colorHex && !state.activeColors.includes(colorHex)) {
    if (state.activeColors.length >= CONFIG.MAX_COLORS) {
      state.activeColors.shift();
    }
    state.activeColors.push(colorHex);
    // Comme « Valider » dans le sélecteur : tri par pertinence couleur
    if (state.sort !== 'relevance') state.sort = 'relevance';
    applyFiltersAndRender();
    updateURL();
    showToast(t('color_added'));
  }
  dom.filmGrid.scrollIntoView({ behavior: 'smooth' });
}

function setupHeroTitleLetters() {
  const titleEl = $('#hero-title');
  if (!titleEl || titleEl.getAttribute('data-letters-init') === 'true') return;
  titleEl.setAttribute('data-letters-init', 'true');

  const text = titleEl.textContent.trim();
  const colors = ['#FF3B30', '#FF9500', '#FFCC00', '#34C759', '#007AFF', '#5856D6', '#AF52DE', '#FF2D55', '#00D2FF', '#FF0055'];

  // Preserve word boundaries so words like 'couleur' never break across lines!
  const words = text.split(/\s+/);
  titleEl.innerHTML = words.map(word => {
    const lettersHtml = word.split('').map(char => `<span class="hero-letter">${esc(char)}</span>`).join('');
    return `<span class="hero-word">${lettersHtml}</span>`;
  }).join(' ');

  $$('#hero-title .hero-letter').forEach(letter => {
    letter.addEventListener('mouseenter', () => {
      const randColor = colors[Math.floor(Math.random() * colors.length)];
      letter.classList.add('letter-hovered');
      letter.style.color = randColor;
      letter.style.textShadow = `0 0 14px ${hexToRgba(randColor, 0.45)}`;

      // Revert letter color & transform after 1.5 seconds as requested
      setTimeout(() => {
        letter.classList.remove('letter-hovered');
        letter.style.color = '';
        letter.style.textShadow = '';
      }, 1500);
    });
  });
}

// Smooth slow color cycling for background ambient glow to prevent epileptic flickering
let _heroGlowInterval = null;
function startHeroGlowCycle() {
  const colors = ['#E50914', '#00D2FF', '#FFB800', '#10B981', '#8B5CF6'];
  let idx = 0;
  if (_heroGlowInterval) clearInterval(_heroGlowInterval);
  
  if (dom.heroAmbientGlow) {
    dom.heroAmbientGlow.style.setProperty('--ambient-glow-color', hexToRgba(colors[0], 0.15));
  }
  
  _heroGlowInterval = setInterval(() => {
    idx = (idx + 1) % colors.length;
    if (dom.heroAmbientGlow && !dom.landingHero.hasAttribute('hidden')) {
      dom.heroAmbientGlow.style.setProperty('--ambient-glow-color', hexToRgba(colors[idx], 0.15));
    }
  }, 5000);
}

// Ultra-fluid GPU-accelerated mouse spotlight follower over hero background
function setupHeroMouseSpotlight() {
  if (!dom.landingHero || $('#hero-mouse-spotlight')) return;
  const spotlight = document.createElement('div');
  spotlight.id = 'hero-mouse-spotlight';
  spotlight.className = 'hero-mouse-spotlight';
  dom.landingHero.appendChild(spotlight);

  let mouseX = 0;
  let mouseY = 0;
  let currentX = 0;
  let currentY = 0;
  let isHovered = false;
  let rafId = null;

  function updatePosition() {
    // Ultra-fluid lerp interpolation for silky smoothness
    currentX += (mouseX - currentX) * 0.35;
    currentY += (mouseY - currentY) * 0.35;

    spotlight.style.transform = `translate3d(${currentX.toFixed(1)}px, ${currentY.toFixed(1)}px, 0)`;

    if (isHovered || Math.abs(mouseX - currentX) > 0.2 || Math.abs(mouseY - currentY) > 0.2) {
      rafId = requestAnimationFrame(updatePosition);
    } else {
      rafId = null;
    }
  }

  dom.landingHero.addEventListener('mouseenter', (e) => {
    isHovered = true;
    const rect = dom.landingHero.getBoundingClientRect();
    mouseX = e.clientX - rect.left;
    mouseY = e.clientY - rect.top;
    currentX = mouseX;
    currentY = mouseY;
    spotlight.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
    spotlight.style.opacity = '1';
  }, { passive: true });

  dom.landingHero.addEventListener('mousemove', (e) => {
    const rect = dom.landingHero.getBoundingClientRect();
    mouseX = e.clientX - rect.left;
    mouseY = e.clientY - rect.top;
    spotlight.style.opacity = '1';

    if (!rafId) {
      rafId = requestAnimationFrame(updatePosition);
    }
  }, { passive: true });

  dom.landingHero.addEventListener('mouseleave', () => {
    isHovered = false;
    spotlight.style.opacity = '0';
  });
}

function closeLandingHero() {
  if (_heroGlowInterval) clearInterval(_heroGlowInterval);
  dom.landingHero.setAttribute('hidden', '');
  localStorage.setItem('cinechroma_hide_hero', 'true');
}

function hexToRgba(hex, alpha = 0.2) {
  const c = hexToRgb(hex);
  if (!c) return `rgba(229, 9, 20, ${alpha})`;
  return `rgba(${c.r}, ${c.g}, ${c.b}, ${alpha})`;
}

/* ============================================================
   FILM DETAIL MODAL (Point 1: Download button + Centered poster)
============================================================ */
function openModal(film, startingPosterIndex = 0) {
  const seq = ++_openSeq;
  if (film._light) {
    document.body.style.cursor = 'progress';
    loadFilmDetails(film)
      .then(() => { if (seq === _openSeq) openModal(film, startingPosterIndex); })
      .catch(err => {
        console.warn('[CineChroma] Fiche indisponible', err);
        if (seq === _openSeq) showToast(t('details_error'));
      })
      .finally(() => { document.body.style.cursor = ''; });
    return;
  }
  state.modalFilm = film;
  state.modalPosterIndex = startingPosterIndex;
  try {
    populateModal(film, startingPosterIndex);
  } catch (err) {
    console.error('Erreur lors du peuplement de la modale :', err);
  }
  
  // Scroll to top automatically & dynamic fade mask
  const container = dom.filmModal ? dom.filmModal.querySelector('.modal-container') : null;
  if (container) container.scrollTop = 0;

  const infoCol = dom.filmModal ? dom.filmModal.querySelector('.modal-info-col') : null;
  if (infoCol) {
    infoCol.scrollTop = 0;
    const updateScrollMask = () => {
      const { scrollTop, scrollHeight, clientHeight } = infoCol;
      const hasOverflow = scrollHeight > clientHeight + 4;
      if (!hasOverflow) {
        infoCol.style.maskImage = 'none';
        infoCol.style.webkitMaskImage = 'none';
        return;
      }
      const isAtTop = scrollTop <= 4;
      const isAtBottom = scrollTop + clientHeight >= scrollHeight - 4;
      if (isAtTop) {
        infoCol.style.maskImage = 'linear-gradient(to bottom, black calc(100% - 36px), transparent 100%)';
        infoCol.style.webkitMaskImage = 'linear-gradient(to bottom, black calc(100% - 36px), transparent 100%)';
      } else if (isAtBottom) {
        infoCol.style.maskImage = 'linear-gradient(to bottom, transparent 0%, black 28px, black 100%)';
        infoCol.style.webkitMaskImage = 'linear-gradient(to bottom, transparent 0%, black 28px, black 100%)';
      } else {
        infoCol.style.maskImage = 'linear-gradient(to bottom, transparent 0%, black 28px, black calc(100% - 36px), transparent 100%)';
        infoCol.style.webkitMaskImage = 'linear-gradient(to bottom, transparent 0%, black 28px, black calc(100% - 36px), transparent 100%)';
      }
    };
    infoCol.onscroll = updateScrollMask;
    setTimeout(updateScrollMask, 60);
  }
  
  if (dom.filmModal) {
    dom.filmModal.removeAttribute('hidden');
    document.body.style.overflow = 'hidden';

    // Toujours repartir du haut de la fiche. À faire APRÈS l'affichage : tant que la
    // fiche est masquée, le navigateur ignore scrollTop et garde l'ancienne position
    // (on rouvrait une fiche là où la précédente avait été quittée, tout en bas).
    const resetScroll = () => {
      dom.filmModal.querySelectorAll('.modal-container, .modal-layout, .modal-info-col, .modal-poster-col')
        .forEach(el => { el.scrollTop = 0; });
    };
    resetScroll();
    requestAnimationFrame(resetScroll);
    ccResetModalSheet();
    requestAnimationFrame(() => requestAnimationFrame(ccSetupCompactModal));
    ccPrefetchPoster();
    
    // Trigger animation classes
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (dom.filmModal) dom.filmModal.classList.add('modal-visible');
      });
    });
  }
  
  if (dom.modalClose) {
    setTimeout(() => dom.modalClose.focus({ preventScroll: true }), 80);
  }
}

function closeModal() {

  if (dom.filmModal) {
    dom.filmModal.classList.remove('modal-visible');
    document.body.style.overflow = '';
    
    // Wait for transition before hiding completely
    setTimeout(() => {
      if (dom.filmModal) {
        dom.filmModal.setAttribute('hidden', '');
        dom.filmModal.style.removeProperty('--modal-glow-color');
      }
      state.modalFilm = null;
    }, 300);
  }
}

function populateModal(film, startingPosterIndex = 0) {
  // Normalize film structure so affiches, categories and palettes are consistent
  normalizeFilmObject(film);

  // Poster Categories and Dots Selector
  const affiches = film.affiches || [];
  const grouped = {
    textless: affiches.filter(a => (a.categorie || a.type) === 'textless'),
    origine: affiches.filter(a => (a.categorie || a.type) === 'origine'),
    monde: affiches.filter(a => (a.categorie || a.type) === 'monde')
  };

  const startingPoster = affiches[startingPosterIndex] || affiches[0];
  let activeCat = startingPoster ? (startingPoster.categorie || startingPoster.type || 'textless') : 'textless';
  
  if (!grouped[activeCat] || grouped[activeCat].length === 0) {
    if (grouped.textless.length > 0) activeCat = 'textless';
    else if (grouped.origine.length > 0) activeCat = 'origine';
    else if (grouped.monde.length > 0) activeCat = 'monde';
    else {
      grouped.monde = affiches;
      activeCat = 'monde';
    }
  }

  let activeIndexInCat = 0;
  if (grouped[activeCat]) {
    const activeUrl = startingPoster ? (startingPoster.affiche_w500 || startingPoster.affiche_original) : '';
    const idx = grouped[activeCat].findIndex(a => (a.affiche_w500 || a.affiche_original) === activeUrl);
    if (idx !== -1) activeIndexInCat = idx;
  }

  let selectedSeasonNum = null;
  let infosGenerales = null;   // cartel de la série entière, gardé pour y revenir
  let jetonSaison = 0;         // ignore une palette arrivée après un autre clic

  // Cartel : dates, nombre d'épisodes et ligne « Saisons » propres à la saison choisie.
  function afficherInfosSaison(s) {
    if (s && !infosGenerales) {
      infosGenerales = {
        date: dom.modalDate?.textContent,
        saisons: dom.modalSeasonsCount?.innerHTML,
        eps: dom.modalEpisodesCount?.innerHTML,
        epsCache: dom.modalEpisodesBlock?.hidden,
      };
    }
    if (!s) {
      if (!infosGenerales) return;
      if (dom.modalDate) dom.modalDate.textContent = infosGenerales.date;
      if (dom.modalSeasonsCount) dom.modalSeasonsCount.innerHTML = infosGenerales.saisons;
      if (dom.modalEpisodesCount) dom.modalEpisodesCount.innerHTML = infosGenerales.eps;
      if (dom.modalEpisodesBlock) dom.modalEpisodesBlock.hidden = infosGenerales.epsCache;
      return;
    }
    const sing = t('season_singular');
    const nom = s.numero === 0 ? t('season_special') : `${sing.charAt(0).toUpperCase()}${sing.slice(1)} ${s.numero}`;
    if (dom.modalDate) dom.modalDate.textContent = s.date_diffusion ? formatDate(s.date_diffusion) : '—';
    if (dom.modalSeasonsCount) dom.modalSeasonsCount.innerHTML = `<span class="meta-pill-badge">${esc(nom)}</span>`;
    const n = s.nb_episodes || 0;
    if (dom.modalEpisodesBlock) dom.modalEpisodesBlock.hidden = !n;
    if (dom.modalEpisodesCount) {
      dom.modalEpisodesCount.innerHTML = n ? `<span class="meta-pill-badge">${n} ${n > 1 ? t('episodes_plural') : t('episode_singular')}</span>` : '';
    }
  }

  function updateSeasonPillActiveState() {
    $$('.modal-season-pill-btn').forEach(btn => {
      const isGen = btn.dataset.season === 'general';
      const sNum = parseInt(btn.dataset.season, 10);
      const isAct = (selectedSeasonNum === null && isGen) || (selectedSeasonNum !== null && !isGen && sNum === selectedSeasonNum);
      btn.classList.toggle('active', isAct);
      if (isAct) {
        btn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
    });
  }

  // Saisons sur une seule ligne qui défile : flèches et bords estompés quand
  // il en reste à voir (sinon, avec beaucoup de saisons, la liste passait sur
  // plusieurs lignes et recouvrait les variantes et « Télécharger »).
  function ccSeasonsScroller(bar, wrap) {
    const mk = (cls, txt, dir) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = `cc-seasons-arrow ${cls}`; b.textContent = txt;
      b.setAttribute('aria-label', dir < 0 ? '←' : '→'); b.tabIndex = -1;
      b.addEventListener('click', e => { e.preventDefault(); wrap.scrollBy({ left: dir * wrap.clientWidth * 0.7, behavior: 'smooth' }); });
      bar.appendChild(b);
    };
    mk('prev', '‹', -1); mk('next', '›', 1);
    const maj = () => {
      const max = wrap.scrollWidth - wrap.clientWidth;
      bar.classList.toggle('cc-can-prev', wrap.scrollLeft > 2);
      bar.classList.toggle('cc-can-next', wrap.scrollLeft < max - 2);
    };
    wrap.addEventListener('scroll', maj, { passive: true });
    requestAnimationFrame(() => {
      const actif = wrap.querySelector('.modal-season-pill-btn.active');
      if (actif && actif.offsetLeft + actif.offsetWidth > wrap.clientWidth) {
        wrap.scrollLeft = actif.offsetLeft - wrap.clientWidth / 2 + actif.offsetWidth / 2;
      }
      maj();
    });
  }

  function renderSeasonsBar() {
    const seasonsBars = $$('.modal-seasons-bar');
    const validSeasons = (film.saisons || []).filter(s => s && s.numero !== undefined && (s.affiche_path || s.nb_episodes > 0));

    if (!film.est_serie || validSeasons.length === 0) {
      seasonsBars.forEach(bar => { bar.hidden = true; bar.innerHTML = ''; });
      return;
    }

    seasonsBars.forEach(bar => {
      bar.hidden = false;
      bar.innerHTML = '';
      
      const wrap = document.createElement('div');
      wrap.className = 'modal-seasons-pills';

      // Support horizontal scrolling with mouse wheel
      wrap.addEventListener('wheel', (e) => {
        if (e.deltaY !== 0 && wrap.scrollWidth > wrap.clientWidth) {
          e.preventDefault();
          wrap.scrollLeft += (e.deltaY * 0.8);
        }
      }, { passive: false });

      // Bouton 'Générale'
      const genBtn = document.createElement('button');
      genBtn.type = 'button';
      genBtn.className = `modal-season-pill-btn${selectedSeasonNum === null ? ' active' : ''}`;
      genBtn.dataset.season = 'general';
      genBtn.innerHTML = `<span>${t('season_general')}</span>`;
      genBtn.addEventListener('click', (e) => {
        e.preventDefault();
        if (selectedSeasonNum === null) return;
        selectedSeasonNum = null;
        updateSeasonPillActiveState();
        renderPosterSection();
      });
      wrap.appendChild(genBtn);

      // Bouton par saison
      validSeasons.forEach(s => {
        const sBtn = document.createElement('button');
        sBtn.type = 'button';
        const isActive = (selectedSeasonNum === s.numero);
        sBtn.className = `modal-season-pill-btn${isActive ? ' active' : ''}`;
        sBtn.dataset.season = String(s.numero);
        const sLabel = s.numero === 0 ? t('season_special') : `${t('season_short')}${s.numero}`;
        const epInfo = s.nb_episodes ? ` (${s.nb_episodes} ép.)` : '';
        sBtn.title = `${s.nom || sLabel}${epInfo}`;
        sBtn.innerHTML = `<span>${sLabel}</span>`;
        sBtn.addEventListener('click', (e) => {
          e.preventDefault();
          if (selectedSeasonNum === s.numero) return;
          selectedSeasonNum = s.numero;
          updateSeasonPillActiveState();
          renderPosterSection();
        });
        wrap.appendChild(sBtn);
      });

      bar.appendChild(wrap);
      ccSeasonsScroller(bar, wrap);
    });
  }

  function renderPosterSection() {
    const catsContainers = $$('.modal-poster-cats');
    const dotsContainers = $$('.modal-poster-dots');

    if (selectedSeasonNum !== null) {
      // Mode Saison spécifique
      const seasonObj = (film.saisons || []).find(s => s.numero === selectedSeasonNum);
      const sUrl = seasonObj?.affiche_original || seasonObj?.affiche_w500;

      catsContainers.forEach(container => {
        container.innerHTML = `<span class="season-active-badge">${esc(seasonObj?.nom || (selectedSeasonNum === 0 ? t('season_special') : `${t('season_short')}${selectedSeasonNum}`))}</span>`;
      });
      dotsContainers.forEach(container => container.innerHTML = '');

      if (sUrl && dom.modalPosterImg) {
        dom.modalPosterImg.classList.remove('poster-anim-in');
        void dom.modalPosterImg.offsetWidth;
        dom.modalPosterImg.dataset.palette = '';
        dom.modalPosterImg.src = sUrl;
        dom.modalPosterImg.alt = `${film.titre || 'Série'} - ${seasonObj?.nom || ('Saison ' + selectedSeasonNum)}`;
        dom.modalPosterImg.classList.add('poster-anim-in');
      }
      afficherInfosSaison(seasonObj);
      // Les affiches de saison ne sont pas dans la base : rien à liker ni ranger.
      [dom.modalLikeBtn, dom.modalColBtn].forEach(b => {
        if (!b) return;
        b.disabled = true;
        b.title = t('season_poster_no_save');
        b.classList.remove('active-like', 'active-col');
        b.querySelector('svg')?.setAttribute('fill', 'none');
      });

      // Les affiches de saison n'ont pas de palette dans la base : elle est
      // calculée dans le navigateur à partir de l'image (une fois par affiche).
      dom.modalPalette.innerHTML = '';
      const jeton = ++jetonSaison;
      const repli = () => { renderModalPalette(getFirstPalette(film)); updateModalAmbientGlowColor(film, 0); };
      if (!sUrl) { repli(); return; }
      paletteSaison(sUrl).then(p => {
        if (jeton !== jetonSaison || selectedSeasonNum === null) return;
        if (!p) { repli(); return; }
        renderModalPalette(p);
        dom.modalAmbientGlow.style.setProperty('--modal-glow-color', hexToRgba(p[0], 0.45));
        $('.modal-poster-col')?.style.setProperty('--poster-glow', hexToRgba(p[0], 0.85));
      });
      return;
    }
    jetonSaison++;
    afficherInfosSaison(null);
    if (dom.modalLikeBtn) { dom.modalLikeBtn.disabled = false; dom.modalLikeBtn.title = t('add_fav'); }
    if (dom.modalColBtn) { dom.modalColBtn.disabled = false; dom.modalColBtn.title = t('add_to_col'); }

    // Mode Affiches Générales
    const catPosters = grouped[activeCat] || [];
    const poster = catPosters[activeIndexInCat] || catPosters[0] || affiches[0];
    
    if (poster) {
      const idxInGlobal = affiches.indexOf(poster);
      state.modalPosterIndex = idxInGlobal !== -1 ? idxInGlobal : 0;
      updateModalPoster(film, state.modalPosterIndex);

      // Update like/col button states
      const currentFilmId = getFilmId(film);
      const currentPosterKey = getPosterKey(currentFilmId, state.modalPosterIndex);
      if (dom.modalLikeBtn) {
        const currentFav = state.favorites.has(currentPosterKey);
        dom.modalLikeBtn.classList.toggle('active-like', currentFav);
        const svg = dom.modalLikeBtn.querySelector('svg');
        if (svg) svg.setAttribute('fill', currentFav ? 'currentColor' : 'none');
        dom.modalLikeBtn.onclick = (e) => { e.preventDefault(); toggleFavorite(currentPosterKey, null); };
      }
      if (dom.modalColBtn && state.user) {
        const currentCol = afficheEnCollection(currentPosterKey);
        dom.modalColBtn.classList.toggle('active-col', currentCol);
        const svg = dom.modalColBtn.querySelector('svg');
        if (svg) svg.setAttribute('fill', currentCol ? 'currentColor' : 'none');
        dom.modalColBtn.onclick = (e) => { e.preventDefault(); openCollectionChooser(film, state.modalPosterIndex, dom.modalColBtn); };
      }
    }

    catsContainers.forEach(container => container.innerHTML = '');
    const catLabels = {
      textless: state.lang === 'ja' ? '文字なし' : (state.lang === 'en' ? 'Textless' : 'Sans texte'),
      origine: state.lang === 'ja' ? 'オリジナル' : (state.lang === 'en' ? 'Original' : "Langue d'origine"),
      monde: state.lang === 'ja' ? 'インターナショナル' : (state.lang === 'en' ? 'World' : 'Du monde')
    };

    ['textless', 'origine', 'monde'].forEach(cat => {
      if (grouped[cat] && grouped[cat].length > 0) {
        catsContainers.forEach(container => {
          const btn = document.createElement('button');
          btn.className = `modal-poster-cat-btn${cat === activeCat ? ' active' : ''}`;
          btn.textContent = catLabels[cat];
          btn.addEventListener('click', () => {
            activeCat = cat;
            activeIndexInCat = 0;
            renderPosterSection();
          });
          container.appendChild(btn);
        });
      }
    });

    dotsContainers.forEach(container => container.innerHTML = '');
    
    if (catPosters.length > 1) {
      catPosters.forEach((p, i) => {
        const thumbUrl = p.affiche_w500 || p.affiche_original || null;
        if (thumbUrl) {
          dotsContainers.forEach(container => {
            const img = document.createElement('img');
            img.dataset.palette = paletteAttr(p);
            img.src = thumbUrl;
            img.className = `poster-thumb${i === activeIndexInCat ? ' active' : ''}`;
            img.alt = `Poster ${i+1}`;
            img.setAttribute('role', 'button');
            img.setAttribute('tabindex', '0');
            img.addEventListener('click', () => {
              activeIndexInCat = i;
              renderPosterSection();
            });
            img.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { activeIndexInCat = i; renderPosterSection(); } });
            container.appendChild(img);
          });
        } else {
          dotsContainers.forEach(container => {
            const dot = document.createElement('button');
            dot.className = `modal-poster-dot${i === activeIndexInCat ? ' active' : ''}`;
            dot.setAttribute('aria-label', `Poster ${i+1}`);
            dot.addEventListener('click', () => {
              activeIndexInCat = i;
              renderPosterSection();
            });
            container.appendChild(dot);
          });
        }
      });
    }
  }

  renderSeasonsBar();
  renderPosterSection();
  if (dom.modalPosterSelector) dom.modalPosterSelector.innerHTML = '';

  // Direct Download Buttons for Poster Image (both left button & action circle button)
  $$('#modal-download-btn, .modal-download-btn-minimal, .modal-action-btn-circle[data-i18n-title="download_poster"]').forEach(btn => {
    btn.onclick = (e) => {
      e.preventDefault();
      downloadPosterImage(film);
    };
  });

  // Share Card Button
  if (dom.modalShareCardBtn) {
    dom.modalShareCardBtn.onclick = (e) => {
      e.preventDefault();
      shareCardImage(film);
    };
  }

  // Details Modal actions row (Like & Collection)
  const filmId = getFilmId(film);
  const currentPosterKey = getPosterKey(filmId, startingPosterIndex);
  const isFav = state.favorites.has(currentPosterKey);
  const isCol = afficheEnCollection(currentPosterKey);
  
  if (dom.modalLikeBtn) {
    dom.modalLikeBtn.classList.toggle('active-like', isFav);
    const svg = dom.modalLikeBtn.querySelector('svg');
    if (svg) svg.setAttribute('fill', isFav ? 'currentColor' : 'none');
    dom.modalLikeBtn.onclick = (e) => {
      e.preventDefault();
      toggleFavorite(getPosterKey(filmId, state.modalPosterIndex), null);
    };
  }

  if (dom.modalColBtn) {
    if (state.user) {
      dom.modalColBtn.hidden = false;
      dom.modalColBtn.classList.toggle('active-col', isCol);
      const svg = dom.modalColBtn.querySelector('svg');
      if (svg) svg.setAttribute('fill', isCol ? 'currentColor' : 'none');
      dom.modalColBtn.onclick = (e) => {
        e.preventDefault();
        openCollectionChooser(film, state.modalPosterIndex, dom.modalColBtn);
      };
    } else {
      dom.modalColBtn.hidden = true;
    }
  }

  if (dom.modalTrailerBtn) {
    if (film.bande_annonce_url) {
      dom.modalTrailerBtn.href = film.bande_annonce_url;
      dom.modalTrailerBtn.removeAttribute('hidden');
    } else {
      dom.modalTrailerBtn.setAttribute('hidden', '');
    }
  }

  // Palette de l'affiche réellement affichée (celle cliquée dans la galerie),
  // et non celle de la première affiche du film.
  const shownPoster = (film.affiches || [])[state.modalPosterIndex];
  renderModalPalette(shownPoster?.palette?.length ? shownPoster.palette : getFirstPalette(film));

  if (dom.modalCertification) {
    if (film.certification) {
      dom.modalCertification.textContent = film.certification;
      dom.modalCertification.removeAttribute('hidden');
    } else {
      dom.modalCertification.setAttribute('hidden', '');
    }
  }

  const typeBadgeKey = film.est_anime ? 'badge_anime' : (film.est_serie ? 'badge_tv' : 'badge_movie');
  const typeBadgeHtml = `<span class="genre-tag genre-tag--format">${esc(t(typeBadgeKey))}</span>`;

  if (dom.modalGenres) {
    dom.modalGenres.innerHTML = typeBadgeHtml + (film.genres || [])
      .map(g => `<span class="genre-tag">${esc(translateGenre(g, state.lang))}</span>`).join('');
  }

  if (dom.modalTitle) {
    dom.modalTitle.textContent = (state.lang === 'ja' && film.titre_ja ? film.titre_ja : (state.lang === 'en' && film.titre_en ? film.titre_en : (film.titre || film.titre_original))) || t('profile_unknown_title');
  }
  if (dom.modalOriginalTitle) {
    dom.modalOriginalTitle.textContent =
      film.titre_original && film.titre_original !== film.titre ? film.titre_original : '';
  }

  const r = film.note_moyenne || 0;
  if (dom.modalStars) dom.modalStars.innerHTML = starsHtml(r);
  if (dom.modalRating) dom.modalRating.textContent = r ? r.toFixed(1) : 'N/A';
  if (dom.modalPopularity) {
    dom.modalPopularity.textContent = film.popularite ? Math.round(film.popularite).toLocaleString(state.lang === 'ja' ? 'ja-JP' : state.lang === 'en' ? 'en-US' : 'fr-FR') : 'N/A';
  }
  
  const directorLabelEl = $('#modal-director-label');
  if (directorLabelEl) {
    directorLabelEl.textContent = film.est_serie ? t('creator') : t('director');
  }
  if (dom.modalDirector) {
    dom.modalDirector.textContent = (film.est_serie ? (film.createur || film.realisateur) : film.realisateur) || t('profile_unknown_director');
  }

  // Date / Période de diffusion
  const dateLabelEl = $('#modal-date-label');
  if (film.est_serie) {
    if (dateLabelEl) dateLabelEl.textContent = t('airing');
    const startYear = (film.date_sortie || '').split('-')[0] || '';
    const endYear = (film.derniere_diffusion || '').split('-')[0] || '';
    const isEnded = film.statut === 'Ended' || film.statut === 'Canceled';
    let dateStr = startYear;
    if (startYear) {
      if (endYear && endYear !== startYear) {
        dateStr = isEnded ? `${startYear} – ${endYear}` : `${startYear} – ${t('ongoing_present')}`;
      } else if (!isEnded && startYear) {
        dateStr = `${startYear} – ${t('ongoing_present')}`;
      }
    }
    if (dom.modalDate) dom.modalDate.textContent = dateStr || formatDate(film.date_sortie);
  } else {
    if (dateLabelEl) dateLabelEl.textContent = t('release');
    if (dom.modalDate) dom.modalDate.textContent = formatDate(film.date_sortie);
  }
  
  // Saisons & Épisodes
  if (film.est_serie) {
    const sCount = film.nombre_saisons || film.nb_saisons || (film.saisons ? film.saisons.length : 1);
    const epCount = film.nombre_episodes || film.nb_episodes || (film.saisons ? film.saisons.reduce((acc, s) => acc + (s.nb_episodes || 0), 0) : 0);
    
    if (dom.modalSeasonsBlock) {
      dom.modalSeasonsBlock.hidden = false;
      if (dom.modalSeasonsCount) {
        dom.modalSeasonsCount.innerHTML = `<span class="meta-pill-badge">${sCount} ${sCount > 1 ? t('seasons_plural') : t('season_singular')}</span>`;
      }
    }
    if (dom.modalEpisodesBlock) {
      dom.modalEpisodesBlock.hidden = !epCount;
      if (dom.modalEpisodesCount) {
        dom.modalEpisodesCount.innerHTML = epCount ? `<span class="meta-pill-badge">${epCount} ${epCount > 1 ? t('episodes_plural') : t('episode_singular')}</span>` : '';
      }
    }
  } else {
    if (dom.modalSeasonsBlock) dom.modalSeasonsBlock.hidden = true;
    if (dom.modalEpisodesBlock) dom.modalEpisodesBlock.hidden = true;
  }

  // Durée (par épisode pour série / total pour film)
  const runtimeMin = film.duree_minutes || film.duree_min || film.duree_episode_min;
  const langCode   = film.langue_origine || film.langue_originale || '';
  const runtimeLabelEl = $('#modal-runtime-label');

  if (film.est_serie) {
    if (runtimeLabelEl) runtimeLabelEl.textContent = t('format');
    if (dom.modalRuntime) dom.modalRuntime.textContent = runtimeMin ? `~${runtimeMin} ${t('ep_runtime_unit')}` : 'Format variable';
  } else {
    if (runtimeLabelEl) runtimeLabelEl.textContent = t('runtime');
    if (dom.modalRuntime) dom.modalRuntime.textContent = formatRuntime(runtimeMin);
  }

  // Statut de diffusion
  if (film.est_serie && (film.statut || film.type_serie)) {
    if (dom.modalStatusBlock) dom.modalStatusBlock.hidden = false;
    let statusText = film.statut;
    let statusClass = 'status-ended';
    if (film.statut === 'Ended') {
      statusText = t('status_ended');
      statusClass = 'status-ended';
    } else if (film.statut === 'Returning Series') {
      statusText = t('status_returning');
      statusClass = 'status-returning';
    } else if (film.statut === 'In Production') {
      statusText = t('status_in_production');
      statusClass = 'status-production';
    } else if (film.statut === 'Canceled') {
      statusText = t('status_canceled');
      statusClass = 'status-canceled';
    } else if (film.nombre_saisons === 1 || film.type_serie === 'Miniseries') {
      statusText = t('status_miniseries');
      statusClass = 'status-miniseries';
    }
    if (dom.modalStatus) {
      dom.modalStatus.innerHTML = `<span class="status-badge ${statusClass}"><span class="status-dot"></span>${esc(statusText || film.statut)}</span>`;
    }
  } else {
    if (dom.modalStatusBlock) dom.modalStatusBlock.hidden = true;
  }

  // Diffuseur / Studio
  const hasStudios = Array.isArray(film.studios) && film.studios.length > 0;
  const hasNetworks = Array.isArray(film.reseaux) && film.reseaux.length > 0;
  if (film.est_serie && (hasStudios || hasNetworks)) {
    if (dom.modalNetworkBlock) dom.modalNetworkBlock.hidden = false;
    const networkLabelEl = $('#modal-network-label');
    if (networkLabelEl) {
      networkLabelEl.textContent = film.est_anime ? t('studio_title') : t('network_title');
    }
    const names = film.est_anime ? (hasStudios ? film.studios : film.reseaux) : (hasNetworks ? film.reseaux : film.studios);
    if (dom.modalNetwork) {
      dom.modalNetwork.textContent = names.slice(0, 3).join(', ');
    }
  } else {
    if (dom.modalNetworkBlock) dom.modalNetworkBlock.hidden = true;
  }

  if (dom.modalLanguage) dom.modalLanguage.textContent = langCode.toUpperCase() || 'N/A';
  if (dom.modalBudget) dom.modalBudget.textContent   = formatCurrency(film.budget);
  if (dom.modalRevenue) dom.modalRevenue.textContent  = formatCurrency(film.revenue);

  const budgetBlock = $('#modal-budget-block');
  const revenueBlock = $('#modal-revenue-block');
  if (film.est_serie || !film.budget || film.budget === 0) {
    if (budgetBlock) budgetBlock.style.display = 'none';
  } else {
    if (budgetBlock) budgetBlock.style.display = '';
  }
  if (film.est_serie || !film.revenue || film.revenue === 0) {
    if (revenueBlock) revenueBlock.style.display = 'none';
  } else {
    if (revenueBlock) revenueBlock.style.display = '';
  }

  if (dom.modalSummary) {
    dom.modalSummary.textContent = state.lang === 'ja' ? (film.resume_ja || film.resume_en || film.resume_fr || '概要はありません。') : (state.lang === 'en' ? (film.resume_en || film.resume_fr || 'Summary not available.') : (film.resume_fr || film.resume_en || 'Résumé non disponible.'));
  }
}

function updateModalAmbientGlowColor(film, idx) {
  const affiches = film.affiches || [];
  const currentPoster = affiches[idx] || affiches[0];
  if (currentPoster && currentPoster.palette?.length > 0) {
    const entry = currentPoster.palette[0];
    const rawHex = typeof entry === 'string' ? entry : (entry?.hex || '');
    if (rawHex) {
      const cleanHex = rawHex.startsWith('#') ? rawHex : `#${rawHex}`;
      dom.modalAmbientGlow.style.setProperty('--modal-glow-color', hexToRgba(cleanHex, 0.45));
      
      // Set poster-glow custom property center behind the poster
      const posterCol = $('.modal-poster-col');
      if (posterCol) {
        posterCol.style.setProperty('--poster-glow', hexToRgba(cleanHex, 0.85)); /* Intensité maximale */
      }
      return;
    }
  }
  dom.modalAmbientGlow.style.setProperty('--modal-glow-color', 'transparent');
  const posterCol = $('.modal-poster-col');
  if (posterCol) {
    posterCol.style.setProperty('--poster-glow', 'transparent');
  }
}

function updateModalPoster(film, idx) {
  state.modalPosterIndex = idx;
  const a = (film.affiches || [])[idx] || {};
  const src = a.affiche_original || a.affiche_w500;
  if (src) {
    dom.modalPosterImg.classList.remove('poster-anim-in');
    void dom.modalPosterImg.offsetWidth;
    dom.modalPosterImg.dataset.palette = paletteAttr(a);
    dom.modalPosterImg.src = src;
    dom.modalPosterImg.alt = `${film.titre||'Affiche'} - ${idx+1}`;
    dom.modalPosterImg.classList.add('poster-anim-in');
  }
  if (a.palette?.length) renderModalPalette(a.palette);
  updateModalAmbientGlowColor(film, idx);
  scheduleSimilarPalettes(film, a);
}

/* ------------------------------------------------------------
   PALETTES PROCHES
   Distance entre deux palettes = moyenne, pondérée par la part de
   chaque couleur, du ΔE (LAB) vers la couleur la plus proche de
   l'autre palette, calculée dans les deux sens. Pour chaque œuvre on
   garde sa meilleure affiche ; on affiche les 8 plus proches.
------------------------------------------------------------ */
function getPosterLab(affiche) {
  if (!affiche._lab) {
    affiche._lab = (affiche.palette || []).map(p => {
      const rgb = hexToRgb(p.hex);
      return rgb ? { ...rgbToLab(rgb), w: p.weight || 1 } : null;
    }).filter(Boolean);
  }
  return affiche._lab;
}

function paletteDistance(A, B) {
  const oneWay = (X, Y) => {
    let sum = 0, wsum = 0;
    for (const x of X) {
      let best = Infinity;
      for (const y of Y) {
        const d = (x.L - y.L) ** 2 + (x.a - y.a) ** 2 + (x.b - y.b) ** 2;
        if (d < best) best = d;
      }
      sum += x.w * Math.sqrt(best);
      wsum += x.w;
    }
    return wsum ? sum / wsum : Infinity;
  };
  return (oneWay(A, B) + oneWay(B, A)) / 2;
}

function findSimilarPalettes(film, poster, count = 8) {
  const ref = getPosterLab(poster);
  if (ref.length < 3) return [];
  const results = [];
  for (const f of state.allFilms) {
    if (f === film || !f.affiches) continue;
    let best = Infinity, bestIdx = -1;
    f.affiches.forEach((a, i) => {
      if (!a.palette || a.palette.length < 3) return;
      const d = paletteDistance(ref, getPosterLab(a));
      if (d < best) { best = d; bestIdx = i; }
    });
    if (bestIdx >= 0) results.push({ film: f, idx: bestIdx, d: best });
  }
  results.sort((x, y) => x.d - y.d);
  return results.slice(0, count);
}

let _similarTimer = null;
function scheduleSimilarPalettes(film, poster) {
  const box = document.getElementById('modal-similar');
  const grid = document.getElementById('modal-similar-grid');
  if (!box || !grid) return;
  clearTimeout(_similarTimer);
  if (!poster || !poster.palette || !poster.palette.length) { box.hidden = true; return; }
  // calcul après l'affichage de la fiche, pour ne pas la ralentir
  if (state.remote) box.hidden = true; // évite de montrer un instant celles de la fiche précédente
  _similarTimer = setTimeout(async () => {
    if (state.modalFilm !== film) return;
    let items;
    if (state.remote) {
      const position = film.affiches.indexOf(poster);
      try {
        const rows = await supabaseRpc('palettes_proches', { p_id: film.id, p_type: film.type_media, p_position: position });
        items = rows.map(o => ({
          film: remoteFilm({ ...o, affiche: { position: o.position, chemin: o.chemin } }), idx: o.position,
        }));
      } catch (_) { return; }
      // entre-temps, la fiche ou l'affiche a pu changer
      if (state.modalFilm !== film || state.modalPosterIndex !== position) return;
    } else {
      items = findSimilarPalettes(film, poster);
    }
    grid.innerHTML = '';
    for (const { film: f, idx } of items) {
      const a = f.affiches[idx];
      const title = (state.lang === 'ja' && f.titre_ja) ? f.titre_ja : (state.lang === 'en' && f.titre_en) ? f.titre_en : (f.titre || f.titre_original || '');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'modal-similar-item';
      btn.title = `${title}${f.date_sortie ? ' (' + formatYear(f.date_sortie) + ')' : ''}`;
      btn.innerHTML = `<img src="${esc(a.affiche_w500 || a.affiche_original)}" alt="${esc(title)}" loading="lazy" decoding="async" />`
        + `<span class="modal-similar-title">${esc(title)}</span>`;
      btn.addEventListener('click', () => openModal(f, idx));
      grid.appendChild(btn);
    }
    box.hidden = items.length === 0;
  }, 120);
}

// Téléchargement de l'affiche
// - iPhone / iPad : la feuille de partage du système (« Enregistrer l'image » → Photos).
//   Le fichier est préparé à l'avance (ccPrefetchPoster) : iOS refuse le partage
//   s'il arrive trop longtemps après le toucher.
// - ailleurs : lien de téléchargement. L'adresse temporaire n'est libérée qu'après
//   coup (la libérer tout de suite annulait le téléchargement sur téléphone).
const _ccPosterFiles = new Map(); // adresse → { promise, file }

function ccIsIOS() {
  return /iPad|iPhone|iPod/.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

function ccPosterFilename(film) {
  const base = (film && film.titre ? film.titre : 'affiche')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
  return `${base || 'affiche'}_cinechroma.jpg`;
}

function ccCurrentPosterSrc(film) {
  if (dom.modalPosterImg && dom.modalPosterImg.src && dom.modalPosterImg.src.startsWith('http')) {
    return dom.modalPosterImg.src;
  }
  const affiches = (film && film.affiches) || [];
  const p = affiches[state.modalPosterIndex] || affiches[0] || {};
  return p.affiche_original || p.affiche_w500 || null;
}

function ccFetchPosterFile(src, name) {
  let entry = _ccPosterFiles.get(src);
  if (!entry) {
    entry = { file: null, promise: null };
    // cache: 'reload' : l'affiche déjà affichée est en cache sans les en-têtes CORS,
    // et la réutiliser faisait échouer la requête (« Failed to fetch »)
    entry.promise = fetch(src, { mode: 'cors', cache: 'reload' })
      .then(res => { if (!res.ok) throw new Error('HTTP ' + res.status); return res.blob(); })
      .then(blob => (entry.file = new File([blob], name, { type: blob.type || 'image/jpeg' })))
      .catch(err => { _ccPosterFiles.delete(src); throw err; });
    _ccPosterFiles.set(src, entry);
    if (_ccPosterFiles.size > 12) _ccPosterFiles.delete(_ccPosterFiles.keys().next().value);
  }
  return entry.promise;
}

function ccCanShareFiles(file) {
  try { return !!(navigator.share && navigator.canShare && navigator.canShare({ files: [file] })); }
  catch (_) { return false; }
}

// Sur iPhone / iPad, prépare le fichier dès que l'affiche s'affiche dans la fiche
function ccPrefetchPoster() {
  if (!ccIsIOS() || !state.modalFilm) return;
  const src = ccCurrentPosterSrc(state.modalFilm);
  if (src) ccFetchPosterFile(src, ccPosterFilename(state.modalFilm)).catch(() => {});
}

function ccSaveBlob(file) {
  const url = URL.createObjectURL(file);
  const a = document.createElement('a');
  a.href = url;
  a.download = file.name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

function downloadPosterImage(film) {
  const src = ccCurrentPosterSrc(film);
  if (!src) return;
  const name = ccPosterFilename(film);

  const fallback = (err) => {
    if (err) console.warn('[CineChroma] Téléchargement direct impossible :', err);
    window.open(src, '_blank', 'noopener');
    showToast(ccIsIOS() || matchMedia('(pointer: coarse)').matches ? t('poster_long_press') : t('download_error'));
  };

  const share = (file) => navigator.share({ files: [file], title: film && film.titre ? film.titre : 'CineChroma' })
    .catch(err => {
      if (err && err.name === 'AbortError') return; // partage annulé par la personne
      try { ccSaveBlob(file); } catch (e) { fallback(e); }
    });

  if (ccIsIOS()) {
    const ready = _ccPosterFiles.get(src);
    if (ready && ready.file && ccCanShareFiles(ready.file)) { share(ready.file); return; }
    showToast(t('downloading'));
    ccFetchPosterFile(src, name)
      .then(file => (ccCanShareFiles(file) ? share(file) : ccSaveBlob(file)))
      .catch(fallback);
    return;
  }

  showToast(t('downloading'));
  ccFetchPosterFile(src, name).then(ccSaveBlob).catch(fallback);
}

// Generate and Share Card
async function shareCardImage(film) {
  showToast(t('generating_card') || 'Génération de la carte...');
  
  try {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = 1080;
    canvas.height = 1350;

    // 1. Fond sombre mat premium
    ctx.fillStyle = '#0B0B0E';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Get image src
    const affiches = film.affiches || [];
    const currentPoster = affiches[state.modalPosterIndex] || affiches[0] || {};
    const src = currentPoster.affiche_original || currentPoster.affiche_w500;

    if (src) {
      // Create image with anonymous crossOrigin and cache-buster
      const img = new Image();
      img.crossOrigin = 'anonymous';
      
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = () => reject(new Error('Erreur de chargement de l\'image (CORS/Réseau)'));
        const sep = src.includes('?') ? '&' : '?';
        img.src = src + sep + 'cb=' + Date.now();
      });

      // 2. Affiche du film (Zone haute)
      const dy = 70;
      const imgHeight = 660;
      const imgWidth = (img.naturalWidth / img.naturalHeight) * imgHeight;
      const dx = (1080 - imgWidth) / 2;

      ctx.save();
      ctx.beginPath();
      if (ctx.roundRect) {
        ctx.roundRect(dx, dy, imgWidth, imgHeight, 16);
      } else {
        // Fallback round rect just in case
        const r = 16;
        ctx.moveTo(dx + r, dy);
        ctx.lineTo(dx + imgWidth - r, dy);
        ctx.quadraticCurveTo(dx + imgWidth, dy, dx + imgWidth, dy + r);
        ctx.lineTo(dx + imgWidth, dy + imgHeight - r);
        ctx.quadraticCurveTo(dx + imgWidth, dy + imgHeight, dx + imgWidth - r, dy + imgHeight);
        ctx.lineTo(dx + r, dy + imgHeight);
        ctx.quadraticCurveTo(dx, dy + imgHeight, dx, dy + imgHeight - r);
        ctx.lineTo(dx, dy + r);
        ctx.quadraticCurveTo(dx, dy, dx + r, dy);
      }
      ctx.clip();
      ctx.drawImage(img, dx, dy, imgWidth, imgHeight);
      ctx.restore();

      // 3. Typographie & Métadonnées (Zone centrale)
      const textStartY = dy + imgHeight + 40; // 70 + 660 + 40 = 770 (espacement)
      ctx.textAlign = 'center';
      
      // Title
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 44px "Plus Jakarta Sans", sans-serif';
      const title = ((state.lang === 'ja' && film.titre_ja ? film.titre_ja : (state.lang === 'en' && film.titre_en ? film.titre_en : (film.titre || film.titre_original))) || 'FILM').toUpperCase();
      ctx.fillText(title, 540, textStartY + 44);

      // Subtitle
      ctx.fillStyle = '#8E8E93';
      ctx.font = '22px "Plus Jakarta Sans", sans-serif';
      const director = (film.realisateur || 'INCONNU').toUpperCase();
      const year = film.date_sortie ? new Date(film.date_sortie).getFullYear() : '';
      ctx.fillText(`${director}  •  ${year}`, 540, textStartY + 44 + 35);

      // 4. Palette de Couleurs (Zone basse)
      const palette = currentPoster.palette || [];
      if (palette.length > 0) {
        const swatchWidth = 170;
        const swatchHeight = 90;
        const gap = 15;
        const totalWidth = (palette.length * swatchWidth) + ((palette.length - 1) * gap);
        let startX = (1080 - totalWidth) / 2;
        const startY = 1010; // Fixé par la spec

        palette.forEach(p => {
          const hex = (p.hex.startsWith('#') ? p.hex : '#' + p.hex).toUpperCase();
          
          ctx.fillStyle = hex;
          ctx.beginPath();
          if (ctx.roundRect) {
            ctx.roundRect(startX, startY, swatchWidth, swatchHeight, 25);
          } else {
            ctx.rect(startX, startY, swatchWidth, swatchHeight);
          }
          ctx.fill();
          
          // Codes HEX
          ctx.textAlign = 'center';
          ctx.font = '16px monospace, sans-serif';
          ctx.fillStyle = '#A1A1AA';
          ctx.fillText(hex, startX + (swatchWidth / 2), startY + swatchHeight + 25);
          
          startX += swatchWidth + gap;
        });
      }

      // 5. Branding Footer (Tout en bas)
      // Ligne de séparation
      const lineY = 1230;
      ctx.strokeStyle = '#1E1E24';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(80, lineY);
      ctx.lineTo(1000, lineY);
      ctx.stroke();
      
      const footerTextY = 1280;
      
      // Logo (Gauche)
      ctx.textAlign = 'left';
      ctx.font = 'bold 22px "Shrikhand", cursive';
      ctx.fillStyle = '#E00909';
      ctx.fillText('C I N E C H R O M A', 80, footerTextY);
      
      // URL (Droite)
      ctx.textAlign = 'right';
      ctx.font = '20px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = '#636366';
      ctx.fillText('cinechroma.fr', 1000, footerTextY);

      // Convert to blob properly wrapped in Promise
      const blob = await new Promise((resolve) => {
        canvas.toBlob(resolve, 'image/png', 1.0);
      });
      
      if (!blob) throw new Error('Le canvas n\'a pas pu générer le fichier (Tainted)');

      const filename = `cinechroma-${title.toLowerCase().replace(/[^a-z0-9]/g, '_')}.png`;
      
      // Try using the native Web Share API
      try {
        const file = new File([blob], filename, { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: title,
            text: 'Découvrez les couleurs de ce film sur CineChroma !'
          });
          return; // Stop here if share API worked
        }
      } catch (shareErr) {
        console.error('Share annulé ou échoué:', shareErr);
        if (shareErr.name === 'AbortError') return; // User cancelled
      }
      
      // Fallback download if share API is unavailable or failed
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
    }
  } catch (err) {
    console.error('Erreur génération carte:', err);
    showToast('Erreur lors de la génération de la carte');
  }
}

function renderModalPalette(palette) {
  dom.modalPalette.innerHTML = '';
  if (!palette || !Array.isArray(palette)) return;
  
  const validateBtn = $('#modal-palette-validate-btn');
  if (validateBtn) {
    validateBtn.hidden = (state.activeColors.length === 0);
    validateBtn.onclick = () => {
      closeModal();
      if (state.sort !== 'relevance') state.sort = 'relevance';
      applyFiltersAndRender();
      updateURL();
      syncUIFromState();
    };
  }

  for (const entry of palette) {
    const rawHex = typeof entry === 'string' ? entry : (entry?.hex || '');
    if (!rawHex) continue;
    const hex = rawHex.startsWith('#') ? rawHex : `#${rawHex}`;
    if (!hex || hex === '#') continue;
    const isActive = state.activeColors.includes(hex.toUpperCase());

    const dot = document.createElement('div');
    dot.className = `modal-palette-dot${isActive ? ' filter-active' : ''}`;
    dot.style.background = hex;
    dot.title = hex;
    dot.setAttribute('role', 'button');
    dot.setAttribute('tabindex', '0');
    dot.setAttribute('aria-label', `Sélectionner ${hex}`);

    const toggleColor = () => {
      const uHex = hex.toUpperCase();
      const idx = state.activeColors.indexOf(uHex);
      if (idx > -1) {
        state.activeColors.splice(idx, 1);
      } else {
        if (state.activeColors.length >= CONFIG.MAX_COLORS) {
          showToast(t('color_max'));
          return;
        }
        state.activeColors.push(uHex);
      }
      renderModalPalette(palette);
      if (validateBtn) validateBtn.hidden = (state.activeColors.length === 0);
    };
    
    dot.addEventListener('click', toggleColor);
    dot.addEventListener('keydown', e => { if (e.key === 'Enter') toggleColor(); });
    dom.modalPalette.appendChild(dot);
  }
}

/* ============================================================
   FORMATTING & UTILS
============================================================ */
function formatCurrency(v) {
  if (!v) return 'N/A';
  if (state.lang === 'ja') {
    if (v >= 1e8) return `${(v/1e8).toFixed(1)}億円`;
    if (v >= 1e4) return `${(v/1e4).toFixed(0)}万円`;
    return `${v.toLocaleString('ja-JP')}円`;
  }
  const symbol = '$';
  if (v >= 1e9) {
    return state.lang === 'en' ? `${symbol}${(v/1e9).toFixed(2)}B` : `${symbol}${(v/1e9).toFixed(2)}Md`;
  }
  if (v >= 1e6) {
    return `${symbol}${(v/1e6).toFixed(1)}M`;
  }
  return `${symbol}${v.toLocaleString(state.lang === 'en' ? 'en-US' : 'fr-FR')}`;
}
function formatRuntime(m) {
  if (!m) return 'N/A';
  const h = Math.floor(m/60), mn = m%60;
  if (state.lang === 'ja') {
    return h ? `${h}時間${mn}分` : `${mn}分`;
  } else if (state.lang === 'en') {
    return h ? `${h}h ${mn}m` : `${mn}m`;
  } else {
    return h ? `${h}h${mn.toString().padStart(2,'0')}` : `${mn}min`;
  }
}
function formatDate(s) {
  if (!s) return 'N/A';
  const d = new Date(s);
  if (isNaN(d)) return s;
  const locale = state.lang === 'ja' ? 'ja-JP' : state.lang === 'en' ? 'en-US' : 'fr-FR';
  return d.toLocaleDateString(locale, {year:'numeric',month:'long',day:'numeric'});
}
function formatYear(s) {
  if (!s) return '';
  return new Date(s).getFullYear() || '';
}

function getFirstPalette(film) {
  for (const a of (film.affiches || [])) {
    if (a.palette?.length) return a.palette;
  }
  return [];
}
function starsHtml(r) {
  const out = r / 2; let html = '';
  for (let i = 1; i <= 5; i++) {
    if (out >= i) html += '<span class="star-filled">★</span>';
    else if (out >= i-0.5) html += '<span class="star-filled" style="opacity:.4">★</span>';
    else html += '<span class="star-empty">☆</span>';
  }
  return html;
}
// Clé d'une œuvre : « movie_123 » (type + id TMDb), la même dans toutes les langues.
// C'est aussi la forme enregistrée en base (favoris, collections : « movie_123:2 »).
function getFilmId(film) {
  if (film && film.id && film.type_media) return `${film.type_media}_${film.id}`;
  const t = ((film.titre || film.titre_original) || 'x').toLowerCase().replace(/[^a-z0-9]/g,'_');
  return `${t}_${film.date_sortie||'?'}`;
}
// Anciennes clés (titre de la langue affichée + date), pour convertir les favoris d'avant.
function ancienIdsFilm(film) {
  return [film.titre, film.titre_en, film.titre_ja, film.titre_original].filter(Boolean)
    .map(x => `${x.toLowerCase().replace(/[^a-z0-9]/g,'_')}_${film.date_sortie||'?'}`);
}

// Une affiche (pas l'œuvre) est-elle dans au moins une collection ?
function afficheEnCollection(posterKey) {
  return state.collections.some(c => c.posterKeys && c.posterKeys.includes(posterKey));
}

// Cœur et signet d'une carte : l'état de l'affiche montrée sur la carte.
function majBoutonsCarte(card) {
  const key = card.dataset.posterKey;
  if (!key) return;
  const fav = state.favorites.has(key);
  const col = afficheEnCollection(key);
  const favBtn = card.querySelector('.card-fav-btn');
  if (favBtn) {
    favBtn.classList.toggle('active', fav);
    favBtn.querySelector('svg')?.setAttribute('fill', fav ? 'currentColor' : 'none');
  }
  const colBtn = card.querySelector('.card-col-btn');
  if (colBtn) {
    colBtn.classList.toggle('active', col);
    colBtn.querySelector('svg')?.setAttribute('fill', col ? 'currentColor' : 'none');
  }
}

// Poster-level key: "filmId:posterIndex"
function getPosterKey(filmId, posterIndex) {
  return `${filmId}:${posterIndex}`;
}
function parsePosterKey(key) {
  const parts = String(key).split(':');
  // posterIndex is the last segment; filmId may contain colons in theory — be safe
  const posterIndex = Number(parts[parts.length - 1]);
  const filmId = parts.slice(0, -1).join(':');
  return { filmId, posterIndex: isNaN(posterIndex) ? 0 : posterIndex };
}

// One-time migration: old data used raw filmId values (string without :index)
// Convert them to posterKey format (filmId:0) silently.
function migrateLegacyFavorites() {
  const raw = safeGetJSON('cinechroma_favorites', []);
  const migrated = raw.map(v => {
    const s = String(v);
    // Already a posterKey if it ends with ":" + a number
    if (/:\d+$/.test(s)) return s;
    return `${s}:0`;
  });
  state.favorites = new Set(migrated);
  localStorage.setItem('cinechroma_favorites', JSON.stringify(migrated));
}

function migrateLegacyCollections() {
  let changed = false;
  state.collections.forEach(col => {
    if (col.filmIds && !col.posterKeys) {
      col.posterKeys = col.filmIds.map(id => `${id}:0`);
      delete col.filmIds;
      changed = true;
    }
    if (!col.posterKeys) col.posterKeys = [];
  });
  if (changed) {
    localStorage.setItem('cinechroma_collections', JSON.stringify(state.collections));
  }
}
function esc(s) {
  if (!s) return '';
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
function normalizeStr(str) {
  if (!str) return '';
  return String(str)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, ' ')
    .trim();
}

function levenshteinDistance(s1, s2) {
  if (s1 === s2) return 0;
  if (s1.length === 0) return s2.length;
  if (s2.length === 0) return s1.length;

  let prevRow = new Array(s2.length + 1);
  let currRow = new Array(s2.length + 1);

  for (let j = 0; j <= s2.length; j++) {
    prevRow[j] = j;
  }

  for (let i = 1; i <= s1.length; i++) {
    currRow[0] = i;
    for (let j = 1; j <= s2.length; j++) {
      const cost = s1[i - 1] === s2[j - 1] ? 0 : 1;
      currRow[j] = Math.min(
        prevRow[j] + 1,
        currRow[j - 1] + 1,
        prevRow[j - 1] + cost
      );
    }
    let temp = prevRow;
    prevRow = currRow;
    currRow = temp;
  }

  return prevRow[s2.length];
}

function fuzzyMatch(token, dbWords) {
  const len = token.length;
  if (len <= 0) return false;

  let maxDist = 0;
  if (len === 4 || len === 5) maxDist = 1;
  else if (len > 5) maxDist = 2;

  for (const word of dbWords) {
    if (!word) continue;
    if (word.includes(token)) return true;

    if (maxDist > 0) {
      if (Math.abs(word.length - len) <= maxDist) {
        if (levenshteinDistance(token, word) <= maxDist) {
          return true;
        }
      }
    }
  }
  return false;
}

/* ============================================================
   URL PERSISTENCE
============================================================ */
function updateURL() {
  const p = new URLSearchParams();
  if (state.searchQuery)                        p.set('q', state.searchQuery);
  if (state.activeGenres.size > 0)             p.set('genres', [...state.activeGenres].join(','));
  if (state.activeLanguages.size > 0)          p.set('langs', [...state.activeLanguages].join(','));
  if (state.activeColors.length)                p.set('colors', state.activeColors.map(c => c.replace('#', '')).join(','));
  if (state.sort !== CONFIG.DEFAULT_SORT)       p.set('sort', state.sort);
  if (state.colorThreshold !== CONFIG.DEFAULT_THRESHOLD) p.set('tol', state.colorThreshold);
  if (state.filterMode !== 'and')               p.set('mode', state.filterMode);
  history.replaceState(null, '', p.toString() ? `?${p}` : location.pathname);
}

function readURL() {
  const p = new URLSearchParams(location.search);
  if (p.has('q'))      state.searchQuery = p.get('q');
  if (p.has('genres')) state.activeGenres = new Set(p.get('genres').split(','));
  if (p.has('langs'))  state.activeLanguages = new Set(p.get('langs').split(','));
  if (p.has('genre'))  state.activeGenres.add(p.get('genre'));
  if (p.has('colors')) {
    state.activeColors = p.get('colors')
      .split(',')
      .map(c => c.startsWith('#') ? c : `#${c}`)
      .filter(h => /^#[0-9a-fA-F]{6}$/.test(h));
  }
  if (p.has('sort'))   state.sort = p.get('sort') === 'date' ? 'recent' : p.get('sort');   // ancien lien « date »
  if (!TRIS.includes(state.sort)) state.sort = CONFIG.DEFAULT_SORT;                          // ex. ancien « title »
  else if (state.activeColors.length) state.sort = 'relevance'; // lien de recherche couleur sans tri explicite
  if (p.has('tol'))    state.colorThreshold = parseInt(p.get('tol'),10) || CONFIG.DEFAULT_THRESHOLD;
  if (p.has('mode'))   state.filterMode = p.get('mode') === 'or' ? 'or' : 'and';
  else                 state.filterMode = 'and';
}

/* ============================================================
   TOAST & DEBOUNCE
============================================================ */
let _toastTimer = null;
function showToast(msg) {
  dom.toast.textContent = msg;
  dom.toast.classList.add('show');
  clearTimeout(_toastTimer);
  _toastTimer = setTimeout(() => dom.toast.classList.remove('show'), 2400);
}

function debounce(fn, ms) {
  let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
}

/* ============================================================
   EVENTS
============================================================ */
function bindEvents() {
  // La croix suit la frappe tout de suite ; seule la recherche attend la pause.
  dom.searchInput.addEventListener('input', e => {
    dom.searchClear.hidden = (e.target.value.trim().length === 0);
  });
  dom.searchInput.addEventListener('input', debounce(e => {
    state.searchQuery = e.target.value.trim();
    dom.searchClear.hidden = (state.searchQuery.length === 0);
    state.currentPage = 1;
    applyFiltersAndRender();
    updateURL();
  }, 220));

  dom.searchClear.addEventListener('click', () => {
    dom.searchInput.value = '';
    state.searchQuery = '';
    dom.searchClear.hidden = true;
    state.currentPage = 1;
    applyFiltersAndRender();
    updateURL();
    dom.searchInput.focus();
  });

  // Header Actions
  dom.themeToggle.addEventListener('click', toggleTheme);
  dom.burgerTrigger.addEventListener('click', openNavMenu);
  if (dom.langSwitch) {
    dom.langSwitch.addEventListener('change', (e) => { applyLang(e.target.value); });
  }

  // Profile Header Trigger
  dom.userProfileTrigger.addEventListener('click', () => {
    if (state.user) window.location.href = './profile.html';
    else openAuthModal('login');
  });

  // Landing Hero Actions
  if (dom.heroCloseBtn) {
    dom.heroCloseBtn.addEventListener('click', closeLandingHero);
  }
  if (dom.heroCtaExplore) {
    dom.heroCtaExplore.addEventListener('click', () => {
      if (_selectedHeroColor) {
        triggerHeroColorSearch(_selectedHeroColor);
      } else {
        dom.filmGrid.scrollIntoView({ behavior: 'smooth' });
      }
    });
  }
  if (dom.heroScrollIndicator) {
    dom.heroScrollIndicator.addEventListener('click', () => {
      dom.filmGrid.scrollIntoView({ behavior: 'smooth' });
    });
  }
  if (dom.heroCtaSignup) {
    dom.heroCtaSignup.addEventListener('click', () => {
      window.location.href = './register.html';
    });
  }

  // Drawer Language Switch (legacy select - kept for URL compat)
  if (dom.langSwitchDrawer) {
    dom.langSwitchDrawer.addEventListener('change', (e) => { applyLang(e.target.value); });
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

  // Nav Menu Links
  if (dom.navLinkGallery) {
    dom.navLinkGallery.addEventListener('click', (e) => {
      e.preventDefault();
      closeNavMenu();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
  if (dom.navLinkProfile) {
    dom.navLinkProfile.addEventListener('click', (e) => {
      e.preventDefault();
      closeNavMenu();
      if (state.user) window.location.href = './profile.html';
      else openAuthModal('login');
    });
  }
  if (dom.navLinkLogout) {
    dom.navLinkLogout.addEventListener('click', (e) => {
      e.preventDefault();
      closeNavMenu();
      logoutUser();
    });
  }

  // Auth Modal Actions
  dom.authModalClose.addEventListener('click', closeAuthModal);
  dom.authModalBackdrop.addEventListener('click', closeAuthModal);
  if (dom.authTabLogin) dom.authTabLogin.addEventListener('click', () => switchAuthTab('login'));
  if (dom.authTabRegister) dom.authTabRegister.addEventListener('click', () => switchAuthTab('register'));
  dom.authFormLogin.addEventListener('submit', handleLogin);

  // Profile Modal Actions
  dom.profileModalClose.addEventListener('click', closeProfileModal);
  dom.profileModalBackdrop.addEventListener('click', closeProfileModal);
  dom.profileTabLikes.addEventListener('click', () => switchProfileTab('likes'));
  dom.profileTabCollections.addEventListener('click', () => switchProfileTab('collections'));
  dom.profileLogoutBtn.addEventListener('click', logoutUser);
  dom.createCollectionBtn.addEventListener('click', openCreateCollectionModal);

  // Collection Modal Actions
  dom.createCollectionClose.addEventListener('click', closeCreateCollectionModal);
  dom.createCollectionBackdrop.addEventListener('click', closeCreateCollectionModal);
  dom.createCollectionForm.addEventListener('submit', handleCreateCollection);

  // Collection Chooser Modal Actions
  if (dom.colChooserClose) dom.colChooserClose.addEventListener('click', closeCollectionChooser);
  if (dom.colChooserBackdrop) dom.colChooserBackdrop.addEventListener('click', closeCollectionChooser);
  if (dom.colChooserBtnClose) dom.colChooserBtnClose.addEventListener('click', closeCollectionChooser);
  if (dom.colChooserBtnCreate) {
    dom.colChooserBtnCreate.addEventListener('click', () => {
      closeCollectionChooser();
      openCreateCollectionModal();
    });
  }

  // Sub-navbar Actions
  dom.filterTrigger.addEventListener('click', openDrawer);
  dom.sortTrigger.addEventListener('click', toggleSortPopover);

  // Media Type Pills click handlers
  $$('.media-pill-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.mediaType = btn.getAttribute('data-media-type') || 'all';
      $$('.media-pill-btn').forEach(b => b.classList.toggle('active', b === btn));
      $$('#drawer-media-options .drawer-option-btn').forEach(b => b.classList.toggle('active', b.getAttribute('data-media-type') === state.mediaType));
      state.currentPage = 1;
      applyFiltersAndRender();
      updateURL();
    });
  });

  // Drawer Media Options click handlers
  $$('#drawer-media-options .drawer-option-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.mediaType = btn.getAttribute('data-media-type') || 'all';
      $$('#drawer-media-options .drawer-option-btn').forEach(b => b.classList.toggle('active', b === btn));
      $$('.media-pill-btn').forEach(b => b.classList.toggle('active', b.getAttribute('data-media-type') === state.mediaType));
      state.currentPage = 1;
      applyFiltersAndRender();
      updateURL();
    });
  });

  // Nav Menu Close
  dom.navMenuClose.addEventListener('click', closeNavMenu);
  dom.navMenuBackdrop.addEventListener('click', closeNavMenu);

  // Document click to close Sort Popover when clicking outside
  document.addEventListener('click', e => {
    if (!dom.sortPopover.contains(e.target) && e.target !== dom.sortTrigger && !dom.sortTrigger.contains(e.target)) {
      closeSortPopover();
    }
  });

  // Popover Sort Items click handlers
  $$('.sort-popover-item').forEach(btn => {
    btn.addEventListener('click', () => {
      state.sort = btn.getAttribute('data-sort');
      closeSortPopover();
      applyFiltersAndRender();
      updateURL();
    });
  });

  // Point 2: Clear all selection plain text button
  dom.clearAllColorsBtn.addEventListener('click', () => {
    state.activeColors = [];
    state.activeGenres.clear();
    state.activeLanguages.clear();
    state.activeImageSrc = null;
    applyFiltersAndRender();
    updateURL();
    showToast(t('color_removed'));
  });

  // Drawer Events
  dom.drawerClose.addEventListener('click', closeDrawer);
  dom.drawerBackdrop.addEventListener('click', closeDrawer);

  $$('#drawer-sort-options .drawer-option-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.sort = btn.getAttribute('data-sort');
      syncDrawerSortButtons();
    });
  });

  dom.drawerToleranceSlider.addEventListener('input', e => {
    state.colorThreshold = parseInt(e.target.value, 10);
    const label = getToleranceLabel(state.colorThreshold, state.lang);
    dom.drawerTolValue.textContent = label;
    const emptyTolSlider = $('#empty-tolerance-slider');
    const emptyTolValue = $('#empty-tol-value');
    if (emptyTolSlider) emptyTolSlider.value = state.colorThreshold;
    if (emptyTolValue) emptyTolValue.textContent = label;
  });

  const emptyTolSlider = $('#empty-tolerance-slider');
  if (emptyTolSlider) {
    emptyTolSlider.addEventListener('input', e => {
      state.colorThreshold = parseInt(e.target.value, 10);
      const label = getToleranceLabel(state.colorThreshold, state.lang);
      dom.drawerToleranceSlider.value = state.colorThreshold;
      dom.drawerTolValue.textContent = label;
      const emptyTolValue = $('#empty-tol-value');
      if (emptyTolValue) emptyTolValue.textContent = label;
      applyFiltersAndRender();
      updateURL();
    });
  }

  $$('.drawer-toggle-btn, .drawer-mode-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.filterMode = btn.getAttribute('data-mode') || 'and';
      syncDrawerModeButtons();
      applyFiltersAndRender();
      updateURL();
    });
  });

  dom.drawerResetBtn.addEventListener('click', () => {
    state.searchQuery = '';
    state.activeGenres.clear();
    state.activeLanguages.clear();
    state.activeColors = [];
    state.activeImageSrc = null;
    state.sort = CONFIG.DEFAULT_SORT;
    state.colorThreshold = CONFIG.DEFAULT_THRESHOLD;
    state.filterMode = 'and';
    // Reset poster styles to default (textless only)
    state.activePosterStyles = new Set(['textless']);
    buildPosterStyleChips();
    buildDrawerLanguageChips();
    closeDrawer();
    applyFiltersAndRender();
    updateURL();
  });

  dom.drawerApplyBtn.addEventListener('click', () => {
    closeDrawer();
    applyFiltersAndRender();
    updateURL();
  });

  // Director Preset Buttons Click Event
  const presetBtns = document.querySelectorAll('.director-preset-btn');
  presetBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const colors = btn.getAttribute('data-colors').split(',').map(c => `#${c}`);
      state.activeColors = colors;
      if (state.sort !== 'relevance') state.sort = 'relevance';
      closeDrawer();
      applyFiltersAndRender();
      updateURL();
      showToast(`${t('color_added')} : ${btn.getAttribute('data-name')}`);
    });
  });

  // Film Detail Modal
  dom.modalClose.addEventListener('click', closeModal);
  dom.modalBackdrop.addEventListener('click', closeModal);

  // Poster Lightbox
  if (dom.modalPosterImg && dom.lightbox) {
    dom.modalPosterImg.addEventListener('click', () => {
      if (!dom.modalPosterImg.src || dom.modalPosterImg.classList.contains('is-missing')) return;
      dom.lightboxImg.src = dom.modalPosterImg.src;
      
      const glowColor = dom.modalAmbientGlow.style.getPropertyValue('--modal-glow-color');
      if (glowColor && dom.lightboxGlow) {
        dom.lightboxGlow.style.setProperty('--modal-glow-color', glowColor);
      }
      
      dom.lightbox.removeAttribute('hidden');
      // Force reflow to start transition
      void dom.lightbox.offsetWidth;
      dom.lightbox.classList.add('active');
    });

    // « Télécharger » sous l'affiche agrandie (ne ferme pas la visionneuse)
    const lbDownload = document.getElementById('lightbox-download-btn');
    if (lbDownload) {
      lbDownload.addEventListener('click', (e) => {
        e.stopPropagation();
        if (state.modalFilm) downloadPosterImage(state.modalFilm);
      });
    }

    dom.lightbox.addEventListener('click', () => {
      dom.lightbox.classList.remove('active');
      setTimeout(() => {
        dom.lightbox.setAttribute('hidden', '');
        dom.lightboxImg.src = '';
        if (dom.lightboxGlow) dom.lightboxGlow.style.removeProperty('--modal-glow-color');
      }, 400);
    });
  }

  // Add Movie Modal Actions
  if (dom.navLinkAddMovie) {
    dom.navLinkAddMovie.addEventListener('click', (e) => {
      e.preventDefault();
      closeNavMenu();
      openAddMovieModal();
    });
  }
  if (dom.emptyAddMovieBtn) {
    dom.emptyAddMovieBtn.addEventListener('click', () => {
      const q = state.searchQuery || (dom.searchInput ? dom.searchInput.value : '');
      openAddMovieModal(q);
    });
  }
  if (dom.addMovieClose) dom.addMovieClose.addEventListener('click', closeAddMovieModal);
  if (dom.addMovieBackdrop) dom.addMovieBackdrop.addEventListener('click', closeAddMovieModal);
  if (dom.addMovieSearchBtn) dom.addMovieSearchBtn.addEventListener('click', searchTmdbMoviesToAdd);
  if (dom.addMovieInput) {
    dom.addMovieInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        searchTmdbMoviesToAdd();
      }
    });
  }

  // Keyboard navigation
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (dom.lightbox && !dom.lightbox.hasAttribute('hidden')) {
        dom.lightbox.classList.remove('active');
        setTimeout(() => dom.lightbox.setAttribute('hidden', ''), 400);
      }
      else if (dom.addMovieModal && !dom.addMovieModal.hasAttribute('hidden')) closeAddMovieModal();
      else if (!dom.authModal.hasAttribute('hidden')) closeAuthModal();
      else if (!dom.createCollectionModal.hasAttribute('hidden')) closeCreateCollectionModal();
      else if (!dom.profileModal.hasAttribute('hidden')) closeProfileModal();
      else if (!dom.cosmosColorModal.hasAttribute('hidden')) closeColorModal();
      else if (!dom.imageSearchModal.hasAttribute('hidden')) closeImageSearchModal();
      else if (!dom.burgerDrawer.hasAttribute('hidden')) closeDrawer();
      else if (!dom.navMenu.hasAttribute('hidden')) closeNavMenu();
      else if (!dom.filmModal.hasAttribute('hidden')) closeModal();
    }
    if (!dom.filmModal.hasAttribute('hidden') && state.modalFilm && state.sorted.length > 1) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const idx = state.sorted.findIndex(f => getFilmId(f) === getFilmId(state.modalFilm));
        const next = e.key === 'ArrowRight'
          ? Math.min(idx+1, state.sorted.length-1)
          : Math.max(idx-1, 0);
        if (next !== idx) {
          const nextFilm = state.sorted[next];
          const nextPosterUrl = getMatchingPosterUrl(nextFilm);
          const affiches = nextFilm.affiches || [];
          const nextPosterIndex = Math.max(0, affiches.findIndex(a => (a.affiche_w500 || a.affiche_original) === nextPosterUrl));
          openModal(nextFilm, nextPosterIndex);
        }
      }
    }
  });

  let lastWindowWidth = window.innerWidth;
  window.addEventListener('resize', debounce(() => {
    if (window.innerWidth === lastWindowWidth) return;
    lastWindowWidth = window.innerWidth;
    renderGrid(true);
  }, 200));
  dom.retryBtn.addEventListener('click', loadData);
  // « Élargir les nuances » : +15 de tolérance, comme le curseur des filtres
  const widenBtn = document.getElementById('empty-widen-btn');
  if (widenBtn) widenBtn.addEventListener('click', () => {
    state.colorThreshold = Math.min(80, state.colorThreshold + 15);
    dom.drawerToleranceSlider.value = state.colorThreshold;
    dom.drawerTolValue.textContent = getToleranceLabel(state.colorThreshold, state.lang);
    applyFiltersAndRender();
    updateURL();
  });
  dom.resetFiltersBtn.addEventListener('click', () => {
    state.activeColors = [];
    state.activeGenres.clear();
    state.searchQuery = '';
    state.activeLanguages.clear();
    if (dom.searchInput) dom.searchInput.value = '';
    applyFiltersAndRender();
    updateURL();
  });
}

/* ============================================================
   IMAGE SEARCH & COLOR EXTRACTION (K-MEANS)
============================================================ */
function openImageSearchModal() {
  dom.imageSearchModal.removeAttribute('hidden');
  document.body.style.overflow = 'hidden';
}

function closeImageSearchModal() {
  dom.imageSearchModal.setAttribute('hidden', '');
  document.body.style.overflow = '';
  resetImageModal();
}

function setupImageSearchDragAndDrop() {
  const zone = dom.imageDropzone;
  const fileInput = dom.imageFileInput;
  if (!dom.imageSearchTrigger || !zone) return;

  dom.imageSearchTrigger.addEventListener('click', openImageSearchModal);
  dom.imageModalClose.addEventListener('click', closeImageSearchModal);
  dom.imageModalBackdrop.addEventListener('click', closeImageSearchModal);

  zone.addEventListener('click', () => fileInput.click());

  fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
      analyzeImageAndExtractColors(e.target.files[0]);
    }
  });

  zone.addEventListener('dragover', (e) => {
    e.preventDefault();
    zone.classList.add('dragover');
  });

  zone.addEventListener('dragleave', () => {
    zone.classList.remove('dragover');
  });

  zone.addEventListener('drop', (e) => {
    e.preventDefault();
    zone.classList.remove('dragover');
    if (e.dataTransfer.files.length > 0) {
      analyzeImageAndExtractColors(e.dataTransfer.files[0]);
    }
  });
}

function analyzeImageAndExtractColors(file) {
  const reader = new FileReader();
  reader.onload = (e) => {
    const dataURL = e.target.result;

    // Phase 1: Show extraction state with image preview
    if (dom.imageDropzoneState) dom.imageDropzoneState.hidden = true;
    if (dom.imageExtractionState) {
      dom.imageExtractionState.hidden = false;
      if (dom.extractionPreviewImg) dom.extractionPreviewImg.src = dataURL;
      if (dom.extractionColors) dom.extractionColors.innerHTML = '';
    }

    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 64; canvas.height = 64;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, 64, 64);

      const imgData = ctx.getImageData(0, 0, 64, 64).data;
      const pixels = [];
      for (let i = 0; i < imgData.length; i += 4) {
        if (imgData[i+3] < 128) continue;
        pixels.push({ r: imgData[i], g: imgData[i+1], b: imgData[i+2] });
      }

      if (pixels.length === 0) {
        showToast(state.lang === 'en' ? 'Invalid image' : 'Image invalide');
        resetImageModal();
        return;
      }

      const centroids = performKMeans(pixels, 3);
      const hexColors = centroids.map(c => rgbToHex(c).toUpperCase());

      // Phase 2: Reveal colors one by one with animation
      hexColors.forEach((hex, i) => {
        setTimeout(() => {
          const dot = document.createElement('div');
          dot.className = 'extraction-color-reveal';
          dot.style.cssText = `background:${hex}; animation-delay:0ms`;
          if (dom.extractionColors) dom.extractionColors.appendChild(dot);

          // Phase 3: After all colors shown, apply and close
          if (i === hexColors.length - 1) {
            setTimeout(() => {
              state.activeImageSrc = dataURL;
              state.activeColors = hexColors;
              if (state.sort !== 'relevance') state.sort = 'relevance';

              // Smooth close then redirect
              closeImageSearchModal();
              applyFiltersAndRender();
              updateURL();

              // Scroll to gallery section
              const main = document.getElementById('app-main');
              if (main) main.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 900);
          }
        }, i * 380);
      });
    };
    img.src = dataURL;
  };
  reader.readAsDataURL(file);
}

function resetImageModal() {
  if (dom.imageDropzoneState) dom.imageDropzoneState.hidden = false;
  if (dom.imageExtractionState) dom.imageExtractionState.hidden = true;
  if (dom.extractionColors) dom.extractionColors.innerHTML = '';
  if (dom.imageFileInput) dom.imageFileInput.value = '';
}

function performKMeans(pixels, k) {
  let centroids = [];
  for (let i = 0; i < k; i++) {
    const randIdx = Math.floor(Math.random() * pixels.length);
    centroids.push({ ...pixels[randIdx] });
  }
  
  const maxIterations = 6;
  let clusters = [];
  
  for (let iter = 0; iter < maxIterations; iter++) {
    clusters = Array.from({ length: k }, () => []);
    
    for (const p of pixels) {
      let minDist = Infinity;
      let closestIdx = 0;
      for (let i = 0; i < k; i++) {
        const c = centroids[i];
        const dist = (p.r - c.r) ** 2 + (p.g - c.g) ** 2 + (p.b - c.b) ** 2;
        if (dist < minDist) {
          minDist = dist;
          closestIdx = i;
        }
      }
      clusters[closestIdx].push(p);
    }
    
    let centroidsChanged = false;
    for (let i = 0; i < k; i++) {
      const cluster = clusters[i];
      if (cluster.length === 0) {
        const randIdx = Math.floor(Math.random() * pixels.length);
        centroids[i] = { ...pixels[randIdx] };
        centroidsChanged = true;
        continue;
      }
      
      let sumR = 0, sumG = 0, sumB = 0;
      for (const p of cluster) {
        sumR += p.r;
        sumG += p.g;
        sumB += p.b;
      }
      
      const newCentroid = {
        r: Math.round(sumR / cluster.length),
        g: Math.round(sumG / cluster.length),
        b: Math.round(sumB / cluster.length)
      };
      
      const dist = (centroids[i].r - newCentroid.r) ** 2 + 
                   (centroids[i].g - newCentroid.g) ** 2 + 
                   (centroids[i].b - newCentroid.b) ** 2;
      if (dist > 1) {
        centroids[i] = newCentroid;
        centroidsChanged = true;
      }
    }
    
    if (!centroidsChanged) break;
  }
  
  const sortedCentroids = centroids.map((c, i) => ({
    centroid: c,
    size: clusters[i]?.length || 0
  })).sort((a, b) => b.size - a.size).map(x => x.centroid);
  
  return sortedCentroids;
}

/* ============================================================
   ADD MOVIE FROM TMDB (MODAL & EXTRACTION)
============================================================ */
function openAddMovieModal(initialQuery = '') {
  if (!dom.addMovieModal) return;
  dom.addMovieModal.removeAttribute('hidden');
  document.body.style.overflow = 'hidden';

  if (dom.addMovieLoading) dom.addMovieLoading.hidden = true;
  if (dom.addMovieResults) dom.addMovieResults.innerHTML = '';

  // Proposer demande un compte : la proposition est rattachée à son auteur.
  const connecte = !!state.user;
  dom.addMovieModal.querySelector('.add-movie-search-wrap')?.toggleAttribute('hidden', !connecte);
  if (!connecte) {
    dom.addMovieResults.innerHTML = `
      <div class="add-movie-login">
        <p>${t('propose_login')}</p>
        <a href="profile.html" class="add-movie-login-btn">${t('propose_login_btn')}</a>
      </div>`;
    return;
  }

  if (dom.addMovieInput) {
    dom.addMovieInput.value = initialQuery;
    setTimeout(() => dom.addMovieInput.focus(), 150);
    if (initialQuery.trim()) {
      searchTmdbMoviesToAdd();
    }
  }
}

function closeAddMovieModal() {
  if (!dom.addMovieModal) return;
  dom.addMovieModal.setAttribute('hidden', '');
  document.body.style.overflow = '';
  if (dom.addMovieLoading) dom.addMovieLoading.hidden = true;
}

async function searchTmdbMoviesToAdd() {
  if (!dom.addMovieInput || !dom.addMovieResults) return;
  const query = dom.addMovieInput.value.trim();
  if (!query) return;

  dom.addMovieResults.innerHTML = `
    <div class="add-movie-empty-msg">
      <div class="add-movie-spinner" style="width:28px;height:28px;margin:0 auto 10px;"></div>
      <span>${t('tmdb_search_searching')}</span>
    </div>
  `;

  try {
    let results = [];
    // 1. Try server API first if serve.py is active
    try {
      const srvRes = await fetch('/api/search-tmdb', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, type: 'all' })
      });
      if (srvRes.ok) {
        const srvData = await srvRes.json();
        if (srvData.success && Array.isArray(srvData.results)) {
          results = srvData.results;
        }
      }
    } catch (_) {}

    // 2. Direct TMDb multi-search fallback
    if (results.length === 0) {
      const TMDB_BEARER = "eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiIyZDY4ZDgwMDBlMjNjY2E1Mzc4NDAxYmY5MDA0ZTg4NCIsIm5iZiI6MTc4NDU3ODY2MS45ODg5OTk4LCJzdWIiOiI2YTVlODI2NTFhODNiZTIyYWM0ZjYyN2QiLCJzY29wZXMiOlsiYXBpX3JlYWQiXSwidmVyc2lvbiI6MX0.fxMEYiohV7Ot3AuR1R5GxoMMROYjZmAUp1RMUJN_1Sg";
      const tmdbRes = await fetch(`https://api.themoviedb.org/3/search/multi?query=${encodeURIComponent(query)}&language=fr-FR&include_adult=false`, {
        headers: {
          Authorization: `Bearer ${TMDB_BEARER}`,
          accept: 'application/json'
        }
      });
      if (tmdbRes.ok) {
        const tmdbData = await tmdbRes.json();
        results = (tmdbData.results || [])
          .filter(m => m.media_type === 'movie' || m.media_type === 'tv')
          .slice(0, 12)
          .map(m => {
            const isTv = m.media_type === 'tv';
            const isAnimGenre = Array.isArray(m.genre_ids) && m.genre_ids.includes(16);
            const origLang = (m.original_language || '').toLowerCase();
            const isAnime = isAnimGenre && (origLang === 'ja' || (Array.isArray(m.origin_country) && m.origin_country.includes('JP')));
            const format = isAnime ? 'anime' : (isTv ? 'serie' : 'film');

            return {
              id: m.id,
              media_type: isTv ? 'tv' : 'movie',
              format: format,
              titre: m.title || m.name || m.original_title || m.original_name || 'Sans titre',
              titre_original: m.original_title || m.original_name || '',
              date_sortie: m.release_date || m.first_air_date || '',
              poster_path: m.poster_path,
              overview: m.overview || '',
              vote_average: m.vote_average || 0
            };
          });
      }
    }

    const [presentes, proposees] = await Promise.all([oeuvresDejaPresentes(results), oeuvresDejaProposees(results)]);
    renderAddMovieResults(results, presentes, proposees);
  } catch (err) {
    console.error('Erreur recherche TMDb :', err);
    dom.addMovieResults.innerHTML = `
      <div class="add-movie-empty-msg">
        ⚠️ ${err.message || 'Error'}
      </div>
    `;
  }
}

// Œuvres de la liste TMDb déjà dans la base (clé « movie:123 ») : base en ligne
// + œuvres chargées dans la page (mode fichiers).
async function oeuvresDejaPresentes(results) {
  const cle = r => `${r.media_type === 'tv' ? 'tv' : 'movie'}:${r.id}`;
  const presentes = new Set();
  const local = new Set((state.allFilms || []).map(filmKey));
  for (const r of results || []) if (local.has(cle(r))) presentes.add(cle(r));
  const ids = [...new Set((results || []).map(r => Number(r.id)).filter(Number.isFinite))];
  if (!ids.length) return presentes;
  try {
    const res = await fetch(`${CONFIG.SUPABASE_URL}/rest/v1/oeuvres?select=id,type_media&id=in.(${ids.join(',')})`,
      { headers: { apikey: CONFIG.SUPABASE_KEY } });
    if (res.ok) for (const f of await res.json()) presentes.add(filmKey(f));
  } catch (_) { /* hors ligne : on garde la vérification locale */ }
  return presentes;
}

// Œuvres de la liste déjà proposées et en attente de décision (clés « movie:123 »)
async function oeuvresDejaProposees(results) {
  const ids = [...new Set((results || []).map(r => Number(r.id)).filter(Number.isFinite))];
  if (!ids.length || !window.CCAuth) return new Set();
  try { return new Set(await CCAuth.propositionsOuvertes(ids)); } catch (_) { return new Set(); }
}

function renderAddMovieResults(results, presentes = new Set(), proposees = new Set()) {
  if (!dom.addMovieResults) return;
  dom.addMovieResults.innerHTML = '';

  if (!results || results.length === 0) {
    dom.addMovieResults.innerHTML = `
      <div class="add-movie-empty-msg">
        ${t('tmdb_search_no_results')}
      </div>
    `;
    return;
  }

  results.forEach(itemData => {
    const item = document.createElement('div');
    item.className = 'add-movie-result-item';
    const displayTitle = itemData.titre || itemData.title || itemData.original_title || 'Œuvre';
    const origTitle = itemData.titre_original || itemData.original_title || '';
    const releaseDate = itemData.date_sortie || itemData.release_date || '';
    const year = releaseDate ? releaseDate.split('-')[0] : '—';
    const posterPath = itemData.poster_path;
    const posterUrl = posterPath
      ? (posterPath.startsWith('http') ? posterPath : `https://image.tmdb.org/t/p/w185${posterPath}`)
      : null;
    const voteAvg = itemData.vote_average || itemData.note_moyenne;
    const formatLabel = itemData.format === 'anime' ? 'Animé' : (itemData.media_type === 'tv' ? 'Série' : 'Film');
    const typeMedia = itemData.media_type === 'tv' ? 'tv' : 'movie';
    const dejaLa = presentes.has(`${typeMedia}:${itemData.id}`);
    const dejaProposee = !dejaLa && proposees.has(`${typeMedia}:${itemData.id}`);
    if (dejaLa || dejaProposee) item.classList.add('is-present');

    item.innerHTML = `
      ${posterUrl
        ? `<img src="${esc(posterUrl)}" class="add-movie-poster-thumb" alt="" loading="lazy" />`
        : `<div class="add-movie-poster-placeholder"><span>N/A</span></div>`
      }
      <div class="add-movie-result-info">
        <span class="add-movie-result-title">${esc(displayTitle)}</span>
        <div class="add-movie-result-meta">
          <span class="add-movie-result-type-tag">${formatLabel}</span>
          <span>${esc(year)}</span>
          ${origTitle && origTitle !== displayTitle ? `<span>· ${esc(origTitle)}</span>` : ''}
          ${voteAvg ? `<span>· ${Number(voteAvg).toFixed(1)}/10</span>` : ''}
        </div>
      </div>
      ${dejaLa || dejaProposee
        ? `<span class="add-movie-result-present">${t(dejaLa ? 'add_already_present' : 'propose_already')}</span>`
        : `<button type="button" class="add-movie-result-action">${t('add_btn_text')}</button>`}
    `;

    let envoi = false;
    item.addEventListener('click', async () => {
      if (dejaLa) { showToast(t('add_already_toast')); return; }
      if (dejaProposee || envoi || item.classList.contains('is-present')) return;
      envoi = true;
      item.classList.add('is-sending');
      let rep = null;
      try {
        rep = await CCAuth.proposerOeuvre({
          id: Number(itemData.id), type: typeMedia, titre: displayTitle,
          annee: /^\d{4}$/.test(year) ? year : '',
          affiche: /^\/[A-Za-z0-9_-]+\.(jpg|jpeg|png)$/.test(posterPath || '') ? posterPath : '',
        });
      } catch (err) {
        console.warn('[CineChroma] proposition', err);
      }
      item.classList.remove('is-sending');
      envoi = false;
      const fin = libelle => {
        item.classList.add('is-present');
        item.querySelector('.add-movie-result-action')?.replaceWith(Object.assign(document.createElement('span'),
          { className: 'add-movie-result-present', textContent: libelle }));
      };
      if (rep === 'ok') { fin(t('propose_sent')); showToast(t('propose_ok')); }
      else if (rep === 'deja_presente') { fin(t('add_already_present')); showToast(t('add_already_toast')); }
      else if (rep === 'deja_proposee') { fin(t('propose_already')); }
      else if (rep === 'limite') showToast(t('propose_limit'));
      else showToast(t('propose_error'));
    });

    dom.addMovieResults.appendChild(item);
  });
}

// Palette d'une affiche de saison (absente des JSON), calculée une fois puis gardée.
const _palettesSaisons = new Map();
function paletteSaison(url) {
  if (!_palettesSaisons.has(url)) {
    const petite = url.replace('/t/p/original/', '/t/p/w342/').replace('/t/p/w500/', '/t/p/w342/');
    _palettesSaisons.set(url, extractPaletteFromPosterUrl(petite).catch(() => null));
  }
  return _palettesSaisons.get(url);
}

async function extractPaletteFromPosterUrl(imgUrl) {
  // Helper to load image through canvas and compute palette
  function extractFromImageElement(img) {
    const canvas = document.createElement('canvas');
    canvas.width = 120;
    canvas.height = 180;
    const ctx = canvas.getContext('2d');
    const cropX = Math.round(img.naturalWidth * 0.05) || 0;
    const cropY = Math.round(img.naturalHeight * 0.05) || 0;
    const cropW = Math.round(img.naturalWidth * 0.9) || img.naturalWidth || 120;
    const cropH = Math.round(img.naturalHeight * 0.9) || img.naturalHeight || 180;
    ctx.drawImage(img, cropX, cropY, cropW, cropH, 0, 0, 120, 180);

    const imgData = ctx.getImageData(0, 0, 120, 180).data;
    const pixels = [];
    for (let i = 0; i < imgData.length; i += 4) {
      if (imgData[i + 3] < 128) continue;
      pixels.push({ r: imgData[i], g: imgData[i + 1], b: imgData[i + 2] });
    }
    if (pixels.length < 10) return null;
    const centroids = performKMeans(pixels, 5);
    const hexPalette = centroids.map(c => rgbToHex(c).toUpperCase());
    while (hexPalette.length < 5) hexPalette.push('#000000');
    return hexPalette;
  }

  // 1. Try with CORS-enabled image proxy for TMDb images
  const proxyUrls = [];
  if (imgUrl.includes('image.tmdb.org')) {
    proxyUrls.push(`https://images.weserv.nl/?url=${encodeURIComponent(imgUrl)}&w=200&output=jpg`);
  }
  proxyUrls.push(imgUrl);

  for (const src of proxyUrls) {
    try {
      const palette = await new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          try {
            const res = extractFromImageElement(img);
            if (res) resolve(res);
            else reject(new Error('Empty pixels'));
          } catch (e) {
            reject(e);
          }
        };
        img.onerror = (err) => reject(err);
        img.src = src;
      });
      if (palette && palette.length === 5) {
        return palette;
      }
    } catch (_) {
      // Continue to next candidate
    }
  }

  // 2. Try fetching as Blob and create ObjectURL (bypasses direct cross-origin canvas tainting if server allows)
  try {
    const res = await fetch(imgUrl);
    if (res.ok) {
      const blob = await res.blob();
      const objUrl = URL.createObjectURL(blob);
      const palette = await new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
          try {
            const result = extractFromImageElement(img);
            URL.revokeObjectURL(objUrl);
            resolve(result);
          } catch (e) {
            URL.revokeObjectURL(objUrl);
            reject(e);
          }
        };
        img.onerror = (e) => {
          URL.revokeObjectURL(objUrl);
          reject(e);
        };
        img.src = objUrl;
      });
      if (palette && palette.length === 5) {
        return palette;
      }
    }
  } catch (_) {}

  // 3. Fallback only if totally unreachable
  return ['#2C3E50', '#E74C3C', '#ECF0F1', '#3498DB', '#F39C12'];
}

/* ============================================================
   BOOTSTRAP
============================================================ */
/* ============================================================
   TÉLÉPHONE ET TABLETTE
   - fiche : glisser vers le bas pour fermer, résumé replié, « Plus d'infos »
   - sélecteur de couleur : glisser son en-tête vers le bas pour le fermer
   - accueil : « + » pour choisir une autre couleur
============================================================ */
const ccCompactQuery = window.matchMedia('(max-width: 900px)');

// Fait glisser une feuille vers le bas ; au-delà d'un seuil (ou d'un geste rapide), la ferme.
// canStart(e) dit si le geste peut commencer (haut de la fiche atteint, zone autorisée…).
function ccAttachSwipeDown(sheet, { canStart, onClose, fade }) {
  if (!sheet) return;
  let startX = 0, startY = 0, startT = 0, dy = 0, mode = null; // null | 'drag' | 'off'

  sheet.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1 || !canStart(e)) { mode = 'off'; return; }
    startX = e.touches[0].clientX; startY = e.touches[0].clientY; startT = Date.now();
    dy = 0; mode = null;
  }, { passive: true });

  sheet.addEventListener('touchmove', (e) => {
    if (mode === 'off') return;
    const mx = e.touches[0].clientX - startX;
    const my = e.touches[0].clientY - startY;
    if (mode === null) {
      if (Math.abs(mx) < 8 && Math.abs(my) < 8) return;
      // vers le haut ou de côté : défilement normal
      if (my <= 0 || Math.abs(mx) > Math.abs(my)) { mode = 'off'; return; }
      mode = 'drag';
      sheet.classList.add('cc-dragging');
      sheet.style.transition = 'none';
    }
    dy = Math.max(0, my);
    e.preventDefault();
    sheet.style.transform = `translateY(${dy}px)`;
    if (fade) fade.style.opacity = String(Math.max(0.2, 1 - dy / 500));
  }, { passive: false });

  const end = () => {
    if (mode !== 'drag') { mode = null; return; }
    mode = null;
    sheet.classList.remove('cc-dragging');
    const speed = dy / Math.max(1, Date.now() - startT); // px/ms
    sheet.style.transition = 'transform 0.22s ease-out';
    if (dy > 120 || (dy > 40 && speed > 0.6)) {
      sheet.style.transform = `translateY(${window.innerHeight}px)`;
      setTimeout(() => {
        onClose();
        setTimeout(() => { sheet.style.transform = ''; sheet.style.transition = ''; if (fade) fade.style.opacity = ''; }, 320);
      }, 180);
    } else {
      sheet.style.transform = '';
      if (fade) fade.style.opacity = '';
      setTimeout(() => { sheet.style.transition = ''; }, 240);
    }
  };
  sheet.addEventListener('touchend', end);
  sheet.addEventListener('touchcancel', end);
}

function ccResetModalSheet() {
  const c = dom.filmModal && dom.filmModal.querySelector('.modal-container');
  if (c) { c.style.transform = ''; c.style.transition = ''; c.classList.remove('cc-dragging'); }
  const b = document.getElementById('modal-backdrop');
  if (b) b.style.opacity = '';
}

// À chaque ouverture de fiche : résumé replié (4 lignes) et fiche technique réduite
function ccSetupCompactModal() {
  const modal = dom.filmModal;
  if (!modal) return;
  modal.classList.remove('cc-meta-open');
  const summary = document.getElementById('modal-summary');
  const grid = modal.querySelector('.modal-meta-grid');

  let readMore = modal.querySelector('.cc-read-more');
  if (summary && !readMore) {
    readMore = document.createElement('button');
    readMore.type = 'button';
    readMore.className = 'cc-read-more';
    readMore.addEventListener('click', () => {
      const open = summary.classList.toggle('cc-open');
      readMore.textContent = t(open ? 'read_less' : 'read_more');
    });
    summary.after(readMore);
  }
  let moreInfo = modal.querySelector('.cc-more-info');
  if (grid && !moreInfo) {
    moreInfo = document.createElement('button');
    moreInfo.type = 'button';
    moreInfo.className = 'cc-more-info';
    moreInfo.addEventListener('click', () => {
      const open = modal.classList.toggle('cc-meta-open');
      moreInfo.textContent = t(open ? 'less_details' : 'more_details');
    });
    grid.after(moreInfo);
  }

  const compact = ccCompactQuery.matches;
  if (summary && readMore) {
    summary.classList.remove('cc-open');
    summary.classList.toggle('cc-clamp', compact);
    readMore.textContent = t('read_more');
    readMore.hidden = !compact || summary.scrollHeight <= summary.clientHeight + 2;
  }
  if (grid && moreInfo) {
    moreInfo.textContent = t('more_details');
    // le bouton n'apparaît que s'il cache quelque chose
    const extra = [...grid.children].some(el =>
      el.id !== 'modal-director-block' && el.id !== 'modal-date-block' && !el.hidden
      && (el.querySelector('dd')?.textContent || '').trim() !== '');
    moreInfo.hidden = !compact || !extra;
  }
}

function ccInitMobile() {
  // Fiche : glisser vers le bas, depuis le haut de la fiche
  const container = dom.filmModal && dom.filmModal.querySelector('.modal-container');
  ccAttachSwipeDown(container, {
    canStart: (e) => ccCompactQuery.matches && container.scrollTop <= 0
      && !e.target.closest('.modal-similar-grid, .modal-seasons-pills, .modal-poster-dots-mobile, .modal-palette-dots'),
    onClose: closeModal,
    fade: document.getElementById('modal-backdrop'),
  });

  // Sélecteur de couleur : seulement depuis son en-tête (le reste sert à choisir la couleur)
  const card = dom.cosmosColorModal && dom.cosmosColorModal.querySelector('.cosmos-modal-card');
  if (card) {
    ccAttachSwipeDown(card, {
      canStart: (e) => window.matchMedia('(max-width: 640px)').matches && card.scrollTop <= 0
        && (e.touches[0].clientY - card.getBoundingClientRect().top) < 72
        && !e.target.closest('button, input'),
      onClose: closeColorModal,
    });
  }

  // iPhone / iPad : préparer le fichier de l'affiche quand elle change
  if (dom.modalPosterImg) dom.modalPosterImg.addEventListener('load', ccPrefetchPoster);

  // Accueil : « + » ouvre le sélecteur de couleur
  const more = document.getElementById('hero-color-more');
  if (more) more.addEventListener('click', () => openColorModal());

  // Passage portrait / paysage pendant qu'une fiche est ouverte
  ccCompactQuery.addEventListener('change', () => { if (state.modalFilm) ccSetupCompactModal(); });
}
ccInitMobile();

(function bootstrap() {
  migrateLegacyFavorites();
  migrateLegacyCollections();
  readURL();
  bindEvents();
  loadData();
  // auth.js vérifie la session et recharge favoris et collections depuis la base.
  CCAuth.pret.then(rechargerDonneesCompte);
  setupPageTransitions();

  // Listen to system theme updates
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
    if (!localStorage.getItem('cinechroma_theme')) {
      applyTheme(e.matches ? 'dark' : 'light');
    }
  });

  // Open profile modal / auth / add movie redirection
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get('profile') === 'open') {
    window.location.href = './profile.html';
  }
  if (urlParams.get('auth') === 'open') {
    setTimeout(() => {
      openAuthModal('login');
    }, 200);
  }
  if (urlParams.get('add') === 'open') {
    setTimeout(() => {
      openAddMovieModal();
    }, 300);
  }
})();
