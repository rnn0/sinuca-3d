/* ---------- saguão (lista de mesas abertas) e reconexão ---------- */
/* Todo mundo com o jogo aberto entra no canal "saguao" só com presença (sem pulso): quem está numa mesa
   anuncia código, assento, apelido e modo. Mesas com código começando em "z" são privadas e não aparecem. */
let sag=null,sagKey='';
async function saguaoStart(){if(!room||sag||window.claude)return;
  try{sag=await room.join('saguao',{lite:true})}catch(e){sag=null;setTimeout(saguaoStart,15000);return}
  sag.onPeers(()=>{mesasUI();uiAmigos()});sag.on('convite',onConvite);sagKey='';sagPub()}
function sagPub(){if(!sag)return;const pub=mode==='online'&&!!net&&!!mesaCode&&mesaCode[0]!=='z';
  const em=mode==='online'&&!!net&&!!mesaCode;// apelido vai sempre (amigos veem quem está online); o código só se a mesa for pública
  const p={n:lgpdOk()&&clean($('nick').value)||null,c:pub?mesaCode:null,s:em?(jog(mySeat)?mySeat:-1):null,d:em&&st.dup?1:null,md:em?st.mode||'8':null,f:em&&st.winner!=null?1:null,j:em?1:null};
  const k=JSON.stringify(p);if(k===sagKey)return;sagKey=k;sag.presence(p).catch(()=>{})}
function mesasLista(){const m=new Map();if(!sag)return[];
  for(const p of sag.peers()){const x=p.presence||{};if(p.sameTab||!/^[a-y0-9][a-z0-9]{3}$/.test(x.c||''))continue;
    const t=m.get(x.c)||{c:x.c,j:[null,null,null,null],v:0,md:MODOS[x.md]?x.md:'8',f:0,d:0};if(x.s>=0&&x.s<=3)t.j[x.s]=clean(x.n)||'Visitante';else t.v++;if(x.f)t.f=1;if(x.d)t.d=1;m.set(x.c,t)}
  return[...m.values()].filter(t=>t.c!==mesaCode&&(t.j.some(Boolean)||t.v))
    .sort((a,b)=>(a.j[0]&&a.j[1])-(b.j[0]&&b.j[1])||(b.c[0]==='0')-(a.c[0]==='0')||(a.c<b.c?-1:1))}
function mesasUI(){const el=$('mesas');if(!el)return;const ls=mesasLista();el.textContent='';
  const h=document.createElement('span');h.className='sl';h.textContent=ls.length?'Mesas abertas ('+ls.length+')':'Mesas abertas: nenhuma agora. Crie uma ou use Achar partida.';el.appendChild(h);
  for(const t of ls.slice(0,10)){const r=document.createElement('div'),cheia=t.d?t.j.every(Boolean):!!(t.j[0]&&t.j[1]),rk=t.c[0]==='0';r.className='mesa';
    const tx=document.createElement('span');tx.textContent=(rk?'Ranqueada · ':'')+MODOS[t.md]+' · '+(t.d?'Duplas · '+(t.j[0]||'vaga')+' e '+(t.j[2]||'vaga')+' x '+(t.j[1]||'vaga')+' e '+(t.j[3]||'vaga'):(t.j[0]||'vaga')+' x '+(t.j[1]||'vaga'))+(t.v?' · '+t.v+' assistindo':'')+(t.f?' · partida acabou':'');
    const b=document.createElement('button');b.className=cheia||rk?'g':'';b.textContent=cheia||rk?'Assistir':'Jogar';
    b.onclick=()=>joinTable(t.c).then(()=>{if(rk){standing=true;autoSeat=false}});/* ranqueada: só assiste, o par vem da fila */r.append(tx,b);el.appendChild(r)}}
/* reconexão: a última mesa fica guardada uns minutos para voltar depois de fechar a aba ou cair a internet */
const ULT='sinuca-ultima',ULTMS=15*60e3;
function ultima(){try{const u=JSON.parse(localStorage.getItem(ULT)||'null');return u&&/^[a-z0-9]{4}$/.test(u.c)&&Date.now()-u.t<ULTMS?u:null}catch(e){return null}}
function guardaUltima(){if(mode!=='online'||!mesaCode)return;try{localStorage.setItem(ULT,JSON.stringify({c:mesaCode,s:jog(mySeat)?mySeat:-1,t:Date.now()}))}catch(e){}}
function esqueceUltima(){try{localStorage.removeItem(ULT)}catch(e){}uiVolta()}
function uiVolta(){const u=mode==='online'?null:ultima(),b=$('m-volta');if(b){b.classList.toggle('hide',!u);if(u)b.textContent='Voltar para a mesa '+u.c.toUpperCase()}}
setInterval(guardaUltima,20000);
/* vaga guardada: quando um jogador sentado cai, ninguém senta no lugar dele por SEGMS (ele volta pelo mesmo assento) */
const SEGMS=90e3;let segura=[0,0,0,0],segNome=['','','',''],caiuEu=0;const vistos=new Map();
const segurada=s=>!!segura[s]&&Date.now()-segura[s]<SEGMS&&!seatPeer(s);
function vigiaVagas(ch){for(const p of ch.left){const v=vistos.get(p.peer);vistos.delete(p.peer);if(p.sameTab||!v||!jog(v.s))continue;
    if(st.winner==null&&!seatPeer(v.s)){segura[v.s]=Date.now();segNome[v.s]=v.n}}
  for(const p of net?net.peers():[]){const x=p.presence||{};if(p.sameTab)continue;vistos.set(p.peer,{s:x.seat,n:clean(x.nick)});if(x.seat>=0&&x.seat<=3)segura[x.seat]=0}}
function msgRede(){// mensagem da faixa de status para quedas de conexão; null = nada a dizer
  if(mode!=='online'||!net)return null;
  if(caiuEu)return'Sua conexão caiu. Tentando voltar para a mesa…';
  if(!jog(mySeat))return null;const o=assentos().find(s=>s!==mySeat&&!seatPeer(s)&&segura[s]);if(o==null)return null;
  const r=Math.ceil((SEGMS-(Date.now()-segura[o]))/1000),n=segNome[o]||(st.dup?'Um jogador':'O adversário');
  return r>0?n+' caiu. Guardando a vaga por '+r+' s…':n+' não voltou. Você pode esperar ou sair da mesa.'}
setInterval(()=>{if(msgRede())ui()},1000);
addEventListener('online',()=>{if(net){send('hello',{});sendState()}});
