-- Placar à prova de trapaça: rode uma vez no Supabase (SQL Editor > New query > Run), depois de partidas.sql e elo.sql.
-- Antes, ligue: Authentication > Sign In / Providers > "Allow anonymous sign-ins".
--
-- Como fica:
-- 1. Cada navegador entra com uma conta anônima (sem e-mail nem senha).
-- 2. O primeiro que usar um apelido online vira dono dele; ninguém mais joga com esse nome no placar.
-- 3. Uma partida só entra no placar (e no Elo) quando OS DOIS jogadores mandam o mesmo resultado.
-- 4. O site não consegue mais inserir, editar nem apagar partidas, vitórias ou Elo direto.

-- ---------- donos dos apelidos ----------
create table if not exists public.apelidos (
  nome_key text primary key,
  nome text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  criado_em timestamptz not null default now()
);
create index if not exists apelidos_user on public.apelidos(user_id);
alter table public.apelidos enable row level security;
drop policy if exists "cada um ve os seus apelidos" on public.apelidos;
create policy "cada um ve os seus apelidos" on public.apelidos for select to authenticated using (user_id = (select auth.uid()));
revoke all on public.apelidos from anon, authenticated;
grant select on public.apelidos to authenticated;

-- reserva o apelido para quem chamou. Respostas: ok | ocupado | invalido | limite | sem_login
create or replace function public.reservar_apelido(p_nome text) returns text
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); n text := btrim(coalesce(p_nome, '')); k text := lower(btrim(coalesce(p_nome, ''))); dono uuid;
begin
  if uid is null then return 'sem_login'; end if;
  if char_length(n) not between 1 and 16 or n !~ '^[[:alnum:] _.-]+$' or k in ('você', 'voce', 'visitante', 'jogador 1', 'jogador 2') then return 'invalido'; end if;
  select user_id into dono from public.apelidos where nome_key = k;
  if dono = uid then return 'ok'; end if;
  if dono is not null then return 'ocupado'; end if;
  if (select count(*) from public.apelidos where user_id = uid) >= 5 then return 'limite'; end if;
  insert into public.apelidos (nome_key, nome, user_id) values (k, n, uid) on conflict (nome_key) do nothing;
  if not found then return 'ocupado'; end if;
  return 'ok';
end $$;

-- ---------- resultados enviados por cada jogador, esperando o outro confirmar ----------
create table if not exists public.resultados (
  mesa text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  vencedor_key text not null,
  perdedor_key text not null,
  criado_em timestamptz not null default now(),
  primary key (mesa, user_id)
);
alter table public.resultados enable row level security;  -- sem policy: só as funções mexem
revoke all on public.resultados from anon, authenticated;

-- cada jogador chama ao fim da partida. Respostas: registrada | aguardando | nao_conta | sem_login
create or replace function public.reportar_partida(p_mesa text, p_vencedor text, p_perdedor text) returns text
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  m text := lower(btrim(coalesce(p_mesa, '')));
  kv text := lower(btrim(coalesce(p_vencedor, ''))); kp text := lower(btrim(coalesce(p_perdedor, '')));
  dv uuid; dp uuid; outro uuid; nv text; np text;
