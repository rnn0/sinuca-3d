-- Ranqueado só pela fila e jogada conferida pelo adversário: rode uma vez no Supabase
-- (SQL Editor > New query > Run), depois de contas.sql. Pode rodar de novo sem problema.
--
-- Como fica:
-- 1. Entrar na fila ranqueada registra a hora no banco (entrar_fila_rank).
-- 2. Quando a fila forma o par, os dois chamam entrar_mesa_rank com o código da mesa: o banco guarda quem
--    são os dois jogadores daquela mesa, e só aceita quem passou pela fila nos últimos 10 minutos.
--    Quem abre a mesa pelo código, pela lista ou por link entra só para assistir.
-- 3. O adversário refaz cada tacada no próprio jogo. Se o resultado que chegou não bate (bola que não caiu,
--    falta escondida, bolas fora do lugar), ele chama contestar_partida e a partida não vale para o ranking.
-- 4. reportar_partida só marca como ranqueada se os dois donos dos apelidos são os dois da mesa e ninguém
--   contestou. Depois de registrar, a mesa é liberada (revanche tem que voltar para a fila).

create table if not exists public.fila_rank (
  user_id uuid primary key references auth.users(id) on delete cascade,
  entrou_em timestamptz not null default now()
);
create table if not exists public.mesas_rank (
  mesa text primary key,
  a uuid references auth.users(id) on delete cascade,
  b uuid references auth.users(id) on delete cascade,
  criada_em timestamptz not null default now()
);
create table if not exists public.contestacoes (
  id bigint generated always as identity primary key,
  mesa text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  acusado uuid references auth.users(id) on delete set null,
  motivo text not null default '',
  criado_em timestamptz not null default now()
);
create index if not exists contestacoes_mesa on public.contestacoes (mesa, criado_em);
alter table public.fila_rank enable row level security;     -- sem policy: só as funções mexem
alter table public.mesas_rank enable row level security;
alter table public.contestacoes enable row level security;
revoke all on public.fila_rank, public.mesas_rank, public.contestacoes from anon, authenticated;

create or replace function public.entrar_fila_rank() returns text
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid();
begin
  if uid is null or coalesce((select is_anonymous from auth.users where id = uid), true) then return 'sem_conta'; end if;
  insert into public.fila_rank (user_id) values (uid) on conflict (user_id) do update set entrou_em = now();
  return 'ok';
end $$;

-- p_fila: o jogo diz que veio da fila. Mesmo assim o banco confere se a pessoa entrou na fila há pouco.
-- Devolve 'ok' (joga) ou 'assiste'.
create or replace function public.entrar_mesa_rank(p_mesa text, p_fila boolean) returns text
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  m text := lower(btrim(coalesce(p_mesa, '')));
  r public.mesas_rank;
begin
  if uid is null or m !~ '^0[a-z0-9]{3}$' then return 'assiste'; end if;
  delete from public.mesas_rank where criada_em < now() - interval '3 hours';
  select * into r from public.mesas_rank where mesa = m for update;
  if found and uid in (r.a, r.b) then return 'ok'; end if;   -- já é desta mesa (voltou depois de cair)
  if not p_fila then return 'assiste'; end if;
  delete from public.fila_rank where user_id = uid and entrou_em > now() - interval '10 minutes';
  if not found then return 'assiste'; end if;               -- não passou pela fila (ou já usou a vez)
  -- o primeiro dos dois cria a mesa, o segundo completa (os dois chegam quase juntos)
  insert into public.mesas_rank as t (mesa, a) values (m, uid)
    on conflict (mesa) do update set b = excluded.a where t.b is null and t.a <> excluded.a;
  select * into r from public.mesas_rank where mesa = m;
  return case when uid in (r.a, r.b) then 'ok' else 'assiste' end;
end $$;

create or replace function public.contestar_partida(p_mesa text, p_motivo text) returns text
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  m text := lower(btrim(coalesce(p_mesa, '')));
  r public.mesas_rank;
