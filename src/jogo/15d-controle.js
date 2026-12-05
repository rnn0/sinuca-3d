/* controle (gamepad, layout padrão Xbox/Steam Deck)
   Na mesa: analógico esquerdo mira (LB = mira fina; setas ← → = ajuste mínimo), analógico direito gira a câmera,
   segurar A carrega a força (solta para tacar; no Canhão de mola RT carrega e A dispara) ou RT dá a força pelo gatilho (solta o gatilho para tacar), B cancela,
   X crítico forçado, Y menu de tacos, RB giz (segurar RB + analógico direito = efeito), LT + analógico esquerdo move a
   branca na bola na mão, setas ↑ ↓ inclinam o taco, Select visão de cima, Start menu, R3 centraliza a câmera.
   Em menus e painéis: setas ou analógico escolhem o botão, A aperta, B volta. */
let padOn=false,padPrev=[],padRT=0,padRTmax=0,padRTt=0,padNav=0,padFoco=null,padRBuso=false;
const PADZ=.16,padEixo=v=>Math.abs(v)<PADZ?0:(v-Math.sign(v)*PADZ)/(1-PADZ);
function padLista(){/* o que dá para apertar na tela aberta agora */
  const raiz=$('tkm').classList.contains('on')?$('tkm'):$('menu').classList.contains('on')?$('menu'):$('pages').classList.contains('on')?$('pages'):null;
  if(!raiz)return null;
  return[...raiz.querySelectorAll('button,select,input,summary,a[href],[tabindex]')].filter(el=>{if(el.disabled||el.tabIndex<0)return false;const r=el.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(el).visibility!=='hidden'})}
function padMove(dx,dy){const l=padLista();if(!l||!l.length)return;
  let cur=document.activeElement&&l.includes(document.activeElement)?document.activeElement:null;
  if(!cur){padFoca(l[0]);return}
  if(cur.tagName==='SELECT'&&dx){const n=cur.options.length,i=Math.max(0,Math.min(n-1,cur.selectedIndex+dx));if(i!==cur.selectedIndex){cur.selectedIndex=i;cur.dispatchEvent(new Event('change',{bubbles:true}))}return}
  if(cur.tagName==='INPUT'&&cur.type==='range'&&dx){const st_=+cur.step||1;cur.value=+cur.value+dx*st_*Math.max(1,(+cur.max-+cur.min)/st_/20|0);cur.dispatchEvent(new Event('input',{bubbles:true}));cur.dispatchEvent(new Event('change',{bubbles:true}));return}
  const a=cur.getBoundingClientRect(),ax=a.left+a.width/2,ay=a.top+a.height/2;let best=null,bd=1e9;
  for(const el of l){if(el===cur)continue;const b=el.getBoundingClientRect(),bx=b.left+b.width/2,by=b.top+b.height/2,ex=bx-ax,ey=by-ay;
    const along=ex*dx+ey*dy;if(along<=4)continue;/* quem se sobrepõe na outra direção ganha (ex.: botão largo logo abaixo) */
    const ov=dy?Math.min(a.right,b.right)-Math.max(a.left,b.left):Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);const side=ov>0?0:Math.abs(ex*dy-ey*dx);const d=along+side*2.5;if(d<bd){bd=d;best=el}}
  if(best)padFoca(best)}
function padFoca(el){padFoco=el;el.focus({preventScroll:true});el.scrollIntoView({block:'nearest'});document.body.classList.add('pad')}
function padBotao(i,b){/* i = índice padrão do Gamepad API */
  const pages=$('pages').classList.contains('on'),lista=padLista();
  if(lista){if(i===0){const el=document.activeElement;if(el&&lista.includes(el)){if(el.tagName==='SELECT'){el.selectedIndex=(el.selectedIndex+1)%el.options.length;el.dispatchEvent(new Event('change',{bubbles:true}))}else if(el.type==='checkbox'){el.click()}else el.click()}else padMove(0,1)}
    else if(i===1||i===9){if(pages&&i===1)pagesOff();else if($('tkm').classList.contains('on'))tkMenu(false);else if(menuOn()&&!$('m-x').classList.contains('hide'))openMenu(false)}
    else if(i===12)padMove(0,-1);else if(i===13)padMove(0,1);else if(i===14)padMove(-1,0);else if(i===15)padMove(1,0);
    else if(i===3&&$('tkm').classList.contains('on'))tkMenu(false);
    return}
  if(i===9){openMenu(true);return}
  if(freeCam||walking){if(i===1){if(walking)toggleWalk();else toggleFree()}return}
  if(i===0){if(cueKind===1)fireGun();else startCharge()}
  else if(i===1){charge=null;endStroke(false);pull=0;padRTmax=0;padRT=-1}
  else if(i===2)toggleForce();
  else if(i===3)tkMenu(true);
  else if(i===8)$('vw').click();
  else if(i===11){look=0;pitch=.3}
  else if(i===12){if(canAct())setElev(elev+5*Math.PI/180)}
  else if(i===13){if(canAct())setElev(elev-5*Math.PI/180)}
  else if(i===5)padRBuso=false}
