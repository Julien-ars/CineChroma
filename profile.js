/**
 * CineChroma — profile.js
 * Standalone User Profile, Favorites, and Collections manager
 */

(function() {
  'use strict';


// Configuration
const CONFIG = {
  DATA_URLS: ['./films_part1.json', './films_part2.json', './films_part3.json'],
  // les œuvres des favoris et des collections viennent de la base en ligne (fonction « fiches »)
  SUPABASE_URL: 'https://fibqurmgmgrnxmzutihc.supabase.co',
  SUPABASE_KEY: 'sb_publishable_WCrbXRGra2ELND1PQ2YvAw_QaJCH52M',
};

// SVG Preset Avatars
const rawSvgs = [
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="50" fill="url(#fox-grad)"/><linearGradient id="fox-grad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FF5E3A"/><stop offset="100%" stop-color="#FF2A68"/></linearGradient><polygon points="50,75 25,45 75,45" fill="#FFFFFF" opacity="0.9"/><polygon points="50,75 40,45 60,45" fill="#FF5E3A"/><polygon points="25,45 15,20 40,38" fill="#FFFFFF" opacity="0.9"/><polygon points="75,45 85,20 60,38" fill="#FFFFFF" opacity="0.9"/><polygon points="25,45 15,20 30,45" fill="#FF2A68" opacity="0.3"/><polygon points="75,45 85,20 70,45" fill="#FF2A68" opacity="0.3"/><circle cx="38" cy="48" r="3" fill="#1A1A1A"/><circle cx="62" cy="48" r="3" fill="#1A1A1A"/><polygon points="50,75 46,70 54,70" fill="#1A1A1A"/></svg>`,
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="50" fill="url(#panda-grad)"/><linearGradient id="panda-grad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#87F1FF"/><stop offset="100%" stop-color="#0078FF"/></linearGradient><circle cx="30" cy="30" r="14" fill="#2C3E50"/><circle cx="70" cy="30" r="14" fill="#2C3E50"/><circle cx="50" cy="55" r="30" fill="#FFFFFF"/><ellipse cx="38" cy="52" rx="9" ry="12" fill="#2C3E50" transform="rotate(-15 38 52)"/><ellipse cx="62" cy="52" rx="9" ry="12" fill="#2C3E50" transform="rotate(15 62 52)"/><circle cx="38" cy="50" r="3" fill="#FFFFFF"/><circle cx="62" cy="50" r="3" fill="#FFFFFF"/><polygon points="50,65 44,60 56,60" fill="#2C3E50"/></svg>`,
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="50" fill="url(#owl-grad)"/><linearGradient id="owl-grad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#B388FF"/><stop offset="100%" stop-color="#651FFF"/></linearGradient><polygon points="50,45 25,25 35,45" fill="#FFFFFF" opacity="0.8"/><polygon points="50,45 75,25 65,45" fill="#FFFFFF" opacity="0.8"/><circle cx="35" cy="50" r="12" fill="#FFFFFF"/><circle cx="65" cy="50" r="12" fill="#FFFFFF"/><circle cx="35" cy="50" r="6" fill="#2D3748"/><circle cx="65" cy="50" r="6" fill="#2D3748"/><circle cx="37" cy="48" r="2.5" fill="#FFFFFF"/><circle cx="67" cy="48" r="2.5" fill="#FFFFFF"/><polygon points="50,50 45,62 55,62" fill="#FFC107"/></svg>`,
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="50" fill="url(#lion-grad)"/><linearGradient id="lion-grad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FAD961"/><stop offset="100%" stop-color="#F76B1C"/></linearGradient><polygon points="50,15 62,30 78,25 72,42 88,48 74,58 78,75 60,70 50,85 40,70 22,75 26,58 12,48 28,42 22,25 38,30" fill="#D84B16"/><polygon points="50,30 65,48 60,68 40,68 35,48" fill="#FFFFFF" opacity="0.95"/><polygon points="50,30 45,48 55,48" fill="#FAD961"/><polygon points="50,56 46,50 54,50" fill="#2D3748"/><circle cx="42" cy="44" r="2.5" fill="#2D3748"/><circle cx="58" cy="44" r="2.5" fill="#2D3748"/></svg>`,
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="50" fill="url(#koala-grad)"/><linearGradient id="koala-grad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#E2E8F0"/><stop offset="100%" stop-color="#94A3B8"/></linearGradient><circle cx="28" cy="38" r="16" fill="#64748B"/><circle cx="28" cy="38" r="10" fill="#FFD2D2"/><circle cx="72" cy="38" r="16" fill="#64748B"/><circle cx="72" cy="38" r="10" fill="#FFD2D2"/><circle cx="50" cy="56" r="26" fill="#64748B"/><circle cx="41" cy="50" r="2.5" fill="#1E293B"/><circle cx="59" cy="50" r="2.5" fill="#1E293B"/><ellipse cx="50" cy="58" rx="6" ry="10" fill="#1E293B"/></svg>`
];
const PRESET_AVATARS = rawSvgs.map(svg => 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svg))));

function safeGetJSON(key, fallback) {
  try {
    const val = localStorage.getItem(key);
    return val ? JSON.parse(val) : fallback;
  } catch (e) {
    return fallback;
  }
}

// State
const state = {
  lang: localStorage.getItem('cinechroma_lang') || 'fr',
  theme: localStorage.getItem('cinechroma_theme') || 'dark',
  allFilms: [],
  user: safeGetJSON('cinechroma_user', null),
  favorites: new Set(), // initialized after migration
  collections: safeGetJSON('cinechroma_collections', []),
  activeTab: 'likes', // 'likes' or 'collections'
  activeCollectionId: null, // Selected collection in details view
  modalFilm: null,
  modalPosterIndex: 0,
  chooserFilm: null,
  chooserPosterIndex: 0,
  selectedAvatarToEdit: null,
};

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

// DOM Cache
const dom = {
  loggedOutContainer: $('#logged-out-container'),
  loggedInContainer: $('#loggedIn-container') || $('#logged-in-container'),
  profileLoginForm: $('#profile-login-form'),
  loginUsername: $('#login-username'),
  loginPwd: $('#login-pwd'),
  
  // Sidebar info
  profileSidebarAvatar: $('#profile-sidebar-avatar'),
  profileDisplayUsername: $('#profile-display-username'),
  profileDisplayName: $('#profile-display-name'),
  badgeFavCount: $('#badge-fav-count'),
  badgeColCount: $('#badge-col-count'),
  statSortedCount: $('#stat-sorted-count'),
  tabLikesCount: $('#tab-likes-count'),
  tabColsCount: $('#tab-cols-count'),
  infoValJoined: $('#info-val-joined'),
  
  // Actions
  btnEditProfile: $('#btn-edit-profile'),
  profileEditAvatarBtn: $('#profile-edit-avatar-btn'),
  btnLogout: $('#btn-logout'),
  
  // Tabs
  tabLikes: $('#tab-likes'),
  tabCollections: $('#tab-collections'),
  
  // Tab Views
  viewLikes: $('#view-likes'),
  viewCollections: $('#view-collections'),
  viewCollectionDetail: $('#view-collection-detail'),
  
  // Grids
  likesGrid: $('#likes-grid'),
  likesEmpty: $('#likes-empty'),
  collectionsGrid: $('#collections-grid'),
  collectionsEmpty: $('#collections-empty'),
  collectionPostersGrid: $('#collection-posters-grid'),
  collectionPostersEmpty: $('#collection-posters-empty'),
  
  // Collection details
  collectionDetailTitle: $('#collection-detail-title'),
  collectionDetailDesc: $('#collection-detail-desc'),
  collectionDetailBadge: $('#collection-detail-badge'),
  btnBackToCollections: $('#btn-back-to-collections'),
  btnEditCollection: $('#btn-edit-collection'),
  btnDeleteCollection: $('#btn-delete-collection'),
  btnCreateCollection: $('#btn-create-collection'),
  btnTriggerCreateCollection: $('.btn-trigger-create-collection'),
  
  // Film details modal
  filmModal: $('#film-modal'),
  modalBackdrop: $('#modal-backdrop'),
  modalAmbientGlow: $('#modal-ambient-glow'),
  modalClose: $('#modal-close'),
  modalPosterImg: $('#modal-poster-img'),
  modalPosterSelector: $('#modal-poster-selector'),
  modalDownloadBtn: $('#modal-download-btn'),
  modalGenres: $('#modal-genres'),
  modalCertification: $('#modal-certification'),
  modalTitle: $('#modal-title'),
  modalOriginalTitle: $('#modal-original-title'),
  modalStars: $('#modal-stars'),
  modalRating: $('#modal-rating'),
  modalLikeBtn: $('#modal-like-btn'),
  domModalColBtn: $('#modal-col-btn'), // Keep compatibility
  modalColBtn: $('#modal-col-btn'),
  modalShareCardBtn: $('#modal-share-card-btn'),
  modalTrailerBtn: $('#modal-trailer-btn'),
  modalDirector: $('#modal-director'),
  modalDate: $('#modal-date'),
  modalRuntime: $('#modal-runtime'),
  modalLanguage: $('#modal-language'),
  modalBudget: $('#modal-budget'),
  modalRevenue: $('#modal-revenue'),
  modalPopularity: $('#modal-popularity'),
  modalPalette: $('#modal-palette'),
  modalSummary: $('#modal-summary'),
  
  // Lightbox
  lightbox: $('#poster-lightbox'),
  lightboxImg: $('#lightbox-img'),
  lightboxGlow: $('#lightbox-ambient-glow'),
  
  // Toast
  toast: $('#toast'),
  
  // Modals
  editProfileModal: $('#edit-profile-modal'),
  editProfileBackdrop: $('#edit-profile-backdrop'),
  editProfileClose: $('#edit-profile-close'),
  editProfileForm: $('#edit-profile-form'),
  editProfileAvatarGrid: $('#edit-profile-avatar-grid'),
  editProfileUsername: $('#edit-profile-username'),
  editProfileEmail: $('#edit-profile-email'),
  editProfileName: $('#edit-profile-name'),
  editProfileAge: $('#edit-profile-age'),
  editProfileCustomAvatar: $('#edit-profile-custom-avatar'),
  
  createCollectionModal: $('#create-collection-modal'),
  colModalBackdrop: $('#col-modal-backdrop'),
  colModalClose: $('#col-modal-close'),
  colForm: $('#col-form'),
  colTitle: $('#col-title'),
  colDesc: $('#col-desc'),
  colSubmitBtn: $('#col-submit-btn'),
  colModalTitle: $('#col-modal-title'),
  
  collectionChooserModal: $('#collection-chooser-modal'),
  chooserModalBackdrop: $('#chooser-modal-backdrop'),
  chooserModalClose: $('#chooser-modal-close'),
  chooserCollectionsList: $('#chooser-collections-list'),
  btnChooserNewCol: $('#btn-chooser-new-col'),
};

// Initialisation
async function init() {
  migrateLegacyFavorites();
  migrateLegacyCollections();
  bindCommonUI();
  await loadDatabase();
  
  // Favoris et collections d'avant (clé titre_date) → clés stables movie_123:n
  if (CCAuth.migrerCles(state.allFilms, ancienIdsFilm)) rechargerCompte();

  const { retour } = await CCAuth.pret;
  rechargerCompte();
  if (state.user) {
    showDashboard();
  } else {
    showLogin();
    if (new URLSearchParams(location.search).get('oubli')) basculerOubli(true);
  }
  if (state.user) afficherBienvenue(retour?.type === 'signup');
  if (retour?.type === 'signup') showToast(t('auth_email_confirmed'));
  else if (retour?.type === 'email_change') showToast(t('auth_email_changed'));
  else if (retour?.type === 'recovery') {
    openEditProfileModal();
    showToast(t('auth_recovery_prompt'));
    $('#new-password')?.focus();
  } else if (retour?.type === 'erreur') showToast(CCAuth.message({ code: retour.code }));
}

// Bind standard events
function bindCommonUI() {
  // Theme and language drawer sync are already loaded by pages.js!
  
  // Authenticated state forms
  dom.profileLoginForm.addEventListener('submit', handleLogin);
  $('#btn-show-forgot').addEventListener('click', () => basculerOubli(true));
  $('#btn-back-login').addEventListener('click', () => basculerOubli(false));
  $('#profile-forgot-form').addEventListener('submit', handleForgot);
  $('#btn-resend-confirmation').addEventListener('click', async () => {
    try { await CCAuth.renvoyerConfirmation(dom.loginUsername.value.trim()); showToast(t('auth_resent')); }
    catch (err) { showToast(CCAuth.message(err)); }
  });
  $('#change-password-form').addEventListener('submit', handleChangePassword);
  $('#new-password').addEventListener('input', e => {
    const regles = CCAuth.reglesMotDePasse(e.target.value);
    $$('#pw-rules-profile li').forEach(li => li.classList.toggle('ok', regles[li.dataset.regle]));
  });
  $('#btn-delete-account').addEventListener('click', handleDeleteAccount);
  initClasser();
  
  // Sidebar
  dom.btnEditProfile.addEventListener('click', openEditProfileModal);
  dom.profileEditAvatarBtn.addEventListener('click', openEditProfileModal);
  dom.btnLogout.addEventListener('click', logoutUser);
  
  // Tabs
  dom.tabLikes.addEventListener('click', () => switchTab('likes'));
  dom.tabCollections.addEventListener('click', () => switchTab('collections'));
  
  // Back to collection list
  dom.btnBackToCollections.addEventListener('click', showCollectionsList);
  
  // Collection Actions
  dom.btnCreateCollection.addEventListener('click', () => openColModal());
  if (dom.btnTriggerCreateCollection) {
    dom.btnTriggerCreateCollection.addEventListener('click', () => openColModal());
  }
  
  dom.btnEditCollection.addEventListener('click', () => openColModal(state.activeCollectionId));
  dom.btnDeleteCollection.addEventListener('click', () => handleDeleteCollection(state.activeCollectionId));
  
  // Edit Profile Modal
  dom.editProfileClose.addEventListener('click', closeEditProfileModal);
  dom.editProfileBackdrop.addEventListener('click', closeEditProfileModal);
  dom.editProfileForm.addEventListener('submit', handleSaveProfile);
  
  // Collection Modal
  dom.colModalClose.addEventListener('click', closeColModal);
  dom.colModalBackdrop.addEventListener('click', closeColModal);
  dom.colForm.addEventListener('submit', handleColFormSubmit);
  
  // Chooser Modal
  dom.chooserModalClose.addEventListener('click', closeChooserModal);
  dom.chooserModalBackdrop.addEventListener('click', closeChooserModal);
  dom.btnChooserNewCol.addEventListener('click', () => {
    closeChooserModal();
    openColModal();
  });
  
  // Film details modal
  dom.modalClose.addEventListener('click', closeModal);
  dom.modalBackdrop.addEventListener('click', closeModal);
  
  // Lightbox click closure
  dom.lightbox.addEventListener('click', () => {
    dom.lightbox.classList.remove('active');
    setTimeout(() => dom.lightbox.setAttribute('hidden', ''), 400);
  });
  
  // Direct poster zoom
  dom.modalPosterImg.addEventListener('click', () => {
    const src = dom.modalPosterImg.src;
    if (!src) return;
    dom.lightboxImg.src = src;
    dom.lightboxGlow.style.setProperty('--modal-glow-color', dom.modalAmbientGlow.style.getPropertyValue('--modal-glow-color'));
    dom.lightbox.removeAttribute('hidden');
    requestAnimationFrame(() => dom.lightbox.classList.add('active'));
  });
  
  // Keyboard navigation
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!dom.lightbox.hasAttribute('hidden')) {
        dom.lightbox.classList.remove('active');
        setTimeout(() => dom.lightbox.setAttribute('hidden', ''), 400);
      }
      else if (!dom.editProfileModal.hasAttribute('hidden')) closeEditProfileModal();
      else if (!dom.createCollectionModal.hasAttribute('hidden')) closeColModal();
      else if (!dom.collectionChooserModal.hasAttribute('hidden')) closeChooserModal();
      else if (!dom.filmModal.hasAttribute('hidden')) closeModal();
    }
    
    // Left/Right arrows navigation
    if (!dom.filmModal.hasAttribute('hidden') && state.modalFilm) {
      const targetList = getActiveViewFilmList();
      if (targetList.length > 1 && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
        e.preventDefault();
        const idx = targetList.findIndex(f => getFilmId(f) === getFilmId(state.modalFilm));
        if (idx !== -1) {
          const nextIdx = e.key === 'ArrowRight'
            ? Math.min(idx + 1, targetList.length - 1)
            : Math.max(idx - 1, 0);
          if (nextIdx !== idx) {
            openModal(targetList[nextIdx]);
          }
        }
      }
    }
  });
  
  // Sync tabs from URL search parameters on load
  const p = new URLSearchParams(window.location.search);
  if (p.has('tab')) {
    const tabName = p.get('tab');
    if (tabName === 'likes' || tabName === 'collections') {
      switchTab(tabName);
    }
  }
}

// Get film list corresponding to currently active tab/subview
function getActiveViewFilmList() {
  if (state.activeTab === 'likes') {
    return state.allFilms.filter(f => { const prefix = getFilmId(f) + ':'; return [...state.favorites].some(k => k.startsWith(prefix)); });
  } else if (state.activeTab === 'collections' && state.activeCollectionId) {
    const col = state.collections.find(c => c.id === state.activeCollectionId);
    if (col && col.posterKeys) {
      // Return unique films that have at least one posterKey in this collection
      const filmIds = [...new Set(col.posterKeys.map(k => parsePosterKey(k).filmId))];
      return state.allFilms.filter(f => filmIds.includes(getFilmId(f)));
    }
  }
  return [];
}

// Clés d'œuvre (« movie_123 ») de tout ce qui est en favori ou en collection
function clesOeuvresUtiles() {
  const cles = new Set();
  const ajouter = k => { const m = /^((?:movie|tv)_\d+):\d+$/.exec(String(k)); if (m) cles.add(m[1]); };
  state.favorites.forEach(ajouter);
  (state.collections || []).forEach(c => (c.posterKeys || []).forEach(ajouter));
  return cles;
}

// Anciennes clés (titre_date) : seule la liste complète des œuvres permet de les convertir
function aDesAnciennesCles() {
  const vieille = k => !CCAuth.CLE_AFFICHE.test(String(k));
  return [...state.favorites].some(vieille)
    || (state.collections || []).some(c => (c.posterKeys || []).some(vieille));
}

// Une fiche de la base en ligne → même forme qu'une œuvre des JSON
function depuisFiche(f) {
  f.affiches_globales = (f.affiches_globales || []).map(a => ({
    categorie: a.categorie || '', type: a.categorie || '',
    affiche_w500: `https://image.tmdb.org/t/p/w500${a.chemin}`,
    affiche_original: `https://image.tmdb.org/t/p/original${a.chemin}`,
    palette: a.palette || [],
  }));
  f.affiches = f.affiches_globales;
  return f;
}

