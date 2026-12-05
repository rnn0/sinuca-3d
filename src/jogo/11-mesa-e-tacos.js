/* luzes */
/* dentro do bar a luz geral é mais baixa e quente, para a mesa sob a luminária se destacar; na rua volta ao normal (13-laco) */
const luzExtra=[];/* luzes pontuais de enfeite: somem na qualidade Baixa (15-menu applyQ) */
const hemi=new T.HemisphereLight('#fff0d8','#4a2a1e',.32);scene.add(hemi);
{const o=new T.PointLight('#ffae55',.7,1800);o.position.set((DX0+DX1)/2,FY+650,RZ+450);scene.add(o);const f=new T.PointLight('#d6ecff',.35,700);f.position.set(RX-330,FY+350,-RZ+170);scene.add(f);luzExtra.push(o,f)}
const spotL=new T.SpotLight('#fff1d8',1.6,0,.78,.85,1);spotL.position.set(0,680,0);spotL.target.position.set(0,0,0);spotL.castShadow=true;
spotL.shadow.mapSize.set(2048,2048);spotL.shadow.camera.near=300;spotL.shadow.camera.far=1100;spotL.shadow.bias=-.0004;scene.add(spotL,spotL.target);
const lamps=new T.Group();scene.add(lamps);const LAMPY=395,LAMPX=520,LAMPZ=170;/* espaço da luminária sobre a mesa (a cúpula vai de 420 a 480) */
{const hs=std({color:'#1f5234',roughness:.45,metalness:.3,side:T.DoubleSide});const lg=new T.CylinderGeometry(70,110,60,4,1,true);lg.rotateY(Math.PI/4);const lx=new T.Mesh(lg,hs);lx.scale.set(4.2,1,1);lx.position.set(0,450,0);lamps.add(lx);
  const gl=new T.Mesh(new T.PlaneGeometry(630,140),new T.MeshBasicMaterial({color:'#fff4d6'}));gl.rotation.x=-Math.PI/2;gl.position.set(0,428,0);lamps.add(gl);
  for(const x of[-300,300]){const ch=new T.Mesh(new T.CylinderGeometry(1.5,1.5,CY-480,6),std({color:'#222'}));ch.position.set(x,480+(CY-480)/2,0);lamps.add(ch);const p=new T.PointLight('#ffe7bd',.3,1400);p.position.set(x,410,0);scene.add(p);luzExtra.push(p)}}

/* rastro da branca */
const trailMat=new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.4,depthWrite:false,side:T.DoubleSide});
const trailMesh=new T.Mesh(new T.BufferGeometry(),trailMat);trailMesh.renderOrder=2;trailMesh.visible=false;scene.add(trailMesh);
let trail=[],trailEnd=0,trailDirty=false;
function trailTick(t){
  if(trailNew){trail=[];trailNew=false;trailEnd=0;trailDirty=true}
  if(anim){const cb=anim.B[0];if(!cb.in){const l=trail[trail.length-1];if(!l||Math.hypot(cb.x-l.x,cb.y-l.y)>3){trail.push({x:cb.x,y:cb.y});trailDirty=true}}}
  else if(trail.length&&!trailEnd)trailEnd=t;
  let op=.4;if(trailEnd){const e=(t-trailEnd)/1000;op=e<3?.4:.4*Math.max(0,1-(e-3)/1.5);if(op<=0){trail=[];trailEnd=0;trailDirty=true}}
  trailMat.opacity=op;
  if(!trailDirty)return;trailDirty=false;const n=trail.length;if(n<2){trailMesh.visible=false;return}
  const pos=new Float32Array(n*6),idx=[],w=4.5;
  for(let i=0;i<n;i++){const p=trail[i],q=trail[Math.min(n-1,i+1)],o=trail[Math.max(0,i-1)],dx=q.x-o.x,dy=q.y-o.y,d=Math.hypot(dx,dy)||1,nx=-dy/d*w,ny=dx/d*w,k=i===n-1?.4:1;
    pos.set([wx(p.x+nx*k),.75,wz(p.y+ny*k),wx(p.x-nx*k),.75,wz(p.y-ny*k)],i*6);if(i<n-1){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setIndex(idx);trailMesh.geometry.dispose();trailMesh.geometry=g;trailMesh.visible=true;
}
/* caçapa cantada */
const rings=POCK.map(([c,r])=>{const m=new T.Mesh(new T.RingGeometry(r+5,r+10,40),new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.35,side:T.DoubleSide}));m.rotation.x=-Math.PI/2;m.position.set(wx(c[0]),18.5,wz(c[1]));m.visible=false;scene.add(m);return m});
/* bolas, taco, mira */
const ballGeo=new T.SphereGeometry(R,40,28),balls={};
for(let n=0;n<16;n++){const m=new T.Mesh(ballGeo,new T.MeshPhysicalMaterial({map:ballTex(n),roughness:.18,clearcoat:1,clearcoatRoughness:.08}));m.castShadow=true;
  m.quaternion.setFromEuler(new T.Euler(n*1.3,n*2.1,n*.7));scene.add(m);balls[n]=m}
