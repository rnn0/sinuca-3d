/* ---------- perfil, amigos e chat de texto ---------- */
/* amigos: lista de apelidos guardada no navegador e, se o banco tiver supabase/amigos.sql, também na conta */
const AMK='sinuca-amigos';let amigos=[],amigosDb=false;
try{amigos=JSON.parse(localStorage.getItem(AMK)||'[]').filter(x=>typeof x==='string'&&clean(x).trim()).slice(0,200)}catch(e){}
const salvaAmigos=()=>{try{localStorage.setItem(AMK,JSON.stringify(amigos))}catch(e){}};
const meuNick=()=>clean($('nick').value).trim();
const ehAmigo=n=>amigos.some(a=>nk(a)===nk(n));
async function carregaAmigos(){const d=db();if(!d||!lgpdOk()||!await ensureAuth())return;// conta anônima só depois do aviso do online
  try{const{data,error}=await d.from('amigos').select('amigo').limit(200);if(error)return;amigosDb=true;
    const falta=amigos.filter(a=>!data.some(r=>nk(r.amigo)===nk(a)));for(const r of data)if(!ehAmigo(r.amigo))amigos.push(r.amigo);
    if(falta.length)await d.from('amigos').insert(falta.map(amigo=>({amigo})));salvaAmigos();uiAmigos()}catch(e){console.warn('amigos',e)}}
async function addAmigo(n){n=clean(n).trim();if(!n)return'Digite o apelido do amigo.';if(nk(n)===nk(meuNick()))return'Esse apelido é o seu.';
  if(ehAmigo(n))return n+' já está na sua lista.';if(amigos.length>=200)return'A lista chegou a 200 amigos.';
  amigos.push(n);salvaAmigos();uiAmigos();const d=db();if(d&&amigosDb)try{await d.from('amigos').insert({amigo:n})}catch(e){}return n+' entrou na sua lista.'}
async function tiraAmigo(n){amigos=amigos.filter(a=>nk(a)!==nk(n));salvaAmigos();uiAmigos();const d=db();if(d&&amigosDb)try{await d.from('amigos').delete().eq('amigo_key',nk(n))}catch(e){}}
/* onde o amigo está: pela presença no saguão (todo mundo com o jogo aberto) */
function ondeEsta(n){if(!sag)return null;const k=nk(n);let r=null;
  for(const p of sag.peers()){const x=p.presence||{};if(p.sameTab||nk(x.n)!==k)continue;const o={c:x.c||null,j:!!x.j,md:MODOS[x.md]?x.md:'8',s:x.s};if(!r||o.j&&!r.j)r=o}return r}
function uiAmigos(){const el=$('pf-ams');if(!el)return;el.textContent='';
  if(!amigos.length){el.textContent='Nenhum amigo ainda. Adicione pelo apelido ou pelo perfil de alguém da mesa.';return}
  const ls=amigos.map(n=>({n,o:ondeEsta(n)})).sort((a,b)=>!!b.o-!!a.o||(a.n.toLowerCase()<b.n.toLowerCase()?-1:1));
  for(const{n,o}of ls){const r=document.createElement('div');r.className='amg'+(o?' on':'');
    const t=document.createElement('span');const b=document.createElement('b');b.textContent=n;t.append(b,' · '+(!o?'offline':!o.j?'online, no menu':o.c?(o.s===0||o.s===1?'jogando':'assistindo')+' na mesa '+o.c.toUpperCase()+' ('+MODOS[o.md]+')':'numa mesa privada'));r.appendChild(t);
    const bt=(tx,f,g)=>{const x=document.createElement('button');x.className=g?'g':'';x.textContent=tx;x.onclick=f;r.appendChild(x)};
    if(o&&o.c&&o.c!==mesaCode)bt('Entrar na mesa',()=>joinTable(o.c));
    if(o&&mode==='online'&&mesaCode&&!(o.c&&o.c===mesaCode))bt('Chamar',()=>convidar(n),1);
    bt('Perfil',()=>abrirPerfil(n),1);bt('Tirar',()=>tiraAmigo(n),1);el.appendChild(r)}}
setInterval(()=>{if($('pages').classList.contains('on'))uiAmigos()},5000);
/* convite: só aparece para quem também tem o remetente na lista de amigos (evita spam) */
let convUlt=0,convCod='',convT=0;
function convidar(n){if(!sag||!mesaCode)return;if(Date.now()-convUlt<3000){$('pf-ms').textContent='Espere um pouco para chamar de novo.';return}convUlt=Date.now();
  sag.emit('convite',{para:nk(n),de:meuNick()||'Alguém',c:mesaCode,md:st.mode||'8'}).catch(()=>{});
  $('pf-ms').textContent='Chamado enviado para '+n+'. A pessoa só recebe se também tiver você como amigo.'}
