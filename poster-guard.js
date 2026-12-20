/* ============================================================
   AFFICHES QUI NE SE CHARGENT PAS
   Les images viennent de TMDb ; certaines connexions en coupent une
   de temps en temps. On réessaie deux fois, puis on montre la palette
   de l'affiche (attribut data-palette) au lieu de l'icône d'image cassée.
   Chargé avant app.js et profile.js.
============================================================ */
(function () {
  const POSTERS = 'img.card-poster, img.poster-thumb, img.modal-poster-img, img.profile-like-img, .modal-similar-item img';
  // Image transparente aux proportions d'une affiche, pour que la place soit conservée
  const BLANK = "data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20width='500'%20height='750'/%3E";
  const isBlank = img => img.src.startsWith('data:');
  const MAX_RETRIES = 2;

  const baseUrl = src => src.replace(/\?r=\d+$/, '');

  function bands(palette) {
    const colors = (palette || '').split(',').filter(c => /^#[0-9a-f]{6}$/i.test(c));
    if (!colors.length) return '';
    const step = 100 / colors.length;
    return `linear-gradient(to bottom, ${colors.map((c, i) => `${c} ${i * step}% ${(i + 1) * step}%`).join(', ')})`;
  }

  // Les événements load/error des images ne remontent pas : écoute en phase de capture
  document.addEventListener('error', e => {
    const img = e.target;
    if (!(img instanceof HTMLImageElement) || !img.matches(POSTERS) || !img.src || isBlank(img)) return;
    const url = baseUrl(img.src);
    if (img._guardUrl !== url) { img._guardUrl = url; img._guardTries = 0; } // nouvelle image
    const attempt = ++img._guardTries;
    img.classList.add('is-retrying'); // masque l'icône cassée entre deux essais

    if (attempt <= MAX_RETRIES) {
      setTimeout(() => {
        // entre-temps, une autre affiche a pu être choisie
        if (baseUrl(img.src) === url) img.src = `${url}?r=${attempt}`;
      }, attempt * 700);
      return;
    }
    img.style.backgroundImage = bands(img.dataset.palette);
    img.classList.add('is-missing');
    img.closest('.film-card')?.classList.add('is-missing');
    img.src = BLANK;
  }, true);

  document.addEventListener('load', e => {
    const img = e.target;
    if (!(img instanceof HTMLImageElement)) return;
    img.classList.remove('is-retrying');
    if (isBlank(img) || !img.classList.contains('is-missing')) return;
    img.style.backgroundImage = '';
    img.classList.remove('is-missing');
    img.closest('.film-card')?.classList.remove('is-missing');
  }, true);
})();
