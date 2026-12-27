-- PREPARED ONLY. Requires separate, explicit approval before applying.
-- Additive objects in public with dl_ prefix; no changes to existing business tables,
-- auth.users, existing policies or other applications. Review in staging first.
begin;
create table public.dl_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '' check (char_length(display_name)<=100),
  role text not null default 'student' check(role in ('student','teacher')),
  created_at timestamptz not null default now()
);
create table public.dl_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create table public.dl_lesson_keys (
  course_slug text not null, lesson_id text not null, lesson_order int not null check(lesson_order>0),
  correct_answer smallint not null check(correct_answer between 0 and 2),
  primary key(course_slug,lesson_id), unique(course_slug,lesson_order)
);
create table public.dl_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  course_slug text not null, lesson_id text not null,
  attempts integer not null default 0 check(attempts>=0), completed boolean not null default false,
  evidence text not null default '' check(char_length(evidence)<=2000),
  updated_at timestamptz not null default now(),
  primary key(user_id,course_slug,lesson_id),
  foreign key(course_slug,lesson_id) references public.dl_lesson_keys(course_slug,lesson_id)
);
create table public.dl_teacher_applications (
  user_id uuid primary key references auth.users(id) on delete cascade,
  area text not null check(char_length(area) between 3 and 100),
  bio text not null check(char_length(bio) between 30 and 2000),
  status text not null default 'pending' check(status in ('pending','approved','rejected')),
  created_at timestamptz not null default now(), reviewed_at timestamptz
);
create table public.dl_course_drafts (
  id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null check(char_length(title) between 5 and 140),
  area text not null check(char_length(area) between 2 and 100),
  content jsonb not null check(jsonb_typeof(content)='object' and octet_length(content::text)<=150000),
  status text not null default 'pending' check(status in ('pending','approved','rejected')),
  created_at timestamptz not null default now(), reviewed_at timestamptz
);
create table public.dl_test_transactions (
  id uuid primary key default gen_random_uuid(), user_id uuid references auth.users(id) on delete set null,
  source text not null check(source in ('course','event','shop','sponsorship')),
  amount_cop bigint not null check(amount_cop>=0),
  status text not null default 'simulated' check(status='simulated'),
  created_at timestamptz not null default now()
);
-- Restricted catalog of answer keys (not queryable by users).
insert into public.dl_lesson_keys(course_slug,lesson_id,lesson_order,correct_answer) values
  ('arduino','a1',1,1),
  ('arduino','a2',2,2),
  ('arduino','a3',3,0),
  ('arduino','a4',4,1),
  ('arduino','a5',5,2),
  ('arduino','a6',6,1),
  ('arduino','a7',7,0),
  ('arduino','a8',8,1),
  ('arduino','a9',9,2),
  ('arduino','a10',10,0),
  ('python','p1',1,0),
  ('python','p2',2,1),
  ('web','w1',1,1),
  ('web','w2',2,2);
alter table public.dl_profiles enable row level security;
alter table public.dl_admins enable row level security;
alter table public.dl_lesson_keys enable row level security;
alter table public.dl_progress enable row level security;
alter table public.dl_teacher_applications enable row level security;
alter table public.dl_course_drafts enable row level security;
alter table public.dl_test_transactions enable row level security;
revoke all on public.dl_profiles,public.dl_admins,public.dl_lesson_keys,public.dl_progress,public.dl_teacher_applications,public.dl_course_drafts,public.dl_test_transactions from anon,authenticated;
grant select on public.dl_admins,public.dl_profiles,public.dl_progress,public.dl_teacher_applications,public.dl_course_drafts,public.dl_test_transactions to authenticated;
grant insert(user_id,area,bio) on public.dl_teacher_applications to authenticated;
grant insert(owner_id,title,area,content) on public.dl_course_drafts to authenticated;
create function public.dl_is_admin() returns boolean language sql stable security definer set search_path='' as $$
  select exists(select 1 from public.dl_admins where user_id=auth.uid());
