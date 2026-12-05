/* Sinuqueira Raiz para PC (Electron).
   Abre o mesmo jogo do site, para jogar online com quem está no navegador sempre na mesma versão
   (versões diferentes na mesma mesa dessincronizam). Sem internet, abre a cópia que vem no instalador
   (app/), que serve para jogar contra o bot, treinar e no mesmo PC. */
const {app,BrowserWindow,protocol,net,session,shell,Menu}=require('electron');
const path=require('path'),url=require('url');

const SITE='https://sinuca-3d-gilt.vercel.app/';
const LOCAL='app://jogo/index.html';
const ESPERA=8000;/* ms esperando o site antes de abrir a cópia local */

protocol.registerSchemesAsPrivileged([{scheme:'app',privileges:{standard:true,secure:true,supportFetchAPI:true,corsEnabled:true,stream:true}}]);

if(!app.requestSingleInstanceLock())app.quit();
let win=null;

function servirLocal(){const raiz=path.join(__dirname,'app');
  protocol.handle('app',req=>{const p=decodeURIComponent(new URL(req.url).pathname);const f=path.normalize(path.join(raiz,p));
    if(!f.startsWith(raiz))return new Response('não',{status:403});
    return net.fetch(url.pathToFileURL(f).toString())})}

function confiavel(u){return u.startsWith(SITE)||u.startsWith('app://jogo/')}

function criar(){
  win=new BrowserWindow({width:1280,height:800,minWidth:960,minHeight:600,backgroundColor:'#140d0a',title:'Sinuqueira Raiz',show:false,autoHideMenuBar:true,
    webPreferences:{contextIsolation:true,nodeIntegration:false,sandbox:true,backgroundThrottling:false}});
  Menu.setApplicationMenu(null);
  win.webContents.setUserAgent(win.webContents.getUserAgent()+' SinuqueiraPC/'+app.getVersion());
  /* Steam Deck (1280x800) e telas pequenas abrem em tela cheia */
  win.once('ready-to-show',()=>{const {width,height}=require('electron').screen.getPrimaryDisplay().size;if(width<=1280&&height<=800)win.setFullScreen(true);win.show()});
  win.webContents.on('before-input-event',(e,inp)=>{if(inp.type!=='keyDown')return;
    if(inp.key==='F11'){win.setFullScreen(!win.isFullScreen());e.preventDefault()}
    else if(inp.key==='F5'){win.webContents.reloadIgnoringCache();e.preventDefault()}});
  /* links de fora (licenças, GitHub etc.) abrem no navegador do sistema */
  win.webContents.setWindowOpenHandler(({url:u})=>{if(/^https?:/.test(u))shell.openExternal(u);return{action:'deny'}});
  win.webContents.on('will-navigate',(e,u)=>{if(!confiavel(u)){e.preventDefault();if(/^https?:/.test(u))shell.openExternal(u)}});
  let local=false;const usaLocal=()=>{if(local)return;local=true;win.loadURL(LOCAL)};
  const t=setTimeout(usaLocal,ESPERA);
  win.webContents.on('did-fail-load',(e,cod,desc,u,principal)=>{if(principal&&!local){clearTimeout(t);usaLocal()}});
  win.webContents.on('dom-ready',()=>{if(win.webContents.getURL().startsWith(SITE))clearTimeout(t)});
  win.loadURL(SITE).catch(()=>{});
}

app.whenReady().then(()=>{servirLocal();
  /* microfone só para o chat de voz do próprio jogo; o resto é negado */
  session.defaultSession.setPermissionRequestHandler((wc,perm,ok)=>ok(confiavel(wc.getURL())&&['media','fullscreen','pointerLock'].includes(perm)));
  session.defaultSession.setPermissionCheckHandler((wc,perm)=>!!wc&&confiavel(wc.getURL())&&['media','fullscreen','pointerLock'].includes(perm));
  criar()});
app.on('second-instance',()=>{if(win){if(win.isMinimized())win.restore();win.focus()}});
app.on('window-all-closed',()=>app.quit());