async function chargerFiches(cles) {
  const res = await fetch(`${CONFIG.SUPABASE_URL}/rest/v1/rpc/fiches`, {
    method: 'POST',
    headers: { apikey: CONFIG.SUPABASE_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ p_cles: cles }),
  });
  if (!res.ok) throw new Error(`fiches : HTTP ${res.status}`);
  return (await res.json()).map(depuisFiche);
}

// Charge les œuvres qui manquent encore (après connexion, les favoris du compte arrivent)
let _fichesEnCours = null;
async function completerOeuvres() {
  if (state.toutesOeuvres) return;
  if (_fichesEnCours) await _fichesEnCours;
  const deja = new Set(state.allFilms.map(f => `${f.type_media}_${f.id}`));
  const manquantes = [...clesOeuvresUtiles()].filter(k => !deja.has(k));
  if (!manquantes.length) return;
  _fichesEnCours = (async () => {
    for (let i = 0; i < manquantes.length; i += 200) {
      const lot = manquantes.slice(i, i + 200);
      let films = null;
      for (let essai = 1; essai <= 3 && !films; essai++) {
        try { films = await chargerFiches(lot); }
        catch (err) { if (essai === 3) throw err; await new Promise(r => setTimeout(r, 400 * essai)); }
      }
      applyFilmOverrides(films);
      state.allFilms.push(...films);
    }
  })();
  try { await _fichesEnCours; } finally { _fichesEnCours = null; }
}

