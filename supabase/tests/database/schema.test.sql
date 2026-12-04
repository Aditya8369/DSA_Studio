
begin;

create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;

select plan(18);

-- Verify tables.
select has_table('public', 'profiles', 'Profiles table exists');
select has_table('public', 'sheets', 'Sheets table exists');
select has_table('public', 'sheet_share_links', 'Share links table exists');

-- Verify RLS on all three tables.
select is(
    (
        select count(*)
        from pg_tables
        where schemaname = 'public'
          and tablename in ('profiles', 'sheets', 'sheet_share_links')
          and rowsecurity = true
    ),
    3::bigint,
    'RLS is enabled on all three tables'
);

-- Verify indexes.
select ok(
    to_regclass('public.sheets_owner_id_idx') is not null,
    'Sheet ownership index exists'
);

select ok(
    to_regclass('public.sheet_share_links_sheet_id_idx') is not null,
    'Share link ownership index exists'
);

-- Create temporary test users.
insert into auth.users (id, email)
values
    ('00000000-0000-4000-8000-000000000001', 'schema-a@example.test'),
    ('00000000-0000-4000-8000-000000000002', 'schema-b@example.test');

insert into public.profiles (id, username, updated_at)
values (
    '00000000-0000-4000-8000-000000000001',
    'schema_test_user',
    '2000-01-01T00:00:00Z'
);

-- Foreign key constraints.
select throws_ok(
    $$insert into public.profiles (id)
      values ('00000000-0000-4000-8000-000000000099')$$,
    '23503', null,
    'Profile must reference an existing auth user'
);

select throws_ok(
    $$insert into public.sheets (owner_id, title)
      values ('00000000-0000-4000-8000-000000000099', 'Invalid owner')$$,
    '23503', null,
    'Sheet must reference an existing profile'
);

select throws_ok(
    $$insert into public.sheet_share_links (sheet_id, token_hash)
      values (
          '00000000-0000-4000-8000-000000000099',
          repeat('a', 64)
      )$$,
    '23503', null,
    'Share link must reference an existing sheet'
);

-- Username uniqueness.
select throws_ok(
    $$insert into public.profiles (id, username)
      values (
          '00000000-0000-4000-8000-000000000002',
          'schema_test_user'
      )$$,
    '23505', null,
    'Duplicate usernames are rejected'
);

-- Sheet constraints.
select throws_ok(
    $$insert into public.sheets (owner_id, title)
      values ('00000000-0000-4000-8000-000000000001', '   ')$$,
    '23514', null,
    'Blank sheet titles are rejected'
);

select throws_ok(
    $$insert into public.sheets (owner_id, title, status)
      values (
          '00000000-0000-4000-8000-000000000001',
          'Invalid status',
          'invalid'
      )$$,
    '23514', null,
    'Invalid sheet status is rejected'
);

select throws_ok(
    $$insert into public.sheets (owner_id, title, status)
      values (
          '00000000-0000-4000-8000-000000000001',
          'Missing snapshot',
          'published'
      )$$,
    '23514', null,
    'Published sheet requires a snapshot and timestamp'
);

insert into public.sheets (id, owner_id, title, updated_at)
values (
    '10000000-0000-4000-8000-000000000001',
    '00000000-0000-4000-8000-000000000001',
    'Test sheet',
    '2000-01-01T00:00:00Z'
);

-- Share token constraints.
select throws_ok(
    $$insert into public.sheet_share_links (sheet_id, token_hash)
      values (
          '10000000-0000-4000-8000-000000000001',
          'raw-token'
      )$$,
    '23514', null,
    'Invalid token hash format is rejected'
);

insert into public.sheet_share_links (sheet_id, token_hash)
values (
    '10000000-0000-4000-8000-000000000001',
    repeat('a', 64)
);

select throws_ok(
    $$insert into public.sheet_share_links (sheet_id, token_hash)
      values (
          '10000000-0000-4000-8000-000000000001',
          repeat('a', 64)
      )$$,
    '23505', null,
    'Duplicate token hashes are rejected'
);

-- Automatic timestamp updates.
update public.profiles
set display_name = 'Updated name'
where id = '00000000-0000-4000-8000-000000000001';

select is(
    (
        select updated_at
        from public.profiles
        where id = '00000000-0000-4000-8000-000000000001'
    ),
    now(),
    'Profile updated_at is maintained automatically'
);

update public.sheets
set title = 'Updated sheet'
where id = '10000000-0000-4000-8000-000000000001';

select is(
    (
        select updated_at
        from public.sheets
        where id = '10000000-0000-4000-8000-000000000001'
    ),
    now(),
    'Sheet updated_at is maintained automatically'
);

-- Verify cascading account deletion.
delete from auth.users
where id = '00000000-0000-4000-8000-000000000001';

select ok(
    not exists (
        select 1 from public.profiles
        where id = '00000000-0000-4000-8000-000000000001'
    )
    and not exists (
        select 1 from public.sheets
        where id = '10000000-0000-4000-8000-000000000001'
    )
    and not exists (
        select 1 from public.sheet_share_links
        where sheet_id = '10000000-0000-4000-8000-000000000001'
    ),
    'Account deletion cascades to dependent records'
);

select * from finish();

rollback;
