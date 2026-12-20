/**
 * CineChroma — stats.js
 * Page « Stats » : lit stats.json (calculé chaque semaine par scripts/build_stats.py)
 * et dessine les couleurs de la base. Les couleurs affichées sont les vraies couleurs
 * moyennes mesurées sur les affiches.
 */
(function () {
  'use strict';

  const lang = (localStorage.getItem('cinechroma_lang') || 'fr') === 'fr' ? 'fr' : 'en';
  const nf = new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-US');
  const n1 = v => new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-US', { maximumFractionDigits: 1 }).format(v);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const T = {
    fr: {
      kicker: 'Statistiques',
      title: 'La base, en couleurs',
      lead: (c) => `Ce que racontent les ${nf.format(c.affiches)} affiches de CineChroma : leurs couleurs, leurs époques, leurs genres.`,
      oeuvres: 'œuvres', affiches: 'affiches', couleurs: 'couleurs extraites', langues: 'langues',
      repartition: (c) => `${nf.format(c.films)} films · ${nf.format(c.series)} séries · ${nf.format(c.animes)} animés · de ${c.plus_ancienne} à ${c.plus_recente}`,
      spectre_t: 'Toutes les couleurs de la base',
      spectre_d: 'Les 5 couleurs de chaque affiche, regroupées par teinte. Chaque œuvre compte autant, quel que soit son nombre d\'affiches.',
      noir_blanc: (noir, blanc) => `Le noir occupe ${n1(noir)} % des affiches, le blanc ${n1(blanc)} %.`,
      melange: 'Toutes mélangées, elles donnent cette couleur',
      dec_t: 'Un siècle d\'affiches',
      dec_find: (a, b) => `Les affiches s'assombrissent : luminosité moyenne de ${n1(a.luminosite)} dans les années ${a.decennie}, ${n1(b.luminosite)} dans les années ${b.decennie}. Les couleurs vives passent de ${n1(a.vives)} % à ${n1(b.vives)} %.`,
      decennie: d => `${d}s`,
      lum: 'Luminosité', vives: 'Vives',
      genre_t: 'Chaque genre a sa couleur',
      genre_find: (a, b) => `Du plus sombre au plus clair : ${a.nom} (${n1(a.luminosite)}) ouvre la marche, ${b.nom} (${n1(b.luminosite)}) la ferme.`,
      langue_t: 'D\'une langue à l\'autre',
      langue_d: 'Les 8 langues originales les plus présentes.',
      records_t: 'Records',
      records_d: 'Parmi les 4 000 œuvres les plus populaires, sur l\'affiche montrée dans la galerie.',
      rec: { sombre: 'La plus sombre', claire: 'La plus claire', vive: 'La plus vive', mono: 'La plus monochrome' },
      unite: { 'luminosité': 'luminosité', 'saturation': 'saturation', "% d'une seule couleur": '% d\'une seule couleur' },
      ajouts_t: 'Ajouts récents',
      ajouts_d: 'Chaque lundi, la base s\'enrichit des nouveautés de TMDb.',
      ajouts_n: n => `${n} œuvre${n > 1 ? 's' : ''} ajoutée${n > 1 ? 's' : ''}`,
      ajoute_le: d => `ajouté le ${d}`,
      voir: 'Voir dans la galerie',
      methode: (m) => `Calcul du ${m}. Couleurs : 5 par affiche (k-means dans l'espace LAB), regroupées en 18 tranches de teinte de 20° et 5 nuances de neutres (saturation inférieure à 12). Chaque bande va de sa couleur la plus terne (en bas) à la plus vive (en haut), aux 10e, 50e et 90e centiles de ses couleurs réelles. Luminosité de 0 (noir) à 100 (blanc). Couleur « vive » : saturation d'au moins 40.`,
      erreur: 'Les statistiques n\'ont pas pu être chargées. Réessayez dans un instant.',
      types: { film: 'Film', serie: 'Série', anime: 'Animé' },
      neutres: ['Noirs', 'Gris foncés', 'Gris', 'Gris clairs', 'Blancs'],
      teintes: ['Rouges rosés', 'Rouges', 'Orangés', 'Ocres', 'Jaunes', 'Jaunes verts', 'Verts', 'Verts', 'Verts d\'eau',
        'Turquoises', 'Cyans', 'Bleus clairs', 'Bleus', 'Bleus profonds', 'Indigos', 'Violets', 'Magentas', 'Roses'],
      genres: {},
    },
    en: {
      kicker: 'Statistics',
      title: 'The collection, in colour',
      lead: (c) => `What CineChroma's ${nf.format(c.affiches)} posters reveal: their colours, their eras, their genres.`,
      oeuvres: 'titles', affiches: 'posters', couleurs: 'colours extracted', langues: 'languages',
      repartition: (c) => `${nf.format(c.films)} films · ${nf.format(c.series)} series · ${nf.format(c.animes)} anime · from ${c.plus_ancienne} to ${c.plus_recente}`,
      spectre_t: 'Every colour in the collection',
      spectre_d: 'The 5 colours of every poster, grouped by hue. Each title counts once, however many posters it has.',
      noir_blanc: (noir, blanc) => `Black covers ${n1(noir)} % of the posters, white ${n1(blanc)} %.`,
      melange: 'Mixed together, they make this colour',
      dec_t: 'A century of posters',
      dec_find: (a, b) => `Posters are getting darker: average lightness ${n1(a.luminosite)} in the ${a.decennie}s, ${n1(b.luminosite)} in the ${b.decennie}s. Vivid colours drop from ${n1(a.vives)} % to ${n1(b.vives)} %.`,
      decennie: d => `${d}s`,
      lum: 'Lightness', vives: 'Vivid',
      genre_t: 'Every genre has its colour',
      genre_find: (a, b) => `From darkest to lightest: ${a.nom} (${n1(a.luminosite)}) leads, ${b.nom} (${n1(b.luminosite)}) closes.`,
      langue_t: 'From one language to another',
      langue_d: 'The 8 most common original languages.',
      records_t: 'Records',
      records_d: 'Among the 4,000 most popular titles, on the poster shown in the gallery.',
      rec: { sombre: 'Darkest', claire: 'Lightest', vive: 'Most vivid', mono: 'Most monochrome' },
      unite: { 'luminosité': 'lightness', 'saturation': 'saturation', "% d'une seule couleur": '% one colour' },
      ajouts_t: 'Recent additions',
      ajouts_d: 'Every Monday, new releases from TMDb join the collection.',
      ajouts_n: n => `${n} title${n > 1 ? 's' : ''} added`,
      ajoute_le: d => `added ${d}`,
      voir: 'See in the gallery',
      methode: (m) => `Computed on ${m}. Colours: 5 per poster (k-means in LAB space), grouped into 18 hue slices of 20° and 5 neutral shades (saturation below 12). Each band runs from its dullest colour (bottom) to its most vivid (top), at the 10th, 50th and 90th percentiles of its real colours. Lightness from 0 (black) to 100 (white). A "vivid" colour has a saturation of at least 40.`,
      erreur: 'The statistics could not be loaded. Please try again in a moment.',
      types: { film: 'Film', serie: 'Series', anime: 'Anime' },
      neutres: ['Blacks', 'Dark greys', 'Greys', 'Light greys', 'Whites'],
      teintes: ['Pinkish reds', 'Reds', 'Oranges', 'Ochres', 'Yellows', 'Yellow-greens', 'Greens', 'Greens', 'Sea greens',
        'Turquoises', 'Cyans', 'Light blues', 'Blues', 'Deep blues', 'Indigos', 'Purples', 'Magentas', 'Pinks'],
      genres: {
        'Horreur': 'Horror', 'Mystère': 'Mystery', 'Histoire': 'History', 'Fantastique': 'Fantasy', 'Drame': 'Drama',
        'Aventure': 'Adventure', 'Comédie': 'Comedy', 'Familial': 'Family', 'Guerre': 'War', 'Musique': 'Music',
        'Documentaire': 'Documentary', 'Science-Fiction': 'Science Fiction', 'Téléfilm': 'TV Movie',
      },
    },
  }[lang];

  const nomTranche = k => k < 18 ? T.teintes[k] : T.neutres[k - 18];
  const nomGenre = g => T.genres[g] || g;
  const nomLangue = (() => {
    let dn = null;
    try { dn = new Intl.DisplayNames([lang], { type: 'language' }); } catch (e) { /* ancien navigateur */ }
    return c => { const n = dn ? dn.of(c) : c; return n ? n[0].toUpperCase() + n.slice(1) : c; };
  })();
  const galerie = titre => `./index.html?q=${encodeURIComponent(titre)}`;
  const court = iso => new Date(iso + 'T12:00:00').toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'short' });
  const date = iso => new Date(iso + 'T12:00:00').toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'long' });

  // Une bande de couleurs : chaque tranche a la largeur de sa part. Dégradé vertical de ses
  // couleurs réelles, de la plus vive (en haut) à la plus terne (en bas) ; sinon sa couleur moyenne.
  const fond = b => b.nuances ? `linear-gradient(to top,${b.nuances[0]},${b.nuances[1]} 50%,${b.nuances[2]})` : b.hex;
  function bande(bandes, cls = '') {
    return `<div class="st-band ${cls}">${bandes.map(b =>
      `<span style="flex-grow:${b.part};background:${fond(b)}" data-tip="${esc(nomTranche(b.k))} · ${n1(b.part)} %"></span>`).join('')}</div>`;
  }

  function section(id, titre, desc, corps) {
    return `<section class="st-section" id="${id}">
      <header class="st-head"><h2>${titre}</h2>${desc ? `<p>${desc}</p>` : ''}</header>${corps}</section>`;
  }

  function render(s) {
    const c = s.chiffres;
    const part = k => (s.spectre.bandes.find(b => b.k === k) || { part: 0 }).part;

    // Décennies : de la plus lumineuse à la dernière
    const decs = s.decennies;
    const claire = decs.reduce((a, b) => (b.luminosite > a.luminosite ? b : a));
    const derniere = decs[decs.length - 1];

    const ligne = (label, sub, d, extra = '') => `
      <div class="st-row">
        <div class="st-row-label"><span>${label}</span><small>${sub}</small></div>
        ${bande(d.bandes)}
        <div class="st-row-val" data-tip="${T.lum} ${n1(d.luminosite)} / 100">
          <span class="st-meter"><i style="width:${(d.luminosite / 100) * 100}%"></i></span><b>${n1(d.luminosite)}</b>
        </div>${extra}
      </div>`;

    const html = [];
    html.push(`
      <section class="st-hero">
        <p class="st-kicker">${T.kicker}</p>
        <h1>${T.title}</h1>
        <p class="st-lead">${T.lead(c)}</p>
        <div class="st-figures">
          <div><b>${nf.format(c.oeuvres)}</b><span>${T.oeuvres}</span></div>
          <div><b>${nf.format(c.affiches)}</b><span>${T.affiches}</span></div>
          <div><b>${nf.format(c.couleurs)}</b><span>${T.couleurs}</span></div>
          <div><b>${nf.format(c.langues)}</b><span>${T.langues}</span></div>
        </div>
        <p class="st-sub">${T.repartition(c)}</p>
      </section>`);

    html.push(section('spectre', T.spectre_t, T.spectre_d, `
      ${bande(s.spectre.bandes, 'st-band--hero')}
      <div class="st-spectre-foot">
        <p>${T.noir_blanc(part(18), part(22))}</p>
        <div class="st-mix"><span class="st-mix-swatch" style="background:${s.spectre.moyenne}"></span>
          <span>${T.melange}<code>${s.spectre.moyenne.toUpperCase()}</code></span></div>
      </div>`));

    html.push(section('decennies', T.dec_t, T.dec_find(claire, derniere), `
      <div class="st-rows">
        <div class="st-row st-row--head"><span></span><span></span><span>${T.lum}</span></div>
        ${decs.map(d => ligne(T.decennie(d.decennie), nf.format(d.n), d)).join('')}
      </div>`));

    const g = s.genres;
    html.push(section('genres', T.genre_t, T.genre_find({ ...g[0], nom: nomGenre(g[0].nom) }, { ...g[g.length - 1], nom: nomGenre(g[g.length - 1].nom) }), `
      <div class="st-rows">
        <div class="st-row st-row--head"><span></span><span></span><span>${T.lum}</span></div>
        ${g.map(x => ligne(esc(nomGenre(x.nom)), nf.format(x.n), x)).join('')}
      </div>`));

    html.push(section('langues', T.langue_t, T.langue_d, `
      <div class="st-langs">${s.langues.map(l => `
        <div class="st-lang">
          <div class="st-lang-txt"><b>${esc(nomLangue(l.code))}</b><small>${nf.format(l.n)} ${T.oeuvres}</small></div>
          ${bande(l.bandes, 'st-band--lang')}
        </div>`).join('')}
      </div>`));

    html.push(section('records', T.records_t, T.records_d, `
      <div class="st-records">${Object.entries(s.records).map(([k, r]) => `
        <a class="st-record" href="${galerie(r.titre)}" title="${esc(T.voir)}">
          <span class="st-record-img"><img src="${esc(r.img)}" alt="" loading="lazy" decoding="async"></span>
          <span class="st-record-pal">${r.palette.map(h => `<i style="background:${h}"></i>`).join('')}</span>
          <span class="st-record-kind">${T.rec[k]}</span>
          <span class="st-record-title">${esc(r.titre)} <small>${esc(r.annee)}</small></span>
          <span class="st-record-val">${nf.format(r.valeur)} ${esc(T.unite[r.unite] || r.unite)}</span>
        </a>`).join('')}
      </div>`));

    const maj = s.ajouts.par_maj;
    const nmax = Math.max(1, ...maj.map(m => m.n));
    html.push(section('ajouts', T.ajouts_t, T.ajouts_d, `
      <div class="st-bars" role="img" aria-label="${esc(maj.map(m => `${date(m.date)} : ${m.n}`).join(', '))}">
        ${maj.map(m => `
          <div class="st-bar" data-tip="${esc(date(m.date))} · ${esc(T.ajouts_n(m.n))}">
            <b>${m.n}</b><i style="height:${Math.max(2, (m.n / nmax) * 100)}%"></i><small>${esc(court(m.date))}</small>
          </div>`).join('')}
      </div>
      <div class="st-recent">${s.ajouts.recents.map(r => `
        <a class="st-recent-item" href="${galerie(r.titre)}" title="${esc(T.voir)}">
          <span class="st-recent-img"><img src="${esc(r.img)}" alt="" loading="lazy" decoding="async"></span>
          <b>${esc(r.titre)}</b>
          <small>${esc(T.types[r.type] || '')} · ${esc(T.ajoute_le(date(r.ajout)))}</small>
        </a>`).join('')}
      </div>`));

    html.push(`<footer class="st-method"><p>${T.methode(new Date(s.maj + 'T12:00:00').toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }))}</p></footer>`);

    root.innerHTML = html.join('');
    root.querySelectorAll('img').forEach(img => img.addEventListener('error', () => img.classList.add('is-missing'), { once: true }));
  }

  // Infobulle unique, au survol (souris) ou au toucher
  function tooltip() {
    const tip = document.createElement('div');
    tip.className = 'st-tip';
    tip.hidden = true;
    document.body.appendChild(tip);
    const show = (el, x, y) => {
      tip.textContent = el.dataset.tip;
      tip.hidden = false;
      const w = tip.offsetWidth, h = tip.offsetHeight;
      tip.style.left = `${Math.min(innerWidth - w - 8, Math.max(8, x - w / 2))}px`;
      tip.style.top = `${Math.max(8, y - h - 14)}px`;
      root.querySelectorAll('.is-hot').forEach(e => e.classList.remove('is-hot'));
      el.classList.add('is-hot');
    };
    const hide = () => { tip.hidden = true; root.querySelectorAll('.is-hot').forEach(e => e.classList.remove('is-hot')); };
    root.addEventListener('pointermove', e => {
      const el = e.target.closest('[data-tip]');
      if (el) show(el, e.clientX, e.clientY); else hide();
    });
    root.addEventListener('pointerleave', hide);
    addEventListener('scroll', hide, { passive: true });
  }

  const root = document.getElementById('stats-root');
  if (!root) return;
  fetch('./stats.json', { cache: 'no-cache' })
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(s => { render(s); tooltip(); root.removeAttribute('aria-busy'); })
    .catch(err => {
      console.warn('[CineChroma] stats.json', err);
      root.innerHTML = `<p class="st-error">${T.erreur}</p>`;
      root.removeAttribute('aria-busy');
    });
})();
