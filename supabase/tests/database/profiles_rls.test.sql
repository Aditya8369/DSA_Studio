
begin;

create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;

select plan(15);

insert into auth.users (id, email)
values
    ('00000000-0000-4000-8000-000000000001', 'profile-a@example.test'),
    ('00000000-0000-4000-8000-000000000002', 'profile-b@example.test');

-- Authenticate as User A.
set local role authenticated;
set local "request.jwt.claim.sub" =
    '00000000-0000-4000-8000-000000000001';

select is(
    auth.uid(),
    '00000000-0000-4000-8000-000000000001'::uuid,
    'User A identity is established'
);

-- Same insert-on-conflict behavior used by authentication PR.
select lives_ok(
    $$insert into public.profiles (id, username, display_name, avatar_url)
      values (
          '00000000-0000-4000-8000-000000000001',
          'profile_test_a',
          'User A',
          null
      )
      on conflict (id) do nothing$$,
    'User A can initialize their own profile'
);

select is(
    (
        select display_name from public.profiles
        where id = auth.uid()
    ),
    'User A'::text,
    'User A can read their profile'
);

select throws_ok(
    $$insert into public.profiles (id, username)
      values (
          '00000000-0000-4000-8000-000000000002',
          'unauthorized'
      )$$,
    '42501', null,
    'User A cannot create User B profile'
);

with changed as (
    update public.profiles
    set display_name = 'Customized name'
    where id = auth.uid()
    returning id
)
select is(
    (select count(*) from changed),
    1::bigint,
    'User A can update their own profile'
);

select lives_ok(
    $$insert into public.profiles (id, display_name)
      values (
          '00000000-0000-4000-8000-000000000001',
          'GitHub name'
      )
      on conflict (id) do nothing$$,
    'Repeated authentication does not duplicate profiles'
);

select is(
    (
        select display_name from public.profiles
        where id = auth.uid()
    ),
    'Customized name'::text,
    'Repeated login preserves profile customization'
);

-- Switch to User B.
set local "request.jwt.claim.sub" =
    '00000000-0000-4000-8000-000000000002';

select lives_ok(
    $$insert into public.profiles (id)
      values ('00000000-0000-4000-8000-000000000002')$$,
    'User B can create a profile without optional metadata'
);

select is(
    (select count(*) from public.profiles where id = auth.uid()),
    1::bigint,
    'User B can read their own profile'
);

select is(
    (
        select count(*) from public.profiles
        where id = '00000000-0000-4000-8000-000000000001'
    ),
    0::bigint,
    'User B cannot read User A profile'
);

with changed as (
    update public.profiles
    set display_name = 'Unauthorized edit'
    where id = '00000000-0000-4000-8000-000000000001'
    returning id
)
select is(
    (select count(*) from changed),
    0::bigint,
    'User B cannot update User A profile'
);

reset role;

select is(
    (
        select display_name from public.profiles
        where id = '00000000-0000-4000-8000-000000000001'
    ),
    'Customized name'::text,
    'Unauthorized update did not modify User A data'
);

-- Anonymous visitor.
set local role anon;
set local "request.jwt.claim.sub" = '';

select throws_ok(
    $$select * from public.profiles$$,
    '42501', null,
    'Anonymous visitor cannot read profiles'
);

select throws_ok(
    $$insert into public.profiles (id)
      values ('00000000-0000-4000-8000-000000000001')$$,
    '42501', null,
    'Anonymous visitor cannot create profiles'
);

select throws_ok(
    $$update public.profiles set display_name = 'Unauthorized'$$,
    '42501', null,
    'Anonymous visitor cannot update profiles'
);

reset role;

select * from finish();

rollback;
