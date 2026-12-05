/* ---------- menu principal, opções e menu de tacos ---------- */
const TDESC=['O taco de sempre: aceita giz e efeito','Ctrl carrega, Espaço dispara (até 10x)','Estilingue: a branca faz curva','A branca pula por cima das bolas','Lendário: as bolas ficam escorregadias','Cartas mágicas, selar ou estrela guia','Bola de fogo ou raio em cadeia','Onda de choque onde a branca para','O rastro da branca congela bolas','Z volta a tacada no tempo','P coloca dois portais na mesa','Clique numa caçapa para puxar as bolas','Duas brancas fantasmas saem junto'];
const menuOn=()=>$('menu').classList.contains('on')||$('tkm').classList.contains('on');
function openMenu(on){$('menu').classList.toggle('on',on);if(on){$('m-sub').textContent='Escolha como jogar';$('m-main').classList.remove('hide');$('m-opc').classList.add('hide');$('m-lvl').classList.add('hide');$('m-x').classList.toggle('hide',!menuStarted);uiVolta()}}
let menuStarted=false;
const trMsg=md=>md==='9'?'Treino: só você joga. Mate as bolas na ordem até a 9.':md==='sb'?'Treino: só você joga. Some pontos matando as bolas da vez.':'Treino: só você joga. Encaçape todas e a 8 por último.';
function startLocal(lvl,tr,md=gameMode){if(lvl||tr)dupla=false;if(mode==='online')leaveTable(false);botLvl=lvl;treino=tr;try{localStorage.setItem('sinuca-bot',botLvl)}catch(e){}
  st=fresh(0,st.seq+1,md);if(tr)st.msg=trMsg(md);botBusy=false;menuStarted=true;openMenu(false);ui()}
function goTo(id){menuStarted=true;openMenu(false);$('pages').classList.add('on');const el=$(id);if(el){if(el.tagName==='DETAILS')el.open=true;setTimeout(()=>el.scrollIntoView({block:'start'}),0)}}
function pagesOff(){$('pages').classList.remove('on')}
$('pgx').onclick=pagesOff;$('m-rg').onclick=()=>goTo('ajuda');
$('m-bot').onclick=()=>$('m-lvl').classList.toggle('hide');
document.querySelectorAll('#m-lvl [data-lv]').forEach(b=>b.onclick=()=>startLocal(+b.dataset.lv,false));
$('m-2p').onclick=()=>startLocal(0,false);$('m-tr').onclick=()=>startLocal(0,true);
$('m-on').onclick=()=>{goTo('online');setTimeout(()=>$('nick').focus(),400)};
$('m-pe').onclick=()=>goTo('pers');$('m-cr').onclick=()=>goTo('cred');$('m-x').onclick=()=>openMenu(false);$('mnu').onclick=()=>openMenu(true);
function saveOpc(){try{localStorage.setItem('sinuca-opc',JSON.stringify(OPC))}catch(e){}}
function setShadows(on,size=2048){const sm=spotL.shadow;if(on&&sm.mapSize.x!==size){sm.mapSize.set(size,size);if(sm.map){sm.map.dispose();sm.map=null}}
  if(rd.shadowMap.enabled===on)return;rd.shadowMap.enabled=on;spotL.castShadow=on;scene.traverse(o=>{if(o.material)for(const m of[].concat(o.material))m.needsUpdate=true})}
function applyQ(){const d=devicePixelRatio||1,q=OPC.q|0,v=[Math.min(1.5,d),.75,1,Math.min(2,d)][q];pxR=v;rd.setPixelRatio(v);
  const ty=q===2?T.PCFShadowMap:T.PCFSoftShadowMap,lz=q!==1;/* Média: sombra de borda simples; Baixa: sem as luzes de enfeite */
  if(rd.shadowMap.type!==ty||luzExtra[0].visible!==lz){rd.shadowMap.type=ty;for(const l of luzExtra)l.visible=lz;scene.traverse(o=>{if(o.material)for(const m of[].concat(o.material))m.needsUpdate=true})}
  setShadows(q!==1,q===2?1024:2048);visQ(q);resize();rd.shadowMap.needsUpdate=true}
$('m-op').onclick=()=>{$('m-sub').textContent='Opções';$('m-main').classList.add('hide');$('m-opc').classList.remove('hide');for(const k of['vol','amb','mus','voz','sen'])$('o-'+k).value=OPC[k];$('o-q').value=OPC.q|0;$('o-fps').value=OPC.fps|0;$('o-ct').value=OPC.ctn||'a';$('o-lg').value=LANG};
$('m-vt').onclick=()=>{$('m-sub').textContent='Escolha como jogar';$('m-opc').classList.add('hide');$('m-main').classList.remove('hide')};
for(const k of['vol','amb','mus','voz','sen'])$('o-'+k).oninput=e=>{OPC[k]=+e.target.value;saveOpc();
  if(k==='vol'&&MG)MG.gain.value=muted?0:OPC.vol/100;if(k==='amb'&&AMB)AMB.gain.value=OPC.amb/100;if(k==='mus'&&MUS)MUS.gain.value=OPC.mus/100;if(k==='voz')document.querySelectorAll('audio').forEach(a=>a.volume=OPC.voz/100)};
$('o-q').onchange=e=>{OPC.q=+e.target.value;saveOpc();applyQ()};$('o-fps').onchange=e=>{OPC.fps=+e.target.value;saveOpc()};$('o-ct').onchange=e=>{OPC.ctn=e.target.value;saveOpc()};$('o-lg').onchange=e=>setLang(e.target.value);
function tkMenu(on){if(on&&(stroke||charge))return;if(on&&RANK()){setToast('No ranqueado só vale o taco normal.');return}$('tkm').classList.toggle('on',on);if(!on)return;
  const g=$('tgrid');g.innerHTML='';TACOS.forEach((n,i)=>{if(TOFF.includes(i)||i===4&&!gxOk&&cueKind!==4)return;const b=document.createElement('button');b.className='g'+(i===cueKind?' on':'');
    b.innerHTML='<b></b><small></small>';b.firstChild.textContent=n+(i===4?' ✨':'');b.lastChild.textContent=TDESC[i];b.onclick=()=>{setCue(i);tkMenu(false)};g.appendChild(b)})}
$('tkx').onclick=()=>tkMenu(false);
