create type app_role as enum ('super_admin','branch_admin','editor','approver','member');
create type post_status as enum ('draft','pending','published');

create table branches (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null
);

create table members (
  id uuid primary key references auth.users on delete cascade,
  branch_id uuid not null references branches,
  full_name text not null,
  phone text,
  created_at timestamptz not null default now()
);

-- Roles live apart from members so nobody can promote themselves.
create table roles (
  user_id uuid not null references auth.users on delete cascade,
  branch_id uuid not null references branches,
  role app_role not null,
  primary key (user_id, branch_id, role)
);

create table posts (
  id uuid primary key default gen_random_uuid(),
  branch_id uuid not null references branches,
  slug text unique not null,
  title text not null,
  body text not null,
  status post_status not null default 'draft',
  author_id uuid references auth.users,
  approved_by uuid references auth.users,
  published_at timestamptz
);

create function has_role(b uuid, wanted app_role[]) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from roles
    where user_id = auth.uid() and branch_id = b and role = any(wanted));
$$;

alter table branches enable row level security;
alter table members enable row level security;
alter table roles enable row level security;
alter table posts enable row level security;

create policy "public read" on branches for select using (true);
create policy "own profile read" on members for select using (id = auth.uid() or has_role(branch_id, array['branch_admin','super_admin']::app_role[]));
create policy "own profile insert" on members for insert with check (id = auth.uid());
create policy "own profile update" on members for update using (id = auth.uid()) with check (id = auth.uid());
create policy "own roles read" on roles for select using (user_id = auth.uid());

create policy "published is public" on posts for select using (status = 'published');
create policy "staff read" on posts for select using (has_role(branch_id, array['editor','approver','branch_admin','super_admin']::app_role[]));
create policy "editor create" on posts for insert with check (status <> 'published' and has_role(branch_id, array['editor']::app_role[]));
create policy "editor edit unpublished" on posts for update
  using (status <> 'published' and has_role(branch_id, array['editor']::app_role[]))
  with check (status <> 'published' and has_role(branch_id, array['editor']::app_role[]));
create policy "approver publish" on posts for update
  using (has_role(branch_id, array['approver','super_admin']::app_role[]))
  with check (has_role(branch_id, array['approver','super_admin']::app_role[]));

insert into branches (slug, name) values ('port-harcourt','Port Harcourt');
