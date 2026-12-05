-- Denúncias e filtro de apelidos ofensivos: rode uma vez no Supabase (SQL Editor > New query > Run),
-- depois de seguranca.sql e privacidade.sql. Pode rodar de novo sem problema.
--
-- Para ver as denúncias abertas (Table Editor > denuncias, ou aqui no SQL Editor):
--   select criado_em, nome_key as denunciado, motivo, texto, mesa, chat from public.denuncias where not resolvida order by criado_em desc;
-- Depois de olhar: update public.denuncias set resolvida = true where id = <número>;
-- As denúncias somem sozinhas depois de 90 dias (como diz a política de privacidade).

create table if not exists public.denuncias (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,   -- quem denunciou
  nome_key text not null,                                               -- apelido denunciado (minúsculo)
  dono uuid references auth.users(id) on delete set null,              -- conta dona do apelido, se tiver
  mesa text not null default '',
  motivo text not null,
  texto text not null default '',
  chat jsonb not null default '[]',
  resolvida boolean not null default false,
  criado_em timestamptz not null default now()
);
create index if not exists denuncias_abertas on public.denuncias (resolvida, criado_em desc);
alter table public.denuncias enable row level security;   -- sem policy: só as funções mexem; o Renan lê pelo painel
revoke all on public.denuncias from anon, authenticated;

create or replace function public.denunciar(p_nome text, p_motivo text, p_texto text, p_mesa text, p_chat jsonb) returns text
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); k text := lower(btrim(coalesce(p_nome, ''))); ch jsonb;
begin
  if uid is null then return 'sem_login'; end if;
  if k = '' or char_length(k) > 24 or p_motivo not in ('trapaca', 'ofensa', 'apelido', 'outro') then return 'invalido'; end if;
  delete from public.denuncias where criado_em < now() - interval '90 days';
  if exists (select 1 from public.apelidos a where a.nome_key = k and a.user_id = uid) then return 'invalido'; end if;  -- a si mesmo
  if exists (select 1 from public.denuncias where user_id = uid and nome_key = k and criado_em > now() - interval '24 hours') then return 'ja_denunciou'; end if;
  if (select count(*) from public.denuncias where user_id = uid and criado_em > now() - interval '24 hours') >= 20 then return 'limite'; end if;
  -- só as últimas 10 mensagens, cada uma curta
  select coalesce(jsonb_agg(jsonb_build_object('t', left(coalesce(e->>'t', ''), 120), 'em', left(coalesce(e->>'em', ''), 30))), '[]') into ch
    from (select e from jsonb_array_elements(case when jsonb_typeof(p_chat) = 'array' then p_chat else '[]' end) e limit 10) x;
  insert into public.denuncias (user_id, nome_key, dono, mesa, motivo, texto, chat)
    values (uid, k, (select a.user_id from public.apelidos a where a.nome_key = k), left(lower(coalesce(p_mesa, '')), 8), p_motivo, left(coalesce(p_texto, ''), 300), ch);
  return 'ok';
end $$;

-- mesma lista e mesmas regras de src/jogo/03d-moderacao.js
create or replace function public.apelido_ofensivo(p text) returns boolean
language plpgsql immutable set search_path = '' as $$
declare
  pal text[] := array['porra','caralho','buceta','boceta','puta','puto','viado','arrombado','arrombada','cuzao','cu','merda','foder','foda','fodase','fodasse',
    'fdp','vsf','tnc','pqp','bosta','vagabunda','vagabundo','desgracado','desgracada','retardado','retardada','crioulo','sapatao','traveco','bicha','corno','cacete','piroca',
    'fuck','fucker','fucking','motherfucker','shit','bitch','cunt','dick','pussy','asshole','faggot','fag','retard','whore','slut',
    'mierda','cabron','pendejo','pendeja','joder','marica','maricon','gilipollas','verga','chinga','chingada','culero','hijueputa','malparido'];
  sub text[] := array['caralho','bucet','bocet','arombad','fodase','cuzao','fuck','cunt','motherfuck','gilipolas','hijueputa','maricon','pendej','vagabund','piroca','faggot','asshole','bitch'];
  b text; w text; v text; n text; x text;
begin
  b := translate(lower(coalesce(p, '')), 'áàâãäéèêëíìîïóòôõöúùûüçñ', 'aaaaaeeeeiiiiooooouuuucn');
  if b ~ 'n[i1!]gg+(er|a|uh)' then return true; end if;
  foreach w in array regexp_split_to_array(b, '[ _.\-]+') || array[regexp_replace(b, '[ _.\-]+', '', 'g')] loop
    foreach v in array array[w, regexp_replace(w, '^[0-9]+|[0-9]+$', '', 'g')] loop
      n := regexp_replace(regexp_replace(translate(v, '013457@$', 'oieastas'), '(.)\1+', '\1', 'g'), '[^a-z]', '', 'g');
      if n = '' then continue; end if;
      foreach x in array pal loop
        if n = regexp_replace(x, '(.)\1+', '\1', 'g') then return true; end if;
      end loop;
      foreach x in array sub loop
        if position(regexp_replace(x, '(.)\1+', '\1', 'g') in n) > 0 then return true; end if;
      end loop;
    end loop;
  end loop;
  return false;
end $$;

-- mesma função de seguranca.sql, recusando apelido ofensivo
create or replace function public.reservar_apelido(p_nome text) returns text
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); n text := btrim(coalesce(p_nome, '')); k text := lower(btrim(coalesce(p_nome, ''))); dono uuid;
begin
  if uid is null then return 'sem_login'; end if;
  if char_length(n) not between 1 and 16 or n !~ '^[[:alnum:] _.-]+$' or k in ('você', 'voce', 'visitante', 'jogador 1', 'jogador 2') then return 'invalido'; end if;
  if public.apelido_ofensivo(n) then return 'invalido'; end if;
  select user_id into dono from public.apelidos where nome_key = k;
  if dono = uid then return 'ok'; end if;
  if dono is not null then return 'ocupado'; end if;
  if (select count(*) from public.apelidos where user_id = uid) >= 5 then return 'limite'; end if;
  insert into public.apelidos (nome_key, nome, user_id) values (k, n, uid) on conflict (nome_key) do nothing;
  if not found then return 'ocupado'; end if;
  return 'ok';
end $$;

-- LGPD: meus_dados (privacidade.sql) passa a incluir as denúncias que a pessoa fez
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
    'denuncias_feitas', coalesce((select jsonb_agg(jsonb_build_object('denunciado', d.nome_key, 'motivo', d.motivo, 'texto', d.texto, 'mesa', d.mesa, 'criado_em', d.criado_em)) from public.denuncias d where d.user_id = uid), '[]'),
    'partidas', coalesce((select jsonb_agg(to_jsonb(p) order by p.id desc) from public.partidas p
        where lower(btrim(p.vencedor)) = any(ks) or lower(btrim(p.perdedor)) = any(ks)), '[]'));
end $$;

revoke execute on function public.denunciar(text, text, text, text, jsonb) from public, anon;
grant execute on function public.denunciar(text, text, text, text, jsonb) to authenticated;
revoke execute on function public.reservar_apelido(text) from public, anon;
grant execute on function public.reservar_apelido(text) to authenticated;
revoke all on function public.meus_dados() from public, anon;
grant execute on function public.meus_dados() to authenticated;

notify pgrst, 'reload schema';
