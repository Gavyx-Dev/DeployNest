alter table public.projects add column live_deployment_id uuid references public.deployments on delete set null;
create table public.slug_reservations(slug text primary key, user_id uuid not null);
alter table public.slug_reservations enable row level security;
revoke all on public.slug_reservations from anon,authenticated;
create function public.reserve_slug() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if tg_op<>'DELETE' then
  if exists(select 1 from public.slug_reservations r where r.slug=new.slug and r.user_id<>new.user_id) then raise exception 'slug reserved' using errcode='23505'; end if;
 end if;
 if tg_op='DELETE' or (tg_op='UPDATE' and old.slug<>new.slug) then
  insert into public.slug_reservations values(old.slug,old.user_id) on conflict(slug) do update set user_id=excluded.user_id;
 end if;
 if tg_op='DELETE' then return old; end if;
 return new;
end$$;
create trigger reserve_slug before insert or update or delete on public.projects for each row execute function public.reserve_slug();
