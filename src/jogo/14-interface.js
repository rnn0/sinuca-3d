/* ---------- interface ---------- */
function pips(s){
  const g=st.groups[s];const el=$('k'+s);el.textContent='';const md=st.mode||'8';if(md==='8'&&!g)return;
  const ns=md==='9'?[1,2,3,4,5,6,7,8,9]:md==='sb'?[1,2,3,4,5,6,7]:[...(g==='lisas'?[1,2,3,4,5,6,7]:[9,10,11,12,13,14,15]),8];
  for(const n of ns){const d=document.createElement('span');d.className='pip';const c=col(n);
    d.style.background=n>8?`linear-gradient(#f4efe2 0 26%,${c} 26% 74%,#f4efe2 74%)`:c;
    const i=document.createElement('i');i.textContent=n;d.appendChild(i);if(st.B.find(b=>b.n===n).in)d.classList.add('gone');el.appendChild(d)}
}
function uiLobby(){
  const on=mode==='online'&&!!net;$('lobby').classList.toggle('hide',!on);if(!on)return;
  document.querySelectorAll('#lobby .seat.dup').forEach(e=>e.classList.toggle('hide',!st.dup));
  for(const s of assentos()){const mine=mySeat===s,p=mine?null:seatPeer(s),b=$('sb'+s);$('sn'+s).textContent=(mine?nomeAssento(s)+' (você)':p?nomeAssento(s):'vaga')+(RANK()&&(mine||p)?' · '+eloOf(nomeAssento(s)).elo+' Elo':'');
    b.classList.toggle('hide',!mine&&!!p);b.textContent=mine?'Levantar':'Sentar'}
  const specs=net.peers().filter(p=>p.kind==='viewer'&&!(p.presence&&jog(p.presence.seat))).map(p=>p.sameTab?(clean($('nick').value)||'Você')+' (você)':clean(p.presence&&p.presence.nick)||'Visitante');
  $('spl').textContent=specs.length?specs.join(', '):'ninguém';
  $('mic').classList.toggle('hide',!voiceOK);$('mic').textContent=micOn?'Microfone ligado (clique para mutar)':'Ligar microfone';
  const vp=$('vpl');vp.textContent='';let n=0,falando=[];
  for(const p of net.peers()){if(p.sameTab||p.kind!=='viewer')continue;const o=pcs.get(p.peer),nm=clean(p.presence&&p.presence.nick)||'Visitante',b=document.createElement('button');
    b.className='g chip'+(talking(p.peer)?' talk':'')+(vMuted.has(p.peer)?' mute':'');b.textContent=nm+(p.presence&&p.presence.mic?'':' · sem mic')+(o&&o.pc.connectionState==='connected'?'':' · conectando');
    b.title='Clique para silenciar ou ouvir';b.onclick=()=>{if(vMuted.has(p.peer))vMuted.delete(p.peer);else vMuted.add(p.peer);const oo=pcs.get(p.peer);if(oo&&oo.audio)oo.audio.muted=vMuted.has(p.peer);uiLobby()};vp.appendChild(b);n++;if(talking(p.peer))falando.push(nm)}
  if(!voiceOK)$('vst').textContent='Chat de voz indisponível neste navegador.';else if(!$('vst').textContent.startsWith('Não consegui'))$('vst').textContent=falando.length?'Falando: '+falando.join(', '):n?'Voz: clique num nome para silenciar':'Voz: ninguém mais na mesa';
}
function ui(){uiBot();sagPub();applyMode();$('md').textContent='Modo: '+MODOS[st.mode||'8'];$('dp').textContent='Duplas 2x2: '+(st.dup?'sim':'não');$('dp').setAttribute('aria-pressed',!!st.dup);$('dp').disabled=RANK()||(mode==='online'?!jog(mySeat):!!botLvl||treino);$('md').disabled=RANK()||mode==='online'&&!jog(mySeat);{const r=RANK();$('tk').hidden=$('dk').hidden=r;if(r){$('pw').hidden=$('dkm').hidden=true}}
  for(const s of[0,1]){$('n'+s).textContent=st.dup?[s,s+2].map(k=>nomeAssento(k)+(mode==='online'&&k===mySeat?' (você)':'')).join(' e '):seatName(s)+(mode==='online'&&s===mySeat?' (você)':'');
    $('g'+s).textContent=st.mode==='sb'?(st.pts?.[s]|0)+' pontos':st.mode==='9'?'9 bolas'+((st.fl?.[s]|0)?' · '+st.fl[s]+(st.fl[s]>1?' faltas':' falta'):''):st.groups[s]?'Bolas '+st.groups[s]:'Mesa aberta';$('p'+s).classList.toggle('on',st.winner==null&&st.turn===s);pips(s)}
  let m=st.msg||`${seatName(st.turn)} abre. Posicione a branca ${st.mode==='sb'?'no D':'atrás da linha'} e taque.`;
  if(st.dup&&st.winner==null&&!anim&&!m.includes(nomeAssento(atirador())))m='Vez de '+nomeAssento(atirador())+(mode==='online'&&atirador()===mySeat?' (você)':'')+'. '+m;
  const mr=msgRede();if(mr)m=mr;else if(mode==='online'&&!bothHere())m=mySeat===-1?'Você está assistindo: a mesa já tem '+(st.dup?'quatro':'dois')+' jogadores.':st.dup?'Esperando os quatro jogadores sentarem…':'Esperando o adversário entrar na mesa…';
  else if(Date.now()<toastUntil)m=toast;
  else if(anim)m='Bolas rolando…';
  else if(botTurn())m=(st.msg?st.msg+' ':'')+'O bot está pensando…';
  else if(canAct()&&on8())m=(st.msg?st.msg+' ':'')+'Bola 8: cante a caçapa clicando nela (a azul é a cantada).';
  else if(canAct()&&st.mode==='9')m=(st.msg?st.msg+' ':'')+'Bola da vez: '+lowest(st.B)+'.';
  else if(canAct()&&st.mode==='sb')m=(st.msg?st.msg+' ':'')+(st.sbf?'Tacada livre: qualquer bola vale.':`Bola da vez: ${lowest(st.B)}. Mirar outra é tacada de penalidade (errar dá 7 ao adversário).`);
  $('msg').textContent=m;$('msg').classList.toggle('f',!!st.foul&&!anim);
  $('over').classList.toggle('on',st.winner!=null&&!anim);if(st.winner!=null)$('wtxt').textContent=`${seatName(st.winner)} venceu!`;
  $('again').disabled=mode==='online'&&!jog(mySeat);
  const ok=canAct();for(const id of['go','al','ar','gz','fcr'])$(id).disabled=!ok;$('wk').disabled=!canWalk()&&!walking;$('wk').title=canWalk()?'':'Disponível para quem está assistindo numa mesa online';$('ck').style.width=Math.round(chalk*100)+'%';
  const on=mode==='online';$('code').classList.toggle('hide',!on);if(!window.claude&&room)$('cp').classList.toggle('hide',!on);$('lv').classList.toggle('hide',!on);
  uiLobby();
  $('mode').textContent=on?'Mesa online '+$('code').textContent:'Modo local: dois jogadores no mesmo aparelho';
  if(room){if(on){const n=net?net.peers().filter(p=>p.kind==='viewer').length:0;
      $('nst').textContent=`Mesa ${$('code').textContent}: ${n} na sala. ${jog(mySeat)?'Você é o jogador '+(mySeat+1)+'.':''} Passe o código para seu amigo abrir esta mesma página e entrar.`}
    else $('nst').textContent='Crie uma mesa e passe o código de 4 letras, ou digite o código que recebeu.'}
}
const cv=rd.domElement,rc=new T.Raycaster(),tablePlane=new T.Plane(new T.Vector3(0,1,0),-R);
function ray(e){const r=cv.getBoundingClientRect();rc.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:-(e.clientY-r.top)/r.height*2+1},cam);return rc}
function onTable(e){const p=new T.Vector3();return ray(e).ray.intersectPlane(tablePlane,p)?{x:p.x+W/2,y:p.z+H/2}:null}
let ds=null;
cv.addEventListener('pointerdown',e=>{
  cv.setPointerCapture(e.pointerId);cv.focus({preventScroll:true});const c=st.B[0];
  if(freeCam||walking){drag='look';ds={x:e.clientX,y:e.clientY};if(e.pointerType==='mouse'&&e.button===0&&!document.pointerLockElement){try{const r=cv.requestPointerLock();if(r&&r.catch)r.catch(()=>{})}catch(err){}}return}
  if(stroke)return;
  if(e.button===2||e.button===1){drag='orbit';ds={x:e.clientX,y:e.clientY,a:aim,l:look,p:pitch};e.preventDefault();return}
  if(canAct()&&cueKind===11){const p=onTable(e);if(p){const i=PK.findIndex(q=>Math.hypot(q[0]-p.x,q[1]-p.y)<60);if(i>=0){gravP=i;drag=null;snd('magic',0,p.x,p.y);return}}}
  if(canAct()&&ray(e).intersectObject(chalkM).length){applyChalk();drag=null;return}
  if(canAct()&&st.bih&&ray(e).intersectObject(balls[0]).length){drag='place';return}
  if(canAct()&&on8()){const p=onTable(e);if(p){const i=PK.findIndex(q=>Math.hypot(q[0]-p.x,q[1]-p.y)<55);if(i>=0){call=i;manualCall=true;drag=null;return}}}
  drag=canAct()?'aim':'orbit';ds={x:e.clientX,y:e.clientY,a:aim,l:look,p:pitch};
});
cv.addEventListener('pointermove',e=>{
  const c=st.B[0];if(cueKind===10&&!freeCam&&!walking){const q=onTable(e);if(q&&q.x>0&&q.x<W&&q.y>0&&q.y<H)ptrT=q}
  if(freeCam||walking){let dx=0,dy=0;if(document.pointerLockElement===cv){dx=e.movementX*.0025;dy=e.movementY*.0025}else if(drag==='look'){dx=(e.clientX-ds.x)*.004;dy=(e.clientY-ds.y)*.004;ds.x=e.clientX;ds.y=e.clientY}
    if(walking){wyaw+=dx;wpit=clampN(wpit-dy,-1.2,1.2)}else{fyaw+=dx;fpit=clampN(fpit-dy,-1.5,1.5)}return}
  if(stroke)return;
  if(drag==='place'){const p=onTable(e);if(!p)return;const[x,y]=placeClamp(p.x,p.y);if(free(st.B,x,y,c)){c.x=x;c.y=y}}
  else if(drag==='pull'){const p=onTable(e);if(!p)return;const d=-((p.x-pullStart.x)*Math.cos(aim)+(p.y-pullStart.y)*Math.sin(aim));pull=Math.max(0,Math.min(1,d/260))}
  else if(drag==='aim'){if(topView){const p=onTable(e);if(p)aim=Math.atan2(p.y-c.y,p.x-c.x)}else aim=ds.a+(e.clientX-ds.x)*(e.shiftKey?.0007:.0035)*OPC.sen/100}
  else if(drag==='orbit'){const dx=e.clientX-ds.x,dy=e.clientY-ds.y;if(!topView){look=ds.l+dx*.005;pitch=Math.max(.08,Math.min(1.35,ds.p+dy*.004))}}
  else if(!drag&&topView&&canAct()&&e.pointerType==='mouse'){const p=onTable(e);if(p)aim=Math.atan2(p.y-c.y,p.x-c.x)}
});
cv.addEventListener('pointerup',()=>{drag=null});
cv.addEventListener('contextmenu',e=>e.preventDefault());
const BEB={coca:['Refri de cola','gelada! menos tontura e +12% de força nas próximas 2 tacadas'],cachaca:['Cachaça','tontura +1 · mira balança · mais chance de crítico'],pinga:['Pinga do alambique','tontura +2 · desce queimando']};
function drink(k){if(!BEB[k])return;if(RANK()){setToast('Sem bebida no ranqueado.');$('dkm').hidden=true;return}audioOn();$('dkm').hidden=true;if(k==='coca'){bebado=Math.max(0,bebado-2);cocaN=2}else bebado=Math.min(6,bebado+(k==='pinga'?2:1));bebT=performance.now();
  if(net)net.presence({dr:bebado}).catch(()=>{});banner(BEB[k][0].toUpperCase(),BEB[k][1]+(bebado?' · tontura '+bebado+'/6':''));
  for(let i=0;i<4;i++)setTimeout(()=>snd('ratchet',0),i*170);if(bebado>=6)setTimeout(()=>banner('TÁ CHUMBADO!','vai com calma, campeão'),1800);ui()}
