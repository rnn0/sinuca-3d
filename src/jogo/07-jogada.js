/* ---------- jogada ---------- */
const on8=()=>{if(st.mode&&st.mode!=='8')return false;const g=st.groups[st.turn];return!!g&&!st.B.some(b=>b.n>0&&b.n!==8&&!b.in&&grp(b.n)===g)};
function autoCall(B){const e=B.find(b=>b.n===8);if(!e||e.in)return 0;let dx=e.x-B[0].x,dy=e.y-B[0].y;const p=predict(B,B[0],aim);
  if(p.hit&&p.hit.n===8){dx=e.x-p.x;dy=e.y-p.y}const d=Math.hypot(dx,dy)||1;dx/=d;dy/=d;let best=0,bs=1e9;
  PK.forEach((q,i)=>{const vx=q[0]-e.x,vy=q[1]-e.y,along=vx*dx+vy*dy,perp=Math.abs(vx*dy-vy*dx),sc=along>0?perp:1e6+Math.hypot(vx,vy);if(sc<bs){bs=sc;best=i}});return best}
const canAct=()=>!anim&&st.winner==null&&bothHere()&&(mode==='local'?!botTurn():atirador()===mySeat);
function newEx(k,d){return k===8?{icel:1}:k===9?{rw:1}:k===10&&Array.isArray(d.pt)&&d.pt.length===2?{pt:d.pt.map(q=>[Math.max(0,Math.min(W,+q[0]||0)),Math.max(0,Math.min(H,+q[1]||0)),+q[2]||0])}:k===11?{gv:Math.max(0,Math.min(5,d.gv|0))}:k===12?{cl:1}:{}}
function magicEx(k,mo,cd,sl){if(k===6)return mo===1?{zap:1}:{fire:1};if(mo===1)return{seal:1};if(mo===2)return{};cd=cd>=0&&cd<4?cd:0;return{card:cd,cv:cd===0?(sl%2?-.8:.8):0,ice:cd===1,twice:cd===2,sleep:cd===3?Math.max(0,Math.min(15,sl)):0}}
function shoot(p){
  if(!canAct()||p<.02)return;const B=mode==='online'?unpack(pack(st.B)):clone(st.B);/* online: simula do mesmo começo arredondado que o adversário recebe, para ele conseguir conferir */
  const cl=on8()?(call>=0?call:autoCall(B)):-1;
  let a=aim,sxx=spin.x,syy=-spin.y,mc=0;const off=Math.min(1,Math.hypot(spin.x,spin.y));
  const gk=cueKind===1;let gm=1;if(gk){if(!gunN)return;const m=gunMult(gunN);p=Math.min(PMAX,m*PMAX);gm=Math.max(1,m)}
  const sa=!RANK()&&chalkN>=5&&(cueKind===0||cueKind===4);
  const risk=sa||gk||(cueKind>=2&&cueKind!==4)?0:Math.min(.9,(off<.25?0:(off-.25)*Math.pow(1-chalk,1.3)*1.8)+Math.max(0,p-1)*.5*Math.pow(1-chalk,1.5));
  if(Math.random()<risk){mc=1;p*=.25+Math.random()*.35;a+=(Math.random()-.5)*.12+(spin.x<0?-.04:.04);sxx=0;syy=0;setToast('Falhou o taco! Faltou giz.')}
  else if(gk){sxx*=.6;syy*=.6;a+=(Math.random()-.5)*.005*p}
  else if(cueKind>=2&&cueKind!==4){sxx=syy=0}
  else{const eff=.55+.45*chalk;sxx*=eff;syy*=eff;if(sa){sxx*=2;syy*=2}}
  let ex={cv:cueKind===2?bend:0,air:0},mo=0,cd=-1,sl=0;
  if(cueKind===5||cueKind===6){mo=poder[cueKind];if(cueKind===5&&mo===0){cd=Math.floor(Math.random()*4);if(cd===0)sl=Math.random()<.5?1:2;if(cd===3){const g=st.groups[1-st.turn],cs=B.filter(b=>b.n>0&&b.n!==8&&!b.in&&(!g||grp(b.n)===g));const z=cs[Math.floor(Math.random()*cs.length)];sl=z?z.n:0}}ex={...ex,...magicEx(cueKind,mo,cd,sl)}}
  if(sa)ex.cv=Math.max(-1,Math.min(1,sxx*.9));chalkN=0;
  if(cocaN>0&&!RANK()){cocaN--;ex.ck=1}
  ex.hit=-1;if(cueKind===0||cueKind===4)ex.el=Math.round(elev*1000)/1000;
  const nd={pt:portals.length===2?portals:null,gv:gravP};ex={...ex,...newEx(cueKind,nd)};if(cueKind===9){if(rwBlock)ex.rw=0;rwBlock=false}
  if(cueKind===0||cueKind===4)chalk=Math.max(0,chalk-(.2+.35*off));
  let crit=0;if(!mc&&p>1){if(forceCrit){crit=2.1;forceCrit=false}else if(!RANK()&&Math.random()<.25+bebado*.06)crit=3}/* no ranqueado só vale o crítico forçado */
  if(mode==='online')send('shot',{seq:st.seq,start:pack(B),a,p,sx:sxx,sy:syy,c:cl,mc,crit,k:cueKind,g:gk?gunN:0,cv:ex.cv,air:ex.air,mo,cd,sl,pt:nd.pt,gv:nd.gv,sa:sa?1:0,ck:ex.ck?1:0,el:ex.el?Math.round(ex.el*1000)/1000:0,hit:ex.hit,shk:ex.shk||0,sd:ex.sd||0});
  startShot(B,a,p,sxx,syy,true,cl,mc,crit,cueKind,gm*(ex.ck?1.12:1),ex);gunN=0;bend=0;if(cueKind===4){gxOk=false;setCue(prevKind)}pull=0;drag=null;charge=null;stroke=false;ui();
}
function doRewind(remote){if(!anim||(!remote&&(!anim.local||!anim.rw)))return;if(!remote){rwBlock=true;if(mode==='online')send('rew',{seq:st.seq})}rw={h:anim.hist,i:anim.hist.length-1};anim=null;strokeFx=null;snd('magic',0);banner('VOLTOU NO TEMPO!','mire de novo · o próximo não volta');ui()}
function finish(){
  const a=anim;anim=null;
  if(a.local){const prev=st;st=judge(prev,a.B,a.log);st.seq=prev.seq+1;if(st.dup&&st.turn!==prev.turn){st.ord=[...(prev.ord||[0,0])];st.ord[prev.turn]^=1}if(mode==='local'&&treino)treinoFix();sendState();if(prev.winner==null&&st.winner!=null)saveMatch(seatName(st.winner),seatName(1-st.winner),true).then(()=>{if(RANK())setTimeout(()=>showEloResult(6),1500)})}
  else{confereFim(a);st={...st,B:clone(a.B)};if(pending){const p=pending;pending=null;aplicaEstado(p)}}
  call=-1;manualCall=false;
  spin={x:0,y:0};look=0;drawSpin();setElev(0);ui();
}
function newGame(){const loser=mode==='local'&&treino?0:st.winner==null?0:1-st.winner;st=fresh(loser,st.seq+1,RANK()?'8':st.mode);st.msg=`${nick(loser)} abre.`;sendState();ui()}