// Œuvres de la page : seulement celles des favoris et des collections, depuis la base en ligne
// (quelques Ko au lieu des trois films_part*.json, ≈ 110 Mo). Liste complète seulement s'il
// reste d'anciennes clés à convertir, ou si la base en ligne ne répond pas.
async function loadDatabase() {
  if (!aDesAnciennesCles()) {
    try {
      await completerOeuvres();
      return;
    } catch (err) {
      console.warn('[CineChroma] Base en ligne indisponible, repli sur les fichiers complets', err);
    }
  }
  try {
    const dataParts = await fetchJsonSequential(CONFIG.DATA_URLS);
    
    // Flatten parts & normalize posters list
    state.allFilms = dataParts.flat().map(film => {
      // Compatibility with affiches_globales / affiches
      if (!film.affiches && film.affiches_globales) {
        film.affiches = film.affiches_globales;
      }
      return film;
    });

    applyFilmOverrides(state.allFilms);
    state.toutesOeuvres = true;
  } catch (err) {
    console.error('Failed to load films database:', err);
    showToast("Erreur de chargement de la base de données.");
  }
}

// Display login container
function showLogin() {
  dom.loggedInContainer.setAttribute('hidden', '');
  dom.loggedOutContainer.removeAttribute('hidden');
}

// Display dashboard container
async function showDashboard() {
  dom.loggedOutContainer.setAttribute('hidden', '');
  dom.loggedInContainer.removeAttribute('hidden');
  // favoris et collections du compte : leurs œuvres doivent être là avant d'afficher
  try { await completerOeuvres(); } catch (err) { console.warn('[CineChroma] Œuvres du compte', err); }
  
  // Re-sync user info
  syncSidebarInfo();
  
  // Render current tab contents
  if (state.activeTab === 'likes') {
    renderLikesTab();
  } else {
    if (state.activeCollectionId) {
      renderCollectionDetails(state.activeCollectionId);
    } else {
      renderCollectionsTab();
    }
  }
}

// Sync Sidebar text and icons
function syncSidebarInfo() {
  // Lien vers la page des propositions : seulement pour l'administrateur
  // (le serveur revérifie le rôle à chaque appel).
  const lienAdmin = document.getElementById('btn-admin');
  if (lienAdmin) lienAdmin.hidden = !state.user?.admin;
  if (!state.user) return;
  const u = state.user;
  const loc = { fr: 'fr-FR', en: 'en-US', ja: 'ja-JP' }[state.lang] || 'fr-FR';
  const nb = n => n.toLocaleString(loc);

  dom.profileSidebarAvatar.src = u.avatar || PRESET_AVATARS[0];
  dom.profileSidebarAvatar.alt = u.username;
  dom.profileDisplayName.textContent = u.name || u.username;
  dom.profileDisplayUsername.textContent = '@' + u.username;
  dom.infoValJoined.textContent = u.joinedDate ? t('profile_member_since').replace('{date}', u.joinedDate) : '';

  const nFav = state.favorites.size;
  const nCol = state.collections.length;
  const nClassees = new Set(state.collections.flatMap(c => c.posterKeys || [])).size;
  dom.badgeFavCount.textContent = nb(nFav);
  dom.badgeColCount.textContent = nb(nCol);
  dom.statSortedCount.textContent = nb(nClassees);
  dom.tabLikesCount.textContent = nFav ? nb(nFav) : '';
  dom.tabColsCount.textContent = nCol ? nb(nCol) : '';
  renderPalette();
  majBandeauClasser();
  
  // Sync pages.js header triggers if present
  const headerAvatarImg = $('#header-avatar-img');
  const headerPlaceholder = $('#header-avatar-placeholder');
  if (headerAvatarImg) {
    headerAvatarImg.src = state.user.avatar || PRESET_AVATARS[0];
    headerAvatarImg.removeAttribute('hidden');
  }
  if (headerPlaceholder) {
    headerPlaceholder.style.display = 'none';
  }
}

/* ============================================================
   MODE « CLASSER » : les favoris défilent un par un, on les range
   dans les collections d'un clic (ou des touches 1 à 9).
   ============================================================ */
const classer = { file: [], i: 0, historique: [], ranges: 0, passes: 0, revue: false, verrou: false };

// Favoris dans aucune collection ; s'il n'y en a pas, revue de tous les favoris.
function fileAClasser() {
  const dansUneCollection = new Set(state.collections.flatMap(c => c.posterKeys || []));
  const parFilm = new Map(state.allFilms.map(f => [getFilmId(f), f]));
  const tous = [...state.favorites].reverse()
    .map(key => ({ key, ...parsePosterKey(key) }))
    .map(o => ({ ...o, film: parFilm.get(o.filmId) }))
    .filter(o => o.film);
  const libres = tous.filter(o => !dansUneCollection.has(o.key));
  return libres.length ? { file: libres, revue: false } : { file: tous, revue: true };
}

function nbAClasser() {
  const dansUneCollection = new Set(state.collections.flatMap(c => c.posterKeys || []));
  return [...state.favorites].filter(k => !dansUneCollection.has(k)).length;
}

// Bandeau au-dessus des favoris : « 5 affiches à classer — Classer »
function majBandeauClasser() {
  const bandeau = $('#classer-bandeau');
  if (!bandeau) return;
  const n = nbAClasser();
  bandeau.hidden = state.favorites.size === 0;
  $('#classer-bandeau-texte').textContent = n
    ? t(n > 1 ? 'sort_pending_many' : 'sort_pending_one').replace('{n}', n)
    : t('sort_all_done');
  $('#btn-ouvrir-classer').textContent = n ? t('sort_open') : t('sort_review');
}

function ouvrirClasser() {
  const { file, revue } = fileAClasser();
  if (!file.length) return;
  Object.assign(classer, { file, revue, i: 0, historique: [], ranges: 0, passes: 0, verrou: false });
  const el = $('#classer');
  el.hidden = false;
  el.classList.remove('is-fini');
  document.body.style.overflow = 'hidden';
  requestAnimationFrame(() => el.classList.add('is-open'));
  document.addEventListener('keydown', clavierClasser);
  afficherAfficheClasser();
}

function fermerClasser() {
  const el = $('#classer');
  el.classList.remove('is-open');
  document.body.style.overflow = '';
  document.removeEventListener('keydown', clavierClasser);
  setTimeout(() => { el.hidden = true; }, 250);
  syncSidebarInfo();
  majBandeauClasser();
  if (state.activeTab === 'collections') renderCollectionsTab();
}

function elementCourant() { return classer.file[classer.i]; }

function afficherAfficheClasser(sens = 1) {
  const el = $('#classer');
  const total = classer.file.length;
  if (classer.i >= total) return finClasser();

  const { film, posterIndex, key } = elementCourant();
  const affiches = film.affiches || [];
  const affiche = affiches[posterIndex] || affiches[0] || {};
  const palette = affiche.palette || [];
  const dominante = palette[0]?.hex || '#444444';

  $('#classer-compteur').textContent = `${classer.i + 1} / ${total}`;
  $('#classer-progression').style.width = `${(classer.i / total) * 100}%`;
  $('#classer-titre-mode').textContent = t(classer.revue ? 'sort_mode_review' : 'sort_mode_title');
  el.style.setProperty('--classer-teinte', dominante);

  const carte = $('#classer-carte');
  carte.classList.remove('sort-in-next', 'sort-in-prev', 'sort-out');
  void carte.offsetWidth;
  carte.classList.add(sens >= 0 ? 'sort-in-next' : 'sort-in-prev');

  const img = $('#classer-img');
  img.src = affiche.affiche_w500 || affiche.affiche_original || '';
  img.alt = film.titre || film.titre_original || '';
  $('#classer-film').textContent = film.titre || film.titre_original || '';
  const annee = film.date_sortie ? new Date(film.date_sortie).getFullYear() : '';
  const type = film.type_media === 'tv' ? t('sort_type_tv') : t('sort_type_movie');
  $('#classer-meta').textContent = [annee, type].filter(Boolean).join(' · ');
  $('#classer-palette').innerHTML = palette.map(c =>
    `<span style="flex-grow:${Number(c.weight) || 1};background:${esc(c.hex)}" title="${esc(c.hex)}"></span>`).join('');

  // Préchargement de l'affiche suivante
  const suivant = classer.file[classer.i + 1];
  if (suivant) {
    const a = (suivant.film.affiches || [])[suivant.posterIndex] || (suivant.film.affiches || [])[0];
    if (a?.affiche_w500) new Image().src = a.affiche_w500;
  }

  $('#btn-classer-retour').disabled = classer.i === 0;
  renderChoixCollections(key);
}

function renderChoixCollections(key) {
  const liste = $('#classer-collections');
  if (!state.collections.length) {
    liste.innerHTML = `<p class="classer-vide">${esc(t('sort_no_collection'))}</p>`;
    return;
  }
  liste.innerHTML = state.collections.map((col, n) => {
    const dedans = (col.posterKeys || []).includes(key);
    const nb = (col.posterKeys || []).length;
    return `<button type="button" class="classer-col${dedans ? ' is-in' : ''}" data-col="${esc(col.id)}" aria-pressed="${dedans}">
        <span class="classer-col-touche">${n < 9 ? n + 1 : ''}</span>
        <span class="classer-col-nom">${esc(col.title)}</span>
        <span class="classer-col-nb">${nb}</span>
        <svg class="classer-col-ok" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="14" height="14" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg>
      </button>`;
  }).join('');
}

// Ajoute ou retire l'affiche courante d'une collection, sans message (la case cochée suffit).
function basculerDansCollection(colId) {
  const col = state.collections.find(c => c.id === colId);
  const cour = elementCourant();
  if (!col || !cour) return null;
  if (!col.posterKeys) col.posterKeys = [];
  const idx = col.posterKeys.indexOf(cour.key);
  if (idx === -1) col.posterKeys.push(cour.key);
  else col.posterKeys.splice(idx, 1);
  localStorage.setItem('cinechroma_collections', JSON.stringify(state.collections));
  if (enLigne(cour.key)) {
    (idx === -1 ? CCAuth.ajouterACollection(colId, cour.key) : CCAuth.retirerDeCollection(colId, cour.key))
      .catch(erreurSynchro);
  }
  return idx === -1;
}

