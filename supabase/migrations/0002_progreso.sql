-- R-Info: progreso en la nube para quienes crean cuenta (se puede correr más de una vez).
create table if not exists public.progreso (
  id uuid primary key references auth.users (id) on delete cascade,
  resueltos text[] not null default '{}',
  lecciones text[] not null default '{}',
  actualizado timestamptz not null default now()
);

alter table public.progreso enable row level security;

drop policy if exists "progreso propio: ver" on public.progreso;
drop policy if exists "progreso propio: crear" on public.progreso;
drop policy if exists "progreso propio: editar" on public.progreso;
create policy "progreso propio: ver" on public.progreso for select to authenticated using ((select auth.uid()) = id);
create policy "progreso propio: crear" on public.progreso for insert to authenticated with check ((select auth.uid()) = id);
create policy "progreso propio: editar" on public.progreso for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

grant select, insert, update on public.progreso to authenticated;
revoke all on public.progreso from anon;
