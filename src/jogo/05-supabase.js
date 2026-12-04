/* ---------- multiplayer via Supabase Realtime (fora do claude.ai) ---------- */
function supaRoom(){
  const cfg=window.SINUCA_CONFIG||{};
  if(!window.supabase||!cfg.url||!cfg.key||/COLE_AQUI/.test(cfg.url+cfg.key))return null;
  const sb=window.supabase.createClient(cfg.url,cfg.key,{realtime:{params:{eventsPerSecond:30}}});
  const me=Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);
  return{join:async(name,o={})=>{
    const ch=sb.channel('sinuca-'+name,{config:{broadcast:{self:false},presence:{key:me}}});
    const sh=[];let subs=0,down=false;const st_=x=>sh.forEach(h=>{try{h(x)}catch(e){console.error(e)}});
    const hs={},ph=[];let mine={},pres={},keys=new Set([me]),arr=[],lastP=0,tm=null,alive=true;
    const mk=k=>Object.freeze({peer:k,sameTab:k===me,isMe:k===me,kind:'viewer',guest:false,by:null,presence:k===me?mine:(pres[k]||{}),updatedAt:Date.now()});
    const rebuild=(joined=[],left=[])=>{arr=Object.freeze([...keys].sort().map(mk));const c={peers:arr,joined:joined.map(mk),left:left.map(mk),updated:[]};ph.forEach(h=>{try{h(c)}catch(e){console.error(e)}})};
    const trackP=()=>{if(!alive)return;clearTimeout(tm);tm=setTimeout(()=>{tm=null;ch.track({t:Date.now(),...mine}).catch(()=>{})},250)};
    const sendP=()=>{if(!alive)return;if(o.lite){trackP();return}const now=Date.now(),go=()=>{lastP=Date.now();tm=null;ch.send({type:'broadcast',event:'p',payload:{f:me,p:mine}}).catch(()=>{})};
      if(now-lastP>70)go();else if(!tm)tm=setTimeout(go,70-(now-lastP))};
    ch.on('broadcast',{event:'m'},({payload:x})=>{if(!x||typeof x.t!=='string')return;(hs[x.t]||[]).forEach(h=>h({topic:x.t,data:x.d,peer:String(x.f),by:null,sameTab:false,isMe:false,kind:'viewer',guest:false}))});
    ch.on('broadcast',{event:'p'},({payload:x})=>{if(!x||!x.f||x.f===me)return;pres[x.f]=x.p&&typeof x.p==='object'?x.p:{};if(!keys.has(x.f)){keys.add(x.f);rebuild([x.f])}else rebuild()});
    ch.on('presence',{event:'sync'},()=>{const ps=ch.presenceState(),now=new Set(Object.keys(ps));now.add(me);
      if(o.lite)for(const k of now){if(k===me)continue;const m=ps[k]&&ps[k][ps[k].length-1];if(m){const{presence_ref,phx_ref,phx_ref_prev,...r}=m;pres[k]=r}}
      const joined=[...now].filter(k=>!keys.has(k)),left=[...keys].filter(k=>!now.has(k));left.forEach(k=>delete pres[k]);keys=now;if(joined.length&&!o.lite){lastP=0;sendP()}rebuild(joined,left)});
    await new Promise((ok,no)=>{const to=setTimeout(()=>no(new Error('timeout')),10000);
      // o callback roda de novo a cada reconexão do canal: refaz o track e avisa quem quiser saber (reconexão)
      ch.subscribe(s=>{if(s==='SUBSCRIBED'){clearTimeout(to);ch.track({t:Date.now(),...(o.lite?mine:{})});if(subs++){down=false;st_('up')}ok()}else if(s==='CHANNEL_ERROR'||s==='TIMED_OUT'||s==='CLOSED'){if(!subs){clearTimeout(to);no(new Error(s))}else if(alive&&!down){down=true;st_('down')}}})});
    const beat=o.lite?0:setInterval(()=>{lastP=0;sendP()},3000);
    return{name,
      emit:async(t,d)=>{await ch.send({type:'broadcast',event:'m',payload:{t,d,f:me}})},
      on:(t,h)=>{(hs[t]=hs[t]||[]).push(h);return()=>{hs[t]=(hs[t]||[]).filter(x=>x!==h)}},
      presence:async p=>{mine={...mine};for(const k in p){if(p[k]===null)delete mine[k];else mine[k]=p[k]}sendP();rebuild()},
      peers:()=>arr,
      onPeers:h=>{ph.push(h);setTimeout(()=>h({peers:arr,joined:arr,left:[],updated:[]}),0);return()=>{const i=ph.indexOf(h);if(i>=0)ph.splice(i,1)}},
      connected:()=>alive&&!down,
      onStatus:h=>{sh.push(h)},
      leave:async()=>{alive=false;clearInterval(beat);clearTimeout(tm);try{await sb.removeChannel(ch)}catch(e){}}};
  }};
}
