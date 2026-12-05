/* ---------- fachada do bar e cidade (fictícia) ---------- */
const cityC0=scene.children.length;
const Z0=RZ,CITY={x0:-15500,x1:15500,z0:-RZ-50,z1:Z0+29500},COLS=[],LK={x:0,z:Z0+22500,rx:8200,rz:4600};
const solid=(x0,x1,z0,z1)=>COLS.push([Math.min(x0,x1),Math.max(x0,x1),Math.min(z0,z1),Math.max(z0,z1)]);
const mU=c=>std({color:c,roughness:.9});
function faceMats(tx,w,h,d,u,r=.4){const m=(a,b)=>std({map:rep(tx,Math.max(1,a/u),Math.max(1,b/u)),roughness:r});const sx=m(d,h),sy=m(w,d),sz=m(w,h);return[sx,sx,sy,sy,sz,sz]}
function gbox(x0,x1,y0,y1,z0,z1,m,col=true){const o=box(Math.abs(x1-x0),Math.abs(y1-y0),Math.abs(z1-z0),m,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2);if(col)solid(x0,x1,z0,z1);return o}
function flat(x0,x1,z0,z1,y,m){const o=new T.Mesh(new T.PlaneGeometry(Math.abs(x1-x0),Math.abs(z1-z0)),m);o.rotation.x=-Math.PI/2;o.position.set((x0+x1)/2,y,(z0+z1)/2);o.receiveShadow=false;scene.add(o);return o}
function signTex(txt,bg,fg,w=512,h=128,font='bold 64px Arial'){return ctex(w,h,(g)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle=fg;let fs=parseInt(font.match(/(\d+)px/)[1]);
  do{g.font=font.replace(/\d+px/,fs+'px');fs-=2}while(g.measureText(txt).width>w-30&&fs>10);g.textAlign='center';g.textBaseline='middle';g.fillText(txt,w/2,h/2+2)})}
function signAt(txt,bg,fg,w,h,x,y,z,ry=0,emis=false){const t=signTex(txt,bg,fg);const m=emis?new T.MeshBasicMaterial({map:t}):std({map:t,roughness:.6});return plane(w,h,m,x,y,z,0,ry)}
// paredes externas do bar (casca) + teto
{const mx=std({map:rep(paintT,1,1),color:'#f0d892',roughness:.9}),T0=60;
  gbox(-RX-T0,-RX-4,FY,CY+T0,-RZ-T0,RZ+T0,mx);gbox(RX+4,RX+T0,FY,CY+T0,-RZ-T0,RZ+T0,mx);gbox(-RX-4,RX+4,FY,CY+T0,-RZ-T0,-RZ-4,mx);
  gbox(-RX-4,DX0-4,FY,CY+T0,RZ+4,RZ+T0,mx);gbox(DX1+4,RX+4,FY,CY+T0,RZ+4,RZ+T0,mx);gbox(DX0-4,DX1+4,DTOP+4,CY+T0,RZ+4,RZ+T0,mx,false);
  box(2*RX+2*T0,40,2*RZ+2*T0,mU('#6d5a4a'),0,CY+T0+20,0);
  gbox(-RX-T0,DX0-4,FY,FY+420,RZ+T0,RZ+T0+8,faceMats(tileT,DX0+RX+T0,420,8,236,.3),false);gbox(DX1+4,RX+T0,FY,FY+420,RZ+T0,RZ+T0+8,faceMats(tileT,RX+T0-DX1,420,8,236,.3),false);
  signAt('BAR DO ZÉ · SINUCA','#b0151b','#fff8e0',1800,300,-700,DTOP+60,RZ+T0+10,0,true);
  const aw=new T.Mesh(new T.BoxGeometry(DX1-DX0+500,12,420),std({color:'#c4161c',roughness:.6}));aw.position.set((DX0+DX1)/2,DTOP+40,RZ+T0+200);aw.rotation.x=.18;scene.add(aw)}
// chão da cidade, ruas e calçadas
/* asfalto: brita clara e escura, remendos de piche; rua com faixa amarela gasta e linhas de bordo */
const asphDraw=(g,w,h)=>{g.fillStyle='#2a2b2e';g.fillRect(0,0,w,h);for(let i=0;i<6;i++){const x=Math.random()*w,y=Math.random()*h,r=20+Math.random()*60,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(10,10,12,.35)');gr.addColorStop(1,'rgba(10,10,12,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r)}
  for(let i=0;i<w*h/6;i++){const v=Math.random();g.fillStyle=v<.5?`rgba(0,0,0,${Math.random()*.35})`:`rgba(200,195,185,${Math.random()*.22})`;g.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*1.5,1+Math.random()*1.5)}};
const asphT=ctex(512,512,asphDraw);
const roadT=ctex(1024,256,(g,w,h)=>{asphDraw(g,w,h);g.globalAlpha=.85;g.fillStyle='#d9b53a';for(let x=0;x<w;x+=256)g.fillRect(x+40,h/2-6,140,12);g.fillStyle='#d8d6cf';g.fillRect(0,14,w,6);g.fillRect(0,h-20,w,6);
  g.globalAlpha=1;for(let i=0;i<3000;i++){g.fillStyle=`rgba(40,40,44,${Math.random()*.6})`;g.fillRect(Math.random()*w,Math.random()*h,1.5,1.5)}});
/* calçada de placas de concreto com junta, manchas e tom variando */
const walkT=ctex(512,512,(g,w,h)=>{g.fillStyle='#6e6a64';g.fillRect(0,0,w,h);const s=w/4;for(let i=0;i<4;i++)for(let j=0;j<4;j++){const l=58+Math.random()*8;g.fillStyle=`hsl(35,6%,${l}%)`;g.fillRect(i*s+2,j*s+2,s-4,s-4)}
  noise(g,w,h,.1,12000);for(let i=0;i<10;i++){const x=Math.random()*w,y=Math.random()*h,r=10+Math.random()*40,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(40,35,30,.25)');gr.addColorStop(1,'rgba(40,35,30,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r)}});
