/* ---------- rede ---------- */
const seatPeer=s=>net?net.peers().find(p=>p.kind==='viewer'&&p.presence&&p.presence.seat===s&&!p.sameTab):null;
function seatName(s){if(st.dup&&(s===0||s===1))return nomeAssento(s)+' e '+nomeAssento(s+2);return nomeAssento(s)}
function nomeAssento(s){
  if(mode==='local')return treino?(s?'Treino':'Você'):s===1&&botLvl?'Bot '+BOTN[botLvl]:'Jogador '+(s+1);
  if(s===mySeat)return clean($('nick').value)||'Você';
  const p=seatPeer(s);return p?(clean(p.presence.nick)||'Jogador '+(s+1)):'Jogador '+(s+1);
}
const clean=v=>{const s=typeof v==='string'?v.replace(/[^\p{L}\p{N} _.-]/gu,'').slice(0,16):'';try{if(apelidoOfensivo(s))return''}catch(e){}return s};/* apelido ofensivo vira "Visitante" (03d-moderacao) */
const bothHere=()=>mode==='local'||jog(mySeat)&&assentos().every(s=>s===mySeat||!!seatPeer(s));
function send(topic,data){if(net)net.emit(topic,data).catch(()=>{})}
function sendState(){if(mode==='online'&&jog(mySeat))send('state',{seq:st.seq,B:pack(st.B),turn:st.turn,groups:st.groups,bih:st.bih,brk:st.brk,kit:!!st.kit,winner:st.winner,msg:String(st.msg).slice(0,200),foul:st.foul,md:st.mode,pts:st.pts,sbf:!!st.sbf,fl:st.fl,dp:st.dup?1:0,od:st.ord||[0,0],vg:[0,1,2,3].map(s=>segurada(s)?SEGMS-(Date.now()-segura[s]):0)})}
function readState(d){
  if(!d||typeof d!=='object')return null;const B=unpack(d.B);if(!B||B[0].n!==0)return null;
  const g=x=>x==='lisas'||x==='listradas'?x:null;
  return{seq:+d.seq|0,B,turn:d.turn===1?1:0,groups:[g(d.groups?.[0]),g(d.groups?.[1])],bih:!!d.bih,brk:!!d.brk,kit:!!d.kit,winner:d.winner===0||d.winner===1?d.winner:null,msg:typeof d.msg==='string'?d.msg.slice(0,200):'',foul:!!d.foul,mode:MODOS[d.md]?d.md:'8',pts:[+d.pts?.[0]|0,+d.pts?.[1]|0],sbf:!!d.sbf,fl:[Math.min(3,+d.fl?.[0]|0),Math.min(3,+d.fl?.[1]|0)],dup:!!d.dp,ord:[(+d.od?.[0]|0)&1,(+d.od?.[1]|0)&1]};
}
let repSeq='';
function onState(m){if(m.sameTab)return;const vg=m.data&&m.data.vg;if(Array.isArray(vg))for(const k of[0,1,2,3]){const r=Math.min(SEGMS,+vg[k]||0);if(r>0&&!segura[k]&&!seatPeer(k))segura[k]=Date.now()-(SEGMS-r)}
  const s=readState(m.data);if(!s||s.seq<=st.seq)return;
  if(anim&&!anim.local){pending=s;return}/* aplicado no fim da animação (finish), depois de conferir a jogada */
  if(anim){reportaFim(s);return}aplicaEstado(s)}
function reportaFim(s){if(s.winner!=null&&st.winner==null&&st.seq>0&&repSeq!==mesaCode+s.seq){repSeq=mesaCode+s.seq;saveMatch(seatName(s.winner),seatName(1-s.winner),false);setTimeout(loadScores,3000);if(RANK())setTimeout(()=>showEloResult(6),2500)}}
function aplicaEstado(s){confereEstado(s);reportaFim(s);st=s;dupla=s.dup;if(!st.dup&&mySeat>=2&&net){mySeat=-1;net.presence({seat:-1}).catch(()=>{})}drag=null;call=-1;manualCall=false;ui()}
function onShot(m){if(m.sameTab||anim)return;const d=m.data||{};d.shk=0;d.hit=-1;if(RANK()){d.k=0;d.sa=0;d.ck=0;d.g=0}const B=unpack(d.start);if(!B||(+d.seq|0)<st.seq)return;
  confereInicio(d,B);
  startShot(B,+d.a||0,Math.min(PMAX,Math.max(0,+d.p||0)),+d.sx||0,+d.sy||0,false,d.c>=0&&d.c<6?d.c|0:-1,d.mc?1:0,!d.mc&&+d.p>1&&(+d.crit===3||+d.crit===2.1)?+d.crit:0,d.k>=1&&d.k<=12&&!TOFF.includes(d.k|0)?d.k|0:0,(d.k===1&&d.g>=1&&d.g<=GMAX?Math.max(1,gunMult(d.g|0)):1)*(d.ck?1.12:1),{hit:d.hit===0||d.hit===1?d.hit:-1,shk:+d.shk>0&&+d.shk<3?+d.shk:0,sd:+d.sd||0,cv:d.k===2||d.k===5||d.sa?Math.max(-1,Math.min(1,+d.cv||0)):0,air:d.k===3?Math.max(0,Math.min(1,+d.air||0)):0,...(d.k===5||d.k===6?magicEx(d.k,d.mo|0,d.cd|0,d.sl|0):{}),...newEx(d.k,d),el:!(d.k|0)||d.k===4?Math.max(0,Math.min(EMAX,+d.el||0)):0});if(d.mc)setToast(`${seatName(st.turn)} falhou o taco!`);ui()}
