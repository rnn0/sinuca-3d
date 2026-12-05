/* moderação: filtro de palavrões (chat e apelidos), silenciar jogador (chat e voz) e denúncia (supabase/moderacao.sql)
   A lista é curta de propósito: palavrões e ofensas fortes em português, inglês e espanhol. Palavras com outro sentido
   comum (veado, macaco, piranha…) ficam de fora para não censurar conversa normal.
   Normalização: minúsculas, sem acento, 0→o 1→i 3→e 4→a 5→s 7→t @→a $→s, letras repetidas viram uma (poooorra = pora).
   A mesma lista e as mesmas regras estão em apelido_ofensivo() no banco. */
const MOD_PAL=['porra','caralho','buceta','boceta','puta','puto','viado','arrombado','arrombada','cuzao','cu','merda','foder','foda','fodase','fodasse',
  'fdp','vsf','tnc','pqp','bosta','vagabunda','vagabundo','desgracado','desgracada','retardado','retardada','crioulo','sapatao','traveco','bicha','corno','cacete','piroca',
  'fuck','fucker','fucking','motherfucker','shit','bitch','cunt','dick','pussy','asshole','faggot','fag','retard','whore','slut',
  'mierda','cabron','pendejo','pendeja','joder','marica','maricon','gilipollas','verga','chinga','chingada','culero','hijueputa','malparido'];
/* dentro de outra palavra (apelido "xxcaralhoxx"): só as que não aparecem em palavra comum ("viado" está em "enviado") */
const MOD_SUB=['caralho','bucet','bocet','arombad','fodase','cuzao','fuck','cunt','motherfuck','gilipolas','hijueputa','maricon','pendej','vagabund','piroca','faggot','asshole','bitch'];
const MOD_LEET={'0':'o','1':'i','3':'e','4':'a','5':'s','7':'t','@':'a','$':'s'};
const modNorm=w=>String(w).toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[013457@$]/g,c=>MOD_LEET[c]).replace(/(.)\1+/g,'$1');
const MOD_SET=new Set(MOD_PAL.map(modNorm)),MOD_SUBN=MOD_SUB.map(modNorm);
/* palavra inteira na lista, ou uma das MOD_SUB dentro de uma palavra maior */
const modPalavra=w=>{const b=String(w).toLowerCase().normalize('NFD').replace(/\p{M}/gu,'');if(/n[i1!]gg+(er|a|uh)/.test(b))return true;
  for(const v of[w,String(w).replace(/^\d+|\d+$/g,'')]){const n=modNorm(v).replace(/[^a-z]/g,'');if(n&&(MOD_SET.has(n)||MOD_SUBN.some(p=>n.includes(p))))return true}return false};
function filtraTxt(t){return String(t).replace(/[\p{L}\p{N}@$]+/gu,w=>modPalavra(w)?w[0]+'*'.repeat(Math.max(2,w.length-1)):w)}
function apelidoOfensivo(n){const s=String(n||'');if(!s)return false;if(s.split(/[ _.\-]+/).some(modPalavra))return true;return modPalavra(s.replace(/[ _.\-]+/g,''))}
/* silenciar: lista por apelido, vale para o chat e a voz, fica guardada no aparelho */
let mudos=new Set();try{mudos=new Set(JSON.parse(localStorage.getItem('sinuca-mudos')||'[]'))}catch(e){}
const mudo=n=>!!n&&mudos.has(String(n).toLowerCase().trim());
function setMudo(n,on){const k=String(n||'').toLowerCase().trim();if(!k)return;if(on)mudos.add(k);else mudos.delete(k);try{localStorage.setItem('sinuca-mudos',JSON.stringify([...mudos].slice(-200)))}catch(e){}modVoz()}
function modVoz(){if(typeof net==='undefined'||!net||!net.peers)return;for(const p of net.peers()){if(p.sameTab)continue;const m=mudo(clean(p.presence&&p.presence.nick));
    if(m&&!vMuted.has(p.peer)){vMuted.add(p.peer);const o=pcs.get(p.peer);if(o&&o.audio)o.audio.muted=true}}}
setInterval(()=>{try{modVoz()}catch(e){}},2000);
/* denúncia: vai para a tabela denuncias, que o Renan lê no Supabase */
const MOD_MOTIVOS=[['trapaca','Trapaça'],['ofensa','Ofensa no chat ou na voz'],['apelido','Apelido ofensivo'],['outro','Outro']];
async function denunciar(nome,motivo,texto){const d=db();if(!d||!d.rpc)return'Denúncia só no site online.';if(!await ensureAuth())return'Não consegui entrar no servidor agora.';
  const chat=chatLog.filter(m=>!m.sis&&nk(m.nome)===nk(nome)).slice(-10).map(m=>({t:m.raw||m.txt,em:new Date(m.t).toISOString()}));
  try{const{data,error}=await d.rpc('denunciar',{p_nome:String(nome).slice(0,24),p_motivo:motivo,p_texto:String(texto||'').slice(0,300),p_mesa:mesaCode||'',p_chat:chat});
    if(error)return error.code==='PGRST202'?'A denúncia ainda não está ligada no servidor.':'Não consegui enviar a denúncia agora.';
    return data==='ok'?'Denúncia enviada. Obrigado!':data==='ja_denunciou'?'Você já denunciou essa pessoa hoje.':data==='limite'?'Você mandou muitas denúncias hoje. Tente amanhã.':'Não consegui enviar a denúncia agora.'}
  catch(e){return'Não consegui enviar a denúncia agora.'}}
function formDenuncia(nome,box,msg){const ve=box.querySelector('.pf-den');if(ve)ve.remove();const f=document.createElement('div');f.className='pf-den';
  const s=document.createElement('select');s.setAttribute('aria-label','Motivo');for(const[v,t]of MOD_MOTIVOS){const o=document.createElement('option');o.value=v;o.textContent=t;s.appendChild(o)}
  const tx=document.createElement('input');tx.type='text';tx.maxLength=300;tx.placeholder='O que aconteceu? (opcional)';tx.setAttribute('aria-label','O que aconteceu');tx.addEventListener('keydown',e=>e.stopPropagation());
  const ok=document.createElement('button');ok.textContent='Enviar denúncia';ok.onclick=async()=>{ok.disabled=true;msg.textContent=await denunciar(nome,s.value,tx.value);f.remove()};
  const no=document.createElement('button');no.className='g';no.textContent='Cancelar';no.onclick=()=>f.remove();
  f.append(s,tx,ok,no);box.appendChild(f);s.focus()}
$('nick').addEventListener('change',()=>{if(apelidoOfensivo($('nick').value.replace(/[^\p{L}\p{N} _.-]/gu,''))){setToast('Esse apelido não é permitido. Escolha outro.');$('nst').textContent='Esse apelido não é permitido. Escolha outro.'}});