const texC={'8':Array.from({length:16},(_,n)=>balls[n].material.map)};let texMode='8';
function applyMode(){const k=st.mode==='sb'?'sb':'8';dLine.visible=st.mode==='sb';if(k===texMode)return;texMode=k;texC[k]=texC[k]||Array.from({length:16},(_,n)=>n===0?texC['8'][0]:ballTex(n,k));
  for(let n=1;n<16;n++){balls[n].material.map=texC[k][n];balls[n].material.needsUpdate=true}}
const dLine=(()=>{const P=[],v=(x,y)=>P.push(new T.Vector3(wx(x),.6,wz(y)));v(SBX,2);v(SBX,H-2);
  for(let i=0;i<32;i++){const a=Math.PI/2+i*Math.PI/32,b=a+Math.PI/32;v(SBX+Math.cos(a)*SBD,H/2+Math.sin(a)*SBD);v(SBX+Math.cos(b)*SBD,H/2+Math.sin(b)*SBD)}
  const l=new T.LineSegments(new T.BufferGeometry().setFromPoints(P),new T.LineBasicMaterial({color:'#e8f2e0',transparent:true,opacity:.55}));l.visible=false;scene.add(l);return l})();
const cue=new T.Group();scene.add(cue);const tipMat=std({color:'#3f88d6',roughness:.9}),tipBlue=new T.Color('#3f88d6'),tipWorn=new T.Color('#cdb48c');
{const part=(r0,r1,len,z,m)=>{const g=new T.CylinderGeometry(r1,r0,len,24);g.rotateX(Math.PI/2);g.translate(0,0,z+len/2);const o=new T.Mesh(g,m);o.castShadow=true;cue.add(o)};
  part(2.4,2.4,3,0,tipMat);part(2.5,2.6,10,3,std({color:'#f6f1e4',roughness:.3}));
  /* shaft de maple: veio fino ao longo do taco */
  const mapleT=ctex(64,512,(g,w,h)=>{g.fillStyle='#e6c690';g.fillRect(0,0,w,h);for(let i=0;i<70;i++){const x=Math.random()*w;g.strokeStyle=`rgba(150,100,50,${.04+Math.random()*.09})`;g.lineWidth=.6+Math.random()*1.4;g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+3,h*.3,x-3,h*.7,x+1,h);g.stroke()}noise(g,w,h,.05,1500)});
  /* antebraço com 4 pontas embutidas (ébano com filete claro) sobre madeira escura */
  const ptsT=ctex(512,512,(g,w,h)=>{const n1=grainDraw('#9a5a2a','#6a3418',41);n1(g,w,h);for(let k=0;k<4;k++){const cx=(k+.5)*w/4,hw=w/8*.78,tip=h*.78;
      for(const[c,o]of[['#efe6cf',0],['#111',4]]){g.fillStyle=c;g.beginPath();g.moveTo(cx-hw+o,0);g.lineTo(cx+hw-o,0);g.lineTo(cx,tip-o*3);g.closePath();g.fill()}}});
  /* empunhadura de linho trançado */
  const wrapT=ctex(128,256,(g,w,h)=>{g.fillStyle='#16110d';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=6){for(let x=0;x<w;x+=12){const o=(y/6)%2?6:0;g.fillStyle='rgba(120,100,80,.35)';g.fillRect(x+o,y,7,4)}}noise(g,w,h,.08,800)});
  wrapT.repeat.set(3,6);wrapT.wrapS=wrapT.wrapT=T.RepeatWrapping;
  const mJoint=std({color:'#d4d4d4',metalness:.9,roughness:.25});
  part(2.6,4.6,330,13,std({map:mapleT,roughness:.3}));part(4.7,4.8,6,343,mJoint);
  part(4.8,5.8,120,349,std({map:ptsT,roughness:.28}));part(5.8,6.3,70,469,std({map:wrapT,roughness:.85}));part(6.3,6.6,30,539,std({map:woodBT,roughness:.3}))
  /* anéis decorativos e borracha na ponta de trás (entram depois do índice 6, então os tacos especiais clonados não mudam) */
  part(5.8,5.8,1.6,468.2,mJoint);part(6.3,6.3,1.6,538.2,mJoint);part(6.6,6.5,4,569,std({color:'#0b0b0b',roughness:.6}))}
