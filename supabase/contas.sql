-- Contas de verdade para o ranqueado: rode uma vez no Supabase (SQL Editor > New query > Run), depois de seguranca.sql.
-- Antes, em Authentication:
--   * Sign In / Providers > Email: ligado. "Confirm email": DESLIGADO por enquanto (o e-mail padrão do Supabase
--     só entrega para membros da equipe; para confirmar e-mail de verdade é preciso configurar um SMTP próprio).
--   * URL Configuration > Site URL: https://sinuca-3d-gilt.vercel.app
--
-- Como fica:
-- 1. Todo mundo continua entrando com conta anônima para jogar normal.
-- 2. Ranqueado só conta (e só mexe no Elo) se os DOIS jogadores tiverem conta com e-mail e senha.
-- 3. Ao criar conta ou entrar, os apelidos da conta anônima daquele navegador passam para a conta nova.

-- ---------- passagem dos apelidos da conta anônima para a conta de verdade ----------
create table if not exists public.transferencias (
  token uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  criado_em timestamptz not null default now()
);
alter table public.transferencias enable row level security;  -- sem policy: só as funções mexem
revoke all on public.transferencias from anon, authenticated;

-- chamada ainda na conta anônima: devolve um código secreto que só este navegador conhece
create or replace function public.preparar_transferencia() returns uuid
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); t uuid;
begin
  if uid is null or not coalesce((select is_anonymous from auth.users where id = uid), false) then return null; end if;
  delete from public.transferencias where user_id = uid or criado_em < now() - interval '7 days';
  insert into public.transferencias (user_id) values (uid) returning token into t;
  return t;
end $$;

-- chamada já na conta de verdade: move os apelidos da conta anônima. Devolve quantos passaram.
create or replace function public.concluir_transferencia(p_token uuid) returns int
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); src uuid; n int;
begin
  if uid is null or coalesce((select is_anonymous from auth.users where id = uid), true) then return 0; end if;
  delete from public.transferencias where token = p_token and criado_em > now() - interval '7 days' returning user_id into src;
  if src is null or src = uid or not coalesce((select is_anonymous from auth.users where id = src), false) then return 0; end if;
  update public.apelidos set user_id = uid where user_id = src;
  get diagnostics n = row_count;
  delete from public.resultados where user_id = src;
  return n;
end $$;

-- ---------- conta atual: o ranqueado exige conta de verdade dos dois ----------
create or replace function public.reportar_partida(p_mesa text, p_vencedor text, p_perdedor text) returns text
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  m text := lower(btrim(coalesce(p_mesa, '')));
  kv text := lower(btrim(coalesce(p_vencedor, ''))); kp text := lower(btrim(coalesce(p_perdedor, '')));
  dv uuid; dp uuid; outro uuid; nv text; np text; rank boolean;
begin
  if uid is null then return 'sem_login'; end if;
  if m !~ '^[a-z0-9]{4}$' or kv = kp then return 'nao_conta'; end if;
  select user_id, nome into dv, nv from public.apelidos where nome_key = kv;
  select user_id, nome into dp, np from public.apelidos where nome_key = kp;
  -- quem chama precisa ser dono de um dos dois apelidos
  if uid is distinct from dv and uid is distinct from dp then return 'nao_conta'; end if;
  if dv = dp then return 'nao_conta'; end if;

  delete from public.resultados where criado_em < now() - interval '15 minutes';
  insert into public.resultados (mesa, user_id, vencedor_key, perdedor_key) values (m, uid, kv, kp)
    on conflict (mesa, user_id) do update set vencedor_key = excluded.vencedor_key, perdedor_key = excluded.perdedor_key, criado_em = now();

  -- o apelido do adversário ainda pode estar sendo reservado: o resultado fica guardado esperando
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
  insert into public.partidas (mesa, vencedor, perdedor, ranqueada) values (m, nv, np, rank);
  return case when left(m, 1) = '0' and not rank then 'sem_conta' else 'registrada' end;
end $$;

revoke execute on function public.preparar_transferencia() from public, anon;
revoke execute on function public.concluir_transferencia(uuid) from public, anon;
revoke execute on function public.reportar_partida(text, text, text) from public, anon;
grant execute on function public.preparar_transferencia() to authenticated;
grant execute on function public.concluir_transferencia(uuid) to authenticated;
grant execute on function public.reportar_partida(text, text, text) to authenticated;

-- aviso do Supabase: função interna que não deve ser chamada pelo site
do $$ begin
  if to_regprocedure('public.rls_auto_enable()') is not null then
    execute 'revoke execute on function public.rls_auto_enable() from public, anon, authenticated';
  end if;
end $$;

notify pgrst, 'reload schema';
