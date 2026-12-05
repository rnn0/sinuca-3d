/* câmera */
let topView=false,pitch=.3,dist=340,camPos=new T.Vector3(-900,260,0),camLook=new T.Vector3(0,0,0),portrait=false;
function resize(){const w=game.clientWidth,h=game.clientHeight;rd.setSize(w,h,false);cam.aspect=w/h;portrait=w<h;cam.updateProjectionMatrix()}
const ro=new ResizeObserver(resize);ro.observe(game);
new ResizeObserver(()=>document.documentElement.style.setProperty('--ctlh',document.querySelector('.ctl').offsetHeight+'px')).observe(document.querySelector('.ctl'));
const up3=new T.Vector3(0,1,0);
function setFov(f){if(Math.abs(cam.fov-f)>.01){cam.fov=f;cam.updateProjectionMatrix()}}
function camTarget(c,a){
  if(topView){const a_=cam.aspect,lw=W+330,lh=H+330,h=600,tf=portrait?Math.max(lh/(2*h*a_),lw/(2*h)):Math.max(lw/(2*h*a_),lh/(2*h));
    setFov(Math.min(110,Math.atan(tf)*360/Math.PI));return[new T.Vector3(0,h,.01),new T.Vector3(0,0,0)]}
  const dx=Math.cos(a),dz=Math.sin(a),cx_=wx(c.x),cz=wz(c.y),pt=elev>.05&&canAct()?Math.max(pitch,Math.min(1.35,elev+.4)):pitch;
  let d=dist;const P=k=>new T.Vector3(cx_-dx*k*Math.cos(pt),R+k*Math.sin(pt)+6,cz-dz*k*Math.cos(pt));let p=P(d);
  if(p.y>LAMPY&&Math.abs(p.x)<LAMPX&&Math.abs(p.z)<LAMPZ){d=Math.max(60,(LAMPY-R-6)/Math.sin(pt));p=P(d)}/* câmera alta não entra na cúpula da luminária: chega mais perto no mesmo ângulo */
  return[p,new T.Vector3(cx_+dx*90,R,cz+dz*90)];
}

/* avatares */
const CORES=['#2f6fc4','#c4161c','#f2c230','#1f8a4c','#e86a1c','#7a3fb0'],PELES=['#e6bf98','#c8946a','#9a6a46','#6b4630'];
const SPEC=[[-1300,-760],[-900,-760],[-500,-760],[-100,-760],[1100,-650],[1500,-520],[-1750,450],[-1750,50],[-1750,-350]];
const hashS=s=>{let h=7;for(const ch of String(s))h=(h*31+ch.charCodeAt(0))>>>0;return h};
const avs=new Map();let shootSpot=null;
const WAIT=[{x:-550,y:-270},{x:1550,y:770},{x:-550,y:870},{x:1550,y:-170}];/* 2 e 3: duplas */
const HCOR=['#1d1410','#5a3620','#d8b25a','#a3431f','#b8b4ad','#2f6fc4','#e06aa8'],HNOMES=['Curto','Raspado','Moicano','Black power','Comprido','Rabo de cavalo','Coque','Careca','Boné','Chanel','Topete','Espetado','Maria-chiquinha','Tranças','Dreads','Cacheado','Repartido de lado'],HALTO=[3,6,8,10,11,15];
const PELES2=['#f1caa5','#e0b48c','#c8946a','#9a6a46','#6b4630'];
// skins gratuitas (inspiradas em estilos de gênero, nada de personagem): a cor do time continua na camisa/gravata
const TOPS=[{n:'Camiseta'},{n:'Regata',arm:'skin'},{n:'Manga longa',fore:'shirt'},{n:'Listrada',st:1},{n:'Moletom',fore:'shirt',hood:1},
  {n:'Jaqueta',over:'#2a2522'},{n:'Jaqueta de cadete',over:'#a0784a',len:-.3,straps:'#3a2a1c'},{n:'Manto de mago',over:'#1e1a2e',len:1,hood:1},
  {n:'Haori',over:'#3d5a80',len:.45},{n:'Uniforme escolar',body:'#15161c',collar:1,line:'#d8b25a'},{n:'Sobretudo de caçador',over:'#3c4436',len:1},
  {n:'Kimono de treino',body:'#f2efe6',fore:'skin',belt:'#141418'},{n:'Colete tático',over:'#4b5235',vest:1},{n:'Camisa e gravata',body:'#f4f4f0',tie:1},
  {n:'Terno',over:'#22252e',body:'#f4f4f0',tie:1},{n:'Sobretudo de gangue',over:'#ece8de',len:1.2}],
  CALCAS=[['Jeans','#2b3a55'],['Preta','#1c1c20'],['Cáqui','#a48a5e'],['Moletom','#7d8088'],['Bermuda jeans','#3b5a86','s'],['Bermuda de praia','#16a39a','s'],
    ['Calça de cadete','#e6dcc4'],['Hakama','#2a2f45','w'],['Cargo','#5b6142'],['Calça de kimono','#f2efe6'],['Social cinza','#4a4d55'],['Vermelha','#8e2228']],
  CHAPEUS=[['Nada'],['Boné','#c4161c'],['Chapéu de palha','#d9bf72'],['Gorro','#8a2c3a'],['Chapéu de caubói','#6b4426'],['Bandana','#c4161c'],['Cartola','#141418'],
    ['Faixa na testa','#c4161c'],['Chapéu de mago','#2a1f4d'],['Chifres','#b3262c'],['Orelhas de gato'],['Máscara de raposa','#f4f1ea'],['Óculos de aviador','#3a2a1c'],['Capuz','#3a3f4a'],['Fones de ouvido','#1a1a1a']],
  LUVAS=[['Sem luva'],['Luva de sinuca','#141418'],['Couro','#6b4426'],['Branca','#f0f0ea'],['Lã vermelha','#b3262c'],['Verde','#1f8a4c'],
    ['Faixas de luta','#e8dcc0','f'],['Manoplas de metal','#9aa3ad','m'],['Luvas de mago','#2a1f4d'],['Braceletes dourados','#d8b25a','r']],
  CALCADOS=[['Tênis','#1a1a1a'],['Tênis branco','#ececec'],['Tênis vermelho','#c4161c'],['Bota','#5a3a22','b'],['Sapato social','#0c0c0c','l'],['Chinelo','#2f6fc4','c'],
    ['Botas de cadete','#6b4426','B'],['Tamanco de madeira','#9a6a3c','g'],['Coturno','#141418','b'],['Tênis neon','#3bf0a0']];
const COBRE=[1,2,3,4,6,8,13];
/* conjuntos inspirados em gêneros de anime (nada de personagem, emblema ou nome): l = peças, x = cores trocadas e acessórios extras.
   'time' usa a cor da camisa do jogador. Versão antiga do jogo ignora k e mostra só as peças. */
