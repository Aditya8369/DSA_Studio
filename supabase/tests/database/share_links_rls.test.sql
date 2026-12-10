
begin;

create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;

select plan(14);

insert into auth.users (id, email)
values
    ('00000000-0000-4000-8000-000000000001', 'share-a@example.test'),
    ('00000000-0000-4000-8000-000000000002', 'share-b@example.test');

insert into public.profiles (id)
values
    ('00000000-0000-4000-8000-000000000001'),
    ('00000000-0000-4000-8000-000000000002');

insert into public.sheets (id, owner_id, title)
values
    (
        '10000000-0000-4000-8000-000000000001',
        '00000000-0000-4000-8000-000000000001',
        'User A sheet'
    ),
    (
        '10000000-0000-4000-8000-000000000002',
        '00000000-0000-4000-8000-000000000002',
        'User B sheet'
    );

-- Authenticate as User A.
set local role authenticated;
set local "request.jwt.claim.sub" =
    '00000000-0000-4000-8000-000000000001';

select lives_ok(
    $$insert into public.sheet_share_links (id, sheet_id, token_hash)
      values (
          '20000000-0000-4000-8000-000000000001',
          '10000000-0000-4000-8000-000000000001',
          repeat('a', 64)
      )$$,
    'User A can create a link for their own sheet'
);

select is(
    (
        select count(*) from public.sheet_share_links
        where id = '20000000-0000-4000-8000-000000000001'
    ),
    1::bigint,
    'User A can read their share link'
);

select throws_ok(
    $$insert into public.sheet_share_links (sheet_id, token_hash)
      values (
          '10000000-0000-4000-8000-000000000002',
          repeat('b', 64)
      )$$,
    '42501', null,
    'User A cannot create a link for User B sheet'
);

with changed as (
    update public.sheet_share_links
    set revoked_at = now()
    where id = '20000000-0000-4000-8000-000000000001'
    returning id
)
select is(
    (select count(*) from changed),
    1::bigint,
    'User A can revoke their own share link'
);

select throws_ok(
    $$update public.sheet_share_links
      set sheet_id = '10000000-0000-4000-8000-000000000002'
      where id = '20000000-0000-4000-8000-000000000001'$$,
    '42501', null,
    'User A cannot move a link to User B sheet'
);

-- Authenticate as User B.
set local "request.jwt.claim.sub" =
    '00000000-0000-4000-8000-000000000002';

select is(
    (
        select count(*) from public.sheet_share_links
        where id = '20000000-0000-4000-8000-000000000001'
    ),
    0::bigint,
    'User B cannot enumerate User A share links'
);

with changed as (
    update public.sheet_share_links
    set revoked_at = null
    where id = '20000000-0000-4000-8000-000000000001'
    returning id
)
select is(
    (select count(*) from changed),
    0::bigint,
    'User B cannot modify User A share link'
);

with deleted as (
    delete from public.sheet_share_links
    where id = '20000000-0000-4000-8000-000000000001'
    returning id
)
select is(
    (select count(*) from deleted),
    0::bigint,
    'User B cannot delete User A share link'
);

select lives_ok(
    $$insert into public.sheet_share_links (id, sheet_id, token_hash)
      values (
          '20000000-0000-4000-8000-000000000002',
          '10000000-0000-4000-8000-000000000002',
          repeat('b', 64)
      )$$,
    'User B can create their own share link'
);

-- Anonymous visitor.
set local role anon;
set local "request.jwt.claim.sub" = '';

select throws_ok(
    $$select * from public.sheet_share_links$$,
    '42501', null,
    'Anonymous users cannot enumerate share links'
);

select throws_ok(
    $$insert into public.sheet_share_links (sheet_id, token_hash)
      values (
          '10000000-0000-4000-8000-000000000001',
          repeat('c', 64)
      )$$,
    '42501', null,
    'Anonymous users cannot create share links'
);

select throws_ok(
    $$delete from public.sheet_share_links$$,
    '42501', null,
    'Anonymous users cannot delete share links'
);

-- Confirm User A data is unchanged.
set local role authenticated;
set local "request.jwt.claim.sub" =
    '00000000-0000-4000-8000-000000000001';

select ok(
    (
        select revoked_at is not null
        from public.sheet_share_links
        where id = '20000000-0000-4000-8000-000000000001'
    ),
    'Unauthorized operations did not undo link revocation'
);

with deleted as (
    delete from public.sheet_share_links
    where id = '20000000-0000-4000-8000-000000000001'
    returning id
)
select is(
    (select count(*) from deleted),
    1::bigint,
    'User A can delete their own share link'
);

reset role;

select * from finish();

rollback;
