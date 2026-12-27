-- LPX: ficha checkpoints and structured learning events. Additive; existing progress is preserved.
begin;
create table public.dl_learning_journey (
 user_id uuid not null references auth.users(id) on delete cascade,
 course_slug text not null, lesson_id text not null,
 stage smallint not null default 0 check(stage between 0 and 3),
 draft_evidence text not null default '' check(char_length(draft_evidence)<=2000),
 criteria boolean[] not null default '{}',
 started_at timestamptz not null default clock_timestamp(),
 read_at timestamptz, practice_at timestamptz,
 updated_at timestamptz not null default clock_timestamp(),
 primary key(user_id,course_slug,lesson_id),
 foreign key(course_slug,lesson_id) references public.dl_lesson_keys(course_slug,lesson_id)
);
create table public.dl_learning_events (
 user_id uuid not null references auth.users(id) on delete cascade,
 request_id uuid not null,
 course_slug text not null, lesson_id text not null,
 action text not null check(action in ('start','read','practice','attempt','help','review')),
 ficha smallint not null check(ficha between 0 and 2),
 answer smallint check(answer between 0 and 2),
 correct boolean,
 intent text check(intent in ('explanation','example','practice','hint','reflection','reinforcement','other')),
 evidence_snapshot text check(char_length(evidence_snapshot)<=2000),
 created_at timestamptz not null default clock_timestamp(),
 primary key(user_id,request_id),
 foreign key(user_id,course_slug,lesson_id) references public.dl_learning_journey(user_id,course_slug,lesson_id) on delete cascade,
 check ((action='attempt' and answer is not null and correct is not null and evidence_snapshot is not null) or (action<>'attempt' and answer is null and correct is null and evidence_snapshot is null)),
 check ((action='help' and intent is not null) or (action<>'help' and intent is null))
);
create index dl_journey_course_lesson_idx on public.dl_learning_journey(course_slug,lesson_id);
create index dl_journey_updated_idx on public.dl_learning_journey(updated_at);
create index dl_events_course_lesson_idx on public.dl_learning_events(course_slug,lesson_id,action);
create index dl_events_user_journey_idx on public.dl_learning_events(user_id,course_slug,lesson_id);
create index dl_events_created_idx on public.dl_learning_events(created_at);
alter table public.dl_learning_journey enable row level security;
alter table public.dl_learning_events enable row level security;
revoke all on public.dl_learning_journey,public.dl_learning_events from public,anon,authenticated;
grant select on public.dl_learning_journey,public.dl_learning_events to authenticated;
create policy dl_journey_self_or_admin on public.dl_learning_journey for select to authenticated using (user_id=(select auth.uid()) or (select dl_private.dl_is_admin()));
create policy dl_events_self_or_admin on public.dl_learning_events for select to authenticated using (user_id=(select auth.uid()) or (select dl_private.dl_is_admin()));

-- All writes are validated in one transaction in a non-exposed schema.
create function dl_private.dl_lpx_action(
 p_course text,p_lesson text,p_action text,p_request_id uuid,p_ficha integer,
 p_evidence text default null,p_checks boolean[] default null,p_answer integer default null,p_intent text default null
) returns jsonb language plpgsql security definer set search_path='' as $$
declare
 uid uuid:=auth.uid(); keyrow public.dl_lesson_keys%rowtype; j public.dl_learning_journey%rowtype;
 prior public.dl_learning_events%rowtype; expected int; passed boolean:=null; was_done boolean:=false; old_evidence text:=''; inserted int;