function onConvite(m){const d=m.data||{};if(m.sameTab||!meuNick()||d.para!==nk(meuNick())||!/^[a-z0-9]{4}$/.test(d.c||'')||d.c===mesaCode)return;
  const de=clean(d.de).trim();if(!de||!ehAmigo(de))return;convCod=d.c;clearTimeout(convT);
  $('cvt').textContent=de+' chamou você para a mesa '+d.c.toUpperCase()+' ('+(MODOS[d.md]||MODOS['8'])+')';$('conv').hidden=false;convT=setTimeout(()=>$('conv').hidden=true,30000)}
$('cvs').onclick=()=>{$('conv').hidden=true;if(convCod)joinTable(convCod)};$('cvn').onclick=()=>{$('conv').hidden=true};
/* perfil: Elo e liga (tabela elo), vitórias no bar (placar) e últimas partidas (consulta própria) */
let pfNome='';
async function abrirPerfil(n){n=clean(n||meuNick()).trim();pfNome=n;goTo('perfil');const meu=!n||nk(n)===nk(meuNick());
  $('pf-nome').textContent=n?(meu?'Seu perfil · ':'Perfil de ')+n:'Seu perfil';const st_=$('pf-stats'),ac=$('pf-act'),h=$('pf-hist');st_.textContent='';ac.textContent='';h.textContent='';
  if(!n){st_.textContent='Escolha um apelido no painel "Jogar online" para ter perfil, Elo e amigos.';}
  else{const r=eloOf(n),l=liga(r.elo),pos=eloRows.findIndex(x=>x.nome_key===nk(n));let v=0,dr=0;for(const x of scoreRows){if(nk(x.vencedor)===nk(n))v++;else if(nk(x.perdedor)===nk(n))dr++}
    const it=(a,b)=>{const d=document.createElement('div');const s=document.createElement('span');s.className='sl';s.textContent=a;const bb=document.createElement('b');bb.textContent=b;d.append(s,bb);st_.appendChild(d)};
    it('Liga',l.n);it('Elo',r.elo+(r.pico>r.elo?' (pico '+r.pico+')':''));it('Ranking',r.partidas?pos+1+'º':'sem partida ranqueada');it('Ranqueadas',r.vitorias+'V '+r.derrotas+'D');
    it('Todas as partidas',v+'V '+dr+'D'+(v+dr?' · '+Math.round(100*v/(v+dr))+'%':''));
    const o=ondeEsta(n);if(!meu)it('Agora',!o?'offline':!o.j?'online, no menu':o.c?'na mesa '+o.c.toUpperCase():'numa mesa privada');
    const bt=(tx,f,g)=>{const x=document.createElement('button');x.className=g?'g':'';x.textContent=tx;x.onclick=f;ac.appendChild(x)};
    if(!meu){if(ehAmigo(n))bt('Tirar dos amigos',async()=>{await tiraAmigo(n);abrirPerfil(n)},1);else bt('Adicionar amigo',async()=>{$('pf-ms').textContent=await addAmigo(n);abrirPerfil(n)});
      if(o&&o.c&&o.c!==mesaCode)bt('Entrar na mesa',()=>joinTable(o.c));
      bt(mudo(n)?'Tirar do silêncio':'Silenciar',()=>{const m=!mudo(n);setMudo(n,m);$('pf-ms').textContent=m?'Você não vai mais ver o chat nem ouvir a voz de '+n+'.':'Você volta a ver e ouvir '+n+'.';abrirPerfil(n)},1);
      bt('Denunciar',()=>formDenuncia(n,ac,$('pf-ms')),1);bt('Voltar ao meu perfil',()=>abrirPerfil(''),1)}
    h.textContent='Carregando…';histPerfil(n)}
  uiAmigos();carregaAmigos()}
