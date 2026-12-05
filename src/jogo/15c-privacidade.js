/* ---------- LGPD: aviso antes do online, política, baixar e apagar os dados ---------- */
const LGV='2026-12-05';/* versão da política: mudar aqui faz o aviso aparecer de novo para todo mundo */
let lgPend=null;
const lgpdOk=()=>{try{return localStorage.getItem('sinuca-lgpd')===LGV}catch(e){return false}};
function lgpdPede(f){lgPend=f;goTo('online');$('lgpd').hidden=false;$('nst').textContent='Antes de jogar online, leia o aviso acima.';setTimeout(()=>$('lgpd').scrollIntoView({block:'center'}),50)}
$('lg-ok').onclick=()=>{try{localStorage.setItem('sinuca-lgpd',LGV)}catch(e){}$('lgpd').hidden=true;$('nst').textContent='Pronto! Escolha como quer jogar online.';sagKey='';sagPub();const f=lgPend;lgPend=null;if(f)f()};
$('lg-no').onclick=()=>{lgPend=null;$('lgpd').hidden=true;$('nst').textContent='Tudo bem. O jogo no mesmo PC e contra o bot funciona sem o online.'};
$('lg-lk').onclick=e=>{e.preventDefault();const d=$('priv');d.open=true;d.scrollIntoView({block:'start'})};
$('m-pv').onclick=()=>goTo('priv');
{const mon=$('m-on').onclick;$('m-on').onclick=()=>{mon();if(!lgpdOk())$('lgpd').hidden=false}}
{const c=(window.SINUCA_CONFIG||{}).contato;if(typeof c==='string'&&/^\S+@\S+\.\S+$/.test(c))document.querySelectorAll('.contato').forEach(e=>{e.textContent='';const a=document.createElement('a');a.href='mailto:'+c;a.textContent=c;e.appendChild(a)})}
/* acesso e portabilidade: um arquivo JSON com o que está no navegador e no banco */
async function baixarDados(){const ms=$('lg-ms');ms.textContent='Juntando seus dados…';
  const out={jogo:'Sinuqueira Raiz',gerado_em:new Date().toISOString(),navegador:{},banco:null};
  try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith('sinuca-'))out.navegador[k]=localStorage.getItem(k)}}catch(e){}
  const d=db();if(d&&d.auth&&await contaUser()){try{const{data,error}=await d.rpc('meus_dados');out.banco=error?{erro:error.code==='PGRST202'?'o banco ainda não tem a função meus_dados':String(error.message)}:data}catch(e){out.banco={erro:String(e&&e.message||e)}}}
  else out.banco='Nenhuma conta neste navegador: nada guardado no banco.';
  const b=new Blob([JSON.stringify(out,null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='sinuqueira-raiz-meus-dados.json';
  document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);ms.textContent='Arquivo baixado: sinuqueira-raiz-meus-dados.json.'}
/* exclusão: dois cliques (sem janela de confirmação do navegador), apaga no banco e limpa o navegador */
let apT=0;
async function apagarDados(){const ms=$('lg-ms'),b=$('lg-ap');
  if(Date.now()-apT>6000){apT=Date.now();b.textContent='Tem certeza? Clique de novo para apagar';ms.textContent='Apaga apelidos, Elo, amigos, configurações e a conta. Não dá para desfazer.';
    setTimeout(()=>{if(apT&&Date.now()-apT>=6000){b.textContent='Apagar meus dados e minha conta';ms.textContent=''}},6100);return}
  apT=0;b.disabled=true;ms.textContent='Apagando…';const d=db();
  try{if(d&&d.auth&&await contaUser()){const{data,error}=await d.rpc('apagar_minha_conta');if(error)throw error;if(data!=='ok'&&data!=='sem_login')throw new Error(String(data));try{await d.auth.signOut()}catch(e){}}
    if(fila)filaStop();if(net)await leaveTable(false);
    const ks=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&(k.startsWith('sinuca-')||/^sb-.*-auth-token/.test(k)))ks.push(k)}ks.forEach(k=>localStorage.removeItem(k));
    try{sessionStorage.clear()}catch(e){}
    ms.textContent='Pronto: seus dados foram apagados. O jogo vai recarregar.';setTimeout(()=>location.reload(),2500)}
  catch(e){ms.textContent=e&&e.code==='PGRST202'?'O banco ainda não tem a função de apagar. Use o contato acima que a gente apaga para você.':'Não consegui apagar agora: '+String(e&&e.message||e).slice(0,80);b.disabled=false;b.textContent='Apagar meus dados e minha conta'}}
$('lg-bx').onclick=baixarDados;$('lg-ap').onclick=apagarDados;