const grassT=ctex(256,256,(g,w,h)=>{g.fillStyle='#355f2a';g.fillRect(0,0,w,h);for(let i=0;i<5000;i++){g.fillStyle=`hsl(${95+Math.random()*25},${35+Math.random()*20}%,${20+Math.random()*14}%)`;g.fillRect(Math.random()*w,Math.random()*h,2,3)}});
flat(CITY.x0-2000,CITY.x1+2000,Z0,CITY.z1+2000,FY-10,std({map:rep(asphT,16,16),roughness:1}));
const road=(x0,x1,z0,z1,alongX)=>{const L=alongX?x1-x0:z1-z0,tx=rep(roadT,L/2400,1);if(!alongX){tx.rotation=Math.PI/2;tx.center.set(.5,.5);tx.repeat.set(1,L/2400)}flat(x0,x1,z0,z1,FY-3,std({map:tx,roughness:.95}))};
const walkway=(x0,x1,z0,z1)=>gbox(x0,x1,FY-3,FY+14,z0,z1,faceMats(walkT,Math.abs(x1-x0),17,Math.abs(z1-z0),600,.9),false);
const lawn=(x0,x1,z0,z1)=>flat(x0,x1,z0,z1,FY+22,std({map:rep(grassT,Math.abs(x1-x0)/900,Math.abs(z1-z0)/900),roughness:1}));
// rua Barão do Rio Branco (em frente ao bar)
walkway(CITY.x0,CITY.x1,Z0+66,Z0+500);walkway(DX0-2,DX1+2,Z0+2,Z0+66);road(CITY.x0,CITY.x1,Z0+500,Z0+2100,true);walkway(CITY.x0,CITY.x1,Z0+2100,Z0+2600);
// Av. Central (com canteiro central)
walkway(CITY.x0,CITY.x1,Z0+10600,Z0+11100);road(CITY.x0,CITY.x1,Z0+11100,Z0+12500,true);
walkway(CITY.x0,CITY.x1,Z0+12500,Z0+13100);lawn(CITY.x0,CITY.x1,Z0+12560,Z0+13040);road(CITY.x0,CITY.x1,Z0+13100,Z0+14500,true);walkway(CITY.x0,CITY.x1,Z0+14500,Z0+15000);
// ruas transversais
for(const cx of[-4800]){road(cx-500,cx+500,Z0+2600,Z0+10600,false);walkway(cx-800,cx-500,Z0+2600,Z0+10600);walkway(cx+500,cx+800,Z0+2600,Z0+10600)}
// placas de rua
function streetSign(txt,x,z,ry){gbox(x-6,x+6,FY,FY+760,z-6,z+6,std({color:'#555',metalness:.6,roughness:.4}),false);signAt(txt,'#1d4fa8','#ffffff',560,110,x,FY+700,z+12,ry);signAt(txt,'#1d4fa8','#ffffff',560,110,x,FY+700,z-12,ry+Math.PI)}
streetSign('Rua das Palmeiras',-4100,Z0+2450,0);streetSign('Av. Central',-3900,Z0+10750,0);streetSign('Av. Central',5700,Z0+14850,Math.PI);
// prédios com janelas (mapa + emissão)
function winTex(base,lit){const mk=(em)=>ctex(128,128,(g,w,h)=>{g.fillStyle=em?'#000':base;g.fillRect(0,0,w,h);if(!em)noise(g,w,h,.06,800);for(let i=0;i<2;i++)for(let j=0;j<2;j++){const on=Math.random()<lit;g.fillStyle=em?(on?'#ffd88a':'#000'):(on?'#f6d68a':'#1d2230');g.fillRect(16+i*64,22+j*64,34,40)}});return[mk(false),mk(true)]}
const WTX=[winTex('#c9b79a',.5),winTex('#a7b4bd',.45),winTex('#d8d0c4',.35),winTex('#b98b6a',.55)];
function building(x0,x1,z0,z1,h,k,label,lblFace){const[a,e]=WTX[k%WTX.length],sx=Math.abs(x1-x0)/1100,sz=Math.abs(z1-z0)/1100,sy=h/1180;
  const side=(s)=>std({map:rep(a,s,sy),emissiveMap:rep(e,s,sy),emissive:'#ffffff',emissiveIntensity:.85,roughness:.85});
  const mats=[side(sz),side(sz),mU('#5c5650'),mU('#5c5650'),side(sx),side(sx)];const o=new T.Mesh(new T.BoxGeometry(Math.abs(x1-x0),h,Math.abs(z1-z0)),mats);o.position.set((x0+x1)/2,FY+h/2,(z0+z1)/2);scene.add(o);solid(x0,x1,z0,z1);
  if(label){const fz=lblFace>0?Math.max(z0,z1)+6:Math.min(z0,z1)-6;signAt(label[0],label[1],label[2],Math.min(2400,Math.abs(x1-x0)*.8),300,(x0+x1)/2,FY+560,fz,lblFace>0?0:Math.PI,true);
    const aw=new T.Mesh(new T.BoxGeometry(Math.abs(x1-x0)*.9,10,300),std({color:label[1],roughness:.6}));aw.position.set((x0+x1)/2,FY+380,fz+(lblFace>0?150:-150));aw.rotation.x=lblFace>0?.2:-.2;scene.add(aw)}
  return o}