begin
 if uid is null or not exists(select 1 from auth.users u where u.id=uid and u.email_confirmed_at is not null and not u.is_anonymous) or not exists(select 1 from public.dl_profiles where user_id=uid) then raise exception 'Authentication required'; end if;
 if p_request_id is null or p_ficha not between 0 and 2 or p_ficha is null or p_action not in ('start','read','draft','practice','attempt','help','review') or p_action is null then raise exception 'Invalid action'; end if;
 select * into keyrow from public.dl_lesson_keys where course_slug=p_course and lesson_id=p_lesson;
 if not found then raise exception 'Unknown lesson'; end if;
 select jsonb_array_length(l->'criteria') into expected from public.dl_courses c cross join lateral jsonb_array_elements(c.content->'modules') m cross join lateral jsonb_array_elements(m->'lessons') l where c.slug=p_course and l->>'id'=p_lesson;
 if expected is null or expected<1 then raise exception 'Curriculum unavailable'; end if;
 perform pg_advisory_xact_lock(hashtext(uid::text),hashtext(p_course));
 if exists(select 1 from public.dl_lesson_keys k where k.course_slug=p_course and k.lesson_order<keyrow.lesson_order and not exists(select 1 from public.dl_progress d where d.user_id=uid and d.course_slug=p_course and d.lesson_id=k.lesson_id and d.completed)) then raise exception 'Prerequisites required'; end if;
 select completed,evidence into was_done,old_evidence from public.dl_progress where user_id=uid and course_slug=p_course and lesson_id=p_lesson;
 -- Preserve historic completions without inventing read/practice timestamps.
 insert into public.dl_learning_journey(user_id,course_slug,lesson_id,stage,draft_evidence,criteria)
 values(uid,p_course,p_lesson,case when coalesce(was_done,false) then 3 else 0 end,coalesce(old_evidence,''),array_fill(coalesce(was_done,false),array[expected]))
 on conflict(user_id,course_slug,lesson_id) do nothing;
 get diagnostics inserted=row_count;
 select * into j from public.dl_learning_journey where user_id=uid and course_slug=p_course and lesson_id=p_lesson for update;
 select * into prior from public.dl_learning_events where user_id=uid and request_id=p_request_id;
 if found then
  if prior.course_slug<>p_course or prior.lesson_id<>p_lesson or prior.action<>p_action then raise exception 'Duplicate request'; end if;
  return jsonb_build_object('journey',to_jsonb(j)-'user_id','correct',prior.correct);
 end if;
 if p_ficha>least(j.stage,2) then raise exception 'Ficha locked'; end if;
 if p_action='start' then
  if inserted=0 then return jsonb_build_object('journey',to_jsonb(j)-'user_id','correct',null); end if;
 elsif p_action='read' then
  if p_ficha<>0 then raise exception 'Invalid ficha'; end if;
  update public.dl_learning_journey set read_at=coalesce(read_at,clock_timestamp()),stage=greatest(stage,1),updated_at=clock_timestamp() where user_id=uid and course_slug=p_course and lesson_id=p_lesson returning * into j;
 elsif p_action in ('draft','practice','attempt') then
  if j.read_at is null or j.stage<1 then raise exception 'Confirm reading first'; end if;
  if p_checks is null or cardinality(p_checks)<>expected or array_position(p_checks,null) is not null or p_evidence is null or char_length(p_evidence)>2000 then raise exception 'Invalid practice'; end if;
  if p_action in ('practice','attempt') and (char_length(trim(p_evidence))<30 or false=any(p_checks)) then raise exception 'Complete evidence and criteria'; end if;
  if p_action='draft' then
   if p_ficha<>1 then raise exception 'Invalid ficha'; end if;
   update public.dl_learning_journey set draft_evidence=p_evidence,criteria=p_checks,updated_at=clock_timestamp() where user_id=uid and course_slug=p_course and lesson_id=p_lesson returning * into j;
   return jsonb_build_object('journey',to_jsonb(j)-'user_id','correct',null);
  elsif p_action='practice' then
   if p_ficha<>1 then raise exception 'Invalid ficha'; end if;
   update public.dl_learning_journey set draft_evidence=trim(p_evidence),criteria=p_checks,practice_at=coalesce(practice_at,clock_timestamp()),stage=greatest(stage,2),updated_at=clock_timestamp() where user_id=uid and course_slug=p_course and lesson_id=p_lesson returning * into j;
  else
   if p_ficha<>2 or j.practice_at is null or j.stage<2 or p_answer is null or p_answer not between 0 and 2 then raise exception 'Confirm practice first'; end if;
   -- Existing authoritative validation, completion and attempt count are preserved.
   passed:=dl_private.dl_save_attempt(p_course,p_lesson,p_answer,p_evidence);
   update public.dl_learning_journey set draft_evidence=trim(p_evidence),criteria=p_checks,stage=greatest(stage,case when passed then 3 else 2 end),updated_at=clock_timestamp() where user_id=uid and course_slug=p_course and lesson_id=p_lesson returning * into j;
  end if;
 elsif p_action='help' then
  if p_intent is null or p_intent not in ('explanation','example','practice','hint','reflection','reinforcement','other') then raise exception 'Invalid help category'; end if;
  update public.dl_learning_journey set updated_at=clock_timestamp() where user_id=uid and course_slug=p_course and lesson_id=p_lesson returning * into j;
 elsif p_action='review' then
  update public.dl_learning_journey set updated_at=clock_timestamp() where user_id=uid and course_slug=p_course and lesson_id=p_lesson returning * into j;
 end if;
 insert into public.dl_learning_events(user_id,request_id,course_slug,lesson_id,action,ficha,answer,correct,intent,evidence_snapshot)
 values(uid,p_request_id,p_course,p_lesson,p_action,p_ficha,case when p_action='attempt' then p_answer end,passed,case when p_action='help' then p_intent end,case when p_action='attempt' then trim(p_evidence) end);
 return jsonb_build_object('journey',to_jsonb(j)-'user_id','correct',passed);