begin
  if uid is null then return 'sem_login'; end if;
  select * into r from public.mesas_rank where mesa = m;
  if not found or uid not in (r.a, r.b) then return 'nao_e_da_mesa'; end if;
  if (select count(*) from public.contestacoes where mesa = m and user_id = uid and criado_em > r.criada_em) >= 3 then return 'ok'; end if;
  insert into public.contestacoes (mesa, user_id, acusado, motivo)
    values (m, uid, case when uid = r.a then r.b else r.a end, left(coalesce(p_motivo, ''), 200));
  return 'ok';
end $$;

-- mesma função de contas.sql, com a conferência da mesa e das contestações no fim
create or replace function public.reportar_partida(p_mesa text, p_vencedor text, p_perdedor text) returns text
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  m text := lower(btrim(coalesce(p_mesa, '')));
  kv text := lower(btrim(coalesce(p_vencedor, ''))); kp text := lower(btrim(coalesce(p_perdedor, '')));
  dv uuid; dp uuid; outro uuid; nv text; np text; rank boolean; mr public.mesas_rank; contest boolean := false;
begin
  if uid is null then return 'sem_login'; end if;
  if m !~ '^[a-z0-9]{4}$' or kv = kp then return 'nao_conta'; end if;
  select user_id, nome into dv, nv from public.apelidos where nome_key = kv;
  select user_id, nome into dp, np from public.apelidos where nome_key = kp;
  if uid is distinct from dv and uid is distinct from dp then return 'nao_conta'; end if;
  if dv = dp then return 'nao_conta'; end if;

  delete from public.resultados where criado_em < now() - interval '15 minutes';
  insert into public.resultados (mesa, user_id, vencedor_key, perdedor_key) values (m, uid, kv, kp)
    on conflict (mesa, user_id) do update set vencedor_key = excluded.vencedor_key, perdedor_key = excluded.perdedor_key, criado_em = now();

  if dv is null or dp is null then return 'aguardando'; end if;
  outro := case when uid = dv then dp else dv end;
  if not exists (select 1 from public.resultados where mesa = m and user_id = outro and vencedor_key = kv and perdedor_key = kp) then
    return 'aguardando';
  end if;
  delete from public.resultados where mesa = m and user_id in (uid, outro);

  if (select count(*) from public.partidas p where p.criado_em > now() - interval '24 hours'
        and least(lower(btrim(p.vencedor)), lower(btrim(p.perdedor))) = least(kv, kp)
        and greatest(lower(btrim(p.vencedor)), lower(btrim(p.perdedor))) = greatest(kv, kp)) >= 15 then
    return 'nao_conta';
  end if;

  rank := left(m, 1) = '0'
      and not coalesce((select is_anonymous from auth.users where id = dv), true)
      and not coalesce((select is_anonymous from auth.users where id = dp), true);
  if left(m, 1) = '0' then
    select * into mr from public.mesas_rank where mesa = m for update;
    if not found or not (dv in (mr.a, mr.b) and dp in (mr.a, mr.b)) then
      insert into public.partidas (mesa, vencedor, perdedor, ranqueada) values (m, nv, np, false);
      return 'sem_fila';
    end if;
    contest := exists (select 1 from public.contestacoes c where c.mesa = m and c.criado_em >= mr.criada_em);
    delete from public.mesas_rank where mesa = m;          -- revanche volta para a fila
    if contest then
      insert into public.partidas (mesa, vencedor, perdedor, ranqueada) values (m, nv, np, false);
      return 'contestada';
    end if;
  end if;
  insert into public.partidas (mesa, vencedor, perdedor, ranqueada) values (m, nv, np, rank);
  return case when left(m, 1) = '0' and not rank then 'sem_conta' else 'registrada' end;
end $$;

revoke execute on function public.entrar_fila_rank() from public, anon;
revoke execute on function public.entrar_mesa_rank(text, boolean) from public, anon;
revoke execute on function public.contestar_partida(text, text) from public, anon;
revoke execute on function public.reportar_partida(text, text, text) from public, anon;
grant execute on function public.entrar_fila_rank() to authenticated;
grant execute on function public.entrar_mesa_rank(text, boolean) to authenticated;
grant execute on function public.contestar_partida(text, text) to authenticated;
grant execute on function public.reportar_partida(text, text, text) to authenticated;

notify pgrst, 'reload schema';
