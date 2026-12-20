/**
 * CineChroma — propositions sous la barre de recherche
 * - titres les plus populaires qui correspondent au texte (serveur, ou fichiers en repli) ;
 * - nom de couleur tapé (« rouge », « blue »…) : proposition de chercher par cette couleur ;
 * - exemples qui changent dans la barre vide.
 * Utilise les fonctions globales d'app.js (state, dom, supabaseRpc, openModal…).
 */
(function () {
  'use strict';

  const MAX = 6;

  // Noms de couleur reconnus (sans accents, minuscules) → couleur cherchée
  const COLORS = [
    { hex: '#E50914', fr: 'Rouge',     en: 'Red',       noms: ['rouge', 'red'] },
    { hex: '#E07B1A', fr: 'Orange',    en: 'Orange',    noms: ['orange'] },
    { hex: '#F2C230', fr: 'Jaune',     en: 'Yellow',    noms: ['jaune', 'yellow'] },
    { hex: '#2E8B3E', fr: 'Vert',      en: 'Green',     noms: ['vert', 'green'] },
    { hex: '#0F7C8C', fr: 'Turquoise', en: 'Teal',      noms: ['turquoise', 'teal', 'cyan'] },
    { hex: '#1E4FC2', fr: 'Bleu',      en: 'Blue',      noms: ['bleu', 'blue'] },
    { hex: '#6E3CA8', fr: 'Violet',    en: 'Purple',    noms: ['violet', 'purple'] },
    { hex: '#E35C9A', fr: 'Rose',      en: 'Pink',      noms: ['rose', 'pink'] },
    { hex: '#6B4226', fr: 'Marron',    en: 'Brown',     noms: ['marron', 'brun', 'brown'] },
    { hex: '#D8C3A0', fr: 'Beige',     en: 'Beige',     noms: ['beige'] },
    { hex: '#C9A227', fr: 'Doré',      en: 'Gold',      noms: ['dore', 'or', 'gold'] },
    { hex: '#808080', fr: 'Gris',      en: 'Grey',      noms: ['gris', 'grey', 'gray'] },
    { hex: '#101010', fr: 'Noir',      en: 'Black',     noms: ['noir', 'black'] },
    { hex: '#F4F4F2', fr: 'Blanc',     en: 'White',     noms: ['blanc', 'white'] },
  ];

  // Exemples de la barre vide (chacun vérifié : il trouve bien l'œuvre ou la couleur)
  const EXEMPLES = {
    fr: ['Titre, réalisateur, couleur…', 'Essayez « Interstellar »', 'Essayez « Chihiro »',
         'Essayez « Nolan »', 'Essayez « rouge »', 'Essayez « Stranger Things »'],
    en: ['Title, director, colour…', 'Try “Interstellar”', 'Try “Inception”',
         'Try “Nolan”', 'Try “red”', 'Try “Stranger Things”'],
  };

  const TXT = {
    fr: { couleur: 'Chercher par couleur', serie: 'Série', anime: 'Animé', film: 'Film' },
    en: { couleur: 'Search by colour',     serie: 'Series', anime: 'Anime', film: 'Film' },
  };
  const txt = k => (TXT[state.lang] || TXT.fr)[k];

  let box, items = [], active = -1, seq = 0, ctrl = null, timer = null;

  function init() {
    const input = dom.searchInput;
    if (!input) return;
    box = document.createElement('div');
    box.id = 'search-suggest';
    box.setAttribute('role', 'listbox');
    box.hidden = true;
    input.closest('.search-container').appendChild(box);
    input.setAttribute('role', 'combobox');
    input.setAttribute('aria-autocomplete', 'list');
    input.setAttribute('aria-controls', 'search-suggest');
    input.setAttribute('aria-expanded', 'false');

    input.addEventListener('input', () => {
      clearTimeout(timer);
      timer = setTimeout(() => suggest(input.value), 140);
    });
    input.addEventListener('focus', () => { if (input.value.trim().length >= 2) suggest(input.value); });
    input.addEventListener('keydown', onKey);
    input.addEventListener('blur', () => setTimeout(close, 120));
    // garder le focus dans le champ pendant le clic sur une proposition
    box.addEventListener('mousedown', e => e.preventDefault());
    box.addEventListener('click', e => {
      const el = e.target.closest('.suggest-item');
      if (el) choose(+el.dataset.i);
    });

    // Le bouton « Couleur » devient « Rechercher » dès qu'il y a du texte
    const btn = dom.colorPickerTrigger;
    input.addEventListener('input', updateTrigger);
    btn.addEventListener('click', e => {
      if (!btn.classList.contains('is-search')) return;
      e.stopImmediatePropagation(); // n'ouvre pas le sélecteur de couleur
      submit();
    }, true);
    window.updateSearchTrigger = updateTrigger;
    updateTrigger();

    rotatePlaceholder();
  }

  function updateTrigger() {
    const btn = dom.colorPickerTrigger;
    if (!btn) return;
    const on = dom.searchInput.value.trim().length > 0;
    if (btn.classList.contains('is-search') === on) return;
    btn.classList.toggle('is-search', on);
    const label = t(on ? 'search_go' : 'pick_color_btn_title');
    btn.setAttribute('aria-label', label);
    btn.setAttribute('title', label);
  }

  // Lancer tout de suite la recherche tapée et montrer les résultats
  function submit() {
    close();
    clearTimeout(timer);
    seq++;
    const q = dom.searchInput.value.trim();
    dom.searchInput.blur();
    if (q !== state.searchQuery) {
      state.searchQuery = q;
      state.currentPage = 1;
      applyFiltersAndRender();
      updateURL();
    }
    const top = dom.filmGrid.getBoundingClientRect().top;
    if ((dom.landingHero && !dom.landingHero.hidden) || top > innerHeight * 0.6) {
      dom.filmGrid.scrollIntoView({ behavior: 'smooth' });
    }
  }

  function colorMatches(q) {
    if (!q) return [];
    return COLORS.filter(c => c.noms.some(n => n === q || (q.length >= 3 && n.startsWith(q))))
      .map(c => ({ kind: 'color', c }));
  }

  async function suggest(raw) {
    const q = normalizeStr(raw.trim()).slice(0, 100);
    const n = ++seq;
    ctrl?.abort();
    if (q.length < 2) { close(); return; }
    const colors = colorMatches(q);
    let films = [];
    try {
      if (state.remote) {
        ctrl = new AbortController();
        const data = await supabaseRpc('recherche',
          { p_texte: q, p_tri: 'popularity', p_limite: MAX }, { signal: ctrl.signal, tries: 1 });
        films = data.oeuvres.map(o => ({ kind: 'film', film: remoteFilm(o) }));
      } else {
        const tokens = q.split(/\s+/).filter(Boolean);
        const found = state.allFilms.filter(f => {
          const words = normalizeStr(`${f.titre || ''} ${f.titre_original || ''} ${f.realisateur || ''}`).split(/\s+/);
          return tokens.every(tk => fuzzyMatch(tk, words));
        });
        films = sortFilms(found, 'popularity').slice(0, MAX).map(film => ({ kind: 'film', film }));
      }
    } catch (err) {
      if (err.name === 'AbortError') return;
      films = []; // sans propositions de titres, la grille filtre quand même
    }
    if (n !== seq || document.activeElement !== dom.searchInput) return;
    items = [...colors, ...films].slice(0, MAX + 1);
    render();
  }

  function title(f) {
    return (state.lang === 'ja' && f.titre_ja) || (state.lang === 'en' && f.titre_en) || f.titre || f.titre_original || '';
  }

  function render() {
    active = -1;
    if (!items.length) { close(); return; }
    box.innerHTML = items.map((it, i) => {
      if (it.kind === 'color') {
        const nom = state.lang === 'en' ? it.c.en : it.c.fr;
        return `<div class="suggest-item suggest-color" role="option" id="suggest-${i}" data-i="${i}">
          <span class="suggest-swatch" style="background:${it.c.hex}"></span>
          <span class="suggest-text"><span class="suggest-title">${esc(nom)}</span>
          <span class="suggest-meta">${esc(txt('couleur'))}</span></span></div>`;
      }
      const f = it.film;
      const p = f._poster || (f.affiches || []).find(a => a && a.affiche_w500) || (f.affiches_globales || [])[0];
      const src = p && p.affiche_w500 ? p.affiche_w500.replace('/w500/', '/w92/') : '';
      const type = f.est_anime ? txt('anime') : (f.est_serie ? txt('serie') : txt('film'));
      const auteur = (f.est_serie ? (f.createur || f.realisateur) : f.realisateur) || '';
      const meta = [type, (f.date_sortie || '').slice(0, 4), auteur].filter(Boolean).join(' · ');
      return `<div class="suggest-item" role="option" id="suggest-${i}" data-i="${i}">
        <span class="suggest-thumb">${src ? `<img src="${esc(src)}" alt="" loading="lazy" decoding="async">` : ''}</span>
        <span class="suggest-text"><span class="suggest-title">${esc(title(f))}</span>
        <span class="suggest-meta">${esc(meta)}</span></span></div>`;
    }).join('');
    box.hidden = false;
    dom.searchInput.setAttribute('aria-expanded', 'true');
  }

  function close() {
    if (!box || box.hidden) return;
    box.hidden = true;
    active = -1;
    dom.searchInput.setAttribute('aria-expanded', 'false');
    dom.searchInput.removeAttribute('aria-activedescendant');
  }

  function highlight(i) {
    active = (i + items.length) % items.length;
    box.querySelectorAll('.suggest-item').forEach((el, k) => el.classList.toggle('is-active', k === active));
    dom.searchInput.setAttribute('aria-activedescendant', `suggest-${active}`);
  }

  function onKey(e) {
    if (box.hidden) {
      if (e.key === 'Enter') { e.preventDefault(); submit(); }
      return;
    }
    if (e.key === 'ArrowDown') { e.preventDefault(); highlight(active + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); highlight(active - 1); }
    else if (e.key === 'Escape') { close(); }
    else if (e.key === 'Enter') {
      e.preventDefault();
      if (active >= 0) choose(active);
      else submit();
    }
  }

  function choose(i) {
    const it = items[i];
    if (!it) return;
    close();
    clearTimeout(timer);
    seq++;
    dom.searchInput.blur();
    if (it.kind === 'film') { openModal(it.film, 0); return; }
    // Couleur : comme le bouton « Rechercher » du sélecteur, et le texte tapé est effacé
    dom.searchInput.value = '';
    state.searchQuery = '';
    state.activeColors = [it.c.hex];
    state.activePosterStyles = new Set(['textless', 'origine', 'monde']);
    state.sort = 'relevance';
    state.currentPage = 1;
    applyFiltersAndRender();
    updateURL();
    syncUIFromState();
    // comme les pastilles de l'accueil : descendre jusqu'aux résultats
    if (dom.landingHero && !dom.landingHero.hidden) dom.filmGrid.scrollIntoView({ behavior: 'smooth' });
  }

  // Exemples qui changent toutes les 4 s, seulement quand la barre est vide et inactive
  function rotatePlaceholder() {
    let k = 0;
    setInterval(() => {
      const input = dom.searchInput;
      const list = EXEMPLES[state.lang];
      if (!list || input.value || document.activeElement === input || document.hidden) return;
      k = (k + 1) % list.length;
      input.classList.add('placeholder-out');
      setTimeout(() => {
        input.placeholder = list[k];
        input.classList.remove('placeholder-out');
      }, 250);
    }, 4000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
