create table public.profiles(id uuid primary key references auth.users on delete cascade, display_name text not null default '' check(length(display_name)<=80), created_at timestamptz not null default now());
create table public.projects(id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users on delete cascade,
 name text not null check(length(trim(name)) between 1 and 80),
 slug text not null unique check(slug ~ '^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$' and slug not in ('www','api','app','admin','dashboard','mail')),
 source text not null default 'zip' check(source in ('zip','github')),
 framework text not null default 'static' check(framework in ('static','react','vite','nextjs','node')),
 status text not null default 'not_deployed' check(status in ('not_deployed','queued','building','ready','failed')), created_at timestamptz not null default now());
create table public.deployments(id uuid primary key default gen_random_uuid(), project_id uuid not null references public.projects on delete cascade, status text not null default 'queued' check(status in ('queued','building','ready','failed')), created_at timestamptz not null default now());
create table public.domains(id uuid primary key default gen_random_uuid(), project_id uuid not null references public.projects on delete cascade, hostname text not null unique, verified boolean not null default false, created_at timestamptz not null default now());
create index on public.projects(user_id); create index on public.deployments(project_id); create index on public.domains(project_id);
alter table public.profiles enable row level security; alter table public.projects enable row level security;
alter table public.deployments enable row level security; alter table public.domains enable row level security;
create policy own on public.profiles for all to authenticated using(id=auth.uid()) with check(id=auth.uid());
create policy own on public.projects for all to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy own on public.deployments for select to authenticated using(exists(select 1 from public.projects p where p.id=project_id and p.user_id=auth.uid()));
create policy own on public.domains for select to authenticated using(exists(select 1 from public.projects p where p.id=project_id and p.user_id=auth.uid()));
revoke all on public.profiles,public.projects,public.deployments,public.domains from anon,authenticated;
grant select on public.profiles,public.projects,public.deployments,public.domains to authenticated;
grant update(display_name) on public.profiles to authenticated;
grant insert(name,slug,source,framework), update(name,slug), delete on public.projects to authenticated;
grant all on public.profiles,public.projects,public.deployments,public.domains to service_role;
create function public.new_user() returns trigger language plpgsql security definer set search_path='' as $$begin insert into public.profiles(id) values(new.id); return new; end$$;
create trigger new_user after insert on auth.users for each row execute function public.new_user();
insert into public.profiles(id) select id from auth.users;
