-- Herde Clothing: run the reconcile job every 10 minutes from the database.
-- Vercel Hobby lets a cron run only once a day, so Supabase calls the route.

create extension if not exists pg_cron;
create extension if not exists pg_net;

-- Holds the reconcile URL and the secret. Only the database function reads it.
create table if not exists public.cron_config (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now()
);

alter table public.cron_config enable row level security;
revoke all on public.cron_config from anon, authenticated;
grant select, insert, update, delete on public.cron_config to service_role;

create trigger cron_config_updated_at
before update on public.cron_config
for each row execute function public.set_updated_at();

-- Calls the reconcile route with the secret from cron_config.
create or replace function public.call_reconcile_cron()
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  v_url text;
  v_secret text;
  v_request bigint;
begin
  select value into v_url from public.cron_config where key = 'reconcile_url';
  select value into v_secret from public.cron_config where key = 'reconcile_secret';

  if v_url is null or v_secret is null then
    raise exception 'cron_config is not set.';
  end if;

  select net.http_get(
    url := v_url,
    headers := jsonb_build_object('Authorization', 'Bearer ' || v_secret),
    timeout_milliseconds := 30000
  ) into v_request;

  return v_request;
end;
$$;

revoke all on function public.call_reconcile_cron() from public, anon, authenticated;
grant execute on function public.call_reconcile_cron() to service_role;

-- Every 10 minutes. A second schedule with the same name replaces the old one.
select cron.schedule('herde-reconcile', '*/10 * * * *', 'select public.call_reconcile_cron()');
