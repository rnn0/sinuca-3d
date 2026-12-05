/* ---------- cena 3D ---------- */
if(!window.THREE){$('load').textContent='Não consegui carregar o motor 3D. Recarregue a página.';throw new Error('three')}
const T=THREE,game=$('game');
const rd=new T.WebGLRenderer({antialias:true,logarithmicDepthBuffer:true});
rd.setPixelRatio(Math.min(1.5,devicePixelRatio||1));rd.outputEncoding=T.sRGBEncoding;rd.toneMapping=T.ACESFilmicToneMapping;rd.toneMappingExposure=1.05;
rd.shadowMap.enabled=true;rd.shadowMap.type=T.PCFSoftShadowMap;rd.shadowMap.autoUpdate=false;/* a luz e a mesa não se mexem: o mapa de sombra só é refeito quando algo muda (13-laco) */
game.insertBefore(rd.domElement,game.firstChild);rd.domElement.tabIndex=0;rd.domElement.setAttribute('aria-label','Mesa de sinuca 3D');
$('load').remove();
const scene=new T.Scene();scene.background=new T.Color('#140d0a');scene.fog=new T.Fog('#140d0a',4500,9000);
const cam=new T.PerspectiveCamera(50,16/9,4,90000);
const wx=x=>x-W/2,wz=y=>y-H/2;

function ctex(w,h,draw,rep){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=8;
  if(rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rep[0],rep[1])}return t}
function noise(g,w,h,a,n){for(let i=0;i<n;i++){g.fillStyle=`rgba(${Math.random()<.5?'0,0,0':'255,255,255'},${Math.random()*a})`;g.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*2,1+Math.random()*2)}}
/* feltro: fibras curtas em várias direções; a mesma imagem vira o relevo (bumpMap) */
const feltDraw=(base)=>(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);for(let i=0;i<26000;i++){const x=Math.random()*w,y=Math.random()*h,a=Math.random()*Math.PI,l=1+Math.random()*3,c=Math.random()<.5;
  g.strokeStyle=c?`rgba(0,0,0,${Math.random()*.2})`:`rgba(190,255,210,${Math.random()*.12})`;g.lineWidth=.7;g.beginPath();for(const dx of[-w,0,w])for(const dy of[-h,0,h]){g.moveTo(x+dx,y+dy);g.lineTo(x+dx+Math.cos(a)*l,y+dy+Math.sin(a)*l)}g.stroke()}};
const feltT=ctex(512,512,feltDraw('#0d5530'),[1/120,1/120]),feltBump=ctex(512,512,feltDraw('#808080'),[1/120,1/120]);feltBump.encoding=T.LinearEncoding;
const woodDraw=(base,dark)=>(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);for(let i=0;i<Math.round(h*.28);i++){g.strokeStyle=`rgba(${Math.random()<.6?dark:'255,200,150'},${.05+Math.random()*.12})`;g.lineWidth=1+Math.random()*3;const y0=Math.random()*h;for(const dy of[-h,0,h]){g.beginPath();for(let x=0;x<=w;x+=16){const y=y0+dy+Math.sin(x/w*Math.PI*6+i)*6;x?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}}};// emenda sem costura: senoide fecha no período da textura
/* madeira envernizada: veios retos com anéis, ruído contínuo (emenda sem costura) */
function vnoise(sz,seed){const r=[];let s0=seed;const rnd=()=>(s0=(s0*16807)%2147483647)/2147483647;for(let i=0;i<sz*sz;i++)r.push(rnd());
  return(x,y)=>{const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),g=(a,b)=>r[((b%sz+sz)%sz)*sz+((a%sz+sz)%sz)];
    return g(xi,yi)*(1-u)*(1-v)+g(xi+1,yi)*u*(1-v)+g(xi,yi+1)*(1-u)*v+g(xi+1,yi+1)*u*v}}
const grainDraw=(c0,c1,seed)=>(g,w,h)=>{const n1=vnoise(8,seed),n2=vnoise(64,seed+7),n3=vnoise(256,seed+3),id=g.createImageData(w,h),d=id.data,A=c0.match(/\w\w/g).map(x=>parseInt(x,16)),B=c1.match(/\w\w/g).map(x=>parseInt(x,16));
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const nx=x/w,ny=y/h,f=ny*14+n1(nx*8,ny*8)*1.6+n2(nx*64,ny*64)*.25,ring=Math.pow(.5+.5*Math.sin(f*Math.PI*2),3),fib=n3(nx*256*.25,ny*256)*.5,k=Math.min(1,ring*.7+fib*.45),i=(y*w+x)*4;
    for(let j=0;j<3;j++)d[i+j]=A[j]+(B[j]-A[j])*k;d[i+3]=255}g.putImageData(id,0,0)};
const woodT=ctex(1024,1024,grainDraw('#5a1f10','#341008',11),[1/300,1/300]);
const wood2T=ctex(512,512,woodDraw('#6e3a1c','30,10,0'));const woodBT=ctex(512,512,grainDraw('#5a1f10','#341008',29));
const wallT=ctex(256,256,(g,w,h)=>{g.fillStyle='#d8cdb0';g.fillRect(0,0,w,h);noise(g,w,h,.05,3000);
  const sprig=(x,y,s)=>{g.save();g.translate(x,y);g.rotate(s);g.strokeStyle='rgba(120,110,60,.55)';g.fillStyle='rgba(150,140,70,.45)';g.lineWidth=2;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(10,-25,0,-50);g.stroke();
    for(let i=0;i<4;i++){g.beginPath();g.ellipse(i%2?7:-7,-12-i*10,7,3.5,i%2?.6:-.6,0,7);g.fill()}g.restore()};
  sprig(64,96,.2);sprig(192,224,-.3);sprig(192,96,2.6);sprig(64,224,3.4)},[10,3]);
