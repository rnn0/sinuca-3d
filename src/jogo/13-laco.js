/* laço principal */
let last=performance.now(),firstCam=true,pfN=0,pfT=performance.now(),pxR=Math.min(1.5,devicePixelRatio||1);
let lastR=0,shSig='',shN=0;
function frame(t){
  {const cap=OPC.fps||(($('menu').classList.contains('on')||$('pages').classList.contains('on'))?30:0);/* menu aberto: 30 quadros bastam */
   if(cap&&t-lastR<1000/cap-2){requestAnimationFrame(frame);return}}lastR=t;try{padTick(t)}catch(e){console.warn('controle',e)}/* limite de FPS (economiza bateria; Steam Deck a 30) */
  const dt=Math.min(.05,(t-last)/1000);last=t;
  if(anim){anim.el+=dt;if(anim.hop&&!anim.landed&&anim.el>.34){anim.landed=true;snd('land',anim.hop,anim.B[0].x,anim.B[0].y)}anim.acc+=dt;let n=0;while(anim.acc>=STEP&&n<270){let vm=0;for(const b of anim.B)if(!b.in)vm=Math.max(vm,Math.abs(b.vx||0)+Math.abs(b.vy||0));const k=Math.max(1,Math.ceil(vm*STEP/(R*.5)));for(let i=0;i<k;i++)step(anim.B,STEP/k,anim.log);anim.acc-=STEP;n+=k}if(anim.log.air&&anim.log.landed&&!anim.lsnd){anim.lsnd=1;snd('land',1.6,anim.B[0].x,anim.B[0].y)}
    if(anim.log.thAt&&!anim.thFx){anim.thFx=1;boltFx(anim.log.thAt[0],anim.log.thAt[1]);boltFx(anim.log.thAt[0],anim.log.thAt[1]);snd('crit',2.1,anim.log.thAt[0],anim.log.thAt[1]);shake=.7}
    if(!moving(anim.B)&&!(anim.log.cl||[]).some(q=>q.a))finish()}
  botTick();tutTick();{const ca=canAct();if(ca&&!wasAct){gxOk=!RANK()&&Math.random()<.12;if(gxOk)setToast('O TACO ENSEBADO apareceu! Aperte T até achar.');else if(cueKind===4)setCue(prevKind);uiTk()}wasAct=ca}
  if(charge&&cueKind!==1){const k=((t-charge)/1500)%2;pull=(k<1?k:2-k)*PMAX}
  {const f=Math.min(1,pull/PMAX);$('pf').style.height=(f*100).toFixed(1)+'%';$('pf').style.setProperty('--fh',(f>0?100/f:100).toFixed(1)+'%');$('pl').classList.toggle('on',pull>1||(forceCrit&&canAct()));$('pl').classList.toggle('armed',forceCrit);$('pl').textContent=forceCrit?(pull>1?'CRÍTICO FORÇADO!':'CRÍTICO ARMADO'):'PANCADA!';$('fcr').classList.toggle('armed',forceCrit);$('fcr').setAttribute('aria-pressed',forceCrit);$('fcr').textContent=forceCrit?'Crítico armado (X)':'Forçar crítico (X)';$('pp').textContent=pull>.01?Math.round(pull*100)+'%':'';if(cueKind===2&&canAct()&&(stroke||Math.abs(bend)>.05)){$('pl').classList.toggle('on',Math.abs(bend)>.05||pull>1);$('pl').textContent=Math.abs(bend)>.05?'CURVA '+(bend<0?'←':'→')+' '+Math.round(Math.abs(bend)*100)+'%':'PANCADA!'}if(cueKind===1&&canAct()){const m=gunMult(gunN);$('pp').textContent=gunN?gunN+'/'+GMAX:'';$('pl').classList.toggle('on',gunN>0||forceCrit);$('pl').textContent=(forceCrit?'CRÍTICO ARMADO · ':'')+(gunN?(gunN>=GMAX?'CARGA MÁXIMA':'CARGA '+gunN+'/'+GMAX)+' · '+m.toFixed(m<1?2:1).replace('.',',')+'x':'')}}
  fx=fx.filter(f=>(f.t+=dt)<.4);
  if(anim&&anim.hist&&anim.hist.length<900)anim.hist.push(anim.B.map(b=>({n:b.n,x:b.x,y:b.y,in:b.in})));
  let rwB=null;if(rw){rw.i-=4;if(rw.i<=0)rw=null;else rwB=rw.h[rw.i]}
  const B=anim?anim.B:rwB||st.B;
  let c=B[0],va=aim;const mine=canAct();
  if(mode==='online'&&!anim&&atirador()!==mySeat&&st.winner==null){const p=seatPeer(atirador()),a=p&&Array.isArray(p.presence.aim)?p.presence.aim:null;
    if(a){va=+a[0]||0;if(st.bih)c={...c,x:+a[2]||c.x,y:+a[3]||c.y}}}
  const viewA=va+look;
  const sinking={};for(const f of fx){const k=f.t/.4,m=balls[f.n];sinking[f.n]=1;m.visible=true;m.position.set(wx(f.x+(f.px-f.x)*Math.min(1,k*2)),R-Math.max(0,k-.4)*90,wz(f.y+(f.py-f.y)*Math.min(1,k*2)))}
  for(const b of B){const m=balls[b.n];if(sinking[b.n])continue;const bx=b.n===0?c.x:b.x,by=b.n===0?c.y:b.y;m.visible=!b.in;if(b.in)continue;
    const u=m.userData;if(u.x!=null){const dx=bx-u.x,dy=by-u.y,d=Math.hypot(dx,dy);if(d>.001&&d<60){const qq=new T.Quaternion().setFromAxisAngle(new T.Vector3(dy/d,0,-dx/d),d/R);m.quaternion.premultiply(qq)}}
    u.x=bx;u.y=by;m.position.set(wx(bx),R+(b.n===0&&anim&&anim.log.air&&!anim.log.landed?Math.sin(Math.PI*Math.min(1,anim.log.t/anim.log.air))*(anim.log.ah||30+anim.p*70):b.n===0&&anim&&anim.hop&&anim.el<.34?Math.sin(Math.PI*anim.el/.34)*anim.hop*30:0),wz(by))}
  {let p,l,sp=7;if(anim&&!topView){const dx=Math.cos(aim+look),dz=Math.sin(aim+look);p=new T.Vector3(-dx*860,400,-dz*860);l=new T.Vector3(dx*120,-40,dz*120);sp=1.6}else if(!topView&&mode==='online'&&atirador()!==mySeat&&st.winner==null){
      const a2=viewA+.75,D=dist*2.2,el=Math.max(.5,Math.min(1.3,pitch+.3));
      p=new T.Vector3(wx(c.x)-Math.cos(a2)*D*Math.cos(el),R+D*Math.sin(el),wz(c.y)-Math.sin(a2)*D*Math.cos(el));l=new T.Vector3(wx(c.x)+Math.cos(va)*120,0,wz(c.y)+Math.sin(va)*120)}
    else[p,l]=camTarget(c,viewA);
    const k=firstCam?1:1-Math.exp(-dt*sp);firstCam=false;if(!freeCam&&!walking){camPos.lerp(p,k);camLook.lerp(l,k)}}
  if(walking&&!canWalk())toggleWalk();
  if(walking)walkStep(dt);else if(freeCam)freeStep(dt);else{cam.position.copy(camPos);cam.up.set(topView?(portrait?1:0):0,topView?0:1,topView&&!portrait?-1:0);cam.lookAt(camLook)}
  if(bebado){if(canAct())aim+=(Math.sin(t/700)+.6*Math.sin(t/310))*bebado*.012*dt;if(t-bebT>60000){bebT=t;bebado--;if(net)net.presence({dr:bebado}).catch(()=>{})}if(bebado>=4&&!topView)cam.rotateZ(Math.sin(t/800)*.012*(bebado-3))}
  {const f=bebado>=4?`blur(${((bebado-3)*.5).toFixed(1)}px)`:'';if(rd.domElement.style.filter!==f)rd.domElement.style.filter=f}
  lamps.visible=!topView||freeCam||walking;if(!topView||freeCam||walking)setFov(50);
  {const out=!inBar(cam.position.x,cam.position.z)||cam.position.y>CY+40;if(out!==wasOut){wasOut=out;hemi.intensity=out?.55:.32;hemi.color.set(out?'#f2f5ea':'#fff0d8');scene.fog.color.set(out?'#0b1020':'#140d0a');scene.fog.near=out?6000:4500;scene.fog.far=out?42000:9000;cam.far=out?90000:9500;cam.updateProjectionMatrix();scene.background.set(out?'#0b1020':'#140d0a')}}fan.rotation.y+=dt*5;
  tipMat.color.copy(tipBlue).lerp(tipWorn,1-chalk);
  const showCue=!anim&&st.winner==null&&!c.in&&drag!=='place'&&(mine||mode==='online');
  const kind=mine||mode!=='online'?cueKind:(()=>{const p=seatPeer(atirador()),k=p&&p.presence&&p.presence.tk;return k>=1&&k<=12?k|0:0})();
  cue.visible=showCue&&kind===0;gun.visible=showCue&&kind===1;sling.visible=showCue&&kind===2;gxCue.visible=showCue&&kind===4;starW.visible=showCue&&kind===5;mageW.visible=showCue&&kind===6;iceW.visible=showCue&&kind===8;timeW.visible=showCue&&kind===9;ptlW.visible=showCue&&kind===10;gravW.visible=showCue&&kind===11;clnW.visible=showCue&&kind===12;zapTick(dt);puffTick(dt);
  if(strokeFx&&strokeFx.k===1){const s=strokeFx;s.t+=dt;if(s.t>.9)strokeFx=null;else{
    const dx=Math.cos(s.a),dz=Math.sin(s.a),k=s.t,f=Math.min(1,s.p/PMAX),hard=Math.max(0,Math.min(1,(s.p-.9)/.45)),q=Math.min(1,k/.03);
    gunRod.position.z=k<.03?f*45*(1-q)-8*q:-8+Math.min(1,(k-.03)/.3)*8;gunHandle.position.z=150+70*f*(1-q);
    const rec=k<.03?0:Math.sin(Math.min(1,(k-.03)/.3)*Math.PI/2)*(6+s.p*22),up=k<.03?0:Math.min(1,(k-.03)/.2)*hard*55,tilt=k<.03?0:Math.min(1,(k-.03)/.2)*hard*.12;
    const tip=new T.Vector3(wx(s.x)-dx*(R+1+rec),R+1+up,wz(s.y)-dz*(R+1+rec));
    if(!s.puff&&k>.03){s.puff=true;puff(tip.x+dx*2,tip.y,tip.z+dz*2,-dx,-dz,3+Math.round(f*6+Math.min(10,s.gm||1)))}
    gun.visible=true;gun.position.copy(tip);gunBody.rotation.set(0,0,0);gun.lookAt(tip.x-dx*100*Math.cos(tilt),tip.y+6-100*Math.sin(tilt),tip.z-dz*100*Math.cos(tilt))}}
  if(strokeFx&&strokeFx.k===2){const s=strokeFx;s.t+=dt;if(s.t>.9)strokeFx=null;else{const dx=Math.cos(s.a),dz=Math.sin(s.a),k=s.t,f=Math.min(1,s.p/PMAX);
    if(s.k===2){sling.visible=true;sling.position.set(wx(s.x),R,wz(s.y));sling.lookAt(wx(s.x)-dx*100,R,wz(s.y)-dz*100);const q=Math.min(1,k/.05);slingPose(0,(R+6+f*120)*(1-q)-(R+12)*q)}}}
  if(strokeFx&&[0,4,5,6,8,9,10,11,12].includes(strokeFx.k)){const s=strokeFx,co=[cue,cue,cue,cue,gxCue,starW,mageW,cue,iceW,timeW,ptlW,gravW,clnW][s.k];s.t+=dt;if(s.t>.9)strokeFx=null;else{
    const dx=Math.cos(s.a),dz=Math.sin(s.a),k=s.t,hard=Math.max(0,Math.min(1,(s.p-.9)/.45)),start=R+3+Math.min(PMAX,s.p)*95;
    const fwd=k<.06?start-(start-(R+3))*(k/.06)-(R+3):k<.22?-(k-.06)/.16*(25+s.p*40):-(25+s.p*40);
    const up=k<.06?0:Math.min(1,(k-.06)/.2)*(6+hard*110),tilt=k<.06?0:Math.min(1,(k-.06)/.2)*(.02+hard*.16);
    const ce=Math.cos(s.el||0),se=Math.sin(s.el||0),tip=new T.Vector3(wx(s.x)-dx*(R+3+fwd)*ce,R+1+up+(R+3+fwd)*se+(s.mc?18*Math.min(1,k*8):0),wz(s.y)-dz*(R+3+fwd)*ce);
    co.visible=true;co.position.copy(tip);co.lookAt(tip.x-dx*100*Math.cos(tilt)*ce,tip.y+9*ce+100*se-100*Math.sin(tilt),tip.z-dz*100*Math.cos(tilt)*ce)}}
  if(showCue){const dx=Math.cos(va),dz=Math.sin(va),pw=mine?pull:(()=>{const p=seatPeer(atirador());return p&&Array.isArray(p.presence.aim)?Math.min(PMAX,+p.presence.aim[1]||0):0})();
    const back=R+3+pw*95+(chalkAnim&&mine?60:0),rx=-dz,rz=dx,sx_=mine?spin.x*R*.55:0,sy_=mine?-spin.y*R*.55:0;
    const ev=kind===0||kind===4?mine?elev:(()=>{const p=seatPeer(atirador());return p&&Array.isArray(p.presence.aim)?Math.max(0,Math.min(EMAX,+p.presence.aim[5]||0)):0})():0,ce=Math.cos(ev),se=Math.sin(ev);
    const tip=new T.Vector3(wx(c.x)-dx*back*ce+rx*sx_,R+sy_+1+back*se,wz(c.y)-dz*back*ce+rz*sx_),co=[cue,cue,cue,cue,gxCue,starW,mageW,cue,iceW,timeW,ptlW,gravW,clnW][kind];co.position.copy(tip);
    co.lookAt(tip.x-dx*100*ce,tip.y+9*ce+100*se,tip.z-dz*100*ce);
    if(kind===2){const f=Math.min(1,pw/PMAX),bd=mine?bend:0;sling.position.set(wx(c.x),R,wz(c.y));sling.lookAt(wx(c.x)-dx*100,R,wz(c.y)-dz*100);slingPose(-bd*40,R+6+f*120)}
    if(kind===1){const f=Math.min(1,pw/PMAX),g=mine&&gunN>=GMAX,pk=mine?Math.max(0,1-(t-pumpT)/180):0;const gt=new T.Vector3(wx(c.x)-dx*(R+1+(chalkAnim&&mine?60:0))+rx*sx_,R+sy_+1,wz(c.y)-dz*(R+1+(chalkAnim&&mine?60:0))+rz*sx_);
      gun.position.copy(gt);gun.lookAt(gt.x-dx*100,gt.y+6,gt.z-dz*100);gunRod.position.z=f*45;gunHandle.position.z=150+70*f+Math.sin(pk*Math.PI)*35;const sw=f*f*(g?.006:.003);gunBody.rotation.set(Math.sin(t/61)*sw,Math.sin(t/47)*sw,0)}}
  {const on=mine&&!anim&&!c.in&&drag!=='place'&&cueKind===5&&poder[5]===2;pathLine.visible=on;if(on){const k=[aim.toFixed(3),c.x|0,c.y|0,pull.toFixed(1)].join();if(k!==pathKey&&t-pathAt>80){pathKey=k;pathAt=t;starPath(B,c,aim,pull)}}}
  if(mageW.visible){const z=mine&&poder[6]===1;mageW.userData.orb.color.set(z?'#7fdcff':'#ff7a1a');mageW.userData.orb.emissive.set(z?'#2aa8ff':'#ff5a00')}
  if(!anim)for(let n=0;n<16;n++)if(balls[n].material.transparent){balls[n].material.transparent=false;balls[n].material.opacity=1}
  balls[0].material.emissive.set(anim&&anim.log.fire&&!anim.log.first?'#ff4a00':anim&&anim.log.fire?'#7a2000':'#000000');
  if(anim&&anim.log.zaps.length>anim.zi){for(;anim.zi<anim.log.zaps.length;anim.zi++){const[x,y]=anim.log.zaps[anim.zi],A=anim.B.find(b=>b.n===x),K=anim.B.find(b=>b.n===y);if(A&&K){zapLine(A.x,A.y,K.x,K.y);snd('zap',0,A.x,A.y)}else if(A)snd('magic',0,A.x,A.y)}}
  for(const b of(anim?anim.B:[]))if(balls[b.n])balls[b.n].material.opacity=b.ghost?.25:1,balls[b.n].material.transparent=!!b.ghost;
  {const L=anim&&anim.log.icep||[];iceDots.count=L.length;const M=new T.Matrix4(),Q=new T.Quaternion().setFromEuler(new T.Euler(-Math.PI/2,0,0)),S1=new T.Vector3(1,1,1);L.forEach((q,i)=>{M.compose(new T.Vector3(wx(q[0]),.7,wz(q[1])),Q,S1);iceDots.setMatrixAt(i,M)});iceDots.instanceMatrix.needsUpdate=true}
  {const P=anim?anim.log.pt:(mine&&cueKind===10?portals:null);ptlRing.forEach((m,i)=>{const q=P&&P[i];m.visible=!!q;const ar=m.userData.ar;ar.visible=!!q;if(q){m.position.set(wx(q[0]),.8,wz(q[1]));m.rotation.z=t/400*(i?-1:1);ar.position.set(wx(q[0]),.9,wz(q[1]));ar.rotation.z=-(q[2]||0)}})}
  {const g=anim?anim.log.gv:(mine&&cueKind===11?gravP:null);gravRing.visible=g!=null&&(!anim||anim.log.t<2);if(gravRing.visible){gravRing.position.set(wx(PK[g][0]),.8,wz(PK[g][1]));gravRing.rotation.z=t/300}}
  clM.forEach((m,i)=>{const q=anim&&anim.log.cl&&anim.log.cl[i];m.visible=!!(q&&q.a);if(m.visible)m.position.set(wx(q.x),R,wz(q.y))});
  const pos=lineGeo.attributes.position.array;
  if(mine&&!anim&&!c.in&&drag!=='place'){const p=predict(B,c,aim);
    pos.set([wx(c.x),R*.4,wz(c.y),wx(p.x),R*.4,wz(p.y)],0);
    if(p.hit){const nx=p.hit.x-p.x,ny=p.hit.y-p.y,d=Math.hypot(nx,ny)||1;pos.set([wx(p.hit.x),R*.4,wz(p.hit.y),wx(p.hit.x+nx/d*90),R*.4,wz(p.hit.y+ny/d*90)],6)}else pos.fill(0,6);
    lineGeo.attributes.position.needsUpdate=true;guide.visible=true;ghost.visible=true;ghost.position.set(wx(p.x),.9,wz(p.y))}
  else{guide.visible=false;ghost.visible=false}
  {let cl=-1,show=false;if(mine&&on8()){if(!manualCall)call=autoCall(B);cl=call;show=true}
    else if(mode==='online'&&!anim&&atirador()!==mySeat&&st.winner==null){const p=seatPeer(atirador()),a=p&&Array.isArray(p.presence.aim)?p.presence.aim:null;if(a&&a[4]>=0&&a[4]<6){cl=a[4]|0;show=true}}
    rings.forEach((r,i)=>{r.visible=show&&!anim&&(mine||i===cl);r.material.color.set(i===cl?'#5fb0ea':'#ffffff');r.material.opacity=i===cl?.95:.3})}
  handRing.visible=mine&&st.bih&&!c.in;handRing.position.set(wx(c.x),.9,wz(c.y));
  if(chalkAnim){chalkAnim.t+=dt;const k=chalkAnim.t,tip=(gun.visible?gun:cue).visible?(gun.visible?gun:cue).position.clone().add(new T.Vector3(Math.cos(aim)*6,0,Math.sin(aim)*6)):chalkRest.clone().add(new T.Vector3(0,30,0));
    if(k<.25)chalkM.position.lerpVectors(chalkRest,tip,k/.25);else if(k<.8){chalkM.position.copy(tip);chalkM.rotation.set(0,Math.sin(k*40)*.6,Math.PI/2)}else chalkM.position.lerpVectors(tip,chalkRest,Math.min(1,(k-.8)/.25));
    if(k>1.05){chalkAnim=null;chalkM.position.copy(chalkRest);chalkM.rotation.set(0,0,0)}}
  tvTick(t);
  if(pvAv&&pvVis&&((t/33)|0)%2===0){pvAv.rotation.y=Math.sin(t/1400)*.9;pvR.render(pvS,pvCam)}
  cueNow=null;{const L=[cue,gun,null,null,gxCue,starW,mageW,null,iceW,timeW,ptlW,gravW,clnW];for(let i=0;i<L.length;i++)if(L[i]&&L[i].visible){cueNow=L[i];cueNowK=i;break}}
  trailTick(t);voiceTick();updAvatars(t/1000,dt,c,va);if((t|0)%300<20)uiLobby();
  if(shake>0){shake=Math.max(0,shake-dt);const a=shake*14;cam.position.x+=(Math.random()-.5)*a;cam.position.y+=(Math.random()-.5)*a;cam.position.z+=(Math.random()-.5)*a}
  if(++pfN>=90){const ms=(t-pfT)/pfN;pfT=t;pfN=0;if(!OPC.q&&ms>24&&pxR>.75){pxR=Math.max(.75,pxR-.25);rd.setPixelRatio(pxR);resize()}else if(!OPC.q&&!OPC.fps&&ms>30&&pxR<=.75&&rd.shadowMap.enabled){setShadows(false)}}/* PC fraco: primeiro baixa a resolução, depois tira as sombras */
  if(rd.shadowMap.enabled){/* sombra refeita a cada quadro quando bola, taco ou mira mudam; parado, 15 vezes por segundo (gente andando) */
    const sg=anim||strokeFx||charge||rw||fx.length?'':va.toFixed(4)+look.toFixed(3)+pull.toFixed(3)+c.x.toFixed(1)+c.y.toFixed(1)+cueKind+showCue+walking+(drag||'');
    if(!sg||sg!==shSig||++shN>=4){shN=0;rd.shadowMap.needsUpdate=true}shSig=sg}
  contornoTick();posRender();requestAnimationFrame(frame);
}
