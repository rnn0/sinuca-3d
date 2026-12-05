/* ---------- idiomas (português, inglês, espanhol) ----------
   O jogo é escrito em português. Em vez de trocar cada texto no código, um observador traduz a página
   inteira: cada texto que aparece (fixo no HTML ou escrito pelo jogo) passa por tr(). Frases fixas ficam
   em TR; frases com nomes e números ficam em TRP (expressões regulares; os pedaços capturados também
   passam por tr). Texto sem tradução continua em português. Os quadros pintados em canvas chamam tr() direto. */
const IDIOMAS={pt:'Português',en:'English',es:'Español'};
let LANG=(()=>{try{const v=localStorage.getItem('sinuca-idioma');if(IDIOMAS[v])return v}catch(e){}
  const n=String(navigator.language||'pt').slice(0,2).toLowerCase();return n==='pt'?'pt':n==='es'?'es':'en'})();
document.documentElement.lang=LANG==='pt'?'pt-BR':LANG;
const TR=new Map(),TRP=[];
/* d: {'texto em português':['inglês','espanhol']}; p: [[/regex/,'inglês com $1','espanhol com $1']] */
function trAdd(d,p){for(const k in d)TR.set(k,d[k]);if(p)for(const q of p)TRP.push(q);if(typeof trCache!=='undefined')trCache.clear()}
const trCache=new Map(),trFalta=new Set();
function tr(s){if(LANG==='pt'||s==null)return s;s=String(s);const m=s.match(/^(\s*)([\s\S]*?)(\s*)$/),core=m[2];if(!core||!/[A-Za-zÀ-ú]/.test(core))return s;
  let r=trCache.get(LANG+core);
  if(r===undefined){r=trCore(core);if(trCache.size>4000)trCache.clear();trCache.set(LANG+core,r)}
  return m[1]+r+m[3]}
function trCore(s){const L=LANG==='en'?0:1,d=TR.get(s);if(d)return d[L];
  for(const[re,en,es]of TRP){const m=s.match(re);if(m)return(L?es:en).replace(/\$(\d)/g,(_,i)=>tr(m[+i]||''))}
  if(location.search.includes('debug'))trFalta.add(s);return s}
window.__trFalta=trFalta;
/* página: guarda o original de cada texto e mostra a tradução */
const trOrig=new WeakMap(),trFeito=new WeakMap(),TRATTR=['placeholder','title','aria-label'];
function trTexto(n){const p=n.parentNode;if(!p||p.nodeName==='SCRIPT'||p.nodeName==='STYLE'||p.closest&&p.closest('[data-notr]'))return;
  if(trFeito.get(n)!==n.data)trOrig.set(n,n.data);const o=trOrig.get(n),t=tr(o);trFeito.set(n,t);if(n.data!==t)n.data=t}
function trAttr(e){for(const a of TRATTR){if(!e.hasAttribute||!e.hasAttribute(a))continue;const k='trO-'+a,v=e.getAttribute(a);
  if(e[k+'F']!==v)e[k]=v;const t=tr(e[k]);e[k+'F']=t;if(v!==t)e.setAttribute(a,t)}}
function trArvore(r){if(r.nodeType===3)return trTexto(r);if(r.nodeType!==1)return;trAttr(r);
  const w=document.createTreeWalker(r,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT);let n;while(n=w.nextNode())n.nodeType===3?trTexto(n):trAttr(n)}
new MutationObserver(L=>{for(const m of L){if(m.type==='characterData')trTexto(m.target);else if(m.type==='attributes')trAttr(m.target);else for(const n of m.addedNodes)trArvore(n)}})
  .observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:TRATTR});
function setLang(l){if(!IDIOMAS[l])return;LANG=l;try{localStorage.setItem('sinuca-idioma',l)}catch(e){}document.documentElement.lang=l==='pt'?'pt-BR':l;trArvore(document.body);if(typeof trTroca==='function')trTroca()}
/* a primeira passada espera os dicionários (00c-textos) carregarem */
queueMicrotask(()=>{if(document.body)trArvore(document.body);else addEventListener('DOMContentLoaded',()=>trArvore(document.body))});
/* ao trocar de idioma, o que é pintado em canvas é redesenhado */
function trTroca(){try{drawBoards()}catch(e){}}
