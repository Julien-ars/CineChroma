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
  p_tri       text    default 'popularity',  -- popularity | relevance | rating | recent | upcoming (date, title : anciens liens)
  p_limite    int     default 60,
  p_decalage  int     default 0
) returns jsonb language plpgsql stable set search_path = '' as $$
declare
  lab     float8[];
  n       int := coalesce(cardinality(p_couleurs), 0);
  mots_q  text[] := regexp_split_to_array(trim(coalesce(p_texte, '')), '\s+');
  src     text;             -- affiches avec leur score, construit couleur par couleur
  score   text := '0::float8';
  retour  jsonb;
begin
  if n > 5 then
    raise exception '5 couleurs au maximum' using errcode = '22023';
  end if;
  if length(p_texte) > 100 then
    raise exception 'Texte trop long' using errcode = '22023';
  end if;
  if p_tolerance is null or not (p_tolerance > 0 and p_tolerance <= 100) then
    raise exception 'Tolérance invalide' using errcode = '22023';
  end if;

  src := 'select f.*, o.score_pop, o.cle_n, o.cle_t
          from films o join public.affiches f on f.oeuvre_id = o.id and f.type_media = o.type_media';

  -- Une couche par couleur. En mode ET, une affiche écartée par une couleur n'est plus
  -- examinée pour les suivantes. « offset 0 » évite de recalculer les distances.
  -- g = 1 - ΔE / tolérance (0 au-delà) ; g * sqrt(g) = g^1,5, comme dans app.js.
  for i in 1..n loop
    lab := public.hex_vers_lab(p_couleurs[i]);
    src := format($f$
      select x.*, case when
          (case when g%1$s_1 > 0 then p1 else 0 end) + (case when g%1$s_2 > 0 then p2 else 0 end)
        + (case when g%1$s_3 > 0 then p3 else 0 end) + (case when g%1$s_4 > 0 then p4 else 0 end)
        + (case when g%1$s_5 > 0 then p5 else 0 end) < 10 then 0   -- couverture minimale de 10 %%
        else (case when g%1$s_1 > 0 then g%1$s_1 * sqrt(g%1$s_1) * p1 else 0 end)
           + (case when g%1$s_2 > 0 then g%1$s_2 * sqrt(g%1$s_2) * p2 else 0 end)
           + (case when g%1$s_3 > 0 then g%1$s_3 * sqrt(g%1$s_3) * p3 else 0 end)
           + (case when g%1$s_4 > 0 then g%1$s_4 * sqrt(g%1$s_4) * p4 else 0 end)
           + (case when g%1$s_5 > 0 then g%1$s_5 * sqrt(g%1$s_5) * p5 else 0 end) end as s%1$s
      from (select y.*,
          1 - public.delta_e(l1, a1, b1, %3$L::float8, %4$L::float8, %5$L::float8) / %6$L::float8 as g%1$s_1,
          1 - public.delta_e(l2, a2, b2, %3$L::float8, %4$L::float8, %5$L::float8) / %6$L::float8 as g%1$s_2,
          1 - public.delta_e(l3, a3, b3, %3$L::float8, %4$L::float8, %5$L::float8) / %6$L::float8 as g%1$s_3,
          1 - public.delta_e(l4, a4, b4, %3$L::float8, %4$L::float8, %5$L::float8) / %6$L::float8 as g%1$s_4,
          1 - public.delta_e(l5, a5, b5, %3$L::float8, %4$L::float8, %5$L::float8) / %6$L::float8 as g%1$s_5
        from (%2$s) y offset 0) x offset 0
    $f$, i, src, lab[1], lab[2], lab[3], p_tolerance);
    if p_mode is distinct from 'or' then
      src := format('select * from (%s) z where s%s > 0', src, i);
    end if;
    score := case when i = 1 then 's1'
                  when p_mode = 'or' then score || ' + s' || i
                  else score || ' * s' || i end;
  end loop;

  execute format($q$
  with films as materialized (
    -- cle_n / cle_t : clés de tri, transportées jusqu'au bout pour ne jamais rejointoyer les œuvres
    select o.id, o.type_media, o.score_pop,
      case $1 when 'rating' then o.note
              when 'date' then extract(epoch from coalesce(o.date_sortie, date '1970-01-01'))::float8
              when 'recent' then extract(epoch from o.date_sortie)::float8
              when 'upcoming' then -extract(epoch from o.date_sortie)::float8 end as cle_n,   -- la plus proche d'abord
      case when $1 = 'title' then lower(o.titre) end as cle_t
    from public.oeuvres o
    where ($2 = 'all'
           or ($2 = 'movie' and not o.est_serie and not o.est_anime)
           or ($2 = 'tv'    and o.est_serie and not o.est_anime)
           or ($2 = 'anime' and o.est_anime))
      and (coalesce(cardinality($3), 0) = 0 or o.genres && $3)
      and (coalesce(cardinality($4), 0) = 0 or o.langue = any ($4))
      and (not $5 or o.est_classique)
      -- « Récent » : déjà sorties (ou sans date) ; « À venir » : sorties futures (même règle dans app.js)
      and ($1 <> 'recent' or o.date_sortie is null or o.date_sortie <= current_date)
      and ($1 <> 'upcoming' or o.date_sortie > current_date)
      -- chaque mot cherché doit figurer dans un mot du titre, fautes de frappe comprises
      and ($6 = '{""}' or not exists (
        select 1 from unnest($6) q
        where strpos(o.mots, q) = 0
          and not (length(q) >= 4 and exists (
            select 1 from unnest(string_to_array(o.mots, ' ')) m
            where m <> ''
              and abs(length(m) - length(q)) <= case when length(q) > 5 then 2 else 1 end
              and extensions.levenshtein(q, m) <= case when length(q) > 5 then 2 else 1 end))))
  ),
  retenus as materialized (
    %s
  ),
  page as (
    select r.*, row_number() over (order by
        case when $1 = 'relevance' then r.score end desc nulls last,
        r.cle_n desc nulls last, r.cle_t asc nulls last,
        r.score_pop desc, r.id, r.type_media) as rang
    from retenus r
    order by rang
    limit $8 offset $9
  )
  select jsonb_build_object(
    'total', (select count(*) from retenus),
    'oeuvres', coalesce((
      select jsonb_agg(jsonb_build_object(
          'id', o.id, 'type_media', o.type_media,
          'titre', o.titre, 'titre_en', o.titre_en, 'titre_ja', o.titre_ja, 'titre_original', o.titre_original,
          'realisateur', o.realisateur, 'date_sortie', o.date_sortie,
          'est_serie', o.est_serie, 'est_anime', o.est_anime,
          'createur', o.detail -> 'createur', 'nombre_saisons', o.detail -> 'nombre_saisons',
          'score', p.score,
          'affiche', (
            select jsonb_build_object('position', a.position, 'categorie', a.categorie, 'chemin', a.chemin, 'hexs', a.hexs)
            from public.affiches a
            where a.oeuvre_id = p.id and a.type_media = p.type_media
              and (p.position is null or a.position = p.position)
            order by (a.categorie = any ($7)) desc, a.position
            limit 1)
        ) order by p.rang)
      from page p
      join public.oeuvres o on o.id = p.id and o.type_media = p.type_media), '[]'::jsonb))
  $q$,
    case when n = 0 then
      'select id, type_media, score_pop, cle_n, cle_t, 0::float8 as score, null::smallint as position from films'
    else format($r$
      -- une ligne par œuvre, avec l'affiche à montrer : style préféré s'il contient la couleur, sinon la meilleure
      select oeuvre_id as id, type_media, score_pop, cle_n, cle_t, max(score) as score,
        (array_agg(position order by (categorie = any ($7)) desc, score desc, position))[1] as position
      from (select oeuvre_id, type_media, position, categorie, score_pop, cle_n, cle_t, %s as score from (%s) t) u
      where score > 0
      group by oeuvre_id, type_media, score_pop, cle_n, cle_t$r$, score, src) end)
  into retour
  using p_tri, p_media, p_genres, p_langues, coalesce(p_classiques, false), mots_q, coalesce(p_styles, '{}'),
        least(greatest(p_limite, 1), 100), greatest(p_decalage, 0);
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