// Clic (ou touche) sur une collection : range et passe à la suivante.
// Maj + clic : range sans avancer, pour mettre une affiche dans plusieurs collections.
function choisirCollection(colId, resterIci = false) {
  if (classer.verrou) return;
  const ajoute = basculerDansCollection(colId);
  if (ajoute === null) return;
  renderChoixCollections(elementCourant().key);
  const etape = classer.historique[classer.i] || (classer.historique[classer.i] = { ajouts: [] });
  if (ajoute) etape.ajouts.push(colId);
  else etape.ajouts = etape.ajouts.filter(id => id !== colId);
  if (!ajoute || resterIci) return;

  classer.verrou = true;
  const bouton = $(`.classer-col[data-col="${CSS.escape(colId)}"]`);
  bouton?.classList.add('is-flash');
  $('#classer-carte').classList.add('sort-out');
  setTimeout(() => {
    classer.verrou = false;
    classer.ranges++;
    classer.i++;
    afficherAfficheClasser(1);
  }, 320);
}

function passerAffiche() {
  if (classer.verrou) return;
  const etape = classer.historique[classer.i];
  if (etape?.ajouts.length) classer.ranges++; else classer.passes++;
  classer.i++;
  afficherAfficheClasser(1);
}

// Retour : revient à l'affiche précédente et annule ce qui y avait été rangé.
function retourAffiche() {
  if (classer.verrou || classer.i === 0) return;
  classer.i--;
  const etape = classer.historique[classer.i];
  if (etape?.ajouts.length) {
    etape.ajouts.forEach(colId => {
      const col = state.collections.find(c => c.id === colId);
      if (col && (col.posterKeys || []).includes(elementCourant().key)) basculerDansCollection(colId);
    });
    etape.ajouts = [];
    classer.ranges = Math.max(0, classer.ranges - 1);
  } else {
    classer.passes = Math.max(0, classer.passes - 1);
  }
  afficherAfficheClasser(-1);
}

function finClasser() {
  const el = $('#classer');
  el.classList.add('is-fini');
  el.style.setProperty('--classer-teinte', '#3a3a3a');
  $('#classer-progression').style.width = '100%';
  $('#classer-compteur').textContent = `${classer.file.length} / ${classer.file.length}`;
  const r = classer.ranges, p = classer.passes;
  $('#classer-fin-titre').textContent = t(r ? 'sort_done_title' : 'sort_done_title_none');
  $('#classer-fin-texte').textContent = t('sort_done_desc')
    .replaceAll('{rs}', r > 1 ? 's' : '').replaceAll('{ps}', p > 1 ? 's' : '')
    .replace('{r}', r).replace('{p}', p);
  $('#btn-classer-fin-collections').focus();
}

async function creerCollectionDepuisClasser(e) {
  e.preventDefault();
  const champ = $('#classer-nouvelle');
  const titre = champ.value.trim();
  if (!titre) return;
  let col = { id: 'col_' + Date.now(), title: titre, desc: '', posterKeys: [] };
  if (state.user) {
    try { col = await CCAuth.creerCollection(titre, ''); }
    catch (err) { showToast(CCAuth.message(err)); return; }
  }
  state.collections.push(col);
  localStorage.setItem('cinechroma_collections', JSON.stringify(state.collections));
  champ.value = '';
  champ.blur();
  choisirCollection(col.id);
}

function clavierClasser(e) {
  if ($('#classer').hidden) return;
  const dansChamp = !!e.target?.closest?.('input, textarea, select, [contenteditable]');
  if (e.key === 'Escape') { if (dansChamp) e.target.blur(); else fermerClasser(); return; }
  if (dansChamp || $('#classer').classList.contains('is-fini')) return;
  if (/^[1-9]$/.test(e.key) || /^Digit[1-9]$/.test(e.code)) {
    const n = Number(e.code.startsWith('Digit') ? e.code.slice(5) : e.key) - 1;
    const col = state.collections[n];
    if (col) { e.preventDefault(); choisirCollection(col.id, e.shiftKey); }
  } else if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); passerAffiche(); }
  else if (e.key === 'ArrowLeft' || e.key === 'Backspace') { e.preventDefault(); retourAffiche(); }
  else if (e.key.toLowerCase() === 'n') { e.preventDefault(); $('#classer-nouvelle').focus(); }
}

function initClasser() {
  if (!$('#classer')) return;
  $('#btn-ouvrir-classer').addEventListener('click', ouvrirClasser);
  $('#btn-classer-fermer').addEventListener('click', fermerClasser);
  $('#btn-classer-passer').addEventListener('click', passerAffiche);
  $('#btn-classer-retour').addEventListener('click', retourAffiche);
  $('#classer-form').addEventListener('submit', creerCollectionDepuisClasser);
  $('#classer-collections').addEventListener('click', e => {
    const b = e.target.closest('.classer-col');
    if (b) choisirCollection(b.dataset.col, e.shiftKey);
  });
  $('#btn-classer-fin-collections').addEventListener('click', () => { fermerClasser(); switchTab('collections'); });
  $('#btn-classer-fin-fermer').addEventListener('click', fermerClasser);
}

// Palette des favoris : couleurs des affiches aimées, pondérées, rangées par teinte.
// Un clic cherche la couleur dans la galerie (paramètre « colors » de index.html).
function hexVersTsl(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
  const d = max - min;
  if (!d) return { h: 0, s: 0, l };
  const s = d / (1 - Math.abs(2 * l - 1));
  let h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: (h * 60 + 360) % 360, s, l };
}

function renderPalette() {
  const section = $('#pf-palette'), bande = $('#pf-palette-strip');
  if (!section || !bande) return;
  const parFilm = new Map(state.allFilms.map(f => [getFilmId(f), f]));
  const poids = new Map();
  for (const key of state.favorites) {
    const { filmId, posterIndex } = parsePosterKey(key);
    const film = parFilm.get(filmId);
    const affiches = film?.affiches || [];
    const affiche = affiches[posterIndex] || affiches[0];
    for (const c of affiche?.palette || []) {
      if (!/^#[0-9a-f]{6}$/i.test(c.hex || '')) continue;
      const hex = c.hex.toUpperCase();
      poids.set(hex, (poids.get(hex) || 0) + (Number(c.weight) || 0));
    }
  }
  if (!poids.size) { section.hidden = true; return; }
  const neutre = c => c.s < 0.18 || c.l < 0.1 || c.l > 0.92;
  const toutes = [...poids].map(([hex, w]) => ({ hex, w, ...hexVersTsl(hex) })).sort((a, b) => b.w - a.w);
  // Couleurs franches rangées par teinte, puis au plus quatre neutres (moins larges), du clair au foncé :
  // presque toutes les affiches ont du noir, il écraserait la bande.
  const franches = toutes.filter(c => !neutre(c)).slice(0, 24).sort((a, b) => a.h - b.h);
  const neutres = toutes.filter(neutre).slice(0, 4).map(c => ({ ...c, w: c.w * 0.5 })).sort((a, b) => b.l - a.l);
  const couleurs = [...franches, ...neutres];
  bande.innerHTML = couleurs.map(c =>
    `<a class="pf-swatch" href="./?colors=${c.hex.slice(1)}" style="flex-grow:${c.w.toFixed(2)};--c:${c.hex}" title="${c.hex}" aria-label="${c.hex}"></a>`
  ).join('');
  section.hidden = false;
}

// Écran de bienvenue : une seule fois par compte, juste après la création.
function afficherBienvenue(force = false) {
  const u = state.user;
  const el = $('#welcome');
  if (!u || !el) return;
  const cle = `cinechroma_bienvenue_${u.id || u.username}`;
  if (localStorage.getItem(cle)) return;
  const recent = u.createdAt && Date.now() - new Date(u.createdAt).getTime() < 3 * 864e5;
  if (!force && !recent) return;

  const titre = $('#welcome-title');
  titre.textContent = t('welcome_title').replace('{nom}', String(u.name || u.username).split(/\s+/)[0]);
  titre.classList.add('title-letters');
  window.initTitleLetters?.();
  el.hidden = false;
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('is-open')));
  document.body.style.overflow = 'hidden';

  const vu = () => localStorage.setItem(cle, '1');
  const fermer = () => {
    vu();
    el.classList.remove('is-open');
    document.body.style.overflow = '';
    document.removeEventListener('keydown', echap);
    setTimeout(() => { el.hidden = true; }, 300);
  };
  const echap = e => { if (e.key === 'Escape') fermer(); };
  $('#welcome-close').onclick = fermer;
  el.querySelector('.welcome-backdrop').onclick = fermer;
  $('#welcome-explore').onclick = vu;
  document.addEventListener('keydown', echap);
  $('#welcome-explore').focus();
}

// Connexion (Supabase Auth, voir auth.js) : email ou pseudo + mot de passe
async function handleLogin(e) {
  e.preventDefault();
  const ident = dom.loginUsername.value.trim();
  const pwd = dom.loginPwd.value;
  if (!ident || !pwd) return;

  const erreur = $('#profile-login-error');
  const renvoyer = $('#btn-resend-confirmation');
  const btn = dom.profileLoginForm.querySelector('.auth-submit-btn');
  erreur.hidden = true;
  renvoyer.hidden = true;
  btn.disabled = true;
  try {
    await CCAuth.connecter(ident, pwd);
    dom.profileLoginForm.reset();
    rechargerCompte();
    showToast(t('profile_toast_login_success'));
    showDashboard();
  } catch (err) {
    erreur.textContent = CCAuth.message(err);
    erreur.hidden = false;
    // Compte pas encore confirmé : proposer de renvoyer le lien (seulement si l'email est connu).
    renvoyer.hidden = !(err.code === 'email_not_confirmed' && ident.includes('@'));
  } finally {
    btn.disabled = false;
  }
}

// Relit l'utilisateur, les favoris et les collections tenus à jour par auth.js.
function rechargerCompte() {
  state.user = safeGetJSON('cinechroma_user', null);
  state.favorites = new Set(safeGetJSON('cinechroma_favorites', []).map(String));
  state.collections = safeGetJSON('cinechroma_collections', []);
  migrateLegacyCollections();
  window.rafraichirEnTete?.();
}

