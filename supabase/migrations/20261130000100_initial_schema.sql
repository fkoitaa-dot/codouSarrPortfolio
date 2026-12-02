
-- ============================================================
-- COCO PORTFOLIO : INITIALISATION DE LA BASE DE DONNEES
-- Cette migration cree les tables sans supprimer les donnees
-- existantes du portfolio.
-- ============================================================

-- 1. Fonction de mise a jour automatique des dates
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;


-- Comptes administrateurs : un seul compte autorise
create table if not exists public.admin_users (
  singleton boolean primary key default true
    check (singleton = true),
  user_id uuid not null unique
    references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
-- 3. Fonction securisee de verification administrateur
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = (select auth.uid())
  );
$$;

-- 4. Projets du portfolio
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  category text,
  short_description text,
  description text,
  context text,
  target_audience text,
  cover_image text,
  gallery text[] not null default '{}',
  published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. Informations du profil
create table if not exists public.profile (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  role text,
  bio text,
   email text,
  avatar_url text,
  is_primary boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists profile_single_primary
on public.profile (is_primary)
where is_primary = true;
-- Informations privées du profil
create table if not exists public.profile_private (
  profile_id uuid primary key references public.profile(id) on delete cascade,
  location text,
  cv_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profile_private enable row level security;

revoke all on public.profile_private from anon, authenticated;

grant select, insert, update, delete
on public.profile_private to authenticated;


drop policy if exists "profile_private_admin_manage"
on public.profile_private;
create policy "profile_private_admin_manage"
on public.profile_private
for all
to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

drop trigger if exists profile_private_updated_at
on public.profile_private;
create trigger profile_private_updated_at
before update on public.profile_private
for each row execute function public.set_updated_at();
-- 6. Competences
create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text,
  level integer check (level between 0 and 100),
  published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 7. Experiences et parcours
create table if not exists public.experiences (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  organization text,
  location text,
  description text,
  start_date date,
  end_date date,
  published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint experiences_dates_valid
    check (end_date is null or start_date is null or end_date >= start_date)
);

-- 8. Index pour accelerer les recherches et tris
create index if not exists projects_published_order
on public.projects (published, sort_order);

create index if not exists skills_published_order
on public.skills (published, sort_order);

create index if not exists experiences_published_order
on public.experiences (published, sort_order);

-- 9. Activation de la securite RLS
alter table public.admin_users enable row level security;
alter table public.projects enable row level security;
alter table public.profile enable row level security;
alter table public.skills enable row level security;
alter table public.experiences enable row level security;

-- 10. Droits de lecture de l'administrateur
drop policy if exists "admin_users_read_self" on public.admin_users;

create policy "admin_users_read_self"
on public.admin_users
for select
to authenticated
using (user_id = (select auth.uid()));

-- 11. Lecture publique des projets publies
drop policy if exists "projects_public_read" on public.projects;
create policy "projects_public_read"
on public.projects
for select
to anon, authenticated
using (published = true or (select public.is_admin()));

-- 12. Lecture publique du profil principal
drop policy if exists "profile_public_read" on public.profile;
create policy "profile_public_read"
on public.profile
for select
to anon, authenticated
using (is_primary = true or (select public.is_admin()));

-- 13. Lecture publique des competences publiees
drop policy if exists "skills_public_read" on public.skills;
create policy "skills_public_read"
on public.skills
for select
to anon, authenticated
using (published = true or (select public.is_admin()));

-- 14. Lecture publique des experiences publiees
drop policy if exists "experiences_public_read" on public.experiences;
create policy "experiences_public_read"
on public.experiences
for select
to anon, authenticated
using (published = true or (select public.is_admin()));

-- 15. Gestion des projets reservee a l'administrateur
drop policy if exists "projects_admin_manage" on public.projects;
create policy "projects_admin_manage"
on public.projects
for all
to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

-- 16. Gestion du profil reservee a l'administrateur
drop policy if exists "profile_admin_manage" on public.profile;
create policy "profile_admin_manage"
on public.profile
for all
to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

-- 17. Gestion des competences reservee a l'administrateur
drop policy if exists "skills_admin_manage" on public.skills;
create policy "skills_admin_manage"
on public.skills
for all
to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

-- 18. Gestion des experiences reservee a l'administrateur
drop policy if exists "experiences_admin_manage" on public.experiences;
create policy "experiences_admin_manage"
on public.experiences
for all
to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

-- 19. Permissions SQL
grant select on public.admin_users to authenticated;
grant select on public.projects, public.profile, public.skills, public.experiences
to anon, authenticated;

grant insert, update, delete
on public.projects, public.profile, public.skills, public.experiences
to authenticated;

grant execute on function public.is_admin() to anon, authenticated;

-- 20. Mise a jour automatique des dates
drop trigger if exists projects_updated_at on public.projects;
create trigger projects_updated_at
before update on public.projects
for each row execute function public.set_updated_at();

drop trigger if exists profile_updated_at on public.profile;
create trigger profile_updated_at
before update on public.profile
for each row execute function public.set_updated_at();

drop trigger if exists skills_updated_at on public.skills;
create trigger skills_updated_at
before update on public.skills
for each row execute function public.set_updated_at();

drop trigger if exists experiences_updated_at on public.experiences;
create trigger experiences_updated_at
before update on public.experiences
for each row execute function public.set_updated_at();