-- Genres et langues proposés dans les filtres
create or replace function public.listes()
returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'genres',  (select coalesce(jsonb_agg(distinct g), '[]'::jsonb) from public.oeuvres, unnest(genres) g),
    'langues', (select coalesce(jsonb_agg(distinct langue), '[]'::jsonb) from public.oeuvres where langue <> ''))
$$;

-- Plusieurs fiches d'un coup (page Profil : les œuvres des favoris et des collections).
-- Clés « movie_123 » / « tv_456 », 500 au plus ; les œuvres disparues sont ignorées.
create or replace function public.fiches(p_cles text[])
returns jsonb language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(f.fiche) filter (where f.fiche is not null), '[]'::jsonb)
  from (select distinct c from unnest(p_cles[1:500]) c where c ~ '^(movie|tv)_[0-9]{1,12}$') k
  cross join lateral (select public.fiche(split_part(k.c, '_', 2)::bigint, split_part(k.c, '_', 1)) as fiche) f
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

  -- 1. Pré-tri : la moitié « affiche choisie → candidate » de la distance, sur toutes les affiches,
  --    on garde les 4 000 plus proches. 2. Distance complète sur celles-là seulement.
  -- (Mesuré sur 150 affiches au hasard : mêmes 8 résultats que le calcul complet dans 100 % des cas,
  --  pour environ deux fois moins de calcul.)
  with cand as materialized (
    select c.*, ( r.p1 * public.delta_e_palette(r.l1, r.a1, r.b1, c.l1,c.a1,c.b1, c.l2,c.a2,c.b2, c.l3,c.a3,c.b3, c.l4,c.a4,c.b4, c.l5,c.a5,c.b5)
        + r.p2 * public.delta_e_palette(r.l2, r.a2, r.b2, c.l1,c.a1,c.b1, c.l2,c.a2,c.b2, c.l3,c.a3,c.b3, c.l4,c.a4,c.b4, c.l5,c.a5,c.b5)
        + r.p3 * public.delta_e_palette(r.l3, r.a3, r.b3, c.l1,c.a1,c.b1, c.l2,c.a2,c.b2, c.l3,c.a3,c.b3, c.l4,c.a4,c.b4, c.l5,c.a5,c.b5)
        + coalesce(r.p4 * public.delta_e_palette(r.l4, r.a4, r.b4, c.l1,c.a1,c.b1, c.l2,c.a2,c.b2, c.l3,c.a3,c.b3, c.l4,c.a4,c.b4, c.l5,c.a5,c.b5), 0)
        + coalesce(r.p5 * public.delta_e_palette(r.l5, r.a5, r.b5, c.l1,c.a1,c.b1, c.l2,c.a2,c.b2, c.l3,c.a3,c.b3, c.l4,c.a4,c.b4, c.l5,c.a5,c.b5), 0)
        ) as moitie
    from public.affiches c
    where c.l3 is not null and not (c.oeuvre_id = p_id and c.type_media = p_type)
    order by moitie
    limit 4000
  ),
  d as (
    select c.oeuvre_id, c.type_media, c.position, c.chemin, (
        c.moitie / (r.p1 + r.p2 + r.p3 + coalesce(r.p4, 0) + coalesce(r.p5, 0))
      + ( c.p1 * public.delta_e_palette(c.l1, c.a1, c.b1, r.l1,r.a1,r.b1, r.l2,r.a2,r.b2, r.l3,r.a3,r.b3, r.l4,r.a4,r.b4, r.l5,r.a5,r.b5)
        + c.p2 * public.delta_e_palette(c.l2, c.a2, c.b2, r.l1,r.a1,r.b1, r.l2,r.a2,r.b2, r.l3,r.a3,r.b3, r.l4,r.a4,r.b4, r.l5,r.a5,r.b5)
        + c.p3 * public.delta_e_palette(c.l3, c.a3, c.b3, r.l1,r.a1,r.b1, r.l2,r.a2,r.b2, r.l3,r.a3,r.b3, r.l4,r.a4,r.b4, r.l5,r.a5,r.b5)
        + coalesce(c.p4 * public.delta_e_palette(c.l4, c.a4, c.b4, r.l1,r.a1,r.b1, r.l2,r.a2,r.b2, r.l3,r.a3,r.b3, r.l4,r.a4,r.b4, r.l5,r.a5,r.b5), 0)
        + coalesce(c.p5 * public.delta_e_palette(c.l5, c.a5, c.b5, r.l1,r.a1,r.b1, r.l2,r.a2,r.b2, r.l3,r.a3,r.b3, r.l4,r.a4,r.b4, r.l5,r.a5,r.b5), 0)
        ) / (c.p1 + c.p2 + c.p3 + coalesce(c.p4, 0) + coalesce(c.p5, 0))
      ) / 2 as distance
    from cand c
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
  public.fiche(bigint, text), public.fiches(text[]), public.listes(), public.palettes_proches(bigint, text, int, int)
to anon, authenticated;

-- Délai par requête pour les visiteurs sans compte (clé publique) : 6 s au lieu de 3 s.
-- À chaud, recherche et palettes proches répondent en moins d'une seconde, mais le petit
-- serveur gratuit a des pics à 2-4 s (données froides, processeur partagé) qui faisaient
-- échouer 3 à 11 % des appels. Le site abandonne de lui-même à 8 s (CONFIG.SUPABASE_TIMEOUT).
alter role anon set statement_timeout = '6s';
notify pgrst, 'reload config';

-- ─── Comptes (Supabase Auth) ─────────────────────────────────────────
-- Mots de passe et sessions : gérés par Supabase Auth (auth.users), jamais par le site.
-- Chaque visiteur connecté ne lit et n'écrit que ses propres lignes (RLS).
-- Clé d'une affiche : « movie_123:2 » = type_media, id TMDb, position de l'affiche.

create table if not exists public.profils (
  id          uuid primary key references auth.users (id) on delete cascade,
  pseudo      text not null check (pseudo ~ '^[A-Za-z0-9_.-]{3,20}$'),
  nom         text check (char_length(nom) <= 80),
  age         smallint check (age between 13 and 120),
  avatar      text check (char_length(avatar) <= 100000),
  cree_le     timestamptz not null default now()
);
create unique index if not exists profils_pseudo_unique on public.profils (lower(pseudo));

create table if not exists public.favoris (
  user_id  uuid not null default auth.uid() references auth.users (id) on delete cascade,
  cle      text not null check (cle ~ '^(movie|tv)_[0-9]+:[0-9]+$'),
  cree_le  timestamptz not null default now(),
  primary key (user_id, cle)
);

create table if not exists public.collections (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  titre        text not null check (char_length(titre) between 1 and 80),
  description  text check (char_length(description) <= 300),
  cree_le      timestamptz not null default now()
);
create index if not exists collections_user on public.collections (user_id);

create table if not exists public.collection_affiches (
  collection_id  uuid not null references public.collections (id) on delete cascade,
  cle            text not null check (cle ~ '^(movie|tv)_[0-9]+:[0-9]+$'),
  ajoute_le      timestamptz not null default now(),
  primary key (collection_id, cle)
);

alter table public.profils             enable row level security;
alter table public.favoris             enable row level security;
alter table public.collections         enable row level security;
alter table public.collection_affiches enable row level security;

drop policy if exists "profil : le sien" on public.profils;
create policy "profil : le sien" on public.profils for all to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
drop policy if exists "favoris : les siens" on public.favoris;
create policy "favoris : les siens" on public.favoris for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "collections : les siennes" on public.collections;
create policy "collections : les siennes" on public.collections for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "affiches de collection : les siennes" on public.collection_affiches;
create policy "affiches de collection : les siennes" on public.collection_affiches for all to authenticated
  using (exists (select 1 from public.collections c where c.id = collection_id and c.user_id = (select auth.uid())))
  with check (exists (select 1 from public.collections c where c.id = collection_id and c.user_id = (select auth.uid())));

revoke all on public.profils, public.favoris, public.collections, public.collection_affiches from anon, authenticated;
grant select, update (pseudo, nom, age, avatar) on public.profils to authenticated;
grant select, insert, delete on public.favoris, public.collection_affiches to authenticated;
grant select, insert, update (titre, description), delete on public.collections to authenticated;

-- Le profil naît avec le compte, à partir des données envoyées à l'inscription.
create or replace function public.creer_profil()
returns trigger language plpgsql security definer set search_path = '' as $$
declare m jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
begin
  insert into public.profils (id, pseudo, nom, age, avatar)
  values (
    new.id,
    coalesce(nullif(m->>'pseudo', ''), 'membre_' || substr(replace(new.id::text, '-', ''), 1, 8)),
    nullif(m->>'nom', ''),
    case when m->>'age' ~ '^[0-9]{1,3}$' then (m->>'age')::smallint end,
    nullif(m->>'avatar', '')
  );
  return new;
end $$;

drop trigger if exists creer_profil on auth.users;
create trigger creer_profil after insert on auth.users
  for each row execute function public.creer_profil();

create or replace function public.pseudo_disponible(p_pseudo text)
returns boolean language sql stable security definer set search_path = '' as $$
  select p_pseudo ~ '^[A-Za-z0-9_.-]{3,20}$'
     and not exists (select 1 from public.profils where lower(pseudo) = lower(p_pseudo));
$$;

-- Pour la connexion par pseudo : appelée seulement par l'Edge Function « connexion » (clé secrète).
create or replace function public.email_du_pseudo(p_pseudo text)
returns text language sql stable security definer set search_path = '' as $$
  select u.email from public.profils p join auth.users u on u.id = p.id
  where lower(p.pseudo) = lower(p_pseudo);
$$;

create or replace function public.supprimer_mon_compte()
returns void language sql security definer set search_path = '' as $$
  delete from auth.users where id = auth.uid();
$$;

revoke execute on function public.creer_profil()             from public, anon, authenticated;
revoke execute on function public.email_du_pseudo(text)      from public, anon, authenticated;
revoke execute on function public.supprimer_mon_compte()     from public, anon;
revoke execute on function public.pseudo_disponible(text)    from public;
grant  execute on function public.email_du_pseudo(text)      to service_role;
grant  execute on function public.supprimer_mon_compte()     to authenticated;
grant  execute on function public.pseudo_disponible(text)    to anon, authenticated;

-- Inscription : refuser tout de suite un email déjà utilisé (au lieu de la réponse
-- volontairement muette de Supabase Auth). Révèle si une adresse a un compte : choix assumé.
create or replace function public.email_disponible(p_email text)
returns boolean language sql stable security definer set search_path = '' as $$
  select not exists (select 1 from auth.users where lower(email) = lower(trim(p_email)));
$$;
revoke execute on function public.email_disponible(text) from public;
grant  execute on function public.email_disponible(text) to anon, authenticated;


-- ─── Propositions d'œuvres (déc. 2026) ───────────────────────────────
-- Un membre connecté propose une œuvre TMDb ; l'administrateur l'accepte ou la refuse
-- (page admin.html) ; le robot GitHub ajoute les œuvres acceptées aux JSON
-- (scripts/importer_propositions.py), puis l'export les envoie ici.
-- Personne n'écrit dans la table directement : tout passe par les fonctions ci-dessous.

alter table public.profils add column if not exists admin boolean not null default false;
-- (la colonne n'est pas dans le « grant update » des membres : seul le serveur la change)

create table if not exists public.propositions (
  id          bigint generated always as identity primary key,
  tmdb_id     bigint not null check (tmdb_id > 0),
  type_media  text   not null check (type_media in ('movie', 'tv')),
  titre       text   not null check (char_length(titre) between 1 and 200),
  annee       text   check (annee ~ '^[0-9]{4}$'),
  affiche     text   check (affiche ~ '^/[A-Za-z0-9_-]+\.(jpg|jpeg|png)$'),
  user_id     uuid   references auth.users (id) on delete set null,
  statut      text   not null default 'en_attente'
              check (statut in ('en_attente', 'acceptee', 'refusee', 'ajoutee', 'echec')),
  cree_le     timestamptz not null default now(),
  traite_le   timestamptz
);
-- une œuvre ne peut être proposée qu'une fois tant qu'elle n'est pas tranchée ou ajoutée
create unique index if not exists propositions_ouvertes
  on public.propositions (tmdb_id, type_media) where statut in ('en_attente', 'acceptee');
create index if not exists propositions_user on public.propositions (user_id, cree_le);

alter table public.propositions enable row level security;
revoke all on public.propositions from anon, authenticated;
grant select, update on public.propositions to service_role;

create or replace function public.est_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select admin from public.profils where id = auth.uid()), false);
$$;