/* varal (estilingue), marreta e o taco lendário ensebado */
const sling=new T.Group(),slPouch=new T.Mesh(new T.BoxGeometry(16,9,7),std({color:'#e8d27a',roughness:.9}));sling.visible=false;scene.add(sling);sling.add(slPouch);
const slGeo=new T.BufferGeometry();slGeo.setAttribute('position',new T.BufferAttribute(new Float32Array(12),3));sling.add(new T.LineSegments(slGeo,new T.LineBasicMaterial({color:'#f2f2f2'})));
for(const x of[-45,45]){const g=new T.CylinderGeometry(2.4,3,60,10);g.translate(x,30-R,0);const o=new T.Mesh(g,std({color:'#8a5a32',roughness:.8}));o.castShadow=true;sling.add(o)}
function slingPose(px,pz){slPouch.position.set(px,0,pz);slGeo.attributes.position.array.set([-45,0,0,px-8,0,pz,45,0,0,px+8,0,pz]);slGeo.attributes.position.needsUpdate=true}
const gxCue=cue.clone();gxCue.visible=false;scene.add(gxCue);const ptlW=cue.clone(),clnW=cue.clone();[ptlW,clnW].forEach(g=>{g.visible=false;scene.add(g)});
{const grease=std({color:'#0d0a07',metalness:0,roughness:.75}),gold=std({color:'#e0b13a',metalness:.9,roughness:.25});gxCue.children.forEach((o,i)=>{if(i)o.material=i===1||i===3?gold:grease})}
/* cajado estelar e cajado de mago */
const starW=new T.Group(),mageW=new T.Group(),iceW=new T.Group(),timeW=new T.Group(),gravW=new T.Group();[iceW,timeW,gravW].forEach(g=>{g.visible=false;scene.add(g)});starW.visible=mageW.visible=false;scene.add(starW,mageW);
{const cyl=(par,r0,r1,len,z,m)=>{const g=new T.CylinderGeometry(r1,r0,len,14);g.rotateX(Math.PI/2);g.translate(0,0,z+len/2);const o=new T.Mesh(g,m);o.castShadow=true;par.add(o);return o};
  const pink=std({color:'#f07ab8',roughness:.4}),white=std({color:'#fbf3f7',roughness:.4}),gold=std({color:'#f5c542',metalness:.7,roughness:.3,emissive:'#5a3c00'});
  const sh=new T.Shape();for(let i=0;i<10;i++){const r=i%2?7:16,a=i/10*Math.PI*2+Math.PI/2;i?sh.lineTo(Math.cos(a)*r,Math.sin(a)*r):sh.moveTo(Math.cos(a)*r,Math.sin(a)*r)}
  const sg=new T.ExtrudeGeometry(sh,{depth:5,bevelEnabled:false});sg.translate(0,0,-2.5);const st_=new T.Mesh(sg,gold);st_.position.z=-14;st_.castShadow=true;starW.add(st_);
  for(const x of[-1,1]){const w=new T.Mesh(new T.CircleGeometry(12,3,0,Math.PI),white);w.position.set(x*14,4,-10);w.rotation.set(0,x*.5,x*.4);w.scale.set(1,.6,1);w.material.side=T.DoubleSide;starW.add(w)}
  cyl(starW,2.6,2.6,8,-6,pink);cyl(starW,2.2,2.6,240,2,white);for(let i=0;i<6;i++)cyl(starW,2.8,2.8,4,20+i*40,pink);cyl(starW,3.2,3.6,20,242,pink);cyl(starW,4.5,4.5,6,262,gold);
  const wood=std({color:'#5b3a1e',roughness:.9}),orbM=new T.MeshStandardMaterial({color:'#ff7a1a',emissive:'#ff5a00',emissiveIntensity:.9,roughness:.2});
  const orb=new T.Mesh(new T.SphereGeometry(8,20,14),orbM);orb.position.z=-6;mageW.add(orb);mageW.userData.orb=orbM;
  for(let i=0;i<3;i++){const c=new T.Mesh(new T.ConeGeometry(2,16,6),wood);const a=i/3*Math.PI*2;c.position.set(Math.cos(a)*7,Math.sin(a)*7,2);c.rotation.x=-Math.PI/2;c.rotation.z=a;mageW.add(c)}
  for(let i=0;i<9;i++){const g=new T.CylinderGeometry(3.4-i*.1,3.6-i*.1,32,9);g.rotateX(Math.PI/2);g.translate(Math.sin(i*1.7)*1.2,Math.cos(i*2.3)*1.2,10+i*31);const o=new T.Mesh(g,wood);o.castShadow=true;mageW.add(o)}}
{const cyl=(par,r0,r1,len,z,m)=>{const g=new T.CylinderGeometry(r1,r0,len,14);g.rotateX(Math.PI/2);g.translate(0,0,z+len/2);const o=new T.Mesh(g,m);o.castShadow=true;par.add(o);return o};
  const iceM=new T.MeshStandardMaterial({color:'#bfe9ff',roughness:.15,metalness:.1,transparent:true,opacity:.85,emissive:'#2a6a8a'});const cn=new T.ConeGeometry(4.5,28,8);cn.rotateX(-Math.PI/2);cn.translate(0,0,14);iceW.add(new T.Mesh(cn,iceM));cyl(iceW,3,4.6,320,26,iceM);for(let i=0;i<5;i++){const g=new T.OctahedronGeometry(5);const o=new T.Mesh(g,iceM);o.position.set(0,0,60+i*55);o.scale.set(1,1,2);iceW.add(o)}
  const navy=std({color:'#1e2a5a',roughness:.5}),gold=std({color:'#f2c14e',metalness:.8,roughness:.3,emissive:'#3a2800'});const dk=new T.Mesh(new T.CylinderGeometry(12,12,3,28),gold);dk.rotation.x=Math.PI/2;dk.position.z=-2;timeW.add(dk);
  const face=new T.Mesh(new T.CircleGeometry(10,28),std({color:'#fff8e8',roughness:.6}));face.position.z=-3.6;face.rotation.y=Math.PI;timeW.add(face);for(const[l,a]of[[7,0],[5,2]]){const h=new T.Mesh(new T.BoxGeometry(1.2,l,.6),std({color:'#222'}));h.position.set(Math.sin(a)*l/2,Math.cos(a)*l/2,-4);h.rotation.z=-a;timeW.add(h)}
  cyl(timeW,2.8,3.4,300,0,navy);for(let i=0;i<4;i++)cyl(timeW,3.8,3.8,5,40+i*70,gold);
  const pur=std({color:'#3a1f5c',roughness:.5}),orb=new T.Mesh(new T.SphereGeometry(7,18,12),new T.MeshStandardMaterial({color:'#b46cff',emissive:'#7a2cff',emissiveIntensity:.9,roughness:.2}));orb.position.z=-5;gravW.add(orb);
  const rg=new T.Mesh(new T.TorusGeometry(11,1,8,24),gold);rg.position.z=-5;gravW.add(rg);cyl(gravW,2.6,3.4,300,2,pur);
  ptlW.children.forEach((o,i)=>{o.material=i===0?tipMat:i===1?std({color:'#ff8a1f',emissive:'#7a3000'}):i===3?std({color:'#2f8bff',emissive:'#002a7a'}):std({color:'#eef1f4',roughness:.35})});
  clnW.children.forEach((o,i)=>{if(i)o.material=std({color:'#d8dde4',metalness:.95,roughness:.12})});}
