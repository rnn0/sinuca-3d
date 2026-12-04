/* ---------- regras ---------- */
function nick(s){return st.dup&&(s===0||s===1)?nomeAssento(s+2*((st.ord&&st.ord[s])|0)):seatName(s)}// nas duplas, quem taca (st ainda é o estado de antes da jogada)
function spot(B,b,x,y){b.in=false;b.vx=b.vy=0;while(!free(B,x,y,b))x+=2*R+1;b.x=x;b.y=y}
function sbSpot(B,b){const[x,y]=SBP[b.n];b.in=false;b.vx=b.vy=0;if(free(B,x,y,b)){b.x=x;b.y=y;return}
  for(const k of[7,6,5,4,3,2,1]){const q=SBP[k];if(free(B,q[0],q[1],b)){b.x=q[0];b.y=q[1];return}}spot(B,b,x,y)}
function judge9(prev,B,log){
  const s={...prev,B:clone(B),fl:[...(prev.fl||[0,0])],foul:false,kit:false,bih:false,brk:false};
  const me=prev.turn,op=1-me,pk=log.pocketed.filter(n=>n>0),low=lowest(prev.B);
  let foul='';
  if(log.scratch)foul='a branca caiu';
  else if(log.first==null)foul='nenhuma bola foi tocada';
  else if(log.first!==low)foul=`a primeira bola tocada tinha que ser a ${low}`;
  else if(!prev.brk&&!pk.length&&!log.rail)foul='nenhuma bola tocou a tabela depois do contato';
  if(foul){s.fl[me]++;
    if(s.fl[me]>=3&&!(mode==='local'&&treino)){s.winner=op;s.msg=`${nick(me)} fez três faltas seguidas. ${nick(op)} vence.`;return s}
    if(pk.includes(9))spot(s.B,s.B.find(b=>b.n===9),W*.75,H/2);
    if(log.scratch)spot(s.B,s.B[0],W/4,H/2);
    s.turn=op;s.foul=true;s.bih=true;s.msg=`Falta: ${foul}. ${nick(op)} pode posicionar a branca onde quiser.`+(s.fl[me]===2?` ${nick(me)} está com 2 faltas seguidas: a terceira perde.`:'');return s}
  s.fl[me]=0;
  if(pk.includes(9)){s.winner=me;s.msg=`${nick(me)} encaçapou a 9 e venceu!`;return s}
  if(pk.length)s.msg=`${nick(me)} encaçapou ${pk.join(', ')} e continua.`;else{s.turn=op;s.msg=`Vez de ${nick(op)}.`}
  return s}
function judgeSB(prev,B,log){
  const s={...prev,B:clone(B),pts:[...(prev.pts||[0,0])],foul:false,kit:false,bih:false,brk:false,sbf:false};
  const me=prev.turn,op=1-me,pk=log.pocketed.filter(n=>n>0),on=lowest(prev.B),livre=!!prev.sbf,f=log.first;
  const back=ns=>{for(const n of ns)sbSpot(s.B,s.B.find(b=>b.n===n))};
  let foul='';
  if(log.scratch)foul='a branca caiu';
  else if(log.first==null)foul='nenhuma bola foi tocada';
  else if(!livre&&f!==on&&!pk.includes(f))foul=`errou a tacada de penalidade na ${f}`;
  if(foul){s.pts[op]+=7;back(pk);if(log.scratch){const[x,y]=homeXY('sb');spot(s.B,s.B[0],x,y);s.bih=true;s.kit=true}
    s.turn=op;s.foul=true;s.msg=`Falta: ${foul}. ${nick(op)} ganha 7 pontos`+(s.bih?' e posiciona a branca no D.':'.');return s}
  if(!pk.includes(f)){back(pk);s.turn=op;s.msg=`Vez de ${nick(op)}.`+(pk.length?' (bola que caiu sem ser a da jogada volta para a marca)':'');return s}
  s.pts[me]+=f;back(pk.filter(n=>n!==f||f!==on));
  if(f===on){if(lowest(s.B)===99){const[a,b]=s.pts;if(a===b){sbSpot(s.B,s.B.find(q=>q.n===7));s.turn=op;s.msg=`Empate em ${a}! A 7 volta para a marca e ${nick(op)} joga.`;return s}
      s.winner=a>b?0:1;s.msg=`Mesa limpa: ${nick(s.winner)} vence por ${Math.max(a,b)} a ${Math.min(a,b)}!`;return s}
    s.sbf=true;s.msg=`${nick(me)} matou a ${f} da vez (+${f}) e ganha uma tacada livre.`;return s}
  s.msg=`${nick(me)} matou a ${f} (+${f}); ela volta para a marca.`+(livre?'':' Tacada de penalidade certa!');return s}
function judge(prev,B,log){
  if(prev.mode==='9')return judge9(prev,B,log);if(prev.mode==='sb')return judgeSB(prev,B,log);
  const s={...prev,B:clone(B),groups:[...prev.groups],foul:false,kit:false};
  const me=prev.turn,op=1-me,pk=log.pocketed.filter(n=>n>0),myG=prev.groups[me];
  const leftPrev=myG?prev.B.filter(b=>b.n>0&&b.n!==8&&!b.in&&grp(b.n)===myG).length:-1;
  let foul='',hand=false;
  if(log.scratch){foul='a branca caiu';hand=true}
  else if(log.first==null){foul='nenhuma bola foi tocada';hand=true}
  else if(myG){if(leftPrev===0?log.first!==8:(log.first===8||grp(log.first)!==myG))foul=leftPrev===0?'era preciso acertar a 8 primeiro':'a primeira bola tocada não era sua'}
  else if(log.first===8&&!prev.brk)foul='a 8 não pode ser a primeira com a mesa aberta';
  if(!foul&&!prev.brk&&pk.length===0&&!log.rail)foul='nenhuma bola tocou a tabela depois do contato';
  if(pk.includes(8)){
    if(prev.brk){spot(s.B,s.B.find(b=>b.n===8),W*.75,H/2)}
    else{const ready=myG&&leftPrev===0,right=log.where[8]===log.call,won=!foul&&ready&&right;s.winner=won?me:op;s.bih=false;
      s.msg=won?`${nick(me)} encaçapou a 8 na caçapa cantada e venceu!`:`${nick(me)} derrubou a 8 ${foul?'com falta':!ready?'antes da hora':'na caçapa errada'}. ${nick(op)} vence.`;return s}}
  if(!myG&&!foul&&!prev.brk){const f=pk.find(n=>n!==8);if(f){s.groups[me]=grp(f);s.groups[op]=grp(f)==='lisas'?'listradas':'lisas'}}
  const g=s.groups[me],scored=g?pk.some(n=>n!==8&&grp(n)===g):pk.some(n=>n!==8);
  s.brk=false;
  if(foul){s.turn=op;s.foul=true;s.bih=hand;if(log.scratch){spot(s.B,s.B[0],W/4,H/2);s.kit=prev.brk}
    s.msg=`Falta: ${foul}. `+(hand?`${nick(op)} pode posicionar a branca${s.kit?' atrás da linha':' onde quiser'}.`:`Vez de ${nick(op)}; a branca fica onde parou.`)}
  else if(scored){s.bih=false;s.msg=`${nick(me)} encaçapou ${pk.join(', ')} e continua.`+(g&&!myG?` Fica com as ${g}.`:'')}
  else{s.turn=op;s.bih=false;s.msg=`Vez de ${nick(op)}.`}
  return s;
}

