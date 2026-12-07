/* ranqueado: só joga quem veio pela fila, e o adversário confere cada tacada (supabase/ranqueado.sql)
   rkAssiste: null = perguntando ao banco, true = só assiste, false = pode sentar.
   Conferência: quem não está tacando refaz a jogada no próprio jogo (onShot → startShot) a partir do mesmo começo.
   No fim (finish → confereFim) julga o resultado e compara com o estado que o adversário mandou (confereEstado).
   Divergência a favor de quem tacou = contestação: a partida não vale para o ranking (o banco recusa). */
let rkAssiste=false,verif=null,contestou=false;
async function rkEntra(code,viaFila){const d=db();let r='ok';
  if(d&&d.rpc){try{const{data,error}=await d.rpc('entrar_mesa_rank',{p_mesa:code,p_fila:viaFila});if(error)throw error;r=data}
    catch(e){r='ok'}}/* banco sem ranqueado.sql ou fora do ar: deixa sentar; o banco é quem decide se vale ranking */
  if(mesaCode!==code)return;rkAssiste=r!=='ok';
  if(rkAssiste){standing=true;setToast('Mesa ranqueada: só joga quem veio pela fila. Você está assistindo.')}
  settleSeat();ui()}
function contestar(motivo){if(contestou)return;contestou=true;verif=null;
  setToast('A jogada do adversário não confere com a física: esta partida não vale para o ranking.');
  const d=db();if(d&&d.rpc)d.rpc('contestar_partida',{p_mesa:mesaCode,p_motivo:motivo}).then(()=>{},()=>{})}
function souConferente(){return RANK()&&!rkAssiste&&!contestou&&jog(mySeat)&&atirador()!==mySeat}
function confereInicio(d,B){verif=null;if(!souConferente())return;const sq=+d.seq|0;if(sq!==st.seq)return;
  if(+d.crit===3)return contestar('crítico aleatório no ranqueado');
  for(const b of st.B){const o=B.find(x=>x.n===b.n);if(!o||o.in!==b.in)return contestar('bolas fora do lugar');
    if(b.in||(b.n===0&&st.bih))continue;if(Math.abs(o.x-b.x)>.6||Math.abs(o.y-b.y)>.6)return contestar('bolas fora do lugar')}
  if(st.bih&&!free(B,B[0].x,B[0].y,B[0]))return contestar('branca em cima de outra bola');
  verif={seq:sq,prev:st,j:null}}
function confereFim(a){if(!verif||verif.j||!a||!a.log)return;try{verif.j=judge(verif.prev,a.B,a.log)}catch(e){verif=null}}
function confereEstado(s){const v=verif;if(!v||!v.j||s.seq!==v.seq+1||!RANK()||contestou)return;verif=null;
  const j=v.j,ele=v.prev.turn,caiu=B=>new Set(B.filter(b=>b.in).map(b=>b.n)),pc=caiu(s.B),pm=caiu(j.B);
  let m='';
  for(const n of pc)if(n>0&&!pm.has(n)){m='bola '+n+' não caiu';break}
  if(!m&&pm.has(0)&&!pc.has(0))m='branca caiu e sumiu do resultado';
  if(!m&&j.foul&&!s.foul)m='falta escondida';
  if(!m&&s.winner===ele&&j.winner!==ele)m='vitória que não aconteceu';
  if(!m&&s.turn===ele&&j.turn!==ele)m='vez que não era dele';
  if(m)contestar(m)}