const iceDots=new T.InstancedMesh(new T.CircleGeometry(9,10),new T.MeshBasicMaterial({color:'#c8f0ff',transparent:true,opacity:.55,depthWrite:false}),220);iceDots.count=0;scene.add(iceDots);
const ptlRing=['#ff8a1f','#2f8bff'].map(c=>{const m=new T.Mesh(new T.RingGeometry(16,23,32),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.9,side:T.DoubleSide}));m.rotation.x=-Math.PI/2;m.visible=false;scene.add(m);const sh=new T.Shape();sh.moveTo(70,0);sh.lineTo(52,-10);sh.lineTo(52,-3);sh.lineTo(24,-3);sh.lineTo(24,3);sh.lineTo(52,3);sh.lineTo(52,10);sh.lineTo(70,0);
  const ar=new T.Mesh(new T.ShapeGeometry(sh),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.9,side:T.DoubleSide}));ar.rotation.x=-Math.PI/2;scene.add(ar);m.userData.ar=ar;return m});
const gravRing=new T.Mesh(new T.RingGeometry(30,38,6),new T.MeshBasicMaterial({color:'#b46cff',transparent:true,opacity:.8,side:T.DoubleSide}));gravRing.rotation.x=-Math.PI/2;gravRing.visible=false;scene.add(gravRing);
const clM=[0,1].map(()=>{const m=new T.Mesh(ballGeo,new T.MeshStandardMaterial({color:'#ffffff',transparent:true,opacity:.45,emissive:'#6a8aff'}));m.visible=false;scene.add(m);return m});
function boltFx(x,y){const pts=[];for(let i=0;i<=10;i++){const k=i/10,j=i&&i<10?(Math.random()-.5)*30:0;pts.push(new T.Vector3(wx(x)+j,700*(1-k)+R,wz(y)-j))}const l=new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:'#e8f6ff',transparent:true}));scene.add(l);zapFx.push({l,t:0})}
const zapFx=[];
function zapLine(x1,y1,x2,y2){const pts=[];const n=8;for(let i=0;i<=n;i++){const k=i/n,j=i&&i<n?(Math.random()-.5)*14:0;pts.push(new T.Vector3(wx(x1+(x2-x1)*k)+j,R+4+Math.random()*6,wz(y1+(y2-y1)*k)-j))}
  const l=new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:'#9fe8ff',transparent:true}));scene.add(l);zapFx.push({l,t:0})}