// Un envoi a échoué : on le dit, puis on reprend l'état réel de la base.
function erreurSynchro(err) {
  console.warn('[CineChroma] Synchronisation du compte', err);
  showToast(CCAuth.message(err));
  CCAuth.chargerDonnees().then(() => { rechargerCompte(); if (state.user) showDashboard(); }).catch(() => {});
}
const enLigne = cle => state.user && CCAuth.CLE_AFFICHE.test(cle);

function basculerOubli(montrer) {
  dom.profileLoginForm.hidden = montrer;
  $('#profile-forgot-form').hidden = !montrer;
  $('#profile-forgot-msg').hidden = true;
  if (montrer) {
    const ident = dom.loginUsername.value.trim();
    if (ident.includes('@')) $('#forgot-email').value = ident;
    $('#forgot-email').focus();
  }
}

async function handleForgot(e) {
  e.preventDefault();
  const msg = $('#profile-forgot-msg');
  const btn = e.target.querySelector('.auth-submit-btn');
  btn.disabled = true;
  try {
    await CCAuth.motDePasseOublie($('#forgot-email').value.trim());
    msg.classList.add('auth-ok');
    msg.textContent = t('auth_forgot_sent');
  } catch (err) {
    msg.classList.remove('auth-ok');
    msg.textContent = CCAuth.message(err);
  } finally {
    msg.hidden = false;
    btn.disabled = false;
  }
}

async function handleChangePassword(e) {
  e.preventDefault();
  const erreur = $('#change-password-error');
  const p1 = $('#new-password').value, p2 = $('#new-password2').value;
  erreur.hidden = true;
  const echec = texte => { erreur.textContent = texte; erreur.hidden = false; };
  if (!CCAuth.motDePasseValide(p1)) return echec(t('auth_password_short'));
  if (p1 !== p2) return echec(t('auth_password_mismatch'));
  const btn = e.target.querySelector('.auth-submit-btn');
  btn.disabled = true;
  try {
    await CCAuth.changerMotDePasse(p1);
    e.target.reset();
    showToast(t('auth_password_changed'));
  } catch (err) {
    echec(CCAuth.message(err));
  } finally {
    btn.disabled = false;
  }
}

async function handleDeleteAccount() {
  if (!confirm(t('profile_delete_confirm'))) return;
  try {
    await CCAuth.supprimerCompte();
    rechargerCompte();
    closeEditProfileModal();
    showToast(t('profile_account_deleted'));
    showLogin();
  } catch (err) {
    showToast(CCAuth.message(err));
  }
}

// Logout user
async function logoutUser() {
  await CCAuth.deconnecter();
  rechargerCompte();
  showToast(t('profile_toast_logout_success'));
  
  // Sync pages.js header triggers
  const headerAvatarImg = $('#header-avatar-img');
  const headerPlaceholder = $('#header-avatar-placeholder');
  if (headerAvatarImg) {
    headerAvatarImg.setAttribute('hidden', '');
  }
  if (headerPlaceholder) {
    headerPlaceholder.style.removeProperty('display');
  }
  
  showLogin();
}

// Switch navigation tabs
function switchTab(tabName) {
  state.activeTab = tabName;
  state.activeCollectionId = null; // Reset collection details view
  
  dom.tabLikes.classList.toggle('active', tabName === 'likes');
  dom.tabCollections.classList.toggle('active', tabName === 'collections');
  
  dom.viewLikes.hidden = (tabName !== 'likes');
  dom.viewCollections.hidden = (tabName !== 'collections');
  dom.viewCollectionDetail.hidden = true;
  
  // Update URL search parameters
  const url = new URL(window.location);
  url.searchParams.set('tab', tabName);
  window.history.replaceState({}, '', url);
  
  if (tabName === 'likes') {
    renderLikesTab();
  } else {
    renderCollectionsTab();
  }
}

// Show Collection Detail Subview
function viewCollectionDetail(colId) {
  state.activeCollectionId = colId;
  
  dom.viewLikes.hidden = true;
  dom.viewCollections.hidden = true;
  dom.viewCollectionDetail.removeAttribute('hidden');
  
  renderCollectionDetails(colId);
}

// Back to list of collections
function showCollectionsList() {
  state.activeCollectionId = null;
  dom.viewCollectionDetail.hidden = true;
  dom.viewCollections.removeAttribute('hidden');
  renderCollectionsTab();
}

// A. RENDER LIKES TAB
function renderLikesTab() {
  dom.likesGrid.innerHTML = '';
  
  const favKeys = [...state.favorites];
  if (favKeys.length === 0) {
    dom.likesEmpty.removeAttribute('hidden');
    dom.likesGrid.hidden = true;
    return;
  }
  
  // Resolve posterKeys to {film, posterIndex}
  const resolved = [];
  favKeys.forEach(key => {
    const { filmId, posterIndex } = parsePosterKey(key);
    const film = state.allFilms.find(f => getFilmId(f) === filmId);
    if (film) resolved.push({ film, posterIndex, key });
  });

  if (resolved.length === 0) {
    dom.likesEmpty.removeAttribute('hidden');
    dom.likesGrid.hidden = true;
    return;
  }
  
  dom.likesEmpty.setAttribute('hidden', '');
  dom.likesGrid.removeAttribute('hidden');
  
  resolved.forEach(({ film, posterIndex, key }) => {
    const card = buildPosterCard(film, posterIndex, true);
    dom.likesGrid.appendChild(card);
  });
}

// B. RENDER COLLECTIONS TAB
function renderCollectionsTab() {
  dom.collectionsGrid.innerHTML = '';
  
  if (state.collections.length === 0) {
    dom.collectionsEmpty.removeAttribute('hidden');
    dom.collectionsGrid.hidden = true;
    return;
  }
  
  dom.collectionsEmpty.setAttribute('hidden', '');
  dom.collectionsGrid.removeAttribute('hidden');
  
  state.collections.forEach(col => {
    if (!col.posterKeys) col.posterKeys = [];
    const card = document.createElement('div');
    card.className = 'collection-card';
    card.setAttribute('data-id', col.id);
    
    const count = col.posterKeys.length;
    let previewsHtml = '';
    
    if (count > 0 && state.allFilms.length > 0) {
      // Show up to 3 preview thumbnails using the specific poster from each key
      const previewKeys = col.posterKeys.slice(0, 3);
      const thumbs = previewKeys.map(key => {
        const { filmId, posterIndex } = parsePosterKey(key);
        const film = state.allFilms.find(f => getFilmId(f) === filmId);
        if (!film) return null;
        const affiches = film.affiches || [];
        const poster = affiches[posterIndex] || affiches[0] || {};
        return poster.affiche_w500 || poster.affiche_original || null;
      }).filter(Boolean);
      previewsHtml = `
        <div class="collection-preview-thumbnails">
          ${thumbs.map(url => `<img src="${esc(url)}" alt="" class="collection-preview-thumb-img" />`).join('')}
        </div>
      `;
    } else {
      previewsHtml = `<div class="collection-preview-empty">${t('profile_col_empty_folder')}</div>`;
    }
    
    let itemsCountText = '';
    if (state.lang === 'ja') {
      itemsCountText = `${count} 枚のポスター`;
    } else if (state.lang === 'en') {
      itemsCountText = `${count} poster${count > 1 ? 's' : ''}`;
    } else {
      itemsCountText = `${count} affiche${count > 1 ? 's' : ''}`;
    }

    card.innerHTML = `
      <button class="collection-delete-btn" data-id="${col.id}" title="${t('profile_btn_delete_col')}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14"><path d="M18 6 6 18M6 6l12 12"/></svg>
      </button>
      ${previewsHtml}
      <div class="collection-card-name">${esc(col.title)}</div>
      <div class="collection-card-desc">${esc(col.desc || t('profile_col_no_desc'))}</div>
      <div class="collection-card-count">${itemsCountText}</div>
    `;
    
    card.addEventListener('click', (e) => {
      if (e.target.closest('.collection-delete-btn')) return;
      viewCollectionDetail(col.id);
    });
    
    card.querySelector('.collection-delete-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      handleDeleteCollection(col.id);
    });
    
    dom.collectionsGrid.appendChild(card);
  });
}

// C. RENDER COLLECTION DETAIL
function renderCollectionDetails(colId) {
  const col = state.collections.find(c => c.id === colId);
  if (!col) {
    showCollectionsList();
    return;
  }
  if (!col.posterKeys) col.posterKeys = [];
  
  dom.collectionDetailTitle.textContent = col.title;
  dom.collectionDetailDesc.textContent = col.desc || t('profile_col_any_no_desc');
  
  dom.collectionPostersGrid.innerHTML = '';
  
  const count = col.posterKeys.length;
  
  let itemsCountText = '';
  if (state.lang === 'ja') {
    itemsCountText = `${count} 枚のポスター`;
  } else if (state.lang === 'en') {
    itemsCountText = `${count} poster${count > 1 ? 's' : ''}`;
  } else {
    itemsCountText = `${count} affiche${count > 1 ? 's' : ''}`;
  }
  dom.collectionDetailBadge.textContent = itemsCountText;
  
  if (count === 0) {
    dom.collectionPostersEmpty.removeAttribute('hidden');
    dom.collectionPostersGrid.hidden = true;
    return;
  }
  
  dom.collectionPostersEmpty.setAttribute('hidden', '');
  dom.collectionPostersGrid.removeAttribute('hidden');
  
  col.posterKeys.forEach(key => {
    const { filmId, posterIndex } = parsePosterKey(key);
    const film = state.allFilms.find(f => getFilmId(f) === filmId);
    if (!film) return;
    const card = buildPosterCard(film, posterIndex, false, col.id, key);
    dom.collectionPostersGrid.appendChild(card);
  });
}

