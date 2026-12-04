/* ---------- acabamento visual da mesa ----------
   Reflexo: o próprio bar é fotografado uma vez (cubo 360° acima da mesa) e vira mapa de ambiente
   pré-filtrado (PMREM). Bolas, verniz do trilho, cantoneiras e taco refletem o bar de verdade.
   Custa só na carga; no jogo é uma consulta de textura por pixel nesses objetos. */
const envMap=(()=>{try{const rt=new T.WebGLCubeRenderTarget(256,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter}),cc=new T.CubeCamera(2,9000,rt),hid=[];
  rt.texture.encoding=T.sRGBEncoding;
  scene.traverse(o=>{if(o.visible&&(o===cue||o===trailMesh||Object.values(balls).includes(o)||rings.includes(o))){o.visible=false;hid.push(o)}});
  const fog=scene.fog;scene.fog=null;cc.position.set(0,70,0);scene.add(cc);cc.update(rd,scene);scene.remove(cc);scene.fog=fog;hid.forEach(o=>o.visible=true);return rt.texture}catch(e){console.warn('envMap',e);return null}})();
const envUse=(m,k)=>{if(!envMap||!m)return;m.envMap=envMap;m.envMapIntensity=k;m.needsUpdate=true};
for(let n=0;n<16;n++){const m=balls[n].material;m.roughness=.12;m.clearcoat=1;m.clearcoatRoughness=.04;envUse(m,1.1)}
envUse(mWoodHi,.7);envUse(mDia,.6);
cue.traverse(o=>{if(o.isMesh&&o.material.map)o.material=o.material.clone(),envUse(o.material,.5)});
/* sombra de contato: mancha suave sob cada bola (vale em todas as qualidades; na Baixa é a única sombra) */
const blobT=ctex(64,64,(g,w,h)=>{const gr=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);gr.addColorStop(0,'rgba(0,0,0,.85)');gr.addColorStop(.45,'rgba(0,0,0,.45)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)});
const blobG=new T.PlaneGeometry(R*3.4,R*3.4);blobG.rotateX(-Math.PI/2);
const blobs=Array.from({length:16},()=>{const o=new T.Mesh(blobG,new T.MeshBasicMaterial({map:blobT,transparent:true,depthWrite:false,opacity:.7}));o.renderOrder=1;o.matrixAutoUpdate=false;scene.add(o);return o});
function blobTick(){for(let n=0;n<16;n++){const b=balls[n],s=blobs[n],h=b.position.y-R;s.visible=b.visible&&h>-R*.6&&b.position.y<200;if(!s.visible)continue;
  const k=Math.max(.35,1-h/90);s.position.set(b.position.x,.45,b.position.z);s.scale.setScalar(1/Math.max(.6,k));s.material.opacity=.7*k*(b.material.transparent?b.material.opacity:1);s.updateMatrix();s.matrixWorld.copy(s.matrix)}}
scene.onBeforeRender=blobTick;
/* liga o que é mais caro só em Média/Alta (Automática conta como Alta e se rebaixa sozinha) */
function visQ(q){const hi=q!==1;posQ(q);rail.material=hi?mWoodHi:mWoodLo;for(const m of[mFelt,mCush]){const b=hi?feltBump:null;if(m.bumpMap!==b){m.bumpMap=b;m.needsUpdate=true}}}