function zapTick(dt){for(let i=zapFx.length-1;i>=0;i--){const z=zapFx[i];z.t+=dt;z.l.material.opacity=1-z.t/.3;if(z.t>.3){scene.remove(z.l);z.l.geometry.dispose();zapFx.splice(i,1)}}}
const pathGeo=new T.BufferGeometry();pathGeo.setAttribute('position',new T.BufferAttribute(new Float32Array(600),3));const pathLine=new T.Line(pathGeo,new T.LineBasicMaterial({color:'#ffd84a',transparent:true,opacity:.9}));pathLine.visible=false;scene.add(pathLine);let pathKey='',pathAt=0;
function starPath(B,c,a,p){const S=B.map(b=>({n:b.n,x:b.n===0?c.x:b.x,y:b.n===0?c.y:b.y,in:b.in})),q=S[0],v=60+Math.max(.5,p)*(VMAX-60);q.vx=Math.cos(a)*v;q.vy=Math.sin(a)*v;
  const log={first:null,pocketed:[],where:{},zaps:[]},arr=pathGeo.attributes.position.array;let n=0,ev=0,lx=q.vx,ly=q.vy;arr.set([wx(q.x),R*.5,wz(q.y)],0);n=1;quietSim=true;
  try{for(let i=0;i<1600&&n<199;i++){step(S,1/600,log);if(q.in)break;const cr=lx*q.vy-ly*q.vx,dt_=lx*q.vx+ly*q.vy;if(Math.abs(Math.atan2(cr,dt_))>.03){ev++;arr.set([wx(q.x),R*.5,wz(q.y)],n*3);n++;if(ev>=2)break}lx=q.vx;ly=q.vy;if(i%12===0){arr.set([wx(q.x),R*.5,wz(q.y)],n*3);n++}if(!q.vx&&!q.vy)break}}finally{quietSim=false}
  arr.set([wx(q.x),R*.5,wz(q.y)],n*3);n++;pathGeo.setDrawRange(0,n);pathGeo.attributes.position.needsUpdate=true;pathGeo.computeBoundingSphere()}