const KITS=[{n:'Nenhum'},
  {n:'Shinobi Sombrio',l:{t:11,p:9,c:7,m:6,f:5},x:{bc:'#23283a',pc:'#23283a',cc:'#7d8593',fc:'#23283a',scarf:'time',mask:'#23283a'}},
  {n:'Espadachim do Crepúsculo',l:{t:8,p:7,c:0,m:0,f:7},x:{oc:'#7a2f3a',sword:'#16161a'}},
  {n:'Cadete Explorador',l:{t:6,p:6,c:0,m:2,f:6},x:{cape:'#2c3550'}},
  {n:'Arquimago Errante',l:{t:7,p:1,c:8,m:8,f:3},x:{oc:'#2d4a3e',cc:'#2d4a3e',scarf:'#c9a227'}},
  {n:'Piloto de Mecha',l:{t:9,p:1,c:14,m:3,f:8},x:{bc:'#eef0f2',pc:'#eef0f2',cc:'time',fc:'#e2611c',pads:'time'}},
  {n:'Agente de Terno Preto',l:{t:14,p:1,c:0,m:0,f:4},x:{oc:'#111216',shades:'#0a0a0c'}},
  {n:'Líder da Gangue',l:{t:15,p:1,c:7,m:0,f:4},x:{pc:'#ece8de',cc:'time'}},
  {n:'Monge Lutador',l:{t:11,p:9,c:0,m:6,f:7},x:{bc:'#8e2228',pc:'#2b2b2b',belt:'#d8b25a',scarf:'#d8b25a'}},
  {n:'Andarilho Kitsune',l:{t:10,p:7,c:11,m:2,f:7},x:{oc:'#5a4a3a',scarf:'#d8d2c4',sword:'#3a2a1c'}},
  {n:'Caçador Espacial',l:{t:5,p:8,c:12,m:2,f:8},x:{oc:'#6b2f2f',scarf:'#d8b25a'}},
  {n:'Cavaleiro Rúnico',l:{t:12,p:1,c:0,m:7,f:3},x:{oc:'#5a5f6b',pads:'#9aa3ad',cape:'time'}},
  {n:'Sacerdotisa do Santuário',l:{t:11,p:7,c:0,m:0,f:7},x:{bc:'#f4f1ea',pc:'#b3262c',belt:'#b3262c'}}];
let stripeTx=null;const stripes=()=>{if(stripeTx)return stripeTx;const c=document.createElement('canvas');c.width=4;c.height=64;const g=c.getContext('2d');for(let y=0;y<64;y+=16){g.fillStyle='#fff';g.fillRect(0,y,4,8);g.fillStyle='#3a3a3a';g.fillRect(0,y+8,4,8)}
  stripeTx=new T.CanvasTexture(c);stripeTx.wrapS=stripeTx.wrapT=T.RepeatWrapping;stripeTx.repeat.set(1,3);stripeTx.encoding=T.sRGBEncoding;return stripeTx};
const ci=(v,n,d)=>Number.isInteger(v)&&v>=0&&v<n?v:d;
function readLook(o,d){o=o&&typeof o==='object'?o:{};return{b:ci(o.b,2,d.b),h:ci(o.h,HNOMES.length,d.h),hc:ci(o.hc,7,d.hc),s:ci(o.s,5,d.s),t:ci(o.t,TOPS.length,0),p:ci(o.p,CALCAS.length,0),c:ci(o.c,CHAPEUS.length,0),m:ci(o.m,LUVAS.length,0),f:ci(o.f,CALCADOS.length,0),k:ci(o.k,KITS.length,0)}}
const lookKey=l=>[l.b,l.h,l.hc,l.s,l.t|0,l.p|0,l.c|0,l.m|0,l.f|0,l.k|0].join('.');
/* geometria do corpo: peças do mesmo material viram um desenho só (mãos com dedos, cabeça com nariz e orelhas) */
const _M4=new T.Matrix4(),_E=new T.Euler(),_Q=new T.Quaternion(),_V=new T.Vector3();
const xf=(g,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1)=>{const n=g.index?g.toNonIndexed():g;n.applyMatrix4(_M4.compose(_V.set(x,y,z),_Q.setFromEuler(_E.set(rx,ry,rz)),new T.Vector3(sx,sy,sz)));return n};
function mergeG(gs){let n=0;for(const g of gs)n+=g.attributes.position.count;const P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2);let o=0;
  for(const g of gs){P.set(g.attributes.position.array,o*3);N.set(g.attributes.normal.array,o*3);if(g.attributes.uv)U.set(g.attributes.uv.array,o*2);o+=g.attributes.position.count}
  const r=new T.BufferGeometry();r.setAttribute('position',new T.BufferAttribute(P,3));r.setAttribute('normal',new T.BufferAttribute(N,3));r.setAttribute('uv',new T.BufferAttribute(U,2));return r}
// mão: pulso na origem, dedos para -y, palma para +z, polegar do lado s (−1 direita, +1 esquerda); grip = dedos fechados em volta do taco
const HANDS={};function handGeo(F,s,grip){const k=[F,s,grip].join();if(HANDS[k])return HANDS[k];const q=F?.86:1,gs=[];
  const seg=(x,y,z,dir,len,w)=>{const g=new T.BoxGeometry(w*q,len*q,w*q);g.translate(0,-len*q/2,0);const a=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,-1,0),dir.clone().normalize());
    const n=g.toNonIndexed();n.applyMatrix4(_M4.compose(_V.set(x*q,y*q,z*q),a,new T.Vector3(1,1,1)));gs.push(n);return dir.clone().normalize().multiplyScalar(len)};
  gs.push(xf(new T.BoxGeometry(29*q,31*q,11*q),0,-15.5*q,0));
  const a=grip?1.35:.22,b=grip?1.45:.32,d=t=>new T.Vector3(0,-Math.cos(t),Math.sin(t));
  [[-10.5,24],[-3.5,28],[3.5,27],[10.5,21]].forEach(([x,L])=>{const e=seg(x,-30,0,d(a),L*.55,7);seg(x+e.x,-30+e.y,e.z,d(a+b),L*.45,6.4)});
  const td=grip?new T.Vector3(s*.15,-.55,.82):new T.Vector3(s*.55,-.75,.38),e=seg(s*13,-7,2,td,13,8.5);seg(s*13+e.x,-7+e.y,2+e.z,grip?new T.Vector3(-s*.2,-.3,.93):new T.Vector3(s*.25,-.95,.2),11,7.5);
  return HANDS[k]=mergeG(gs)}
// cilindro aberto ou fechado com raio que muda com a altura (tronco e jaqueta seguem a mesma silhueta)
function shaped(h,y0,fn,open,segs=12){const g=open?new T.CylinderGeometry(1,1,h,segs,6,true,open,Math.PI*2-2*open):new T.CylinderGeometry(1,1,h,segs,6),p=g.attributes.position;
  for(let i=0;i<p.count;i++){const y=p.getY(i),r=fn(y+y0),x=p.getX(i),z=p.getZ(i);p.setX(i,x*r);p.setZ(i,z*r)}g.computeVertexNormals();return g}