begin
  if uid is null then return 'sem_login'; end if;
  if m !~ '^[a-z0-9]{4}$' or kv = kp then return 'nao_conta'; end if;
  select user_id, nome into dv, nv from public.apelidos where nome_key = kv;
  select user_id, nome into dp, np from public.apelidos where nome_key = kp;
  -- os dois apelidos precisam ter dono, donos diferentes, e quem chama é um deles
  if dv is null or dp is null or dv = dp or uid not in (dv, dp) then return 'nao_conta'; end if;
  outro := case when uid = dv then dp else dv end;

  delete from public.resultados where criado_em < now() - interval '15 minutes';
  insert into public.resultados (mesa, user_id, vencedor_key, perdedor_key) values (m, uid, kv, kp)
    on conflict (mesa, user_id) do update set vencedor_key = excluded.vencedor_key, perdedor_key = excluded.perdedor_key, criado_em = now();

  if not exists (select 1 from public.resultados where mesa = m and user_id = outro and vencedor_key = kv and perdedor_key = kp) then
    return 'aguardando';
  end if;
  delete from public.resultados where mesa = m and user_id in (uid, outro);

  -- limite geral: a mesma dupla entra no placar no máximo 15 vezes por dia
  if (select count(*) from public.partidas p where p.criado_em > now() - interval '24 hours'
        and least(lower(btrim(p.vencedor)), lower(btrim(p.perdedor))) = least(kv, kp)
        and greatest(lower(btrim(p.vencedor)), lower(btrim(p.perdedor))) = greatest(kv, kp)) >= 15 then
    return 'nao_conta';
  end if;
  insert into public.partidas (mesa, vencedor, perdedor, ranqueada) values (m, nv, np, left(m, 1) = '0');
  return 'registrada';
end $$;

revoke execute on function public.reservar_apelido(text) from public, anon;
revoke execute on function public.reportar_partida(text, text, text) from public, anon;
grant execute on function public.reservar_apelido(text) to authenticated;
grant execute on function public.reportar_partida(text, text, text) to authenticated;

-- ---------- o site só lê ----------
drop policy if exists "qualquer um registra partida" on public.partidas;
drop policy if exists "qualquer um le o placar" on public.partidas;
create policy "qualquer um le o placar" on public.partidas for select to anon, authenticated using (true);
revoke all on public.partidas from anon, authenticated;
grant select on public.partidas to anon, authenticated;
revoke all on public.elo from anon, authenticated;
grant select on public.elo to anon, authenticated;

-- Elo: mesmo cálculo do elo.sql (o site não tem mais permissão de inserir em partidas; só reportar_partida insere)
create or replace function public.partidas_elo() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  kv text := lower(btrim(new.vencedor));
  kp text := lower(btrim(new.perdedor));
  rv public.elo; rp public.elo;
  ev float8; kfv int; kfp int; dv int; dp int;
begin
  new.pts_vencedor := null; new.pts_perdedor := null; new.elo_vencedor := null; new.elo_perdedor := null;
  if new.ranqueada and left(new.mesa, 1) <> '0' then new.ranqueada := false; end if;
  if not new.ranqueada then return new; end if;
  if kv in ('você','visitante','jogador 1','jogador 2') or kp in ('você','visitante','jogador 1','jogador 2') then return new; end if;

  if exists (select 1 from public.partidas p where p.ranqueada and p.criado_em > now() - interval '60 seconds'
               and least(lower(btrim(p.vencedor)), lower(btrim(p.perdedor))) = least(kv, kp)
               and greatest(lower(btrim(p.vencedor)), lower(btrim(p.perdedor))) = greatest(kv, kp))
     or (select count(*) from public.partidas p where p.ranqueada and p.pts_vencedor is not null and p.criado_em > now() - interval '24 hours'
               and least(lower(btrim(p.vencedor)), lower(btrim(p.perdedor))) = least(kv, kp)
               and greatest(lower(btrim(p.vencedor)), lower(btrim(p.perdedor))) = greatest(kv, kp)) >= 5 then
    return new;
  end if;

  insert into public.elo (nome_key, nome) values (kv, btrim(new.vencedor)), (kp, btrim(new.perdedor)) on conflict (nome_key) do nothing;
  perform 1 from public.elo where nome_key in (kv, kp) order by nome_key for update;
  select * into rv from public.elo where nome_key = kv;
  select * into rp from public.elo where nome_key = kp;

  ev := 1.0 / (1.0 + power(10.0, (rp.elo - rv.elo) / 400.0));
  kfv := case when rv.partidas < 10 then 40 else 24 end;
  kfp := case when rp.partidas < 10 then 40 else 24 end;
  dv := greatest(1, round(kfv * (1 - ev)));
  dp := least(-1, -round(kfp * (1 - ev)));
  dp := greatest(dp, 100 - rp.elo);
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

notify pgrst, 'reload schema';
