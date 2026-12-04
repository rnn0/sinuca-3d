/* ---------- áudio (sintetizado) ---------- */
let AMB=null,MUS=null,OPC={vol:100,amb:100,mus:60,voz:100,sen:100,q:0,fps:0,ctn:'a'};try{OPC={...OPC,...JSON.parse(localStorage.getItem('sinuca-opc')||'{}')}}catch(e){}
let AC=null,MG=null,NB=null,muted=false,sT=0,sB=0;const lastS={};
try{muted=localStorage.getItem('sinuca-mute')==='1'}catch(e){}
/* sons gravados (Pool And Billiards SFX, Suraj Kispotta, CC0) */
const SFX={ball:[1,2,3,4,5,6].map(i=>'ball_collide_ball_'+i),rail:[1,2,3].map(i=>'ball_collide_wall_'+i),cue:[1,2,3,4].map(i=>'ball_shoot_'+i),pocket:['ball_dropped_in_hole']},SB={};
function loadSfx(){for(const[k,l]of Object.entries(SFX))SB[k]=[],l.forEach(n=>fetch('sfx/'+n+'.mp3').then(r=>r.arrayBuffer()).then(b=>AC.decodeAudioData(b)).then(d=>SB[k].push(d)).catch(()=>{}))}
function sample(k,o,t,g,rate=1){const l=SB[k];if(!l||!l.length)return false;const s=AC.createBufferSource(),gn=AC.createGain();s.buffer=l[(Math.random()*l.length)|0];s.playbackRate.value=rate*(.96+Math.random()*.08);gn.gain.value=g;s.connect(gn);gn.connect(o);s.start(t);return true}
function audioOn(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)();loadSfx();MG=AC.createGain();MG.gain.value=muted?0:OPC.vol/100;const cmp=AC.createDynamicsCompressor();cmp.threshold.value=-10;cmp.ratio.value=6;MG.connect(cmp);cmp.connect(AC.destination);
  NB=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;ambience();music()}catch(e){AC=null}}
  if(AC&&AC.state==='suspended')AC.resume().catch(()=>{})}
function outN(pan){const g=AC.createGain();if(AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=pan;g.connect(p);p.connect(MG)}else g.connect(MG);return g}
function tone(o,t,f0,f1,dur,vol,type='sine'){const s=AC.createOscillator(),g=AC.createGain();s.type=type;s.frequency.setValueAtTime(f0,t);s.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(g);g.connect(o);s.start(t);s.stop(t+dur+.02)}
function burst(o,t,ft,f,q,dur,vol){const s=AC.createBufferSource();s.buffer=NB;s.playbackRate.value=.8+Math.random()*.4;const fl=AC.createBiquadFilter();fl.type=ft;fl.frequency.value=f;fl.Q.value=q;
  const g=AC.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(fl);fl.connect(g);g.connect(o);s.start(t,Math.random()*.5);s.stop(t+dur+.02)}