end; $$;
revoke all on function dl_private.dl_lpx_action(text,text,text,uuid,integer,text,boolean[],integer,text) from public,anon,authenticated;
grant execute on function dl_private.dl_lpx_action(text,text,text,uuid,integer,text,boolean[],integer,text) to authenticated;
create function public.dl_lpx_action(p_course text,p_lesson text,p_action text,p_request_id uuid,p_ficha integer,p_evidence text default null,p_checks boolean[] default null,p_answer integer default null,p_intent text default null)
returns jsonb language sql set search_path='' as $$ select dl_private.dl_lpx_action(p_course,p_lesson,p_action,p_request_id,p_ficha,p_evidence,p_checks,p_answer,p_intent); $$;
revoke all on function public.dl_lpx_action(text,text,text,uuid,integer,text,boolean[],integer,text) from public,anon,authenticated;
grant execute on function public.dl_lpx_action(text,text,text,uuid,integer,text,boolean[],integer,text) to authenticated;

-- Read-only aggregate analytics; only the owner can invoke it. No messages, emails or evidence in the result.
create function dl_private.dl_lpx_analytics() returns jsonb language plpgsql stable security definer set search_path='' as $$
declare output jsonb;
begin
 if not dl_private.dl_is_admin() then raise exception 'Forbidden'; end if;
 with per_pair as (
  select user_id,course_slug,lesson_id,
  count(*) filter(where action='attempt') attempts,
  count(*) filter(where action='attempt' and not correct) incorrect,
  count(*) filter(where action='help') help,
  count(*) filter(where action='review') reviews,
  min(created_at) filter(where action='attempt' and not correct) first_error,
  max(created_at) filter(where action='attempt' and correct) last_success
  from public.dl_learning_events group by user_id,course_slug,lesson_id
 ), summary as (
  select j.course_slug,j.lesson_id,count(*) started,
  count(*) filter(where j.read_at is not null) read,
  count(*) filter(where j.practice_at is not null) practice,
  count(*) filter(where e.last_success is not null) confirmed,
  count(*) filter(where j.stage=1 and j.practice_at is null) practice_pending,
  count(*) filter(where j.stage=2) confirmation_pending,
  count(*) filter(where e.last_success>e.first_error) recovered,
  coalesce(sum(e.attempts),0) attempts,coalesce(sum(e.incorrect),0) incorrect,
  coalesce(sum(e.help),0) help,coalesce(sum(e.reviews),0) reviews
  from public.dl_learning_journey j left join per_pair e using(user_id,course_slug,lesson_id) group by j.course_slug,j.lesson_id
 ), catalog as (
  select c.slug course_slug,c.title course_title,l->>'id' lesson_id,l->>'title' lesson_title,c.position,
       k.lesson_order
  from public.dl_courses c cross join lateral jsonb_array_elements(c.content->'modules') m cross join lateral jsonb_array_elements(m->'lessons') l
  join public.dl_lesson_keys k on k.course_slug=c.slug and k.lesson_id=l->>'id'
 ), lesson_rows as (
  select c.course_slug,c.course_title,c.lesson_id,c.lesson_title,c.position,c.lesson_order,
  coalesce(s.started,0) started,coalesce(s.read,0) read,coalesce(s.practice,0) practice,coalesce(s.confirmed,0) confirmed,
  coalesce(s.practice_pending,0) practice_pending,coalesce(s.confirmation_pending,0) confirmation_pending,coalesce(s.recovered,0) recovered,
  coalesce(s.attempts,0) attempts,coalesce(s.incorrect,0) incorrect,coalesce(s.help,0) help,coalesce(s.reviews,0) reviews
  from catalog c left join summary s using(course_slug,lesson_id)
 ), totals as (
  select coalesce(sum(started),0) started,coalesce(sum(read),0) read,coalesce(sum(practice),0) practice,
  coalesce(sum(confirmed),0) confirmed,coalesce(sum(practice_pending),0) practice_pending,coalesce(sum(confirmation_pending),0) confirmation_pending,
  coalesce(sum(recovered),0) recovered,coalesce(sum(attempts),0) attempts,coalesce(sum(incorrect),0) incorrect,coalesce(sum(help),0) help,coalesce(sum(reviews),0) reviews
  from lesson_rows
 )
 select jsonb_build_object(
  'totals',(select to_jsonb(t) from totals t),
  'lessons',coalesce((select jsonb_agg(to_jsonb(r)-'position'-'lesson_order' order by r.position,r.lesson_order) from lesson_rows r),'[]'::jsonb),
  'help_categories',coalesce((select jsonb_agg(jsonb_build_object('intent',intent,'count',n) order by n desc) from (select intent,count(*) n from public.dl_learning_events where action='help' group by intent) h),'[]'::jsonb),
  'active_students_7d',(select count(distinct user_id) from public.dl_learning_journey where updated_at>=now()-interval '7 days'),
  'events_7d',(select count(*) from public.dl_learning_events where created_at>=now()-interval '7 days')
 ) into output;
 return output;
end; $$;
revoke all on function dl_private.dl_lpx_analytics() from public,anon,authenticated;
grant execute on function dl_private.dl_lpx_analytics() to authenticated;
create function public.dl_lpx_analytics() returns jsonb language sql stable set search_path='' as $$ select dl_private.dl_lpx_analytics(); $$;
revoke all on function public.dl_lpx_analytics() from public,anon,authenticated;
grant execute on function public.dl_lpx_analytics() to authenticated;
commit;
