-- CineChroma — base Supabase (PostgreSQL)
-- À coller en entier dans Supabase > SQL Editor > Run. Peut être relancé sans perte de données.
--
-- Lecture publique, écriture réservée à la clé secrète (import depuis scripts/export_supabase.py).
-- La recherche reproduit app.js : ΔE CIE76 en LAB, couverture minimale de 10 %, modes ET / OU.

create schema if not exists extensions;
create extension if not exists fuzzystrmatch with schema extensions;
grant usage on schema extensions to anon, authenticated, service_role;

-- ─── Tables ──────────────────────────────────────────────────────────

create table if not exists public.oeuvres (
  id             bigint  not null,
  type_media     text    not null check (type_media in ('movie', 'tv')),
  titre          text    not null default '',
  titre_en       text,
  titre_ja       text,
  titre_original text,
  realisateur    text,
  date_sortie    date,
  langue         text    not null default '',
  genres         text[]  not null default '{}',
  est_serie      boolean not null default false,
  est_anime      boolean not null default false,
  est_classique  boolean not null default false,
  note           float8  not null default 0,
  popularite     float8  not null default 0,
  score_pop      float8  not null default 0,   -- getFilmPopularityScore
  mots           text    not null default '',  -- titre + titre original + réalisateur, normalisés
  detail         jsonb   not null default '{}', -- le reste de la fiche (résumés, budget, saisons…)
  empreinte      text    not null default '',  -- pour ne renvoyer que ce qui a changé
  primary key (id, type_media)
);

-- Une ligne par affiche. l/a/b = couleur en LAB, p = part de l'affiche en %.
create table if not exists public.affiches (
  oeuvre_id  bigint   not null,
  type_media text     not null,
  position   smallint not null,
  categorie  text     not null,
  chemin     text     not null,   -- nom du fichier TMDb, ex. /abc.jpg
  hexs       text[]   not null,
  l1 float8, a1 float8, b1 float8, p1 float8,
  l2 float8, a2 float8, b2 float8, p2 float8,
  l3 float8, a3 float8, b3 float8, p3 float8,
  l4 float8, a4 float8, b4 float8, p4 float8,
  l5 float8, a5 float8, b5 float8, p5 float8,
  primary key (oeuvre_id, type_media, position),
  foreign key (oeuvre_id, type_media) references public.oeuvres (id, type_media) on delete cascade
);

create index if not exists oeuvres_score_pop on public.oeuvres (score_pop desc, id);

-- ─── Droits : tout le monde lit, personne n'écrit avec la clé publique ─

alter table public.oeuvres  enable row level security;
alter table public.affiches enable row level security;
drop policy if exists "lecture publique" on public.oeuvres;
drop policy if exists "lecture publique" on public.affiches;
create policy "lecture publique" on public.oeuvres  for select using (true);
create policy "lecture publique" on public.affiches for select using (true);
revoke all on public.oeuvres, public.affiches from anon, authenticated;
grant select on public.oeuvres, public.affiches to anon, authenticated;
grant select, insert, update, delete on public.oeuvres, public.affiches to service_role;

-- ─── Outils couleur ──────────────────────────────────────────────────

-- Mêmes formules que rgbToLab dans app.js
create or replace function public.hex_vers_lab(p_hex text)
returns float8[] language plpgsql immutable set search_path = '' as $$
declare
  h text := ltrim(p_hex, '#');
  c float8[] := '{}';
  v float8; x float8; y float8; z float8;
begin
  if h !~ '^[0-9a-fA-F]{6}$' then
    raise exception 'Couleur invalide : %', p_hex using errcode = '22023';
  end if;
  for i in 0..2 loop
    v := ('x' || substr(h, 1 + 2 * i, 2))::bit(8)::int / 255.0::float8;
    c := c || case when v <= 0.04045 then v / 12.92
                   else power((v + 0.055) / 1.055, 2.4::float8) end;
  end loop;
  x := (c[1] * 0.4124 + c[2] * 0.3576 + c[3] * 0.1805) / 0.9505;
  y :=  c[1] * 0.2126 + c[2] * 0.7152 + c[3] * 0.0722;
  z := (c[1] * 0.0193 + c[2] * 0.1192 + c[3] * 0.9505) / 1.0890;
  x := case when x > 0.008856 then cbrt(x) else 7.787 * x + 16.0 / 116 end;
  y := case when y > 0.008856 then cbrt(y) else 7.787 * y + 16.0 / 116 end;
  z := case when z > 0.008856 then cbrt(z) else 7.787 * z + 16.0 / 116 end;
  return array[116 * y - 16, 500 * (x - y), 200 * (y - z)];
