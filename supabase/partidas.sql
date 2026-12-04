-- Placar do bar: rode uma vez no Supabase (SQL Editor > New query > Run)
create table if not exists public.partidas (
  id bigint generated always as identity primary key,
  mesa text not null check (char_length(mesa) between 1 and 8),
  vencedor text not null check (char_length(vencedor) between 1 and 24),
  perdedor text not null check (char_length(perdedor) between 1 and 24),
  criado_em timestamptz not null default now(),
  check (lower(vencedor) <> lower(perdedor))
);
alter table public.partidas enable row level security;
create policy "qualquer um le o placar" on public.partidas for select to anon using (true);
create policy "qualquer um registra partida" on public.partidas for insert to anon with check (true);

-- se o placar continuar "fora do ar": libera a tabela para o site e recarrega a API
grant select, insert on public.partidas to anon;
notify pgrst, 'reload schema';

-- modo ranqueado: marca as partidas ranqueadas
alter table public.partidas add column if not exists ranqueada boolean not null default false;
notify pgrst, 'reload schema';
