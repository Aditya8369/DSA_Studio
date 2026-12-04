
-- Issue #37: Ownership-based Row-Level Security

-- =============================================
-- 1. TABLE PRIVILEGES
-- =============================================

grant select, insert, update
on table public.profiles
to authenticated;

grant select, insert, update, delete
on table public.sheets
to authenticated;

grant select, insert, update, delete
on table public.sheet_share_links
to authenticated;

-- =============================================
-- 2. PROFILE POLICIES
-- =============================================

-- Users can read their own profile.
create policy profiles_select_own
on public.profiles
for select
to authenticated
using (
    (select auth.uid()) = id
);

-- Required for first-time OAuth profile creation.
create policy profiles_insert_own
on public.profiles
for insert
to authenticated
with check (
    (select auth.uid()) = id
);

-- Users can update only their own profile.
create policy profiles_update_own
on public.profiles
for update
to authenticated
using (
    (select auth.uid()) = id
)
with check (
    (select auth.uid()) = id
);

-- =============================================
-- 3. SHEET POLICIES
-- =============================================

-- Users can create, read, update and delete
-- only their own sheets.
create policy sheets_manage_own
on public.sheets
for all
to authenticated
using (
    (select auth.uid()) = owner_id
)
with check (
    (select auth.uid()) = owner_id
);

-- =============================================
-- 4. SHARE LINK POLICIES
-- =============================================

-- Only the owner of the associated sheet
-- can manage its share links.
create policy share_links_manage_own
on public.sheet_share_links
for all
to authenticated
using (
    exists (
        select 1
        from public.sheets
        where sheets.id = sheet_share_links.sheet_id
          and sheets.owner_id = (select auth.uid())
    )
)
with check (
    exists (
        select 1
        from public.sheets
        where sheets.id = sheet_share_links.sheet_id
          and sheets.owner_id = (select auth.uid())
    )
);