function settleSeat(){
  if(!net||!seatReady||rkAssiste===null)return;/* mesa ranqueada: espera o banco dizer se você joga ou assiste */const ps=net.peers();const me=ps.find(p=>p.sameTab);if(me)myPeer=me.peer;
  const taken=new Map();for(const p of ps){if(p.sameTab||p.kind!=='viewer')continue;const s=p.presence&&p.presence.seat;if(s>=0&&s<=3&&(s<2||st.dup)){if(!taken.has(s)||p.peer<taken.get(s))taken.set(s,p.peer)}}
  let want=mySeat,perdeu=false;if(want>=2&&!st.dup)want=null;if(jog(want)){const o=taken.get(want);if(o&&myPeer&&o<myPeer){want=null;perdeu=true}}// perdeu = outro sentou no mesmo lugar ao mesmo tempo: procura outra vaga
  if(!jog(want)){const u=ultima(),pref=u&&u.c===mesaCode&&u.s>=0&&u.s<=3?u.s:-1;want=standing||!autoSeat&&!perdeu?-1:jog(pref)&&!taken.has(pref)?pref:(assentos().find(s=>!taken.has(s)&&!segurada(s))??-1)}
  autoSeat=false;
  if(rkAssiste&&jog(want))want=-1;
  if(want!==mySeat){mySeat=want;net.presence({seat:mySeat}).catch(()=>{})}guardaUltima();ui();
}
async function joinTable(code,viaFila){if(!lgpdOk()){lgpdPede(()=>joinTable(code,viaFila));return}openMenu(false);pagesOff();
  if(!room)return;if(fila)filaStop();if(code[0]==='0'){setCue(0);bebado=0;cocaN=0;chalkN=0;gxOk=false;setTimeout(()=>banner('PARTIDA RANQUEADA','só taco normal · sem bebidas · sem crítico aleatório'),1200)}code=code.toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,4);if(code.length!==4){$('nst').textContent='O código tem 4 letras ou números.';return}
  await leaveTable(true);$('nst').textContent='Entrando na mesa…';
  try{net=await room.join('mesa-'+code)}catch(e){net=null;$('nst').textContent='Não consegui entrar na mesa agora. Tente de novo.';return}
  mesaCode=code;segura=[0,0,0,0];caiuEu=0;verif=null;contestou=false;loadScores();rkAssiste=code[0]==='0'?null:false;if(rkAssiste===null)rkEntra(code,!!viaFila);if(clean($('nick').value).trim())reservarNick();// dono do apelido antes do fim da partida (senão o resultado do adversário não confere)
  dupla=false;mode='online';mySeat=null;seatReady=false;standing=false;autoSeat=true;st=fresh(0,0,'8');anim=null;pending=null;
  net.on('state',onState);net.on('shot',onShot);net.on('rew',m=>{if(!m.sameTab&&anim&&!anim.local)doRewind(true)});net.on('rtc',onRtc);net.on('chat',onChat);chatLog.length=0;net.on('hello',m=>{if(!m.sameTab)sendState()});
  net.onPeers(ch=>{if(ch.joined.some(p=>!p.sameTab))sendState();chatPeers(ch);vigiaVagas(ch);settleSeat();if(ch.joined.length||ch.left.length){ui();vEnsure()}});
  if(net.onStatus){const n=net;n.onStatus(x=>{if(net!==n)return;if(x==='down'){caiuEu=Date.now();ui()}else{caiuEu=0;send('hello',{});sendState();setToast('Conexão de volta!');ui()}})}
  net.presence({nick:clean($('nick').value),seat:null,cor:myCor,mic:micOn,look:myLook,tk:cueKind}).catch(()=>{});
  send('hello',{});setTimeout(()=>{seatReady=true;settleSeat()},1500);
  $('code').textContent=code.toUpperCase();try{history.replaceState(null,'','#mesa-'+code)}catch(e){}
  ui();
}
/* matchmaking: fila pública; pares por ordem de chegada, código da mesa derivado dos dois ids */
let fila=null,filaPair='',filaT=0;
let filaRk=false;const RANK=()=>mode==='online'&&mesaCode[0]==='0';
function filaStop(msg){const f=fila;fila=null;filaPair='';if(f)f.leave().catch(()=>{});$('mm').textContent='Achar partida';$('rk').textContent='Fila ranqueada';$('mm').disabled=$('rk').disabled=!room;if(msg)$('nst').textContent=msg}
async function toggleFila(rk){if(fila){filaStop('Busca cancelada.');return}if(!room)return;if(!lgpdOk()){lgpdPede(()=>toggleFila(rk));return}if(rk&&!clean($('nick').value).trim()){$('nst').textContent='Digite um apelido para jogar ranqueado: é nele que fica o seu Elo.';$('nick').focus();return}
  if(rk&&db()&&db().auth&&!temConta(await contaUser())){$('nst').textContent='Para jogar ranqueado, crie uma conta ou entre na sua (botão acima).';$('cfm').hidden=false;$('cem').focus();return}
  if(rk){$('nst').textContent='Conferindo seu apelido…';const rs=await reservarNick();if(fila)return;
    if(rs==='ocupado'){$('nst').textContent='Esse apelido já é de outra pessoa no ranqueado. Escolha outro.';$('nick').focus();return}
    if(rs==='limite'){$('nst').textContent='Este navegador já registrou 5 apelidos. Use um deles.';return}
    if(rs==='invalido'){$('nst').textContent='Apelido inválido: use letras, números, espaço, ponto, traço ou _.';return}
    try{await db().rpc('entrar_fila_rank')}catch(e){}}filaRk=!!rk;/* o banco anota que você entrou na fila: só assim a mesa ranqueada te deixa jogar */
  $(rk?'rk':'mm').textContent='Cancelar busca';$(rk?'mm':'rk').disabled=true;$('nst').textContent=rk?'Procurando adversário ranqueado…':'Procurando adversário…';
  try{fila=await room.join(rk?'fila-rank':'fila')}catch(e){filaStop('Não consegui entrar na fila agora.');return}
  fila.presence({t:Date.now(),nick:clean($('nick').value),e:eloOf(clean($('nick').value)).elo}).catch(()=>{});fila.onPeers(filaCheck);
  fila.on('par',m=>{const d=m.data||{},me=fila&&fila.peers().find(p=>p.sameTab);if(m.sameTab||!me||(d.a!==me.peer&&d.b!==me.peer)||!/^[a-z0-9]{4}$/.test(d.c||''))return;filaStop('Adversário encontrado!');joinTable(d.c,true)})}
