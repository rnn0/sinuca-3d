-- Elo do modo ranqueado: rode uma vez no Supabase (SQL Editor > New query > Run), depois de partidas.sql.
-- O cálculo acontece no banco (gatilho na tabela partidas): o site só registra quem venceu,
-- não consegue escrever Elo nem escolher quantos pontos ganha.

create table if not exists public.elo (
  nome_key text primary key,              -- apelido normalizado (minúsculo, sem espaços nas pontas)
  nome text not null,                     -- apelido como foi escrito pela última vez
  elo int not null default 1000,
  pico int not null default 1000,
  partidas int not null default 0,
  vitorias int not null default 0,
  derrotas int not null default 0,
  atualizado_em timestamptz not null default now()
);
alter table public.elo enable row level security;
drop policy if exists "qualquer um le o elo" on public.elo;
create policy "qualquer um le o elo" on public.elo for select to anon, authenticated using (true);
revoke insert, update, delete on public.elo from anon, authenticated;
grant select on public.elo to anon, authenticated;

-- pontos ganhos/perdidos em cada partida ranqueada (preenchidos pelo gatilho)
alter table public.partidas add column if not exists pts_vencedor int;
alter table public.partidas add column if not exists pts_perdedor int;
alter table public.partidas add column if not exists elo_vencedor int;
alter table public.partidas add column if not exists elo_perdedor int;

create or replace function public.partidas_elo() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  kv text := lower(btrim(new.vencedor));
  kp text := lower(btrim(new.perdedor));
  rv public.elo; rp public.elo;
  ev float8; kfv int; kfp int; dv int; dp int;
begin
  -- o cliente nunca escolhe os pontos
  new.pts_vencedor := null; new.pts_perdedor := null; new.elo_vencedor := null; new.elo_perdedor := null;
  -- ranqueada só vale em mesa da fila ranqueada (código começa com 0)
  if new.ranqueada and left(new.mesa, 1) <> '0' then new.ranqueada := false; end if;
  if not new.ranqueada then return new; end if;
  -- apelidos genéricos (sem apelido digitado) não pontuam
  if kv in ('você','visitante','jogador 1','jogador 2') or kp in ('você','visitante','jogador 1','jogador 2') then return new; end if;

  -- anti-farm: mesma dupla com resultado há menos de 60 s (repetição) ou mais de 5 vezes em 24 h não mexe no Elo
  if exists (select 1 from public.partidas p where p.ranqueada and p.criado_em > now() - interval '60 seconds'
               and least(lower(btrim(p.vencedor)), lower(btrim(p.perdedor))) = least(kv, kp)
               and greatest(lower(btrim(p.vencedor)), lower(btrim(p.perdedor))) = greatest(kv, kp))
     or (select count(*) from public.partidas p where p.ranqueada and p.pts_vencedor is not null and p.criado_em > now() - interval '24 hours'
               and least(lower(btrim(p.vencedor)), lower(btrim(p.perdedor))) = least(kv, kp)
               and greatest(lower(btrim(p.vencedor)), lower(btrim(p.perdedor))) = greatest(kv, kp)) >= 5 then
    return new;
  end if;

  insert into public.elo (nome_key, nome) values (kv, btrim(new.vencedor)), (kp, btrim(new.perdedor)) on conflict (nome_key) do nothing;
  -- trava as duas linhas sempre na mesma ordem (evita deadlock)
  perform 1 from public.elo where nome_key in (kv, kp) order by nome_key for update;
  select * into rv from public.elo where nome_key = kv;
  select * into rp from public.elo where nome_key = kp;

  ev := 1.0 / (1.0 + power(10.0, (rp.elo - rv.elo) / 400.0));   -- chance esperada do vencedor
  kfv := case when rv.partidas < 10 then 40 else 24 end;          -- 10 primeiras partidas: calibração, mexe mais
  kfp := case when rp.partidas < 10 then 40 else 24 end;
  dv := greatest(1, round(kfv * (1 - ev)));
  dp := least(-1, -round(kfp * (1 - ev)));
  dp := greatest(dp, 100 - rp.elo);                               -- Elo mínimo 100
  if dp > 0 then dp := 0; end if;

  update public.elo set elo = elo + dv, pico = greatest(pico, elo + dv), partidas = partidas + 1, vitorias = vitorias + 1,
         nome = btrim(new.vencedor), atualizado_em = now() where nome_key = kv;
  update public.elo set elo = elo + dp, partidas = partidas + 1, derrotas = derrotas + 1,
         nome = btrim(new.perdedor), atualizado_em = now() where nome_key = kp;

  new.pts_vencedor := dv; new.pts_perdedor := dp;
  new.elo_vencedor := rv.elo + dv; new.elo_perdedor := rp.elo + dp;
  return new;
end $$;
revoke execute on function public.partidas_elo() from public, anon, authenticated;

drop trigger if exists partidas_elo on public.partidas;
create trigger partidas_elo before insert on public.partidas for each row execute function public.partidas_elo();

-- ninguém edita nem apaga partidas pelo site (já era assim; reforça)
revoke update, delete on public.partidas from anon, authenticated;
notify pgrst, 'reload schema';