// vizinhos do bar (mesma calçada)
building(RX+60,RX+3200,-RZ-2500,Z0,1300,0,['PADARIA PÃO QUENTE','#c8762a','#fff'],1);building(RX+3200,RX+6400,-RZ-2500,Z0,2600,1,['FARMÁCIA','#1f8a4c','#fff'],1);
building(RX+6400,CITY.x1,-RZ-2500,Z0,5200,2);building(-RX-3400,-RX-60,-RZ-2500,Z0,1300,3,['MERCADO OESTE','#b0151b','#fff'],1);
building(-RX-7000,-RX-3400,-RZ-2500,Z0,3800,0,['LANCHONETE','#e3b21c','#3a2a10'],1);building(CITY.x0,-RX-7000,-RZ-2500,Z0,6400,1);
// quarteirão esquerdo: Teatro Municipal + prédios
{const x0=-12600,x1=-6600,z0=Z0+3300,z1=Z0+8600;gbox(x0,x1,FY,FY+1500,z0,z1,mU('#8e8f8c'));
  const gl=new T.Mesh(new T.PlaneGeometry(x1-x0-400,1100),new T.MeshBasicMaterial({color:'#6fa7c9',transparent:true,opacity:.85}));gl.position.set((x0+x1)/2,FY+650,z0-4);gl.rotation.y=Math.PI;scene.add(gl);
  for(let i=0;i<9;i++)box(20,1100,10,mU('#5d5f61'),x0+200+i*(x1-x0-400)/8,FY+650,z0-10);
  box(x1-x0+600,40,900,mU('#a5a6a3'),(x0+x1)/2,FY+1300,z0-420);signAt('TEATRO MUNICIPAL','#2b2d30','#f2f2ee',2600,260,(x0+x1)/2,FY+1450,z0-12,Math.PI,true)}
building(-15400,-13000,Z0+3000,Z0+6000,4200,2);building(-15400,-13000,Z0+6600,Z0+10200,7800,3);
// quarteirão direito: prédios residenciais e lojas
// ===== Faculdade Buxa (faculdade fictícia em frente ao bar) =====
const EX=(DX0+DX1)/2,FZ=Z0+4400,TER=200;
const tileBlue=ctex(128,128,(g,w,h)=>{g.fillStyle='#10307a';g.fillRect(0,0,w,h);for(let i=0;i<w;i+=8)for(let j=0;j<h;j+=8){g.fillStyle=`hsl(${220+Math.random()*12},${62+Math.random()*20}%,${30+Math.random()*16}%)`;g.fillRect(i+1,j+1,6,6)}});
const tileRed=ctex(128,128,(g,w,h)=>{g.fillStyle='#8a1717';g.fillRect(0,0,w,h);for(let i=0;i<w;i+=8)for(let j=0;j<h;j+=8){g.fillStyle=`hsl(${355+Math.random()*8},${68+Math.random()*16}%,${40+Math.random()*12}%)`;g.fillRect(i+1,j+1,6,6)}});
const corrRed=ctex(64,64,(g,w,h)=>{for(let x=0;x<w;x+=8){const r=g.createLinearGradient(x,0,x+8,0);r.addColorStop(0,'#a8181d');r.addColorStop(.5,'#e3353b');r.addColorStop(1,'#a3171c');g.fillStyle=r;g.fillRect(x,0,8,h)}});
const paverT=ctex(128,128,(g,w,h)=>{g.fillStyle='#5e241d';g.fillRect(0,0,w,h);for(let j=0;j<h;j+=16)for(let i=-16;i<w;i+=32){const o=(j/16)%2?16:0;g.fillStyle=`hsl(${6+Math.random()*10},${42+Math.random()*16}%,${32+Math.random()*10}%)`;g.fillRect(i+o+1,j+1,30,14)}});
const winBay=ctex(128,128,(g,w,h)=>{g.fillStyle='#eae6da';g.fillRect(0,0,w,h);g.fillStyle='#d8cfb4';for(let y=4;y<38;y+=6)g.fillRect(0,y,w,3);g.fillStyle='#f4f4f0';g.fillRect(0,40,w,88);
  g.fillStyle='#22303c';for(let i=0;i<4;i++)g.fillRect(6+i*30,46,24,74);g.fillStyle='rgba(255,220,150,.55)';g.fillRect(36,46,24,74)});
const tm=(t,w,h,u,r=.4)=>std({map:rep(t,Math.max(1,w/u),Math.max(1,h/u)),roughness:r});
function tbox(x0,x1,y0,y1,z0,z1,t,u,col=false,r=.4){const w=Math.abs(x1-x0),h=Math.abs(y1-y0),d=Math.abs(z1-z0);return gbox(x0,x1,y0,y1,z0,z1,faceMats(t,w,h,d,u,r),col)}
lawn(-4000,5800,Z0+3150,Z0+10600);
// calçada de bloquinho vermelho e meio-fio amarelo
flat(-4000,15400,Z0+2100,Z0+2600,FY+22,tm(paverT,15400+4000,500,500,.9));gbox(-4000,15400,FY,FY+40,Z0+2090,Z0+2130,mU('#e8c21c'),false);
flat(-4000,5800,Z0+2600,Z0+3150,FY+22,tm(paverT,9800,550,500,.9));
// grade na frente (com vãos nas escadarias)
{const mF=std({color:'#3a3f45',metalness:.6,roughness:.4});for(const[a0,a1]of[[-4000,EX-3600],[EX+3600,5800]]){box(a1-a0,12,12,mF,(a0+a1)/2,FY+800,Z0+2640);box(a1-a0,12,12,mF,(a0+a1)/2,FY+120,Z0+2640);
  for(let x=a0;x<=a1;x+=160)box(8,800,8,mF,x,FY+410,Z0+2640);solid(a0,a1,Z0+2620,Z0+2660)}}
