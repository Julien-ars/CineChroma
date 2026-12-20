/**
 * CineChroma — propositions sous la barre de recherche
 * - aide à la frappe : titres et réalisateurs qui complètent le texte ; un choix remplit la barre
 *   et met à jour la galerie (pas de fiche ouverte : le site sert à explorer les affiches) ;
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
    fr: { couleur: 'Couleur', serie: 'Série', anime: 'Animé', film: 'Film', realisateur: 'Réalisateur' },
    en: { couleur: 'Colour',  serie: 'Series', anime: 'Anime', film: 'Film', realisateur: 'Director' },
  };
  const txt = k => (TXT[state.lang] || TXT.fr)[k];

  let box, items = [], active = -1, seq = 0, ctrl = null, timer = null;
  let editing = false; // true entre la frappe et la recherche lancée (ou la sortie de la barre)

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
    input.addEventListener('blur', () => setTimeout(() => {
      close();
      // sortie de la barre : la galerie suit déjà le texte, le bouton redevient « Couleur »
      if (document.activeElement !== input) { editing = false; updateTrigger(); }
    }, 120));
    // garder le focus dans le champ pendant le clic sur une proposition
    box.addEventListener('mousedown', e => e.preventDefault());
    box.addEventListener('click', e => {
      const el = e.target.closest('.suggest-item');
      if (el) choose(+el.dataset.i);
    });

    // Le bouton « Couleur » devient « Rechercher » pendant la frappe seulement,
    // puis redevient « Couleur » une fois la recherche faite : on peut alors ajouter
    // une couleur à la recherche texte
    const btn = dom.colorPickerTrigger;
    input.addEventListener('input', () => { editing = true; updateTrigger(); });
    // le clic sur « Rechercher » ne doit pas faire sortir de la barre avant d'être reçu
    btn.addEventListener('mousedown', e => { if (btn.classList.contains('is-search')) e.preventDefault(); });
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
    const on = editing && dom.searchInput.value.trim().length > 0;
    if (btn.classList.contains('is-search') === on) return;
    btn.classList.toggle('is-search', on);
    const label = t(on ? 'search_go' : 'pick_color_btn_title');
    btn.setAttribute('aria-label', label);
    btn.setAttribute('title', label);
  }

  // Lancer tout de suite la recherche tapée et montrer les résultats
  function submit() {
    editing = false;
    updateTrigger();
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

  // Réalisateurs des œuvres trouvées dont le nom correspond au texte tapé
  function directorMatches(films, q) {
    const tokens = q.split(/\s+/).filter(Boolean);
    const seen = new Map();
    for (const f of films) {
      const noms = `${f.realisateur || ''},${f.createur || ''}`.split(',').map(x => x.trim()).filter(Boolean);
      for (const nom of noms) {
        const words = normalizeStr(nom).split(/\s+/);
        if (!seen.has(nom) && tokens.every(tk => words.some(w => w.startsWith(tk)))) seen.set(nom, { kind: 'text', text: nom, tag: txt('realisateur') });
      }
    }
    return [...seen.values()];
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
          { p_texte: q, p_tri: 'popularity', p_limite: 12 }, { signal: ctrl.signal, tries: 1 });
        films = data.oeuvres;
      } else {
        const tokens = q.split(/\s+/).filter(Boolean);
        films = sortFilms(state.allFilms.filter(f => {
          const words = normalizeStr(`${f.titre || ''} ${f.titre_original || ''} ${f.realisateur || ''}`).split(/\s+/);
          return tokens.every(tk => fuzzyMatch(tk, words));
        }), 'popularity').slice(0, 12);
      }
    } catch (err) {
      if (err.name === 'AbortError') return;
      films = []; // sans propositions, la galerie filtre quand même
    }
    if (n !== seq || document.activeElement !== dom.searchInput) return;
    // Titres : seulement ceux qui contiennent vraiment le texte tapé (pas les œuvres
    // trouvées par leur réalisateur), sans doublon
    const titres = [], vus = new Set();
    for (const f of films) {
      const t = title(f);
      const k = normalizeStr(t);
      const mots = k.split(/[^a-z0-9]+/);
      if (!t || vus.has(k) || !q.split(/\s+/).every(tk => mots.some(m => m.startsWith(tk)))) continue;
      vus.add(k);
      titres.push({ kind: 'text', text: t, tag: f.est_anime ? txt('anime') : (f.est_serie ? txt('serie') : txt('film')) });
    }
    // d'abord les titres qui contiennent le texte tapé tel quel, en début de mot (ordre de popularité gardé)
    const exact = t => (' ' + normalizeStr(t.text)).includes(' ' + q);
    titres.sort((a, b) => exact(b) - exact(a));
    items = [...colors, ...directorMatches(films, q).slice(0, 2), ...titres].slice(0, MAX);
    render();
  }

  function title(f) {
    return (state.lang === 'ja' && f.titre_ja) || (state.lang === 'en' && f.titre_en) || f.titre || f.titre_original || '';
  }

  // Le début déjà tapé reste en clair, la suite (ce qu'on propose) est en gras
  function completion(text) {
    const typed = normalizeStr(dom.searchInput.value.trim());
    const norm = normalizeStr(text);
    const m = new RegExp('(^|[^a-z0-9])' + typed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).exec(norm);
    const at = m ? m.index + m[1].length : norm.indexOf(typed);
    if (!typed || at < 0 || norm.length !== text.length) return `<b>${esc(text)}</b>`;
    return `<b>${esc(text.slice(0, at))}</b>${esc(text.slice(at, at + typed.length))}<b>${esc(text.slice(at + typed.length))}</b>`;
  }

  const LOUPE = '<svg class="suggest-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>';

  function render() {
    active = -1;
    if (!items.length) { close(); return; }
    box.innerHTML = items.map((it, i) => {
      const color = it.kind === 'color';
      const text = color ? (state.lang === 'en' ? it.c.en : it.c.fr) : it.text;
      const icon = color ? `<span class="suggest-swatch" style="background:${it.c.hex}"></span>` : LOUPE;
      return `<div class="suggest-item" role="option" id="suggest-${i}" data-i="${i}">
        ${icon}<span class="suggest-title">${completion(text)}</span>
        <span class="suggest-tag">${esc(color ? txt('couleur') : it.tag)}</span></div>`;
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
    if (it.kind === 'text') {
      // Aide à la recherche : le texte complété va dans la barre et la galerie se met à jour
      dom.searchInput.value = it.text;
      updateTrigger();
      submit();
      return;
    }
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
