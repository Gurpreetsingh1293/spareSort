create schema if not exists sparesort_private;
revoke all on schema sparesort_private from public;
create table sparesort_private.demo_sessions (
  session_token uuid primary key,
  revision integer not null default 1 check (revision > 0),
  state jsonb not null check (jsonb_typeof(state) = 'object' and octet_length(state::text) <= 2097152),
  updated_at timestamptz not null default now()
);
alter table sparesort_private.demo_sessions enable row level security;
revoke all on sparesort_private.demo_sessions from anon, authenticated, public;

create function sparesort_private.read_demo(token uuid)
returns jsonb language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object('revision', revision, 'state', state)
  from sparesort_private.demo_sessions
  where session_token = token and token is not null;
$$;

create function sparesort_private.save_demo(token uuid, expected_revision integer, payload jsonb)
returns integer language plpgsql security definer set search_path = ''
as $$
declare next_revision integer;
begin
  if token is null or expected_revision is null or expected_revision < 0 or payload is null or jsonb_typeof(payload) <> 'object' or octet_length(payload::text) > 2097152 then
    raise exception 'Invalid demo session';
  end if;
  if expected_revision = 0 then
    insert into sparesort_private.demo_sessions(session_token, revision, state)
    values(token, 1, payload) on conflict do nothing returning revision into next_revision;
  else
    update sparesort_private.demo_sessions set state = payload, revision = revision + 1, updated_at = now()
    where session_token = token and revision = expected_revision
    returning revision into next_revision;
  end if;
  if next_revision is null then
    raise exception 'Demo was changed in another tab. Reload and try again.' using errcode = '40001';
  end if;
  return next_revision;
end;
$$;

revoke all on function sparesort_private.read_demo(uuid) from public;
revoke all on function sparesort_private.save_demo(uuid, integer, jsonb) from public;
grant usage on schema sparesort_private to anon, authenticated;
grant execute on function sparesort_private.read_demo(uuid) to anon, authenticated;
grant execute on function sparesort_private.save_demo(uuid, integer, jsonb) to anon, authenticated;

create function public.sparesort_demo_read(token uuid)
returns jsonb language sql stable security invoker set search_path = ''
as $$ select sparesort_private.read_demo(token); $$;

create function public.sparesort_demo_save(token uuid, expected_revision integer, payload jsonb)
returns integer language sql security invoker set search_path = ''
as $$ select sparesort_private.save_demo(token, expected_revision, payload); $$;

revoke all on function public.sparesort_demo_read(uuid) from public;
revoke all on function public.sparesort_demo_save(uuid, integer, jsonb) from public;
grant execute on function public.sparesort_demo_read(uuid), public.sparesort_demo_save(uuid, integer, jsonb) to anon, authenticated;