/* taco canhão: trilho preto com mola, alavanca vermelha e pistão de aço */
const gun=new T.Group(),gunBody=new T.Group(),gunRod=new T.Group(),gunHandle=new T.Group();gun.add(gunBody);gunBody.add(gunRod,gunHandle);gun.visible=false;scene.add(gun);
{const blk=std({color:'#17191b',roughness:.55,metalness:.3}),blk2=std({color:'#202326',roughness:.5,metalness:.4}),steel=std({color:'#d9dde2',metalness:.9,roughness:.22}),red=std({color:'#d8202a',roughness:.4});
  const cyl=(par,r,len,z,m)=>{const g=new T.CylinderGeometry(r,r,len,18);g.rotateX(Math.PI/2);g.translate(0,0,z+len/2);const o=new T.Mesh(g,m);o.castShadow=true;par.add(o);return o};
  const box=(par,w,h,len,z,m,x=0,y=0)=>{const g=new T.BoxGeometry(w,h,len);g.translate(x,y,z+len/2);const o=new T.Mesh(g,m);o.castShadow=true;par.add(o);return o};
  cyl(gunRod,2.3,3,0,std({color:'#f4f1ea',roughness:.6}));cyl(gunRod,1.5,110,3,steel);
  cyl(gunBody,3.2,6,52,steel);box(gunBody,11.6,13.6,8,58,steel);box(gunBody,10,12,330,66,blk);
  const n=46,tm=new T.InstancedMesh(new T.BoxGeometry(1,1,1),blk2,n*3),M=new T.Matrix4();let i=0;
  for(let k=0;k<n;k++){const z=76+k*6.8;M.makeScale(9,2.4,3.6).setPosition(0,7.1,z);tm.setMatrixAt(i++,M);M.makeScale(2.4,8,3.6).setPosition(6.1,0,z);tm.setMatrixAt(i++,M);M.makeScale(2.4,8,3.6).setPosition(-6.1,0,z);tm.setMatrixAt(i++,M)}
  tm.castShadow=true;gunBody.add(tm);box(gunBody,11,13,26,396,std({color:'#0e0f10',roughness:.95}));box(gunBody,1.2,3,150,140,std({color:'#050505',roughness:1}),-7.4,-1);
  box(gunHandle,4,3,4,-2,steel,-9,-1);{const g=new T.CylinderGeometry(2.7,2.7,15,16);g.rotateZ(Math.PI/2);g.translate(-18,-1,0);const o=new T.Mesh(g,red);o.castShadow=true;gunHandle.add(o)}}
const puffTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,2,32,32,30);r.addColorStop(0,'rgba(235,235,235,.9)');r.addColorStop(1,'rgba(235,235,235,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
let puffs=[];
function puff(x,y,z,dx,dz,n){for(let i=0;i<n;i++){const m=new T.Sprite(new T.SpriteMaterial({map:puffTex,transparent:true,depthWrite:false,opacity:.55}));m.position.set(x,y,z);scene.add(m);puffs.push({m,t:0,vx:dx*(30+Math.random()*60)+(Math.random()-.5)*40,vy:10+Math.random()*25,vz:dz*(30+Math.random()*60)+(Math.random()-.5)*40})}}
function puffTick(dt){puffs=puffs.filter(f=>{f.t+=dt;const k=f.t/.9;if(k>=1){scene.remove(f.m);f.m.material.dispose();return false}f.m.position.x+=f.vx*dt;f.m.position.y+=f.vy*dt;f.m.position.z+=f.vz*dt;const s=8+k*45;f.m.scale.set(s,s,1);f.m.material.opacity=.55*(1-k);return true})}
const lineGeo=new T.BufferGeometry();lineGeo.setAttribute('position',new T.BufferAttribute(new Float32Array(12),3));
const guide=new T.LineSegments(lineGeo,new T.LineBasicMaterial({color:'#ffffff',transparent:true,opacity:.65}));guide.frustumCulled=false;/* a geometria muda todo quadro: sem isso a esfera de limite fica velha e a linha some em alguns cantos */scene.add(guide);
const ghost=new T.Mesh(new T.RingGeometry(R-1.2,R,32),new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.7,side:T.DoubleSide}));ghost.rotation.x=-Math.PI/2;scene.add(ghost);
const handRing=new T.Mesh(new T.RingGeometry(R+4,R+7,32),new T.MeshBasicMaterial({color:'#5fb0ea',transparent:true,opacity:.9,side:T.DoubleSide}));handRing.rotation.x=-Math.PI/2;scene.add(handRing);

function predict(B,c,a){
  const dx=Math.cos(a),dy=Math.sin(a);let best=1e9,hit=null;
  for(const b of B){if(b.n===0||b.in)continue;const fx_=b.x-c.x,fy_=b.y-c.y,t=fx_*dx+fy_*dy;if(t<=0)continue;const d2=fx_*fx_+fy_*fy_-t*t;if(d2>4*R*R)continue;
    const th=t-Math.sqrt(4*R*R-d2);if(th<best){best=th;hit=b}}
  let tw=1e9;if(dx>0)tw=(W-R-c.x)/dx;else if(dx<0)tw=(R-c.x)/dx;if(dy>0)tw=Math.min(tw,(H-R-c.y)/dy);else if(dy<0)tw=Math.min(tw,(R-c.y)/dy);
  if(tw<best){best=tw;hit=null}return{x:c.x+dx*best,y:c.y+dy*best,hit};
}
