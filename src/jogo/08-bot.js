/* ---------- bot e modo treino (só no modo local) ---------- */
let botLvl=0,treino=false,botBusy=false;const BOTN=['','fácil','médio','difícil'];
try{botLvl=Math.min(3,+localStorage.getItem('sinuca-bot')|0)}catch(e){}
function botTurn(){return mode==='local'&&!treino&&botLvl>0&&st.turn===1&&st.winner==null}
function treinoFix(){
  if(st.mode!=='8'){if(st.winner!=null){st.winner=0;st.msg=st.mode==='9'?'A 9 caiu! Treino concluído.':`Mesa limpa com ${st.pts[0]} pontos! Treino concluído.`}
    else st.msg=st.foul?'Treino: falta'+(st.bih?'. Posicione a branca.':'.'):st.msg||'Treino: continue tacando.';st.turn=0;st.fl=[0,0];return}
  if(st.winner!=null){const rest=st.B.some(b=>b.n>0&&b.n!==8&&!b.in);
    if(rest){st.winner=null;spot(st.B,st.B.find(b=>b.n===8),W*.75,H/2);if(st.B[0].in){spot(st.B,st.B[0],W/4,H/2);st.bih=true}st.msg='Treino: a 8 caiu antes da hora e voltou para a marca.'}
    else{st.winner=0;st.msg='Mesa limpa! Treino concluído.'}}
  else st.msg=st.foul?'Treino: falta'+(st.bih?'. Posicione a branca.':'.'):'Treino: continue tacando.';
  st.turn=0;st.groups=[null,null]}
function botSim(B0,a,p,cl){const B=clone(B0),v=60+p*(VMAX-60);B[0].vx=Math.cos(a)*v;B[0].vy=Math.sin(a)*v;
  const log={first:null,pocketed:[],scratch:false,rail:false,railed:false,dx:Math.cos(a),dy:Math.sin(a),sx:0,sy:0,call:cl,where:{},zaps:[],icep:[],v0:v};
  quietSim=true;try{for(let i=0;i<2600&&moving(B);i++)step(B,1/400,log)}finally{quietSim=false}return{B,log}}
function botClear(B,x1,y1,x2,y2,skip){const ex=x2-x1,ey=y2-y1,l2=ex*ex+ey*ey||1;
  return B.every(b=>{if(b.in||skip.includes(b.n))return true;let t=((b.x-x1)*ex+(b.y-y1)*ey)/l2;t=t<0?0:t>1?1:t;return(b.x-x1-ex*t)**2+(b.y-y1-ey*t)**2>=(2*R-.5)**2})}
function botPlan(){
  const B=st.B,me=st.turn,g=st.groups[me],lvl=botLvl,c=B[0];
  if(st.brk){const y=H/2+(Math.random()-.5)*60;return{cx:W/4,cy:y,a:Math.atan2(H/2-y,W*.75-W/4)+(Math.random()-.5)*.01,p:PMAX*.92,call:-1}}
  const left=g?B.filter(b=>b.n>0&&b.n!==8&&!b.in&&grp(b.n)===g).length:-1;
  let tg=st.mode==='9'||st.mode==='sb'&&!st.sbf?B.filter(b=>!b.in&&b.n===lowest(B)):st.mode==='sb'?B.filter(b=>!b.in&&b.n>0):B.filter(b=>!b.in&&b.n>0&&(g?(left===0?b.n===8:b.n!==8&&grp(b.n)===g):b.n!==8));if(!tg.length)tg=B.filter(b=>!b.in&&b.n===8);
  const poss=[],okP=(x,y)=>{const[px,py]=placeClamp(x,y);return Math.abs(px-x)<.01&&Math.abs(py-y)<.01&&y>=R&&y<=H-R};
  if(st.bih){for(const t of tg)for(const q of PK){const dx=q[0]-t.x,dy=q[1]-t.y,d=Math.hypot(dx,dy)||1;for(const k of[60,150,260]){const x=t.x-dx/d*(2*R+k),y=t.y-dy/d*(2*R+k);if(okP(x,y)&&free(B,x,y,c))poss.push([x,y])}}
    const[hx,hy]=homeXY(st.mode);if(free(B,hx,hy,c))poss.push([hx,hy]);if(st.mode==='sb'&&st.kit)for(let i=0;i<8;i++){const a=Math.PI/2+i*Math.PI/7,x=SBX+Math.cos(a)*SBD*.8,y=H/2+Math.sin(a)*SBD*.8;if(free(B,x,y,c))poss.push([x,y])}}
  else poss.push([c.x,c.y]);
  const cand=[];
  for(const[cx,cy]of poss)for(const t of tg)PK.forEach((q,qi)=>{
    const dx=q[0]-t.x,dy=q[1]-t.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,gx=t.x-ux*2*R,gy=t.y-uy*2*R,ax=gx-cx,ay=gy-cy,ad=Math.hypot(ax,ay)||1,cs=(ax*ux+ay*uy)/ad;
    if(cs<.25)return;if(!botClear(B,cx,cy,gx,gy,[0,t.n])||!botClear(B,t.x,t.y,q[0],q[1],[0,t.n]))return;
    cand.push({cx,cy,a:Math.atan2(ay,ax),call:t.n===8?qi:-1,sc:cs/(1+(ad+d)/900)})});
  cand.sort((u,v)=>v.sc-u.sc);
  const N=[0,5,10,16][lvl],PW=lvl>=3?[.4,.6,.8,1]:[.5,.8,1];let best=null;
  for(const k of cand.slice(0,N))for(const p of PW){const B0=clone(B);B0[0].x=k.cx;B0[0].y=k.cy;
    const r=botSim(B0,k.a,p,k.call),s=judge({...st,B:B0},r.B,r.log);
    let sc=s.winner===me?1000:s.winner!=null?-1000:s.turn===me?100+r.log.pocketed.length*10:s.foul?-60:0;if(st.mode==='sb')sc+=((s.pts[me]-st.pts[me])-(s.pts[1-me]-st.pts[1-me]))*12;sc+=k.sc*5-p*2;
    if(!best||sc>best.sc)best={...k,p,sc}}
  if(!best){const t=tg.reduce((m,b)=>Math.hypot(b.x-c.x,b.y-c.y)<Math.hypot(m.x-c.x,m.y-c.y)?b:m,tg[0]);
    const[cx,cy]=st.bih&&poss.length?poss[poss.length-1]:[c.x,c.y];best={cx,cy,a:Math.atan2(t.y-cy,t.x-cx),p:.55,call:t.n===8?0:-1}}
  best.a+=(Math.random()-.5)*2*[0,.03,.012,.004][lvl];
  if(!st.bih){best.cx=null}return best}
function botTick(){
  if(!botTurn()||anim||botBusy)return;botBusy=true;const seq=st.seq;
  setTimeout(()=>{if(!botTurn()||anim||st.seq!==seq){botBusy=false;return}const pl=botPlan();
    if(pl.cx!=null){st.B[0].x=pl.cx;st.B[0].y=pl.cy;st.B[0].in=false}aim=pl.a;ui();
    setTimeout(()=>{botBusy=false;if(!botTurn()||anim||st.seq!==seq)return;startShot(clone(st.B),pl.a,pl.p,0,0,true,pl.call);ui()},900)},700)}
function uiBot(){$('bot').textContent='Adversário: '+(botLvl?'bot '+BOTN[botLvl]:'pessoa');$('tr').setAttribute('aria-pressed',treino);$('tr').textContent=treino?'Treino: ligado':'Treino';
  $('bot').hidden=$('tr').hidden=mode!=='local';$('bot').disabled=treino}