end $$;

-- ΔE entre deux couleurs LAB
create or replace function public.delta_e(l float8, a float8, b float8, l2 float8, a2 float8, b2 float8)
returns float8 language sql immutable as $$
  select sqrt((l - l2) * (l - l2) + (a - a2) * (a - a2) + (b - b2) * (b - b2))
$$;

-- ─── Recherche ───────────────────────────────────────────────────────

create or replace function public.recherche(
  p_couleurs  text[]  default '{}',          -- ex. {E50914,0F7C8C}, 5 au maximum
  p_tolerance float8  default 30,
  p_mode      text    default 'and',         -- and | or
  p_media     text    default 'all',         -- all | movie | tv | anime
  p_texte     text    default '',            -- déjà normalisé : minuscules, sans accents
  p_genres    text[]  default '{}',
  p_langues   text[]  default '{}',
  p_classiques boolean default false,
  p_styles    text[]  default '{textless}',  -- style d'affiche préféré
  p_tri       text    default 'popularity',  -- popularity | relevance | rating | date | title
  p_limite    int     default 60,
  p_decalage  int     default 0
) returns jsonb language plpgsql stable set search_path = '' as $$
declare
  labs    float8[] := '{}';
  hexa    text;
  n       int := coalesce(cardinality(p_couleurs), 0);
  mots_q  text[] := regexp_split_to_array(trim(coalesce(p_texte, '')), '\s+');
  retour  jsonb;