// abrigo branco com pilares vermelhos e painéis de propaganda (genéricos)
{const k0=-3900,k1=-1200,kz=Z0+2300;box(k1-k0+200,60,520,mU('#f2f2ee'),(k0+k1)/2,FY+1120,kz);for(const x of[k0,k1])gbox(x-40,x+40,FY,FY+1100,kz-200,kz-120,mU('#d8282e'));
  const ads=[['VESTIBULAR','#1f3f7a','#ffffff'],['EAD','#2b2d70','#f2c230'],['PÓS-GRADUAÇÃO','#6a1f6e','#ffffff'],['BOLSAS','#e3b21c','#2b2d30']];
  ads.forEach((a,i)=>{const x=k0+150+i*(k1-k0-300)/3.6+260;signAt(a[0],a[1],a[2],600,880,x,FY+560,kz-205,Math.PI,true)});box(k1-k0,900,20,mU('#f2f2ee'),(k0+k1)/2,FY+560,kz-180);solid(k0,k1,kz-220,kz-160)}
// canteiro central de pastilha azul com palmeiras
tbox(EX-1500,EX+1500,FY,FY+230,Z0+3150,Z0+3900,tileBlue,300,true);flat(EX-1460,EX+1460,Z0+3190,Z0+3860,FY+240,mU('#2d4a22'));
function palm(x,z,h=1000){const tr=new T.Mesh(new T.CylinderGeometry(26,40,h,8),mU('#7a6248'));tr.position.set(x,FY+230+h/2,z);scene.add(tr);
  for(let i=0;i<8;i++){const a=i/8*Math.PI*2,lf=new T.Mesh(new T.BoxGeometry(520,6,90),std({color:i%2?'#3d7a2c':'#2f6a25',roughness:.8}));lf.position.set(x+Math.cos(a)*230,FY+230+h-40,z+Math.sin(a)*230);lf.rotation.set(0,-a,-.45);scene.add(lf)}}
palm(EX-1050,Z0+3300,950);palm(EX+950,Z0+3280,820);palm(EX-300,Z0+3250,560);palm(EX+380,Z0+3330,640);
for(let i=0;i<7;i++){const s=new T.Mesh(new T.IcosahedronGeometry(110+i%3*30,0),mU(i%2?'#4a7a2e':'#3a6326'));s.position.set(EX-1250+i*400,FY+300,Z0+3230+(i%2)*170);scene.add(s)}
// painel em V "CENTRO UNIVERSITÁRIO"
{const A=3800,TOP=2500,OUT=1800,BOT=260,vs=new T.Shape();vs.moveTo(-A,TOP);vs.lineTo(A,TOP);vs.lineTo(A,OUT);vs.lineTo(140,BOT);vs.lineTo(-140,BOT);vs.lineTo(-A,OUT);vs.closePath();
  const vm=new T.Mesh(new T.ExtrudeGeometry(vs,{depth:170,bevelEnabled:false}),std({color:'#e7e7e3',roughness:.55}));vm.position.set(EX,FY,Z0+3480);vm.castShadow=true;scene.add(vm);
  for(const s of[-1,1]){signAt('FACULDADE BUXA','#e7e7e3','#8f908c',3100,300,EX+s*2050,FY+2230,Z0+3476,Math.PI);
    const p=new T.Mesh(new T.PlaneGeometry(720,820),new T.MeshBasicMaterial({map:ctex(256,256,(g,w,h)=>{g.fillStyle='#fbfbf8';g.fillRect(0,0,w,h);g.fillStyle='#1f7a3a';g.textAlign='center';g.textBaseline='middle';g.font='bold 44px Arial';g.fillText('Faculdade',w/2,h*.36);g.font='bold 92px Arial';g.fillText('BUXA',w/2,h*.66)})}));p.position.set(EX+s*1150,FY+1750,Z0+3466);p.rotation.y=Math.PI;scene.add(p)}}
// escadarias laterais com corrimão laranja e terraço
{const mS=std({color:'#a9a59c',roughness:.8}),mO=std({color:'#d46a3a',roughness:.5,metalness:.2});
  for(const s of[-1,1]){const xa=EX+s*1600,xb=EX+s*3500,x0=Math.min(xa,xb),x1=Math.max(xa,xb);for(let i=0;i<5;i++)gbox(x0+2,x1-2,FY,FY+40*(i+1),Z0+3150+i*100,Z0+3250+i*100-(i===4?2:0),mS,false);
    for(const rx of[x0+60,(x0+x1)/2,x1-60]){const len=Math.hypot(500,160),r=new T.Mesh(new T.CylinderGeometry(9,9,len,8),mO);r.position.set(rx,FY+120+330,Z0+3400);r.rotation.x=Math.PI/2-Math.atan2(160,500);scene.add(r);
      for(const[zz,yy]of[[Z0+3170,FY+20],[Z0+3640,FY+200]])box(14,330,14,mO,rx,yy+165,zz)}}
  tbox(EX-3500,EX+3500,FY,FY+TER,Z0+3650,FZ,walkT,600,false,.9);gbox(EX-3560,EX-3500,FY,FY+TER,Z0+3150,FZ,mS);gbox(EX+3500,EX+3560,FY,FY+TER,Z0+3150,FZ,mS)}
// prédio principal: pastilha azul, faixa vermelha ondulada, bloco rosa no meio e entradas laterais
{const y0=FY+TER,x0=EX-4700,x1=EX+4700,z1=Z0+7400,h=2300;tbox(x0,x1,y0,y0+h,FZ,z1,tileBlue,300,true);
  box(x1-x0,40,z1-FZ,mU('#7d8288'),EX,y0+h+20,(FZ+z1)/2);
  tbox(x0,x1,y0+1250,y0+1950,FZ-40,FZ,corrRed,250);for(let x=x0+500;x<x1;x+=1200)box(30,690,50,mU('#f0eee8'),x,y0+1600,FZ-45);
  tbox(EX-950,EX+950,y0,y0+h+300,FZ-60,FZ+400,corrRed,250);gbox(EX-956,EX+956,y0+h+300,y0+h+360,FZ-66,FZ+406,std({color:'#d8336c',roughness:.6}),false);
  for(const s of[-1,1]){const cx=EX+s*2500;plane(1300,1000,std({color:'#9cc4dc',metalness:.3,roughness:.1,emissive:'#3a5a70',emissiveIntensity:.6}),cx,y0+520,FZ-42,0,Math.PI);
    for(let i=0;i<4;i++)box(20,1000,20,mU('#c9ced3'),cx-650+i*433,y0+520,FZ-48);tbox(cx-750,cx+750,y0+1050,y0+1250,FZ-260,FZ-40,corrRed,250);
    box(1800,30,700,mU('#f2f2ee'),cx,y0+1080,FZ-350)}
  for(const z of[Z0+8400,Z0+9900]){const hg=new T.Mesh(new T.CylinderGeometry(1500,1500,x1-x0,24,1,true,0,Math.PI),std({color:'#a8adb2',metalness:.5,roughness:.5,side:T.DoubleSide}));
    hg.rotation.z=Math.PI/2;hg.position.set(EX,FY+600,z);scene.add(hg)}gbox(x0+6,x1-6,FY,FY+600,Z0+7404,Z0+11400,mU('#d9d5cc'))}
