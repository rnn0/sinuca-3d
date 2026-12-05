/* ---------- contorno nas bolas da vez: anel verde ou azul, 50% de opacidade ----------
   Um sprite de anel atrás de cada bola (não mexe no material das bolas). Some durante a jogada. */
const ALVO_COR={v:'#38e07b',a:'#3aa8ff'};
const ringTex=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');
  g.strokeStyle='#fff';g.lineWidth=20;g.beginPath();g.arc(64,64,64-11,0,Math.PI*2);g.stroke();const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return t})();
const aneis=[];for(let n=0;n<16;n++){const s=new T.Sprite(new T.SpriteMaterial({map:ringTex,color:ALVO_COR.a,transparent:true,opacity:.5,depthWrite:false}));
  s.scale.set(R*3.1,R*3.1,1);s.visible=false;s.renderOrder=2;scene.add(s);aneis.push(s)}
/* quais bolas o jogador da vez deve acertar */
function bolasDaVez(){const B=st.B,md=st.mode||'8',vivo=n=>{const b=B.find(q=>q.n===n);return b&&!b.in};
  if(st.winner!=null)return[];
  if(md==='9'){const l=lowest(B);return l<99?[l]:[]}
  if(md==='sb'){if(st.sbf)return B.filter(b=>b.n>0&&!b.in).map(b=>b.n);const l=lowest(B);return l<99?[l]:[]}
  const g=st.groups[st.turn];if(!g)return[];const ns=g==='lisas'?[1,2,3,4,5,6,7]:[9,10,11,12,13,14,15],r=ns.filter(vivo);return r.length?r:vivo(8)?[8]:[]}
let alvoKey='';
function contornoTick(){const on=OPC.ctn!=='0'&&!anim;const ns=on?bolasDaVez():[],cor=ALVO_COR[OPC.ctn]||ALVO_COR.a;
  for(let n=1;n<16;n++){const s=aneis[n],b=balls[n],v=ns.includes(n)&&b.visible;s.visible=v;if(v){s.position.copy(b.position);if(s.material.color.getHexString()!==cor.slice(1))s.material.color.set(cor)}}}
