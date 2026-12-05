
-- Issue #37: Supabase database foundation
-- Creates profiles, sheets and sheet sharing metadata.

-- =============================================
-- 1. PROFILES
-- =============================================

create table public.profiles (
    id uuid primary key
        references auth.users(id) on delete cascade,

    username text unique,
    display_name text,
    avatar_url text,
    bio text,
    github_url text,

    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

-- =============================================
-- 2. SHEETS
-- =============================================

create table public.sheets (
    id uuid primary key default gen_random_uuid(),

    owner_id uuid not null
        references public.profiles(id) on delete cascade,

    title text not null
        check (length(btrim(title)) > 0),

    description text,

    tags text[] not null default '{}',

    draft_content jsonb not null default '{}'::jsonb,
    published_content jsonb,

    status text not null default 'draft'
        check (status in ('draft', 'published')),

    published_at timestamptz,

    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),

    constraint sheets_published_snapshot_check
        check (
            status <> 'published'
            or (
                published_content is not null
                and published_at is not null
            )
        )
);

-- =============================================
-- 3. SHEET SHARE LINKS
-- =============================================

create table public.sheet_share_links (
    id uuid primary key default gen_random_uuid(),

    sheet_id uuid not null
        references public.sheets(id) on delete cascade,

    token_hash text not null unique
        check (token_hash ~ '^[0-9a-f]{64}$'),

    expires_at timestamptz,
    revoked_at timestamptz,

    created_at timestamptz not null default now()
);

-- =============================================
-- 4. INDEXES
-- =============================================

create index sheets_owner_id_idx
    on public.sheets(owner_id);

create index sheet_share_links_sheet_id_idx
    on public.sheet_share_links(sheet_id);

-- =============================================
-- 5. AUTOMATIC TIMESTAMPS
-- =============================================

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
    new.updated_at = now();
    return new;
end;
$$;

create trigger profiles_set_updated_at
before update on public.profiles
for each row
execute function public.set_updated_at();

create trigger sheets_set_updated_at
before update on public.sheets
for each row
execute function public.set_updated_at();

revoke all on function public.set_updated_at()
from public, anon, authenticated;

-- =============================================
-- 6. SECURITY BY DEFAULT
-- =============================================

alter table public.profiles
    enable row level security;

alter table public.sheets
    enable row level security;

alter table public.sheet_share_links
    enable row level security;

revoke all on table
    public.profiles,
    public.sheets,
    public.sheet_share_links
from public, anon, authenticated;