const carpetT=ctex(256,256,(g,w,h)=>{g.fillStyle='#5c1513';g.fillRect(0,0,w,h);noise(g,w,h,.14,14000)},[28,20]);
function ballTex(n,md='8'){return ctex(1024,512,(g,w,h)=>{g.scale(2,2);w/=2;h/=2;g.fillStyle=n===0||n>8?'#f4efe2':col(n,md);g.fillRect(0,0,w,h);
  if(n>8){g.fillStyle=col(n,md);g.fillRect(0,h*.27,w,h*.46)}
  if(n>0)for(const x of[w*.25,w*.75]){g.fillStyle='#fbf8f0';g.beginPath();g.ellipse(x,h/2,34,46,0,0,7);g.fill();g.fillStyle='#111';g.font='bold 50px Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(n,x,h/2+2)}
  if(n===0){g.fillStyle='#c52b2b';for(const[x,y]of[[128,128],[384,128],[256,30],[256,226]]){g.beginPath();g.arc(x,y,7,0,7);g.fill()}}})}
const std=(o)=>new T.MeshStandardMaterial(o);
/* junta objetos estáticos com material igual num só desenho (menos draw calls); a repetição da textura vai para o UV */
function mergeStatic(objs,cell=4000){
  const ids=new Map(),id=x=>{if(!x)return'-';if(!ids.has(x))ids.set(x,ids.size);return ids.get(x)},base=new Map(),bins=new Map();
  const I3=new T.Matrix3(),tk=t=>!t?'':t.matrix.equals(I3)?'T'+id(t):'I'+id(t.image)+'/'+t.wrapS+'/'+t.wrapT+'/'+t.encoding;
  const BAD=['normalMap','bumpMap','alphaMap','lightMap','aoMap','roughnessMap','metalnessMap','envMap','displacementMap','specularMap'];
  const mkey=m=>[m.type,m.color.getHex(),m.emissive?m.emissive.getHex():'',m.emissiveIntensity,m.roughness,m.metalness,m.side,m.fog,m.toneMapped,m.vertexColors,m.flatShading,m.depthWrite,m.depthTest,m.blending,tk(m.map),tk(m.emissiveMap)].join();
  const okM=m=>{if(!(m.isMeshStandardMaterial||m.isMeshBasicMaterial)||m.transparent||m.onBeforeCompile!==T.Material.prototype.onBeforeCompile||BAD.some(k=>m[k]))return false;
    for(const t of[m.map,m.emissiveMap])if(t)t.updateMatrix();return!m.map||!m.emissiveMap||m.map.matrix.equals(m.emissiveMap.matrix)};
  const cen=new T.Vector3();
  const all=[];for(const r of objs)r.traverse(o=>all.push(o));scene.updateMatrixWorld(true);
  for(const o of all){
    if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||o.children.length||!o.visible||!o.parent||o.renderOrder||!o.frustumCulled||!o.geometry.attributes.uv||!o.geometry.attributes.normal||o.geometry.morphAttributes.position)continue;
    const mats=Array.isArray(o.material)?o.material:[o.material];mats.forEach(m=>{if(m.map)m.map.updateMatrix()});if(!mats.every(okM))continue;
    if(o.matrixWorld.determinant()<=0)continue;
    const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry,n=g.attributes.position.count,grs=Array.isArray(o.material)&&g.groups.length?g.groups:[{start:0,count:n,materialIndex:0}];
    if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();cen.copy(o.geometry.boundingSphere.center).applyMatrix4(o.matrixWorld);
    const ck=Math.floor(cen.x/cell)+','+Math.floor(cen.z/cell)+','+o.castShadow+o.receiveShadow;
    for(const gr of grs){const m=mats[gr.materialIndex||0];if(!m)continue;const k=mkey(m)+'|'+ck;let b=bins.get(k);if(!b)bins.set(k,b={m,list:[],n:0,cs:o.castShadow,rs:o.receiveShadow});
      const c=Math.min(gr.count,n-gr.start);b.list.push({g,o,s:gr.start,c,uv:(m.map||m.emissiveMap||{}).matrix});b.n+=c}
    o.parent.remove(o);if(g!==o.geometry)o.geometry.dispose()}
  for(const r of objs)if(r.parent&&!r.isMesh&&r.type==='Group'){let left=0;r.traverse(o=>{if(o.isMesh)left++});if(!left)r.parent.remove(r)}
  const v=new T.Vector3(),nm=new T.Matrix3();let made=0;
  for(const b of bins.values()){const P=new Float32Array(b.n*3),N=new Float32Array(b.n*3),U=new Float32Array(b.n*2);let i=0;
    for(const p of b.list){const pa=p.g.attributes.position,na=p.g.attributes.normal,ua=p.g.attributes.uv,M=p.uv?p.uv.elements:null;nm.getNormalMatrix(p.o.matrixWorld);
      for(let j=p.s;j<p.s+p.c;j++,i++){v.fromBufferAttribute(pa,j).applyMatrix4(p.o.matrixWorld);P[i*3]=v.x;P[i*3+1]=v.y;P[i*3+2]=v.z;v.fromBufferAttribute(na,j).applyMatrix3(nm).normalize();N[i*3]=v.x;N[i*3+1]=v.y;N[i*3+2]=v.z;
        const x=ua.getX(j),y=ua.getY(j);U[i*2]=M?M[0]*x+M[3]*y+M[6]:x;U[i*2+1]=M?M[1]*x+M[4]*y+M[7]:y}}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('uv',new T.BufferAttribute(U,2));
    const m=b.m.clone();for(const k of['map','emissiveMap'])if(m[k]&&!m[k].matrix.equals(I3)){const key=tk(m[k]);if(!base.has(key)){const t=m[k].clone();t.repeat.set(1,1);t.offset.set(0,0);t.rotation=0;t.center.set(0,0);t.needsUpdate=true;base.set(key,t)}m[k]=base.get(key)}
    const o=new T.Mesh(g,m);o.castShadow=b.cs;o.receiveShadow=b.rs;o.matrixAutoUpdate=false;scene.add(o);made++}
  return made}
const mFelt=std({map:feltT,bumpMap:feltBump,bumpScale:.8,roughness:1}),mCush=std({map:feltT,bumpMap:feltBump,bumpScale:.8,roughness:1,color:'#d8e8dc'});
/* trilho: verniz (clearcoat) em Média/Alta; na Baixa fica o material simples */
const mWoodLo=std({map:woodT,roughness:.45,metalness:.05}),mWoodHi=new T.MeshPhysicalMaterial({map:woodT,roughness:.55,clearcoat:.9,clearcoatRoughness:.18}),mWood=mWoodHi;
const mWood2=std({map:wood2T,roughness:.6}),mWoodB=std({map:woodBT,roughness:.45}),mBlack=std({color:'#060606',roughness:.9,side:T.DoubleSide});
function box(w,h,d,m,x,y,z,parent=scene){const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);parent.add(o);return o}

/* mesa */
function arcPts(c,r,A,B,n=14,near=false){const a0=Math.atan2(A[1]-c[1],A[0]-c[0]),a1=Math.atan2(B[1]-c[1],B[0]-c[0]);let d=((a1-a0)%(2*Math.PI)+2*Math.PI)%(2*Math.PI);
  const m=a0+d/2;if((Math.cos(m)*(c[0]-W/2)+Math.sin(m)*(c[1]-H/2)<0)!==near)d-=2*Math.PI;const o=[];for(let i=0;i<=n;i++){const a=a0+d*i/n;o.push([c[0]+Math.cos(a)*r,c[1]+Math.sin(a)*r])}return o}
const q=Math.sqrt(625-256),q2=Math.sqrt(484-16);
const POCK=[[[-10,-10],25,[-26,-10+q],[-10+q,-26]],[[W/2,-22],22,[W/2-q2,-26],[W/2+q2,-26]],[[W+10,-10],25,[W+10-q,-26],[W+26,-10+q]],
  [[W+10,H+10],25,[W+26,H+10-q],[W+10-q,H+26]],[[W/2,H+22],22,[W/2+q2,H+26],[W/2-q2,H+26]],[[-10,H+10],25,[-10+q,H+26],[-26,H+10-q]]];
const holePts=[];for(const[c,r,A,B]of POCK)holePts.push(...arcPts(c,r,A,B));
const toShape=(pts,S=T.Shape)=>{const s=new S();pts.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();return s};
function ext(shape,depth,m,top,bv=0){const g=new T.ExtrudeGeometry(shape,bv?{depth:depth-2*bv,bevelEnabled:true,bevelThickness:bv,bevelSize:bv,bevelOffset:-bv,bevelSegments:3,curveSegments:24}:{depth,bevelEnabled:false,curveSegments:24});if(bv)g.translate(0,0,bv);const o=new T.Mesh(g,m);o.rotation.x=Math.PI/2;o.position.set(-W/2,top,-H/2);scene.add(o);return o}
/* o feltro contorna a caçapa pelo lado de dentro, então o buraco fica aberto e o forro aparece */
const feltPts=[];for(const[c,r,A,B]of POCK)feltPts.push(...arcPts(c,r,A,B,14,true));
const felt=ext(toShape(feltPts),4,mFelt,0);felt.receiveShadow=true;
const tl=[[CG,0],[W/2-SG,0],[W/2-SG+5.6,-26],[CG-26,-26]],lf=[[0,CG],[0,H-CG],[-26,H-CG+26],[-26,CG-26]];
const mx=p=>p.map(([x,y])=>[W-x,y]),my=p=>p.map(([x,y])=>[x,H-y]);
for(const p of[tl,mx(tl),my(tl),mx(my(tl)),lf,mx(lf)]){const o=ext(toShape(p),14,mCush,14);o.receiveShadow=true;o.castShadow=true;
  const a=o.geometry.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),d=Math.max(-x,x-W,-y,y-H,0);if(a.getZ(i)<.01&&d>20)a.setZ(i,-3.2)}a.needsUpdate=true;o.geometry.computeVertexNormals()}