function snd(type,v,x,y){
  if(quietSim||!AC||muted||AC.state!=='running')return;const now=AC.currentTime;if(now-(lastS[type]||0)<.012)return;
  if(now-sT>.05){sT=now;sB=0}if(++sB>8)return;lastS[type]=now;
  let pan=0;if(x!=null&&typeof cam!=='undefined'){const p=new THREE.Vector3(x-W/2,R,y-H/2).project(cam);pan=Math.max(-.8,Math.min(.8,p.x*.8))}
  const o=outN(pan),t=now+.005;
  if(type==='ball'){const k=Math.min(1,v/900);if(k<.02)return;if(sample('ball',o,t,.15+1.1*k*k))return;const f=2600+Math.random()*900;tone(o,t,f,f*.85,.05+k*.03,.5*k);tone(o,t,f*1.52,f*1.4,.03,.2*k);burst(o,t,'bandpass',3500,1.5,.03,.6*k)}
  else if(type==='rail'){const k=Math.min(1,v/1000);if(k<.03)return;if(sample('rail',o,t,.1+.9*k*k))return;tone(o,t,140,60,.14,.7*k);burst(o,t,'lowpass',500,.7,.08,.5*k)}
  else if(type==='cue'){const k=.25+.75*Math.min(1,v);if(!sample('cue',o,t,.35+.8*k)){tone(o,t,1100,520,.05,.45*k,'triangle');burst(o,t,'bandpass',1800,1.2,.04,.5*k);tone(o,t,180,90,.08,.25*k)}
    if(v>1){const q=Math.min(1,(v-1)/.35);burst(o,t,'highpass',1400,.5,.09,.9*q+.3);tone(o,t,2600,900,.06,.5*q,'square');tone(o,t+.01,95,38,.32,.9*q+.2);burst(o,t+.02,'lowpass',260,.7,.3,.6*q+.2)}}
  else if(type==='crit'){if(v>=3){tone(o,t,55,22,.9,1);burst(o,t,'lowpass',120,.7,.8,1);tone(o,t+.08,3200,500,.35,.4,'sawtooth')}tone(o,t,70,28,.6,1);burst(o,t,'lowpass',180,.7,.55,.9);burst(o,t+.02,'highpass',3000,.5,.15,.6);tone(o,t+.05,1800,400,.25,.35,'sawtooth')}
  else if(type==='torcida'){const s=AC.createBufferSource();s.buffer=NB;s.loop=true;s.playbackRate.value=.6;const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=900;f.Q.value=.5;const g2=AC.createGain();g2.gain.setValueAtTime(.0001,t);g2.gain.exponentialRampToValueAtTime(.22,t+.6);g2.gain.exponentialRampToValueAtTime(.0001,t+3.2);s.connect(f);f.connect(g2);g2.connect(o);s.start(t);s.stop(t+3.3)}
  else if(type==='land'){const k=Math.min(1,v);tone(o,t,170,70,.16,.6*k);burst(o,t,'bandpass',2200,1.5,.04,.5*k)}
  else if(type==='gun'){const k=.35+.65*Math.min(1,v/PMAX);burst(o,t,'highpass',2200,.8,.05,.8*k);tone(o,t,900,180,.07,.5*k,'square');tone(o,t,120,45,.18,.7*k);tone(o,t+.02,2300,1900,.35,.12*k);tone(o,t+.02,3450,3100,.25,.07*k);burst(o,t+.01,'bandpass',5200,4,.03,.45*k)}
  else if(type==='sling'){const k=.3+.7*Math.min(1,v);tone(o,t,320,110,.18,.45*k,'sawtooth');burst(o,t,'highpass',1500,.6,.12,.5*k);tone(o,t,90,50,.08,.3*k)}
  else if(type==='ham'){const k=.35+.65*Math.min(1,v);tone(o,t,95,38,.3,.9*k);burst(o,t,'lowpass',300,.7,.2,.8*k);tone(o,t,1900,1500,.25,.15*k);tone(o,t,2840,2500,.2,.08*k)}
  else if(type==='magic'){for(let i=0;i<5;i++)tone(o,t+i*.05,1800+i*420,2400+i*420,.18,.18,'sine');burst(o,t,'highpass',6000,.5,.25,.2)}
  else if(type==='fire'){burst(o,t,'lowpass',900,.6,.5,.8);tone(o,t,180,60,.4,.5,'sawtooth')}
  else if(type==='zap'){for(let i=0;i<4;i++)burst(o,t+i*.03,'bandpass',2500+Math.random()*3000,3,.03,.5);tone(o,t,120,60,.15,.3,'square')}
  else if(type==='ratchet'){tone(o,t,3200,2600,.012,.16,'square');burst(o,t,'bandpass',4200,5,.015,.3)}
  else if(type==='miscue'){burst(o,t,'highpass',2500,.7,.12,.5);tone(o,t,700,300,.06,.25,'square');tone(o,t+.03,2400,1600,.05,.15,'sawtooth')}
  else if(type==='pocket'){if(sample('pocket',o,t,.9))return;tone(o,t,180,60,.2,.7);burst(o,t,'lowpass',700,.8,.12,.5);for(const d of[.16,.25,.31,.36])tone(o,t+d,900+Math.random()*500,600,.04,.12,'triangle')}
  else if(type==='chalk'){for(let i=0;i<3;i++)burst(o,t+i*.13,'bandpass',4200,6,.1,.35)}
}
/* música do bar: bossa composta na hora pelo próprio jogo (sem arquivo e sem licença) */
const PROG=[[57,[0,3,7,10]],[50,[0,4,7,10]],[55,[0,4,7,11]],[48,[0,4,7,11]],[54,[0,3,6,10]],[47,[0,4,7,10]],[52,[0,3,7,10]],[52,[0,4,7,10]]];
const mf=m=>440*Math.pow(2,(m-69)/12);
function bossa(AC,out,NB){let mel=[];
  const pl=(t,f,dur,vol,type,cut)=>{const o=AC.createOscillator(),g=AC.createGain(),fl=AC.createBiquadFilter();o.type=type;o.frequency.value=f;fl.type='lowpass';fl.frequency.value=cut;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(fl);fl.connect(g);g.connect(MUS);o.start(t);o.stop(t+dur+.05)};
  const nz=(t,f,dur,vol)=>{const s=AC.createBufferSource();s.buffer=NB;const fl=AC.createBiquadFilter();fl.type='highpass';fl.frequency.value=f;const g=AC.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(fl);fl.connect(g);g.connect(MUS);s.start(t,Math.random()*.5);s.stop(t+dur+.02)};
  const play=(i,t)=>{const bar=Math.floor(i/16),p=i%16,[r,iv]=PROG[bar%PROG.length],sec=Math.floor(bar/PROG.length)%4;
    if(p===0||p===6||p===8||p===14){const n=r-12+(p===6||p===14?7:0);pl(t,mf(n),p===0||p===8?.5:.3,.22,'sine',600)}
    if([0,3,6,10,13].includes(p)&&!(sec===0&&p===13)){for(const k of iv){let n=r+k;while(n<55)n+=12;pl(t+Math.random()*.012,mf(n),.32,.045,'triangle',1800)}}
    nz(t,7000,.035,p%2?.012:.022);if(p===3||p===10)nz(t,2500,.02,.03);
    if(sec>=1&&p===0&&Math.random()<.8){mel=[];let n=r+iv[(Math.random()*4)|0];while(n<67)n+=12;for(const q of[0,4,7,10,12].filter(()=>Math.random()<.55))mel.push([q,n+(Math.random()<.5?0:iv[(Math.random()*4)|0]%12)])}
    for(const[q,n]of mel)if(q===p){pl(t,mf(n),.9,.05,'sine',3000);pl(t,mf(n+12),.4,.012,'sine',4000)}
    if(p===15)mel=[]};
  const MUS=out;return play}