const lerpP=(P,f)=>{if(f<=P[0][0])return P[0][1];for(let i=1;i<P.length;i++)if(f<=P[i][0]){const[a,ra]=P[i-1],[b,rb]=P[i];return ra+(rb-ra)*(f-a)/(b-a)}return P[P.length-1][1]};
function makeAvatar(id,look,par=scene){
  look=look||{b:0,h:0,hc:0,s:hashS(id)%5};const F=look.b===1,TP=TOPS[look.t|0]||TOPS[0],pt=look.p|0,hat=look.c|0,gl=look.m|0,ft=look.f|0,PK=CALCAS[pt][2],GK=gl?LUVAS[gl][2]:0,FK=CALCADOS[ft][2],KX=(KITS[look.k|0]||KITS[0]).x||{};
  const g=new T.Group(),shirt=std({color:CORES[0],roughness:.8,map:TP.st?stripes():null}),skin=std({color:PELES2[look.s],roughness:.7}),jeans=std({color:KX.pc||(F&&!pt?'#34406a':CALCAS[pt][1]),roughness:.9}),dark=std({color:'#1a1a1a',roughness:.6}),hm=std({color:HCOR[look.hc],roughness:.85,flatShading:true,side:T.DoubleSide});
  const tm=c=>c==='time'?shirt:std({color:c,roughness:.7,side:T.DoubleSide}),shoe=std({color:KX.fc||CALCADOS[ft][1],roughness:FK==='l'?.25:.6}),hatM=hat?(KX.cc==='time'?shirt:(KX.cc||CHAPEUS[hat][1])?std({color:KX.cc||CHAPEUS[hat][1],roughness:.8,side:hat===13?T.DoubleSide:T.FrontSide}):hm):null,
    glove=gl?std({color:KX.gc||LUVAS[gl][1],roughness:GK==='m'?.3:.7,metalness:GK==='m'||GK==='r'?.8:0}):null,
    over=TP.over?std({color:KX.oc||TP.over,roughness:.6,side:T.DoubleSide}):null,bodyM=KX.bc||TP.body?std({color:KX.bc||TP.body,roughness:.8}):shirt;
  const mesh=(geo,m,par)=>{const o=new T.Mesh(geo,m);o.castShadow=true;if(par)par.add(o);return o};
  const cyl=(r1,r2,h,m,open)=>mesh(open?new T.CylinderGeometry(r1,r2,h,12,1,true,open,Math.PI*2-2*open):new T.CylinderGeometry(r1,r2,h,12),m);
  // proporções: pernas um pouco mais longas, tronco mais curto, ombros largos e cintura marcada
  const legH=F?308:322,bodyH=F?212:226,shX=F?47:54,hr=F?41:44,headY=bodyH+(F?55:58),zs=F?.66:.62,thL=legH*.5,shL=legH-thL,
    L1=F?106:116,L2=F?94:102,rB=F?45:54;
  const PROF=F?[[0,48],[.26,39],[.5,41],[.7,45],[.88,42],[1,33]]:[[0,48],[.3,47],[.55,51],[.78,rB],[.9,52],[1,40]],prof=y=>lerpP(PROF,y/bodyH);
  const legs=[],knees=[];for(const s of[-1,1]){const pv=new T.Group();pv.position.set(s*(F?25:28),legH+20,0);g.add(pv);const kn=new T.Group();kn.position.y=-thL;pv.add(kn);
    const r1=F?21:24.5,rk=PK==='w'?(F?26:29):F?15:17,r2=PK==='w'?(F?30:34):F?12:14,sh_=PK==='s';
    const th=cyl(r1+(sh_?2:0),rk+(sh_?3:0),thL+(sh_?0:6),jeans);th.position.y=-thL/2+(sh_?0:3);pv.add(th);
    const sn=cyl(rk-(sh_?1:0),r2,shL+4,sh_?skin:jeans);sn.position.y=-shL/2;kn.add(sn);
    if(FK==='c'||FK==='g'){const h=FK==='g'?16:6;box(F?38:44,h,F?78:86,shoe,0,-shL-20+h/2,14,kn).castShadow=true;box(F?28:32,14,F?62:70,skin,0,-shL-7+(FK==='g'?10:0),12,kn).castShadow=true}
    else{box(F?38:44,22,F?74:82,shoe,0,-shL-9,14,kn).castShadow=true;if(FK==='b'||FK==='B'){const hb=FK==='B'?128:58,c=cyl(r2+3,r2+3,hb,shoe);c.position.y=-shL-8+hb/2;kn.add(c)}}
    legs.push(pv);knees.push(kn)}
  {const rp=PK==='w'?62:F?55:51,p=cyl(rp,rp*.9,58,jeans);p.position.y=legH+24;p.scale.z=F?.72:.68;g.add(p);g.userData.pelvis=p}
  const torso=new T.Group();torso.position.y=legH+30;g.add(torso);
  const body=mesh(shaped(bodyH,bodyH/2,prof),bodyM,torso);body.position.y=bodyH/2;body.scale.z=zs;
  // cabeça num grupo com pivô no pescoço (pode olhar para os lados); estreita no x para não ficar uma bola
  const headG=new T.Group();headG.position.y=bodyH;torso.add(headG);const headIn=new T.Group();headIn.position.y=-bodyH;headIn.scale.x=.92;headG.add(headIn);
  const ns=F?13:15.5,head=mesh(mergeG([xf(new T.CylinderGeometry(ns,ns*1.05,34,10),0,bodyH+14,0),xf(new T.SphereGeometry(hr,18,14),0,headY,0,0,0,0,1,1.04,1),
    xf(new T.ConeGeometry(F?6:7.5,F?14:17,6),0,headY-2,hr+2,Math.PI/2+.25),...[-1,1].map(s=>xf(new T.SphereGeometry(F?9:10,8,6),s*hr*.97,headY+1,-2,0,0,0,.45,1,.75))]),skin,headIn);
  {const fg=[];for(const s of[-1,1]){fg.push(xf(new T.SphereGeometry(F?4.6:5,8,6),s*(F?14:16),headY+7,hr-5.5));fg.push(xf(new T.BoxGeometry(F?14:17,3,4),s*(F?14:16),headY+(F?17:18),hr-3,0,0,-s*(F?.08:.04)))}
    if(!F)fg.push(xf(new T.BoxGeometry(17,2.6,4),0,headY-19,hr-4.5));mesh(mergeG(fg),dark,headIn)}
  if(F){const lp=new T.Mesh(new T.SphereGeometry(6,10,6),std({color:'#b0434a',roughness:.5}));lp.scale.set(1.4,.5,.6);lp.position.set(0,headY-19,hr-3.5);headIn.add(lp)}
  const put=(par,geo,x,y,z,rx=0,m=hm,rz=0)=>{const o=mesh(geo,m,par);o.position.set(x,y,z);o.rotation.x=rx;o.rotation.z=rz;return o};
  const add=(...a)=>put(headIn,...a),addT=(...a)=>put(torso,...a);
  const cap=(th=Math.PI/2.2,r=hr+2)=>add(new T.SphereGeometry(r,20,12,0,Math.PI*2,0,th),0,headY+4,0,-.3);
  // cabelo: todas as peças num desenho só, facetado (low poly); estilos altos viram "Curto" debaixo de chapéu que cobre a cabeça
  {const hs=COBRE.includes(hat)&&HALTO.includes(look.h)?0:look.h,G=[],P=Math.PI,X=(geo,...a)=>G.push(xf(geo,...a)),S=(r,w=14,h=9,th=P,ps=0,pl=P*2)=>new T.SphereGeometry(r,w,h,ps,pl,0,th);
    const XQ=(geo,x,y,z,d,sx=1,sy=1,sz=1)=>{const e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize()));X(geo,x,y,z,e.x,e.y,e.z,sx,sy,sz)};
    const cap=(th=P/2.2,r=hr+2)=>X(S(r,16,8,th),0,headY+4,0,-.3),side=()=>{for(const s of[-1,1])X(new T.BoxGeometry(6,24,13),s*hr*.95,headY-1,3)},
      fringe=(w=1.2,y=.62,rx=-.5)=>X(new T.BoxGeometry(hr*w,11,10),0,headY+hr*y,hr*.74,rx),
      dirAt=(a,b)=>new T.Vector3(Math.sin(b)*Math.sin(a),Math.cos(b),Math.sin(b)*Math.cos(a)),
      spikes=(L,r,len)=>L.forEach(([a,b],i)=>{const d=dirAt(a,b);XQ(new T.ConeGeometry(r,len*(1-.12*(i%3)),5),d.x*(hr-2),headY+4+d.y*(hr-2),d.z*(hr-2),d)});
    switch(hs){
      case 0:cap();fringe(.9,.66,-.7);side();break;
      case 1:cap(P/2.8,hr+.8);break;
      case 2:cap(P/2.9,hr+.8);for(let i=-3;i<=3;i++){const a=i*.36-.15,d=new T.Vector3(0,Math.cos(a),Math.sin(a));XQ(new T.ConeGeometry(8,30-Math.abs(i)*2.5,4),0,headY+4+d.y*(hr+2),d.z*(hr+2),d)}break;
      case 3:X(new T.IcosahedronGeometry(hr+19,1),0,headY+16,-8,0,0,0,1.06,.9,1);break;
      case 4:cap();fringe(1,.6,-.6);X(new T.CylinderGeometry(hr+3,hr+9,140,10,1,true,P/2,P),0,headY-52,-2);for(const s of[-1,1])X(new T.BoxGeometry(13,100,24),s*(hr-1),headY-36,6,0,0,s*.05);break;
      case 5:cap();X(S(10,8,6),0,headY+12,-hr-3);X(new T.CylinderGeometry(13,9,55,8),0,headY-8,-hr-12,.35);X(new T.CylinderGeometry(9,2,70,8),0,headY-66,-hr-15,-.1);break;
      case 6:cap();fringe(.9,.66,-.7);X(new T.IcosahedronGeometry(22,1),0,headY+hr+8,-14);break;
      case 7:break;
      case 8:{const cm=std({color:'#20242c',roughness:.6});add(new T.SphereGeometry(hr+3,20,12,0,P*2,0,P/2.3),0,headY+6,0,-.1,cm);add(new T.BoxGeometry(70,4,52),0,headY+14,hr+12,.12,cm);side();break}
      case 9:cap();X(S(hr+5,16,8,P*.6,P/2+.95,P*2-1.9),0,headY+2,-2,-.1);fringe(1.35,.52,-.25);break;
      case 10:cap(P/2.5,hr+1);side();X(new T.IcosahedronGeometry(24,1),0,headY+hr*.82,hr*.42,-.3,0,0,1.45,.75,1.25);break;
      case 11:cap();fringe(1,.62,-.5);spikes([[P,.35],[P-.8,.7],[P+.8,.7],[P-1.6,.9],[P+1.6,.9],[P,.95],[0,.2],[.9,.55],[-.9,.55],[P-2.3,1.05],[P+2.3,1.05],[P,1.35]],11,44);break;
      case 12:cap();fringe(1.1,.6,-.5);for(const s of[-1,1]){X(S(9,8,6),s*(hr+3),headY+10,-10);X(new T.CylinderGeometry(13,3,85,8),s*(hr+12),headY-30,-12,0,0,s*.28)}break;
      case 13:cap();fringe(1.1,.6,-.5);for(const s of[-1,1])for(let i=0;i<8;i++)X(new T.IcosahedronGeometry(9-i*.45,0),s*(hr*.78+i*.6),headY-14-i*15,-8+i*2.2);break;
      case 14:cap();for(let i=0;i<15;i++){const a=P-2.05+i*4.1/14,L=70+((i*37)%5)*9;X(new T.CylinderGeometry(5,4,L,5),Math.sin(a)*(hr+1),headY-L/2+10,Math.cos(a)*(hr+1)-2)}break;
      case 15:cap(P/2.3);fringe(1,.64,-.6);[[0,0],[0,.6],[1.2,.6],[-1.2,.6],[2.4,.7],[-2.4,.7],[P,.6],[.6,1.05],[-.6,1.05],[1.8,1.1],[-1.8,1.1],[P-.6,1.05],[P+.6,1.05],[P,1.4]].forEach(([a,b],i)=>{const d=dirAt(a,b);X(new T.IcosahedronGeometry(14+(i%3)*2,0),d.x*(hr+4),headY+4+d.y*(hr+4),d.z*(hr+4))});break;
      case 16:cap();side();X(new T.IcosahedronGeometry(hr*.62,1),-13,headY+hr*.74,hr*.32,-.2,0,.35,1.45,.5,1.05);break;
    }
    if(G.length)mesh(mergeG(G),hm,headIn)}
  if(hat){const m=hatM,top=headY+hr,H=Math.PI/2;switch(hat){
    case 1:add(new T.SphereGeometry(hr+3,20,12,0,Math.PI*2,0,Math.PI/2.3),0,headY+6,0,-.1,m);add(new T.BoxGeometry(70,4,52),0,headY+14,hr+12,.12,m);break;
    case 2:add(new T.CylinderGeometry(hr*1.9,hr*1.9,4,20),0,top-hr*.45,0,0,m);add(new T.CylinderGeometry(hr*.95,hr*1.05,hr*.7,16),0,top-hr*.1,0,0,m);break;
    case 3:add(new T.SphereGeometry(hr+6,20,12,0,Math.PI*2,0,Math.PI/2.1),0,headY+2,0,0,m);add(new T.SphereGeometry(13,10,8),0,top+14,0,0,m);break;
    case 4:add(new T.CylinderGeometry(hr*2.1,hr*2.1,4,20),0,top-hr*.5,0,0,m);add(new T.CylinderGeometry(hr*.8,hr,hr*.8,16),0,top-hr*.1,0,0,m);break;
    case 5:add(new T.SphereGeometry(hr+2.5,20,12,0,Math.PI*2,0,Math.PI/2.6),0,headY+6,0,-.3,m);add(new T.SphereGeometry(10,8,6),0,headY+4,-hr-4,0,m);break;
    case 6:add(new T.CylinderGeometry(hr*1.5,hr*1.5,4,20),0,top-hr*.4,0,0,m);add(new T.CylinderGeometry(hr*.85,hr*.85,hr*1.4,16),0,top+hr*.3,0,0,m);break;
    case 7:add(new T.CylinderGeometry(hr+2,hr+2,10,20,1,true),0,headY+16,0,-.12,m);add(new T.BoxGeometry(10,34,4),0,headY+2,-hr-3,.2,m);break;
    case 8:add(new T.CylinderGeometry(hr*1.7,hr*1.7,3,20),0,top-hr*.35,0,0,m);add(new T.ConeGeometry(hr*.95,hr*2.4,16),0,top+hr*.85,-8,-.18,m);break;
    case 9:case 10:{const w=hat===9?7:14,h=hat===9?34:26;for(const s of[-1,1])add(new T.ConeGeometry(w,h,hat===9?8:4),s*hr*.55,top-8,hat===9?8:-4,0,m,-s*.4);break}
    case 11:{const k=add(new T.SphereGeometry(hr*.7,14,10),hr*.62,headY+hr*.5,hr*.45,0,m);k.scale.set(.8,1,.35);k.rotation.y=.9;for(const s of[-1,1])add(new T.ConeGeometry(8,18,4),hr*.62+s*14,headY+hr*1.15,hr*.3,0,m,-s*.3);break}
    case 12:add(new T.CylinderGeometry(hr+2.5,hr+2.5,8,20,1,true),0,headY+hr*.5,0,-.15,m);{const lm=std({color:'#c08a3a',roughness:.3,metalness:.7});for(const s of[-1,1])add(new T.CylinderGeometry(12,12,10,12),s*16,headY+hr*.62,hr*.72,H-.6,lm)}break;
    case 13:{const c=new T.Mesh(new T.SphereGeometry(hr+9,20,12,H+1.25,Math.PI*2-2.5,0,Math.PI/1.7),m);c.position.set(0,headY+2,-4);c.rotation.x=-.25;c.castShadow=true;headIn.add(c);break}
    case 14:add(new T.TorusGeometry(hr+5,3,6,16,Math.PI),0,headY+4,0,0,m);for(const s of[-1,1])add(new T.CylinderGeometry(13,13,10,12),s*(hr+5),headY+4,0,0,m,H);break}}
  if(TP.hood){const hood=addT(new T.SphereGeometry(hr*.85,14,10),0,bodyH+8,-hr*.75,0,over||shirt);hood.scale.set(1.1,.7,.6)}
  const fz=y=>prof(y)*zs+2;
  if(TP.collar)addT(new T.CylinderGeometry(F?18:21,F?20:23,24,12),0,bodyH+4,0,0,bodyM);
  if(TP.line){const lm=std({color:TP.line,roughness:.3,metalness:.7}),gs=[];for(let i=0;i<5;i++){const y=8+(bodyH-22)*(i+.5)/5;gs.push(xf(new T.BoxGeometry(5,(bodyH-22)/5+1,2),0,y,fz(y)))}mesh(mergeG(gs),lm,torso)}
  if(TP.tie)addT(new T.BoxGeometry(12,bodyH*.52,3),0,bodyH*.66,fz(bodyH*.66)+(TP.over?1:0),0,shirt);
  if(TP.belt)addT(new T.CylinderGeometry(prof(14)+3,prof(14)+3,16,12),0,14,0,0,std({color:KX.belt||TP.belt,roughness:.8})).scale.z=zs+.04;
  if(over){const L=TP.vest?bodyH-30:(bodyH-6)+(TP.len||0)*legH*.6,rb=(F?47:51)*(1+.25*Math.max(0,TP.len||0)),top=bodyH-3,y0=top-L/2,
      fn=y=>y>=0?prof(Math.min(top,y))+3.5:prof(0)+3.5+(rb-prof(0)-3.5)*Math.min(1,-y/Math.max(1,L-top)),
      j=mesh(shaped(L,y0,fn,TP.vest?.3:TP.tie?.35:.45),over,torso);j.position.y=y0;j.scale.z=zs+.04;
    if(TP.straps){const sm=std({color:TP.straps,roughness:.7});for(const s of[-1,1])addT(new T.BoxGeometry(9,bodyH*.9,3),0,bodyH*.5,fz(bodyH*.6)+3,0,sm,s*.42)}}
  const pick=k=>k==='skin'?skin:k==='shirt'?shirt:null,armM=pick(TP.arm)||(over&&!TP.vest?over:bodyM),foreM=pick(TP.fore)||(over&&!TP.vest?over:TP.body?bodyM:skin),wrap=GK==='f'&&foreM===skin?glove:foreM;
  // braço: ombro -> cotovelo -> pulso (grupos encadeados para a cinemática inversa); mão com dedos num desenho só
  const arms=[],elb=[],hands=[];for(const s of[-1,1]){const sh=new T.Group();sh.position.set(s*shX,bodyH-16,0);torso.add(sh);
    const ru=F?13.5:16.5;mesh(mergeG([xf(new T.SphereGeometry(ru*1.12,10,8),0,-2,0),xf(new T.CylinderGeometry(ru,ru*.8,L1,10),0,-L1/2,0)]),armM,sh);
    const el=new T.Group();el.position.y=-L1;el.rotation.x=-.15;sh.add(el);const rf=F?10.5:12.5,fo=cyl(rf,rf*.72,L2+6,wrap);fo.position.y=-L2/2;el.add(fo);
    if(GK==='r'){const r=cyl(rf*.95,rf*.95,16,glove);r.position.y=-L2+16;el.add(r)}
    const hd=new T.Group();hd.position.y=-L2;hd.rotation.y=-s*Math.PI/2;el.add(hd);const hm_=mesh(handGeo(F,s,s<0),glove&&GK!=='r'&&(gl!==1||s>0)?glove:skin,hd);if(GK==='m')hm_.scale.setScalar(1.2);
    if(KX.pads)mesh(new T.SphereGeometry(ru*1.65,10,6,0,Math.PI*2,0,Math.PI/2),tm(KX.pads),sh).position.y=2;
    arms.push(sh);elb.push(el);hands.push(hd)}
  // acessórios dos conjuntos (um desenho cada)
  const bz=y=>prof(y)*zs;
  if(KX.cape){const top=bodyH-4,L=top+legH*.55,c=mesh(new T.CylinderGeometry(prof(top)+6,F?66:74,L,12,1,true,Math.PI/2,Math.PI),tm(KX.cape),torso);c.position.y=top-L/2;c.scale.z=zs+.2}
  if(KX.scarf){const zb=bz(bodyH-30)+5;mesh(mergeG([xf(new T.TorusGeometry(ns+9,7,6,14),0,bodyH+4,0,Math.PI/2),xf(new T.BoxGeometry(16,120,5),14,bodyH-56,-zb,-.08,0,.12),xf(new T.BoxGeometry(14,95,5),-6,bodyH-44,-zb-3,-.08,0,-.08)]),tm(KX.scarf),torso)}
  if(KX.sword){const a=.75,dx=-Math.sin(a),dy=Math.cos(a),y0=bodyH*.42,z=-bz(bodyH*.5)-9;
    mesh(xf(new T.BoxGeometry(9,250,7),0,y0,z,0,0,a),tm(KX.sword),torso);
    mesh(mergeG([xf(new T.CylinderGeometry(5,5,62,8),dx*156,y0+dy*156,z,0,0,a),xf(new T.CylinderGeometry(13,13,4,10),dx*124,y0+dy*124,z,0,0,a)]),std({color:'#c9a227',roughness:.4,metalness:.6}),torso)}
  if(KX.mask)add(new T.SphereGeometry(hr+1.5,16,6,0,Math.PI,Math.PI*.55,Math.PI*.28),0,headY,0,0,tm(KX.mask));
  if(KX.shades)add(new T.BoxGeometry(hr*1.55,10,4),0,headY+7,hr-1.5,0,std({color:KX.shades,roughness:.15,metalness:.5}));
  const sg=new T.CylinderGeometry(3,6,560,10);sg.translate(0,280,0);const stick=mesh(sg,std({color:'#e3c18a',roughness:.4}),g);
  const tag=new T.Sprite(new T.SpriteMaterial({transparent:true,depthWrite:false}));tag.scale.set(230,58,1);tag.position.y=legH+30+headY+130;g.add(tag);
  g.userData={pelvis:g.userData.pelvis,shirt,torso,arms,elb,hands,stick,tag,legs,knees,head,headG,headIn,L1,L2,shX,legH,bodyH,q:F?.86:1,key:'',ph:hashS(id)%100,init:false,headY,lk:lookKey(look)};par.add(g);return g}