async function histPerfil(n){const h=$('pf-hist'),d=db();if(!d){h.textContent='Histórico só no site online.';return}
  const q=JSON.stringify(n.replace(/[%_]/g,'')),f=`vencedor.ilike.${q},perdedor.ilike.${q}`;
  try{let{data,error}=await d.from('partidas').select('vencedor,perdedor,criado_em,ranqueada,pts_vencedor,pts_perdedor').or(f).order('id',{ascending:false}).limit(10);
    if(error)({data,error}=await d.from('partidas').select('vencedor,perdedor,criado_em').or(f).order('id',{ascending:false}).limit(10));if(error)throw error;if(pfNome!==n)return;h.textContent='';
    if(!data||!data.length){h.textContent='Nenhuma partida terminada ainda.';return}
    for(const r of data){const w=nk(r.vencedor)===nk(n),li=document.createElement('li'),b=document.createElement('b');b.className=w?'vit':'der';b.textContent=w?'Venceu':'Perdeu';
      const pts=w?r.pts_vencedor:r.pts_perdedor,dt=new Date(r.criado_em);
      li.append(b,' contra '+(w?r.perdedor:r.vencedor)+(r.ranqueada?' · ranqueada'+(pts!=null?' ('+(pts>0?'+':'')+pts+' Elo)':''):'')+' · '+(isNaN(dt)?'':dt.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})+' '+dt.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})));h.appendChild(li)}}
  catch(e){console.warn('perfil',e);h.textContent='Não consegui carregar o histórico agora.'}}
$('m-pf').onclick=()=>abrirPerfil('');$('pf-ad').onclick=async()=>{$('pf-ms').textContent=await addAmigo($('pf-in').value);$('pf-in').value=''};
$('pf-in').addEventListener('keydown',e=>{if(e.key==='Enter')$('pf-ad').click()});
for(const s of[0,1,2,3]){const el=$('sn'+s);el.title='Ver perfil';el.style.cursor='pointer';el.onclick=()=>{const n=mySeat===s?meuNick():seatPeer(s)?nomeAssento(s):'';if(n)abrirPerfil(n)}}
{const d=db();if(d&&d.auth)d.auth.onAuthStateChange(()=>setTimeout(()=>{amigosDb=false;carregaAmigos()},500))}
/* chat de texto da mesa: Enter abre, Enter envia, Esc fecha; some depois de 15 s */
const chatLog=[];let chatUlt=0;
const limpaTxt=t=>typeof t==='string'?t.replace(/[\u0000-\u001f\u007f​-‏‪-‮]/g,'').trim().slice(0,120):'';
function chatAdd(nome,txt,sis){const raw=txt;if(!sis)txt=filtraTxt(txt);chatLog.push({nome,txt,raw,sis,t:Date.now()});/* raw: o texto original, só para a denúncia */if(chatLog.length>50)chatLog.shift();uiChat()}
function uiChat(){const box=$('chat'),on=mode==='online'&&!!net;box.classList.toggle('hide',!on);$('cht').classList.toggle('hide',!on);if(!on){$('chi').hidden=true;return}
  const open=!$('chi').hidden,l=$('chl'),now=Date.now();l.textContent='';box.classList.toggle('aberto',open);
  for(const m of chatLog.slice(open?-14:-6)){if(!open&&now-m.t>15000)continue;const d=document.createElement('div');if(m.sis)d.className='sis';else{const b=document.createElement('b');b.textContent=m.nome+': ';d.appendChild(b)}d.append(m.txt);l.appendChild(d)}}
setInterval(uiChat,1500);
function chatAbre(on){if(on&&!(mode==='online'&&net))return;const i=$('chi');i.hidden=!on;uiChat();if(on)setTimeout(()=>i.focus(),0);else{i.value='';i.blur()}}
function chatEnvia(){const i=$('chi'),t=limpaTxt(i.value);if(!t||!net){chatAbre(false);return}if(Date.now()-chatUlt<800)return;chatUlt=Date.now();
  send('chat',{t});chatAdd((meuNick()||'Você')+' (você)',t);i.value='';chatAbre(false)}
function onChat(m){if(m.sameTab)return;const t=limpaTxt(m.data&&m.data.t);if(!t)return;const p=net&&net.peers().find(x=>x.peer===m.peer);
  const q=onChat.q=onChat.q||{},k=m.peer,now=Date.now();q[k]=(q[k]||[]).filter(x=>now-x<10000);if(q[k].length>=6)return;q[k].push(now);// no máximo 6 mensagens a cada 10 s por pessoa
  const nome=clean(p&&p.presence&&p.presence.nick)||'Visitante';if(mudo(nome))return;chatAdd(nome,t)}
function chatPeers(ch){if(!net)return;const nm=p=>clean(p.presence&&p.presence.nick)||'Visitante';
  for(const p of ch.joined)if(!p.sameTab&&chatLog.length+ch.joined.length<200&&ch.joined.length<4)setTimeout(()=>{const q=net&&net.peers().find(x=>x.peer===p.peer);if(q)chatAdd('',nm(q)+' entrou na mesa.',1)},1200)}
$('chi').addEventListener('keydown',e=>{if(e.key==='Enter'){chatEnvia();e.preventDefault()}else if(e.key==='Escape'){chatAbre(false);e.preventDefault()}e.stopPropagation()});
$('cht').onclick=()=>chatAbre($('chi').hidden);
