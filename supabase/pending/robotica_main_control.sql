-- Additive only: segregated bench USB controls, no motor actions.
begin;
create table public.dl_robot_main_session (
 robot_id text primary key references public.dl_robot_devices(id) check(robot_id='explorer-001'),
 session_id text not null check(session_id ~ '^[0-9a-f]{32}$'),
 last_seen timestamptz not null,
 expires_at timestamptz not null
);
create table public.dl_robot_main_commands (
 id uuid primary key default gen_random_uuid(),
 robot_id text not null references public.dl_robot_devices(id) check(robot_id='explorer-001'),
 session_id text not null check(session_id ~ '^[0-9a-f]{32}$'),
 action text not null check(action in ('MAIN_STATUS','SENSOR_READ','LED_RED_ON','LED_GREEN_ON','LED_OFF','LED_AUTO')),
 state text not null default 'queued' check(state in ('queued','claimed','confirmed','rejected','unconfirmed','expired')),
 created_at timestamptz not null default now(),
 expires_at timestamptz not null,
 claimed_at timestamptz,completed_at timestamptz,
 diagnostic text check(diagnostic is null or char_length(diagnostic)<=96)
);
create unique index dl_robot_main_one_pending on public.dl_robot_main_commands(robot_id) where state in ('queued','claimed');
create index dl_robot_main_recent on public.dl_robot_main_commands(robot_id,created_at desc);
alter table public.dl_robot_main_session enable row level security;
alter table public.dl_robot_main_commands enable row level security;
revoke all on public.dl_robot_main_session,public.dl_robot_main_commands from public,anon,authenticated,service_role;
grant select,insert,update on public.dl_robot_main_session,public.dl_robot_main_commands to service_role;
commit;