function setTag(av,text,talk){const u=av.userData,k=text+'|'+talk;if(u.key===k)return;u.key=k;const c=document.createElement('canvas');c.width=256;c.height=64;const g=c.getContext('2d');
  g.fillStyle=talk?'rgba(31,138,76,.95)':'rgba(10,14,12,.8)';g.beginPath();g.roundRect(4,8,248,48,14);g.fill();g.fillStyle='#fff';g.font='bold 26px Barlow,Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';
  g.fillText(text.slice(0,16),128,33);const tx=new T.CanvasTexture(c);tx.encoding=T.sRGBEncoding;if(u.tag.material.map)u.tag.material.map.dispose();u.tag.material.map=tx;u.tag.material.needsUpdate=true}
function standSpot(c,a,len=570){const dx=Math.cos(a),dy=Math.sin(a),X0=-112,X1=W+112,Y0=-112,Y1=H+112;let t=1e9;
  if(dx>1e-6)t=Math.min(t,(c.x-X0)/dx);else if(dx<-1e-6)t=Math.min(t,(c.x-X1)/dx);if(dy>1e-6)t=Math.min(t,(c.y-Y0)/dy);else if(dy<-1e-6)t=Math.min(t,(c.y-Y1)/dy);
  t=Math.min(Math.max(t+60,len>=450?420:Math.max(240,len+70)),720);let x=c.x-dx*t,y=c.y-dy*t;
  if(x>X0-50&&x<X1+50&&y>Y0-50&&y<Y1+50){const d=[[x-(X0-60),'l'],[(X1+60)-x,'r'],[y-(Y0-60),'t'],[(Y1+60)-y,'b']].sort((p,q)=>p[0]-q[0])[0][1];if(d==='l')x=X0-60;else if(d==='r')x=X1+60;else if(d==='t')y=Y0-60;else y=Y1+60}
  return{x,y}}
