{
const W=1200,H=600,R=11.5,CG=32,SG=25,STEP=1/900,PMAX=1.35,FR=276,VMAX=2280,EB=.95,EC=.86;
const COL={1:'#f2c230',2:'#1f4fc4',3:'#d12a2a',4:'#5d2d8c',5:'#f0761b',6:'#14804a',7:'#7d1f24',8:'#141414'};
const SBC={1:'#c41d1d',2:'#f2c230',3:'#14804a',4:'#6b3a1e',5:'#1f4fc4',6:'#ee82b0',7:'#141414'};/* sinuca brasileira: cores e valores de 1 a 7 */
const col=(n,md)=>(md||(typeof st!=='undefined'&&st?st.mode:'8'))==='sb'&&n<8?SBC[n]:COL[n>8?n-8:n];
const MODOS={'8':'Bola 8','9':'9 bolas','sb':'Sinuca brasileira'};
let gameMode='8';try{const v=localStorage.getItem('sinuca-modo');if(MODOS[v])gameMode=v}catch(e){}
const grp=n=>n<8?'lisas':'listradas';
const ORDER=[1,9,2,10,8,3,11,7,14,4,5,13,15,6,12];
const PK=[[-10,-10],[W/2,-22],[W+10,-10],[-10,H+10],[W/2,H+22],[W+10,H+10]];
const $=id=>document.getElementById(id);
const segs=[];
const S=(a,b,c,d)=>segs.push([a,b,c,d]);
S(CG,0,W/2-SG,0);S(W/2+SG,0,W-CG,0);S(CG,H,W/2-SG,H);S(W/2+SG,H,W-CG,H);S(0,CG,0,H-CG);S(W,CG,W,H-CG);
for(const[cx,cy,sx,sy]of[[0,0,1,1],[W,0,-1,1],[0,H,1,-1],[W,H,-1,-1]]){S(cx+sx*CG,cy,cx+sx*(CG-16),cy-sy*16);S(cx,cy+sy*CG,cx-sx*16,cy+sy*(CG-16))}
for(const[y,sy]of[[0,1],[H,-1]]){S(W/2-SG,y,W/2-SG+3,y-sy*14);S(W/2+SG,y,W/2+SG-3,y-sy*14)}
const SBX=W*.21,SBD=H*.165;/* linha e raio do D da sinuca */
const SBP={1:[W*.75,H*.25],2:[SBX,H/2+SBD],3:[SBX,H/2-SBD],4:[SBX,H/2],5:[W/2,H/2],6:[W*.75,H/2],7:[W*.91,H/2]};
const lowest=B=>B.reduce((m,b)=>!b.in&&b.n>0&&b.n<m?b.n:m,99);
const homeXY=md=>md==='sb'?[SBX-40,H/2]:[W/4,H/2];
function rack(md='8'){
  if(md==='9'){const B=[{n:0,x:W/4,y:H/2,in:false}],ax=W*.75,dx=2*R*Math.cos(Math.PI/6)+.4,rs=[1,2,3,2,1],mid=[2,3,4,5,6,7,8].sort(()=>Math.random()-.5);
    rs.forEach((c,i)=>{for(let j=0;j<c;j++)B.push({n:i===0?1:i===2&&j===1?9:mid.pop(),x:ax+i*dx,y:H/2+(j-(c-1)/2)*(2*R+.4),in:false})});
    for(let n=10;n<16;n++)B.push({n,x:0,y:0,in:true});return B}
  if(md==='sb'){const[hx,hy]=homeXY(md),B=[{n:0,x:hx,y:hy,in:false}];for(let n=1;n<16;n++)B.push(n<8?{n,x:SBP[n][0],y:SBP[n][1],in:false}:{n,x:0,y:0,in:true});return B}
  const B=[{n:0,x:W/4,y:H/2,in:false}];let k=0;const ax=W*.75,dx=2*R*Math.cos(Math.PI/6)+.4;
  for(let i=0;i<5;i++)for(let j=0;j<=i;j++)B.push({n:ORDER[k++],x:ax+i*dx,y:H/2+(j-i/2)*(2*R+.4),in:false});
  return B;
}
function fresh(turn=0,seq=0,md=gameMode){if(!MODOS[md])md='8';return{seq,mode:md,B:rack(md),turn,groups:[null,null],bih:true,brk:md!=='sb',kit:md==='sb',winner:null,msg:'',foul:false,pts:[0,0],sbf:false,fl:[0,0],dup:!!dupla,ord:[0,0]}}
function placeClamp(x,y){if(st.mode==='sb'&&st.kit){x=Math.min(SBX,x);const dx=x-SBX,dy=y-H/2,d=Math.hypot(dx,dy);if(d>SBD){x=SBX+dx/d*SBD;y=H/2+dy/d*SBD}return[Math.max(R,x),y]}return[Math.max(R,Math.min(st.brk||st.kit?W/4:W-R,x)),Math.max(R,Math.min(H-R,y))]}
/* duplas (2x2): assentos 0 e 2 são a dupla A, 1 e 3 a dupla B; st.turn é a dupla da vez e st.ord diz qual dos dois taca.
   A vez passa A1, B1, A2, B2: quando a dupla perde a vez, o próximo dela fica para a volta seguinte. */
let dupla=false;
const jog=s=>s===0||s===1||!!st.dup&&(s===2||s===3);
const atirador=()=>st.dup?st.turn+2*((st.ord&&st.ord[st.turn])|0):st.turn;
const assentos=()=>st.dup?[0,1,2,3]:[0,1];
let st=fresh();
let anim=null,pending=null,fx=[];
let elev=0;const EMAX=1.13;/* elevação do taco (rad): massé e pulo com o taco normal */
let aim=0,pull=0,drag=null,pullStart=null,spin={x:0,y:0},charge=null,look=0;
let standing=false,myCor=-1,autoSeat=true,myLook={b:0,h:0,hc:0,s:1};
try{const v=JSON.parse(localStorage.getItem('sinuca-look')||'null');if(v&&typeof v==="object")myLook=v}catch(e){}
const TOFF=[3,7];/* Marreta e Martelo do Trovão foram tirados do jogo */
let cueKind=0,gunN=0,pumpT=0;const GMAX=15,gunMult=n=>.25*Math.pow(40,(n-1)/(GMAX-1));try{cueKind=+localStorage.getItem('sinuca-taco')|0;if(cueKind===4||cueKind>12||TOFF.includes(cueKind))cueKind=0}catch(e){}
let bend=0,gxOk=false,prevKind=0,wasAct=false,lastGx=0;const TACOS=['Clássico','Canhão de mola','Varal','Marreta','Taco Ensebado','Cajado Estelar','Cajado de Mago','Martelo do Trovão','Lança de Gelo','Cajado do Tempo','Taco Portal','Varinha da Gravidade','Taco Clone'];
let portals=[],gravP=0,rwBlock=false,rw=null,ptrT=null;
const PODERES={5:['Cartas mágicas','Selar','Estrela guia'],6:['Bola de fogo','Raio em cadeia']},CARTAS=[['VENTO','a branca faz curva sozinha'],['GELO','a bola atingida para seco'],['ESPELHO','a tacada sai duas vezes'],['SONO','uma bola do adversário não se mexe']];
let poder={5:0,6:0},quietSim=false;try{const v=JSON.parse(localStorage.getItem('sinuca-poder')||'null');if(v)poder={5:Math.min(2,v[5]|0),6:Math.min(1,v[6]|0)}}catch(e){}
let chalkN=0,bebado=0,cocaN=0,bebT=0;
let call=-1,manualCall=false,stroke=false,chalk=1,chalkAnim=null,toast='',toastUntil=0;
function setToast(s){toast=s;toastUntil=Date.now()+2600;try{ui()}catch(e){}setTimeout(()=>{try{ui()}catch(e){}},2700)}
let mode='local',net=null,room=null,mySeat=null,myPeer=null,seatReady=false;
