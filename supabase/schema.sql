-- ============================================================================
-- CAHMAC Back-Office — Schéma Supabase (PostgreSQL + Auth + Row Level Security)
-- Exécutez ce script dans : Supabase Dashboard > SQL Editor > New query
-- ============================================================================

-- Extension UUID
create extension if not exists "pgcrypto";

-- 1. Liste blanche des comptes administrateurs autorisés
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  role text not null default 'admin' check (role in ('super_admin', 'admin', 'manager')),
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

-- Helper sécurisé pour vérifier le rôle administrateur
create or replace function public.is_cahmac_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = auth.uid()
  );
$$;

drop policy if exists "Admins can view own admin record" on public.admin_users;
create policy "Admins can view own admin record"
  on public.admin_users
  for select
  to authenticated
  using (user_id = auth.uid());

-- 2. Table des demandes de devis
create table if not exists public.quote_requests (
  id uuid primary key default gen_random_uuid(),
  ref_code text not null unique,
  client_type text not null check (client_type in ('company', 'individual')),
  agency_id text not null check (agency_id in ('libreville', 'port-gentil', 'franceville', 'moanda')),
  agency_city text not null,
  company text not null default '',
  contact_name text not null,
  email text not null,
  phone text not null,
  sector text not null default '',
  volume text not null default '',
  services text[] not null default '{}',
  details text not null default '',
  status text not null default 'new' check (status in ('new', 'in_progress', 'quoted', 'closed')),
  internal_notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_quote_requests_created_at on public.quote_requests (created_at desc);
create index if not exists idx_quote_requests_status on public.quote_requests (status);
create index if not exists idx_quote_requests_agency on public.quote_requests (agency_id);

alter table public.quote_requests enable row level security;

-- Les visiteurs du site public peuvent uniquement déposer une demande de devis
drop policy if exists "Public can submit quote requests" on public.quote_requests;
create policy "Public can submit quote requests"
  on public.quote_requests
  for insert
  to anon, authenticated
  with check (
    status = 'new'
    and internal_notes = ''
    and length(contact_name) > 0
    and length(email) > 3
  );

-- Seuls les administrateurs vérifiés peuvent lire, modifier ou supprimer les demandes
drop policy if exists "Admins can read quote requests" on public.quote_requests;
create policy "Admins can read quote requests"
  on public.quote_requests
  for select
  to authenticated
  using (public.is_cahmac_admin());

drop policy if exists "Admins can update quote requests" on public.quote_requests;
create policy "Admins can update quote requests"
  on public.quote_requests
  for update
  to authenticated
  using (public.is_cahmac_admin())
  with check (public.is_cahmac_admin());

drop policy if exists "Admins can delete quote requests" on public.quote_requests;
create policy "Admins can delete quote requests"
  on public.quote_requests
  for delete
  to authenticated
  using (public.is_cahmac_admin());

-- 3. Table des membres de l'équipe (optionnelle pour piloter le carrousel depuis /admin)
create table if not exists public.team_members (
  id text primary key,
  name text not null,
  role_fr text not null,
  role_en text not null default '',
  city text not null check (city in ('Libreville', 'Port-Gentil', 'Franceville', 'Moanda')),
  image text not null default '',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.team_members enable row level security;

drop policy if exists "Public can view active team members" on public.team_members;
create policy "Public can view active team members"
  on public.team_members
  for select
  to anon, authenticated
  using (is_active = true or public.is_cahmac_admin());

drop policy if exists "Admins can manage team members" on public.team_members;
create policy "Admins can manage team members"
  on public.team_members
  for all
  to authenticated
  using (public.is_cahmac_admin())
  with check (public.is_cahmac_admin());

-- ============================================================================
-- Étape finale (à exécuter après avoir créé votre utilisateur dans Auth > Users)
-- Remplacez l'adresse e-mail ci-dessous par votre adresse administrateur :
--
-- insert into public.admin_users (user_id, email, role)
-- select id, email, 'super_admin'
-- from auth.users
-- where email = 'managergeneral.cahmac@gmail.com'
-- on conflict (user_id) do nothing;
-- ============================================================================