/* poses: cinemática inversa de dois ossos para as mãos seguirem o taco de verdade (o taco já é sincronizado pela rede, então a animação também é) */
const DOWN=new T.Vector3(0,-1,0),UP=new T.Vector3(0,1,0),_a=[...Array(14)].map(()=>new T.Vector3()),_qa=new T.Quaternion(),_qb=new T.Quaternion(),_qc=new T.Quaternion(),_qh=[new T.Quaternion(),new T.Quaternion()],_mb=new T.Matrix4();
let cueNow=null,cueNowK=0;
function qBasis(x,y,z,out){_mb.makeBasis(x,y,z);return out.setFromRotationMatrix(_mb)}
// mão que fecha em volta de um eixo ax, palma virada para pz
function gripQ(ax,pz,out){const x=_a[10].copy(ax).normalize(),z=_a[11].copy(pz).addScaledVector(x,-pz.dot(x)).normalize(),y=_a[12].crossVectors(z,x);return qBasis(x,y,z,out)}
// o objeto segurado fica dentro dos dedos fechados: ponto (0,-30,8) da mão
const gripWrist=(u,p,qh,out)=>out.set(0,30*u.q,-8*u.q).applyQuaternion(qh).add(p);
// colisão simples: o tronco é uma cápsula (quadril até o pescoço); taco e cotovelos ficam do lado de fora
const _ta=new T.Vector3(),_tb=new T.Vector3(),_tc=new T.Vector3(),_td=new T.Vector3(),_te=new T.Vector3(),_tf=new T.Vector3();
function torsoSeg(u){u.torso.localToWorld(_ta.set(0,-10,0));u.torso.localToWorld(_tb.set(0,u.bodyH-30,0));return u.TR||(u.TR=34*u.q)}
function segDist(p,a,b){const ab=_tc.copy(b).sub(a),t=Math.max(0,Math.min(1,_td.copy(p).sub(a).dot(ab)/ab.lengthSq()));return _td.copy(a).addScaledVector(ab,t).distanceTo(p)}
function armIK(u,i,wrist,pole,qh){const sh=u.arms[i],L1=u.L1,L2=u.L2,sp=sh.getWorldPosition(_a[0]),d=_a[1].copy(wrist).sub(sp);let D=d.length();if(D<1e-3)return;d.divideScalar(D);
  D=Math.min(Math.max(D,Math.abs(L1-L2)+2),L1+L2-.5);const A=Math.acos(Math.max(-1,Math.min(1,(L1*L1+D*D-L2*L2)/(2*L1*D))));
  const n=_a[2].crossVectors(d,pole);if(n.lengthSq()<1e-6)n.set(1,0,0).cross(d);n.normalize();
  const ua=_a[3].copy(d).applyAxisAngle(n,A),e=_a[4].copy(sp).addScaledVector(ua,L1);
  // cotovelo dentro do tronco? gira o braço em volta da linha ombro-punho até sair (nos dois sentidos, fica com o menor giro)
  {const r=torsoSeg(u)+2,cl=()=>Math.min(segDist(e,_ta,_tb),segDist(_te.copy(sp).add(e).multiplyScalar(.5),_ta,_tb),segDist(_te.copy(e).add(wrist).multiplyScalar(.5),_ta,_tb));
    if(cl()<r){const u0=ua.clone();let best=null;for(let k=1;k<=12&&!best;k++)for(const sg of[1,-1]){ua.copy(u0).applyAxisAngle(d,sg*k*.2);e.copy(sp).addScaledVector(ua,L1);if(cl()>=r){best=ua.clone();break}}
      ua.copy(best||u0);e.copy(sp).addScaledVector(ua,L1)}}
  const fo=_a[5].copy(sp).addScaledVector(d,D).sub(e).normalize();
  const qu=_qb.setFromUnitVectors(DOWN,ua),qf=_qc.setFromUnitVectors(DOWN,fo);
  sh.quaternion.copy(u.torso.getWorldQuaternion(_qa).invert().multiply(qu));u.elb[i].quaternion.copy(qu).invert().multiply(qf);if(qh)u.hands[i].quaternion.copy(qf).invert().multiply(qh)}
