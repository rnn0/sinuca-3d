/* ---------- física ---------- */
function free(B,x,y,skip){return B.every(b=>b===skip||b.in||(b.x-x)**2+(b.y-y)**2>=4*R*R)}
function step(B,dt,log){
  log.t=(log.t||0)+dt;const c0=B[0];
  if(log.air&&!log.landed&&log.t>=log.air){log.landed=true;c0.vx*=.7;c0.vy*=.7}
  if(log.gv!=null&&log.t<2){const q=PK[log.gv];for(const b of B){if(b.in||b.ghost)continue;const dx=q[0]-b.x,dy=q[1]-b.y,d=Math.hypot(dx,dy)||1;if(d<650){b.vx=(b.vx||0)+dx/d*420*dt;b.vy=(b.vy||0)+dy/d*420*dt}}}
  if(log.pt){const P=log.pt;for(const b of B){if(b.in)continue;if(b.pc>0){b.pc-=dt;continue}for(let i=0;i<2;i++){const A=P[i],Z=P[1-i];if((b.x-A[0])**2+(b.y-A[1])**2<22*22){const sp=Math.hypot(b.vx||0,b.vy||0);if(sp<1)continue;const ex_=Math.cos(Z[2]||0),ey_=Math.sin(Z[2]||0);b.x=Z[0]+ex_*26;b.y=Z[1]+ey_*26;b.vx=ex_*sp;b.vy=ey_*sp;b.pc=.25;log.ptn=(log.ptn||0)+1;snd('magic',0,b.x,b.y);break}}}}
  if(log.icel&&!c0.in){const L=log.icep,lp=L[L.length-1];if(!lp||(c0.x-lp[0])**2+(c0.y-lp[1])**2>400)L.length<220&&(c0.vx||c0.vy)&&L.push([c0.x,c0.y]);
    for(const b of B){if(b.in||b.n===0||b.frz||(b.fc|0)>=2||!(b.vx||b.vy))continue;for(const q of L)if((b.x-q[0])**2+(b.y-q[1])**2<(R+6)**2){b.frz=true;b.fc=(b.fc|0)+1;break}}}
  if(log.cl)for(const q of log.cl){if(!q.a)continue;const sp=Math.hypot(q.vx,q.vy),ns=sp-FR*dt;if(ns<=3){q.a=0;continue}q.vx*=ns/sp;q.vy*=ns/sp;q.x+=q.vx*dt;q.y+=q.vy*dt;
    if(q.x<R||q.x>W-R){q.vx*=-EC;q.vy*=EC;q.x=Math.max(R,Math.min(W-R,q.x))}if(q.y<R||q.y>H-R){q.vy*=-EC;q.vx*=EC;q.y=Math.max(R,Math.min(H-R,q.y))}
    for(const b of B){if(b.in||b.n===0||b.ghost)continue;const dx=b.x-q.x,dy=b.y-q.y,d2=dx*dx+dy*dy;if(d2>=4*R*R)continue;const d=Math.sqrt(d2)||1,nx=dx/d,ny=dy/d,vn=(q.vx-(b.vx||0))*nx+(q.vy-(b.vy||0))*ny;if(vn>0){const im=vn*(1+EB)/2;b.vx=(b.vx||0)+im*nx;b.vy=(b.vy||0)+im*ny;snd('ball',vn,b.x,b.y)}q.a=0;log.zaps.push([b.n,-1]);break}}
  if(log.shk>0&&log.t>=log.shk&&(log.shp|0)<6&&log.t>=log.shk+(log.shp|0)*.25){const k=log.shp=(log.shp|0)+1,rn=i=>{const v=Math.sin(i*12.9898+log.sd*78.233+k*37.719)*43758.5453;return v-Math.floor(v)};
    for(const b of B){if(b.in||b.ghost)continue;const a=rn(b.n)*6.283,m=40+rn(b.n+20)*50;b.vx=(b.vx||0)+Math.cos(a)*m;b.vy=(b.vy||0)+Math.sin(a)*m;
      if(b.n!==0&&b.n!==8){const q=PK.reduce((m_,q)=>Math.hypot(q[0]-b.x,q[1]-b.y)<Math.hypot(m_[0]-b.x,m_[1]-b.y)?q:m_);if(Math.hypot(q[0]-b.x,q[1]-b.y)<3.2*R){b.x=q[0];b.y=q[1];log.shkDrop=(log.shkDrop||0)+1}}}}
  if(log.twice&&!log.twDone&&log.t>=.6&&!c0.in){log.twDone=true;c0.vx+=log.dx*log.v0*.6;c0.vy+=log.dy*log.v0*.6}
  if(log.ms&&!c0.in&&(c0.vx||c0.vy)&&!(log.air&&!log.landed)){const r=log.ms*3*Math.exp(-log.t*1.4)*dt,cs=Math.cos(r),sn=Math.sin(r),vx=c0.vx;c0.vx=vx*cs-c0.vy*sn;c0.vy=vx*sn+c0.vy*cs;if(log.first!=null)log.ms*=Math.pow(.02,dt)}/* massé: a curva some conforme o efeito se gasta */
  if(log.cv&&log.first==null&&!log.railed&&(c0.vx||c0.vy)){const r=log.cv*2.2*dt,cs=Math.cos(r),sn=Math.sin(r),vx=c0.vx;c0.vx=vx*cs-c0.vy*sn;c0.vy=vx*sn+c0.vy*cs}
  for(const b of B){if(b.in||(!b.vx&&!b.vy))continue;const sp=Math.hypot(b.vx,b.vy),ns=sp-(b.frz?0:b.slip?FR*.5:b.ice?FR*8:FR)*dt;
    if(ns<=3){b.vx=b.vy=0;if(b.n===0&&log.th&&!log.thDone){log.thDone=true;log.thAt=[b.x,b.y];for(const o of B){if(o.in||o===b)continue;const dx=o.x-b.x,dy=o.y-b.y,d=Math.hypot(dx,dy)||1;if(d<190){const k=900*(1-d/190);o.vx=(o.vx||0)+dx/d*k;o.vy=(o.vy||0)+dy/d*k}}}}else{const k=ns/sp;b.vx*=k;b.vy*=k;b.x+=b.vx*dt;b.y+=b.vy*dt}}
  for(let i=0;i<B.length;i++){const a=B[i];if(a.in)continue;
    for(let j=i+1;j<B.length;j++){const b=B[j];if(b.in)continue;
      const dx=b.x-a.x,dy=b.y-a.y,d2=dx*dx+dy*dy;if(d2>=4*R*R||d2===0)continue;if(a.n===0&&log.air&&!log.landed)continue;if(a.ghost||b.ghost||(a.n===0&&b.burnt))continue;
      if(a.n===0&&log.seal&&log.first==null){b.ghost=true;b.vx=b.vy=0;log.first=b.n;log.zaps.push([b.n,-1]);continue}
      const d=Math.sqrt(d2),nx=dx/d,ny=dy/d,o=(2*R-d)/2,ka=b.sleep?2:a.sleep?0:1;a.x-=nx*o*ka;a.y-=ny*o*ka;b.x+=nx*o*(2-ka);b.y+=ny*o*(2-ka);
      const vn=((a.vx||0)-(b.vx||0))*nx+((a.vy||0)-(b.vy||0))*ny;if(vn<=0)continue;
      if(b.sleep||a.sleep){const q=vn*(1+EB);if(b.sleep){a.vx-=q*nx;a.vy-=q*ny}else{b.vx=(b.vx||0)+q*nx;b.vy=(b.vy||0)+q*ny}snd('ball',vn,(a.x+b.x)/2,(a.y+b.y)/2);if(a.n===0&&log.first==null)log.first=b.n;continue}
      if(a.n===0&&log.fire&&log.first==null){b.vx=(b.vx||0)+vn*nx;b.vy=(b.vy||0)+vn*ny;b.burnt=true;log.first=b.n;snd('ball',vn,b.x,b.y);continue}
      const cueV=a.n===0?Math.hypot(a.vx||0,a.vy||0):0;
      a.frz=b.frz=false;const im=vn*(1+EB)/2;a.vx=(a.vx||0)-im*nx;a.vy=(a.vy||0)-im*ny;b.vx=(b.vx||0)+im*nx;b.vy=(b.vy||0)+im*ny;
      {/* throw: o atrito entre as bolas desvia um pouco a bola atingida (corte e efeito lateral) */const vt=((a.vx||0)-(b.vx||0))*-ny+((a.vy||0)-(b.vy||0))*nx-(a.n===0&&log.first==null?(log.sx||0)*cueV*.3:0),mu=.01+.08*Math.exp(-vn/900),dt_=Math.sign(vt)*Math.min(mu*im,Math.abs(vt)/7);if(dt_){a.vx-=-ny*dt_;a.vy-=nx*dt_;b.vx+=-ny*dt_;b.vy+=nx*dt_}}snd('ball',vn,(a.x+b.x)/2,(a.y+b.y)/2);
      if(a.n===0&&log.zap){let k=null,kd=1e9;for(const o of B){if(o.in||o===a||o===b||o.ghost)continue;const dd=(o.x-b.x)**2+(o.y-b.y)**2;if(dd<kd){kd=dd;k=o}}
        if(k){const dd=Math.sqrt(kd)||1;k.vx=(k.vx||0)+(k.x-b.x)/dd*vn*.5;k.vy=(k.vy||0)+(k.y-b.y)/dd*vn*.5;log.zaps.push([b.n,k.n])}}
      if(a.n===0&&log.ice&&log.first==null)b.ice=true;
      if(a.n===0&&log.gx&&!b.slip){b.slip=true;log.hits=(log.hits||0)+1}
      if(a.n===0&&log.first==null){log.first=b.n;
        if(log.sy){a.vx+=log.dx*log.sy*cueV*.6;a.vy+=log.dy*log.sy*cueV*.6}}}}
  for(const b of B){if(b.in)continue;
    for(const[x1,y1,x2,y2]of segs){const ex=x2-x1,ey=y2-y1,l2=ex*ex+ey*ey;let t=((b.x-x1)*ex+(b.y-y1)*ey)/l2;t=t<0?0:t>1?1:t;
      const px=x1+ex*t,py=y1+ey*t,dx=b.x-px,dy=b.y-py,d2=dx*dx+dy*dy;if(d2>=R*R||d2===0)continue;
      const d=Math.sqrt(d2),nx=dx/d,ny=dy/d;b.x=px+nx*R;b.y=py+ny*R;const vn=(b.vx||0)*nx+(b.vy||0)*ny;if(vn>=0)continue;
      b.frz=false;{/* tabela: bate forte perde mais; o atrito tira um pouco do deslize */const en=.88-.18*Math.min(1,-vn/1800),tx=b.vx-vn*nx,ty=b.vy-vn*ny;b.vx=tx*.95-vn*en*nx;b.vy=ty*.95-vn*en*ny}snd('rail',-vn,b.x,b.y);if(log.first!=null)log.rail=true;
      if(b.n===0&&!log.railed){log.railed=true;if(log.sx){b.vx+=-ny*log.sx*vn*.35;b.vy+=nx*log.sx*vn*.35}}}
    const th=R*.8;if(b.x<-th||b.x>W+th||b.y<-th||b.y>H+th){b.in=true;b.vx=b.vy=0;log.pocketed.push(b.n);if(b.n===0)log.scratch=true;
      let p=PK[0],pi=0,bd=1e9;PK.forEach((q,i)=>{const dd=(q[0]-b.x)**2+(q[1]-b.y)**2;if(dd<bd){bd=dd;p=q;pi=i}});log.where[b.n]=pi;snd('pocket',0,b.x,b.y);if(!quietSim)fx.push({n:b.n,x:b.x,y:b.y,px:p[0],py:p[1],t:0})}}
}
const moving=B=>B.some(b=>!b.in&&(b.vx||b.vy));
function startShot(B,a,p,sx,sy,local,call=-1,mc=0,crit=0,kind=0,gm=1,ex={}){
  let v=(60+p*(VMAX-60))*(crit||1)*gm;const c=B[0];
  {const el=Math.max(0,Math.min(EMAX,+ex.el||0));if(el>.02&&!mc){const se=Math.sin(el),vz=v*se*.3;v*=1-.35*se;/* taco inclinado: parte da força vai para a mesa */
    if(el>=.35&&vz>=150&&Math.abs(sx)<.3){ex.air=2*vz/4630;ex.ah=Math.max(2.4*R,vz*vz/9260)}/* pulo: a branca quica na ardósia e voa por cima das bolas */
    if(Math.abs(sx)>.05)ex.ms=sx*Math.pow(se,1.5)*1.8}}/* massé: efeito lateral com o taco inclinado faz a branca curvar */snd(mc?'miscue':['cue','gun','sling','cue','cue','magic',ex.fire?'fire':'zap','cue','magic','magic','magic','magic','magic'][kind]||'cue',crit?p+.6:p,c.x,c.y);if(crit){snd('crit',crit,c.x,c.y);showCrit(crit)}c.vx=Math.cos(a)*v;c.vy=Math.sin(a)*v;
  anim={B,local,acc:0,el:0,hop:crit?(crit>=3?2.2:crit>=2?1.7:1.3):p>1.06&&!mc?Math.min(1,(p-1.06)/.29):0,landed:false,log:{first:null,pocketed:[],scratch:false,rail:false,railed:false,dx:Math.cos(a),dy:Math.sin(a),sx,sy,call,where:{},cv:ex.cv||0,ms:ex.ms||0,air:ex.air||0,ah:ex.ah||0,gx:kind===4,ice:!!ex.ice,twice:!!ex.twice,seal:!!ex.seal,fire:!!ex.fire,zap:!!ex.zap,v0:v,zaps:[],th:!!ex.th,icel:!!ex.icel,icep:[],gv:ex.gv>=0&&ex.gv<6?ex.gv:null,pt:ex.pt||null,cl:ex.cl?[-1,1].map(k=>{const b=a+k*.26;return{x:c.x,y:c.y,vx:Math.cos(b)*v,vy:Math.sin(b)*v,a:1}}):null}};anim.rw=!!ex.rw;anim.hist=[];anim.hit=ex.hit>=0?ex.hit:-1;anim.log.shk=ex.shk>0?ex.shk:0;anim.log.sd=ex.sd||0;anim.zi=0;if(ex.sleep>0){const z=B.find(b=>b.n===ex.sleep&&!b.in);if(z)z.sleep=true}if(ex.card>=0&&CARTAS[ex.card])banner('CARTA: '+CARTAS[ex.card][0],CARTAS[ex.card][1]+(ex.card===3&&ex.sleep>0?' (bola '+ex.sleep+')':''));if(ex.air)anim.hop=0;anim.gh=0;
  anim.p=p;anim.crit=crit;if(gm>1)anim.hop=Math.max(anim.hop,Math.min(3,.6+gm*.25));strokeFx={t:0,a,p:crit?PMAX:p,x:c.x,y:c.y,mc,k:kind,puff:false,gm,el:Math.max(0,Math.min(EMAX,+ex.el||0))};trailNew=true;if(p>1)shake=.35*Math.min(1,(p-.95)/.4);if(crit)shake=crit>=3?1.1:.75;if(gm>1)shake=Math.max(shake,Math.min(1.2,gm*.12));
}
let strokeFx=null,shake=0,trailNew=false,forceCrit=false;
function showCrit(m){banner(m>=3?'CRÍTICO! 3x':'CRÍTICO FORÇADO',m>=3?'triplo de força':'2,1x de força')}
function banner(a,b){const e=document.getElementById('crit');if(!e)return;e.firstChild.textContent=a;e.querySelector('small').textContent=b;e.classList.remove('on');void e.offsetWidth;e.classList.add('on');setTimeout(()=>e.classList.remove('on'),1700)}
const clone=B=>B.map(b=>({n:b.n,x:b.x,y:b.y,in:b.in}));
const pack=B=>B.map(b=>[b.n,Math.round(b.x*100)/100,Math.round(b.y*100)/100,b.in?1:0]);
const unpack=A=>Array.isArray(A)&&A.length===16?A.map(r=>({n:+r[0]|0,x:+r[1]||0,y:+r[2]||0,in:!!r[3]})):null;