function padSolta(i){if(padLista())return;
  if(i===0)release();
  else if(i===5&&!padRBuso)applyChalk()}
function padTick(t){const gp=[...(navigator.getGamepads?navigator.getGamepads():[])].find(g=>g&&g.connected);
  if(!gp){padOn=false;return}
  if(!padOn){padOn=true;padPrev=gp.buttons.map(b=>b.pressed);setToast('Controle conectado.')}
  const bt=gp.buttons.map(b=>b.pressed),ax=gp.axes.map(padEixo),dt=Math.min(.05,(t-(padTick.t||t))/1000);padTick.t=t;
  for(let i=0;i<bt.length;i++){if(bt[i]&&!padPrev[i])padBotao(i,gp.buttons[i]);else if(!bt[i]&&padPrev[i])padSolta(i)}
  padPrev=bt;
  const lx=ax[0]||0,ly=ax[1]||0,rx=ax[2]||0,ry=ax[3]||0;
  if(padLista()){/* analógico esquerdo também navega no menu */
    if(Math.hypot(lx,ly)>.5){if(t>padNav){padNav=t+220;if(Math.abs(lx)>Math.abs(ly))padMove(Math.sign(lx),0);else padMove(0,Math.sign(ly))}}else padNav=0;
    if(Math.abs(ry)>.2){const l=padLista()[0],box=l&&l.closest('.box,#pages');if(box)box.scrollTop+=ry*dt*900}
    return}
  if(walking||freeCam){/* andar/voar: esquerdo anda, direito olha */
    for(const[k,on]of[['w',ly<-.3],['s',ly>.3],['a',lx<-.3],['d',lx>.3]]){if(on)fkeys.add(k);else fkeys.delete(k)}
    if(walking){wyaw+=rx*dt*2.4;wpit=clampN(wpit-ry*dt*1.8,-1.2,1.2)}else{fyaw+=rx*dt*2.4;fpit=clampN(fpit-ry*dt*1.8,-1.5,1.5)}return}
  const lt=gp.buttons[6]?gp.buttons[6].value:0,rt=gp.buttons[7]?gp.buttons[7].value:0,lb=bt[4],rb=bt[5];
  if(canAct()&&lt>.4&&st.bih&&!stroke&&!charge){const c=st.B[0];if(lx||ly){const sp=dt*320,ca=Math.cos(aim+look),sa=Math.sin(aim+look);
      /* empurra a branca na direção da tela (para cima = para onde a câmera olha) */
      const nx=c.x+(-ly*ca-lx*sa)*sp,ny=c.y+(-ly*sa+lx*ca)*sp,[x,y]=placeClamp(nx,ny);if(free(st.B,x,y,c)){c.x=x;c.y=y}}}
  else if(canAct()&&!charge&&!stroke){const f=lb?.12:1;aim+=lx*Math.abs(lx)*dt*1.6*f*OPC.sen/100}
  if(bt[14]&&canAct())aim-=dt*.04*OPC.sen/100;if(bt[15]&&canAct())aim+=dt*.04*OPC.sen/100;
  if(rb&&(rx||ry)){padRBuso=true;let x=spin.x+rx*dt*1.6,y=spin.y+ry*dt*1.6;const d=Math.hypot(x,y);if(d>1){x/=d;y/=d}spin={x,y};drawSpin()}
  else if(!topView){look+=rx*dt*2.2;pitch=Math.max(.08,Math.min(1.35,pitch-ry*dt*1.4))}
  /* força pelo gatilho: segue o RT e taca quando ele volta (usa o maior valor dos últimos 150 ms) */
  if(padRT<0){if(rt<.05)padRT=0}
  else if(cueKind!==1){
    if(rt>.06&&canAct()&&!charge&&!anim&&drag!=='place'){if(!padRT)padRTmax=0;padRT=rt;pull=rt*PMAX;if(rt>=padRTmax||t-padRTt>150){padRTmax=rt;padRTt=t}}
    else if(padRT&&rt<=.06){const p=padRTmax*PMAX;padRT=0;padRTmax=0;if(p>.05&&canAct())shoot(p);else pull=0}}
  else{if(rt>.6&&padRT<.6&&canAct())pump();padRT=rt}}
addEventListener('gamepadconnected',()=>{document.body.classList.add('pad')});
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&e.movementX|e.movementY)document.body.classList.remove('pad')});