// estacionamento à direita
{const p0=6000,p1=8800,q0=Z0+2700,q1=Z0+10400;
  const pk=ctex(256,256,(g,w,h)=>{g.fillStyle='#2b2c2f';g.fillRect(0,0,w,h);noise(g,w,h,.1,4000);g.fillStyle='#f2f2ee';for(let y=0;y<h;y+=64)g.fillRect(0,y,70,5),g.fillRect(w-70,y,70,5)});
  flat(p0,p1,q0,q1,FY+22,std({map:rep(pk,1,(q1-q0)/1400),roughness:.95}));for(const[a,b,c,d]of[[p0-30,p0,q0,q1],[p1,p1+30,q0,q1]])gbox(a,b,FY,FY+40,c,d,mU('#e8c21c'),false);
  const cs=['#2b2b2b','#e9e9e9','#7a7f84','#c4161c','#1f4fc4'];let k=0;const spots=[];for(let z=q0+600;z<q1-500;z+=950)spots.push([p0+900,z,0]);for(let z=q0+1100;z<q1-1000;z+=2100)spots.push([p1-430,z,Math.PI/2]);for(const[x,z,ry]of spots){{if((k*5)%7===2){k++;continue}
    const g=new T.Group();g.position.set(x,FY,z);g.rotation.y=ry;scene.add(g);const c=cs[k++%cs.length];const b=new T.Mesh(new T.BoxGeometry(1700,320,720),std({color:c,metalness:.4,roughness:.35}));b.position.y=260;g.add(b);
    const cab=new T.Mesh(new T.BoxGeometry(900,280,660),std({color:'#1d2a33',metalness:.2,roughness:.1}));cab.position.set(-80,560,0);g.add(cab);solid(x-860,x+860,z-370,z+370)}}
  signAt('ESTACIONAMENTO','#1f3f7a','#fff',1400,200,(p0+p1)/2,FY+900,q0-10,Math.PI,true);box(12,900,12,mU('#555'),(p0+p1)/2-600,FY+450,q0-14);box(12,900,12,mU('#555'),(p0+p1)/2+600,FY+450,q0-14)}
// blocos de 3 andares (pilares de pastilha azul, faixas vermelhas, janelas com brise) e a área entre eles
function bloco(x0,x1,z0,z1,fl=3){const fh=1100,h=fl*fh;gbox(x0,x1,FY,FY+h+120,z0,z1,mU('#eae6da'));box(x1-x0+80,80,z1-z0+80,mU('#d8282e'),(x0+x1)/2,FY+h+120,(z0+z1)/2);
  const faces=[['x',x0,-1],['x',x1,1],['z',z0,-1]];
  for(const[ax,c,s]of faces){const L=ax==='x'?z1-z0:x1-x0,m0=ax==='x'?z0:x0,mid=m0+L/2;
    for(let f=0;f<fl;f++){const yb=FY+f*fh;
      if(ax==='x'){tbox(c+s*0,c+s*40,yb,yb+330,z0,z1,tileRed,300);const p=plane(L,700,std({map:rep(winBay,L/1100,1),roughness:.6}),c+s*42,yb+330+350,mid,0,s>0?Math.PI/2:-Math.PI/2)}
      else{tbox(x0,x1,yb,yb+330,c-40,c,tileRed,300);plane(L,700,std({map:rep(winBay,L/1100,1),roughness:.6}),mid,yb+330+350,c-42,0,Math.PI)}}
    for(let m=m0+300;m<m0+L;m+=1600){if(ax==='x')tbox(c,c+s*80,FY,FY+h+120,m-130,m+130,tileBlue,300);else tbox(m-130,m+130,FY,FY+h+120,c-80,c,tileBlue,300)}}}
bloco(9400,11800,Z0+3700,Z0+10200);bloco(13200,15300,Z0+3700,Z0+10200);
lawn(8800,15400,Z0+2600,Z0+10600);flat(12200,12800,Z0+2600,Z0+10200,FY+30,tm(walkT,600,7600,600,.9));
function globeLamp(x,z){box(18,1200,18,mU('#2b2d30'),x,FY+600,z);box(220,12,12,mU('#2b2d30'),x,FY+1150,z);for(const s of[-1,1]){const g=new T.Mesh(new T.SphereGeometry(70,14,10),new T.MeshBasicMaterial({color:'#fff6e0'}));g.position.set(x+s*110,FY+1230,z);scene.add(g)}}
for(const z of[Z0+3600,Z0+5600,Z0+7600,Z0+9600])globeLamp(12050,z);globeLamp(EX-2500,Z0+2900);globeLamp(EX+2500,Z0+2900);

