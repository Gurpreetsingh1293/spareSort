create table sparesort_private.voice_usage (
  usage_day date not null,
  session_token uuid not null references sparesort_private.demo_sessions(session_token) on delete cascade,
  requests integer not null default 0 check (requests >= 0),
  primary key (usage_day, session_token)
);
alter table sparesort_private.voice_usage enable row level security;
revoke all on sparesort_private.voice_usage from public, anon, authenticated;

create function sparesort_private.claim_voice_request(token uuid)
returns text language plpgsql security definer set search_path = ''
as $$
declare
  today date := (now() at time zone 'UTC')::date;
  session_count integer;
  global_count bigint;
begin
  if token is null or not exists (
    select 1 from sparesort_private.demo_sessions where session_token = token
  ) then
    return 'invalid';
  end if;
  perform pg_catalog.pg_advisory_xact_lock(274091883);
  select coalesce(sum(requests), 0)::bigint into global_count
    from sparesort_private.voice_usage where usage_day = today;
  select coalesce(max(requests), 0) into session_count
    from sparesort_private.voice_usage where usage_day = today and session_token = token;
  if global_count >= 60 or session_count >= 8 then
    return 'limit';
  end if;
  insert into sparesort_private.voice_usage(usage_day, session_token, requests)
    values(today, token, 1)
  on conflict (usage_day, session_token) do update set requests = sparesort_private.voice_usage.requests + 1;
  return 'ok';
end;
$$;

revoke all on function sparesort_private.claim_voice_request(uuid) from public, anon, authenticated;
grant usage on schema sparesort_private to service_role;
grant execute on function sparesort_private.claim_voice_request(uuid) to service_role;

create function public.sparesort_claim_voice_request(token uuid)
returns text language sql security invoker set search_path = ''
as $$ select sparesort_private.claim_voice_request(token); $$;
revoke all on function public.sparesort_claim_voice_request(uuid) from public, anon, authenticated;
grant execute on function public.sparesort_claim_voice_request(uuid) to service_role;
