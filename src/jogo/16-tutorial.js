/* ---------- tutorial de 1 minuto (no modo treino) ---------- */
const TUT=[
  ['1/5 · Mirar','Arraste com o botão esquerdo do mouse para girar a mira. As setas ← → também giram. A linha mostra para onde a branca vai.',()=>Math.abs(aim-tutA)>.15],
  ['2/5 · Tacar','Segure Ctrl, puxe o mouse para trás para dar força e solte o Ctrl para tacar. Esc cancela.',()=>!!anim],
  ['3/5 · Giz','A cada tacada o giz gasta. Aperte G (ou clique no giz azul da mesa) para não falhar o taco, ainda mais quando usar efeito.',()=>chalkN>0],
  ['4/5 · Efeito e bola na mão','Clique na bola de efeito no painel de baixo para bater fora do centro. Depois de uma falta do adversário, arraste a branca para onde quiser.',null],
  ['5/5 · Tacos e menu','T abre os tacos especiais, M abre o menu e B pede uma bebida. Encaçape todas e mate a 8 por último. Bom jogo!',null]];
let tutI=-1,tutA=0,tutWait=false;
function tutShow(){if(tutI<0||tutI>=TUT.length){$('tut').classList.remove('on');return}const s=TUT[tutI];$('tut-h').textContent=s[0];$('tut-t').textContent=s[1];
  $('tut-n').textContent=tutI===TUT.length-1?'Começar a jogar':'Próximo';$('tut-n').hidden=false;$('tut').classList.add('on');tutA=aim}
function tutGo(i){tutI=i;if(i>=TUT.length){tutI=-1;try{localStorage.setItem('sinuca-tut','1')}catch(e){}}tutShow()}
function tutTick(){if(tutI<0||menuOn())return;const f=TUT[tutI][2];if(f&&!tutWait&&f()){tutWait=true;setTimeout(()=>{tutWait=false;if(tutI>=0&&TUT[tutI][2]===f)tutGo(tutI+1)},anim?1500:400)}}
$('tut-n').onclick=()=>tutGo(tutI+1);$('tut-s').onclick=()=>tutGo(TUT.length);
$('m-tut').onclick=()=>{startLocal(0,true,'8');chalkN=0;tutGo(0)};
$('again').onclick=newGame;
function setMode(md){if(!MODOS[md]||anim)return;if(mode==='online'&&(RANK()||!jog(mySeat)))return;gameMode=md;try{localStorage.setItem('sinuca-modo',md)}catch(e){}uiModo();
  if(mode==='online'||menuStarted){st=fresh(0,st.seq+1,md);st.msg=mode==='local'&&treino?trMsg(md):`Modo ${MODOS[md]}. ${nick(0)} abre.`;botBusy=false;sendState();ui()}}