/* pares: por ordem de chegada; no ranqueado cada um pega o Elo mais perto dentro de uma janela que abre com a espera.
   Todos calculam a mesma lista a partir da presença da fila, então os dois lados chegam no mesmo par. */
const ELOJ=(t,now)=>FJ0+Math.max(0,now-t)/1000*FJS,FJ0=100,FJS=10;
function filaPares(ps,rk,now){const usado=new Set(),par=new Map(),e=p=>+p.presence.e||1000;
  for(const a of ps){if(usado.has(a.peer))continue;let best=null,bd=Infinity;
    for(const b of ps){if(b===a||usado.has(b.peer))continue;if(!rk){best=b;break}
      const d=Math.abs(e(a)-e(b));if(d<=Math.max(ELOJ(a.presence.t,now),ELOJ(b.presence.t,now))&&d<bd){bd=d;best=b}}
    if(best){usado.add(a.peer);usado.add(best.peer);par.set(a.peer,best);par.set(best.peer,a)}}
  return par}
function filaCheck(){if(!fila)return;const ps=fila.peers().filter(p=>p.presence&&p.presence.t).sort((a,b)=>a.presence.t-b.presence.t||(a.peer<b.peer?-1:1)),i=ps.findIndex(p=>p.sameTab);
  if(i<0)return;const now=Date.now(),o=filaPares(ps,filaRk,now).get(ps[i].peer);
  $('nst').textContent=filaRk?'Procurando adversário perto de '+(+ps[i].presence.e||1000)+' Elo (±'+Math.round(ELOJ(ps[i].presence.t,now))+')… '+ps.length+' na fila':'Procurando adversário… ('+ps.length+' na fila)';
  clearTimeout(filaCheck.t);filaCheck.t=setTimeout(filaCheck,3000);// a janela de Elo abre com o tempo mesmo sem ninguém entrar
  if(!o){filaPair='';return}
  const key=[ps[i].peer,o.peer].sort().join();if(key!==filaPair){filaPair=key;filaT=Date.now();setTimeout(filaCheck,1700);return}
  if(Date.now()-filaT<1500)return;// par precisa ficar estável para os dois chegarem no mesmo código
  let h=7;for(const ch of key)h=(h*31+ch.charCodeAt(0))>>>0;const A='abcdefghjkmnpqrstuvwxyz23456789';let c=filaRk?'0':'';while(c.length<4){c+=A[h%A.length];h=Math.floor(h/A.length)}
  const f=fila;Promise.resolve(f.emit('par',{a:ps[i].peer,b:o.peer,c})).catch(()=>{}).then(()=>{if(fila!==f)return;filaStop('Adversário encontrado: '+(clean(o.presence.nick)||'Visitante')+'!');joinTable(c,true)})}
async function leaveTable(quiet){
  vCloseAll();if(net){try{await net.leave()}catch(e){}}net=null;mySeat=null;mesaCode='';
  if(!quiet){esqueceUltima();mode='local';st=fresh();anim=null;pending=null;try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}ui()}
}
setInterval(()=>{if(mode==='online'&&!anim&&atirador()===mySeat)sendState()},4000);
