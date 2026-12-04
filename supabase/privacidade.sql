-- LGPD: direitos do titular (art. 18) direto no jogo. Rodar no SQL Editor depois dos outros arquivos (pode rodar de novo).
-- meus_dados(): devolve tudo o que o banco tem ligado à conta de quem chamou (acesso e portabilidade).
-- apagar_minha_conta(): apaga a conta e os dados dela; nas partidas, o apelido vira "(apagado)" (o adversário mantém o histórico dele).

create or replace function public.meus_dados() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); ks text[];
begin
  if uid is null then return null; end if;
  select coalesce(array_agg(nome_key), '{}') into ks from public.apelidos where user_id = uid;
  return jsonb_build_object(
    'gerado_em', now(),
    'conta', (select jsonb_build_object('id', u.id, 'email', u.email, 'criada_em', u.created_at, 'ultimo_login', u.last_sign_in_at, 'anonima', u.is_anonymous) from auth.users u where u.id = uid),
    'apelidos', coalesce((select jsonb_agg(jsonb_build_object('nome', nome, 'criado_em', criado_em)) from public.apelidos where user_id = uid), '[]'),
    'amigos', coalesce((select jsonb_agg(jsonb_build_object('amigo', amigo, 'criado_em', criado_em)) from public.amigos where dono = uid), '[]'),
    'elo', coalesce((select jsonb_agg(to_jsonb(e)) from public.elo e where e.nome_key = any(ks)), '[]'),
    'resultados_pendentes', coalesce((select jsonb_agg(to_jsonb(r) - 'user_id') from public.resultados r where r.user_id = uid), '[]'),
    'partidas', coalesce((select jsonb_agg(to_jsonb(p) order by p.id desc) from public.partidas p
        where lower(btrim(p.vencedor)) = any(ks) or lower(btrim(p.perdedor)) = any(ks)), '[]'));
end $$;

create or replace function public.apagar_minha_conta() returns text
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); ks text[];
begin
  if uid is null then return 'sem_login'; end if;
  select coalesce(array_agg(nome_key), '{}') into ks from public.apelidos where user_id = uid;
  if cardinality(ks) > 0 then
    -- partida entre dois apelidos da mesma conta: some inteira
    delete from public.partidas where lower(btrim(vencedor)) = any(ks) and lower(btrim(perdedor)) = any(ks);
    -- o outro lado já foi apagado antes: não sobra ninguém para quem a partida importe
    delete from public.partidas where (lower(btrim(vencedor)) = any(ks) and perdedor = '(apagado)') or (lower(btrim(perdedor)) = any(ks) and vencedor = '(apagado)');
    update public.partidas set vencedor = '(apagado)' where lower(btrim(vencedor)) = any(ks);
    update public.partidas set perdedor = '(apagado)' where lower(btrim(perdedor)) = any(ks);
    delete from public.elo where nome_key = any(ks);
    delete from public.amigos where amigo_key = any(ks);  -- some da lista de amigos dos outros também
  end if;
  delete from auth.users where id = uid;  -- apelidos, amigos, resultados e transferências caem junto (on delete cascade)
  return 'ok';
end $$;

revoke all on function public.meus_dados() from public, anon;
revoke all on function public.apagar_minha_conta() from public, anon;
grant execute on function public.meus_dados() to authenticated;
grant execute on function public.apagar_minha_conta() to authenticated;
notify pgrst, 'reload schema';