function objLen(o){if(o.userData.len)return o.userData.len;const p=o.position.clone(),q=o.quaternion.clone();o.position.set(0,0,0);o.quaternion.identity();o.updateMatrixWorld(true);
  const b=new T.Box3().setFromObject(o);o.position.copy(p);o.quaternion.copy(q);o.updateMatrixWorld(true);return o.userData.len=Math.max(120,b.max.z)}
const ease=(o,k,v,f)=>{o[k]+=(v-o[k])*f};
// postura de tacada a partir do taco: o ombro direito fica acima da mão de trás (antebraço quase vertical, braço de cima um pouco para trás)
// e a inclinação do tronco sai da altura do taco naquele ponto
const LEAN=1,OPEN=.55; // LEAN: tronco inclinado sobre o taco; OPEN: quadril aberto, peito virado para a direita do taco (base de jogador destro)
function poseAvatar(av,u,w,t,dt,c,va,co){
  const sh=w.role==='shoot',mode=sh&&co?'cue':(w.role==='wait'||sh)?'stick':w.role,f=Math.min(1,dt*7),dir=(x,y,z,o)=>o.set(x,y,z).applyQuaternion(av.quaternion);
  if(mode!==u.mode){u.mode=mode;u.modeT=t;u.G=null}
  for(let i=0;i<2;i++){u.elb[i].rotation.set(-.15,0,0);u.hands[i].rotation.set(0,(i?-1:1)*Math.PI/2,0)}
  u.headG.rotation.set(0,0,0);u.torso.rotation.order='YXZ';u.torso.rotation.y=mode==='cue'?OPEN*.8:0;u.torso.rotation.z=w.dr?Math.sin(t*1.7+u.ph)*.035*w.dr:0;u.stick.visible=mode==='stick';
  const hard=sh&&strokeFx&&anim?Math.max(0,Math.min(1,(strokeFx.p-.9)/.45))*Math.min(1,strokeFx.t*4):0;
  const lean=mode==='cue'?LEAN-hard*.25:mode==='stick'?.06:0;
  ease(u.torso.rotation,'x',lean+Math.sin(t*1.1+u.ph)*.02,Math.min(1,dt*(mode==='cue'?8:6)));if(u.pelvis)u.pelvis.rotation.x=u.torso.rotation.x*.3;
  // pernas: base aberta para tacar, peso de um lado esperando, passada andando
  const sw=w.moving?Math.sin(t*9+u.ph)*.6:0,wt=Math.sin(t*.45+u.ph);
  const L=mode==='cue'?[.1,.12,-.05,-.3,.4,.07]:mode==='stick'?[0,.02,-.05-.02*wt,0,.1+.08*wt,.03]:[sw,Math.max(0,sw)*.9,0,-sw,Math.max(0,-sw)*.9,0];
  const ff=w.moving?1:f;ease(u.legs[0].rotation,'x',L[0],ff);ease(u.knees[0].rotation,'x',L[1],ff);ease(u.legs[0].rotation,'z',L[2],ff);ease(u.legs[1].rotation,'x',L[3],ff);ease(u.knees[1].rotation,'x',L[4],ff);ease(u.legs[1].rotation,'z',L[5],ff);
  if(mode==='walk'||mode==='spec'){u.arms[0].rotation.set(-sw*.7,0,-.08);u.arms[1].rotation.set(sw*.7,0,.08);if(w.moving)for(const e of u.elb)e.rotation.x=-.35}
  else{
    if(mode==='cue'){u.headG.rotation.x=-u.torso.rotation.x*.75;u.headG.rotation.y=OPEN*.2}
    else{const b=av.worldToLocal(_a[6].set(wx(c.x),R,wz(c.y)));u.headG.rotation.set(.18,Math.max(-.8,Math.min(.8,Math.atan2(b.x,b.z))),0)}
    av.updateMatrixWorld(true);
    if(mode==='stick'){const s=u.stick;s.position.set(-u.shX-6,0,42);s.rotation.set(-.07,0,-.02);s.updateMatrixWorld(true);
      const p=s.localToWorld(_a[7].set(0,u.legH+30+u.bodyH*.55,0)),ax=_a[8].set(0,-1,0).applyQuaternion(s.getWorldQuaternion(_qa)),qh=gripQ(ax,dir(0,0,1,_a[9]),_qh[0]);
      armIK(u,0,gripWrist(u,p,qh,_a[13]),dir(-.6,-1,-.3,_a[8]),qh);
      const hip=av.localToWorld(_a[7].set(u.shX*.95,u.legH+52,-4)),y=dir(0,.6,-.8,_a[9]),z=dir(-1,0,0,_a[8]),x=_a[6].crossVectors(y,z).normalize();y.crossVectors(z,x);
      armIK(u,1,hip,dir(1,0,-.8,_a[13]),qBasis(x,y,z,_qh[1]))}
    else{const dx=Math.cos(va),dz=Math.sin(va),fw=_a[6].set(dx,0,dz),lf=_a[7].set(dz,0,-dx),ball=_a[8].set(wx(c.x),R,wz(c.y)),along=p=>(ball.x-p.x)*dx+(ball.z-p.z)*dz,q=u.q;
      const ax=new T.Vector3(0,0,1).applyQuaternion(co.quaternion),pr=new T.Vector3().copy(UP).multiplyScalar(.45).addScaledVector(fw,-1).addScaledVector(lf,.2),pl=new T.Vector3().copy(lf).addScaledVector(UP,.25);
      {const tip=co.position,back=along(tip),len=objLen(co),Sr=u.arms[0].getWorldPosition(new T.Vector3()),Sl=u.arms[1].getWorldPosition(new T.Vector3());
        // ombro direito em cima da linha do taco: corrige aos poucos o lado em que o corpo fica
        {const lat=(Sr.x-ball.x)*lf.x+(Sr.z-ball.z)*lf.z,r=torsoSeg(u)+6;let push=0;
          // taco atravessando o tronco: empurra o corpo para o lado de fora
          for(let k=0;k<=12;k++){const p=_tf.copy(co.position).addScaledVector(ax,objLen(co)*k/12),dd=segDist(p,_ta,_tb);if(dd<r){const sd=(_ta.x-p.x)*lf.x+(_ta.z-p.z)*lf.z>=0?1:-1;push=Math.max(Math.abs(push),r-dd)*sd}}
          u.side=Math.max(-60,Math.min(240,(u.side??40)+((-6-lat)+push*3)*Math.min(1,dt*4)))}
        if(u.G==null||!(strokeFx&&anim)){{const h=Sl.y-24,L=(u.L1+u.L2)*.96;u.Bd=Math.max(110,along(Sl)-Math.sqrt(Math.max(0,L*L-h*h)))}u.G=Math.min(len-25,Math.max(u.Bd+80-(R+3),along(Sr)+.8*u.L1-(R+3)))}
        // pega o taco perto do fim: o corpo anda para trás/frente até a mão de trás cair ali
        {const gw=along(Sr)+.8*u.L1-(R+3);u.fwd=Math.max(0,Math.min(260,(u.fwd||0)+((len-100)-gw)*Math.min(1,dt*4)))}
        const qh=gripQ(ax,lf,_qh[0]);if(cueNowK===1){armIK(u,0,gripWrist(u,co.localToWorld(new T.Vector3(0,-4,len-50)),qh,new T.Vector3()),pr,qh);const lx=new T.Vector3(1,0,0).applyQuaternion(co.quaternion),q2=gripQ(lx,DOWN,_qh[1]);armIK(u,1,gripWrist(u,gunHandle.localToWorld(new T.Vector3(-18,-1,0)),q2,new T.Vector3()),pl,q2)}else{
        armIK(u,0,gripWrist(u,tip.clone().addScaledVector(ax,u.G),qh,new T.Vector3()),pr,qh);
        const hz=Math.max(.3,-(ax.x*dx+ax.z*dz)),pb=tip.clone().addScaledVector(ax,Math.max(20,(u.Bd-back)/hz)),
          bx=pb.x-dx*28*q+lf.x*9,bz=pb.z-dz*28*q+lf.z*9,onRail=Math.abs(bx)>W/2-6||Math.abs(bz)>H/2-6,wb=new T.Vector3(bx,Math.max(onRail?24:7,pb.y-(cueNowK===1?30:22)),bz),xb=new T.Vector3().crossVectors(fw,UP),yb=fw.clone().negate(),zb=DOWN.clone();
        armIK(u,1,wb,pl,qBasis(xb,yb,zb,_qh[1]))}}}}
  // ao trocar de pose, junta as rotações aos poucos; na mesma pose segue o taco sem atraso
  const J=[...u.arms,...u.elb,...u.hands];if(!u.prevQ)u.prevQ=J.map(j=>j.quaternion.clone());
  const bl=t-u.modeT<.45?1-Math.exp(-dt*12):1;J.forEach((j,i)=>{if(bl<1)j.quaternion.copy(u.prevQ[i].slerp(j.quaternion,bl));u.prevQ[i].copy(j.quaternion)})}