// BUILD POSTER CARD
function buildPosterCard(film, posterIndex = 0, isLikesGrid = true, colId = null, posterKey = null) {
  const card = document.createElement('article');
  card.className = 'film-card ratio-tall';
  card.setAttribute('tabindex', '0');
  card.setAttribute('role', 'button');
  card.setAttribute('aria-label', film.titre || film.titre_original || 'Film');
  
  const filmId = getFilmId(film);
  card.setAttribute('data-id', filmId);

  // Use the specific poster at posterIndex
  const affiches = film.affiches || [];
  const poster = affiches[posterIndex] || affiches[0] || {};
  const src = poster.affiche_w500 || poster.affiche_original || getMatchingPosterUrl(film);
  const resolvedKey = posterKey || getPosterKey(filmId, posterIndex);
  const year = film.date_sortie ? new Date(film.date_sortie).getFullYear() : '';
  
  const actionButton = isLikesGrid ? `
    <button class="card-fav-btn active" aria-label="Retirer des favoris" title="Retirer des favoris" tabindex="-1">
      <svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" width="13" height="13">
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
      </svg>
    </button>
  ` : `
    <button class="card-col-btn active" aria-label="Retirer de la collection" title="Retirer de la collection" tabindex="-1">
      <svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" width="13" height="13">
        <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
      </svg>
    </button>
  `;
  
  card.innerHTML = `
    ${src
      ? `<img class="card-poster" data-palette="${esc((poster.palette || []).map(p => p.hex).join(','))}" src="${esc(src)}" alt="${esc(film.titre||'Affiche')}" loading="lazy" decoding="async" />`
      : `<div class="card-poster-placeholder">◻</div>`
    }
    ${actionButton}
    <div class="card-overlay" aria-hidden="true">
      <div class="card-title">${esc(film.titre || film.titre_original || '')}</div>
      <div class="card-meta">${(() => {
        const typeBadge = film.est_anime ? (t('badge_anime') || 'Animé') : (film.est_serie ? (t('badge_tv') || 'Série') : '');
        const author = (film.est_serie ? (film.createur || film.realisateur) : film.realisateur) || '';
        const metaList = [];
        if (typeBadge) metaList.push(typeBadge);
        if (author) metaList.push(author);
        if (year) metaList.push(year);
        if (film.est_serie) {
          const sCount = film.nombre_saisons || film.nb_saisons || (film.saisons ? film.saisons.length : 0);
          if (sCount > 0) metaList.push(`${sCount} ${sCount > 1 ? (t('seasons_plural') || 'saisons') : (t('season_singular') || 'saison')}`);
        }
        return metaList.join(' · ');
      })()}</div>
    </div>
  `;
  
  card.addEventListener('click', () => openModal(film, posterIndex));
  card.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openModal(film, posterIndex); }
  });
  
  if (isLikesGrid) {
    card.querySelector('.card-fav-btn').addEventListener('click', e => {
      e.stopPropagation();
      toggleFavorite(resolvedKey);
    });
  } else {
    card.querySelector('.card-col-btn').addEventListener('click', e => {
      e.stopPropagation();
      removePosterFromCollection(resolvedKey, colId);
    });
  }
  
  return card;
}

// TOGGLE FAVORITE
function toggleFavorite(posterKey) {
  const isRemoving = state.favorites.has(posterKey);
  if (isRemoving) {
    state.favorites.delete(posterKey);
    showToast(t('profile_toast_fav_removed'));
  } else {
    state.favorites.add(posterKey);
    showToast(t('profile_toast_fav_added'));
  }
  
  localStorage.setItem('cinechroma_favorites', JSON.stringify([...state.favorites]));
  if (enLigne(posterKey)) {
    (isRemoving ? CCAuth.retirerFavori(posterKey) : CCAuth.ajouterFavori(posterKey)).catch(erreurSynchro);
  }
  
  // Re-sync view
  syncSidebarInfo();
  if (state.activeTab === 'likes') {
    renderLikesTab();
  }
  
  // Update details modal button if open
  if (state.modalFilm) {
    const currentFilmId = getFilmId(state.modalFilm);
    const currentKey = getPosterKey(currentFilmId, state.modalPosterIndex);
    const currentFav = state.favorites.has(currentKey);
    dom.modalLikeBtn.classList.toggle('active-like', currentFav);
    dom.modalLikeBtn.querySelector('svg').setAttribute('fill', currentFav ? 'currentColor' : 'none');
  }
}

// REMOVE POSTER FROM A COLLECTION
function removePosterFromCollection(posterKey, colId) {
  const col = state.collections.find(c => c.id === colId);
  if (!col || !col.posterKeys) return;
  
  col.posterKeys = col.posterKeys.filter(k => k !== posterKey);
  localStorage.setItem('cinechroma_collections', JSON.stringify(state.collections));
  if (enLigne(posterKey)) CCAuth.retirerDeCollection(colId, posterKey).catch(erreurSynchro);
  showToast(t('profile_toast_col_removed'));
  
  // Re-render collection detail
  renderCollectionDetails(colId);
}

// DELETE COLLECTION
function handleDeleteCollection(colId) {
  const col = state.collections.find(c => c.id === colId);
  if (!col) return;
  
  const confirmMsg = t('profile_confirm_delete_col').replace('{name}', col.title);
  if (confirm(confirmMsg)) {
    state.collections = state.collections.filter(c => c.id !== colId);
    localStorage.setItem('cinechroma_collections', JSON.stringify(state.collections));
    if (state.user) CCAuth.supprimerCollection(colId).catch(erreurSynchro);
    showToast(t('profile_toast_col_deleted'));
    
    syncSidebarInfo();
    showCollectionsList();
  }
}

// EDIT PROFILE MODAL ACTIONS
function openEditProfileModal() {
  if (!state.user) return;
  
  dom.editProfileUsername.value = state.user.username;
  dom.editProfileEmail.value = state.user.email;
  dom.editProfileName.value = state.user.name || '';
  dom.editProfileAge.value = state.user.age || '';
  $('#edit-profile-error').hidden = true;
  dom.editProfileCustomAvatar.value = state.user.avatar && !state.user.avatar.startsWith('data:') ? state.user.avatar : '';
  
  state.selectedAvatarToEdit = state.user.avatar;
  renderPresetAvatarsGrid();
  
  dom.editProfileModal.removeAttribute('hidden');
}

function closeEditProfileModal() {
  dom.editProfileModal.setAttribute('hidden', '');
}

function renderPresetAvatarsGrid() {
  dom.editProfileAvatarGrid.innerHTML = '';
  PRESET_AVATARS.forEach((src, i) => {
    const box = document.createElement('div');
    box.className = `avatar-preset-item${state.selectedAvatarToEdit === src ? ' active' : ''}`;
    box.innerHTML = `<img src="${src}" alt="Avatar ${i+1}" />`;
    box.addEventListener('click', () => {
      state.selectedAvatarToEdit = src;
      dom.editProfileCustomAvatar.value = ''; // Clear custom input
      $$('.avatar-preset-item').forEach(el => el.classList.remove('active'));
      box.classList.add('active');
    });
    dom.editProfileAvatarGrid.appendChild(box);
  });
}

async function handleSaveProfile(e) {
  e.preventDefault();
  
  const username = dom.editProfileUsername.value.trim();
  const email = dom.editProfileEmail.value.trim();
  const name = dom.editProfileName.value.trim();
  const ageVal = dom.editProfileAge.value.trim();
  const customAvatar = dom.editProfileCustomAvatar.value.trim();
  
  if (!username || !email) return;
  
  let finalAvatar = state.selectedAvatarToEdit || PRESET_AVATARS[0];
  if (customAvatar) {
    finalAvatar = customAvatar;
  }
  
  const erreur = $('#edit-profile-error');
  const btn = dom.editProfileForm.querySelector('.auth-submit-btn');
  erreur.hidden = true;
  btn.disabled = true;
  try {
    const ancienEmail = state.user.email;
    await CCAuth.majProfil({ pseudo: username, nom: name, age: ageVal ? parseInt(ageVal, 10) : null, avatar: finalAvatar });
    if (email.toLowerCase() !== String(ancienEmail).toLowerCase()) {
      await CCAuth.changerEmail(email);
      showToast(t('auth_email_change_sent'));
    } else {
      showToast(t('profile_toast_saved'));
    }
    rechargerCompte();
    syncSidebarInfo();
    closeEditProfileModal();
  } catch (err) {
    erreur.textContent = CCAuth.message(err);
    erreur.hidden = false;
  } finally {
    btn.disabled = false;
  }
}

// CREATE / EDIT COLLECTION MODAL
function openColModal(colId = null) {
  if (colId) {
    // Edit collection state
    const col = state.collections.find(c => c.id === colId);
    if (!col) return;
    
    dom.colModalTitle.textContent = t('profile_btn_edit_col') + ' ' + t('poster_style');
    dom.colTitle.value = col.title;
    dom.colDesc.value = col.desc || '';
    dom.colSubmitBtn.textContent = t('profile_save_btn');
    state.activeCollectionId = colId;
  } else {
    // Create new collection state
    dom.colModalTitle.textContent = t('new_collection');
    dom.colTitle.value = '';
    dom.colDesc.value = '';
    dom.colSubmitBtn.textContent = t('create_collection_btn');
  }
  
  dom.createCollectionModal.removeAttribute('hidden');
}

function closeColModal() {
  dom.createCollectionModal.setAttribute('hidden', '');
}

async function handleColFormSubmit(e) {
  e.preventDefault();
  
  const title = dom.colTitle.value.trim();
  const desc = dom.colDesc.value.trim();
  if (!title) return;
  
  if ((dom.colSubmitBtn.textContent === t('profile_save_btn') || dom.colSubmitBtn.textContent === "Enregistrer") && state.activeCollectionId) {
    // Save modifications
    const col = state.collections.find(c => c.id === state.activeCollectionId);
    if (col) {
      col.title = title;
      col.desc = desc;
      localStorage.setItem('cinechroma_collections', JSON.stringify(state.collections));
      if (state.user) CCAuth.majCollection(col.id, title, desc).catch(erreurSynchro);
      showToast(t('profile_toast_col_updated'));
      
      closeColModal();
      renderCollectionDetails(state.activeCollectionId);
    }
  } else {
    // Create new collection
    let newCol = { id: 'col_' + Date.now(), title, desc, posterKeys: [] };
    if (state.user) {
      try { newCol = await CCAuth.creerCollection(title, desc); }
      catch (err) { showToast(CCAuth.message(err)); return; }
    }
    
    state.collections.push(newCol);
    localStorage.setItem('cinechroma_collections', JSON.stringify(state.collections));
    showToast(t('profile_toast_col_created'));
    
    closeColModal();
    syncSidebarInfo();
    showCollectionsList();
  }
}

