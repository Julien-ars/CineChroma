/* ============================================================
   CineChroma — comptes (Supabase Auth + tables profils / favoris / collections)
   Chargé avant app.js, pages.js et profile.js. Expose window.CCAuth.

   - Mots de passe et sessions : Supabase Auth. Le site ne garde que la session
     (jetons) dans localStorage « cinechroma_session ».
   - « cinechroma_user », « cinechroma_favorites », « cinechroma_collections » restent
     des copies locales lues par l'interface. Connecté, la base fait foi : chaque
     changement est envoyé, et les copies sont rechargées depuis la base.
   - Sans compte, favoris et collections restent dans le navigateur ; ils sont
     versés dans le compte à la connexion.
   - Clé d'une affiche : « movie_123:2 » (type, id TMDb, position). Voir supabase/schema.sql.
============================================================ */
(function () {
  'use strict';

  const URL_SB = 'https://fibqurmgmgrnxmzutihc.supabase.co';
  const CLE = 'sb_publishable_WCrbXRGra2ELND1PQ2YvAw_QaJCH52M';
  const K = {
    session: 'cinechroma_session',
    user: 'cinechroma_user',
    favoris: 'cinechroma_favorites',
    collections: 'cinechroma_collections',
  };
  const CLE_AFFICHE = /^(movie|tv)_\d+:\d+$/;
  const RETOUR = `${location.origin}${location.pathname.replace(/[^/]*$/, '')}profile.html`;

  const lireJSON = (k, def) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? def; } catch (_) { return def; } };
  const ecrireJSON = (k, v) => localStorage.setItem(k, JSON.stringify(v));

  class ErreurCompte extends Error {
    constructor(code, message, status) { super(message || code); this.code = code; this.status = status; }
  }

  async function appel(chemin, { method = 'GET', body, jeton, headers = {} } = {}) {
    let res;
    try {
      res = await fetch(URL_SB + chemin, {
        method,
        headers: {
          apikey: CLE,
          ...(jeton ? { Authorization: `Bearer ${jeton}` } : {}),
          ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
          ...headers,
        },
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
    } catch (_) {
      throw new ErreurCompte('reseau', 'Network error', 0);
    }
    const texte = await res.text();
    let data = null;
    try { data = texte ? JSON.parse(texte) : null; } catch (_) { data = texte; }
    if (!res.ok) {
      const code = data?.error_code || data?.code || data?.error || `http_${res.status}`;
      throw new ErreurCompte(String(code), data?.msg || data?.message || data?.error_description || '', res.status);
    }
    return data;
  }

  /* ---------- Session ---------- */
  function enregistrerSession(s) {
    const expires_at = s.expires_at || Math.floor(Date.now() / 1000) + (s.expires_in || 3600);
    const session = { access_token: s.access_token, refresh_token: s.refresh_token, expires_at, user: s.user || null };
    ecrireJSON(K.session, session);
    return session;
  }

  function oublierCompte() {
    [K.session, K.user, K.favoris, K.collections].forEach(k => localStorage.removeItem(k));
  }

  let rafraichissement = null;
  async function session() {
    const s = lireJSON(K.session, null);
    if (!s || !s.refresh_token) return null;
    if (s.expires_at - 60 > Date.now() / 1000) return s;
    if (!rafraichissement) {
      rafraichissement = appel('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: s.refresh_token } })
        .then(enregistrerSession)
        .catch(err => {
          // Jeton refusé : session terminée. Panne réseau : on garde tout pour réessayer plus tard.
          if (err.status >= 400 && err.status < 500) { oublierCompte(); return null; }
          throw err;
        })
        .finally(() => { rafraichissement = null; });
    }
    return rafraichissement;
  }

  async function jeton() {
    const s = await session();
    if (!s) throw new ErreurCompte('non_connecte', 'Not signed in', 401);
    return s.access_token;
  }

  const uid = () => lireJSON(K.session, null)?.user?.id || null;
  const estConnecte = () => !!lireJSON(K.session, null)?.refresh_token;

  async function rest(chemin, options = {}) {
    return appel('/rest/v1/' + chemin, { ...options, jeton: await jeton() });
  }

  /* ---------- Profil ---------- */
  // Même forme que l'ancien objet local, pour l'interface existante.
  function versUtilisateur(p, email) {
    const date = p.cree_le ? new Date(p.cree_le) : new Date();
    const lang = localStorage.getItem('cinechroma_lang') || 'fr';
    const loc = { fr: 'fr-FR', en: 'en-US', ja: 'ja-JP' }[lang] || 'fr-FR';
    return {
      id: p.id,
      username: p.pseudo,
      email: email || '',
      name: p.nom || '',
      age: p.age || '',
      avatar: p.avatar || '',
      admin: !!p.admin,
      joinedDate: date.toLocaleDateString(loc, { month: 'long', year: 'numeric' }),
      createdAt: p.cree_le,
    };
  }

  async function chargerProfil() {
    const id = uid();
    const lignes = await rest(`profils?select=*&id=eq.${id}`);
    if (!lignes?.length) throw new ErreurCompte('profil_absent', 'Profile missing', 404);
    const email = lireJSON(K.session, null)?.user?.email;
    const user = versUtilisateur(lignes[0], email);
    ecrireJSON(K.user, user);
    return user;
  }

  async function majProfil({ pseudo, nom, age, avatar }) {
    const corps = { pseudo, nom: nom || null, age: age ? Number(age) : null, avatar: avatar || null };
    const lignes = await rest(`profils?id=eq.${uid()}`, { method: 'PATCH', body: corps, headers: { Prefer: 'return=representation' } });
    const user = versUtilisateur(lignes[0], lireJSON(K.session, null)?.user?.email);
    ecrireJSON(K.user, user);
    return user;
  }

  /* ---------- Favoris & collections ---------- */
  async function chargerDonnees() {
    const [favs, cols] = await Promise.all([
      rest('favoris?select=cle&order=cree_le'),
      rest('collections?select=id,titre,description,cree_le,collection_affiches(cle,ajoute_le)&order=cree_le'),
    ]);
    const favoris = favs.map(f => f.cle);
    const collections = cols.map(c => ({
      id: c.id,
      title: c.titre,
      desc: c.description || '',
      posterKeys: (c.collection_affiches || [])
        .sort((a, b) => String(a.ajoute_le).localeCompare(String(b.ajoute_le)))
        .map(a => a.cle),
    }));
    ecrireJSON(K.favoris, favoris);
    ecrireJSON(K.collections, collections);
    return { favoris, collections };
  }

  const ajouterFavori = cle => rest('favoris', {
    method: 'POST', body: { cle }, headers: { Prefer: 'resolution=ignore-duplicates,return=minimal' },
  });
  const retirerFavori = cle => rest(`favoris?cle=eq.${encodeURIComponent(cle)}`, { method: 'DELETE' });

  async function creerCollection(titre, description) {
    const lignes = await rest('collections', {
      method: 'POST', body: { titre, description: description || null }, headers: { Prefer: 'return=representation' },
    });
    const c = lignes[0];
    return { id: c.id, title: c.titre, desc: c.description || '', posterKeys: [] };
  }
  const majCollection = (id, titre, description) => rest(`collections?id=eq.${id}`, {
    method: 'PATCH', body: { titre, description: description || null },
  });
  const supprimerCollection = id => rest(`collections?id=eq.${id}`, { method: 'DELETE' });
  const ajouterACollection = (id, cle) => rest('collection_affiches', {
    method: 'POST', body: { collection_id: id, cle }, headers: { Prefer: 'resolution=ignore-duplicates,return=minimal' },
  });
  const retirerDeCollection = (id, cle) =>
    rest(`collection_affiches?collection_id=eq.${id}&cle=eq.${encodeURIComponent(cle)}`, { method: 'DELETE' });

  // Par lots (sélection multiple) : une seule requête pour plusieurs affiches.
  const listeIn = cles => encodeURIComponent(`(${cles.map(c => `"${c}"`).join(',')})`);
  const ajouterFavoris = cles => cles.length ? rest('favoris', {
    method: 'POST', body: cles.map(cle => ({ cle })), headers: { Prefer: 'resolution=ignore-duplicates,return=minimal' },
  }) : Promise.resolve();
  const retirerFavoris = cles => cles.length
    ? rest(`favoris?cle=in.${listeIn(cles)}`, { method: 'DELETE' }) : Promise.resolve();
  const ajouterACollectionLot = (id, cles) => cles.length ? rest('collection_affiches', {
    method: 'POST', body: cles.map(cle => ({ collection_id: id, cle })),
    headers: { Prefer: 'resolution=ignore-duplicates,return=minimal' },
  }) : Promise.resolve();
  const retirerDeCollectionLot = (id, cles) => cles.length
    ? rest(`collection_affiches?collection_id=eq.${id}&cle=in.${listeIn(cles)}`, { method: 'DELETE' }) : Promise.resolve();

  // Verse dans le compte ce qui a été fait sans compte dans ce navigateur.
  async function verserDonneesLocales() {
    const favs = lireJSON(K.favoris, []).filter(k => CLE_AFFICHE.test(k));
    const cols = lireJSON(K.collections, []).filter(c => c && c.title);
    if (favs.length) {
      await rest('favoris', {
        method: 'POST', body: favs.map(cle => ({ cle })), headers: { Prefer: 'resolution=ignore-duplicates,return=minimal' },
      });
    }
    for (const c of cols) {
      const nouvelle = await creerCollection(String(c.title).slice(0, 80), String(c.desc || '').slice(0, 300));
      const cles = (c.posterKeys || []).filter(k => CLE_AFFICHE.test(k));
      if (cles.length) {
        await rest('collection_affiches', {
          method: 'POST', body: cles.map(cle => ({ collection_id: nouvelle.id, cle })),
          headers: { Prefer: 'resolution=ignore-duplicates,return=minimal' },
        });
      }
    }
  }

  /* ---------- Inscription, connexion ---------- */
  async function apresConnexion(s) {
    enregistrerSession(s);
    const user = await chargerProfil();
    try { await verserDonneesLocales(); } catch (err) { console.warn('[CineChroma] Données locales non versées', err); }
    await chargerDonnees();
    return user;
  }

  async function connecter(identifiant, motDePasse) {
    const ident = String(identifiant || '').trim();
    const s = ident.includes('@')
      ? await appel('/auth/v1/token?grant_type=password', { method: 'POST', body: { email: ident, password: motDePasse } })
      : await appel('/functions/v1/connexion', { method: 'POST', body: { pseudo: ident, mot_de_passe: motDePasse } });
    return apresConnexion(s);
  }

  // Avec la vérification par email, l'inscription ne connecte pas : un lien est envoyé.
  async function inscrire({ email, motDePasse, pseudo, nom, age, avatar }) {
    const r = await appel(`/auth/v1/signup?redirect_to=${encodeURIComponent(RETOUR)}`, {
      method: 'POST',
      body: { email, password: motDePasse, data: { pseudo, nom, age: age ? String(age) : '', avatar } },
    });
    if (r?.access_token) { await apresConnexion(r); return { connecte: true }; }
    // Email déjà inscrit : Supabase répond « faux succès » sans identité, et n'envoie rien.
    if (Array.isArray(r?.identities) && r.identities.length === 0) throw new ErreurCompte('email_exists', 'Email exists', 422);
    return { connecte: false };
  }

  const renvoyerConfirmation = email =>
    appel(`/auth/v1/resend?redirect_to=${encodeURIComponent(RETOUR)}`, { method: 'POST', body: { type: 'signup', email } });

  const motDePasseOublie = email =>
    appel(`/auth/v1/recover?redirect_to=${encodeURIComponent(RETOUR)}`, { method: 'POST', body: { email } });

  async function changerMotDePasse(motDePasse) {
    const user = await appel('/auth/v1/user', { method: 'PUT', jeton: await jeton(), body: { password: motDePasse } });
    const s = lireJSON(K.session, null);
    if (s) { s.user = user; ecrireJSON(K.session, s); }
  }

  async function changerEmail(email) {
    await appel(`/auth/v1/user?redirect_to=${encodeURIComponent(RETOUR)}`, { method: 'PUT', jeton: await jeton(), body: { email } });
  }

  async function deconnecter() {
    const s = lireJSON(K.session, null);
    if (s?.access_token) {
      try { await appel('/auth/v1/logout?scope=local', { method: 'POST', jeton: s.access_token }); } catch (_) { /* session déjà finie */ }
    }
    oublierCompte();
  }

  /* ---------- Propositions d'œuvres (voir supabase/schema.sql) ---------- */
  // Réponse : ok | deja_presente | deja_proposee | limite
  async function proposerOeuvre({ id, type, titre, annee, affiche }) {
    return rest('rpc/proposer_oeuvre', { method: 'POST', body: {
      p_id: id, p_type: type, p_titre: titre, p_annee: annee || '', p_affiche: affiche || '',
    } });
  }
  // Clés « movie:123 » déjà proposées et en attente (lisible sans compte)
  async function propositionsOuvertes(ids) {
    const s = estConnecte() ? await session().catch(() => null) : null;
    return appel('/rest/v1/rpc/propositions_ouvertes', { method: 'POST', body: { p_ids: ids }, jeton: s?.access_token });
  }
  async function estAdmin() {
    if (!estConnecte()) return false;
    try { return !!(await rest('rpc/est_admin', { method: 'POST', body: {} })); } catch (_) { return false; }
  }
  async function propositionsATraiter() {
    return rest('rpc/propositions_a_traiter', { method: 'POST', body: {} });
  }
  async function trancherProposition(id, accepter) {
    return rest('rpc/trancher_proposition', { method: 'POST', body: { p_id: id, p_accepter: accepter } });
  }

  async function supprimerCompte() {
    await rest('rpc/supprimer_mon_compte', { method: 'POST', body: {} });
    oublierCompte();
  }

  async function pseudoDisponible(pseudo) {
    return appel('/rest/v1/rpc/pseudo_disponible', { method: 'POST', body: { p_pseudo: pseudo } });
  }

  async function emailDisponible(email) {
    return appel('/rest/v1/rpc/email_disponible', { method: 'POST', body: { p_email: email } });
  }

  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  // Règles du mot de passe (les mêmes sont à régler dans Supabase > Auth > Providers > Email).
  function reglesMotDePasse(mdp) {
    const s = String(mdp || '');
    return {
      longueur: s.length >= 8,
      minuscule: /[a-z]/.test(s),
      majuscule: /[A-Z]/.test(s),
      chiffre: /\d/.test(s),
      symbole: /[^A-Za-z0-9]/.test(s),
    };
  }
  const motDePasseValide = mdp => Object.values(reglesMotDePasse(mdp)).every(Boolean);

  /* ---------- Retour d'un lien reçu par email (#access_token=…&type=…) ---------- */
  async function traiterRetour() {
    const h = new URLSearchParams(location.hash.slice(1));
    const q = new URLSearchParams(location.search);
    const erreur = h.get('error_code') || h.get('error') || q.get('error_code');
    const nettoyer = () => history.replaceState(null, '', location.pathname + location.search.replace(/[?&]error[^#]*/g, ''));
    if (erreur) { nettoyer(); return { type: 'erreur', code: erreur }; }
    if (!h.get('access_token')) return null;
    const type = h.get('type') || 'signup';
    nettoyer();
    const user = await appel('/auth/v1/user', { jeton: h.get('access_token') });
    await apresConnexion({
      access_token: h.get('access_token'),
      refresh_token: h.get('refresh_token'),
      expires_at: Number(h.get('expires_at')) || undefined,
      expires_in: Number(h.get('expires_in')) || 3600,
      user,
    });
    return { type };
  }

  /* ---------- Clés d'affiches : ancien format (titre_date:n) → nouveau ---------- */
  // ancienIds(film) donne les anciennes clés possibles d'un film (une par langue de titre).
  function migrerCles(films, ancienIds) {
    const table = new Map();
    for (const f of films || []) {
      if (!f || !f.id || !f.type_media) continue;
      const nouveau = `${f.type_media}_${f.id}`;
      for (const a of ancienIds(f)) if (!table.has(a)) table.set(a, nouveau);
    }
    const conv = k => {
      const s = String(k);
      if (CLE_AFFICHE.test(s)) return s;
      const i = s.lastIndexOf(':');
      const base = i > 0 ? s.slice(0, i) : s;
      const pos = i > 0 ? s.slice(i + 1) : '0';
      return table.has(base) ? `${table.get(base)}:${pos}` : s;
    };
    const favs = lireJSON(K.favoris, []);
    const cols = lireJSON(K.collections, []);
    const nFavs = [...new Set(favs.map(conv))];
    const nCols = cols.map(c => ({ ...c, posterKeys: [...new Set((c.posterKeys || []).map(conv))] }));
    const change = JSON.stringify(nFavs) !== JSON.stringify(favs) || JSON.stringify(nCols) !== JSON.stringify(cols);
    if (change) { ecrireJSON(K.favoris, nFavs); ecrireJSON(K.collections, nCols); }
    return change;
  }

  /* ---------- Messages ---------- */
  const MESSAGES = {
    fr: {
      invalid_credentials: 'Identifiant ou mot de passe incorrect.',
      email_not_confirmed: 'Adresse email pas encore confirmée : cliquez sur le lien reçu par email.',
      user_already_exists: 'Un compte existe déjà avec cet email.',
      email_exists: 'Un compte existe déjà avec cet email.',
      weak_password: 'Mot de passe trop faible : 8 caractères minimum, avec une minuscule, une majuscule, un chiffre et un symbole.',
      over_email_send_rate_limit: 'Trop d\u2019emails envoyés. Réessayez dans un moment.',
      over_request_rate_limit: 'Trop de tentatives. Réessayez dans un moment.',
      email_address_invalid: 'Adresse email invalide.',
      validation_failed: 'Adresse email invalide.',
      same_password: 'Le nouveau mot de passe doit être différent de l\u2019ancien.',
      otp_expired: 'Ce lien a expiré ou a déjà servi. Demandez-en un nouveau.',
      access_denied: 'Ce lien a expiré ou a déjà servi. Demandez-en un nouveau.',
      '23505': 'Ce pseudo est déjà pris.',
      '23514': 'Une valeur est invalide (pseudo : 3 à 20 lettres, chiffres, « _ », « . » ou « - »).',
      unexpected_failure: 'Ce pseudo est déjà pris ou invalide.',
      reseau: 'Connexion impossible. Vérifiez votre réseau.',
      non_connecte: 'Votre session a expiré. Reconnectez-vous.',
      defaut: 'Une erreur est survenue. Réessayez.',
    },
    en: {
      invalid_credentials: 'Wrong username/email or password.',
      email_not_confirmed: 'Email not confirmed yet: click the link we sent you.',
      user_already_exists: 'An account already exists with this email.',
      email_exists: 'An account already exists with this email.',
      weak_password: 'Password too weak: at least 8 characters, with a lowercase, an uppercase, a digit and a symbol.',
      over_email_send_rate_limit: 'Too many emails sent. Try again later.',
      over_request_rate_limit: 'Too many attempts. Try again later.',
      email_address_invalid: 'Invalid email address.',
      validation_failed: 'Invalid email address.',
      same_password: 'The new password must differ from the old one.',
      otp_expired: 'This link has expired or was already used. Request a new one.',
      access_denied: 'This link has expired or was already used. Request a new one.',
      '23505': 'This username is already taken.',
      '23514': 'Invalid value (username: 3 to 20 letters, digits, "_", "." or "-").',
      unexpected_failure: 'This username is taken or invalid.',
      reseau: 'Cannot connect. Check your network.',
      non_connecte: 'Your session has expired. Please sign in again.',
      defaut: 'Something went wrong. Please try again.',
    },
  };
  function message(err) {
    const lang = localStorage.getItem('cinechroma_lang') || 'fr';
    const m = MESSAGES[lang] || MESSAGES.en;
    return m[err?.code] || m.defaut;
  }

  /* ---------- Démarrage ---------- */
  // Les anciens « comptes » locaux (sans mot de passe) ne valent plus rien sans session.
  if (!estConnecte() && localStorage.getItem(K.user)) localStorage.removeItem(K.user);

  // Résolu quand la session est vérifiée (et le lien d'email traité s'il y en a un).
  const pret = (async () => {
    let retour = null;
    try { retour = await traiterRetour(); } catch (err) { retour = { type: 'erreur', code: err.code }; }
    if (!retour && estConnecte()) {
      try {
        const s = await session();
        if (s) { await chargerProfil(); await chargerDonnees(); }
      } catch (err) { console.warn('[CineChroma] Session non vérifiée', err); }
    }
    return { connecte: estConnecte(), retour };
  })();

  window.CCAuth = {
    pret, estConnecte, connecter, inscrire, deconnecter, renvoyerConfirmation, motDePasseOublie,
    changerMotDePasse, changerEmail, supprimerCompte, pseudoDisponible, emailDisponible, EMAIL,
    reglesMotDePasse, motDePasseValide, chargerProfil, majProfil,
    chargerDonnees, ajouterFavori, retirerFavori, creerCollection, majCollection, supprimerCollection,
    ajouterACollection, retirerDeCollection, migrerCles, message, CLE_AFFICHE,
    ajouterFavoris, retirerFavoris, ajouterACollectionLot, retirerDeCollectionLot,
    proposerOeuvre, propositionsOuvertes, estAdmin, propositionsATraiter, trancherProposition,
  };
})();
