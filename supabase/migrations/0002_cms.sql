-- CMS: rich posts, media library (Cloudflare R2), events, photo gallery.
-- Run after 0001_base.sql (the original schema.sql). Safe to read top to bottom.

-- ---------- helpers ----------
create function is_staff(b uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select has_role(b, array['editor','approver','branch_admin','super_admin']::app_role[]);
$$;

-- Approvers decide what goes public.
create function is_approver(b uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select has_role(b, array['approver','super_admin']::app_role[]);
$$;

-- ---------- posts: extend ----------
alter table posts
  alter column body drop not null,
  alter column body set default '',
  add column category text not null default 'Announcement'
    check (category in ('Announcement','Meeting','Culture','Welfare','Statement')),
  add column summary text not null default '' check (char_length(summary) <= 400),
  add column body_json jsonb,
  add column body_html text not null default '' check (char_length(body_html) <= 500000),
  add column cover_url text,
  add column cover_alt text,
  add column sample boolean not null default false,
  add column review_note text,
  add column created_at timestamptz not null default now(),
  add column updated_at timestamptz not null default now(),
  add constraint posts_title_len check (char_length(title) between 1 and 200),
  add constraint posts_slug_fmt check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$');

create index posts_public_idx on posts (status, published_at desc);

-- ---------- media (files live in R2; this table is the catalogue) ----------
create type media_kind as enum ('image','video','document');

create table media (
  id uuid primary key default gen_random_uuid(),
  branch_id uuid not null references branches,
  object_key text unique not null,
  url text not null,
  kind media_kind not null,
  content_type text not null,
  size_bytes bigint not null check (size_bytes > 0),
  width int,
  height int,
  title text not null default '' check (char_length(title) <= 200),
  alt text not null default '' check (char_length(alt) <= 300),
  status text not null default 'pending' check (status in ('pending','ready')),
  uploaded_by uuid references auth.users default auth.uid(),
  created_at timestamptz not null default now()
);
create index media_branch_idx on media (branch_id, created_at desc);

-- ---------- events ----------
create table events (
  id uuid primary key default gen_random_uuid(),
  branch_id uuid not null references branches,
  slug text unique not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (char_length(title) between 1 and 200),
  description text not null default '' check (char_length(description) <= 5000),
  event_date date not null,
  start_time text check (char_length(start_time) <= 40),
  venue text not null default '' check (char_length(venue) <= 300),
  cover_url text,
  cover_alt text,
  status post_status not null default 'draft',
  author_id uuid references auth.users,
  approved_by uuid references auth.users,
  published_at timestamptz,
  review_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index events_public_idx on events (status, event_date);

-- ---------- gallery ----------
create table gallery_albums (
  id uuid primary key default gen_random_uuid(),
  branch_id uuid not null references branches,
  slug text unique not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (char_length(title) between 1 and 200),
  description text not null default '' check (char_length(description) <= 2000),
  album_date date,
  cover_url text,
  cover_alt text,
  status post_status not null default 'draft',
  author_id uuid references auth.users,
  approved_by uuid references auth.users,
  published_at timestamptz,
  review_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table gallery_items (
  id uuid primary key default gen_random_uuid(),
  album_id uuid not null references gallery_albums on delete cascade,
  kind media_kind not null check (kind in ('image','video')),
  url text not null,
  alt text not null default '' check (char_length(alt) <= 300),
  caption text not null default '' check (char_length(caption) <= 500),
  position int not null default 0,
  created_at timestamptz not null default now()
);
create index gallery_items_album_idx on gallery_items (album_id, position);

-- ---------- tamper-proof workflow fields ----------
-- Whatever a client sends, these fields are set by the database:
--   author_id    = who created it (never changes)
--   approved_by / published_at = set only at the moment an approver publishes
create function workflow_guard() returns trigger language plpgsql as $$
begin
  if tg_op = 'INSERT' then
    new.author_id := auth.uid();
    new.created_at := now();
  else
    new.author_id := old.author_id;
    new.created_at := old.created_at;
  end if;

  if new.status = 'published' then
    if tg_op = 'INSERT' or old.status <> 'published' then
      new.approved_by := auth.uid();
      new.published_at := now();
    else
      new.approved_by := old.approved_by;
      new.published_at := old.published_at;
    end if;
    new.review_note := null;
  else
    new.approved_by := null;
    new.published_at := null;
  end if;

  new.updated_at := now();
  return new;
end $$;

create trigger posts_guard before insert or update on posts for each row execute function workflow_guard();
create trigger events_guard before insert or update on events for each row execute function workflow_guard();
create trigger albums_guard before insert or update on gallery_albums for each row execute function workflow_guard();

-- ---------- row level security ----------
alter table media enable row level security;
alter table events enable row level security;
alter table gallery_albums enable row level security;
alter table gallery_items enable row level security;

-- posts: 0001 gave editors create/edit-unpublished and approvers update. Add the rest.
create policy "approver create" on posts for insert with check (is_approver(branch_id));
create policy "editor delete own draft" on posts for delete
  using (status = 'draft' and author_id = auth.uid() and has_role(branch_id, array['editor']::app_role[]));
create policy "approver delete" on posts for delete using (is_approver(branch_id));

-- media: staff only (public pages carry the URLs they need)
create policy "staff read media" on media for select using (is_staff(branch_id));
create policy "staff add media" on media for insert with check (is_staff(branch_id) and uploaded_by = auth.uid());
create policy "staff edit media" on media for update using (is_staff(branch_id)) with check (is_staff(branch_id));
create policy "own media delete" on media for delete using (uploaded_by = auth.uid() and is_staff(branch_id));
create policy "approver media delete" on media for delete using (is_approver(branch_id));

-- events and albums share one pattern
create policy "events public" on events for select using (status = 'published');
create policy "events staff read" on events for select using (is_staff(branch_id));
create policy "events editor create" on events for insert
  with check (status <> 'published' and has_role(branch_id, array['editor']::app_role[]));
create policy "events approver create" on events for insert with check (is_approver(branch_id));
create policy "events editor edit" on events for update
  using (status <> 'published' and has_role(branch_id, array['editor']::app_role[]))
  with check (status <> 'published' and has_role(branch_id, array['editor']::app_role[]));
create policy "events approver edit" on events for update
  using (is_approver(branch_id)) with check (is_approver(branch_id));
create policy "events editor delete draft" on events for delete
  using (status = 'draft' and author_id = auth.uid() and has_role(branch_id, array['editor']::app_role[]));
create policy "events approver delete" on events for delete using (is_approver(branch_id));

create policy "albums public" on gallery_albums for select using (status = 'published');
create policy "albums staff read" on gallery_albums for select using (is_staff(branch_id));
create policy "albums editor create" on gallery_albums for insert
  with check (status <> 'published' and has_role(branch_id, array['editor']::app_role[]));
create policy "albums approver create" on gallery_albums for insert with check (is_approver(branch_id));
create policy "albums editor edit" on gallery_albums for update
  using (status <> 'published' and has_role(branch_id, array['editor']::app_role[]))
  with check (status <> 'published' and has_role(branch_id, array['editor']::app_role[]));
create policy "albums approver edit" on gallery_albums for update
  using (is_approver(branch_id)) with check (is_approver(branch_id));
create policy "albums editor delete draft" on gallery_albums for delete
  using (status = 'draft' and author_id = auth.uid() and has_role(branch_id, array['editor']::app_role[]));
create policy "albums approver delete" on gallery_albums for delete using (is_approver(branch_id));

-- gallery items follow their album. Helpers read the album without RLS recursion.
create function album_branch(a uuid) returns uuid
language sql stable security definer set search_path = public as $$
  select branch_id from gallery_albums where id = a;
$$;
create function album_status(a uuid) returns post_status
language sql stable security definer set search_path = public as $$
  select status from gallery_albums where id = a;
$$;

create policy "items public" on gallery_items for select
  using (exists (select 1 from gallery_albums a where a.id = album_id and a.status = 'published'));
create policy "items staff read" on gallery_items for select using (is_staff(album_branch(album_id)));
create policy "items editor write" on gallery_items for all
  using (album_status(album_id) <> 'published' and has_role(album_branch(album_id), array['editor']::app_role[]))
  with check (album_status(album_id) <> 'published' and has_role(album_branch(album_id), array['editor']::app_role[]));
create policy "items approver write" on gallery_items for all
  using (is_approver(album_branch(album_id))) with check (is_approver(album_branch(album_id)));

-- ---------- privileges (RLS above decides which rows) ----------
grant select on branches to anon, authenticated;
grant select, insert, update on members to authenticated;
grant select on roles to authenticated;
grant select on posts, events, gallery_albums, gallery_items to anon;
grant select, insert, update, delete on posts, events, gallery_albums, gallery_items, media to authenticated;