// ADD POSTER TO COLLECTION CHOOSER MODAL
function openCollectionChooser(film, posterIndex) {
  state.chooserFilm = film;
  state.chooserPosterIndex = (posterIndex !== undefined) ? posterIndex : state.modalPosterIndex;
  const posterKey = getPosterKey(getFilmId(film), state.chooserPosterIndex);
  
  dom.chooserCollectionsList.innerHTML = '';
  
  if (state.collections.length === 0) {
    dom.chooserCollectionsList.innerHTML = `<div style="text-align:center;padding:12px;color:var(--text-3);font-size:0.78rem;">${t('profile_toast_empty_cols')}</div>`;
  } else {
    state.collections.forEach(col => {
      if (!col.posterKeys) col.posterKeys = [];
      const inCol = col.posterKeys.includes(posterKey);
      const row = document.createElement('div');
      row.className = `chooser-col-row${inCol ? ' active' : ''}`;
      row.innerHTML = `
        <span class="chooser-col-name">${esc(col.title)}</span>
        <svg viewBox="0 0 24 24" fill="${inCol ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" width="14" height="14" class="chooser-col-check">
          <polyline points="20 6 9 17 4 12"/>
        </svg>
      `;
      row.addEventListener('click', () => {
        togglePosterInCollection(posterKey, col.id);
        const active = col.posterKeys.includes(posterKey);
        row.classList.toggle('active', active);
        row.querySelector('svg').setAttribute('fill', active ? 'currentColor' : 'none');
      });
      
      dom.chooserCollectionsList.appendChild(row);
    });
  }
  
  dom.collectionChooserModal.removeAttribute('hidden');
}

function closeChooserModal() {
  dom.collectionChooserModal.setAttribute('hidden', '');
  state.chooserFilm = null;
}

function togglePosterInCollection(posterKey, colId) {
  const col = state.collections.find(c => c.id === colId);
  if (!col) return;
  
  if (!col.posterKeys) col.posterKeys = [];
  
  const idx = col.posterKeys.indexOf(posterKey);
  if (idx === -1) {
    col.posterKeys.push(posterKey);
    const addedMsg = t('profile_toast_col_added_to').replace('{name}', col.title);
    showToast(addedMsg);
  } else {
    col.posterKeys.splice(idx, 1);
    const removedMsg = t('profile_toast_col_removed_from').replace('{name}', col.title);
    showToast(removedMsg);
  }
  
  localStorage.setItem('cinechroma_collections', JSON.stringify(state.collections));
  if (enLigne(posterKey)) {
    (idx === -1 ? CCAuth.ajouterACollection(colId, posterKey) : CCAuth.retirerDeCollection(colId, posterKey))
      .catch(erreurSynchro);
  }
  
  // Re-sync UI
  syncSidebarInfo();
  if (state.activeTab === 'collections') {
    if (state.activeCollectionId === colId) {
      renderCollectionDetails(colId);
    } else {
      renderCollectionsTab();
    }
  }
  
  // Sync col button in modal if open
  if (state.modalFilm) {
    const filmId = getFilmId(state.modalFilm);
    const isCol = afficheEnCollection(getPosterKey(filmId, state.modalPosterIndex));
    dom.modalColBtn.classList.toggle('active-col', isCol);
    dom.modalColBtn.querySelector('svg').setAttribute('fill', isCol ? 'currentColor' : 'none');
  }
}


/* ============================================================
   FILM DETAILS MODAL (Duplicate features from app.js)
 ============================================================ */
function openModal(film, startingPosterIndex = 0) {
  state.modalFilm = film;
  state.modalPosterIndex = startingPosterIndex;
  populateModal(film, startingPosterIndex);
  
  const container = dom.filmModal.querySelector('.modal-container');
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
  
  dom.filmModal.removeAttribute('hidden');
  document.body.style.overflow = 'hidden';
  
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      dom.filmModal.classList.add('modal-visible');
    });
  });
  
  setTimeout(() => dom.modalClose.focus(), 80);
}

function closeModal() {
  dom.filmModal.classList.remove('modal-visible');
  document.body.style.overflow = '';
  
  setTimeout(() => {
    dom.filmModal.setAttribute('hidden', '');
    dom.filmModal.style.removeProperty('--modal-glow-color');
    state.modalFilm = null;
  }, 300);
}

function populateModal(film, startingPosterIndex = 0) {
  updateModalPoster(film, startingPosterIndex);

  // Poster Thumbnails
  dom.modalPosterSelector.innerHTML = '';
  const affiches = film.affiches || [];
  if (affiches.length > 1) {
    affiches.forEach((a, i) => {
      const src = a.affiche_w500 || a.affiche_original;
      if (!src) return;
      const img = document.createElement('img');
      img.src = src; img.alt = `Affiche ${i+1}`;
      img.className = `poster-thumb${i === startingPosterIndex ? ' active' : ''}`;
      img.loading = 'lazy';
      img.addEventListener('click', () => {
        state.modalPosterIndex = i;
        updateModalPoster(film, i);
        $$('.poster-thumb').forEach(t => t.classList.remove('active'));
        img.classList.add('active');
        // Refresh like/col buttons for new poster
        const currentFilmId = getFilmId(film);
        const currentKey = getPosterKey(currentFilmId, i);

        dom.modalLikeBtn.classList.toggle('active-like', state.favorites.has(currentKey));
        dom.modalLikeBtn.querySelector('svg').setAttribute('fill', state.favorites.has(currentKey) ? 'currentColor' : 'none');
        dom.modalLikeBtn.onclick = (e) => { e.preventDefault(); toggleFavorite(currentKey); };
        const currentCol = afficheEnCollection(currentKey);
        dom.modalColBtn.classList.toggle('active-col', currentCol);
        dom.modalColBtn.querySelector('svg').setAttribute('fill', currentCol ? 'currentColor' : 'none');
        dom.modalColBtn.onclick = (e) => { e.preventDefault(); openCollectionChooser(film, i); };
      });
      dom.modalPosterSelector.appendChild(img);
    });
  }

  // Action Buttons Binding
  dom.modalDownloadBtn.onclick = (e) => {
    e.preventDefault();
    downloadPosterImage(film);
  };

  dom.modalShareCardBtn.onclick = (e) => {
    e.preventDefault();
    shareCardImage(film);
  };

  const filmId = getFilmId(film);
  const currentPosterKey = getPosterKey(filmId, startingPosterIndex);

  const isFav = state.favorites.has(currentPosterKey);
  const isCol = afficheEnCollection(currentPosterKey);
  
  dom.modalLikeBtn.classList.toggle('active-like', isFav);
  dom.modalLikeBtn.querySelector('svg').setAttribute('fill', isFav ? 'currentColor' : 'none');
  dom.modalLikeBtn.onclick = (e) => {
    e.preventDefault();
    toggleFavorite(getPosterKey(filmId, state.modalPosterIndex));
  };

  dom.modalColBtn.classList.toggle('active-col', isCol);
  dom.modalColBtn.querySelector('svg').setAttribute('fill', isCol ? 'currentColor' : 'none');
  dom.modalColBtn.onclick = (e) => {
    e.preventDefault();
    openCollectionChooser(film, state.modalPosterIndex);
  };

  if (film.bande_annonce_url) {
    dom.modalTrailerBtn.href = film.bande_annonce_url;
    dom.modalTrailerBtn.removeAttribute('hidden');
  } else {
    dom.modalTrailerBtn.setAttribute('hidden', '');
  }

  renderModalPalette(getFirstPalette(film));

  if (film.certification) {
    dom.modalCertification.textContent = film.certification;
    dom.modalCertification.removeAttribute('hidden');
  } else {
    dom.modalCertification.setAttribute('hidden', '');
  }

  const typeBadgeKey = film.est_anime ? 'badge_anime' : (film.est_serie ? 'badge_tv' : 'badge_movie');
  const typeBadgeHtml = `<span class="genre-tag genre-tag--format">${esc(t(typeBadgeKey) || (film.est_anime ? 'Anime' : (film.est_serie ? 'Série' : 'Film')))}</span>`;

  dom.modalGenres.innerHTML = typeBadgeHtml + (film.genres || [])
    .map(g => `<span class="genre-tag">${esc(translateGenre(g, state.lang))}</span>`).join('');

  dom.modalTitle.textContent = film.titre || film.titre_original || t('profile_unknown_title');
  dom.modalOriginalTitle.textContent =
    film.titre_original && film.titre_original !== film.titre ? film.titre_original : '';

  const r = film.note_moyenne || 0;
  dom.modalStars.innerHTML = starsHtml(r);
  dom.modalRating.textContent = r ? r.toFixed(1) : 'N/A';
  dom.modalPopularity.textContent = film.popularite ? Math.round(film.popularite).toLocaleString(state.lang === 'ja' ? 'ja-JP' : state.lang === 'en' ? 'en-US' : 'fr-FR') : 'N/A';
  dom.modalDirector.textContent = (film.est_serie ? (film.createur || film.realisateur) : film.realisateur) || t('profile_unknown_director');
  dom.modalDate.textContent     = formatDate(film.date_sortie);
  
  const runtimeMin = film.duree_minutes || film.duree_min;
  const langCode   = film.langue_origine || film.langue_originale || '';
  
  dom.modalRuntime.textContent  = formatRuntime(runtimeMin);
  dom.modalLanguage.textContent = langCode.toUpperCase() || 'N/A';
  dom.modalBudget.textContent   = formatCurrency(film.budget);
  dom.modalRevenue.textContent  = formatCurrency(film.revenue);

  // Translate summary based on active language
  let summary = '';
  if (state.lang === 'ja') {
    summary = film.resume_ja || film.resume_en || film.resume_fr || t('profile_summary_no_available');
  } else if (state.lang === 'en') {
    summary = film.resume_en || film.resume_fr || t('profile_summary_no_available');
  } else {
    summary = film.resume_fr || film.resume_en || t('profile_summary_no_available');
  }
  dom.modalSummary.textContent = summary;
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
      
      const posterCol = $('.modal-poster-col');
      if (posterCol) {
        posterCol.style.setProperty('--poster-glow', hexToRgba(cleanHex, 0.85));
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
    dom.modalPosterImg.src = src;
    dom.modalPosterImg.alt = `${film.titre||'Affiche'} — ${idx+1}`;
  }
  if (a.palette?.length) renderModalPalette(a.palette);
  updateModalAmbientGlowColor(film, idx);
}

