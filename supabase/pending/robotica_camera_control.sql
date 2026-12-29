-- Pending owner approval: additive only, dedicated camera commands, no LPX changes.
begin;
create table public.dl_robot_control_session (
 robot_id text primary key references public.dl_robot_devices(id),
 session_id text not null check(session_id ~ '^[0-9a-f]{32}$'),
 last_seen timestamptz not null,
 expires_at timestamptz not null
);
create table public.dl_robot_camera_commands (
 id uuid primary key default gen_random_uuid(),
 robot_id text not null references public.dl_robot_devices(id),
 session_id text not null check(session_id ~ '^[0-9a-f]{32}$'),
 action text not null check(action in ('CAM_STATUS','LED_ON','LED_OFF','CAM_ON','CAM_OFF','PHOTO')),
 state text not null default 'queued' check(state in ('queued','claimed','confirmed','rejected','unconfirmed','expired')),
 created_at timestamptz not null default now(),
 expires_at timestamptz not null,
 claimed_at timestamptz,
 completed_at timestamptz,
 diagnostics jsonb not null default '[]'::jsonb check(jsonb_typeof(diagnostics)='array')
);
create unique index dl_robot_camera_one_pending on public.dl_robot_camera_commands(robot_id) where state in ('queued','claimed');
create index dl_robot_camera_commands_recent on public.dl_robot_camera_commands(robot_id,created_at desc);
alter table public.dl_robot_control_session enable row level security;
alter table public.dl_robot_camera_commands enable row level security;
revoke all on public.dl_robot_control_session,public.dl_robot_camera_commands from public,anon,authenticated,service_role;
grant select,insert,update on public.dl_robot_control_session,public.dl_robot_camera_commands to service_role;
-- No direct authenticated/anon policies; these tables are accessed only by server routes.
commit;
