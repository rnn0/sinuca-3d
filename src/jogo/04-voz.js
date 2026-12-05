/* ---------- chat de voz ---------- */
let ICE=[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun1.l.google.com:19302'}];
/* TURN: a função turn do Supabase entrega o TURN da Metered (a chave fica no servidor); sem ela, fica só o STUN (redes fechadas sem voz) */
let turnAt=0,turnP=null;
function buscaTurn(){if(turnP||Date.now()-turnAt<3*3600e3)return;const d=db();if(!d||!d.functions)return;
  turnP=(async()=>{try{await ensureAuth();const{data,error}=await d.functions.invoke('turn',{body:{}});const L=!error&&data&&Array.isArray(data.iceServers)?data.iceServers:null;
    if(L&&L.length){ICE=L;turnAt=Date.now();for(const o of pcs.values())try{o.pc.setConfiguration({iceServers:ICE})}catch(e){}}}catch(e){}finally{turnP=null;if(!turnAt)turnAt=Date.now()-3*3600e3+60e3}})()}
const voiceOK=!!(window.RTCPeerConnection&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)&&!window.claude;
let micStream=null,micOn=false,micAn=null;const pcs=new Map(),iceQ=new Map(),vMuted=new Set(),talkAt={};
function micTrack(){return micOn&&micStream?micStream.getAudioTracks()[0]:null}
function vEnsure(){if(!voiceOK||!net)return;buscaTurn();const me=net.peers().find(p=>p.sameTab);if(me)myPeer=me.peer;if(!myPeer)return;
  const others=net.peers().filter(p=>!p.sameTab&&p.kind==='viewer').map(p=>p.peer);
  for(const id of others)if(!pcs.has(id)&&myPeer<id)vOpen(id,true);
  for(const id of[...pcs.keys()])if(!others.includes(id))vClose(id)}
function vOpen(id,init){
  const pc=new RTCPeerConnection({iceServers:ICE}),o={pc,sender:null,audio:null,an:null,init,t0:Date.now()};pcs.set(id,o);
  if(init){const tr=pc.addTransceiver('audio',{direction:'sendrecv'});o.sender=tr.sender;const tk=micTrack();if(tk)tr.sender.replaceTrack(tk)}
  pc.onicecandidate=e=>{if(e.candidate)send('rtc',{to:id,k:'ice',c:e.candidate.toJSON()})};
  pc.ontrack=e=>{const ms=e.streams[0]||new MediaStream([e.track]);const a=document.createElement('audio');a.autoplay=true;a.playsInline=true;a.srcObject=ms;a.muted=vMuted.has(id);a.volume=OPC.voz/100;document.body.appendChild(a);
    o.audio=a;a.play().catch(()=>{});audioOn();try{if(AC){const src=AC.createMediaStreamSource(ms),an=AC.createAnalyser();an.fftSize=512;src.connect(an);o.an=an}}catch(err){}};
  pc.onconnectionstatechange=()=>{const s=pc.connectionState;if(s==='failed'||s==='closed'){vClose(id);setTimeout(vEnsure,2500)}uiLobby()};
  if(init)(async()=>{try{const of=await pc.createOffer();await pc.setLocalDescription(of);send('rtc',{to:id,k:'offer',sdp:pc.localDescription.sdp})}catch(e){}})();
  return o}
function vClose(id){const o=pcs.get(id);if(!o)return;pcs.delete(id);try{o.pc.close()}catch(e){}if(o.audio){o.audio.srcObject=null;o.audio.remove()}}
function vCloseAll(){for(const id of[...pcs.keys()])vClose(id)}
async function onRtc(m){
  if(!voiceOK||m.sameTab)return;const d=m.data||{},from=m.peer;if(!d||d.to!==myPeer||!from)return;
  try{
    if(d.k==='offer'&&typeof d.sdp==='string'){vClose(from);const o=vOpen(from,false),pc=o.pc;await pc.setRemoteDescription({type:'offer',sdp:d.sdp});
      const tr=pc.getTransceivers()[0];if(tr){tr.direction='sendrecv';o.sender=tr.sender;const tk=micTrack();if(tk)await tr.sender.replaceTrack(tk)}
      const an=await pc.createAnswer();await pc.setLocalDescription(an);send('rtc',{to:from,k:'answer',sdp:pc.localDescription.sdp});
      for(const c of iceQ.get(from)||[])await pc.addIceCandidate(c).catch(()=>{});iceQ.delete(from)}
    else if(d.k==='answer'&&typeof d.sdp==='string'){const o=pcs.get(from);if(o&&o.pc.signalingState==='have-local-offer'){await o.pc.setRemoteDescription({type:'answer',sdp:d.sdp});for(const c of iceQ.get(from)||[])await o.pc.addIceCandidate(c).catch(()=>{});iceQ.delete(from)}}
    else if(d.k==='ice'&&d.c){const o=pcs.get(from);if(o&&o.pc.remoteDescription)await o.pc.addIceCandidate(d.c).catch(()=>{});else{const q=iceQ.get(from)||[];q.push(d.c);iceQ.set(from,q.slice(-40))}}
  }catch(e){}
}
setInterval(()=>{for(const[id,o]of pcs)if(o.init&&o.pc.connectionState!=='connected'&&Date.now()-o.t0>9000){vClose(id)}vEnsure()},4000);
async function toggleMic(){
  audioOn();
  if(!micOn){try{if(!micStream)micStream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
      micOn=true;try{const src=AC.createMediaStreamSource(micStream);micAn=AC.createAnalyser();micAn.fftSize=512;src.connect(micAn)}catch(e){}}
    catch(e){$('vst').textContent='Não consegui acessar o microfone. Libere a permissão no navegador.';return}}
  else micOn=false;
  const tk=micTrack();for(const o of pcs.values())if(o.sender)o.sender.replaceTrack(tk).catch(()=>{});
  if(net)net.presence({mic:micOn}).catch(()=>{});uiLobby();
}
const vbuf=new Uint8Array(512);
function level(an){if(!an)return 0;an.getByteTimeDomainData(vbuf);let s=0;for(let i=0;i<vbuf.length;i++){const v=(vbuf[i]-128)/128;s+=v*v}return Math.sqrt(s/vbuf.length)}
function talking(id){return Date.now()-(talkAt[id]||0)<350}
function voiceTick(){const now=Date.now();for(const[id,o]of pcs)if(level(o.an)>.035&&!vMuted.has(id))talkAt[id]=now;if(micOn&&level(micAn)>.035)talkAt[myPeer||'me']=now}
let lastAim='';
setInterval(()=>{if(!net||!jog(mySeat)||atirador()!==mySeat)return;const c=st.B[0];
  const v=[Math.round(aim*1000)/1000,Math.round(pull*100)/100,Math.round(c.x),Math.round(c.y),on8()?(call>=0?call:autoCall(st.B)):-1,Math.round(elev*100)/100];const k=v.join();if(k!==lastAim){lastAim=k;net.presence({aim:v}).catch(()=>{})}},60);