// Praça Central + Igreja Matriz (estilizada), ao lado do lago
const CX=-12200;
{const cz=Z0+19800,mc=std({color:'#e9e4da',roughness:.7});
  flat(CX-3400,CX+3400,cz-3400,cz+3400,FY+30,std({map:rep(walkT,11,11),roughness:.9}));
  const base=new T.Mesh(new T.CylinderGeometry(2300,2400,1300,8),mc);base.position.set(CX,FY+650,cz);scene.add(base);solid(CX-2300,CX+2300,cz-2300,cz+2300);
  const coneG=new T.ConeGeometry(2300,7600,8,1,true);const cone=new T.Mesh(coneG,std({color:'#d9d3c7',roughness:.6,side:T.DoubleSide}));cone.position.set(CX,FY+1300+3800,cz);scene.add(cone);
  const vit=ctex(64,256,(g,w,h)=>{const cs=['#d23a3a','#2f6fc4','#f2c230','#1f8a4c','#7a3fb0'];for(let y=0;y<h;y+=16){g.fillStyle=cs[(y/16)%cs.length];g.fillRect(0,y,w,16)}g.fillStyle='rgba(0,0,0,.35)';for(let y=0;y<h;y+=16)g.fillRect(0,y,w,2)});
  const sl=Math.atan(2300/7600);for(let i=0;i<8;i++){const a=i*Math.PI/4+Math.PI/8,st_=new T.Mesh(new T.PlaneGeometry(240,5600),new T.MeshBasicMaterial({map:vit,side:T.DoubleSide}));
    const r=1150+25;st_.position.set(CX+Math.cos(a)*r,FY+1300+3800,cz+Math.sin(a)*r);st_.lookAt(st_.position.x+Math.cos(a)*Math.cos(sl),st_.position.y+Math.sin(sl),st_.position.z+Math.sin(a)*Math.cos(sl));scene.add(st_)}
  const cm=std({color:'#d9c27a',metalness:.6,roughness:.3});box(40,900,40,cm,CX,FY+1300+7600+300,cz);box(420,40,40,cm,CX,FY+1300+7600+500,cz);
  box(1400,700,30,mU('#cfc9bd'),CX,FY+350,cz-2330);plane(900,560,new T.MeshBasicMaterial({color:'#f6d68a'}),CX,FY+330,cz-2356,0,Math.PI);
  signAt('IGREJA MATRIZ','#e9e4da','#4a3a28',2200,220,CX,FY+1180,cz-2420,Math.PI);
  signAt('PRAÇA CENTRAL','#2f5a2a','#fff',1500,220,CX,FY+300,cz-3300,Math.PI);
  for(const[x,z]of[[CX-2900,cz-1500],[CX+2900,cz-1500],[CX-2900,cz+1500],[CX+2900,cz+1500]]){gbox(x-300,x+300,FY,FY+110,z-90,z+90,std({map:woodBT,roughness:.6}),false);box(600,140,20,std({map:woodBT}),x,FY+190,z+90)}}
// Lago Municipal com ilha, pista de caminhada, quiosques, pedalinhos e letreiro
lawn(CITY.x0,CITY.x1,Z0+15000,CITY.z1+2000);
{const ring=new T.Mesh(new T.RingGeometry(1,1.12,96),std({color:'#b4865a',roughness:1,side:T.DoubleSide}));ring.scale.set(LK.rx+300,LK.rz+300,1);ring.rotation.x=-Math.PI/2;ring.position.set(LK.x,FY+38,LK.z);scene.add(ring);
  const wt=ctex(256,256,(g,w,h)=>{g.fillStyle='#173a4e';g.fillRect(0,0,w,h);for(let i=0;i<220;i++){g.strokeStyle=`rgba(140,190,220,${Math.random()*.25})`;g.beginPath();const x=Math.random()*w,y=Math.random()*h;g.moveTo(x,y);g.lineTo(x+20+Math.random()*30,y);g.stroke()}});
  const water=new T.Mesh(new T.CircleGeometry(1,96),std({map:rep(wt,30,18),roughness:.15,metalness:.3,color:'#9fc3d8'}));water.scale.set(LK.rx,LK.rz,1);water.rotation.x=-Math.PI/2;water.position.set(LK.x,FY+30,LK.z);scene.add(water);
  const isl=new T.Mesh(new T.CircleGeometry(1500,40),std({map:rep(grassT,3,3),roughness:1}));isl.rotation.x=-Math.PI/2;isl.position.set(LK.x,FY+46,LK.z);scene.add(isl);
  for(let i=0;i<6;i++){const a=i/6*Math.PI*2,x=LK.x+Math.cos(a)*(LK.rx+1500),z=LK.z+Math.sin(a)*(LK.rz+1500);
    const k=new T.Mesh(new T.CylinderGeometry(500,500,40,10),mU('#c9a46a'));k.position.set(x,FY+30,z);scene.add(k);for(const[dx,dz]of[[-380,-380],[380,-380],[-380,380],[380,380]])box(30,600,30,std({map:woodBT}),x+dx,FY+320,z+dz);
    const rf=new T.Mesh(new T.ConeGeometry(720,420,10),mU('#8a4a2a'));rf.position.set(x,FY+830,z);scene.add(rf);solid(x-520,x+520,z-520,z+520)}
  for(let i=0;i<5;i++){const a=i/5*Math.PI*2+.4,x=LK.x+Math.cos(a)*LK.rx*.6,z=LK.z+Math.sin(a)*LK.rz*.6,g=new T.Group();g.position.set(x,FY+10,z);g.rotation.y=-a;scene.add(g);
    const hull=new T.Mesh(new T.BoxGeometry(420,120,260),mU(['#f4f4f0','#f2c230','#e86a1c'][i%3]));hull.position.y=60;g.add(hull);
    const neck=new T.Mesh(new T.CylinderGeometry(30,40,260,10),mU('#f4f4f0'));neck.position.set(200,200,0);neck.rotation.z=-.3;g.add(neck);const hd=new T.Mesh(new T.SphereGeometry(55,12,10),mU('#f4f4f0'));hd.position.set(250,330,0);g.add(hd)}
  const lt=['P','A','R','Q','U','E'],lz=LK.z-LK.rz-2200;lt.forEach((c,i)=>{signAt(lt[lt.length-1-i],'#e9e4da','#1d4fa8',380,560,-1300+i*520,FY+300,lz-3,Math.PI,false);signAt(c,'#e9e4da','#1d4fa8',380,560,-1300+i*520,FY+300,lz+3,0,false);gbox(-1500+i*520,-1100+i*520,FY,FY+45,lz+8,lz+120,mU('#cfc9bd'),false)});
  signAt('LAGO MUNICIPAL','#2f5a2a','#fff',2400,240,3200,FY+300,lz,Math.PI);
  building(-3200,-1200,LK.z+LK.rz+2200,LK.z+LK.rz+3800,1300,1,['AQUÁRIO MUNICIPAL','#1d6fc4','#fff'],-1)}