function uiModo(){document.querySelectorAll('#m-md [data-md]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.md===gameMode))}
document.querySelectorAll('#m-md [data-md]').forEach(b=>b.onclick=()=>{gameMode=b.dataset.md;try{localStorage.setItem('sinuca-modo',gameMode)}catch(e){}uiModo()});uiModo();
$('dp').onclick=()=>{if(anim||RANK())return;if(mode==='online'?!jog(mySeat):botLvl||treino)return;dupla=!st.dup;
  st=fresh(0,st.seq+1,st.mode);st.msg=dupla?'Duplas 2x2: Jogador 1 e 3 contra 2 e 4. A vez passa 1, 2, 3, 4; quem encaçapa continua.':'Partida de dois jogadores.';botBusy=false;sendState();ui()};
$('md').onclick=()=>{const k=Object.keys(MODOS);setMode(k[(k.indexOf(st.mode)+1)%k.length])};
$('bot').onclick=()=>{if(mode!=='local'||anim)return;botLvl=(botLvl+1)%4;if(botLvl)dupla=false;try{localStorage.setItem('sinuca-bot',botLvl)}catch(e){}st=fresh(0,st.seq+1,st.mode);botBusy=false;ui()};
$('tr').onclick=()=>{if(mode!=='local'||anim)return;treino=!treino;if(treino)dupla=false;st=fresh(0,st.seq+1,st.mode);if(treino)st.msg=trMsg(st.mode);botBusy=false;ui()};
const sp=$('spin'),sx=sp.getContext('2d');
function drawSpin(){sx.clearRect(0,0,128,128);const g=sx.createRadialGradient(48,44,4,64,64,62);g.addColorStop(0,'#fff');g.addColorStop(1,'#bdb6a6');
  sx.fillStyle=g;sx.beginPath();sx.arc(64,64,60,0,7);sx.fill();sx.strokeStyle='rgba(0,0,0,.2)';sx.beginPath();sx.moveTo(64,10);sx.lineTo(64,118);sx.moveTo(10,64);sx.lineTo(118,64);sx.stroke();
  sx.fillStyle='#d12a2a';sx.beginPath();sx.arc(64+spin.x*44,64+spin.y*44,10,0,7);sx.fill()}
function setSpin(e){const r=sp.getBoundingClientRect();let x=((e.clientX-r.left)/r.width-.5)*2/.69,y=((e.clientY-r.top)/r.height-.5)*2/.69;const d=Math.hypot(x,y);if(d>1){x/=d;y/=d}spin={x,y};drawSpin()}
sp.addEventListener('pointerdown',e=>{sp.setPointerCapture(e.pointerId);setSpin(e)});
sp.addEventListener('pointermove',e=>{if(e.buttons)setSpin(e)});
sp.addEventListener('dblclick',()=>{spin={x:0,y:0};drawSpin()});
function setElev(r){elev=Math.max(0,Math.min(EMAX,r));const d=Math.round(elev*180/Math.PI);$('elv').value=d;$('elvn').textContent=d+'°'}
$('elv').addEventListener('input',e=>setElev(+e.target.value*Math.PI/180));
try{$('nick').value=localStorage.getItem('sinuca-nick')||''}catch(e){}
$('nick').addEventListener('input',()=>{try{localStorage.setItem('sinuca-nick',$('nick').value)}catch(e){}if(net)net.presence({nick:clean($('nick').value)}).catch(()=>{});ui();uiElo()});
$('mk').onclick=()=>{const a='abcdefghjkmnpqrstuvwxy23456789';let c=$('pvt').checked?'z':'';while(c.length<4)c+=a[Math.floor(Math.random()*a.length)];joinTable(c)};// "z" no começo = privada (fora da lista de mesas)
$('jn').onclick=()=>joinTable($('cin').value);
$('cin').addEventListener('keydown',e=>{if(e.key==='Enter')joinTable($('cin').value)});
$('lv').onclick=()=>leaveTable(false);
for(const s of[0,1,2,3])$('sb'+s).onclick=()=>{if(!net)return;if(rkAssiste&&mySeat!==s){setToast('Mesa ranqueada: só joga quem veio pela fila.');return}if(mySeat===s){standing=true;mySeat=-1;net.presence({seat:-1}).catch(()=>{})}else if(jog(s)&&!seatPeer(s)&&!segurada(s)){standing=false;mySeat=s;net.presence({seat:s}).catch(()=>{})}ui()};
$('mic').onclick=toggleMic;
try{const v=+localStorage.getItem('sinuca-cor');if(v>=0&&v<6&&localStorage.getItem('sinuca-cor')!==null)myCor=v}catch(e){}
CORES.forEach((c,i)=>{const b=document.createElement('button');b.className='sw'+(i===myCor?' on':'');b.style.background=c;b.setAttribute('aria-label','Camisa cor '+(i+1));
  b.onclick=()=>{myCor=i;try{localStorage.setItem('sinuca-cor',i)}catch(e){}$('cores').querySelectorAll('.sw').forEach((x,j)=>x.classList.toggle('on',j===i));if(net)net.presence({cor:i}).catch(()=>{});pvBuild()};$('cores').appendChild(b)});
function setLook(k,v){myLook=k==='k'?{...myLook,t:0,p:0,c:0,m:0,f:0,...(KITS[v].l||{}),k:v}:{...myLook,[k]:v,...('tpcmf'.includes(k)?{k:0}:{})};try{localStorage.setItem('sinuca-look',JSON.stringify(myLook))}catch(e){}if(net)net.presence({look:myLook}).catch(()=>{});buildOpts();pvBuild()}
function buildOpts(){
  const seg=(id,items,k,sw)=>{const el=$(id);el.textContent='';items.forEach((it,i)=>{const b=document.createElement('button');
    if(sw){b.className='sw'+(myLook[k]===i?' on':'');b.style.background=it;b.setAttribute('aria-label',id==='o-s'?'Tom de pele '+(i+1):'Cor do cabelo '+(i+1))}else{b.className='g chip'+(myLook[k]===i?' on':'');b.textContent=it}
    b.setAttribute('aria-pressed',myLook[k]===i);b.onclick=()=>setLook(k,i);el.appendChild(b)})};
  seg('o-b',['Masculino','Feminino'],'b');seg('o-h',HNOMES,'h');seg('o-hc',HCOR,'hc',1);seg('o-s',PELES2,'s',1);
  seg('o-k',KITS.map(x=>x.n),'k');seg('o-t',TOPS.map(x=>x.n),'t');seg('o-p',CALCAS.map(x=>x[0]),'p');seg('o-c',CHAPEUS.map(x=>x[0]),'c');seg('o-m',LUVAS.map(x=>x[0]),'m');seg('o-f',CALCADOS.map(x=>x[0]),'f')}
myLook=readLook(myLook,{b:0,h:0,hc:0,s:1});buildOpts();
const pvR=new T.WebGLRenderer({canvas:$('pv'),antialias:true,alpha:true});pvR.outputEncoding=T.sRGBEncoding;pvR.setPixelRatio(Math.min(2,devicePixelRatio||1));pvR.setSize(180,230,false);
const pvS=new T.Scene();pvS.add(new T.HemisphereLight('#fff6ea','#3a2a20',.95));{const dl=new T.DirectionalLight('#ffffff',.7);dl.position.set(300,700,600);pvS.add(dl)}
const pvCam=new T.PerspectiveCamera(30,180/230,10,6000);pvCam.position.set(0,470,1250);pvCam.lookAt(0,400,0);
let pvAv=null,pvVis=true;
function pvBuild(){if(pvAv)pvS.remove(pvAv);pvAv=makeAvatar('pv',myLook,pvS);pvAv.userData.shirt.color.set(CORES[myCor>=0?myCor:0]);pvAv.userData.tag.visible=false;pvAv.userData.stick.visible=false;pvAv.rotation.y=.5;pvR.render(pvS,pvCam)}
try{new IntersectionObserver(es=>{pvVis=es[0].isIntersecting}).observe($('pv'))}catch(e){}
pvBuild();
$('cp').onclick=()=>{const u=location.origin+location.pathname+'#mesa-'+$('code').textContent.toLowerCase();
  const done=ok=>{$('cp').textContent=ok?'Link copiado!':u;setTimeout(()=>{$('cp').textContent='Copiar link da mesa'},2500)};
  try{navigator.clipboard.writeText(u).then(()=>done(true),()=>done(false))}catch(e){done(false)}};
drawSpin();resize();ui();requestAnimationFrame(frame);
if(OPC.q)applyQ();if(!/^#mesa-/.test(location.hash))openMenu(true);try{if(!localStorage.getItem('sinuca-tut'))$('m-tut').textContent='Primeira vez? Como jogar (1 minuto)'}catch(e){}
for(const id of['mk','jn','cin'])$(id).disabled=true;
addEventListener('hashchange',()=>{const h=location.hash.match(/^#mesa-([a-z0-9]{4})$/);if(h&&room&&!(net&&$('code').textContent.toLowerCase()===h[1]))joinTable(h[1])});
(async()=>{try{room=window.claude?await window.claude.use('room'):supaRoom()}catch(e){room=null}
  if(!room){$('nst').textContent='O multiplayer não está configurado (veja config.js). Dá para jogar a dois no mesmo aparelho.';return}
  if(!window.claude){$('cp').classList.remove('hide')}
  for(const id of['mk','jn','cin','mm','rk'])$(id).disabled=false;$('mm').onclick=()=>toggleFila(false);$('rk').onclick=()=>toggleFila(true);ui();
  const h=location.hash.match(/^#mesa-([a-z0-9]{4})$/);if(h)joinTable(h[1]);saguaoStart();uiVolta();
  $('m-volta').onclick=()=>{const u=ultima();if(u)joinTable(u.c)};
})();
}
