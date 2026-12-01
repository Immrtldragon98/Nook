-- Apply after audit_fixes.sql. Safe to reapply. Existing activities retain their
-- guest-seat semantics; new activities count the host in the 3–6 person group.
begin;
alter table public.plans add column if not exists women_only boolean not null default false;
alter table public.plans add column if not exists expected_split text not null default '' check(char_length(expected_split)<=80);
alter table public.plans add column if not exists dine_kind text not null default 'coffee' check(dine_kind in ('coffee','dinner'));
alter table public.plans add column if not exists veg_friendly boolean not null default false;
alter table public.plans add column if not exists host_included boolean not null default false;
alter table public.plans drop constraint if exists plans_small_group;
alter table public.plans add constraint plans_small_group check(not host_included or spots between 3 and 6);

-- Removing venue_name from a JSON payload is insufficient: deny direct column
-- reads too. Venue access below checks approval on every call.
revoke select on public.plans from public,authenticated,anon;
revoke select(venue_name) on public.plans from public,authenticated,anon;
grant select(id,creator_id,title,category,city,area,starts_at,language,spots,trusted_only,budget_per_person,plan_note,created_at,women_only,expected_split,dine_kind,veg_friendly,host_included) on public.plans to authenticated;
create or replace function private.accepted_plan_venue(activity_id uuid) returns text language sql stable security definer set search_path='' as $$
 select nullif(p.venue_name,'') from public.plans p where p.id=activity_id and auth.uid() is not null
 and exists(select 1 from public.plan_requests r where r.plan_id=p.id and r.user_id=auth.uid() and r.status='approved')
 and not private.blocked_with(p.creator_id);
$$;
create or replace function public.accepted_plan_venue(activity_id uuid) returns text language sql stable security invoker set search_path='' as $$select private.accepted_plan_venue(activity_id);$$;
drop policy if exists plans_read_city on public.plans;
create policy plans_read_city on public.plans for select to authenticated using(not private.blocked_with(creator_id));
create or replace function private.plan_availability(plan_ids uuid[]) returns table(plan_id uuid,remaining integer) language sql stable security definer set search_path='' as $$
 select p.id,greatest(0,p.spots::integer-(case when p.host_included then 1 else 0 end)-(select count(*)::integer from public.plan_requests r where r.plan_id=p.id and r.status='approved'))
 from public.plans p where auth.uid() is not null and p.id=any(plan_ids) and not private.blocked_with(p.creator_id);
$$;
create or replace function private.plan_host_badges(host_ids uuid[]) returns table(user_id uuid,face_verified boolean) language sql stable security definer set search_path='' as $$
 select t.user_id,t.face_verified from public.trust_assertions t where auth.uid() is not null and t.user_id=any(host_ids) and not private.blocked_with(t.user_id);
$$;
create or replace function public.plan_host_badges(host_ids uuid[]) returns table(user_id uuid,face_verified boolean) language sql stable security invoker set search_path='' as $$select * from private.plan_host_badges(host_ids);$$;
drop policy if exists plans_create_self on public.plans;
create policy plans_create_self on public.plans for insert to authenticated with check(auth.uid()=creator_id and private.eligible_group(women_only or category='Women only',trusted_only));
drop policy if exists plans_update_self on public.plans;
create policy plans_update_self on public.plans for update to authenticated using(auth.uid()=creator_id) with check(auth.uid()=creator_id and private.eligible_group(women_only or category='Women only',trusted_only));

create or replace function private.guard_plan_request() returns trigger language plpgsql security definer set search_path='' as $$
declare p public.plans%rowtype; used integer; actor uuid:=auth.uid();
begin
 if tg_op='UPDATE' and (new.plan_id<>old.plan_id or new.user_id<>old.user_id or new.created_at<>old.created_at) then raise exception 'Request identity cannot change'; end if;
 select * into p from public.plans where id=new.plan_id for update;
 if not found then raise exception 'Activity unavailable'; end if;
 if actor is not null then
  if tg_op='INSERT' and (new.user_id<>actor or new.status<>'pending' or actor=p.creator_id) then raise exception 'Invalid request'; end if;
  if tg_op='UPDATE' and actor<>p.creator_id and not(actor=new.user_id and
    ((old.status in ('pending','approved') and new.status='cancelled') or (old.status='cancelled' and new.status='pending'))) then raise exception 'Host approval required'; end if;
  if new.status in ('pending','approved') then
   if p.starts_at::timestamptz<=now() then raise exception 'Activity has already started'; end if;
   if exists(select 1 from public.user_blocks b where (b.blocker_id=new.user_id and b.blocked_id=p.creator_id) or (b.blocker_id=p.creator_id and b.blocked_id=new.user_id)) then raise exception 'Interaction blocked'; end if;
   if not exists(select 1 from public.trust_assertions t where t.user_id=new.user_id and (t.restricted_until is null or t.restricted_until<now())
    and (not p.trusted_only or(t.adult_verified and t.face_verified and t.attended_plans>=3))
    and (not(p.women_only or p.category='Women only') or(t.woman_verified and t.face_verified and t.adult_verified))) then raise exception 'Membership requirements not met'; end if;
  end if;
 end if;
 if new.status in ('pending','approved') then
  select count(*) into used from public.plan_requests r where r.plan_id=new.plan_id and r.status='approved' and r.user_id<>new.user_id;
  if used+(case when p.host_included then 1 else 0 end)>=p.spots then raise exception 'Activity is full'; end if;
 end if;
 new.updated_at:=now(); return new;