begin
  if n > 5 then
    raise exception '5 couleurs au maximum' using errcode = '22023';
  end if;
  if length(p_texte) > 100 then
    raise exception 'Texte trop long' using errcode = '22023';
  end if;
  if not (p_tolerance > 0 and p_tolerance <= 100) then
    raise exception 'Tolérance invalide' using errcode = '22023';
  end if;
  foreach hexa in array coalesce(p_couleurs, '{}') loop
    labs := labs || public.hex_vers_lab(hexa);
  end loop;

  with films as materialized (
    -- cle_n / cle_t : clés de tri, transportées jusqu'au bout pour ne jamais rejointoyer les œuvres
    select o.id, o.type_media, o.score_pop,
      case p_tri when 'rating' then o.note
                 when 'date' then extract(epoch from coalesce(o.date_sortie, date '1970-01-01'))::float8 end as cle_n,
      case when p_tri = 'title' then lower(o.titre) end as cle_t
    from public.oeuvres o
    where (p_media = 'all'
           or (p_media = 'movie' and not o.est_serie and not o.est_anime)
           or (p_media = 'tv'    and o.est_serie and not o.est_anime)
           or (p_media = 'anime' and o.est_anime))
      and (coalesce(cardinality(p_genres), 0) = 0  or o.genres && p_genres)
      and (coalesce(cardinality(p_langues), 0) = 0 or o.langue = any (p_langues))
      and (not p_classiques or o.est_classique)
      -- chaque mot cherché doit figurer dans un mot du titre, fautes de frappe comprises
      and (coalesce(trim(p_texte), '') = '' or not exists (
        select 1 from unnest(mots_q) q
        where strpos(o.mots, q) = 0
          and not (length(q) >= 4 and exists (
            select 1 from unnest(string_to_array(o.mots, ' ')) m
            where m <> ''
              and abs(length(m) - length(q)) <= case when length(q) > 5 then 2 else 1 end
              and extensions.levenshtein(q, m) <= case when length(q) > 5 then 2 else 1 end))))
  ),
  couleurs as (
    select labs[3 * i - 2] as l, labs[3 * i - 1] as a, labs[3 * i] as b
    from generate_series(1, n) i
  ),
  par_couleur as (
    select x.oeuvre_id, x.type_media, x.position, x.categorie, x.score_pop, x.cle_n, x.cle_t,
      case when
             (case when d1 <= p_tolerance then p1 else 0 end) + (case when d2 <= p_tolerance then p2 else 0 end)
           + (case when d3 <= p_tolerance then p3 else 0 end) + (case when d4 <= p_tolerance then p4 else 0 end)
           + (case when d5 <= p_tolerance then p5 else 0 end) < 10 then 0
      else (case when d1 <= p_tolerance then power(1 - d1 / p_tolerance, 1.5) * p1 else 0 end)
         + (case when d2 <= p_tolerance then power(1 - d2 / p_tolerance, 1.5) * p2 else 0 end)
         + (case when d3 <= p_tolerance then power(1 - d3 / p_tolerance, 1.5) * p3 else 0 end)
         + (case when d4 <= p_tolerance then power(1 - d4 / p_tolerance, 1.5) * p4 else 0 end)
         + (case when d5 <= p_tolerance then power(1 - d5 / p_tolerance, 1.5) * p5 else 0 end)
      end as s
    from (
      select f.oeuvre_id, f.type_media, f.position, f.categorie, o.score_pop, o.cle_n, o.cle_t, f.p1, f.p2, f.p3, f.p4, f.p5,
        public.delta_e(f.l1, f.a1, f.b1, c.l, c.a, c.b) as d1,
        public.delta_e(f.l2, f.a2, f.b2, c.l, c.a, c.b) as d2,
        public.delta_e(f.l3, f.a3, f.b3, c.l, c.a, c.b) as d3,
        public.delta_e(f.l4, f.a4, f.b4, c.l, c.a, c.b) as d4,
        public.delta_e(f.l5, f.a5, f.b5, c.l, c.a, c.b) as d5
      -- seulement les affiches des œuvres filtrées
      from films o
      join public.affiches f on f.oeuvre_id = o.id and f.type_media = o.type_media
      cross join couleurs c
      offset 0   -- calcule chaque distance une seule fois
    ) x
  ),
  par_affiche as (
    select oeuvre_id, type_media, position, score_pop, cle_n, cle_t,
      (categorie = any (p_styles)) as prefere,
      case when p_mode = 'or' then sum(s) else exp(sum(ln(s))) end as score
    from par_couleur
    where s > 0   -- écarte tout de suite les affiches sans la couleur
    group by oeuvre_id, type_media, position, categorie, score_pop, cle_n, cle_t
    having p_mode = 'or' or count(*) = n
  ),
  retenus as materialized (
    -- sans couleur : toutes les œuvres filtrées
    select id, type_media, score_pop, cle_n, cle_t, 0::float8 as score, null::smallint as position
    from films where n = 0
    union all
    -- avec couleurs : celles dont une affiche convient, et l'affiche à montrer
    -- (style préféré s'il contient la couleur, sinon la meilleure)
    select oeuvre_id, type_media, score_pop, cle_n, cle_t, max(score),
      (array_agg(position order by prefere desc, score desc, position))[1]
    from par_affiche where n > 0
    group by oeuvre_id, type_media, score_pop, cle_n, cle_t
  ),
  page as (
    select r.*, row_number() over (order by
        case when p_tri = 'relevance' then r.score end desc nulls last,
        r.cle_n desc nulls last, r.cle_t asc nulls last,
        r.score_pop desc, r.id, r.type_media) as rang
    from retenus r
    order by rang
    limit least(greatest(p_limite, 1), 100) offset greatest(p_decalage, 0)
  )
  select jsonb_build_object(
    'total', (select count(*) from retenus),
    'oeuvres', coalesce((
      select jsonb_agg(jsonb_build_object(
          'id', o.id, 'type_media', o.type_media,
          'titre', o.titre, 'titre_en', o.titre_en, 'titre_ja', o.titre_ja, 'titre_original', o.titre_original,
          'realisateur', o.realisateur, 'date_sortie', o.date_sortie,
          'est_serie', o.est_serie, 'est_anime', o.est_anime,
          'score', p.score,
          'affiche', (
            select jsonb_build_object('position', a.position, 'categorie', a.categorie, 'chemin', a.chemin, 'hexs', a.hexs)
            from public.affiches a
            where a.oeuvre_id = p.id and a.type_media = p.type_media
              and (p.position is null or a.position = p.position)
            order by (a.categorie = any (p_styles)) desc, a.position
            limit 1)
        ) order by p.rang)
      from page p
      join public.oeuvres o on o.id = p.id and o.type_media = p.type_media), '[]'::jsonb)
  ) into retour;
  return retour;
end $$;

-- ─── Fiche complète d'une œuvre ──────────────────────────────────────

create or replace function public.fiche(p_id bigint, p_type text)
returns jsonb language sql stable set search_path = '' as $$
  select o.detail || jsonb_build_object(
    'id', o.id, 'type_media', o.type_media, 'titre', o.titre, 'titre_en', o.titre_en, 'titre_ja', o.titre_ja,
    'titre_original', o.titre_original, 'realisateur', o.realisateur,
    'date_sortie', coalesce(o.date_sortie::text, ''), 'langue_origine', o.langue, 'genres', to_jsonb(o.genres),
    'est_serie', o.est_serie, 'est_anime', o.est_anime, 'note_moyenne', o.note, 'popularite', o.popularite,
    'affiches_globales', coalesce((
      select jsonb_agg(jsonb_build_object(
        'categorie', a.categorie, 'chemin', a.chemin,
        'palette', (select jsonb_agg(jsonb_build_object('hex', h.hex, 'weight', (array[a.p1, a.p2, a.p3, a.p4, a.p5])[h.i]) order by h.i)
                    from unnest(a.hexs) with ordinality h(hex, i))
      ) order by a.position)
      from public.affiches a where a.oeuvre_id = o.id and a.type_media = o.type_media), '[]'::jsonb))
  from public.oeuvres o where o.id = p_id and o.type_media = p_type
$$;

-- ─── Palettes proches ────────────────────────────────────────────────

-- ΔE entre une couleur et la plus proche d'une palette (couleurs absentes = null, ignorées)
create or replace function public.delta_e_palette(
  l float8, a float8, b float8,
  l1 float8, a1 float8, b1 float8, l2 float8, a2 float8, b2 float8, l3 float8, a3 float8, b3 float8,
  l4 float8, a4 float8, b4 float8, l5 float8, a5 float8, b5 float8)
returns float8 language sql immutable as $$
  select sqrt(least(
    (l - l1) * (l - l1) + (a - a1) * (a - a1) + (b - b1) * (b - b1),
    (l - l2) * (l - l2) + (a - a2) * (a - a2) + (b - b2) * (b - b2),
    (l - l3) * (l - l3) + (a - a3) * (a - a3) + (b - b3) * (b - b3),
    (l - l4) * (l - l4) + (a - a4) * (a - a4) + (b - b4) * (b - b4),
    (l - l5) * (l - l5) + (a - a5) * (a - a5) + (b - b5) * (b - b5)))
$$;

create or replace function public.palettes_proches(p_id bigint, p_type text, p_position int, p_limite int default 8)
returns jsonb language plpgsql stable set search_path = '' as $$
declare
  r public.affiches;
  retour jsonb;
begin
  select * into r from public.affiches
  where oeuvre_id = p_id and type_media = p_type and position = p_position;
  if not found or r.l3 is null then return '[]'::jsonb; end if;

  with d as (
    select c.oeuvre_id, c.type_media, c.position, c.chemin, (
        ( r.p1 * public.delta_e_palette(r.l1, r.a1, r.b1, c.l1,c.a1,c.b1, c.l2,c.a2,c.b2, c.l3,c.a3,c.b3, c.l4,c.a4,c.b4, c.l5,c.a5,c.b5)
        + r.p2 * public.delta_e_palette(r.l2, r.a2, r.b2, c.l1,c.a1,c.b1, c.l2,c.a2,c.b2, c.l3,c.a3,c.b3, c.l4,c.a4,c.b4, c.l5,c.a5,c.b5)
        + r.p3 * public.delta_e_palette(r.l3, r.a3, r.b3, c.l1,c.a1,c.b1, c.l2,c.a2,c.b2, c.l3,c.a3,c.b3, c.l4,c.a4,c.b4, c.l5,c.a5,c.b5)
        + coalesce(r.p4 * public.delta_e_palette(r.l4, r.a4, r.b4, c.l1,c.a1,c.b1, c.l2,c.a2,c.b2, c.l3,c.a3,c.b3, c.l4,c.a4,c.b4, c.l5,c.a5,c.b5), 0)
        + coalesce(r.p5 * public.delta_e_palette(r.l5, r.a5, r.b5, c.l1,c.a1,c.b1, c.l2,c.a2,c.b2, c.l3,c.a3,c.b3, c.l4,c.a4,c.b4, c.l5,c.a5,c.b5), 0)
        ) / (r.p1 + r.p2 + r.p3 + coalesce(r.p4, 0) + coalesce(r.p5, 0))
      + ( c.p1 * public.delta_e_palette(c.l1, c.a1, c.b1, r.l1,r.a1,r.b1, r.l2,r.a2,r.b2, r.l3,r.a3,r.b3, r.l4,r.a4,r.b4, r.l5,r.a5,r.b5)
        + c.p2 * public.delta_e_palette(c.l2, c.a2, c.b2, r.l1,r.a1,r.b1, r.l2,r.a2,r.b2, r.l3,r.a3,r.b3, r.l4,r.a4,r.b4, r.l5,r.a5,r.b5)
        + c.p3 * public.delta_e_palette(c.l3, c.a3, c.b3, r.l1,r.a1,r.b1, r.l2,r.a2,r.b2, r.l3,r.a3,r.b3, r.l4,r.a4,r.b4, r.l5,r.a5,r.b5)
        + coalesce(c.p4 * public.delta_e_palette(c.l4, c.a4, c.b4, r.l1,r.a1,r.b1, r.l2,r.a2,r.b2, r.l3,r.a3,r.b3, r.l4,r.a4,r.b4, r.l5,r.a5,r.b5), 0)
        + coalesce(c.p5 * public.delta_e_palette(c.l5, c.a5, c.b5, r.l1,r.a1,r.b1, r.l2,r.a2,r.b2, r.l3,r.a3,r.b3, r.l4,r.a4,r.b4, r.l5,r.a5,r.b5), 0)
        ) / (c.p1 + c.p2 + c.p3 + coalesce(c.p4, 0) + coalesce(c.p5, 0))
      ) / 2 as distance
    from public.affiches c
    where c.l3 is not null and not (c.oeuvre_id = p_id and c.type_media = p_type)
  ),
  meilleures as (
    select distinct on (oeuvre_id, type_media) * from d order by oeuvre_id, type_media, distance, position
  ),
  choix as (
    select * from meilleures order by distance, oeuvre_id limit least(greatest(p_limite, 1), 24)
  )
  select coalesce(jsonb_agg(jsonb_build_object(
      'id', o.id, 'type_media', o.type_media, 'titre', o.titre, 'titre_en', o.titre_en, 'titre_ja', o.titre_ja,
      'date_sortie', o.date_sortie, 'position', c.position, 'chemin', c.chemin, 'distance', c.distance
    ) order by c.distance, o.id), '[]'::jsonb)
  into retour
  from choix c join public.oeuvres o on o.id = c.oeuvre_id and o.type_media = c.type_media;
  return retour;
end $$;

-- ─── Import (clé secrète uniquement) ─────────────────────────────────

create or replace function public.empreintes()
returns jsonb language sql stable set search_path = '' as $$
  select coalesce(jsonb_object_agg(type_media || ':' || id, empreinte), '{}'::jsonb) from public.oeuvres
$$;

-- Remplace un lot d'œuvres et leurs affiches, en une seule transaction
create or replace function public.importer_lot(p_oeuvres jsonb, p_affiches jsonb)
returns int language plpgsql set search_path = '' as $$
declare nb int;
begin
  delete from public.oeuvres o
  using jsonb_to_recordset(p_oeuvres) as x(id bigint, type_media text)
  where o.id = x.id and o.type_media = x.type_media;
  insert into public.oeuvres  select * from jsonb_populate_recordset(null::public.oeuvres, p_oeuvres);
  get diagnostics nb = row_count;
  insert into public.affiches select * from jsonb_populate_recordset(null::public.affiches, p_affiches);
  return nb;
end $$;

create or replace function public.retirer_oeuvres(p_cles text[])
returns int language plpgsql set search_path = '' as $$
declare nb int;
begin
  delete from public.oeuvres where type_media || ':' || id = any (p_cles);
  get diagnostics nb = row_count;
  return nb;
end $$;

revoke execute on function public.empreintes()                  from public, anon, authenticated;
revoke execute on function public.importer_lot(jsonb, jsonb)    from public, anon, authenticated;
revoke execute on function public.retirer_oeuvres(text[])       from public, anon, authenticated;
grant  execute on function public.empreintes(), public.importer_lot(jsonb, jsonb), public.retirer_oeuvres(text[]) to service_role;

grant execute on function
  public.recherche(text[], float8, text, text, text, text[], text[], boolean, text[], text, int, int),
  public.fiche(bigint, text), public.palettes_proches(bigint, text, int, int)
to anon, authenticated;
