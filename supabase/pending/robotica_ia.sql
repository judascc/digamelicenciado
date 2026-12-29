-- DRAFT ONLY. NOT APPLIED. Promote to a versioned migration after owner's explicit authorization.
-- The existing dl_is_admin() function controls ownership; no changes to LPX.
begin;
create table public.dl_robot_devices (
 id text primary key check (id ~ '^[a-z0-9-]{1,64}$'),
 name text not null check (char_length(name) between 1 and 60),
 board text not null, firmware_version text,
 hardware_verified boolean not null default false,
 created_at timestamptz not null default now()
);
create table public.dl_robot_telemetry (
 robot_id text not null references public.dl_robot_devices(id) on delete restrict,
 boot_id uuid not null, seq bigint not null check(seq>=0),
 observed_at timestamptz not null, received_at timestamptz not null default now(),
 distance_cm numeric check(distance_cm between 2 and 400),
 temperature_c numeric check(temperature_c between -40 and 85),
 humidity_pct numeric check(humidity_pct between 0 and 100),
 rssi_dbm integer check(rssi_dbm between -120 and 0),
 soil_adc integer check(soil_adc between 0 and 4095),
 motion boolean,
 primary key(robot_id,boot_id,seq)
);
create index dl_robot_telemetry_recent on public.dl_robot_telemetry(robot_id,received_at desc);
create table public.dl_robot_sensors (
 robot_id text not null references public.dl_robot_devices(id) on delete restrict,
 sensor_id text not null, model text not null, unit text,
 calibrated_at timestamptz, primary key(robot_id,sensor_id)
);
create table public.dl_robot_firmware (
 robot_id text not null references public.dl_robot_devices(id) on delete restrict,
 version text not null, sha256 text check(sha256 ~ '^[0-9a-f]{64}$'),
 status text not null default 'draft' check(status in ('draft','bench-tested','approved')),
 created_at timestamptz not null default now(), primary key(robot_id,version)
);
-- No executable command queue. Audit-only simulation records, explicitly disjoint from telemetry.
create table public.dl_robot_simulation_audit (
 id uuid primary key default gen_random_uuid(), robot_id text not null references public.dl_robot_devices(id),
 command text not null check(command in ('avanzar','retroceder','izquierda','derecha','stop')),
 accepted boolean not null, reason text not null, created_at timestamptz not null default now()
);
alter table public.dl_robot_devices enable row level security;
alter table public.dl_robot_telemetry enable row level security;
alter table public.dl_robot_sensors enable row level security;
alter table public.dl_robot_firmware enable row level security;
alter table public.dl_robot_simulation_audit enable row level security;
revoke all on public.dl_robot_devices,public.dl_robot_telemetry,public.dl_robot_sensors,public.dl_robot_firmware,public.dl_robot_simulation_audit from public,anon,authenticated;
grant select on public.dl_robot_devices,public.dl_robot_telemetry,public.dl_robot_sensors,public.dl_robot_firmware,public.dl_robot_simulation_audit to authenticated;
create policy dl_robot_owner_read on public.dl_robot_devices for select to authenticated using ((select public.dl_is_admin()));
create policy dl_robot_owner_read on public.dl_robot_telemetry for select to authenticated using ((select public.dl_is_admin()));
create policy dl_robot_owner_read on public.dl_robot_sensors for select to authenticated using ((select public.dl_is_admin()));
create policy dl_robot_owner_read on public.dl_robot_firmware for select to authenticated using ((select public.dl_is_admin()));
create policy dl_robot_owner_read on public.dl_robot_simulation_audit for select to authenticated using ((select public.dl_is_admin()));
-- A future restricted ingest worker needs explicit device-bound authentication, grants and retention.
-- No seed readings, no public writes, no credential storage, no scheduled jobs.
commit;