$$;
revoke all on function public.dl_is_admin() from public,anon;
grant execute on function public.dl_is_admin() to authenticated;
create policy dl_admin_self_read on public.dl_admins for select to authenticated using(user_id=auth.uid());
create policy dl_profile_read on public.dl_profiles for select to authenticated using(user_id=auth.uid() or public.dl_is_admin());
create policy dl_progress_read on public.dl_progress for select to authenticated using(user_id=auth.uid() or public.dl_is_admin());
create policy dl_app_read on public.dl_teacher_applications for select to authenticated using(user_id=auth.uid() or public.dl_is_admin());
create policy dl_app_submit on public.dl_teacher_applications for insert to authenticated with check(user_id=auth.uid() and status='pending' and reviewed_at is null);
create policy dl_draft_read on public.dl_course_drafts for select to authenticated using(owner_id=auth.uid() or public.dl_is_admin());
create policy dl_draft_submit on public.dl_course_drafts for insert to authenticated with check(owner_id=auth.uid() and status='pending' and reviewed_at is null and (public.dl_is_admin() or exists(select 1 from public.dl_profiles p where p.user_id=auth.uid() and p.role='teacher')));
create policy dl_test_read on public.dl_test_transactions for select to authenticated using(user_id=auth.uid() or public.dl_is_admin());
-- Explicit enrollment only: never add profiles for users of unrelated apps automatically.
create function public.dl_ensure_profile() returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
 insert into public.dl_profiles(user_id) values(auth.uid()) on conflict(user_id) do nothing;
end; $$;
revoke all on function public.dl_ensure_profile() from public,anon;
grant execute on function public.dl_ensure_profile() to authenticated;
-- Transactionally validate catalog, answer and prerequisites. Self-reported evidence only.
create function public.dl_save_attempt(p_course text,p_lesson text,p_answer int,p_evidence text) returns boolean
language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); k public.dl_lesson_keys%rowtype; passed boolean;
begin
 if uid is null then raise exception 'Authentication required'; end if;
 if not exists(select 1 from public.dl_profiles where user_id=uid) then raise exception 'Enrollment required'; end if;
 if p_answer is null or p_answer not between 0 and 2 or p_evidence is null or char_length(trim(p_evidence)) not between 30 and 2000 then raise exception 'Invalid answer or evidence'; end if;
 select * into k from public.dl_lesson_keys where course_slug=p_course and lesson_id=p_lesson;
 if not found then raise exception 'Unknown lesson'; end if;
 perform pg_advisory_xact_lock(hashtext(uid::text),hashtext(p_course));
 if exists(select 1 from public.dl_lesson_keys prior where prior.course_slug=p_course and prior.lesson_order<k.lesson_order and not exists(select 1 from public.dl_progress done where done.user_id=uid and done.course_slug=p_course and done.lesson_id=prior.lesson_id and done.completed)) then raise exception 'Prerequisites required'; end if;
 passed:=p_answer=k.correct_answer;
 insert into public.dl_progress as existing(user_id,course_slug,lesson_id,attempts,completed,evidence) values(uid,p_course,p_lesson,1,passed,case when passed then trim(p_evidence) else '' end)
 on conflict(user_id,course_slug,lesson_id) do update set attempts=existing.attempts+1, completed=existing.completed or excluded.completed, evidence=case when excluded.completed then excluded.evidence else existing.evidence end,updated_at=now();
 return passed;
end; $$;
revoke all on function public.dl_save_attempt(text,text,int,text) from public,anon;
grant execute on function public.dl_save_attempt(text,text,int,text) to authenticated;
create function public.dl_review_teacher(p_user uuid,p_approved boolean) returns void language plpgsql security definer set search_path='' as $$
begin
 if not public.dl_is_admin() then raise exception 'Forbidden'; end if;
 update public.dl_teacher_applications set status=case when p_approved then 'approved' else 'rejected' end,reviewed_at=now() where user_id=p_user and status='pending';
 if not found then raise exception 'No pending application'; end if;
 if p_approved then insert into public.dl_profiles(user_id,role) values(p_user,'teacher') on conflict(user_id) do update set role='teacher'; end if;
end; $$;
revoke all on function public.dl_review_teacher(uuid,boolean) from public,anon;
grant execute on function public.dl_review_teacher(uuid,boolean) to authenticated;
create function public.dl_review_draft(p_id uuid,p_approved boolean) returns void language plpgsql security definer set search_path='' as $$
begin
 if not public.dl_is_admin() then raise exception 'Forbidden'; end if;
 update public.dl_course_drafts set status=case when p_approved then 'approved' else 'rejected' end,reviewed_at=now() where id=p_id and status='pending';
 if not found then raise exception 'No pending draft'; end if;
end; $$;
revoke all on function public.dl_review_draft(uuid,boolean) from public,anon;
grant execute on function public.dl_review_draft(uuid,boolean) to authenticated;
create index dl_progress_completed_idx on public.dl_progress(completed,course_slug);
create index dl_draft_status_idx on public.dl_course_drafts(status);
commit;
-- Do NOT insert an admin before independently verifying the owner's auth.users UUID.
-- After separate authorization: insert into public.dl_admins(user_id) values ('VERIFIED_UUID');