const RW=80,outer=new T.Shape();outer.moveTo(-26-RW+40,-26-RW);
{const x0=-26-RW,y0=-26-RW,x1=W+26+RW,y1=H+26+RW,r=40;outer.lineTo(x1-r,y0);outer.quadraticCurveTo(x1,y0,x1,y0+r);outer.lineTo(x1,y1-r);outer.quadraticCurveTo(x1,y1,x1-r,y1);outer.lineTo(x0+r,y1);outer.quadraticCurveTo(x0,y1,x0,y1-r);outer.lineTo(x0,y0+r);outer.quadraticCurveTo(x0,y0,x0+r,y0)}
outer.holes.push(toShape(holePts,T.Path));
const rail=ext(outer,66,mWood,17,3.5);/* bordas arredondadas */rail.receiveShadow=true;
{const t=woodBT.clone();t.needsUpdate=true;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(2.2,.3);const mB=std({map:t,roughness:.5,color:'#b89a90'});box(W+2*RW+40,150,H+2*RW+40,mB,0,-49-75,0).receiveShadow=true;
  /* friso de madeira clara entre o trilho e a caixa */box(W+2*RW+52,8,H+2*RW+52,std({map:t,roughness:.35,color:'#e0c0a0'}),0,-52,0)}
box(W+2*RW+70,16,H+2*RW+70,mWood2,0,-49-150-8,0);
{const pr=[[0,0],[34,0],[36,6],[28,14],[24,30],[30,52],[22,70],[26,86],[38,94],[38,100],[0,100]].map(([r,y])=>new T.Vector2(r,y)),lg=new T.LatheGeometry(pr,20);lg.translate(0,-310,0);
  for(const x of[-W/2-40,0,W/2+40])for(const z of[-H/2-40,H/2+40]){const o=new T.Mesh(lg,mWood2);o.position.set(x,0,z);o.castShadow=true;scene.add(o)}}
const mLeather=std({color:'#17100c',roughness:.55});
/* caçapa: forro de couro que escurece com a profundidade, costura perto da boca e rede no fundo */
const linerT=ctex(256,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#4a3020');gr.addColorStop(.25,'#2a1a10');gr.addColorStop(.7,'#0c0806');gr.addColorStop(1,'#030202');g.fillStyle=gr;g.fillRect(0,0,w,h);
  noise(g,w,h,.12,5000);g.strokeStyle='rgba(210,180,140,.55)';g.lineWidth=2;g.setLineDash([6,5]);g.beginPath();g.moveTo(0,22);g.lineTo(w,22);g.stroke()});
const netT=ctex(256,256,(g,w,h)=>{g.fillStyle='#050403';g.fillRect(0,0,w,h);g.strokeStyle='rgba(150,120,85,.75)';g.lineWidth=3;for(let i=-8;i<16;i++){g.beginPath();g.moveTo(i*32,0);g.lineTo(i*32+h,h);g.stroke();g.beginPath();g.moveTo(i*32,h);g.lineTo(i*32+h,0);g.stroke()}
  const gr=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);gr.addColorStop(0,'rgba(0,0,0,.2)');gr.addColorStop(1,'rgba(0,0,0,.85)');g.fillStyle=gr;g.fillRect(0,0,w,h)});
const mLiner=std({map:linerT,roughness:.6,side:T.DoubleSide}),mNet=std({map:netT,roughness:.9});
for(const[c,r]of POCK){
  const cup=new T.Mesh(new T.CylinderGeometry(r-.4,r*.82,62,32,1,true),mLiner);cup.position.set(wx(c[0]),-14,wz(c[1]));scene.add(cup);
  const nb=new T.Mesh(new T.CircleGeometry(r*.83,32),mNet);nb.rotation.x=-Math.PI/2;nb.position.set(wx(c[0]),-44.5,wz(c[1]));scene.add(nb);
  const rim=new T.Mesh(new T.TorusGeometry(r+1.5,3.2,8,40),mLeather);rim.rotation.x=Math.PI/2;rim.scale.z=.45;rim.position.set(wx(c[0]),16.6,wz(c[1]));scene.add(rim);}
const mDia=new T.MeshStandardMaterial({color:'#f3ecdc',roughness:.25,metalness:.2});
const dia=(x,y)=>{const d=new T.Mesh(new T.CircleGeometry(4.5,4),mDia);d.rotation.x=-Math.PI/2;d.position.set(wx(x),17.3,wz(y));scene.add(d)};
for(let k=1;k<8;k++)if(k!==4){dia(W*k/8,-66);dia(W*k/8,H+66)}for(let k=1;k<4;k++){dia(-66,H*k/4);dia(W+66,H*k/4)}
{const sp=new T.Mesh(new T.CircleGeometry(2.5,12),new T.MeshBasicMaterial({color:'#cfe6d2',transparent:true,opacity:.6}));sp.rotation.x=-Math.PI/2;sp.position.set(wx(W*.75),4.3,0);scene.add(sp)}

/* boteco */
const barC0=scene.children.length;
const FY=-310,CY=700,RX=2900,RZ=2000,TH=480,DX0=350,DX1=1450,DTOP=FY+860,DOOR=FY+770;
const plane=(w,h,m,x,y,z,rx,ry)=>{const o=new T.Mesh(new T.PlaneGeometry(w,h),m);o.position.set(x,y,z);o.rotation.set(rx||0,ry||0,0);scene.add(o);return o};
const rep=(t,x,y)=>{const c=t.clone();c.needsUpdate=true;c.wrapS=c.wrapT=T.RepeatWrapping;c.repeat.set(x,y);return c};
/* caquinho: cacos irregulares (Voronoi que emenda nas bordas) com rejunte claro; maioria vermelho, alguns preto, amarelo e branco */
const caqT=ctex(768,768,(g,w,h)=>{const n=14,s=w/n,P=[],C=[];let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){P.push([(i+.15+rnd()*.7)*s,(j+.15+rnd()*.7)*s]);const k=rnd();
    C.push(k<.03?[222,216,200]:k<.07?[40,37,35]:k<.09?[200,158,42]:[118+rnd()*42|0,30+rnd()*18|0,24+rnd()*12|0])}
  const id=g.createImageData(w,h),d=id.data;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const ci=Math.floor(x/s),cj=Math.floor(y/s);let d1=1e9,d2=1e9,b=0;
    for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){const ii=(ci+di+n)%n,jj=(cj+dj+n)%n,p=P[jj*n+ii],px=p[0]+(ci+di-ii)*s,py=p[1]+(cj+dj-jj)*s,q=(px-x)**2+(py-y)**2;
      if(q<d1){d2=d1;d1=q;b=jj*n+ii}else if(q<d2)d2=q}
    const e=Math.sqrt(d2)-Math.sqrt(d1),o=(y*w+x)*4,gr=e<2.2,c=C[b],v=(Math.sin(x*.9+y*1.3)*.5+.5)*6;
    if(gr){d[o]=196+v;d[o+1]=188+v;d[o+2]=174+v}else{const k=e<5?.85+e*.03:1;d[o]=c[0]*k+v;d[o+1]=c[1]*k+v;d[o+2]=c[2]*k+v}d[o+3]=255}
  g.putImageData(id,0,0);noise(g,w,h,.05,9000)});
