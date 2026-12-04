
begin;

create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;

select plan(14);

insert into auth.users (id, email)
values
    ('00000000-0000-4000-8000-000000000001', 'sheet-a@example.test'),
    ('00000000-0000-4000-8000-000000000002', 'sheet-b@example.test');

insert into public.profiles (id)
values
    ('00000000-0000-4000-8000-000000000001'),
    ('00000000-0000-4000-8000-000000000002');

-- Authenticate as User A.
set local role authenticated;
set local "request.jwt.claim.sub" =
    '00000000-0000-4000-8000-000000000001';

select lives_ok(
    $$insert into public.sheets (id, owner_id, title)
      values (
          '10000000-0000-4000-8000-000000000001',
          auth.uid(),
          'Private DSA sheet'
      )$$,
    'User A can create their own sheet'
);

select is(
    (
        select title from public.sheets
        where id = '10000000-0000-4000-8000-000000000001'
    ),
    'Private DSA sheet'::text,
    'User A can read their sheet'
);

with changed as (
    update public.sheets
    set title = 'Updated DSA sheet'
    where id = '10000000-0000-4000-8000-000000000001'
    returning id
)
select is(
    (select count(*) from changed),
    1::bigint,
    'User A can update their sheet'
);

select throws_ok(
    $$insert into public.sheets (owner_id, title)
      values (
          '00000000-0000-4000-8000-000000000002',
          'Forged ownership'
      )$$,
    '42501', null,
    'User A cannot create a sheet for User B'
);

select throws_ok(
    $$update public.sheets
      set owner_id = '00000000-0000-4000-8000-000000000002'
      where id = '10000000-0000-4000-8000-000000000001'$$,
    '42501', null,
    'User A cannot transfer ownership to User B'
);

-- Authenticate as User B.
set local "request.jwt.claim.sub" =
    '00000000-0000-4000-8000-000000000002';

select is(
    (
        select count(*) from public.sheets
        where id = '10000000-0000-4000-8000-000000000001'
    ),
    0::bigint,
    'User B cannot read User A private draft'
);

with changed as (
    update public.sheets
    set title = 'Unauthorized edit'
    where id = '10000000-0000-4000-8000-000000000001'
    returning id
)
select is(
    (select count(*) from changed),
    0::bigint,
    'User B cannot modify User A sheet'
);

with deleted as (
    delete from public.sheets
    where id = '10000000-0000-4000-8000-000000000001'
    returning id
)
select is(
    (select count(*) from deleted),
    0::bigint,
    'User B cannot delete User A sheet'
);

select lives_ok(
    $$insert into public.sheets (id, owner_id, title)
      values (
          '10000000-0000-4000-8000-000000000002',
          auth.uid(),
          'User B sheet'
      )$$,
    'User B can create their own sheet'
);

with deleted as (
    delete from public.sheets
    where id = '10000000-0000-4000-8000-000000000002'
    returning id
)
select is(
    (select count(*) from deleted),
    1::bigint,
    'User B can delete their own sheet'
);

-- Verify User A data remains unchanged.
set local "request.jwt.claim.sub" =
    '00000000-0000-4000-8000-000000000001';

select is(
    (
        select title from public.sheets
        where id = '10000000-0000-4000-8000-000000000001'
    ),
    'Updated DSA sheet'::text,
    'Unauthorized operations did not modify User A sheet'
);

-- Test anonymous access while a private sheet exists.
set local role anon;
set local "request.jwt.claim.sub" = '';

select throws_ok(
    $$select * from public.sheets$$,
    '42501', null,
    'Anonymous visitors cannot read private sheets'
);

select throws_ok(
    $$insert into public.sheets (owner_id, title)
      values (
          '00000000-0000-4000-8000-000000000001',
          'Anonymous sheet'
      )$$,
    '42501', null,
    'Anonymous visitors cannot create sheets'
);

-- Verify owner deletion.
set local role authenticated;
set local "request.jwt.claim.sub" =
    '00000000-0000-4000-8000-000000000001';

with deleted as (
    delete from public.sheets
    where id = '10000000-0000-4000-8000-000000000001'
    returning id
)
select is(
    (select count(*) from deleted),
    1::bigint,
    'User A can delete their own sheet'
);

reset role;

select * from finish();

rollback;
