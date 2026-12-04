-- Arena platform v1. Run once in the SQL editor of a fresh Supabase project.
-- Private tables: browser clients must use the narrowly scoped public RPCs.
begin;
create schema arena_private;
revoke all on schema arena_private from public, anon, authenticated;
create table arena_private.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  handle text not null unique check(handle ~ '^[A-Za-z0-9_]{3,24}$'),
  created_at timestamptz not null default now()
);
create unique index arena_handle_casefold on arena_private.profiles(lower(handle));
create table arena_private.ratings (
  user_id uuid not null references arena_private.profiles(user_id) on delete cascade,
  exam text not null default 'tmua',
  mode text not null check(mode in ('Bullet','Blitz','Standard','Rapid','Full Paper')),
  rating integer not null default 1200 check(rating>=100),
  games integer not null default 0,
  primary key(user_id,exam,mode)
);
create table arena_private.questions (
  exam text not null default 'tmua',
  id text not null,
  paper integer not null check(paper in (1,2)),
  topic text not null,
  difficulty integer not null,
  stem text not null,
  options jsonb not null check(jsonb_typeof(options)='array'),
  correct integer not null check(correct>=0 and correct<jsonb_array_length(options)),
  solution text not null,
  primary key(exam,id)
);
create table arena_private.rooms (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  host_id uuid not null references auth.users(id) on delete cascade,
  exam text not null default 'tmua',
  mode text not null check(mode in ('Bullet','Blitz','Standard','Rapid','Full Paper')),
  paper text not null check(paper in ('mixed','1','2')),
  style text not null check(style in ('paired','ffa')),
  ranked boolean not null default false,
  status text not null default 'lobby' check(status in ('lobby','active','complete','cancelled')),
  created_at timestamptz not null default now(),
  starts_at timestamptz,
  deadline timestamptz,
  question_ids text[] not null default '{}'
);
create table arena_private.players (
  room_id uuid not null references arena_private.rooms(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  slot integer not null check(slot between 1 and 8),
  handle text not null,
  ready boolean not null default false,
  last_seen timestamptz not null default now(),
  answers jsonb not null default '{}' check(jsonb_typeof(answers)='object'),
  submitted_at timestamptz,
  score integer,
  rating_before integer,
  rating_after integer,
  primary key(room_id,user_id), unique(room_id,slot)
);
alter table arena_private.profiles enable row level security;
alter table arena_private.ratings enable row level security;
alter table arena_private.questions enable row level security;
alter table arena_private.rooms enable row level security;
alter table arena_private.players enable row level security;
revoke all on all tables in schema arena_private from public,anon,authenticated;
create index arena_player_by_user on arena_private.players(user_id,room_id);
create index arena_room_created on arena_private.rooms(created_at);
create function arena_private.user_required() returns uuid language plpgsql stable set search_path='' as $$
begin
 if auth.uid() is null then raise exception 'Sign in or enter as guest first'; end if;
 return auth.uid();
end $$;
create function arena_private.is_guest() returns boolean language sql stable set search_path='' as $$
 select coalesce((auth.jwt()->>'is_anonymous')::boolean,false)
$$;
create function arena_private.format_size(p_mode text) returns integer[] language sql immutable set search_path='' as $$
 select case p_mode when 'Bullet' then array[1,180] when 'Blitz' then array[3,600] when 'Standard' then array[5,1200] when 'Rapid' then array[10,2250] when 'Full Paper' then array[20,4500] end
$$;
create function arena_private.member_room(p_code text) returns arena_private.rooms language plpgsql security definer set search_path='' as $$
declare v_room arena_private.rooms; v_user uuid:=arena_private.user_required();
begin
 select r.* into v_room from arena_private.rooms r where r.code=upper(trim(p_code)) for update;
 if not found or not exists(select 1 from arena_private.players p where p.room_id=v_room.id and p.user_id=v_user) then raise exception 'Lobby not found or you are not a member'; end if;
 if v_room.status='lobby' and v_room.created_at<now()-interval '2 hours' then raise exception 'Lobby expired'; end if;
 return v_room;
end $$;
create function public.arena_profile(p_handle text default null) returns jsonb language plpgsql security definer set search_path='' as $$
declare v_user uuid:=arena_private.user_required(); v_handle text;
begin
 if p_handle is not null then
  if arena_private.is_guest() then raise exception 'Create a permanent account to claim a handle'; end if;
  if p_handle !~ '^[A-Za-z0-9_]{3,24}$' then raise exception 'Handle must be 3–24 letters, numbers or underscores'; end if;
  insert into arena_private.profiles(user_id,handle) values(v_user,p_handle)
    on conflict(user_id) do update set handle=excluded.handle;
 end if;
 select p.handle into v_handle from arena_private.profiles p where p.user_id=v_user;
 return jsonb_build_object('handle',v_handle,'guest',arena_private.is_guest(),'ratings',coalesce((select jsonb_agg(jsonb_build_object('mode',r.mode,'rating',r.rating,'games',r.games)) from arena_private.ratings r where r.user_id=v_user and r.exam='tmua'),'[]'::jsonb));
end $$;
create function public.arena_create(p_mode text,p_paper text,p_style text,p_ranked boolean) returns text language plpgsql security definer set search_path='' as $$
declare v_user uuid:=arena_private.user_required(); v_room arena_private.rooms; v_handle text; v_code text;
begin
 if arena_private.format_size(p_mode) is null or p_paper not in ('mixed','1','2') or p_style not in ('paired','ffa') or p_ranked is null then raise exception 'Invalid match format'; end if;
 if p_ranked and p_style<>'paired' then raise exception 'Only paired duels are rated'; end if;
 perform pg_advisory_xact_lock(hashtextextended(v_user::text,0));
 if exists(select 1 from arena_private.players p join arena_private.rooms r on r.id=p.room_id where p.user_id=v_user and ((r.status='lobby' and r.created_at>now()-interval '2 hours') or (r.status='active' and r.deadline>now()))) then raise exception 'Leave or finish your existing room first'; end if;
 select p.handle into v_handle from arena_private.profiles p where p.user_id=v_user;
 if p_ranked and (arena_private.is_guest() or v_handle is null) then raise exception 'Rated duels require a permanent account and handle'; end if;
 if (select count(*) from arena_private.questions q where q.exam='tmua' and (p_paper='mixed' or q.paper::text=p_paper))<(arena_private.format_size(p_mode))[1] then raise exception 'Not enough eligible questions'; end if;
 loop
  v_code:=upper(substr(replace(gen_random_uuid()::text,'-',''),1,8));
  begin
   insert into arena_private.rooms(code,host_id,mode,paper,style,ranked) values(v_code,v_user,p_mode,p_paper,p_style,p_ranked) returning * into v_room;
   exit;
  exception when unique_violation then null;
  end;
 end loop;
 insert into arena_private.players(room_id,user_id,slot,handle,ready) values(v_room.id,v_user,1,coalesce(v_handle,'Guest 1'),true);
 return v_code;
end $$;
create function public.arena_join(p_code text) returns text language plpgsql security definer set search_path='' as $$
declare v_user uuid:=arena_private.user_required();v_room arena_private.rooms;v_slot int;v_handle text;
begin
 perform pg_advisory_xact_lock(hashtextextended(v_user::text,0));
 select r.* into v_room from arena_private.rooms r where r.code=upper(trim(p_code)) for update;
 if not found then raise exception 'Room not found'; end if;
 if exists(select 1 from arena_private.players p where p.room_id=v_room.id and p.user_id=v_user) then return v_room.code; end if;
 if v_room.status<>'lobby' or v_room.created_at<now()-interval '2 hours' then raise exception 'Lobby is closed or expired'; end if;
 if exists(select 1 from arena_private.players p join arena_private.rooms r on r.id=p.room_id where p.user_id=v_user and ((r.status='lobby' and r.created_at>now()-interval '2 hours') or (r.status='active' and r.deadline>now()))) then raise exception 'Leave or finish your existing room first'; end if;
 select p.handle into v_handle from arena_private.profiles p where p.user_id=v_user;
 if v_room.ranked and (arena_private.is_guest() or v_handle is null) then raise exception 'Rated duels require a permanent account and handle'; end if;
 select n into v_slot from generate_series(1,8) n where not exists(select 1 from arena_private.players p where p.room_id=v_room.id and p.slot=n) order by n limit 1;
 if v_slot is null then raise exception 'Lobby is full (8/8)'; end if;
 insert into arena_private.players(room_id,user_id,slot,handle) values(v_room.id,v_user,v_slot,coalesce(v_handle,'Guest '||v_slot));
 return v_room.code;
end $$;
create function public.arena_ready(p_code text,p_ready boolean) returns void language plpgsql security definer set search_path='' as $$
declare v_room arena_private.rooms:=arena_private.member_room(p_code);
begin
 if v_room.status<>'lobby' then raise exception 'Match already started'; end if;
 update arena_private.players set ready=coalesce(p_ready,false),last_seen=now() where room_id=v_room.id and user_id=auth.uid();
end $$;
create function public.arena_start(p_code text) returns void language plpgsql security definer set search_path='' as $$
declare v_room arena_private.rooms:=arena_private.member_room(p_code);v_num integer;v_format integer[];v_ids text[];v_start timestamptz:=clock_timestamp()+interval '5 seconds';
begin
 if v_room.host_id<>auth.uid() or v_room.status<>'lobby' then raise exception 'Only the host can start a lobby'; end if;
 select count(*) into v_num from arena_private.players p where p.room_id=v_room.id;
 if v_num<2 or (v_room.style='paired' and mod(v_num,2)<>0) then raise exception 'Paired mode requires 2, 4, 6 or 8 players; free-for-all requires at least 2'; end if;
 if exists(select 1 from arena_private.players p where p.room_id=v_room.id and (not p.ready or p.last_seen<now()-interval '15 seconds')) then raise exception 'All players must be ready and online'; end if;
 v_format:=arena_private.format_size(v_room.mode);
 select array_agg(t.id) into v_ids from (select q.id from arena_private.questions q where q.exam=v_room.exam and (v_room.paper='mixed' or q.paper::text=v_room.paper) order by random() limit v_format[1]) t;
 if coalesce(cardinality(v_ids),0)<>v_format[1] then raise exception 'Not enough questions'; end if;
 update arena_private.rooms set status='active',starts_at=v_start,deadline=v_start+make_interval(secs=>v_format[2]),question_ids=v_ids where id=v_room.id;
end $$;
create function arena_private.finish(p_room uuid) returns void language plpgsql security definer set search_path='' as $$
declare v_room arena_private.rooms; v_pair record; ra integer;rb integer;delta integer;result_a numeric;
begin
 select r.* into v_room from arena_private.rooms r where r.id=p_room for update;
 if v_room.status<>'active' then return; end if;
 if clock_timestamp()<v_room.deadline and exists(select 1 from arena_private.players p where p.room_id=p_room and p.submitted_at is null) then return; end if;
 update arena_private.players p set score=(select count(*) from arena_private.questions q where q.exam=v_room.exam and q.id=any(v_room.question_ids) and p.answers->>q.id=q.correct::text) where p.room_id=p_room;
 if v_room.ranked then
  -- Serialize rating settlements; score ties are draws, and each pair is settled once.
  perform pg_advisory_xact_lock(88273149);
  insert into arena_private.ratings(user_id,exam,mode) select p.user_id,v_room.exam,v_room.mode from arena_private.players p where p.room_id=p_room on conflict do nothing;
  for v_pair in with slots as (select p.*,row_number() over(order by p.slot) as rn from arena_private.players p where p.room_id=p_room)
   select a.user_id as a,b.user_id as b,a.score as sa,b.score as sb from slots a join slots b on b.rn=a.rn+1 where mod(a.rn,2)=1 loop
   select rating into ra from arena_private.ratings where user_id=v_pair.a and exam=v_room.exam and mode=v_room.mode;
   select rating into rb from arena_private.ratings where user_id=v_pair.b and exam=v_room.exam and mode=v_room.mode;
   result_a:=case when v_pair.sa>v_pair.sb then 1 when v_pair.sa=v_pair.sb then 0.5 else 0 end;
   delta:=round(32*(result_a-1/(1+power(10::numeric,(rb-ra)/400.0))))::integer;
   delta:=greatest(100-ra,least(rb-100,delta));
   update arena_private.ratings set rating=ra+delta,games=games+1 where user_id=v_pair.a and exam=v_room.exam and mode=v_room.mode;
   update arena_private.ratings set rating=rb-delta,games=games+1 where user_id=v_pair.b and exam=v_room.exam and mode=v_room.mode;
   update arena_private.players set rating_before=ra,rating_after=ra+delta where room_id=p_room and user_id=v_pair.a;
   update arena_private.players set rating_before=rb,rating_after=rb-delta where room_id=p_room and user_id=v_pair.b;
  end loop;
 end if;
 update arena_private.rooms set status='complete' where id=p_room;
end $$;
create function public.arena_answer(p_code text,p_question text,p_option integer) returns void language plpgsql security definer set search_path='' as $$
declare v_room arena_private.rooms:=arena_private.member_room(p_code);
begin
 if v_room.status<>'active' or clock_timestamp()<v_room.starts_at or clock_timestamp()>=v_room.deadline then raise exception 'Answer window is closed'; end if;
 if not (p_question=any(v_room.question_ids)) or (p_option is not null and not exists(select 1 from arena_private.questions q where q.exam=v_room.exam and q.id=p_question and p_option>=0 and p_option<jsonb_array_length(q.options))) then raise exception 'Invalid answer'; end if;
 update arena_private.players p set answers=case when p_option is null then p.answers-p_question else jsonb_set(p.answers,array[p_question],to_jsonb(p_option),true) end,last_seen=now() where p.room_id=v_room.id and p.user_id=auth.uid() and p.submitted_at is null;
 if not found then raise exception 'Answers already locked'; end if;
end $$;
create function public.arena_submit(p_code text) returns void language plpgsql security definer set search_path='' as $$
declare v_room arena_private.rooms:=arena_private.member_room(p_code);
begin
 if v_room.status='complete' then return; end if;
 if v_room.status<>'active' or clock_timestamp()<v_room.starts_at then raise exception 'Match has not started'; end if;
 if clock_timestamp()<v_room.deadline then
  update arena_private.players set submitted_at=coalesce(submitted_at,clock_timestamp()),last_seen=now() where room_id=v_room.id and user_id=auth.uid();
 end if;
 perform arena_private.finish(v_room.id);
end $$;
create function public.arena_leave(p_code text) returns void language plpgsql security definer set search_path='' as $$
declare v_room arena_private.rooms:=arena_private.member_room(p_code);
begin
 if v_room.status='lobby' then
  if v_room.host_id=auth.uid() then update arena_private.rooms set status='cancelled' where id=v_room.id;
  else delete from arena_private.players where room_id=v_room.id and user_id=auth.uid();end if;
 elsif v_room.status='active' then
  if clock_timestamp()<v_room.starts_at then raise exception 'Wait until the match starts';end if;
  perform public.arena_submit(p_code);
 end if;
end $$;
create function public.arena_state(p_code text) returns jsonb language plpgsql security definer set search_path='' as $$
declare v_room arena_private.rooms:=arena_private.member_room(p_code); v_self arena_private.players; v_players jsonb;v_questions jsonb;v_now timestamptz:=clock_timestamp();
begin
 update arena_private.players set last_seen=v_now where room_id=v_room.id and user_id=auth.uid();
 perform arena_private.finish(v_room.id);
 select r.* into v_room from arena_private.rooms r where r.id=v_room.id;
 select p.* into v_self from arena_private.players p where p.room_id=v_room.id and p.user_id=auth.uid();
 select coalesce(jsonb_agg(jsonb_build_object('slot',p.slot,'name',p.handle,'self',p.user_id=auth.uid(),'host',p.user_id=v_room.host_id,'ready',p.ready,'online',p.last_seen>v_now-interval '15 seconds','answered',(select count(*) from jsonb_object_keys(p.answers)),'submitted',p.submitted_at is not null,'score',case when v_room.status='complete' then p.score end,'ratingBefore',case when v_room.status='complete' then p.rating_before end,'ratingAfter',case when v_room.status='complete' then p.rating_after end) order by p.slot),'[]'::jsonb) into v_players from arena_private.players p where p.room_id=v_room.id;
 select coalesce(jsonb_agg(jsonb_build_object('id',q.id,'paper',q.paper,'topic',q.topic,'difficulty',q.difficulty,'stem',q.stem,'options',q.options)||case when v_room.status='complete' then jsonb_build_object('correct',q.correct,'solution',q.solution) else '{}'::jsonb end order by u.ord),'[]'::jsonb) into v_questions from unnest(v_room.question_ids) with ordinality u(id,ord) join arena_private.questions q on q.exam=v_room.exam and q.id=u.id;
 return jsonb_build_object('code',v_room.code,'status',v_room.status,'mode',v_room.mode,'style',v_room.style,'paper',v_room.paper,'ranked',v_room.ranked,'clock',extract(epoch from v_now)*1000,'starts',extract(epoch from v_room.starts_at)*1000,'deadline',extract(epoch from v_room.deadline)*1000,'players',v_players,'questions',v_questions,'answers',v_self.answers,'submitted',v_self.submitted_at is not null,'host',v_room.host_id=auth.uid());
end $$;
create function public.arena_leaderboard(p_mode text default 'Standard') returns table(handle text,rating integer,games integer) language sql stable security definer set search_path='' as $$
 select p.handle,r.rating,r.games from arena_private.ratings r join arena_private.profiles p on p.user_id=r.user_id where r.exam='tmua' and r.mode=p_mode and r.games>0 order by r.rating desc,r.games desc,p.handle limit 100
$$;
revoke all on all functions in schema arena_private from public,anon,authenticated;
revoke all on function public.arena_profile(text),public.arena_create(text,text,text,boolean),public.arena_join(text),public.arena_ready(text,boolean),public.arena_start(text),public.arena_answer(text,text,integer),public.arena_submit(text),public.arena_leave(text),public.arena_state(text),public.arena_leaderboard(text) from public,anon,authenticated;
grant execute on function public.arena_profile(text),public.arena_create(text,text,text,boolean),public.arena_join(text),public.arena_ready(text,boolean),public.arena_start(text),public.arena_answer(text,text,integer),public.arena_submit(text),public.arena_leave(text),public.arena_state(text) to authenticated;
grant execute on function public.arena_leaderboard(text) to anon,authenticated;
insert into arena_private.questions(id,paper,topic,difficulty,stem,options,correct,solution) select id,paper,topic,difficulty,stem,options,correct,solution from jsonb_to_recordset('[{"id":"challenge-v3-1","paper":1,"topic":"Algebra","difficulty":4,"stem":"For real $k$, the equation $|x^2-6x+5|=k$ has exactly three distinct real solutions. What is the sum of their squares?","options":["$27$","$43$","$31$","$35$","$51$","$19$"],"correct":1,"solution":"Write $|(x-3)^2-4|=k$. Exactly three roots occur only at $k=4$, yielding $x=3$ and $x=3\\pm\\sqrt8$. Their squared sum is $9+2(9+8)=43$."},{"id":"challenge-v3-2","paper":1,"topic":"Sequences","difficulty":4,"stem":"A convergent geometric series has positive terms. Its odd-numbered terms sum to $12$ and its even-numbered terms sum to $8$. What is the sum of the squares of all its terms?","options":["$40$","$64$","$80$","$100$","$144$","$208$"],"correct":2,"solution":"The even sum is the odd sum multiplied by $r$, so $r=2/3$. The first term is $a=12(1-r^2)=20/3$. The sum of squares is $\\frac{a^2}{1-r^2}=80$."},{"id":"challenge-v3-3","paper":1,"topic":"Integration","difficulty":5,"stem":"The tangent to $y=x^3$ at $x=2$ meets the curve again at another point. What is the enclosed area?","options":["$54$","$72$","$96$","$108$","$144$","$216$"],"correct":3,"solution":"The tangent is $y=12x-16$. The difference is $(x-2)^2(x+4)$, nonnegative on $[-4,2]$. Substituting $u=x-2$ gives $\\int_{-6}^0(u^3+6u^2)\\,du=108$."},{"id":"challenge-v3-4","paper":1,"topic":"Sequences","difficulty":4,"stem":"Find the coefficient of $x^6$ in $(1+x)^8(1-x)^6$.","options":["$-20$","$-14$","$5$","$15$","$-5$","$35$"],"correct":4,"solution":"Rewrite as $(1-x^2)^6(1+x)^2$. The coefficient is $-\\binom63+\\binom62=-20+15=-5$."},{"id":"challenge-v3-5","paper":1,"topic":"Trigonometry","difficulty":4,"stem":"How many real numbers $x$ in $0\\le x<4\\pi$ satisfy both $\\sin 2x=\\cos x$ and $\\cos 2x=\\sin x$?","options":["$2$","$3$","$4$","$8$","$10$","$6$"],"correct":5,"solution":"The first condition is $\\cos x(2\\sin x-1)=0$. The second is $(2\\sin x-1)(\\sin x+1)=0$. Both hold for $\\sin x=1/2$ or $-1$: three solutions per period, hence six."},{"id":"challenge-v3-6","paper":1,"topic":"Logarithms","difficulty":4,"stem":"For real $k$, the equation $\\log_2(x-1)+\\log_2(7-x)=k$ has two distinct solutions, both strictly greater than $2$. Which range of $k$ is possible?","options":["$k<\\log_2 9$","$\\log_2 5<k<\\log_2 9$","$0<k<\\log_2 5$","$\\log_2 5\\le k<\\log_2 9$","$\\log_2 5<k\\le\\log_2 9$"],"correct":1,"solution":"The domain is $1<x<7$. Combining logarithms gives $(x-4)^2=9-2^k$. Both distinct roots exceed $2$ precisely when $0<9-2^k<4$, i.e. $5<2^k<9$."},{"id":"challenge-v3-7","paper":1,"topic":"Algebra","difficulty":4,"stem":"A monic cubic $f$ satisfies $f(1)=f(2)=f(4)=7$. What is $f(0)+f(5)$?","options":["$6$","$18$","$12$","$14$","$22$","$26$"],"correct":1,"solution":"The monic polynomial $f(x)-7=(x-1)(x-2)(x-4)$. Hence $f(0)=-1$ and $f(5)=19$."},{"id":"challenge-v3-8","paper":1,"topic":"Coordinate geometry","difficulty":4,"stem":"Two tangents from $P=(4,0)$ touch the circle $x^2+y^2=4$ at $A$ and $B$. What is the area of triangle $PAB$?","options":["$\\sqrt3$","$2\\sqrt3$","$3\\sqrt3$","$4\\sqrt3$","$6$","$6\\sqrt3$"],"correct":2,"solution":"At tangency $(u,v)$, perpendicularity gives $u(4-u)-v^2=0$. Since $u^2+v^2=4$, $u=1$ and $v=\\pm\\sqrt3$. The base is $2\\sqrt3$, height $3$."},{"id":"challenge-v3-9","paper":1,"topic":"Integration","difficulty":4,"stem":"A continuous function satisfies $f(x)+f(4-x)=x^2+(4-x)^2$ for all $x$. Find $\\int_0^4 f(x)\\,dx$.","options":["$\\frac{32}{3}$","$16$","$32$","$\\frac{64}{3}$","$\\frac{128}{3}$","$64$"],"correct":3,"solution":"Reflection about $x=2$ leaves the integrals unchanged, so $2\\int_0^4f(x)\\,dx=2\\int_0^4x^2\\,dx$. The value is $64/3$."},{"id":"challenge-v3-10","paper":1,"topic":"Algebra","difficulty":4,"stem":"How many distinct real roots does $x^4-5x^3+8x^2-5x+1=0$ have?","options":["$0$","$1$","$2$","$4$","$3$","$5$"],"correct":4,"solution":"Divide by $x^2$ (zero is not a root), and set $t=x+1/x$. Then $t^2-5t+6=0$, so $t=2$ or $3$. The first gives $x=1$; the second gives two distinct real roots of $x^2-3x+1=0$."},{"id":"challenge-v3-11","paper":1,"topic":"Sequences","difficulty":4,"stem":"A sequence is defined by $a_1=0$ and $a_{n+1}=3a_n+2$. Find $\\sum_{n=1}^{6}a_n$.","options":["$352$","$360$","$363$","$364$","$728$","$358$"],"correct":5,"solution":"Since $a_{n+1}+1=3(a_n+1)$, $a_n=3^{n-1}-1$. The sum is $\\frac{3^6-1}{2}-6=358$."},{"id":"challenge-v3-12","paper":1,"topic":"Probability","difficulty":4,"stem":"Independent events $A,B$ satisfy $P(A\\cup B)=3/4$ and the probability that exactly one occurs is $1/2$. Find $P(A\\mid B)$.","options":["$\\frac12$","$\\frac14$","$\\frac13$","$\\frac23$","$\\frac34$","$1$"],"correct":0,"solution":"The intersection has probability $1/4$. Writing $p=P(A),q=P(B)$ gives $pq=1/4$ and $p+q=1$. Hence $(p-q)^2=0$ and $p=q=1/2$. Independence gives the answer."},{"id":"challenge-v3-13","paper":1,"topic":"Graphs","difficulty":5,"stem":"Let $f(x)=|x|-2$. What is the complete solution set of $f(f(x))=x$?","options":["$\\{-2,0\\}$","$[-2,0]$","$\\{0\\}$","$[-2,2]$","$(-\\infty,0]$","$\\varnothing$"],"correct":1,"solution":"The equation is $\\bigl||x|-2\\bigr|-2=x$, so $x\\ge-2$. On $[-2,0]$ the left side equals $x$. On $(0,2)$ it equals $-x$, and for $x\\ge2$ it equals $x-4$. Neither positive case gives a solution."},{"id":"challenge-v3-14","paper":1,"topic":"Integration","difficulty":4,"stem":"For $0<a<4$, the region between $y=x(x-a)$ and the $x$-axis on $[0,4]$ has two parts of equal area. Find $a$.","options":["$2$","$\\frac43$","$\\frac83$","$\\frac52$","$3$","$\\sqrt8$"],"correct":2,"solution":"Equal unsigned areas imply zero signed integral: $\\int_0^4(x^2-ax)\\,dx=64/3-8a=0$. Thus $a=8/3$."},{"id":"challenge-v3-15","paper":1,"topic":"Trigonometry","difficulty":4,"stem":"How many solutions of $\\cos 2x+\\cos x=0$ in $0\\le x<6\\pi$ also satisfy $\\sin x\\ge0$?","options":["$3$","$4$","$5$","$6$","$9$","$12$"],"correct":3,"solution":"Factor as $(2\\cos x-1)(\\cos x+1)=0$. In each period the admissible angles are $\\pi/3$ and $\\pi$ modulo $2\\pi$. Three periods give six."},{"id":"challenge-v3-16","paper":1,"topic":"Algebra","difficulty":4,"stem":"The equation $x^2-6x+k=0$ has distinct real roots $\\alpha,\\beta$ satisfying $\\alpha^2+\\beta^2<20$. Find the complete range of $k$.","options":["$k<8$","$k>8$","$8\\le k<9$","$8<k\\le9$","$8<k<9$","$k<9$"],"correct":4,"solution":"Vieta gives $\\alpha^2+\\beta^2=36-2k<20$, hence $k>8$. Distinct real roots require $36-4k>0$, hence $k<9$."},{"id":"challenge-v3-17","paper":1,"topic":"Sequences","difficulty":4,"stem":"A convergent geometric series has positive terms. Its sum to infinity is three times the sum of its first two terms. What fraction of the sum to infinity is the sum of its first six terms?","options":["$\\frac13$","$\\frac59$","$\\frac8{27}$","$\\frac23$","$\\frac89$","$\\frac{19}{27}$"],"correct":5,"solution":"The first two terms form fraction $1-r^2=1/3$. Thus $r^2=2/3$, and the first six terms form fraction $1-r^6=19/27$."},{"id":"challenge-v3-18","paper":1,"topic":"Differentiation","difficulty":5,"stem":"A cubic satisfies $f''(x)=(x-1)(x-3)$ and $f(0)=0$. For which real $k$ does $f(x)=k$ have three distinct solutions in $0<x<4$?","options":["$0<k<\\frac43$","$0\\le k\\le\\frac43$","$0<k\\le\\frac43$","$k<\\frac43$","$k>0$","$\\frac43<k<4$"],"correct":0,"solution":"Integrate to obtain $f(x)=x^3/3-2x^2+3x$. The function increases on $(0,1)$, decreases on $(1,3)$, then increases on $(3,4)$. Values at $0,1,3,4$ are $0,4/3,0,4/3$; all three branches contain a root exactly for $0<k<4/3$."},{"id":"challenge-v3-19","paper":1,"topic":"Logarithms","difficulty":4,"stem":"Given $2^x+2^{-x}=3$, find $\\frac{2^{4x}+2^{-4x}}{2^{2x}+2^{-2x}}$.","options":["$7$","$\\frac{45}{7}$","$\\frac{18}{7}$","$\\frac{81}{7}$","$\\frac{47}{7}$"],"correct":4,"solution":"Squaring gives $2^{2x}+2^{-2x}=9-2=7$. Squaring again gives $2^{4x}+2^{-4x}=49-2=47$."},{"id":"challenge-v3-20","paper":1,"topic":"Coordinate geometry","difficulty":4,"stem":"The two lines through $(0,3)$ tangent to $x^2+y^2=4$ have gradients $m_1,m_2$. Find $m_1m_2$.","options":["$-\\frac45$","$-1$","$-\\frac54$","$\\frac54$","$-\\frac94$","$0$"],"correct":2,"solution":"Substitute $y=mx+3$ into the circle to obtain $(1+m^2)x^2+6mx+5=0$. Tangency means zero discriminant, giving $36m^2-20(1+m^2)=0$, so $m^2=5/4$. The slopes have opposite signs."},{"id":"challenge-v3-21","paper":2,"topic":"Logic","difficulty":4,"stem":"For real $a,b$, which condition is necessary and sufficient for $x^2+ax+b\\ge0$ to hold for every real $x$?","options":["$b\\ge0$","$4b>a^2$","$a^2\\ge4b$","$4b\\ge a^2$","$a\\ge0,\\ b\\ge0$","$b>a$"],"correct":3,"solution":"Completing the square gives $(x+a/2)^2+b-a^2/4$. Its minimum is $b-a^2/4$, so the condition is exactly $4b\\ge a^2$."},{"id":"challenge-v3-22","paper":2,"topic":"Logic","difficulty":4,"stem":"Real numbers $x,y$ satisfy $x^2<y^2$. Under this assumption, which condition is equivalent to $x<y$?","options":["$x>0$","$xy>0$","$x+y<0$","$x<0$","$y>0$","$y<0$"],"correct":4,"solution":"The assumption means $-|y|<x<|y|$ and excludes $y=0$. If $y>0$ then $x<y$; if $y<0$ then $x>y$."},{"id":"challenge-v3-23","paper":2,"topic":"Logic","difficulty":5,"stem":"Let $a\\le b$ be real. Which condition is necessary and sufficient for $(x-a)(x-b)>0$ to imply $x^2>1$ for every real $x$?","options":["$b-a\\ge2$","$a\\ge-1$ and $b\\le1$","$ab\\le-1$","$a<-1$ and $b>1$","$a+b=0$","$a\\le-1$ and $b\\ge1$"],"correct":5,"solution":"The contrapositive is that $x^2\\le1$ implies $(x-a)(x-b)\\le0$. Equivalently $[-1,1]\\subseteq[a,b]$, requiring $a\\le-1$ and $b\\ge1$."},{"id":"challenge-v3-24","paper":2,"topic":"Proof","difficulty":4,"stem":"Let $f$ be a quadratic with positive leading coefficient. Consider I. $f$ has no real roots. II. $f(x)>0$ for every real $x$. III. $f(0)>0$. Which description is correct?","options":["I and II are equivalent; both imply III, but III implies neither.","I implies II only.","III implies II only.","I implies III but not II.","III implies I and II.","All three are equivalent."],"correct":0,"solution":"For a positive-leading quadratic the minimum is positive exactly when its discriminant is negative. II implies III by choosing $x=0$. But $f(x)=x^2-3x+2$ satisfies III and neither I nor II."},{"id":"challenge-v3-25","paper":2,"topic":"Logic","difficulty":4,"stem":"Which is the exact negation of “for every real $x$ there exists an integer $n$ such that $n<x<n+2$”?","options":["There exists a real $x$ such that every integer $n$ satisfies $x\\le n$ or $x\\ge n+2$.","For every real $x$ and integer $n$, $x\\le n$ or $x\\ge n+2$.","There exist a real $x$ and an integer $n$ with $x\\le n$ or $x\\ge n+2$.","For every real $x$ there exists an integer $n$ with $x\\le n$ and $x\\ge n+2$.","There exists a real $x$ such that every integer $n$ satisfies $x<n$ or $x>n+2$."],"correct":0,"solution":"Negate the universal quantifier, then the existential quantifier, then the conjunction of the two strict inequalities. Their complement includes equality at either boundary."},{"id":"challenge-v3-26","paper":2,"topic":"Proof","difficulty":4,"stem":"For a positive integer $n$, consider I. $12$ divides $n^2$. II. $6$ divides $n$. III. $12$ divides $n$. Which describes their relationship?","options":["I implies III and III implies II only.","II implies I, but I does not imply II.","I and II are equivalent; III implies them, but neither implies III.","All three are equivalent.","III is necessary but not sufficient for I.","I and III are equivalent; II is necessary only."],"correct":2,"solution":"If $12$ divides $n^2$, $n$ is even and divisible by $3$, so $6$ divides $n$. Conversely $n=6k$ gives $n^2=36k^2$, divisible by $12$. III is stronger; $n=6$ disproves the converse."},{"id":"challenge-v3-27","paper":2,"topic":"Proof","difficulty":4,"stem":"Which condition is necessary and sufficient for $n(n+1)$ to be divisible by $6$, where $n$ is an integer?","options":["$n$ is divisible by $6$.","$n$ is even.","$n+1$ is divisible by $6$.","$n$ or $n+1$ is divisible by $3$.","$n$ has remainder $1$ on division by $3$.","$n$ is odd."],"correct":3,"solution":"One of two consecutive integers is even. A product is divisible by $3$ iff at least one factor is divisible by $3$. These give exactly the condition."},{"id":"challenge-v3-28","paper":2,"topic":"Identifying errors","difficulty":4,"stem":"A student argues from $a<b$ that $a^2<b^2$. Which additional condition is necessary and sufficient to make that deduction valid?","options":["$b>0$","$a>0$","$ab>0$","$a+b<0$","$a+b>0$","$a^2+b^2>0$"],"correct":4,"solution":"Since $a-b<0$, the sign of $a^2-b^2=(a-b)(a+b)$ is negative exactly when $a+b>0$. Positive $a$ is sufficient, but not necessary."},{"id":"challenge-v3-29","paper":2,"topic":"Proof","difficulty":4,"stem":"A claim says that if $f$ is strictly increasing on the real line, then $g(x)=(f(x))^2$ is strictly increasing there. Which is a counterexample?","options":["$f(x)=2^x$","$f(x)=x^2$","$f(x)=-x$","$f(x)=2^x+1$","$f(x)=1$","$f(x)=x-1$"],"correct":5,"solution":"A counterexample must satisfy the premise and violate the conclusion. $x-1$ is increasing but its square decreases on $(-\\infty,1)$. The exponentials remain increasing after squaring; the others fail the premise."},{"id":"challenge-v3-30","paper":2,"topic":"Proof","difficulty":4,"stem":"To prove $\\sqrt3$ irrational, a student assumes $\\sqrt3=p/q$ for positive coprime integers $p,q$. They obtain $p^2=3q^2$. Which deduction directly leads to the contradiction?","options":["$3$ divides $p$; writing $p=3r$ gives $q^2=3r^2$, so $3$ divides $q$.","$3$ divides $p^2$, hence $9$ divides $p$.","$p=3q$.","$3$ divides $q^2$ immediately from the displayed equation alone.","$p/q<2$ contradicts coprimality.","Both $p$ and $q$ must be odd."],"correct":0,"solution":"A prime dividing a square divides its base. Thus $3$ divides $p$; substitution gives $q^2=3r^2$, so $3$ divides $q$. This contradicts coprimality."},{"id":"challenge-v3-31","paper":2,"topic":"Logic","difficulty":4,"stem":"Let $\\alpha,\\beta$ be distinct real numbers. Consider $P$: both are in $(0,1)$; $Q$: $0<\\alpha\\beta<1$ and $0<\\alpha+\\beta<2$. Which is true?","options":["$P$ is necessary but not sufficient for $Q$.","$P$ and $Q$ are equivalent.","Neither implies the other.","$P$ is sufficient but not necessary for $Q$."],"correct":3,"solution":"$P$ implies $Q$. But $\\alpha=1/4,\\ \\beta=3/2$ satisfy $Q$ (product $3/8$, sum $7/4$), while $\\beta>1$. The converse fails."},{"id":"challenge-v3-32","paper":2,"topic":"Proof","difficulty":4,"stem":"For an integer $n$, which condition is equivalent to $n^2$ being divisible by $64$?","options":["$n$ is divisible by $4$.","$n$ is divisible by $16$.","$n$ is divisible by $8$.","$n$ is divisible by $32$.","$n$ is divisible by $64$.","$n$ is divisible by $2$."],"correct":2,"solution":"The exponent of $2$ in the prime factorisation of $n^2$ is twice that of $n$. Thus divisibility by $2^6$ is equivalent to divisibility of $n$ by $2^3$. Zero satisfies both conditions."},{"id":"challenge-v3-33","paper":2,"topic":"Identifying errors","difficulty":4,"stem":"A student solves $\\sqrt{x+6}=x$ by squaring to get $x^2-x-6=0$, so $x=3$ or $x=-2$. Both satisfy $x+6\\ge0$, so the student accepts both. Which identifies the error precisely?","options":["Squaring is reversible only for strictly positive $x$.","The radicand must be strictly positive.","The quadratic factorisation is incorrect.","Squaring is reversible here only with the additional condition $x\\ge0$.","Squaring never preserves a valid solution.","The two roots must have the same sign."],"correct":3,"solution":"The principal square root is nonnegative, so any original solution has $x\\ge0$. Conversely if $x^2=x+6$ and $x\\ge0$, taking the principal square root gives $\\sqrt{x+6}=x$. Only $3$ is valid."},{"id":"challenge-v3-34","paper":2,"topic":"Logic","difficulty":4,"stem":"How many integers $a$ satisfy: for every real $x$, $x^2+ax+9>0$?","options":["$5$","$6$","$10$","$12$","$11$","$13$"],"correct":4,"solution":"The minimum is $9-a^2/4>0$, so $-6<a<6$. There are eleven integers."},{"id":"challenge-v3-35","paper":2,"topic":"Logic","difficulty":5,"stem":"Let $a>0$ and $b$ be real. Which condition is necessary and sufficient for $x^2+bx+a=0$ to have two distinct positive real roots?","options":["$b<0$","$b^2>4a$","$b\\le-2\\sqrt a$","$b>2\\sqrt a$","$-2\\sqrt a<b<0$","$b<-2\\sqrt a$"],"correct":5,"solution":"The product is positive, so distinct real roots have the same sign. Their sum $-b$ must be positive, and distinct real roots require $b^2>4a$. Together: $b<-2\\sqrt a$."},{"id":"challenge-v3-36","paper":2,"topic":"Proof","difficulty":4,"stem":"A student claims that for any real polynomial $f$, if $f(0)>0$ and $f(2)>0$ then $f$ has no roots strictly between $0$ and $2$. Which is a counterexample?","options":["$f(x)=(x-1/2)(x-3/2)$","$f(x)=x^2+1$","$f(x)=x-1$","$f(x)=x(x-2)$","$f(x)=-(x-1)^2$","$f(x)=x^2+2x+1$"],"correct":0,"solution":"The first polynomial has endpoint values $3/4$, but roots $1/2$ and $3/2$. Other choices either fail an endpoint condition or lack an interior root."},{"id":"challenge-v3-37","paper":2,"topic":"Proof","difficulty":5,"stem":"A function $f$ maps real numbers to real numbers. Consider I. $f(f(x))=x$ for every real $x$. II. $f$ is one-to-one. III. $f(x)=x$ for every real $x$. Which implication is not always true?","options":["III implies I","I implies III","I implies II","III implies II"],"correct":1,"solution":"III immediately implies I and II. If I holds and $f(a)=f(b)$, applying $f$ gives $a=b$, proving II. But $f(x)=-x$ satisfies I and not III."},{"id":"challenge-v3-38","paper":2,"topic":"Proof","difficulty":4,"stem":"A nonconstant arithmetic progression has an odd number $n$ of terms, whose sum is zero. Which must be true?","options":["No term is zero.","The first term is zero.","Exactly one term is zero.","At least two terms are zero.","The common difference is positive.","There are more positive terms than negative terms."],"correct":2,"solution":"Pairing terms about the midpoint shows the sum equals $n$ times the middle term. Thus that term is zero. A nonzero common difference makes all terms distinct."},{"id":"challenge-v3-39","paper":2,"topic":"Proof","difficulty":4,"stem":"Which observation is sufficient to prove that no integer $n$ has $n^2+1$ divisible by $3$?","options":["Every integer is even or odd.","$n^2+1$ is positive.","$n^2+1$ is odd whenever $n$ is even.","Every integer square leaves remainder $0$ or $1$ on division by $3$.","$3$ is prime.","$n^2+1$ is never equal to $3$."],"correct":3,"solution":"Write $n=3k$, $3k+1$, or $3k+2$. The square remainders are $0,1,1$. Adding one gives remainder $1$ or $2$, never zero."},{"id":"challenge-v3-40","paper":2,"topic":"Logic","difficulty":5,"stem":"For real $a$, which condition is necessary and sufficient for $f(x)=(x-a)^2-1$ to have exactly one distinct root in the closed interval $[0,2]$?","options":["$-1\\le a\\le3$","$0<a<2$","$a\\in(-1,1)\\cup(1,3)$","$a=1$","$a\\in[-1,1)\\cup(1,3]$","$a\\in[-1,0]\\cup[2,3]$"],"correct":4,"solution":"The roots are $a-1$ and $a+1$. The first is in $[0,2]$ iff $a\\in[1,3]$; the second iff $a\\in[-1,1]$. Exactly one is in the interval when $a$ is in exactly one set. At $a=1$, both are present."}]'::jsonb) as q(id text,paper integer,topic text,difficulty integer,stem text,options jsonb,correct integer,solution text);
commit;
