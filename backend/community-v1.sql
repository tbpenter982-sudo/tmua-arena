create function arena_private.guest_nickname(p_code text,p_nickname text) returns void language plpgsql security definer set search_path='' as $$
declare r arena_private.rooms:=arena_private.member_room(p_code); n text:=trim(coalesce(p_nickname,''));
begin
 if not arena_private.is_guest() then return; end if;
 if r.ranked then raise exception 'Guests cannot play rated matches'; end if;
 if r.status<>'lobby' then return; end if;
 if n !~ '^[A-Za-z0-9][A-Za-z0-9 _-]{1,19}$' then raise exception 'Nickname must be 2–20 letters, numbers, spaces, underscores or hyphens'; end if;
 if exists(select 1 from arena_private.players p where p.room_id=r.id and p.user_id<>auth.uid() and lower(p.handle)=lower(n||' (guest)')) then raise exception 'Nickname already used in this room'; end if;
 update arena_private.players set handle=n||' (guest)' where room_id=r.id and user_id=auth.uid();
end $$;
create function public.arena_create_named(p_mode text,p_paper text,p_style text,p_ranked boolean,p_nickname text default null) returns text language plpgsql security definer set search_path='' as $$
declare c text;
begin
 c:=public.arena_create(p_mode,p_paper,p_style,p_ranked);
 if arena_private.is_guest() then perform arena_private.guest_nickname(c,p_nickname); end if;
 return c;
end $$;
create function public.arena_join_named(p_code text,p_nickname text default null) returns text language plpgsql security definer set search_path='' as $$
declare c text;
begin
 c:=public.arena_join(p_code);
 if arena_private.is_guest() then perform arena_private.guest_nickname(c,p_nickname); end if;
 return c;
end $$;
revoke all on function arena_private.guest_nickname(text,text),public.arena_create_named(text,text,text,boolean,text),public.arena_join_named(text,text) from public,anon,authenticated;
grant execute on function public.arena_create_named(text,text,text,boolean,text),public.arena_join_named(text,text) to authenticated;
create table arena_private.posts(
 id uuid primary key default gen_random_uuid(),
 author_id uuid not null references arena_private.profiles(user_id) on delete cascade,
 category text not null check(category in ('Discussion','Question','Milestone')),
 body text not null check(char_length(body) between 5 and 1500),
 created_at timestamptz not null default now(),
 hidden boolean not null default false
);
create index arena_posts_recent on arena_private.posts(created_at desc);
create index arena_posts_author on arena_private.posts(author_id,created_at desc);
create table arena_private.post_likes(
 post_id uuid not null references arena_private.posts(id) on delete cascade,
 user_id uuid not null references arena_private.profiles(user_id) on delete cascade,
 primary key(post_id,user_id)
);
create table arena_private.post_reports(
 post_id uuid not null references arena_private.posts(id) on delete cascade,
 reporter_id uuid not null references arena_private.profiles(user_id) on delete cascade,
 created_at timestamptz not null default now(),
 primary key(post_id,reporter_id)
);
alter table arena_private.posts enable row level security;
alter table arena_private.post_likes enable row level security;
alter table arena_private.post_reports enable row level security;
revoke all on arena_private.posts,arena_private.post_likes,arena_private.post_reports from public,anon,authenticated;
create function arena_private.community_user() returns uuid language plpgsql stable security definer set search_path='' as $$
declare u uuid:=arena_private.user_required();
begin
 if arena_private.is_guest() or not exists(select 1 from arena_private.profiles p where p.user_id=u) then raise exception 'Sign in and choose a public username first'; end if;
 return u;
end $$;
create function public.arena_posts(p_category text default 'All',p_before timestamptz default null) returns jsonb language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_agg(to_jsonb(t) order by t.created_at desc,t.id desc),'[]'::jsonb) from (
 select p.id,p.category,p.body,p.created_at,a.handle as author,coalesce(p.author_id=auth.uid(),false) as mine,
 (select count(*) from arena_private.post_likes l where l.post_id=p.id) as likes,
 exists(select 1 from arena_private.post_likes l where l.post_id=p.id and l.user_id=auth.uid()) as liked
 from arena_private.posts p join arena_private.profiles a on a.user_id=p.author_id
 where not p.hidden and (p_category='All' or p.category=p_category) and (p_before is null or p.created_at<p_before)
 order by p.created_at desc,p.id desc limit 30
 ) t
$$;
create function public.arena_post_create(p_category text,p_body text) returns uuid language plpgsql security definer set search_path='' as $$
declare u uuid:=arena_private.community_user(); v_id uuid; b text:=trim(coalesce(p_body,''));
begin
 if char_length(b) not between 5 and 1500 or p_category not in ('Discussion','Question','Milestone') then raise exception 'Invalid post (5–1500 characters)'; end if;
 perform pg_advisory_xact_lock(hashtextextended('post:'||u::text,0));
 if (select count(*) from arena_private.posts p where p.author_id=u and p.created_at>now()-interval '10 minutes')>=3 then raise exception 'Please wait before posting again'; end if;
 insert into arena_private.posts(author_id,category,body) values(u,p_category,b) returning id into v_id;
 return v_id;
end $$;
create function public.arena_post_like(p_id uuid,p_liked boolean) returns void language plpgsql security definer set search_path='' as $$
declare u uuid:=arena_private.community_user();
begin
 if not exists(select 1 from arena_private.posts where id=p_id and not hidden) then raise exception 'Post not found'; end if;
 if p_liked then insert into arena_private.post_likes values(p_id,u) on conflict do nothing;
 else delete from arena_private.post_likes where post_id=p_id and user_id=u; end if;
end $$;
create function public.arena_post_remove(p_id uuid) returns void language plpgsql security definer set search_path='' as $$
declare u uuid:=arena_private.community_user();
begin
 update arena_private.posts set hidden=true where id=p_id and author_id=u;
 if not found then raise exception 'Post not found or not yours'; end if;
end $$;
create function public.arena_post_report(p_id uuid) returns void language plpgsql security definer set search_path='' as $$
declare u uuid:=arena_private.community_user();
begin
 if not exists(select 1 from arena_private.posts where id=p_id and not hidden and author_id<>u) then raise exception 'Post not found'; end if;
 insert into arena_private.post_reports(post_id,reporter_id) values(p_id,u) on conflict do nothing;
end $$;
revoke all on function arena_private.community_user(),public.arena_posts(text,timestamptz),public.arena_post_create(text,text),public.arena_post_like(uuid,boolean),public.arena_post_remove(uuid),public.arena_post_report(uuid) from public,anon,authenticated;
grant execute on function public.arena_posts(text,timestamptz) to anon,authenticated;
grant execute on function public.arena_post_create(text,text),public.arena_post_like(uuid,boolean),public.arena_post_remove(uuid),public.arena_post_report(uuid) to authenticated;