function updAvatars(t,dt,c,va){
  const want=[];
  if(!anim||!shootSpot)shootSpot=standSpot(c,va,cueNow&&cueNowK!==2?objLen(cueNow):570);
  const occ=s=>{if(mode==='local')return{id:'L'+s,name:nomeAssento(s),cor:s?s:(myCor>=0?myCor:0),me:true,look:s?[0,{b:1,h:4,hc:1,s:2},{b:0,h:2,hc:3,s:0},{b:1,h:7,hc:0,s:4}][s]:myLook,dr:bebado};if(s===mySeat)return{id:myPeer||'me',name:nomeAssento(s),cor:myCor>=0?myCor:s,me:true,look:myLook,dr:bebado};
    const p=seatPeer(s);return p?{id:p.peer,name:nomeAssento(s),cor:p.presence.cor>=0&&p.presence.cor<6?p.presence.cor|0:s,look:readLook(p.presence.look,{b:0,h:0,hc:0,s:hashS(p.peer)%5}),dr:Math.min(6,p.presence.dr|0)}:null};
  for(const s of assentos()){const o=occ(s);if(!o)continue;const sh=st.winner==null&&atirador()===s;let pos,face;
    if(sh){pos=shootSpot;face={x:shootSpot.x+Math.cos(va)*100,y:shootSpot.y+Math.sin(va)*100}}else{pos=WAIT[s];face={x:W/2,y:H/2}}
    want.push({...o,role:sh?'shoot':'wait',pos,face,hide:o.me&&sh&&!freeCam&&!topView&&!anim})}
  if(net){let i=0;for(const p of net.peers()){if(p.kind!=='viewer'||p.sameTab)continue;const s=p.presence&&p.presence.seat;if(jog(s))continue;
    const wk=p.presence&&p.presence.walk;if(Array.isArray(wk)&&wk.length===4&&wk.every(v=>typeof v==='number'&&isFinite(v))){const px=Math.max(CITY.x0,Math.min(CITY.x1,wk[0]))+W/2,pz=Math.max(CITY.z0,Math.min(CITY.z1,wk[1]))+H/2;
      const cr=p.presence.cor;want.push({id:p.peer,name:clean(p.presence.nick)||'Visitante',cor:cr>=0&&cr<6?cr|0:hashS(p.peer)%6,look:readLook(p.presence.look,{b:0,h:0,hc:0,s:hashS(p.peer)%5}),role:'walk',moving:!!wk[3],pos:{x:px,y:pz},face:{x:px+Math.cos(wk[2])*100,y:pz+Math.sin(wk[2])*100}});continue}
    const sl=SPEC[i++%SPEC.length];
    const cr=p.presence&&p.presence.cor;want.push({id:p.peer,name:clean(p.presence&&p.presence.nick)||'Visitante',cor:cr>=0&&cr<6?cr|0:hashS(p.peer)%6,look:readLook(p.presence&&p.presence.look,{b:0,h:0,hc:0,s:hashS(p.peer)%5}),role:'spec',pos:{x:sl[0]+W/2,y:sl[1]+H/2},face:{x:W/2,y:H/2}})}}
  const seen=new Set();
  for(const w of want){seen.add(w.id);let av=avs.get(w.id);if(av&&av.userData.lk!==lookKey(w.look)){const old=av;av=makeAvatar(w.id,w.look);av.position.copy(old.position);av.userData.init=true;scene.remove(old);avs.set(w.id,av)}if(!av){av=makeAvatar(w.id,w.look);avs.set(w.id,av)}const u=av.userData;av.visible=!w.hide&&!(topView&&!freeCam&&!walking&&w.role==='shoot');
    u.shirt.color.set(CORES[w.cor]||CORES[0]);const tp=new T.Vector3(wx(w.pos.x),FY+groundH(wx(w.pos.x),wz(w.pos.y)),wz(w.pos.y));if(w.role==='shoot'){const sd=cueNow?(u.side??40):40,bk=cueNow?u.fwd||0:0;tp.x+=Math.sin(va)*sd-Math.cos(va)*bk;tp.z-=Math.cos(va)*sd+Math.sin(va)*bk;if(cueNow)tp.y-=6}if(!u.init){av.position.copy(tp);u.init=true}else av.position.lerp(tp,1-Math.exp(-dt*(w.role==='walk'?9:5)));
    // quem taca olha na direção do taco (não para um ponto fixo, que entortava o corpo quando ele anda de lado)
    if(w.role==='shoot')av.lookAt(av.position.x+Math.cos(va)*100,av.position.y,av.position.z+Math.sin(va)*100);else av.lookAt(wx(w.face.x),av.position.y,wz(w.face.y));if(w.role==='shoot'&&cueNow)av.rotateY(-OPEN);
    {const hp=new T.Vector3(0,u.headY,0);u.torso.localToWorld(hp);if((Math.hypot(cam.position.x-av.position.x,cam.position.z-av.position.z)<140&&cam.position.y<FY+820)||cam.position.distanceTo(hp)<150)av.visible=false}
    poseAvatar(av,u,w,t,dt,c,va,w.role==='shoot'?cueNow:null);
    setTag(av,w.name,talking(w.me?(myPeer||'me'):w.id))}
  for(const[id,av]of avs)if(!seen.has(id)){scene.remove(av);avs.delete(id)}
}
/* câmera livre */
let freeCam=false,fyaw=0,fpit=0,fspeed=1;const fpos=new T.Vector3(),fkeys=new Set();
function toggleFree(){
  if(!freeCam){freeCam=true;topView=false;$('vw').textContent='Visão de cima';fpos.copy(cam.position);const d=camLook.clone().sub(cam.position).normalize();fyaw=Math.atan2(d.z,d.x);fpit=Math.asin(Math.max(-1,Math.min(1,d.y)));endStroke(false);drag=null}
  else{freeCam=false;fkeys.clear();try{if(document.pointerLockElement)document.exitPointerLock()}catch(e){}}
  $('fh').hidden=!freeCam;$('fc').textContent=freeCam?'Sair da câmera livre (F)':'Câmera livre (F)';
}
const clampN=(v,a,b)=>Math.max(a,Math.min(b,v));
function freeStep(dt){
  const prevY=fpos.y;
  const fw=new T.Vector3(Math.cos(fpit)*Math.cos(fyaw),Math.sin(fpit),Math.cos(fpit)*Math.sin(fyaw)),rt=new T.Vector3(-Math.sin(fyaw),0,Math.cos(fyaw)),mv=new T.Vector3(),K=k=>fkeys.has(k);
  if(K('w')||K('arrowup')||K('btnf'))mv.add(fw);if(K('s')||K('arrowdown')||K('btnb'))mv.sub(fw);if(K('d')||K('arrowright'))mv.add(rt);if(K('a')||K('arrowleft'))mv.sub(rt);
  if(K('e')||K(' ')||K('btnu'))mv.y+=1;if(K('q')||K('btnd'))mv.y-=1;
  if(mv.lengthSq()){mv.normalize().multiplyScalar(dt*480*fspeed*(K('shift')?(inBar(fpos.x,fpos.z)?2.6:6):1));fpos.add(mv)}
  fpos.y=clampN(fpos.y,FY+25,14000);
  if(fpos.y<CY+40){const p=collide(fpos.x,fpos.z,25,WALLS);fpos.x=p.x;fpos.z=p.z}
  if(inBar(fpos.x,fpos.z)){if(prevY<CY)fpos.y=Math.min(fpos.y,CY-25);else fpos.y=Math.max(fpos.y,CY+90)}
  fpos.x=clampN(fpos.x,CITY.x0,CITY.x1);fpos.z=clampN(fpos.z,CITY.z0,CITY.z1);
  cam.position.copy(fpos);cam.up.set(0,1,0);const tg=fpos.clone().add(fw);cam.lookAt(tg);camPos.copy(fpos);camLook.copy(fpos).addScaledVector(fw,200);
}
/* andar com o personagem (plateia) */
function groundH(x,z){const dx=Math.abs(x-EX);if(z>Z0+3650&&z<FZ+20&&dx<3500)return TER;if(z>Z0+3150&&z<=Z0+3650&&dx>1600&&dx<3500)return Math.min(TER,Math.ceil((z-(Z0+3150))/100)*40);return 0}
let walking=false,wyaw=0,wpit=0,lastWalkSent=0,walkKey='',wMoving=false,wasOut=null;const wpos={x:900,z:RZ-600};
const canWalk=()=>mode==='online'&&!!net&&!jog(mySeat);
function toggleWalk(){
  if(!walking){if(!canWalk()){setToast('Para andar, entre numa mesa online e fique assistindo (botão Levantar).');return}
    if(freeCam)toggleFree();walking=true;const d=camLook.clone().sub(cam.position);wyaw=Math.atan2(d.z,d.x);wpit=0;const p=collide(wpos.x,wpos.z,42);wpos.x=p.x;wpos.z=p.z;endStroke(false);drag=null}
  else{walking=false;fkeys.clear();try{if(document.pointerLockElement)document.exitPointerLock()}catch(e){}if(net)net.presence({walk:null}).catch(()=>{});walkKey=''}
  $('wh').hidden=!walking;$('wk').textContent=walking?'Parar de andar (R)':'Andar com o personagem (R)';
}
function walkStep(dt){
  const K=k=>fkeys.has(k),fx_=Math.cos(wyaw),fz=Math.sin(wyaw);let mx=0,mz=0;
  if(K('w')||K('arrowup')||K('btnf')){mx+=fx_;mz+=fz}if(K('s')||K('arrowdown')||K('btnb')){mx-=fx_;mz-=fz}if(K('d')||K('arrowright')){mx-=fz;mz+=fx_}if(K('a')||K('arrowleft')){mx+=fz;mz-=fx_}
  const l=Math.hypot(mx,mz);wMoving=l>0;if(l){const sp=dt*560*(K('shift')?(inBar(wpos.x,wpos.z)?2:3.2):1)/l;const p=collide(wpos.x+mx*sp,wpos.z+mz*sp,42);wpos.x=p.x;wpos.z=p.z}
  const eye=new T.Vector3(wpos.x,FY+640+groundH(wpos.x,wpos.z)+(wMoving?Math.sin(performance.now()/95)*6:0),wpos.z),d=new T.Vector3(Math.cos(wpit)*fx_,Math.sin(wpit),Math.cos(wpit)*fz);
  cam.position.copy(eye);cam.up.set(0,1,0);cam.lookAt(eye.clone().add(d));camPos.copy(eye);camLook.copy(eye).addScaledVector(d,200);
  const now=performance.now();if(net&&now-lastWalkSent>110){lastWalkSent=now;const v=[Math.round(wpos.x),Math.round(wpos.z),Math.round(wyaw*100)/100,wMoving?1:0],k=v.join();if(k!==walkKey){walkKey=k;net.presence({walk:v}).catch(()=>{})}}
}
if(/[?&]debug\b/.test(location.search)){window.__scene=scene;window.__rd=rd;window.__dbg=f=>eval(f)}if(/[?&]debug\b/.test(location.search))window.__cam=(x,y,z,yw,pt)=>{if(!freeCam)toggleFree();fpos.set(x,y,z);fyaw=yw;fpit=pt};
