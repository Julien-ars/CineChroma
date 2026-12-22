/* ============================================================
   CineChroma — démonstrations de la page « À propos »
   1. « Essayez ici » : la vraie recherche du site (Supabase, fonction
      `recherche`), lancée seulement quand la section devient visible.
   2. « Sous le capot » : le calcul d'une affiche, avec les mêmes règles
      que app.js (ΔE CIE76 en LAB, 10 % de surface au moins).
   Les textes viennent de pages.js (t, state.lang).
============================================================ */
(function () {
  const SUPABASE_URL = 'https://fibqurmgmgrnxmzutihc.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_WCrbXRGra2ELND1PQ2YvAw_QaJCH52M';
  const IMG = 'https://image.tmdb.org/t/p/';
  const MIN_COUVERTURE = 10;   // = CONFIG.MIN_COLOR_COVERAGE (app.js) et la fonction SQL
  const TOL_DEFAUT = 30;       // = CONFIG.DEFAULT_THRESHOLD
  const MAX_COULEURS = 3;

  const lang = () => (window.state && state.lang) || 'fr';
  const loc = () => ({ fr: 'fr-FR', en: 'en-US', ja: 'ja-JP' }[lang()] || 'fr-FR');
  const tr = (k, vars = {}) => Object.entries(vars).reduce((s, [a, b]) => s.replace(`{${a}}`, b), t(k));
  const $ = s => document.querySelector(s);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const NUANCIER = ['#E50914', '#FF8C1A', '#F5C518', '#2E9E5B', '#0F7C8C', '#1E5EFF', '#6A3FB5', '#FF5FA2', '#EDE3D1', '#111111'];

  // Affiches sans texte de la base et leurs vraies palettes (films_part*.json, poids en %)
  const FILMS = [
    { t: 'Blade Runner 2049', y: 2017, img: 'qDA9qB1TW8NZozr2hyVoE84WnRh.jpg', p: [['#1c1a1a', 51.92], ['#da320a', 16.32], ['#795f47', 13.46], ['#88110b', 11.26], ['#73a6a6', 7.04]] },
    { t: 'In the Mood for Love', y: 2000, img: '8ziW8FLN8YcmH8U66CNZCLEUyzp.jpg', p: [['#0b040d', 60.11], ['#5f172f', 15.18], ['#9c2f33', 13.37], ['#cd6a3d', 7.84], ['#eab68e', 3.51]] },
    { t: 'Moonlight', y: 2016, img: 'qKnD8n5U7jYJGAC1ZNYDSvaOdDI.jpg', p: [['#36234c', 42.28], ['#747cab', 17.49], ['#70c2d2', 16.65], ['#205b77', 12.45], ['#94548e', 11.12]] },
    { t: 'The Grand Budapest Hotel', y: 2014, img: '2qgcDsowrHFPnseUg3AznQFp7um.jpg', p: [['#9d727b', 27.25], ['#bf9099', 22.25], ['#7b5962', 21.36], ['#e3a3a5', 18.88], ['#573e45', 10.27]] },
    { t: 'Mad Max : Fury Road', y: 2015, img: 'dJlitHyniEguSN9eZLZOBbPTKuo.jpg', p: [['#252c30', 26.06], ['#2f0e09', 22.53], ['#703f25', 19.5], ['#b18752', 19.48], ['#3a6665', 12.43]] },
    { t: 'Her', y: 2013, img: '8JSCh4eBOQMZRQIjeuJfVX10lBc.jpg', p: [['#b60132', 35.67], ['#b77f65', 24.47], ['#804837', 17.25], ['#2c1312', 13.64], ['#62121e', 8.97]] },
    { t: "Le Fabuleux Destin d'Amélie Poulain", y: 2001, img: 'bgWRWA4cSjMrBEGaJSrWxsItsXE.jpg', p: [['#090f14', 45.83], ['#d2c1b4', 23.76], ['#068146', 12.5], ['#7a6e60', 12.32], ['#9f1f26', 5.59]] },
    { t: 'Inception', y: 2010, img: 'frq4ygwcIMusECNv9rPBrvJwyxG.jpg', p: [['#02050b', 29.75], ['#255062', 22.94], ['#082438', 21.72], ['#5c8596', 16.03], ['#a0b7bf', 9.55]] },
  ];

  /* ── Couleurs : mêmes formules que app.js ── */
  const hexToRgb = h => { const m = /^#?([0-9a-f]{6})$/i.exec(h); if (!m) return null; const n = parseInt(m[1], 16); return { r: n >> 16 & 255, g: n >> 8 & 255, b: n & 255 }; };
  const lin = c => { const s = c / 255; return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); };
  function rgbToLab({ r, g, b }) {
    const rl = lin(r), gl = lin(g), bl = lin(b);
    let x = rl * 0.4124 + gl * 0.3576 + bl * 0.1805, y = rl * 0.2126 + gl * 0.7152 + bl * 0.0722, z = rl * 0.0193 + gl * 0.1192 + bl * 0.9505;
    x /= 0.9505; z /= 1.0890;
    const f = v => v > 0.008856 ? Math.cbrt(v) : (7.787 * v) + (16 / 116);
    const [fx, fy, fz] = [f(x), f(y), f(z)];
    return { L: 116 * fy - 16, a: 500 * (fx - fy), b: 200 * (fy - fz) };
  }
  function deltaE(h1, h2) {
    const a = rgbToLab(hexToRgb(h1)), b = rgbToLab(hexToRgb(h2));
    return Math.sqrt((a.L - b.L) ** 2 + (a.a - b.a) ** 2 + (a.b - b.b) ** 2);
  }
  const toHex = ({ r, g, b }) => '#' + [r, g, b].map(v => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();
  const fmt = (n, d = 0) => n.toLocaleString(loc(), { minimumFractionDigits: d, maximumFractionDigits: d });

  function swatch(hex, on, onClick, label) {
    const b = el('button', 'ab-swatch' + (on ? ' is-on' : ''));
    b.type = 'button';
    b.style.setProperty('--c', hex);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.setAttribute('aria-label', label || hex);
    b.title = hex.toUpperCase();
    b.addEventListener('click', onClick);
    return b;
  }

  /* ============================================================
     1. ESSAYEZ ICI
  ============================================================ */
  function initTry() {
    const root = $('#essayer');
    if (!root) return;
    const S = { colors: [], tol: TOL_DEFAUT, mode: 'and', ctrl: null, timer: null, started: false };

    const swRoot = $('#ab-try-swatches'), tolIn = $('#ab-try-tol'), tolVal = $('#ab-try-tol-val');
    const modeBox = $('#ab-try-mode'), status = $('#ab-try-status'), grid = $('#ab-try-grid');
    const urlCode = $('#ab-try-url'), allLink = $('#ab-try-all'), copyBtn = $('#ab-try-copy');

    function toggle(hex) {
      hex = hex.toUpperCase();
      const i = S.colors.indexOf(hex);
      if (i >= 0) S.colors.splice(i, 1);
      else { if (S.colors.length >= MAX_COULEURS) S.colors.shift(); S.colors.push(hex); }
      changed();
    }
    function renderSwatches() {
      swRoot.innerHTML = '';
      const liste = [...NUANCIER, ...S.colors.filter(c => !NUANCIER.includes(c))];
      liste.forEach(h => swRoot.appendChild(swatch(h, S.colors.includes(h), () => toggle(h))));
      modeBox.hidden = S.colors.length < 2;
      modeBox.querySelectorAll('button').forEach(b => b.classList.toggle('is-on', b.dataset.mode === S.mode));
    }
    function query() {
      const p = new URLSearchParams();
      if (S.colors.length) p.set('colors', S.colors.map(c => c.slice(1)).join(','));
      if (S.tol !== TOL_DEFAUT) p.set('tol', S.tol);
      if (S.mode === 'or' && S.colors.length > 1) p.set('mode', 'or');
      return p.toString().replace(/%2C/g, ',');
    }
    function renderURL() {
      const q = query();
      urlCode.textContent = 'cinechroma.fr/' + (q ? '?' + q : '');
      allLink.href = './' + (q ? '?' + q : '');
    }
    function changed() {
      renderSwatches(); renderURL();
      clearTimeout(S.timer);
      S.timer = setTimeout(search, 300);
    }
    function titre(o) {
      if (lang() === 'en') return o.titre_en || o.titre_original || o.titre;
      if (lang() === 'ja') return o.titre_ja || o.titre;
      return o.titre;
    }
    async function search(essai = 1) {
      if (S.ctrl) S.ctrl.abort();
      if (!S.colors.length) { status.textContent = tr('ab_try_choose'); grid.innerHTML = ''; return; }
      const ctrl = S.ctrl = new AbortController();
      status.textContent = tr('ab_try_loading');
      root.classList.add('is-loading');
      try {
        const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/recherche`, {
          method: 'POST', signal: ctrl.signal,
          headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' },
          body: JSON.stringify({ p_couleurs: S.colors.map(c => c.slice(1)), p_tolerance: S.tol, p_mode: S.mode, p_tri: 'relevance', p_limite: 12 }),
        });
        const data = await res.json();
        if (!res.ok || !data || !Array.isArray(data.oeuvres)) throw new Error('réponse');
        if (ctrl !== S.ctrl) return;
        render(data);
      } catch (e) {
        if (e.name === 'AbortError') return;
        if (essai < 2) return setTimeout(() => ctrl === S.ctrl && search(essai + 1), 700);   // 1re requête parfois lente (serveur froid)
        status.innerHTML = '';
        status.append(tr('ab_try_error') + ' ');
        const b = el('button', 'ab-chip'); b.type = 'button'; b.textContent = tr('ab_try_retry'); b.onclick = () => search();
        status.appendChild(b);
      } finally {
        if (ctrl === S.ctrl) root.classList.remove('is-loading');
      }
    }
    function render(data) {
      const n = data.total || 0;
      status.textContent = n === 0 ? tr('ab_try_none') : n === 1 ? tr('ab_try_count_one') : tr('ab_try_count', { n: fmt(n) });
      grid.innerHTML = '';
      data.oeuvres.forEach((o, i) => {
        const a = o.affiche || {};
        const nom = titre(o);
        const carte = el('a', 'ab-result');
        carte.href = './?q=' + encodeURIComponent(o.titre);
        carte.style.setProperty('--i', i);
        const annee = (o.date_sortie || '').slice(0, 4);
        carte.innerHTML = `<img src="${IMG}w342${esc(a.chemin)}" alt="${esc(nom)}" loading="lazy" width="342" height="513" />`
          + `<span class="ab-bar">${(a.hexs || []).map(h => `<i style="background:${esc(h)}"></i>`).join('')}</span>`
          + `<span class="ab-result-title">${esc(nom)}${annee ? ` <em>${annee}</em>` : ''}</span>`;
        grid.appendChild(carte);
      });
    }

    tolIn.addEventListener('input', () => { S.tol = +tolIn.value; tolVal.textContent = S.tol; changed(); });
    modeBox.addEventListener('click', e => { const b = e.target.closest('button[data-mode]'); if (!b) return; S.mode = b.dataset.mode; changed(); });
    $('#ab-try-picker').addEventListener('change', e => { const h = e.target.value.toUpperCase(); if (!S.colors.includes(h)) toggle(h); });
    $('#ab-try-file').addEventListener('change', e => { const f = e.target.files && e.target.files[0]; if (f) fromImage(f); e.target.value = ''; });
    copyBtn.addEventListener('click', async () => {
      const q = query();
      try { await navigator.clipboard.writeText('https://cinechroma.fr/' + (q ? '?' + q : '')); copyBtn.textContent = tr('ab_try_copied'); }
      catch (_) { copyBtn.textContent = '—'; }
      setTimeout(() => { copyBtn.textContent = tr('ab_try_copy'); }, 1600);
    });

    // Image : 3 couleurs, calculées dans le navigateur comme sur l'accueil (64×64, k-moyennes en RVB)
    function fromImage(file) {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas'); c.width = c.height = 64;
        const ctx = c.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, 0, 0, 64, 64);
        URL.revokeObjectURL(url);
        const d = ctx.getImageData(0, 0, 64, 64).data, px = [];
        for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 128) px.push({ r: d[i], g: d[i + 1], b: d[i + 2] });
        if (!px.length) return;
        S.colors = kmeans(px, 3).map(toHex);
        changed();
      };
      img.onerror = () => URL.revokeObjectURL(url);
      img.src = url;
    }
    function kmeans(px, k) {
      let cent = Array.from({ length: k }, (_, i) => ({ ...px[Math.floor((i + 0.5) * px.length / k)] }));
      let groupes = [];
      for (let it = 0; it < 8; it++) {
        groupes = Array.from({ length: k }, () => []);
        for (const p of px) {
          let best = 0, min = Infinity;
          cent.forEach((c, i) => { const dd = (p.r - c.r) ** 2 + (p.g - c.g) ** 2 + (p.b - c.b) ** 2; if (dd < min) { min = dd; best = i; } });
          groupes[best].push(p);
        }
        cent = cent.map((c, i) => {
          const g = groupes[i]; if (!g.length) return c;
          return { r: g.reduce((s, p) => s + p.r, 0) / g.length, g: g.reduce((s, p) => s + p.g, 0) / g.length, b: g.reduce((s, p) => s + p.b, 0) / g.length };
        });
      }
      return cent.map((c, i) => ({ c, n: groupes[i].length })).sort((a, b) => b.n - a.n).map(x => x.c);
    }

    renderSwatches(); renderURL();
    status.textContent = tr('ab_try_choose');
    // Pas de requête au chargement de la page : seulement quand la démo devient visible
    const start = () => { if (S.started) return; S.started = true; if (!S.colors.length) { S.colors = ['#E50914']; changed(); } };
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); start(); } }, { rootMargin: '200px' });
      io.observe(root);
    } else start();
  }

  /* ============================================================
     2. SOUS LE CAPOT
  ============================================================ */
  function initLab() {
    const root = $('#sous-le-capot');
    if (!root) return;
    const S = { film: 0, color: '#E50914', tol: TOL_DEFAUT };
    const thumbs = $('#ab-lab-posters'), sw = $('#ab-lab-swatches'), tolIn = $('#ab-lab-tol'), tolVal = $('#ab-lab-tol-val');
    const img = $('#ab-lab-img'), bar = $('#ab-lab-bar'), cap = $('#ab-lab-cap'), rows = $('#ab-lab-rows');
    const gauge = $('#ab-lab-gauge'), verdict = $('#ab-lab-verdict');

    FILMS.forEach((f, i) => {
      const b = el('button', 'ab-thumb');
      b.type = 'button';
      b.innerHTML = `<img src="${IMG}w185/${f.img}" alt="${esc(f.t)}" loading="lazy" width="185" height="278" />`;
      b.title = `${f.t} (${f.y})`;
      b.addEventListener('click', () => { S.film = i; draw(); });
      thumbs.appendChild(b);
    });
    tolIn.addEventListener('input', () => { S.tol = +tolIn.value; tolVal.textContent = S.tol; draw(); });
    // Toucher une couleur de l'affiche la prend comme couleur cherchée
    const choisirLigne = e => { const tr_ = e.target.closest('tr[data-hex]'); if (tr_) { S.color = tr_.dataset.hex; draw(); } };
    rows.addEventListener('click', choisirLigne);
    rows.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choisirLigne(e); } });

    function draw() {
      const f = FILMS[S.film];
      thumbs.querySelectorAll('.ab-thumb').forEach((b, i) => { b.classList.toggle('is-on', i === S.film); b.setAttribute('aria-pressed', i === S.film); });
      sw.innerHTML = '';
      [...NUANCIER, ...(NUANCIER.includes(S.color) ? [] : [S.color])]
        .forEach(h => sw.appendChild(swatch(h, h === S.color, () => { S.color = h; draw(); })));
      if (img.dataset.src !== f.img) { img.src = `${IMG}w500/${f.img}`; img.alt = f.t; img.dataset.src = f.img; }
      cap.textContent = `${f.t} (${f.y})`;

      let couverture = 0;
      const lignes = f.p.map(([hex, w]) => {
        const d = deltaE(hex, S.color), proche = d <= S.tol;
        if (proche) couverture += w;
        return { hex, w, d, proche };
      });
      bar.innerHTML = lignes.map(l => `<i class="${l.proche ? 'is-close' : ''}" style="background:${l.hex};flex:${l.w}"></i>`).join('');
      rows.innerHTML = lignes.map(l => `<tr class="${l.proche ? 'is-close' : ''}" data-hex="${l.hex.toUpperCase()}" tabindex="0">
          <td><i style="background:${l.hex}"></i><code>${l.hex.toUpperCase()}</code></td>
          <td>${fmt(l.w)} %</td>
          <td><span class="ab-dist"><b style="width:${Math.min(100, l.d)}%"></b><span class="ab-dist-tol" style="left:${S.tol}%"></span></span>${fmt(l.d)}</td>
          <td><span class="ab-pill">${tr(l.proche ? 'ab_lab_close' : 'ab_lab_far')}</span></td></tr>`).join('');
      const ok = couverture >= MIN_COUVERTURE;
      gauge.style.width = Math.min(100, couverture) + '%';
      gauge.style.background = S.color;
      root.classList.toggle('is-match', ok);
      verdict.textContent = tr(ok ? 'ab_lab_yes' : 'ab_lab_no', { p: fmt(couverture) });
    }
    draw();
  }

  const go = () => { initTry(); initLab(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
