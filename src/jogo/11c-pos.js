/* ---------- pós-processamento (só Média/Alta, WebGL2) ----------
   Cena num alvo HalfFloat com MSAA → brilho sutil (bloom só no que é quase branco: luminária,
   fluorescentes, reflexos fortes) → passo final em sRGB com vinheta leve.
   Baixa e Automática desenham direto na tela, como antes. */
let comp=null,bloomP=null;const posSz=new T.Vector2(),posSz2=new T.Vector2();
const POSF={uniforms:{tDiffuse:{value:null}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform sampler2D tDiffuse;varying vec2 vUv;void main(){vec3 c=texture2D(tDiffuse,vUv).rgb;vec2 d=vUv-.5;c*=1.-.32*dot(d,d)*2.;'+
    'c=mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(vec3(.0031308),c));c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;gl_FragColor=vec4(c,1.);}'};
function posQ(q){const on=(q===2||q===3)&&!!T.EffectComposer&&rd.capabilities.isWebGL2;
  if(!on){if(comp){comp.renderTarget1.dispose();comp.renderTarget2.dispose();bloomP.dispose&&bloomP.dispose();comp=bloomP=null}return}
  if(comp){comp.renderTarget1.samples=comp.renderTarget2.samples=q===3?4:2;return}
  try{rd.getDrawingBufferSize(posSz);const rt=new T.WebGLMultisampleRenderTarget(posSz.x,posSz.y,{type:T.HalfFloatType});rt.samples=q===3?4:2;/* Média usa 2 amostras de antisserrilhado */
    comp=new T.EffectComposer(rd,rt);comp.addPass(new T.RenderPass(scene,cam));
    bloomP=new T.UnrealBloomPass(new T.Vector2(posSz.x,posSz.y),.32,.5,.88);comp.addPass(bloomP);comp.addPass(new T.ShaderPass(POSF))}
  catch(e){console.warn('pos',e);comp=null}}
function posRender(){if(!comp){rd.render(scene,cam);return}
  rd.getDrawingBufferSize(posSz2);if(!posSz2.equals(posSz)){posSz.copy(posSz2);comp.setPixelRatio(1);comp.setSize(posSz.x,posSz.y)}
  comp.render()}
