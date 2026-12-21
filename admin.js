/* ============================================================
   CineChroma — admin.js
   Page réservée à l'administrateur (profils.admin = true) : les œuvres
   proposées par les membres, à accepter ou refuser. Le serveur vérifie le
   rôle à chaque appel (supabase/schema.sql) ; cette page ne fait qu'afficher.
   Les œuvres acceptées sont ajoutées par le robot GitHub
   (scripts/importer_propositions.py, workflow « Propositions acceptées »).
============================================================ */
(function () {
  'use strict';

  const racine = document.getElementById('adm-root');
  const ACTIONS = 'https://github.com/Julien-ars/CineChroma/actions/workflows/propositions.yml';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const date = d => d ? new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
  const TYPE = { movie: 'Film', tv: 'Série' };

  const SECTIONS = [
    { statut: 'en_attente', titre: 'En attente', vide: 'Aucune proposition en attente.' },
    { statut: 'acceptee', titre: 'Acceptées', note: 'Le robot les ajoute chaque nuit vers 5 h (heure de Paris), puis elles arrivent sur le site.' },
    { statut: 'echec', titre: 'Échecs', note: 'Le robot n\'a pas pu les ajouter (œuvre introuvable sur TMDb ou sans affiche). Vous pouvez relancer ou refuser.' },
    { statut: 'historique', titre: 'Dernières décisions' },
  ];

  function message(html) {
    racine.innerHTML = `<p class="adm-message">${html}</p>`;
    racine.removeAttribute('aria-busy');
  }

  function ligne(p) {
    const img = p.affiche
      ? `<img src="https://image.tmdb.org/t/p/w92${esc(p.affiche)}" alt="" loading="lazy">`
      : '<span class="adm-sans-affiche"></span>';
    const lien = `https://www.themoviedb.org/${p.type_media}/${p.tmdb_id}`;
    let actions = '';
    if (p.statut === 'en_attente') {
      actions = `<button class="adm-btn adm-btn--plein" data-act="1">Accepter</button>
                 <button class="adm-btn" data-act="0">Refuser</button>`;
    } else if (p.statut === 'acceptee') {
      actions = `<button class="adm-btn" data-act="0">Annuler</button>`;
    } else if (p.statut === 'echec') {
      actions = `<button class="adm-btn adm-btn--plein" data-act="1">Relancer</button>
                 <button class="adm-btn" data-act="0">Refuser</button>`;
    } else {
      actions = `<span class="adm-etat adm-etat--${p.statut}">${p.statut === 'ajoutee' ? 'Ajoutée' : 'Refusée'}</span>`;
    }
    return `
      <li class="adm-ligne" data-id="${p.id}">
        <a class="adm-affiche" href="${lien}" target="_blank" rel="noopener noreferrer" title="Voir sur TMDb">${img}</a>
        <div class="adm-infos">
          <a class="adm-titre" href="${lien}" target="_blank" rel="noopener noreferrer">${esc(p.titre)}</a>
          <span class="adm-meta">${esc(TYPE[p.type_media] || '')}${p.annee ? ' · ' + esc(p.annee) : ''} · TMDb ${esc(p.tmdb_id)}</span>
          <span class="adm-meta">Proposée par ${p.pseudo ? '@' + esc(p.pseudo) : 'un compte supprimé'} le ${esc(date(p.cree_le))}${p.traite_le ? ' · tranchée le ' + esc(date(p.traite_le)) : ''}</span>
        </div>
        <div class="adm-actions">${actions}</div>
      </li>`;
  }

  function afficher(liste) {
    const groupes = { en_attente: [], acceptee: [], echec: [], historique: [] };
    for (const p of liste) (groupes[p.statut] || groupes.historique).push(p);
    groupes.en_attente.sort((a, b) => new Date(a.cree_le) - new Date(b.cree_le));
    racine.innerHTML = `
      <header class="adm-tete">
        <span class="adm-kicker">Administration</span>
        <h1 class="adm-h1">Propositions d'œuvres</h1>
        <p class="adm-intro">${groupes.en_attente.length} en attente. Les œuvres acceptées sont ajoutées par le robot,
          avec le même calcul de palettes que le reste de la base. Pour ne pas attendre la nuit :
          <a href="${ACTIONS}" target="_blank" rel="noopener noreferrer">lancer le robot sur GitHub</a> (« Run workflow »).</p>
      </header>
      ${SECTIONS.map(s => {
        const items = groupes[s.statut];
        if (!items.length && !s.vide) return '';
        return `
          <section class="adm-section">
            <h2 class="adm-h2">${s.titre} <span>${items.length}</span></h2>
            ${s.note && items.length ? `<p class="adm-note">${s.note}</p>` : ''}
            ${items.length ? `<ul class="adm-liste">${items.map(ligne).join('')}</ul>` : `<p class="adm-note">${s.vide}</p>`}
          </section>`;
      }).join('')}`;
    racine.removeAttribute('aria-busy');
  }

  async function charger() {
    try {
      afficher(await CCAuth.propositionsATraiter());
    } catch (err) {
      console.error('[CineChroma admin]', err);
      message('La liste n\'a pas pu être chargée. Rechargez la page.');
    }
  }

  racine.addEventListener('click', async e => {
    const btn = e.target.closest('button[data-act]');
    if (!btn) return;
    const li = btn.closest('.adm-ligne');
    li.classList.add('is-busy');
    try {
      const rep = await CCAuth.trancherProposition(Number(li.dataset.id), btn.dataset.act === '1');
      if (rep !== 'ok') throw new Error(rep);
      await charger();
    } catch (err) {
      console.error('[CineChroma admin]', err);
      li.classList.remove('is-busy');
      window.showToast?.('Action impossible, réessayez.');
    }
  });

  (async () => {
    await CCAuth.pret;
    if (!CCAuth.estConnecte()) return message('Connectez-vous avec le compte administrateur. <a href="profile.html">Se connecter</a>');
    if (!(await CCAuth.estAdmin())) return message('Cette page est réservée à l\'administrateur du site.');
    charger();
  })();
})();
