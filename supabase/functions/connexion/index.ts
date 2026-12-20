// CineChroma — connexion par pseudo (Edge Function « connexion »).
// Le navigateur envoie { pseudo, mot_de_passe } ; la fonction retrouve l'email avec la clé
// secrète (jamais renvoyé au navigateur), puis demande la session à Supabase Auth.
// La connexion par email, elle, va directement du navigateur à Supabase Auth.
// Déployée avec verify_jwt = false : la clé publique n'est pas un JWT.

const URL_SB = Deno.env.get('SUPABASE_URL')!;
const cles = (nom: string) => { try { return JSON.parse(Deno.env.get(nom) || '{}'); } catch { return {}; } };
const SECRETE = cles('SUPABASE_SECRET_KEYS').default || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const PUBLIQUE = cles('SUPABASE_PUBLISHABLE_KEYS').default || Deno.env.get('SUPABASE_ANON_KEY')!;

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'apikey, content-type, authorization, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (corps: unknown, status = 200) =>
  new Response(JSON.stringify(corps), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
// Même réponse pour « pseudo inconnu » et « mauvais mot de passe » : on ne révèle pas qui a un compte.
const refus = () => json({ error_code: 'invalid_credentials', msg: 'Invalid login credentials' }, 400);

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ msg: 'POST attendu' }, 405);

  let pseudo = '', motDePasse = '';
  try {
    const corps = await req.json();
    pseudo = String(corps.pseudo || '').trim();
    motDePasse = String(corps.mot_de_passe || '');
  } catch { return refus(); }
  if (!/^[A-Za-z0-9_.-]{3,20}$/.test(pseudo) || !motDePasse) return refus();

  const r = await fetch(`${URL_SB}/rest/v1/rpc/email_du_pseudo`, {
    method: 'POST',
    headers: { apikey: SECRETE, 'Content-Type': 'application/json' },
    body: JSON.stringify({ p_pseudo: pseudo }),
  });
  if (!r.ok) return json({ msg: 'Service indisponible' }, 503);
  const email = await r.json();
  if (!email) return refus();

  const t = await fetch(`${URL_SB}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: { apikey: PUBLIQUE, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: motDePasse }),
  });
  return json(await t.json(), t.status);
});