function renderModalPalette(palette) {
  dom.modalPalette.innerHTML = '';
  if (!palette || !Array.isArray(palette)) return;
  palette.forEach(color => {
    const dot = document.createElement('button');
    dot.className = 'modal-palette-dot';
    const rawHex = typeof color === 'string' ? color : (color?.hex || '');
    if (!rawHex) return;
    const hex = rawHex.startsWith('#') ? rawHex : `#${rawHex}`;
    const weight = typeof color === 'object' && color.weight ? ` (${Math.round(color.weight)}%)` : '';
    dot.style.backgroundColor = hex;
    dot.title = `${hex}${weight}`;
    
    // Redirect on click: return to gallery with active color filter!
    dot.addEventListener('click', () => {
      closeModal();
      window.location.href = `./?colors=${hex.replace('#','')}`;
    });
    
    dom.modalPalette.appendChild(dot);
  });
}

// Download poster
function downloadPosterImage(film) {
  const affiches = film.affiches || [];
  const currentPoster = affiches[state.modalPosterIndex] || affiches[0] || {};
  const src = currentPoster.affiche_original || currentPoster.affiche_w500;

  if (!src) return;

  showToast("Téléchargement de l'affiche...");

  fetch(src)
    .then(res => res.blob())
    .then(blob => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const filename = `${(film.titre || 'affiche').toLowerCase().replace(/[^a-z0-9]/g, '_')}_poster.jpg`;
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    })
    .catch(err => {
      console.error(err);
      window.open(src, '_blank');
      showToast("Téléchargement direct échoué (clic droit pour enregistrer)");
    });
}

// Share Card
async function shareCardImage(film) {
  showToast('Génération de la carte...');
  
  try {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = 1080;
    canvas.height = 1350;

    ctx.fillStyle = '#0B0B0E';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const affiches = film.affiches || [];
    const currentPoster = affiches[state.modalPosterIndex] || affiches[0] || {};
    const src = currentPoster.affiche_original || currentPoster.affiche_w500;

    if (src) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = () => reject(new Error('CORS Error'));
        const sep = src.includes('?') ? '&' : '?';
        img.src = src + sep + 'cb=' + Date.now();
      });

      const dy = 70;
      const imgHeight = 660;
      const imgWidth = (img.naturalWidth / img.naturalHeight) * imgHeight;
      const dx = (1080 - imgWidth) / 2;

      ctx.save();
      ctx.beginPath();
      if (ctx.roundRect) {
        ctx.roundRect(dx, dy, imgWidth, imgHeight, 16);
      } else {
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

      const textStartY = dy + imgHeight + 40;
      ctx.textAlign = 'center';
      
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 44px "Plus Jakarta Sans", sans-serif';
      const title = (film.titre || film.titre_original || 'FILM').toUpperCase();
      ctx.fillText(title, 540, textStartY + 44);

      ctx.fillStyle = '#8E8E93';
      ctx.font = '22px "Plus Jakarta Sans", sans-serif';
      const director = (film.realisateur || 'INCONNU').toUpperCase();
      const year = film.date_sortie ? new Date(film.date_sortie).getFullYear() : '';
      ctx.fillText(`${director}  •  ${year}`, 540, textStartY + 44 + 35);

      const palette = currentPoster.palette || [];
      const swatchWidth = 140;
      const swatchHeight = 70;
      const gap = 16;
      const totalWidth = (palette.length * swatchWidth) + ((palette.length - 1) * gap);
      const startX = (1080 - totalWidth) / 2;
      const swatchY = textStartY + 44 + 35 + 80;

      palette.forEach((color, i) => {
        const x = startX + (i * (swatchWidth + gap));
        const hex = color.hex.startsWith('#') ? color.hex : `#${hex}`;
        
        ctx.fillStyle = hex;
        ctx.save();
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(x, swatchY, swatchWidth, swatchHeight, 10);
        ctx.fill();
        ctx.restore();

        ctx.fillStyle = '#FFFFFF';
        ctx.font = '20px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(`${Math.round(color.weight)}%`, x + (swatchWidth / 2), swatchY + swatchHeight + 35);
      });

      // Brand sign
      ctx.fillStyle = '#E50914';
      ctx.font = 'bold 24px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('CINECHROMA', 540, 1260);
    }

    const dataUrl = canvas.toDataURL('image/jpeg', 0.95);
    const blob = await (await fetch(dataUrl)).blob();
    const file = new File([blob], 'cinechroma_card.jpg', { type: 'image/jpeg' });
    
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({
        files: [file],
        title: film.titre || 'CineChroma Card',
        text: `Découvrez la signature chromatique de ${film.titre} sur CineChroma !`
      });
    } else {
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `${(film.titre || 'affiche').toLowerCase().replace(/[^a-z0-9]/g, '_')}_card.jpg`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      showToast("Partage impossible : carte téléchargée localement.");
    }
  } catch (err) {
    console.error('Failed to share card:', err);
    showToast("Erreur de génération de l'image.");
  }
}


/* ============================================================
   HELPERS
 ============================================================ */
// Clé d'une œuvre : « movie_123 » (type + id TMDb), comme app.js et la base en ligne.
function getFilmId(film) {
  if (film && film.id && film.type_media) return `${film.type_media}_${film.id}`;
  const t = (film.titre || film.titre_original || 'x').toLowerCase().replace(/[^a-z0-9]/g,'_');
  return `${t}_${film.date_sortie||'?'}`;
}
// Anciennes clés (titre + date, une par langue), pour convertir les favoris d'avant.
function ancienIdsFilm(film) {
  return [film.titre, film.titre_en, film.titre_ja, film.titre_original].filter(Boolean)
    .map(x => `${x.toLowerCase().replace(/[^a-z0-9]/g,'_')}_${film.date_sortie||'?'}`);
}

// Poster-level key helpers
// Une affiche (pas l'œuvre) est-elle dans au moins une collection ?
function afficheEnCollection(posterKey) {
  return state.collections.some(c => c.posterKeys && c.posterKeys.includes(posterKey));
}

function getPosterKey(filmId, posterIndex) {
  return `${filmId}:${posterIndex}`;
}
function parsePosterKey(key) {
  const parts = String(key).split(':');
  const posterIndex = Number(parts[parts.length - 1]);
  const filmId = parts.slice(0, -1).join(':');
  return { filmId, posterIndex: isNaN(posterIndex) ? 0 : posterIndex };
}

function migrateLegacyFavorites() {
  const raw = safeGetJSON('cinechroma_favorites', []);
  const migrated = raw.map(v => {
    const s = String(v);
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

function getMatchingPosterUrl(film) {
  if (!film.affiches || !film.affiches.length) return null;
  const defaultPoster = film.affiches[0];
  return defaultPoster.affiche_w500 || defaultPoster.affiche_original || null;
}

function getFirstPalette(film) {
  if (film.affiches && film.affiches.length && film.affiches[0].palette) {
    return film.affiches[0].palette;
  }
  return [];
}

function hexToRgba(hex, alpha = 0.2) {
  hex = hex.replace('#', '');
  if (hex.length === 3) {
    hex = hex[0]+hex[0]+hex[1]+hex[1]+hex[2]+hex[2];
  }
  const r = parseInt(hex.substring(0, 2), 16) || 0;
  const g = parseInt(hex.substring(2, 4), 16) || 0;
  const b = parseInt(hex.substring(4, 6), 16) || 0;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function esc(s) {
  if (!s) return '';
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function starsHtml(rating) {
  const full = Math.floor(rating / 2);
  const half = (rating % 2) >= 1 ? 1 : 0;
  const empty = 5 - full - half;
  
  let html = '';
  for (let i = 0; i < full; i++) html += '★';
  if (half) html += '½';
  for (let i = 0; i < empty; i++) html += '☆';
  return html;
}

function formatDate(dateStr) {
  if (!dateStr) return 'N/A';
  try {
    const d = new Date(dateStr);
    const locale = state.lang === 'ja' ? 'ja-JP' : state.lang === 'en' ? 'en-US' : 'fr-FR';
    return d.toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' });
  } catch(e) {
    return dateStr;
  }
}

function formatRuntime(runtime) {
  if (!runtime) return 'N/A';
  const hrs = Math.floor(runtime / 60);
  const mins = runtime % 60;
  if (state.lang === 'ja') {
    return hrs > 0 ? `${hrs}時間 ${mins}分` : `${mins}分`;
  } else if (state.lang === 'en') {
    return hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
  } else {
    return hrs > 0 ? `${hrs}h ${mins}min` : `${mins}min`;
  }
}

function formatCurrency(val) {
  if (!val) return 'N/A';
  const currencyCode = state.lang === 'ja' ? 'JPY' : 'USD';
  return new Intl.NumberFormat(state.lang === 'ja' ? 'ja-JP' : 'en-US', {
    style: 'currency',
    currency: currencyCode,
    maximumFractionDigits: 0
  }).format(val);
}

// Custom Toast Manager
let toastTimeout;
function showToast(msg) {
  if (!dom.toast) return;
  dom.toast.textContent = msg;
  dom.toast.classList.add('show');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => dom.toast.classList.remove('show'), 3000);
}

// Kickstart
document.addEventListener('DOMContentLoaded', init);
})();

async function fetchJsonSequential(urls, tries = 3) {
  // Un fichier après l'autre, 3 essais chacun (certaines connexions coupent
  // plusieurs gros téléchargements simultanés : ERR_CONNECTION_RESET).
  const out = [];
  for (const url of urls) {
    let lastErr = null, data = null;
    for (let attempt = 1; attempt <= tries && data === null; attempt++) {
      try {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status} sur ${res.url}`);
        data = await res.json();
      } catch (err) {
        lastErr = err;
        if (attempt < tries) await new Promise(r => setTimeout(r, 400 * attempt));
      }
    }
    if (data === null) throw lastErr;
    out.push(data);
  }
  return out;
}