-- Réponses : ok | deja_presente | deja_proposee | limite (10 par 24 h et par membre)
create or replace function public.proposer_oeuvre(p_id bigint, p_type text, p_titre text, p_annee text, p_affiche text)
returns text language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'non_connecte' using errcode = '28000'; end if;
  if exists (select 1 from public.oeuvres where id = p_id and type_media = p_type) then return 'deja_presente'; end if;
  if exists (select 1 from public.propositions
             where tmdb_id = p_id and type_media = p_type and statut in ('en_attente', 'acceptee')) then
    return 'deja_proposee';
  end if;
  if (select count(*) from public.propositions
      where user_id = auth.uid() and cree_le > now() - interval '24 hours') >= 10 then
    return 'limite';
  end if;
  insert into public.propositions (tmdb_id, type_media, titre, annee, affiche, user_id)
  values (p_id, p_type, left(p_titre, 200), nullif(left(p_annee, 4), ''), nullif(p_affiche, ''), auth.uid());
  return 'ok';
end $$;

-- Parmi ces œuvres TMDb, celles qui attendent déjà une décision (clés « movie:123 »).
create or replace function public.propositions_ouvertes(p_ids bigint[])
returns setof text language sql stable security definer set search_path = '' as $$
  select type_media || ':' || tmdb_id from public.propositions
  where tmdb_id = any (p_ids) and statut in ('en_attente', 'acceptee');