end $$;
create or replace function private.guard_plan_capacity() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.host_included<>old.host_included then raise exception 'Seat counting cannot change after creation'; end if;
 if new.spots < (select count(*) from public.plan_requests where plan_id=new.id and status='approved')+(case when new.host_included then 1 else 0 end) then raise exception 'Capacity is below approved attendance'; end if;
 return new;
end $$;
drop trigger if exists guard_plan_capacity on public.plans;
create trigger guard_plan_capacity before update of spots,host_included on public.plans for each row execute function private.guard_plan_capacity();
drop policy if exists plan_requests_owner_cancel_or_reapply on public.plan_requests;
create policy plan_requests_owner_cancel_or_reapply on public.plan_requests for update to authenticated using(auth.uid()=user_id) with check(auth.uid()=user_id and status in ('pending','cancelled'));
-- Invoker functions retain table RLS and the immutable-identity/state trigger.
create or replace function public.request_plan(activity_id uuid) returns void language plpgsql security invoker set search_path='' as $$
begin
 if auth.uid() is null then raise exception 'Sign in required'; end if;
 insert into public.plan_requests(plan_id,user_id,status) values(activity_id,auth.uid(),'pending')
 on conflict(plan_id,user_id) do update set status='pending' where plan_requests.status='cancelled';
 if not found then raise exception 'Already requested, joined or declined by the host'; end if;
end $$;
create or replace function public.withdraw_plan(activity_id uuid) returns void language plpgsql security invoker set search_path='' as $$
begin
 if auth.uid() is null then raise exception 'Sign in required'; end if;
 update public.plan_requests set status='cancelled' where plan_id=activity_id and user_id=auth.uid() and status in ('pending','approved');
 if not found then raise exception 'No active request to withdraw'; end if;
end $$;
create or replace function private.plan_availability(plan_ids uuid[]) returns table(plan_id uuid,remaining integer) language sql stable security definer set search_path='' as $$
 select p.id,greatest(0,p.spots::integer-case when p.host_included then 1 else 0 end-(select count(*)::integer from public.plan_requests r where r.plan_id=p.id and r.status='approved'))
 from public.plans p where auth.uid() is not null and p.id=any(plan_ids) and not private.blocked_with(p.creator_id);
$$;

-- The server supplies the lifetime and rotates all earlier tokens atomically.
alter table public.connection_qr_tokens drop constraint if exists connection_qr_tokens_check;
alter table public.connection_qr_tokens drop constraint if exists connection_qr_tokens_lifetime;
alter table public.connection_qr_tokens add constraint connection_qr_tokens_lifetime check(expires_at<=created_at+interval '15 minutes');
create or replace function private.rotate_connection_qr() returns table(token uuid,owner_id uuid,expires_at timestamptz) language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); issued timestamptz:=now();
begin
 if actor is null then raise exception 'Sign in required'; end if;
 perform 1 from public.profiles where id=actor for update;
 update public.connection_qr_tokens q set expires_at=issued where q.owner_id=actor and q.expires_at>issued;
 return query insert into public.connection_qr_tokens as q(owner_id,created_at,expires_at) values(actor,issued,issued+interval '15 minutes') returning q.id,q.owner_id,q.expires_at;
end $$;
create or replace function public.rotate_connection_qr() returns table(token uuid,owner_id uuid,expires_at timestamptz) language sql security invoker set search_path='' as $$select * from private.rotate_connection_qr();$$;
revoke all on function private.accepted_plan_venue(uuid),public.accepted_plan_venue(uuid),private.plan_host_badges(uuid[]),public.plan_host_badges(uuid[]),public.request_plan(uuid),public.withdraw_plan(uuid),private.rotate_connection_qr(),public.rotate_connection_qr() from public,anon;
grant execute on function private.accepted_plan_venue(uuid),public.accepted_plan_venue(uuid),private.plan_host_badges(uuid[]),public.plan_host_badges(uuid[]),public.request_plan(uuid),public.withdraw_plan(uuid),private.rotate_connection_qr(),public.rotate_connection_qr() to authenticated;
commit;
