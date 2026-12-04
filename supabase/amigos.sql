-- Amigos (perfil): cada conta, anônima ou com e-mail, guarda a própria lista de apelidos.
-- Só o dono lê, adiciona e tira os próprios amigos. Rodar no SQL Editor (pode rodar de novo sem problema).
create table if not exists public.amigos(
  dono uuid not null default auth.uid() references auth.users(id) on delete cascade,
  amigo text not null check (char_length(btrim(amigo)) between 1 and 24),
  amigo_key text generated always as (lower(btrim(amigo))) stored,
  criado_em timestamptz not null default now(),
  primary key (dono, amigo_key)
);
alter table public.amigos enable row level security;
revoke all on public.amigos from anon, authenticated;
grant select, insert, delete on public.amigos to authenticated;
drop policy if exists amigos_ler on public.amigos;
drop policy if exists amigos_por on public.amigos;
drop policy if exists amigos_tirar on public.amigos;
create policy amigos_ler on public.amigos for select to authenticated using (dono = (select auth.uid()));
create policy amigos_por on public.amigos for insert to authenticated
  with check (dono = (select auth.uid()) and (select count(*) from public.amigos a where a.dono = (select auth.uid())) < 200);
create policy amigos_tirar on public.amigos for delete to authenticated using (dono = (select auth.uid()));
