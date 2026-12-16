-- Keep replies separate from top-level posts. Only the RPCs expose public fields.
create table arena_private.replies (
 id uuid primary key default gen_random_uuid(),
 thread text not null check(length(thread) between 2 and 48),
 author_id uuid not null references arena_private.profiles(user_id) on delete cascade,
 body text not null check(char_length(body) between 2 and 1500),
 created_at timestamptz not null default now(), hidden boolean not null default false
);
create index replies_visible on arena_private.replies(thread,created_at desc,id) where not hidden;
create index replies_author on arena_private.replies(author_id,created_at desc);
create table arena_private.reply_reports (
 reply_id uuid not null references arena_private.replies(id) on delete cascade,
 reporter_id uuid not null references arena_private.profiles(user_id) on delete cascade,
 created_at timestamptz not null default now(), primary key(reply_id,reporter_id)
);
create index reply_reporters on arena_private.reply_reports(reporter_id);
alter table arena_private.replies enable row level security;
alter table arena_private.reply_reports enable row level security;
revoke all on arena_private.replies, arena_private.reply_reports from public, anon, authenticated;

create function arena_private.visible_thread(t text) returns boolean language sql stable set search_path='' as $$
 select t in ('room-tmua1','room-tmua2','room-step2','room-step3','club-algebra','club-proof','club-series','club-complex')
 or exists(select 1 from arena_private.posts p where p.id::text=t and not p.hidden)
$$;
revoke all on function arena_private.visible_thread(text) from public,anon,authenticated;

create function public.arena_thread_counts(p_threads text[]) returns jsonb language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_object_agg(t,n),'{}'::jsonb) from (
 select r.thread t,count(*) n from arena_private.replies r
 where not r.hidden and r.thread=any(p_threads[1:48]) and arena_private.visible_thread(r.thread) group by r.thread) counts
$$;
create function public.arena_replies(p_thread text,p_before timestamptz default null) returns jsonb language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_agg(to_jsonb(t) order by t.created_at desc,t.id desc),'[]'::jsonb) from (
 select r.id,r.body,r.created_at,a.handle author,coalesce(r.author_id=auth.uid(),false) mine
 from arena_private.replies r join arena_private.profiles a on a.user_id=r.author_id
 where r.thread=p_thread and not r.hidden and arena_private.visible_thread(p_thread)
 and (p_before is null or r.created_at<p_before)
 order by r.created_at desc,r.id desc limit 30) t
$$;
create function public.arena_reply_create(p_thread text,p_body text) returns uuid language plpgsql security definer set search_path='' as $$
 declare u uuid:=arena_private.community_user(); b text:=btrim(coalesce(p_body,'')); rid uuid;
 begin
 if not coalesce(arena_private.visible_thread(p_thread),false) then raise exception 'Discussion unavailable'; end if;
 if char_length(b) not between 2 and 1500 or b !~ '[^[:space:]]' then raise exception 'Use 2 to 1500 characters'; end if;
 perform pg_advisory_xact_lock(hashtextextended('reply:'||u::text,0));
 if (select count(*) from arena_private.replies where author_id=u and created_at>now()-interval '10 minutes')>=12 then raise exception 'Please wait before replying again'; end if;
 insert into arena_private.replies(thread,author_id,body) values(p_thread,u,b) returning id into rid;
 return rid;
 end
$$;
create function public.arena_reply_manage(p_id uuid,p_action text) returns void language plpgsql security definer set search_path='' as $$
 declare u uuid:=arena_private.community_user();
 begin
 if p_action='delete' then
 update arena_private.replies set hidden=true where id=p_id and author_id=u and not hidden;
 if not found then raise exception 'Reply not found or not yours'; end if;
 elsif p_action='report' then
 if not exists(select 1 from arena_private.replies where id=p_id and not hidden and author_id<>u) then raise exception 'Reply unavailable'; end if;
 insert into arena_private.reply_reports(reply_id,reporter_id) values(p_id,u) on conflict do nothing;
 else raise exception 'Unknown action'; end if;
 end
$$;
revoke all on function public.arena_thread_counts(text[]),public.arena_replies(text,timestamptz),public.arena_reply_create(text,text),public.arena_reply_manage(uuid,text) from public,anon,authenticated;
grant execute on function public.arena_thread_counts(text[]),public.arena_replies(text,timestamptz) to anon,authenticated;
grant execute on function public.arena_reply_create(text,text),public.arena_reply_manage(uuid,text) to authenticated;