// silos de cooperativa (capital do agronegócio)
{const ms=std({color:'#c7cbcf',metalness:.6,roughness:.35});for(let i=0;i<4;i++){const x=10200+i*1300,z=CITY.z1-2600;const s=new T.Mesh(new T.CylinderGeometry(560,560,5200,24),ms);s.position.set(x,FY+2600,z);scene.add(s);
  const r=new T.Mesh(new T.ConeGeometry(600,500,24),ms);r.position.set(x,FY+5450,z);scene.add(r);solid(x-580,x+580,z-580,z+580)}
  signAt('COOPERATIVA','#2f6a2a','#fff',2600,300,12150,FY+1200,CITY.z1-3200,Math.PI,true)}
// árvores (ipês e copas verdes) com instâncias
/* copa irregular: icosaedro subdividido com relevo de ruído e sombreado embaixo (cor por vértice, multiplica a cor de cada árvore) */
function lumpyCrown(){const g=new T.IcosahedronGeometry(400,2),p=g.attributes.position,v=new T.Vector3(),col=new Float32Array(p.count*3),key=new Map();
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const k=v.toArray().map(a=>Math.round(a)).join();let f=key.get(k);if(f==null){f=.82+.3*Math.abs(Math.sin(v.x*.013)*Math.cos(v.y*.017)*Math.sin(v.z*.011+1.3));key.set(k,f)}
    v.multiplyScalar(f);p.setXYZ(i,v.x,v.y,v.z);const sh=.55+.45*Math.min(1,Math.max(0,(v.y+400)/700));col[i*3]=col[i*3+1]=col[i*3+2]=sh}
  g.setAttribute('color',new T.BufferAttribute(col,3));g.computeVertexNormals();return g}
{const pos=[];for(let x=CITY.x0+600;x<CITY.x1;x+=2100){if(x<-4300||x>15600)pos.push([x,Z0+2380]);if(Math.abs(x)>900)pos.push([x,Z0+12800])}
  for(let i=0;i<40;i++){const a=i/40*Math.PI*2;pos.push([LK.x+Math.cos(a)*(LK.rx+800),LK.z+Math.sin(a)*(LK.rz+800)])}
  for(let i=0;i<8;i++){const a=i/8*Math.PI*2;pos.push([LK.x+Math.cos(a)*900,LK.z+Math.sin(a)*900])}
  for(const[x,z]of[[-3300,Z0+9800],[12500,Z0+4600],[12500,Z0+8600],[9000,Z0+2900],[15000,Z0+2900]])pos.push([x,z]);
  for(let x=CITY.x0+500;x<CITY.x1;x+=1400){pos.push([x,CITY.z1-300])}for(let z=Z0+15500;z<CITY.z1;z+=1400){pos.push([CITY.x0+300,z]);pos.push([CITY.x1-300,z])}
  const n=pos.length,trunk=new T.InstancedMesh(new T.CylinderGeometry(50,70,700,8),std({color:'#5a3d26',roughness:.9}),n),
    crown=new T.InstancedMesh(lumpyCrown(),std({roughness:.9,vertexColors:true}),n),M=new T.Matrix4(),C=new T.Color();
  pos.forEach(([x,z],i)=>{const s=.75+((i*37)%10)/24;M.makeScale(1,s,1);M.setPosition(x,FY+350*s,z);trunk.setMatrixAt(i,M);M.makeScale(s,s*.85,s);M.setPosition(x,FY+700*s+330,z);crown.setMatrixAt(i,M);
    crown.setColorAt(i,C.set(i%5===0?'#e8c21c':i%7===0?'#d86aa8':['#2f6a2a','#3b7a2f','#2a5a24'][i%3]))});
  scene.add(trunk,crown)}