function applyChalk(){if(!canAct()||chalkAnim||anim)return;audioOn();chalkAnim={t:0};setTimeout(()=>{snd('chalk',0);chalk=1;chalkN++;if(chalkN===5){banner('SUPER ADERÊNCIA!','o taco gruda na branca: efeito em dobro e curva');snd('magic',0)}ui()},280)}
$('gz').onclick=applyChalk;
function uiPw(){const m=PODERES[cueKind],x={9:'Voltar no tempo (Z)',10:'Portais: P coloca no mouse, saída na direção da mira ('+portals.length+'/2)',11:'Gravidade: clique numa caçapa'}[cueKind];$('pw').hidden=!m&&!x;$('pw').textContent=m?'Poder: '+m[poder[cueKind]]+' (Y)':x||''}
const nextPw=()=>{if(cueKind===9){doRewind();return}if(cueKind===10){portals=[];uiPw();return}const m=PODERES[cueKind];if(!m||stroke||charge)return;poder[cueKind]=(poder[cueKind]+1)%m.length;try{localStorage.setItem('sinuca-poder',JSON.stringify(poder))}catch(e){}uiPw()};
function uiTk(){uiPw();$('tk').textContent='Taco: '+TACOS[cueKind]+' (T)'+(gxOk&&cueKind!==4?' ✨':'');$('tk').setAttribute('aria-pressed',cueKind!==0)}
function setCue(k){if(stroke||charge)return;if(RANK()&&k){setToast('No ranqueado só vale o taco normal.');k=0}if(TOFF.includes(k))k=0;if(k===4&&!gxOk)k=5;if(k===4&&cueKind!==4)prevKind=cueKind;cueKind=k;try{if(k<4)localStorage.setItem('sinuca-taco',k)}catch(e){}if(net)net.presence({tk:cueKind}).catch(()=>{});pull=0;gunN=0;bend=0;uiTk()}
const nextCue=()=>{let n=cueKind+1;while(TOFF.includes(n)||n===4&&!gxOk)n++;setCue(n>12?0:n)};
$('tk').onclick=()=>tkMenu(true);$('dk').onclick=()=>{$('dkm').hidden=!$('dkm').hidden};document.querySelectorAll('#dkm [data-b]').forEach(b=>b.onclick=()=>drink(b.dataset.b));$('pw').onclick=nextPw;setCue(cueKind);
const toggleForce=()=>{if(!canAct())return;forceCrit=!forceCrit};$('fcr').onclick=toggleForce;
$('snd').onclick=()=>{audioOn();muted=!muted;if(MG)MG.gain.value=muted?0:OPC.vol/100;try{localStorage.setItem('sinuca-mute',muted?'1':'0')}catch(e){}$('snd').textContent=muted?'Som: desligado':'Som: ligado'};
$('snd').textContent=muted?'Som: desligado':'Som: ligado';
addEventListener('pointermove',e=>{if(stroke&&cueKind!==1&&e.pointerType==='mouse'){pull=Math.max(0,Math.min(PMAX,pull+e.movementY/300));if(cueKind===2)bend=Math.max(-1,Math.min(1,bend+e.movementX/300))}});
const endStroke=fire=>{if(!stroke)return;stroke=false;const p=pull;if(fire&&p>.02)shoot(p);else pull=0};
function pump(){if(cueKind!==1||!canAct()||drag==='place')return;audioOn();if(gunN>=GMAX){snd('ratchet',0);return}gunN++;pull=gunN/GMAX*PMAX;pumpT=performance.now();snd('ratchet',0);setTimeout(()=>snd('ratchet',0),90)}
const fireGun=()=>{if(cueKind===1&&gunN)shoot(PMAX)};const dropGun=()=>{gunN=0;pull=0};
addEventListener('blur',()=>{endStroke(false);fkeys.clear()});
cv.addEventListener('pointercancel',()=>{drag=null;if(!charge)pull=0});
cv.addEventListener('wheel',e=>{e.preventDefault();if(walking)return;if(freeCam){fspeed=clampN(fspeed*(1-e.deltaY*.001),.2,4);return}dist=Math.max(110,Math.min(1100,dist*(1+e.deltaY*.0012)))},{passive:false});
const startCharge=()=>{if(cueKind===1){pump();return}if(canAct()&&!charge){charge=performance.now();pull=0}};
const release=()=>{if(!charge)return;const p=pull;charge=null;if(p>.02)shoot(p);else pull=0};
$('go').addEventListener('pointerdown',e=>{e.preventDefault();startCharge()});
addEventListener('pointerup',release);
$('gf').onclick=fireGun;
$('al').onclick=()=>{aim-=.004};$('ar').onclick=()=>{aim+=.004};
$('vw').onclick=()=>{topView=!topView;$('vw').textContent=topView?'Visão 3D':'Visão de cima'};
$('fs').onclick=()=>{try{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>{})}catch(e){}};
addEventListener('keydown',e=>{if($('pages').classList.contains('on')){if(e.key==='Escape')pagesOff();return}if(e.target.tagName==='INPUT'&&e.target.type==='text')return;
  if(e.key==='Enter'&&mode==='online'&&net&&!menuOn()){chatAbre(true);e.preventDefault();return}
  const lk=e.key.toLowerCase();
  if(menuOn()){if(lk==='escape'||lk==='m'){if($('tkm').classList.contains('on'))tkMenu(false);else if(!$('m-x').classList.contains('hide'))openMenu(false)}else if(lk==='t'&&$('tkm').classList.contains('on'))tkMenu(false);e.preventDefault();return}
  if(lk==='m'&&!e.ctrlKey&&!e.metaKey&&!freeCam&&!walking){openMenu(true);e.preventDefault();return}
  if(lk==='f'&&!e.ctrlKey&&!e.metaKey){if(walking)toggleWalk();toggleFree();e.preventDefault();return}
  if(lk==='r'&&!e.ctrlKey&&!e.metaKey){toggleWalk();e.preventDefault();return}
  if(lk==='o'&&!e.ctrlKey&&!e.metaKey){setCtl(!ctlMin);e.preventDefault();return}
  if(lk==='h'&&!e.ctrlKey){game.classList.toggle('clean');return}
  if(freeCam||walking){if(['w','a','s','d','q','e',' ','shift','arrowup','arrowdown','arrowleft','arrowright'].includes(lk)){fkeys.add(lk);e.preventDefault()}return}
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){if(canAct())aim+=(e.key==='ArrowLeft'?-1:1)*(e.shiftKey?.0015:.012)*OPC.sen/100;e.preventDefault()}
  else if(e.key==='ArrowUp'||e.key==='ArrowDown'){pitch=Math.max(.1,Math.min(1.35,pitch+(e.key==='ArrowUp'?.04:-.04)));e.preventDefault()}
  else if(e.key==='Control'){if(cueKind===1){if(!e.repeat)pump()}else if(!e.repeat&&!stroke&&canAct()&&drag!=='place'){stroke=true;pull=0;bend=0;drag=null}e.preventDefault()}
  else if(e.key===' '&&cueKind===1){fireGun();e.preventDefault()}
  else if(e.key==='Escape'){endStroke(false);dropGun()}
  else if(e.key==='g'||e.key==='G')applyChalk()
  else if(e.key==='x'||e.key==='X')toggleForce()
  else if(e.key==='t'||e.key==='T')tkMenu(true)
  else if(e.key==='y'||e.key==='Y')nextPw()
  else if(e.key==='b'||e.key==='B')$('dk').click()
  else if(e.key==='z'||e.key==='Z')doRewind()
  else if((e.key==='p'||e.key==='P')&&cueKind===10&&canAct()&&ptrT){if(portals.length>=2)portals=[];portals.push([Math.round(ptrT.x),Math.round(ptrT.y),Math.round(aim*1000)/1000]);snd('magic',0,ptrT.x,ptrT.y);uiPw()}
  else if(e.key==='c'||e.key==='C'){look=0;pitch=.3}
  else if(e.key==='v'||e.key==='V')$('vw').click()
  else if(e.key==='['||e.key===']'){if(canAct())setElev(elev+(e.key===']'?1:-1)*5*Math.PI/180)}});
addEventListener('keyup',e=>{fkeys.delete(e.key.toLowerCase());if(e.key==='Shift')fkeys.delete('shift');if(e.key==='Control')endStroke(true)});
$('fc').onclick=()=>{if(walking)toggleWalk();toggleFree()};$('wk').onclick=toggleWalk;
document.querySelectorAll('#fh [data-k],#wh [data-k]').forEach(b=>{const k=b.dataset.k;b.addEventListener('pointerdown',e=>{e.preventDefault();fkeys.add(k)});for(const ev of['pointerup','pointerleave','pointercancel'])b.addEventListener(ev,()=>fkeys.delete(k))});
/* barra de controles recolhível: botão Recolher, pílula para mostrar de novo e tecla O; a escolha fica salva */
let ctlMin=false;try{ctlMin=localStorage.getItem('sinuca-ctl')==='1'}catch(e){}
function setCtl(m){ctlMin=!!m;document.body.classList.toggle('ctlmin',ctlMin);$('ctlv').hidden=!ctlMin;try{localStorage.setItem('sinuca-ctl',ctlMin?'1':'0')}catch(e){}}
$('ctlx').onclick=()=>setCtl(true);$('ctlv').onclick=()=>setCtl(false);setCtl(ctlMin);