function music(){
  MUS=AC.createGain();MUS.gain.value=OPC.mus/100;const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2800;const hp=AC.createBiquadFilter();hp.type='highpass';hp.frequency.value=70;MUS.connect(hp);hp.connect(lp);lp.connect(MG);
  const sp=60/118/4,play=bossa(AC,MUS,NB);let i=0,next=AC.currentTime+.3;
  setInterval(()=>{if(!AC)return;if(AC.state!=='running'){next=AC.currentTime+.2;return}if(next<AC.currentTime)next=AC.currentTime+.05;while(next<AC.currentTime+.4){if(MUS.gain.value>.001)play(i,next);next+=sp;i++}},100)}
function ambience(){
  const s=AC.createBufferSource();s.buffer=NB;s.loop=true;s.playbackRate.value=.35;const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=520;f.Q.value=.6;
  const f2=AC.createBiquadFilter();f2.type='lowpass';f2.frequency.value=1400;const g=AC.createGain();g.gain.value=.02;AMB=AC.createGain();AMB.gain.value=OPC.amb/100;s.connect(f);f.connect(f2);f2.connect(g);g.connect(AMB);AMB.connect(MG);s.start();
  setInterval(()=>{if(AC){g.gain.setTargetAtTime(.012+Math.random()*.03,AC.currentTime,.25);f.frequency.setTargetAtTime(380+Math.random()*400,AC.currentTime,.4)}},350);
  const clink=()=>{if(AC&&!muted&&AC.state==='running'){const o=outN(Math.random()*1.4-.7),t=AC.currentTime,f0=3000+Math.random()*1800,k=OPC.amb/100;if(k>0){tone(o,t,f0,f0*.98,.35,.05*k);tone(o,t,f0*1.47,f0*1.45,.25,.03*k)}}setTimeout(clink,3000+Math.random()*7000)};
  setTimeout(clink,4000);
}
addEventListener('pointerdown',audioOn,true);addEventListener('keydown',audioOn,true);