// postes de luz com poça de luz no chão
{const pos=[];for(let x=CITY.x0+1000;x<CITY.x1;x+=3000){if(Math.abs(x-900)>800)pos.push([x,Z0+420]);if(Math.abs(x+1500-900)>800)pos.push([x+1500,Z0+2180]);pos.push([x,Z0+11000],[x+1500,Z0+14600])}
  for(let i=0;i<14;i++){const a=i/14*Math.PI*2;pos.push([LK.x+Math.cos(a)*(LK.rx+1000),LK.z+Math.sin(a)*(LK.rz+1000)])}
  const n=pos.length,pole=new T.InstancedMesh(new T.CylinderGeometry(14,20,1500,8),std({color:'#4a4d52',metalness:.6,roughness:.4}),n),
    bulb=new T.InstancedMesh(new T.SphereGeometry(55,10,8),new T.MeshBasicMaterial({color:'#ffd28a'}),n),
    poolT=ctex(128,128,(g,w,h)=>{const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,200,120,.55)');r.addColorStop(1,'rgba(255,200,120,0)');g.fillStyle=r;g.fillRect(0,0,w,h)}),
    pool=new T.InstancedMesh(new T.PlaneGeometry(1800,1800),new T.MeshBasicMaterial({map:poolT,transparent:true,depthWrite:false,blending:T.AdditiveBlending}),n),M=new T.Matrix4(),Q=new T.Quaternion().setFromEuler(new T.Euler(-Math.PI/2,0,0)),S=new T.Vector3(1,1,1);
  pos.forEach(([x,z],i)=>{M.makeTranslation(x,FY+750,z);pole.setMatrixAt(i,M);M.makeTranslation(x,FY+1500,z);bulb.setMatrixAt(i,M);M.compose(new T.Vector3(x,FY+44,z),Q,S);pool.setMatrixAt(i,M)});
  pool.renderOrder=1;scene.add(pole,bulb,pool);
  /* halo de cada lâmpada: um ponto aditivo com tamanho de tela (um único desenho para todos) */
  const hT=ctex(64,64,(g,w,h)=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,225,170,1)');r.addColorStop(.2,'rgba(255,200,130,.5)');r.addColorStop(1,'rgba(255,190,120,0)');g.fillStyle=r;g.fillRect(0,0,w,h)});
  const hp=new Float32Array(n*3);pos.forEach(([x,z],i)=>hp.set([x,FY+1500,z],i*3));const hg=new T.BufferGeometry();hg.setAttribute('position',new T.BufferAttribute(hp,3));
  const halo=new T.Points(hg,new T.PointsMaterial({map:hT,size:900,sizeAttenuation:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}));halo.renderOrder=2;scene.add(halo);
}
// carros estacionados
{const cs=['#c4161c','#1f4fc4','#e9e9e9','#2b2b2b','#e3b21c','#7a7f84'];let k=0;
  for(const[z,dir]of[[Z0+780,1],[Z0+1820,-1],[Z0+11400,1],[Z0+14200,-1]])for(let x=CITY.x0+1800;x<CITY.x1-1500;x+=2900){if(Math.abs(x-(DX0+DX1)/2)<1400||((k*7)%5===0)){k++;continue}
    const g=new T.Group();g.position.set(x,FY,z);g.rotation.y=dir>0?0:Math.PI;scene.add(g);const c=cs[k++%cs.length];
    const b=new T.Mesh(new T.BoxGeometry(1700,320,720),std({color:c,metalness:.4,roughness:.35}));b.position.y=260;g.add(b);
    const cab=new T.Mesh(new T.BoxGeometry(900,280,660),std({color:'#1d2a33',metalness:.2,roughness:.1}));cab.position.set(-80,560,0);g.add(cab);
    for(const[wx_,wz_]of[[-560,-370],[560,-370],[-560,370],[560,370]]){const w=new T.Mesh(new T.CylinderGeometry(130,130,80,14),mU('#111'));w.rotation.x=Math.PI/2;w.position.set(wx_,130,wz_);g.add(w)}
    for(const s of[-1,1]){const l=new T.Mesh(new T.BoxGeometry(10,60,140),new T.MeshBasicMaterial({color:'#fff4c8'}));l.position.set(850,300,s*250);g.add(l)}
    solid(x-900,x+900,z-400,z+400)}}
// céu noturno
{const sk=ctex(1024,512,(g,w,h)=>{const r=g.createLinearGradient(0,0,0,h);r.addColorStop(0,'#03050d');r.addColorStop(.5,'#0b1330');r.addColorStop(.58,'#1f2440');r.addColorStop(1,'#120f14');g.fillStyle=r;g.fillRect(0,0,w,h);
  for(let i=0;i<700;i++){g.fillStyle=`rgba(255,255,255,${Math.random()*.8})`;g.fillRect(Math.random()*w,Math.random()*h*.5,1.2,1.2)}g.fillStyle='#f4f1e0';g.beginPath();g.arc(780,90,16,0,7);g.fill()});
  const sky=new T.Mesh(new T.SphereGeometry(60000,32,16),new T.MeshBasicMaterial({map:sk,side:T.BackSide,fog:false}));scene.add(sky)}
{const moon=new T.DirectionalLight('#c8c4ff',.6);moon.position.set(-3000,8000,9000);scene.add(moon)}
mergeStatic(scene.children.slice(cityC0));
// colisores do interior do bar
const WALLS=[[-RX-60,-RX+20,-RZ-60,RZ+60],[RX-20,RX+60,-RZ-60,RZ+60],[-RX-60,RX+60,-RZ-60,-RZ+20],[-RX-60,DX0,RZ-20,RZ+60],[DX1,RX+60,RZ-20,RZ+60]];WALLS.forEach(w=>COLS.push(w));
solid(-W/2-110,W/2+110,-H/2-110,H/2+110);solid(-1700,700,-RZ+430,-RZ+610);solid(RX-230,RX-30,-RZ+45,-RZ+295);solid(RX-265,RX-95,RZ-200-2*190-85,RZ-200+85);
for(const[x,z]of[[700,1080],[1750,820],[-1500,1050]])solid(x-310,x+310,z-310,z+310);
function collide(x,z,r,list=COLS){for(const c of list){if(x>c[0]-r&&x<c[1]+r&&z>c[2]-r&&z<c[3]+r){const dl=x-(c[0]-r),dr=(c[1]+r)-x,dt=z-(c[2]-r),db=(c[3]+r)-z,m=Math.min(dl,dr,dt,db);
    if(m===dl)x=c[0]-r;else if(m===dr)x=c[1]+r;else if(m===dt)z=c[2]-r;else z=c[3]+r}}
  if(list===COLS){const ex=(x-LK.x)/(LK.rx+r),ez=(z-LK.z)/(LK.rz+r),e=Math.hypot(ex,ez);if(e<1&&e>0){x=LK.x+ex/e*(LK.rx+r);z=LK.z+ez/e*(LK.rz+r)}}
  return{x:Math.max(CITY.x0,Math.min(CITY.x1,x)),z:Math.max(CITY.z0,Math.min(CITY.z1,z))}}
const inBar=(x,z)=>Math.abs(x)<RX+60&&Math.abs(z)<RZ+60;
