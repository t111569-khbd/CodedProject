create table public.topics (
  id text primary key check (id <> ''),
  name_ar text not null check (btrim(name_ar) <> ''),
  name_en text,
  keywords text[] default '{}'
);

create table public.job_titles (
  id text primary key check (id <> ''),
  name_ar text not null check (btrim(name_ar) <> ''),
  name_en text
);

create table public.documents (
  id bigint generated always as identity primary key,
  type text not null check (type in ('decision', 'law', 'circular')),
  number text not null check (btrim(number) <> ''),
  year integer not null check (year between 1900 and 2099),
  status text not null default 'in_force' check (status in ('in_force', 'cancelled')),
  issue_date date,
  reference text,
  topic_id text references public.topics (id),
  job_ids text[] default '{}',
  related_ids bigint[] default '{}',
  title_ar text not null check (btrim(title_ar) <> ''),
  title_en text,
  body_ar text[] not null check (cardinality(body_ar) > 0),
  body_en text[],
  memo_ar text[],
  memo_en text[],
  constraint documents_type_number_year_key unique (type, number, year),
  constraint documents_memo_laws_only check (type = 'law' or (memo_ar is null and memo_en is null))
);

create index documents_topic_id_idx on public.documents (topic_id);

comment on column public.documents.job_ids is 'ids from job_titles; not checked by the database';
comment on column public.documents.related_ids is 'ids of other documents; not checked by the database';

-- Closed to visitors until access rules are added.
alter table public.topics enable row level security;
alter table public.job_titles enable row level security;
alter table public.documents enable row level security;