/* azulejo 15x15 com rejunte, leve variação de tom e borda arredondada */
const tileT=ctex(512,512,(g,w,h)=>{g.fillStyle='#9a9c94';g.fillRect(0,0,w,h);const s=w/4,j=3;for(let i=0;i<4;i++)for(let k=0;k<4;k++){const x=i*s+j,y=k*s+j,z=s-2*j;
  g.fillStyle=`hsl(${70+Math.random()*30},${6+Math.random()*6}%,${86+Math.random()*5}%)`;g.fillRect(x,y,z,z);
  let gr=g.createLinearGradient(x,y,x,y+z);gr.addColorStop(0,'rgba(255,255,255,.35)');gr.addColorStop(.08,'rgba(255,255,255,0)');gr.addColorStop(.92,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.14)');g.fillStyle=gr;g.fillRect(x,y,z,z);
  gr=g.createLinearGradient(x,y,x+z,y);gr.addColorStop(0,'rgba(255,255,255,.25)');gr.addColorStop(.08,'rgba(255,255,255,0)');gr.addColorStop(.92,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.1)');g.fillStyle=gr;g.fillRect(x,y,z,z)}
  noise(g,w,h,.04,4000)});
const paintT=ctex(512,512,(g,w,h)=>{g.fillStyle='#e6cf86';g.fillRect(0,0,w,h);for(let i=0;i<45;i++){const x=Math.random()*w,y=Math.random()*h,r=20+Math.random()*90,gr=g.createRadialGradient(x,y,0,x,y,r);
  gr.addColorStop(0,'rgba(120,85,25,.10)');gr.addColorStop(1,'rgba(120,85,25,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r)}noise(g,w,h,.05,5000)});
const sign=(w,h,draw)=>ctex(w,h,draw);
const floor=plane(2*RX,2*RZ,std({map:rep(caqT,2*RX/620,2*RZ/620),roughness:.45,color:'#cdbfb6'}),0,FY,0,-Math.PI/2);floor.receiveShadow=true;
plane(2*RX,2*RZ,std({color:'#eceae2',roughness:1}),0,CY,0,Math.PI/2);
const mBand=std({color:'#2f7d4f',roughness:.4});
function seg(wall,a0,a1,y0,y1,tex,unit,rough){const w=a1-a0,h=y1-y0,m=std({map:rep(tex,w/unit,h/unit),roughness:rough}),c=(a0+a1)/2,y=(y0+y1)/2;
  if(wall==='L')plane(w,h,m,c,y,-RZ);else if(wall==='R')plane(w,h,m,c,y,RZ,0,Math.PI);else if(wall==='B')plane(w,h,m,RX,y,c,0,-Math.PI/2);else plane(w,h,m,-RX,y,c,0,Math.PI/2)}
function wallPart(wall,a0,a1,top=CY){seg(wall,a0,a1,FY,FY+TH,tileT,236,.3);seg(wall,a0,a1,FY+TH,top,paintT,620,.95);const L=a1-a0,c=(a0+a1)/2;
  if(wall==='L')box(L,16,6,mBand,c,FY+TH,-RZ+3);else if(wall==='R')box(L,16,6,mBand,c,FY+TH,RZ-3);else if(wall==='B')box(6,16,L,mBand,RX-3,FY+TH,c);else box(6,16,L,mBand,-RX+3,FY+TH,c)}
wallPart('L',-RX,RX);wallPart('B',-RZ,RZ);wallPart('F',-RZ,RZ);wallPart('R',-RX,DX0);wallPart('R',DX1,RX);seg('R',DX0,DX1,DTOP,CY,paintT,620,.95);
// porta de aço meio aberta e a rua
const steelT=ctex(64,256,(g,w,h)=>{for(let y=0;y<h;y+=16){const gr=g.createLinearGradient(0,y,0,y+16);gr.addColorStop(0,'#8b9096');gr.addColorStop(.5,'#c9cdd1');gr.addColorStop(1,'#5f6469');g.fillStyle=gr;g.fillRect(0,y,w,16)}noise(g,w,h,.1,800)});
plane(DX1-DX0,DTOP-DOOR,std({map:rep(steelT,6,(DTOP-DOOR)/90),metalness:.55,roughness:.45}),(DX0+DX1)/2,(DOOR+DTOP)/2,RZ-4,0,Math.PI);
box(DX1-DX0+40,70,70,std({color:'#6d7277',metalness:.6,roughness:.4}),(DX0+DX1)/2,DTOP+35,RZ-35);
for(const x of[DX0,DX1])box(24,DTOP-FY,30,std({color:'#7a7f84',metalness:.5,roughness:.5}),x,(FY+DTOP)/2,RZ-12);
// teto: fluorescentes e ventilador
const mTube=new T.MeshBasicMaterial({color:'#f3fbff'});
const TUBES=[[-1500,-900],[-1500,900],[1500,-900],[1500,900],[-600,-1100],[600,1150]];
for(const[x,z]of TUBES){box(320,10,22,std({color:'#ddd'}),x,CY-6,z);box(300,8,12,mTube,x,CY-14,z)}
const fan=new T.Group();fan.position.set(1000,CY-90,-650);scene.add(fan);
{const mF=std({color:'#d9d4c8',roughness:.6});const rod=new T.Mesh(new T.CylinderGeometry(4,4,80,8),mF);rod.position.y=45;fan.add(rod);fan.add(new T.Mesh(new T.CylinderGeometry(34,30,26,20),mF));
  for(let i=0;i<3;i++){const b=new T.Mesh(new T.BoxGeometry(300,4,52),std({map:woodBT,roughness:.5}));b.position.set(Math.cos(i*2.094)*170,-6,Math.sin(i*2.094)*170);b.rotation.y=-i*2.094;fan.add(b)}}
// balcão com azulejo, inox, estufa de salgados e banquetas
box(2400,430,170,faceMats(tileT,2400,430,170,236,.3),-500,FY+215,-RZ+520);
{const mInox=std({color:'#c9ccd0',metalness:.85,roughness:.22}),tp=rplate(2440,210,16,14,mInox);tp.rotation.x=-Math.PI/2;tp.position.set(-500,FY+438,-RZ+515);scene.add(tp);
  /* rodapé escuro recuado e friso de inox na quina do azulejo */box(2380,34,160,std({color:'#2a2522',roughness:.7}),-500,FY+17,-RZ+512);box(2404,10,6,mInox,-500,FY+425,-RZ+606)}
box(520,170,160,std({color:'#e8f4f8',transparent:true,opacity:.25,roughness:.05,metalness:.1}),-250,FY+531,-RZ+515);
box(520,8,160,std({color:'#b9b9b9',metalness:.7,roughness:.3}),-250,FY+620,-RZ+515);
{const mC=std({color:'#c87a2e',roughness:.7});for(let i=0;i<9;i++){const x=-450+(i%5)*95+(i>4?45:0),z=-RZ+480+(i>4?60:0);
  const top=new T.Mesh(new T.ConeGeometry(17,34,14),mC);top.position.set(x,FY+478,z);scene.add(top);const bot=new T.Mesh(new T.SphereGeometry(17,14,10),mC);bot.position.set(x,FY+458,z);scene.add(bot)}}
for(let i=0;i<5;i++){const x=-1500+i*380,z=-RZ+700;box(12,270,12,std({color:'#aab0b6',metalness:.8,roughness:.3}),x,FY+135,z);
  const s=new T.Mesh(new T.CylinderGeometry(60,56,30,24),std({color:'#b0151b',roughness:.45}));s.position.set(x,FY+285,z);scene.add(s)}
// prateleira de cachaça e placas
const glass=['#d9c9a0','#b5781f','#e8e2c8','#355e2a','#7a4a12','#cfd9d2'];
for(const y of[FY+600,FY+760]){box(1500,12,100,mWood2,-1100,y,-RZ+52);
  for(let i=0;i<15;i++){const x=-1800+i*95+(y>FY+700?45:0),m=std({color:glass[(i*5+(y|0))%glass.length],roughness:.08,transparent:true,opacity:.8});
    const b=new T.Mesh(new T.CylinderGeometry(18,18,85,14),m);b.position.set(x,y+48,-RZ+55);scene.add(b);const n=new T.Mesh(new T.CylinderGeometry(6,14,36,10),m);n.position.set(x,y+108,-RZ+55);scene.add(n);
    const ck=new T.Mesh(new T.CylinderGeometry(6.5,6.5,10,8),std({color:'#8a5a2b'}));ck.position.set(x,y+130,-RZ+55);scene.add(ck)}}
plane(420,110,std({map:sign(420,110,(g,w,h)=>{g.fillStyle='#fff7dc';g.fillRect(0,0,w,h);g.strokeStyle='#b0151b';g.lineWidth=8;g.strokeRect(6,6,w-12,h-12);
  g.fillStyle='#b0151b';let fs=50;do{g.font=`bold ${fs}px Arial`;fs-=2}while(g.measureText('FIADO SÓ AMANHÃ').width>w-50&&fs>12);g.textAlign='center';g.textBaseline='middle';g.fillText('FIADO SÓ AMANHÃ',w/2,h/2+3)}),roughness:.8}),300,FY+640,-RZ+9);
plane(520,380,std({map:sign(520,380,(g,w,h)=>{g.fillStyle='#1d2a22';g.fillRect(0,0,w,h);g.strokeStyle='#7a5530';g.lineWidth=18;g.strokeRect(0,0,w,h);g.fillStyle='#f4f1e6';g.font='bold 40px "Comic Sans MS",cursive';g.textAlign='center';g.fillText('CARDÁPIO',w/2,62);
  g.font='28px "Comic Sans MS",cursive';g.textAlign='left';const it=[['Cerveja 600ml','12,00'],['Dose de cachaça','5,00'],['Coxinha','7,00'],['Porção de fritas','25,00'],['Ficha da sinuca','2,00']];
  it.forEach(([a,b],i)=>{g.fillText(a,34,122+i*50);g.textAlign='right';g.fillText(b,w-34,122+i*50);g.textAlign='left'})}),roughness:.9}),RX-14,FY+640,-120,0,-Math.PI/2);
// TV com futebol
box(30,250,420,std({color:'#151515',roughness:.4}),RX-60,FY+790,-850);box(50,20,20,std({color:'#333',metalness:.6}),RX-25,FY+790,-850);
/* placar do bar: confrontos da mesa e ranking geral (tabela partidas no Supabase) */
let mesaCode='',scoreRows=[],dbc=null,eloRows=[],boardPg=0;
function db(){const cfg=window.SINUCA_CONFIG||{};if(!dbc&&window.supabase&&cfg.url&&cfg.key&&!/COLE_AQUI/.test(cfg.url+cfg.key))try{dbc=window.supabase.createClient(cfg.url,cfg.key)}catch(e){}return dbc&&dbc.from?dbc:null}
const boardC=[0,1].map(()=>{const c=document.createElement('canvas');c.width=760;c.height=540;return c}),boardT=boardC.map(c=>{const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;return t});
boardT.forEach((t,i)=>{box(16,500,700,mWood2,-RX+8,FY+660,i?520:-420);plane(680,483,new T.MeshBasicMaterial({map:t,color:'#d8d8d8'}),-RX+17,FY+660,i?520:-420,0,Math.PI/2)});
const nk=n=>String(n||'').trim().toLowerCase();
function drawBoards(err){
  const show=(i,title,lines,empty)=>{title=tr(title);empty=tr(empty);lines=lines.map(([a,b])=>[tr(a),tr(b)]);const g=boardC[i].getContext('2d'),w=760,h=540;g.fillStyle='#1d2a22';g.fillRect(0,0,w,h);g.strokeStyle='#7a5530';g.lineWidth=18;g.strokeRect(0,0,w,h);
    g.fillStyle='#ffd84a';g.font='bold 44px "Comic Sans MS",cursive';g.textAlign='center';g.fillText(title,w/2,66);g.fillStyle='#f4f1e6';g.font='38px "Comic Sans MS",cursive';
    if(!lines.length){g.font='32px "Comic Sans MS",cursive';empty.split('\n').forEach((l,j)=>g.fillText(l,w/2,h/2+j*44))}
    lines.slice(0,8).forEach(([a,b],j)=>{const y=130+j*52;let fs=38;do{g.font=fs+'px "Comic Sans MS",cursive';fs-=2}while(g.measureText(a+b).width>w-110&&fs>18);g.textAlign='left';g.fillText(a,40,y);g.textAlign='right';g.fillText(b,w-40,y)});boardT[i].needsUpdate=true};
  const disp={};for(const r of scoreRows)for(const n of[r.vencedor,r.perdedor])if(!disp[nk(n)])disp[nk(n)]=n;
  const pairs={};for(const r of scoreRows){if(r.mesa!==mesaCode)continue;const A=nk(r.vencedor),B=nk(r.perdedor),k=[A,B].sort().join('|');const o=pairs[k]=pairs[k]||{};o[A]=(o[A]||0)+1}
  show(0,mesaCode?'CONFRONTOS · MESA '+mesaCode.toUpperCase():'CONFRONTOS DA MESA',Object.entries(pairs).map(([k,o])=>{const[A,B]=k.split('|');return[disp[A]+' x '+disp[B],(o[A]||0)+' x '+(o[B]||0)]}),err||(mesaCode?'Nenhuma partida terminada\nnesta mesa ainda.':'Entre numa mesa online\npara ver os confrontos.'));
  const wins={},rkw={};for(const r of scoreRows){const A=nk(r.vencedor);wins[A]=(wins[A]||0)+1;if(r.ranqueada)rkw[A]=(rkw[A]||0)+1;const L=nk(r.perdedor);wins[L]=wins[L]||0}
  if(boardPg&&eloRows.length){show(1,'RANKING RANQUEADO · ELO',eloRows.slice(0,8).map((r,j)=>[(j+1)+'º '+r.nome+' · '+liga(r.elo).n,r.elo+' ('+r.vitorias+'V '+r.derrotas+'D)']),'');return}
  show(1,'RANKING DO BAR',Object.entries(wins).sort((a,b)=>b[1]-a[1]).map(([n,v],j)=>[(j+1)+'º '+disp[n],v+(v===1?' vitória':' vitórias')+(rkw[n]?' ('+rkw[n]+' rank.)':'')]),err||'Ninguém venceu ainda.\nSeja o primeiro!');
}
async function loadScores(){const d=db();if(!d){drawBoards('Placar disponível\nsó no site online.');return}
  try{let{data,error}=await d.from('partidas').select('mesa,vencedor,perdedor,ranqueada').order('id',{ascending:false}).limit(5000);if(error)({data,error}=await d.from('partidas').select('mesa,vencedor,perdedor').order('id',{ascending:false}).limit(5000));if(error)throw error;scoreRows=data||[];const e=await d.from('elo').select('nome,nome_key,elo,pico,partidas,vitorias,derrotas').order('elo',{ascending:false}).limit(1000);if(!e.error)eloRows=e.data||[];drawBoards();uiElo()}catch(e){console.warn('placar',e);drawBoards('Placar fora do ar\n('+String(e&&(e.code||e.message)||'erro').slice(0,30)+')')}}
/* conta anônima (sem e-mail) para ser dono do apelido; o placar só aceita partida confirmada pelos dois jogadores */
let authP=null;
function ensureAuth(){const d=db();if(!d||!d.auth)return Promise.resolve(false);if(!authP)authP=(async()=>{try{const{data}=await d.auth.getSession();if(data&&data.session)return true;const r=await d.auth.signInAnonymously();if(r.error)throw r.error;return true}catch(e){console.warn('login anônimo',e);authP=null;return false}})();return authP}
async function reservarNick(){const d=db(),n=clean($('nick').value).trim();if(!d||!n)return'invalido';if(!await ensureAuth())return'sem_login';
  try{const{data,error}=await d.rpc('reservar_apelido',{p_nome:n});if(error)return error.code==='PGRST202'?'sem_sql':'erro';return data}catch(e){return'erro'}}
/* conta de verdade (e-mail e senha): exigida no ranqueado; os apelidos da conta anônima passam para ela (supabase/contas.sql) */
async function contaUser(){const d=db();if(!d||!d.auth)return null;try{const{data}=await d.auth.getSession();return data&&data.session?data.session.user:null}catch(e){return null}}
const temConta=u=>!!(u&&!u.is_anonymous&&u.email);
async function uiConta(){const u=await contaUser(),ok=temConta(u);$('cst').textContent=ok?'Conta: '+u.email:'Ranqueado exige conta.';$('cbt').textContent=ok?'Sair da conta':'Criar conta / Entrar';if(ok)$('cfm').hidden=true}
const errConta=e=>{const m=String(e&&e.message||e||'');return/invalid login/i.test(m)?'E-mail ou senha errados.':/already|registered|exists/i.test(m)?'Esse e-mail já tem conta: use Entrar.':/not confirmed/i.test(m)?'Confirme o e-mail (link que chegou) e depois clique em Entrar.':/password/i.test(m)?'Senha fraca: use pelo menos 6 caracteres.':/rate|too many/i.test(m)?'Muitas tentativas. Espere um pouco.':/email/i.test(m)?'E-mail inválido.':'Não deu certo: '+m.slice(0,80)};
async function transferirApelidos(){const d=db();let t=null;try{t=localStorage.getItem('sinuca-transf')}catch(e){}if(!d||!t||!temConta(await contaUser()))return;
  try{const{error}=await d.rpc('concluir_transferencia',{p_token:t});if(!error)try{localStorage.removeItem('sinuca-transf')}catch(e){}}catch(e){}}
async function contaAcao(criar){if(!lgpdOk()){lgpdPede(()=>contaAcao(criar));return}const d=db(),em=$('cem').value.trim(),pw=$('cpw').value,ms=$('cms');if(!d||!d.auth){ms.textContent='Contas só no site online.';return}
  if(!/^\S+@\S+\.\S+$/.test(em)||pw.length<6){ms.textContent='Digite um e-mail e uma senha de pelo menos 6 caracteres.';return}
  ms.textContent=criar?'Criando conta…':'Entrando…';$('ccr').disabled=$('cen').disabled=true;
  try{await ensureAuth();const u=await contaUser();if(u&&u.is_anonymous){const r=await d.rpc('preparar_transferencia');if(!r.error&&r.data)try{localStorage.setItem('sinuca-transf',r.data)}catch(e){}}
    const r=criar?await d.auth.signUp({email:em,password:pw}):await d.auth.signInWithPassword({email:em,password:pw});if(r.error)throw r.error;
    if(!r.data.session){ms.textContent='Conta criada! Abra o link que chegou no seu e-mail e depois clique em Entrar.';return}
    authP=Promise.resolve(true);await transferirApelidos();$('cpw').value='';ms.textContent='';await uiConta();uiElo();$('nst').textContent=criar?'Conta criada! Agora você pode jogar ranqueado.':'Você entrou na sua conta.'}
  catch(e){ms.textContent=errConta(e)}finally{$('ccr').disabled=$('cen').disabled=false}}
async function contaBotao(){if(temConta(await contaUser())){const d=db();try{await d.auth.signOut()}catch(e){}authP=null;await uiConta();$('nst').textContent='Você saiu da conta.';return}const f=$('cfm');f.hidden=!f.hidden;if(!f.hidden)$('cem').focus()}
$('cbt').onclick=contaBotao;$('ccr').onclick=()=>contaAcao(true);$('cen').onclick=()=>contaAcao(false);$('cpw').addEventListener('keydown',e=>{if(e.key==='Enter')contaAcao(false)});
{const d=db();if(d&&d.auth){d.auth.onAuthStateChange(()=>setTimeout(()=>{uiConta();transferirApelidos()},0));uiConta()}else $('cbt').hidden=true}
async function saveMatch(w,l,shooter){const d=db();if(!d||mode!=='online'||!mesaCode||nk(w)===nk(l)||st.dup)return;
  if(RANK()&&contestou){setToast('Partida contestada: não vale para o ranking.');return}// duplas não entram no placar nem no Elo
  const me=nk(clean($('nick').value));if(jog(mySeat)&&(me===nk(w)||me===nk(l))){const rs=await reservarNick();
    if(rs==='ok'){try{const{data,error}=await d.rpc('reportar_partida',{p_mesa:mesaCode,p_vencedor:w.slice(0,24),p_perdedor:l.slice(0,24)});if(error)throw error;
        if(data==='nao_conta')setToast('Esta partida não entra no placar.');else if(data==='sem_conta')setToast('Valeu só como partida normal: alguém jogou sem conta.');else if(data==='aguardando')setToast('Resultado enviado. Esperando o adversário confirmar.');else if(data==='sem_fila')setToast('Valeu só como partida normal: mesa ranqueada só conta quando os dois vêm da fila.');else if(data==='contestada')setToast('Partida contestada: não vale para o ranking.');}catch(e){console.warn('placar',e)}loadScores();return}
    if(rs==='ocupado'){setToast('Seu apelido é de outra pessoa: a partida não entra no placar.');return}
    if(rs!=='sem_sql'&&rs!=='sem_login')return}
  if(!shooter)return;// banco antigo (sem seguranca.sql): só quem deu a última tacada grava, como antes
  const row={mesa:mesaCode,vencedor:w.slice(0,24),perdedor:l.slice(0,24)};try{let{error}=await d.from('partidas').insert({...row,ranqueada:RANK()});if(error&&!RANK())({error}=await d.from('partidas').insert(row));if(error)throw error}catch(e){console.warn('placar',e)}loadScores()}
drawBoards();loadScores();setInterval(loadScores,60000);setInterval(()=>{boardPg^=1;if(eloRows.length)drawBoards()},12000);
/* Elo do ranqueado: calculado no banco (supabase/elo.sql); aqui só mostra */
const LIGAS=[[1500,'Lenda do Boteco'],[1350,'Mestre do Taco'],[1200,'Tubarão'],[1050,'Taco Firme'],[900,'Freguês'],[0,'Pé-Frio']];
const liga=e=>{const i=LIGAS.findIndex(([m])=>e>=m);return{n:LIGAS[i][1],prox:i>0?LIGAS[i-1][0]:0}};
const eloOf=n=>eloRows.find(r=>r.nome_key===nk(n))||{elo:1000,pico:1000,partidas:0,vitorias:0,derrotas:0};
function uiElo(){const el=$('elo'),n=clean($('nick').value).trim();if(!el)return;if(!n||!db()){el.textContent='';return}const r=eloOf(n),l=liga(r.elo),pos=eloRows.findIndex(x=>x.nome_key===nk(n));
  el.innerHTML='';const b=document.createElement('b');b.textContent=r.elo+' Elo · '+l.n;el.append('Ranqueado: ',b,r.partidas?` · ${pos+1}º lugar · ${r.vitorias}V ${r.derrotas}D`+(l.prox?` · faltam ${l.prox-r.elo} para a próxima liga`:''):' · jogue a fila ranqueada para entrar no ranking')}
async function showEloResult(tries){const d=db();if(!d||!mesaCode)return;try{const{data}=await d.from('partidas').select('vencedor,perdedor,pts_vencedor,pts_perdedor,elo_vencedor,elo_perdedor,criado_em').eq('mesa',mesaCode).eq('ranqueada',true).order('id',{ascending:false}).limit(1);const r=data&&data[0];
  if(!r||Date.now()-new Date(r.criado_em).getTime()>45000){if(tries>0)setTimeout(()=>showEloResult(tries-1),2500);return}
  if(r.pts_vencedor==null){banner('PARTIDA SEM ELO','revanche repetida demais ou sem apelido');return}
  const me=nk(clean($('nick').value)),w=nk(r.vencedor)===me,l=nk(r.perdedor)===me;
  banner(w?'+'+r.pts_vencedor+' ELO':l?r.pts_perdedor+' ELO':'ELO ATUALIZADO',w?'agora '+r.elo_vencedor+' · '+liga(r.elo_vencedor).n:l?'agora '+r.elo_perdedor+' · '+liga(r.elo_perdedor).n:`${r.vencedor} +${r.pts_vencedor} · ${r.perdedor} ${r.pts_perdedor}`);loadScores()}catch(e){console.warn('elo',e)}}
/* TV: clássico fictício ao vivo (Tatu x Capivara) */
const tvCv=document.createElement('canvas');tvCv.width=512;tvCv.height=288;const tvG=tvCv.getContext('2d');const tvT=new T.CanvasTexture(tvCv);tvT.encoding=T.sRGBEncoding;
const TV={gre:0,int:0,min:23*60,ball:{x:256,y:150,vx:0,vy:0},tgt:{x:256,y:150},goal:0,goalTeam:'',last:0,pl:[]};
{const F=[[.08,.5],[.22,.2],[.22,.4],[.22,.6],[.22,.8],[.4,.25],[.4,.5],[.4,.75],[.58,.3],[.58,.7],[.66,.5]];
  for(const tm of[0,1])for(const[fx,fy]of F){const x=tm?1-fx:fx;TV.pl.push({tm,hx:58+x*396,hy:40+fy*208,x:58+x*396,y:40+fy*208})}}
function tvTick(now){
  if(now-TV.last<90)return;const dt=Math.min(.3,(now-TV.last)/1000);TV.last=now;const g=tvG,w=512,h=288,B=TV.ball;
  if(!TV.goal){TV.min+=dt*4;if(TV.min>=90*60){TV.min=0;TV.gre=0;TV.int=0}
    if(Math.hypot(TV.tgt.x-B.x,TV.tgt.y-B.y)<12){const r=Math.random();
      if(r<.05){const left=Math.random()<.5;TV.tgt={x:left?40:472,y:130+Math.random()*30};TV.shot=left?'CAP':'TAT'}else{TV.tgt={x:80+Math.random()*352,y:50+Math.random()*190};TV.shot=''}}
    const dx=TV.tgt.x-B.x,dy=TV.tgt.y-B.y,d=Math.hypot(dx,dy)||1,sp=TV.shot?260:120;B.x+=dx/d*Math.min(d,sp*dt);B.y+=dy/d*Math.min(d,sp*dt);
    if(TV.shot&&Math.hypot(dx,dy)<14){if(Math.random()<.6){TV.goal=3.2;TV.goalTeam=TV.shot;if(TV.shot==='TAT')TV.gre++;else TV.int++;snd('torcida',1,W+700,-600)}TV.tgt={x:256,y:150};TV.shot=''}}
  else{TV.goal-=dt;if(TV.goal<=0){TV.goal=0;B.x=256;B.y=150;TV.tgt={x:256,y:150}}}
  for(const p of TV.pl){const near=Math.hypot(p.hx-B.x,p.hy-B.y)<95,tx=near?B.x+(p.tm?22:-22)+(p.hx%37-18):p.hx+(B.x-256)*.3,ty=near?B.y+(p.hy%41-20):p.hy+(B.y-150)*.2;
    p.x+=(tx-p.x)*Math.min(1,dt*1.8);p.y+=(ty-p.y)*Math.min(1,dt*1.8)}
  g.fillStyle='#2e8a3a';g.fillRect(0,0,w,h);for(let i=0;i<10;i++){g.fillStyle=i%2?'#2b8337':'#34963f';g.fillRect(i*51.2,0,51.2,h)}
  g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=2.5;g.strokeRect(30,26,452,248);g.beginPath();g.moveTo(256,26);g.lineTo(256,274);g.stroke();g.beginPath();g.arc(256,150,38,0,7);g.stroke();
  g.strokeRect(30,90,60,120);g.strokeRect(422,90,60,120);g.fillStyle='rgba(255,255,255,.9)';g.fillRect(24,128,6,44);g.fillRect(482,128,6,44);
  for(const p of TV.pl){if(p.tm===0){g.fillStyle='#f4f4f0';g.beginPath();g.arc(p.x,p.y,6,0,7);g.fill();g.fillStyle='#0f6a30';g.fillRect(p.x-6,p.y-1.5,12,3);g.strokeStyle='#0f6a30';g.lineWidth=1.2;g.stroke()}
    else{g.fillStyle='#f08a1c';g.beginPath();g.arc(p.x,p.y,6,0,7);g.fill();g.strokeStyle='#5a2a08';g.lineWidth=1.2;g.stroke()}}
  g.fillStyle='#fff';g.beginPath();g.arc(B.x,B.y,3.6,0,7);g.fill();g.strokeStyle='#222';g.lineWidth=1;g.stroke();
  const mm=String(Math.floor(TV.min/60)).padStart(2,'0'),ss=String(Math.floor(TV.min%60)).padStart(2,'0');
  g.fillStyle='rgba(8,10,16,.82)';g.fillRect(10,8,250,30);g.fillStyle='#1f9a4a';g.fillRect(10,8,8,30);g.fillStyle='#f08a1c';g.fillRect(170,8,8,30);
  g.fillStyle='#fff';g.font='bold 19px Arial';g.textBaseline='middle';g.fillText(`TAT ${TV.gre}`,24,24);g.fillText('x',86,24);g.fillText(`${TV.int} CAP`,104,24);
  g.font='bold 16px Arial';g.fillText(`${mm}:${ss}`,190,24);
  g.fillStyle='#d3121b';g.fillRect(w-96,10,86,22);g.fillStyle='#fff';g.font='bold 13px Arial';g.fillText('AO VIVO',w-82,22);
  g.fillStyle='rgba(8,10,16,.75)';g.fillRect(10,h-30,196,22);g.fillStyle='#f2c230';g.font='bold 14px Arial';g.fillText('CLÁSSICO DO INTERIOR',18,h-19);
  if(TV.goal){const a=Math.min(1,TV.goal*1.5);g.fillStyle=`rgba(0,0,0,${.45*a})`;g.fillRect(0,0,w,h);g.font='900 74px Arial';g.textAlign='center';g.fillStyle=TV.goalTeam==='TAT'?'#4fd27a':'#ffa040';
    g.strokeStyle='#fff';g.lineWidth=4;const y=150+Math.sin(now/90)*4;g.strokeText('GOOOOL!',w/2,y);g.fillText('GOOOOL!',w/2,y);g.font='bold 22px Arial';g.fillStyle='#fff';g.fillText(TV.goalTeam==='TAT'?'do Tatu':'da Capivara',w/2,y+50);g.textAlign='left'}
  tvT.needsUpdate=true;
}
tvTick(1000);
plane(390,222,new T.MeshBasicMaterial({map:tvT}),RX-80,FY+790,-850,0,-Math.PI/2);
// taqueira
box(14,620,380,mWood2,RX-8,FY+470,650);box(40,22,380,mWoodB,RX-28,FY+690,650);box(46,26,380,mWoodB,RX-30,FY+175,650);
for(let i=0;i<5;i++){const z=520+i*65,x=RX-34,g=new T.Group();g.position.set(x,FY+188,z);g.rotation.z=.03;scene.add(g);
  const pc=(r0,r1,len,y,m)=>{const o=new T.Mesh(new T.CylinderGeometry(r1,r0,len,12),m);o.position.y=y+len/2;g.add(o)};
  pc(6.6,6.2,30,0,std({color:'#1a1410',roughness:.6}));pc(6.2,5.6,150,30,std({map:woodBT,roughness:.35}));pc(5.6,5,40,180,std({color:['#7a1e1e','#1f3f7a','#1a1410','#2f6a3a','#5a3a1a'][i],roughness:.5}));
  pc(5,4.8,6,220,std({color:'#c0c0c0',metalness:.8,roughness:.3}));pc(4.8,2.7,300,226,std({color:'#e3c18a',roughness:.35}));pc(2.7,2.6,9,526,std({color:'#f6f1e4'}));pc(2.5,2.5,3,535,std({color:'#3f88d6',roughness:.9}))}
// geladeira de cerveja
{const fx_=RX-130,fz=-RZ+170;box(200,760,250,std({color:'#e9e9e9',roughness:.5}),fx_,FY+380,fz);
  plane(220,560,new T.MeshBasicMaterial({map:ctex(220,560,(g,w,h)=>{g.fillStyle='#d9ecf5';g.fillRect(0,0,w,h);for(let r=0;r<5;r++){g.fillStyle='#9fb3bb';g.fillRect(0,100+r*105,w,5);for(let i=0;i<7;i++){g.fillStyle='#5a2e0e';g.fillRect(10+i*30,30+r*105,20,70);g.fillStyle='#d9b45a';g.fillRect(10+i*30,60+r*105,20,18)}}})}),fx_-106,FY+330,fz,0,-Math.PI/2);
  plane(230,120,std({map:sign(230,120,(g,w,h)=>{g.fillStyle='#b0151b';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.font='bold 30px Arial';g.textAlign='center';g.fillText('CERVEJA',w/2,50);g.fillText('GELADA',w/2,92)}),roughness:.6}),fx_-106,FY+680,fz,0,-Math.PI/2)}
// engradados
{const cols=['#c4161c','#e3b21c'];for(let s=0;s<3;s++)for(let k=0;k<4-s%2;k++){const x=RX-180,z=RZ-200-s*190,y=FY+55+k*110;box(170,105,170,std({color:cols[(s+k)%2],roughness:.55}),x,y,z);
  if(k===3-s%2)for(let i=0;i<4;i++)for(let j=0;j<4;j++){const b=new T.Mesh(new T.CylinderGeometry(6,6,22,8),std({color:'#4a240c',roughness:.3}));b.position.set(x-60+i*40,y+62,z-60+j*40);scene.add(b)}}}
// mesas e cadeiras de plástico
const mRed=std({color:'#c4161c',roughness:.5});
const topT=ctex(256,256,(g,w,h)=>{g.fillStyle='#c4161c';g.fillRect(0,0,w,h);g.strokeStyle='#fff';g.lineWidth=6;g.beginPath();g.arc(128,128,74,0,7);g.stroke();g.fillStyle='#fff';g.font='bold 34px Arial';g.textAlign='center';g.fillText('GELADA',128,140)});
/* placa arredondada (assento e encosto de plástico): retângulo de cantos redondos extrudado com bisel */
function rplate(w,h,t,r,m){const sh=new T.Shape(),x=-w/2,y=-h/2;sh.moveTo(x+r,y);sh.lineTo(x+w-r,y);sh.quadraticCurveTo(x+w,y,x+w,y+r);sh.lineTo(x+w,y+h-r);sh.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
  sh.lineTo(x+r,y+h);sh.quadraticCurveTo(x,y+h,x,y+h-r);sh.lineTo(x,y+r);sh.quadraticCurveTo(x,y,x+r,y);const b=Math.min(3,t/3),g=new T.ExtrudeGeometry(sh,{depth:t-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:2,curveSegments:6});
  g.translate(0,0,-(t-2*b)/2);return new T.Mesh(g,m)}
function plasticSet(x,z,rot){const gp=new T.Group();gp.position.set(x,FY,z);gp.rotation.y=rot;scene.add(gp);
  const top=rplate(280,280,12,36,mRed);top.rotation.x=-Math.PI/2;top.position.y=284;gp.add(top);const lg=new T.Mesh(new T.PlaneGeometry(220,220),std({map:topT,roughness:.45}));lg.rotation.x=-Math.PI/2;lg.position.y=290.3;gp.add(lg);const sk=rplate(262,262,30,30,mRed);sk.rotation.x=-Math.PI/2;sk.position.y=265;gp.add(sk);
  for(const[a,b]of[[1,1],[1,-1],[-1,1],[-1,-1]]){const l=new T.Mesh(new T.CylinderGeometry(8,10,260,8),mRed);l.position.set(a*115,130,b*115);l.rotation.set(b*.05,0,-a*.05);gp.add(l)}
  for(const[cx,cz,ry]of[[0,230,Math.PI],[0,-230,0],[230,0,-Math.PI/2]]){const ch=new T.Group();ch.position.set(cx,0,cz);ch.rotation.y=ry;gp.add(ch);const se=rplate(170,170,10,34,mRed);se.rotation.x=-Math.PI/2;se.position.y=175;ch.add(se);
    const bk=rplate(170,190,9,46,mRed);bk.position.set(0,275,-88);bk.rotation.x=-.12;ch.add(bk);for(const[a,b]of[[1,1],[1,-1],[-1,1],[-1,-1]]){const l=new T.Mesh(new T.CylinderGeometry(6,7,175,6),mRed);l.position.set(a*72,87,b*72);ch.add(l)}}
  const mGl=std({color:'#f2f7f5',transparent:true,opacity:.35,roughness:.05}),mBeer=std({color:'#e0a321',transparent:true,opacity:.85,roughness:.2,emissive:'#3a2400'});
  for(const[bx,bz]of[[-60,-40],[40,60]]){const b=new T.Mesh(new T.CylinderGeometry(15,15,82,14),std({color:'#4a240c',roughness:.15}));b.position.set(bx,330,bz);gp.add(b);
    const n=new T.Mesh(new T.CylinderGeometry(6,15,34,10),b.material);n.position.set(bx,388,bz);gp.add(n);const lb=new T.Mesh(new T.CylinderGeometry(15.5,15.5,26,14),std({color:'#e8d9a8',roughness:.6}));lb.position.set(bx,325,bz);gp.add(lb)}
  for(const[cx,cz]of[[-10,40],[60,-50],[-80,30]]){const c=new T.Mesh(new T.CylinderGeometry(12,10,36,12,1,true),mGl);c.position.set(cx,307,cz);gp.add(c);
    const bb=new T.Mesh(new T.CylinderGeometry(11,9.5,26,12),mBeer);bb.position.set(cx,302,cz);gp.add(bb);const fo=new T.Mesh(new T.CylinderGeometry(11.5,11,6,12),std({color:'#fff8ea'}));fo.position.set(cx,318,cz);gp.add(fo)}
  const pl=new T.Mesh(new T.CylinderGeometry(55,48,5,24),std({color:'#f4f4f0',roughness:.4}));pl.position.set(70,292,-10);gp.add(pl);
  for(let i=0;i<22;i++){const f=box(4,4,26,std({color:'#e8b44a',roughness:.7}),70+(Math.random()-.5)*60,297+Math.random()*8,-10+(Math.random()-.5)*60,gp);f.rotation.y=Math.random()*3}}
plasticSet(700,1080,.2);plasticSet(1750,820,-.4);plasticSet(-1500,1050,.1);
// ficheiro da sinuca e giz na mesa
box(150,90,12,std({color:'#9aa1a8',metalness:.8,roughness:.3}),0,-110,H/2+RW+26);box(60,6,4,std({color:'#111'}),0,-85,H/2+RW+33);
const chalkM=new T.Mesh(new T.BoxGeometry(11,10,11),[...Array(2).fill(std({color:'#2f6fc4',roughness:.9})),std({color:'#173a6e',roughness:1}),...Array(3).fill(std({color:'#2f6fc4',roughness:.9}))]);
const chalkRest=new T.Vector3(wx(90),22,wz(H+66));chalkM.position.copy(chalkRest);chalkM.castShadow=true;scene.add(chalkM);
mergeStatic(scene.children.slice(barC0).filter(o=>o!==fan&&o!==chalkM));

