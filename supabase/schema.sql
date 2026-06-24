-- ─────────────────────────────────────────────────────────────────────────────
-- Mis Estudios · Esquema de base de datos (cursos + guías) con RLS
-- Acceso: lectura para usuarios autenticados; escritura sólo del propietario.
-- ─────────────────────────────────────────────────────────────────────────────

create extension if not exists pgcrypto;

-- ── Tablas ──────────────────────────────────────────────────────────────────

create table if not exists public.courses (
  id          uuid primary key default gen_random_uuid(),
  slug        text unique not null,
  title       text not null,
  description text,
  icon        text,
  accent      text,
  sort_order  int  not null default 0,
  created_by  uuid default auth.uid() references auth.users (id) on delete set null,
  created_at  timestamptz not null default now()
);

create table if not exists public.guides (
  id          uuid primary key default gen_random_uuid(),
  course_id   uuid not null references public.courses (id) on delete cascade,
  slug        text not null,
  title       text not null,
  summary     text,
  content     text not null default '',
  tags        text[] not null default '{}',
  flashcards  jsonb not null default '[]'::jsonb,
  quiz        jsonb not null default '[]'::jsonb,
  sort_order  int  not null default 0,
  created_by  uuid default auth.uid() references auth.users (id) on delete set null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (course_id, slug)
);

create index if not exists guides_course_id_idx on public.guides (course_id);

-- Material de memorización (añade las columnas en instalaciones ya existentes).
alter table public.guides add column if not exists flashcards jsonb not null default '[]'::jsonb;
alter table public.guides add column if not exists quiz       jsonb not null default '[]'::jsonb;

-- ── updated_at automático en guías ──────────────────────────────────────────

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists guides_set_updated_at on public.guides;
create trigger guides_set_updated_at
  before update on public.guides
  for each row execute function public.set_updated_at();

-- ── Row Level Security ──────────────────────────────────────────────────────

alter table public.courses enable row level security;
alter table public.guides  enable row level security;

-- Lectura: cualquier usuario autenticado puede ver todo el material de estudio.
drop policy if exists "courses_select_authenticated" on public.courses;
create policy "courses_select_authenticated" on public.courses
  for select to authenticated using (true);

drop policy if exists "guides_select_authenticated" on public.guides;
create policy "guides_select_authenticated" on public.guides
  for select to authenticated using (true);

-- Inserción: usuarios autenticados, siempre como propietarios.
drop policy if exists "courses_insert_own" on public.courses;
create policy "courses_insert_own" on public.courses
  for insert to authenticated with check (created_by = auth.uid());

drop policy if exists "guides_insert_own" on public.guides;
create policy "guides_insert_own" on public.guides
  for insert to authenticated with check (created_by = auth.uid());

-- Actualización: sólo el propietario.
drop policy if exists "courses_update_own" on public.courses;
create policy "courses_update_own" on public.courses
  for update to authenticated using (created_by = auth.uid()) with check (created_by = auth.uid());

drop policy if exists "guides_update_own" on public.guides;
create policy "guides_update_own" on public.guides
  for update to authenticated using (created_by = auth.uid()) with check (created_by = auth.uid());

-- Borrado: sólo el propietario.
drop policy if exists "courses_delete_own" on public.courses;
create policy "courses_delete_own" on public.courses
  for delete to authenticated using (created_by = auth.uid());

drop policy if exists "guides_delete_own" on public.guides;
create policy "guides_delete_own" on public.guides
  for delete to authenticated using (created_by = auth.uid());