$$;

-- Admin : la file (en attente, acceptées pas encore ajoutées, échecs) et les 50 dernières décisions.
create or replace function public.propositions_a_traiter()
returns table (id bigint, tmdb_id bigint, type_media text, titre text, annee text, affiche text,
               statut text, pseudo text, cree_le timestamptz, traite_le timestamptz)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.est_admin() then raise exception 'reserve_admin' using errcode = '42501'; end if;
  return query
    (select p.id, p.tmdb_id, p.type_media, p.titre, p.annee, p.affiche, p.statut, pr.pseudo, p.cree_le, p.traite_le
       from public.propositions p left join public.profils pr on pr.id = p.user_id
      where p.statut in ('en_attente', 'acceptee', 'echec'))
    union all
    (select p.id, p.tmdb_id, p.type_media, p.titre, p.annee, p.affiche, p.statut, pr.pseudo, p.cree_le, p.traite_le
       from public.propositions p left join public.profils pr on pr.id = p.user_id
      where p.statut in ('refusee', 'ajoutee')
      order by p.traite_le desc nulls last limit 50);
end $$;

-- Admin : accepter (le robot l'ajoutera) ou refuser une proposition en attente.
-- Une acceptée pas encore ajoutée, ou un échec, peut aussi être refusée ou relancée.
create or replace function public.trancher_proposition(p_id bigint, p_accepter boolean)
returns text language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  if not public.est_admin() then raise exception 'reserve_admin' using errcode = '42501'; end if;
  update public.propositions
     set statut = case when p_accepter then 'acceptee' else 'refusee' end, traite_le = now()
   where id = p_id and statut in ('en_attente', 'acceptee', 'echec');
  get diagnostics n = row_count;
  return case when n = 1 then 'ok' else 'introuvable' end;
end $$;

revoke all on function public.est_admin(), public.proposer_oeuvre(bigint, text, text, text, text),
  public.propositions_ouvertes(bigint[]), public.propositions_a_traiter(),
  public.trancher_proposition(bigint, boolean) from public, anon;
grant execute on function public.est_admin(), public.proposer_oeuvre(bigint, text, text, text, text),
  public.propositions_a_traiter(), public.trancher_proposition(bigint, boolean) to authenticated;
grant execute on function public.propositions_ouvertes(bigint[]) to anon, authenticated;

-- Rôle admin : donné à la main sur le serveur, jamais depuis le site :
--   update public.profils set admin = true where id = '<uuid du compte>';
