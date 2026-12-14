/* Lumen: nuvem própria. Login com Google e dados no Firebase (Firestore), no lugar da nuvem do Claude.
   O app (js/app.js) continua igual: ele pede window.claude.use('db'|'user'|'assets'), e esta camada responde.
   Só entra quem o dono autorizar (coleção "acesso"). Os livros preparados ficam na coleção "livros", atrás do login. */
const FBV='10.12.2',CDN='https://www.gstatic.com/firebasejs/'+FBV+'/';
const CFG=(window.LUMEN_CONFIG||{}).firebase||{};
const T=s=>(window.AB&&window.AB.T?window.AB.T(s):s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const gate=document.getElementById('lgate');
const PART=250000; // caracteres por parte (cada documento do Firestore tem no máximo 1 MB)
const KEYS=['perfil','rot','ter','ora','dia','nov','con','med','esc','liv','can','cam'];
let A,F,auth,fs,me=null,isMod=false,booted=false,installEvt=null;

/* ---------- aparência da tela de entrada ---------- */
(function(){try{const lk=JSON.parse(localStorage.getItem('abba-look')||'{}');const m=lk.mode==='auto'||!lk.mode?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):lk.mode;document.documentElement.setAttribute('data-theme',m)}catch(e){}})();
const st=document.createElement('style');st.textContent=`
#lgate{position:fixed;inset:0;z-index:9999;background:var(--bg);color:var(--ink);display:flex;align-items:center;justify-content:center;padding:28px 22px calc(28px + var(--safe));text-align:center;font-family:var(--fb)}
#lgate.off{display:none}
#lgate .lg{max-width:380px;width:100%}
#lgate h1{font-family:var(--fh);font-weight:500;font-size:52px;color:var(--red);margin:0 0 4px;letter-spacing:.5px}
#lgate .sun{width:120px;height:120px;margin:0 auto -14px;border-radius:50%;background:radial-gradient(circle,rgba(227,179,60,.45),rgba(227,179,60,0) 68%)}
#lgate p{color:var(--mute);line-height:1.45;margin:10px 0}
#lgate .gbtn{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:50px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink);font-size:16px;font-weight:600;margin-top:18px;cursor:pointer}
#lgate .gbtn svg{width:20px;height:20px}
#lgate .alt{background:none;border:0;color:var(--mute);text-decoration:underline;margin-top:14px;font-size:14px;cursor:pointer;min-height:44px}
#lgate .err{color:var(--red)}
#lpanel{position:fixed;inset:0;z-index:9998;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center}
#lpanel .in{background:var(--bg);color:var(--ink);width:100%;max-width:560px;max-height:88vh;overflow:auto;border-radius:20px 20px 0 0;padding:20px 18px calc(22px + var(--safe))}
#lpanel h2{font-family:var(--fh);font-weight:500;margin:0 0 10px}
#lpanel .row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
#lpanel .em{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px 0;border-bottom:1px solid var(--line);word-break:break-all}
#lpanel input[type=email]{flex:1 1 200px;min-height:44px}
#lpanel .x{float:right}
#lpanel ol{padding-left:20px;line-height:1.5}
.lacct .row{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}`;
document.head.appendChild(st);
const GLOGO='<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
function show(html){gate.className='';gate.innerHTML=`<div class="lg"><div class="sun"></div><h1>Lumen</h1>${html}</div>`}
function hideGate(){gate.className='off';gate.innerHTML=''}
const loginHtml=(msg)=>`<p>${esc(T('Luz para rezar, confessar e estudar.'))}</p>${msg?`<p class="err">${esc(T(msg))}</p>`:''}<button class="gbtn" id="lgin">${GLOGO}<span>${esc(T('Entrar com Google'))}</span></button><p class="small" style="font-size:13px">${esc(T('Só entra quem foi convidado. Seus dados ficam guardados na sua conta.'))}</p>`;

/* ---------- arquivos guardados só neste aparelho (IndexedDB) ---------- */
const idb=(()=>{let p=null;const open=()=>p||(p=new Promise((res,rej)=>{const r=indexedDB.open('lumen',1);r.onupgradeneeded=()=>r.result.createObjectStore('blobs');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}));
 const tx=async(m,f)=>{const d=await open();return new Promise((res,rej)=>{const t=d.transaction('blobs',m),s=t.objectStore('blobs'),q=f(s);t.oncomplete=()=>res(q&&q.result);t.onerror=()=>rej(t.error)})};
 return {get:k=>tx('readonly',s=>s.get(k)),put:(k,v)=>tx('readwrite',s=>s.put(v,k)),del:k=>tx('readwrite',s=>s.delete(k)),clear:()=>tx('readwrite',s=>s.clear())}})();

/* ---------- textos grandes em partes no Firestore ---------- */
async function putText(path,text,meta){const n=Math.max(1,Math.ceil(text.length/PART)),ref=F.doc(fs,path);let old=0;try{const s=await F.getDoc(ref);if(s.exists())old=s.data().n||0}catch(e){}
 for(let i=0;i<n;i++)await F.setDoc(F.doc(fs,path+'/p/'+i),{t:text.slice(i*PART,(i+1)*PART)});
 for(let i=n;i<old;i++)await F.deleteDoc(F.doc(fs,path+'/p/'+i));
 await F.setDoc(ref,Object.assign({n,size:text.length,t:Date.now()},meta||{}))}
async function getText(path){const s=await F.getDoc(F.doc(fs,path));if(!s.exists())return null;const m=s.data();if(m.local)return {meta:m,text:null};const parts=await Promise.all([...Array(m.n||0)].map((_,i)=>F.getDoc(F.doc(fs,path+'/p/'+i))));return {meta:m,text:parts.map(p=>p.exists()?p.data().t:'').join('')}}
async function delText(path){try{const s=await F.getDoc(F.doc(fs,path));if(s.exists()){const n=s.data().n||0;for(let i=0;i<n;i++)await F.deleteDoc(F.doc(fs,path+'/p/'+i))}await F.deleteDoc(F.doc(fs,path))}catch(e){}}
/* livros trancados: o arquivo .enc fica no site; a chave fica no Firestore, só para quem tem acesso */
let bookKey=null;
async function libKey(){if(bookKey)return bookKey;const d=await F.getDoc(F.doc(fs,'livros/_chave'));if(!d.exists())return null;const raw=Uint8Array.from(atob(d.data().k),c=>c.charCodeAt(0));
 bookKey=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']);return bookKey}
async function openBook(name){const r=await ofetch('livros/'+name+'.enc');if(!r.ok)return null;const key=await libKey();if(!key)return null;
 const buf=new Uint8Array(await r.arrayBuffer());const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:buf.slice(0,12)},key,buf.slice(12));return new TextDecoder().decode(pt)}
const quick=p=>Promise.race([p,new Promise(r=>setTimeout(r,1500))]); // gravação offline: fica na fila e sobe quando voltar a internet

/* ---------- o que o app pede (mesma interface da nuvem do Claude) ---------- */
function caps(){
 const docRef=(c,k)=>{const m=String(c).match(/^data\/users\/[^/]+$/);return F.doc(fs,m?`users/${me.uid}/data/${k}`:`${c}/${k}`)};
 const db={collection:c=>({doc:k=>({
  get:async()=>{const s=await F.getDoc(docRef(c,k));const ex=s.exists();let v;if(ex){const d=s.data();try{v=typeof d.j==='string'?JSON.parse(d.j):d}catch(e){v=undefined}}return {exists:ex&&v!==undefined,data:()=>v}},
  set:async d=>{const p=F.setDoc(docRef(c,k),{j:JSON.stringify(d),t:Date.now()});p.catch(e=>console.warn('lumen set',e&&e.code));await quick(p)}})})};
 const user={id:async()=>me.uid,isOwner:async()=>isMod,canEdit:async()=>true,email:()=>me.email};
 const assets={
  upload:async b=>{const id='f'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),type=b.type||'',name=b.name||'';
   const isText=/^text\/|markdown|json/.test(type)||/\.(md|txt)$/i.test(name);
   await idb.put(id,b);
   const path=`users/${me.uid}/arquivos/${id}`;
   if(isText){const t=await b.text();await quick(putText(path,t,{type:type||'text/markdown',name}))}
   else await quick(F.setDoc(F.doc(fs,path),{local:true,type,name,size:b.size,t:Date.now()}));
   return {id,url:'_blob/'+id,sizeBytes:b.size,contentType:type}},
  delete:async id=>{await idb.del(id).catch(()=>{});await delText(`users/${me.uid}/arquivos/${id}`)},
  list:async()=>({assets:[],usage:{}})};
 return {db,user,assets};
}
const ofetch=window.fetch.bind(window);
function hookFetch(){
 window.fetch=async(u,o)=>{const s=typeof u==='string'?u:(u&&u.url)||'';
  let m=s.match(/(?:^|\/)_blob\/([^?#]+)/);
  if(m){const id=decodeURIComponent(m[1]);const b=await idb.get(id).catch(()=>null);if(b)return new Response(b,{headers:{'Content-Type':b.type||'application/octet-stream'}});
   try{const r=await getText(`users/${me.uid}/arquivos/${id}`);if(r&&r.text!=null){const bl=new Blob([r.text],{type:r.meta.type||'text/markdown'});idb.put(id,bl).catch(()=>{});return new Response(bl)}
    return new Response(T('Este arquivo foi enviado em outro aparelho e só existe lá.'),{status:404})}catch(e){return new Response('erro',{status:503})}}
  m=s.match(/(?:^|\/)livros\/([^/?#]+\.(?:md|json))(?:[?#]|$)/);
  if(m&&m[1]!=='index.json'){const ct={headers:{'Content-Type':m[1].endsWith('.json')?'application/json':'text/markdown'}};
   try{const t=await openBook(m[1]);if(t!=null)return new Response(t,ct)}catch(e){}
   try{const r=await getText('livros/'+m[1]);if(r&&r.text!=null)return new Response(r.text,ct);return new Response('não encontrado',{status:404})}catch(e){return new Response('sem acesso',{status:403})}}
  return ofetch(u,o)};
}

/* ---------- entrar ---------- */
async function login(){const b=document.getElementById('lgin');if(b)b.disabled=true;const prov=new A.GoogleAuthProvider();prov.setCustomParameters({prompt:'select_account'});
 try{await A.signInWithPopup(auth,prov)}
 catch(e){const c=e&&e.code||'';
  if(/popup-blocked|operation-not-supported|web-storage/.test(c)){try{await A.signInWithRedirect(auth,prov);return}catch(e2){}}
  if(/popup-closed|cancelled-popup/.test(c)){show(loginHtml(''));bindLogin();return}
  show(loginHtml(/network/.test(c)?'Sem conexão. Tente de novo com internet.':/unauthorized-domain/.test(c)?'Este endereço ainda não está autorizado no Firebase.':'Não foi possível entrar. Tente de novo.'));bindLogin()}}
function bindLogin(){const b=document.getElementById('lgin');if(b)b.onclick=login}
async function checkAccess(u){const em=(u.email||'').toLowerCase(),ref=F.doc(fs,'acesso/'+em),okKey='lumen-ok-'+u.uid;
 try{const s=await F.getDoc(ref);if(s.exists()){isMod=!!s.data().mod;localStorage.setItem(okKey,isMod?'mod':'ok');return true}
  try{await F.setDoc(ref,{mod:true,email:em,add:new Date().toISOString().slice(0,10)});isMod=true;localStorage.setItem(okKey,'mod');return true}catch(e){}
  localStorage.removeItem(okKey);return false}
 catch(e){const k=localStorage.getItem(okKey);if(k){isMod=k==='mod';return true}throw e}}
function noAccess(u){show(`<p>${esc(T('Este e-mail ainda não tem acesso ao Lumen:'))}</p><p><b>${esc(u.email)}</b></p><p>${esc(T('Peça a quem te convidou para adicionar este e-mail. Depois, toque em Tentar de novo.'))}</p><button class="gbtn" id="lretry">${esc(T('Tentar de novo'))}</button><button class="alt" id="lout">${esc(T('Entrar com outra conta'))}</button>`);
 document.getElementById('lretry').onclick=()=>location.reload();document.getElementById('lout').onclick=()=>A.signOut(auth).then(()=>location.reload())}
function sameDevice(u){const last=localStorage.getItem('lumen-uid');if(last&&last!==u.uid){const keep=['abba-lang','abba-look','abba-reader'];Object.keys(localStorage).filter(k=>k.startsWith('abba-')&&!keep.includes(k)).forEach(k=>localStorage.removeItem(k));idb.clear().catch(()=>{})}localStorage.setItem('lumen-uid',u.uid)}
function bootApp(){if(booted)return;booted=true;const c=caps();window.claude={use:async k=>c[k]||null};hookFetch();
 const s=document.createElement('script');s.src='js/app.js';s.onload=()=>hideGate();s.onerror=()=>show(`<p class="err">${esc(T('Não foi possível abrir o app. Verifique a conexão e tente de novo.'))}</p>`);document.body.appendChild(s)}

async function start(){
 if(!CFG.apiKey){show(`<p>${esc(T('O app ainda não foi ligado ao Firebase.'))}</p>`);return}
 show(`<p>${esc(T('Abrindo…'))}</p>`);
 try{const [ap,au,fi]=await Promise.all([import(CDN+'firebase-app.js'),import(CDN+'firebase-auth.js'),import(CDN+'firebase-firestore.js')]);A=au;F=fi;
  const app=ap.initializeApp(CFG);auth=A.getAuth(app);
  try{fs=F.initializeFirestore(app,{localCache:F.persistentLocalCache({tabManager:F.persistentMultipleTabManager()})})}catch(e){fs=F.getFirestore(app)}}
 catch(e){show(`<p class="err">${esc(T('Sem conexão. Na primeira vez, o Lumen precisa de internet para abrir.'))}</p><button class="gbtn" onclick="location.reload()">${esc(T('Tentar de novo'))}</button>`);return}
 A.getRedirectResult(auth).catch(e=>{if(e&&e.code)show(loginHtml('Não foi possível entrar. Tente de novo.')),bindLogin()});
 let first=true;
 A.onAuthStateChanged(auth,async u=>{
  if(!first){if(!u||(me&&u.uid!==me.uid))location.reload();return}
  if(!u){show(loginHtml(''));bindLogin();return}
  first=false;me=u;show(`<p>${esc(T('Abrindo…'))}</p>`);
  let ok=false;try{ok=await checkAccess(u)}catch(e){show(`<p class="err">${esc(T('Sem conexão. Tente de novo com internet.'))}</p><button class="gbtn" onclick="location.reload()">${esc(T('Tentar de novo'))}</button>`);return}
  if(!ok){noAccess(u);return}
  sameDevice(u);bootApp()});
}

/* ---------- conta, moderador e importação (aba Você) ---------- */
function panel(html){let p=document.getElementById('lpanel');if(!p){p=document.createElement('div');p.id='lpanel';p.setAttribute('role','dialog');p.setAttribute('aria-modal','true');document.body.appendChild(p);p.addEventListener('click',e=>{if(e.target===p)closePanel()})}
 p.innerHTML=`<div class="in"><button class="x" data-lp="close" aria-label="${esc(T('Fechar'))}">${esc(T('Fechar'))}</button>${html}</div>`;p.querySelectorAll('[data-lp]').forEach(b=>b.onclick=()=>pact(b.dataset.lp,b))}
function closePanel(){const p=document.getElementById('lpanel');if(p)p.remove()}
document.addEventListener('keydown',e=>{if(e.key==='Escape')closePanel()});
async function acessoPanel(msg){panel(`<h2>${esc(T('Pessoas com acesso'))}</h2><p class="small">${esc(T('Só entra no Lumen quem estiver nesta lista. Use o e-mail da conta Google da pessoa.'))}</p><div id="lpl"><p class="small">${esc(T('Carregando…'))}</p></div>
 <div class="row" style="margin-top:12px"><input type="email" id="lpe" placeholder="${esc(T('email@gmail.com'))}" aria-label="${esc(T('E-mail da pessoa'))}" autocomplete="off"><button class="pri" data-lp="add">${esc(T('Dar acesso'))}</button></div>${msg?`<p class="small">${esc(T(msg))}</p>`:''}`);
 try{const q=await F.getDocs(F.collection(fs,'acesso'));const l=[];q.forEach(d=>l.push(d.data()));l.sort((a,b)=>(b.mod?1:0)-(a.mod?1:0)||String(a.email).localeCompare(b.email));
  document.getElementById('lpl').innerHTML=l.map(x=>`<div class="em"><span>${esc(x.email)}${x.mod?` <span class="small">(${esc(T('moderador'))})</span>`:''}</span>${x.mod?'':`<button data-lp="rm" data-e="${esc(x.email)}">${esc(T('Remover'))}</button>`}</div>`).join('');
  document.querySelectorAll('#lpl [data-lp]').forEach(b=>b.onclick=()=>pact(b.dataset.lp,b))}
 catch(e){document.getElementById('lpl').innerHTML=`<p class="err">${esc(T('Não foi possível carregar a lista. Verifique a conexão.'))}</p>`}}
function installPanel(){const ios=/iphone|ipad|ipod/i.test(navigator.userAgent),standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
 panel(`<h2>${esc(T('Instalar no celular'))}</h2>${standalone?`<p>${esc(T('O Lumen já está instalado neste aparelho.'))}</p>`:installEvt?`<p>${esc(T('Toque no botão para colocar o Lumen na tela inicial.'))}</p><button class="pri" data-lp="install">${esc(T('Instalar o Lumen'))}</button>`:ios?`<ol><li>${esc(T('Abra este link no Safari.'))}</li><li>${esc(T('Toque em Compartilhar (o quadrado com a seta para cima).'))}</li><li>${esc(T('Escolha Adicionar à Tela de Início e toque em Adicionar.'))}</li></ol>`:`<ol><li>${esc(T('Abra este link no Chrome.'))}</li><li>${esc(T('Toque no menu de três pontos.'))}</li><li>${esc(T('Escolha Instalar app ou Adicionar à tela inicial.'))}</li></ol>`}<p class="small">${esc(T('Instalado, o Lumen abre em tela cheia, com ícone próprio, e funciona sem internet depois da primeira vez.'))}</p>`)}
function importPanel(msg){panel(`<h2>${esc(T('Importar dados'))}</h2><p>${esc(T('Escolha o arquivo .json com os seus dados (por exemplo, o que veio do Lumen antigo). O que estiver no arquivo substitui o que está no app.'))}</p>${isMod?`<p class="small">${esc(T('Como moderador, os livros preparados que vierem no arquivo também entram na biblioteca de todos.'))}</p>`:''}<input type="file" id="lpf" accept=".json,application/json" aria-label="${esc(T('Arquivo de dados'))}"><p id="lpm" class="small">${esc(T(msg||''))}</p>`);
 document.getElementById('lpf').onchange=e=>doImport(e.target.files[0])}
async function doImport(f){const m=document.getElementById('lpm'),say=t=>{if(m)m.textContent=T(t)};if(!f)return;
 let j;try{j=JSON.parse(await f.text())}catch(e){say('Este arquivo não é um arquivo de dados do Lumen.');return}
 if(!j||j.tipo!=='lumen-dados'||typeof j.dados!=='object'){say('Este arquivo não é um arquivo de dados do Lumen.');return}
 try{say('Importando seus dados…');
  for(const k of KEYS){if(j.dados[k]&&typeof j.dados[k]==='object'){await F.setDoc(F.doc(fs,`users/${me.uid}/data/${k}`),{j:JSON.stringify(j.dados[k]),t:Date.now()});localStorage.setItem('abba-'+k,JSON.stringify(j.dados[k]))}}
  const arq=j.arquivos||{};for(const id of Object.keys(arq)){const a=arq[id];if(a&&typeof a.text==='string')await putText(`users/${me.uid}/arquivos/${id}`,a.text,{type:a.type||'text/markdown',name:a.name||''})}
  if(isMod&&typeof j.chave==='string'&&j.chave.length>20){await F.setDoc(F.doc(fs,'livros/_chave'),{k:j.chave});bookKey=null}
  const liv=j.livros||{};let nl=0;if(isMod){for(const fn of Object.keys(liv)){if(!/^[\w.-]+\.(md|json)$/.test(fn)||fn==='index.json')continue;say(T('Enviando livro')+' '+fn+'…');await putText('livros/'+fn,String(liv[fn]),{});nl++}}
  say('Pronto. Abrindo o app com os dados importados…');setTimeout(()=>location.reload(),900)}
 catch(e){say('A importação parou no meio ('+((e&&e.code)||'erro')+'). Verifique a conexão e tente de novo.')}}
async function doExport(){try{const dados={};for(const k of KEYS){const s=await F.getDoc(F.doc(fs,`users/${me.uid}/data/${k}`));if(s.exists())try{dados[k]=JSON.parse(s.data().j)}catch(e){}}
 const arquivos={};const q=await F.getDocs(F.collection(fs,`users/${me.uid}/arquivos`));const ids=[];q.forEach(d=>{if(!d.data().local)ids.push(d.id)});
 for(const id of ids){const r=await getText(`users/${me.uid}/arquivos/${id}`);if(r&&r.text!=null)arquivos[id]={type:r.meta.type,name:r.meta.name,text:r.text}}
 const bl=new Blob([JSON.stringify({tipo:'lumen-dados',v:1,data:new Date().toISOString(),email:me.email,dados,arquivos})],{type:'application/json'});
 const a=document.createElement('a');a.href=URL.createObjectURL(bl);a.download='lumen-meus-dados-'+new Date().toISOString().slice(0,10)+'.json';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000)}
 catch(e){window.LUMEN_APP&&window.LUMEN_APP.toast(T('Não foi possível gerar a cópia. Verifique a conexão.'))}}
async function pact(k,b){
 if(k==='close')return closePanel();
 if(k==='add'){const e=(document.getElementById('lpe').value||'').trim().toLowerCase();if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)){acessoPanel('Escreva um e-mail válido.');return}
  try{await F.setDoc(F.doc(fs,'acesso/'+e),{mod:false,email:e,add:new Date().toISOString().slice(0,10)});acessoPanel('Acesso liberado. A pessoa já pode entrar com esse e-mail.')}catch(x){acessoPanel('Não foi possível salvar. Verifique a conexão.')}return}
 if(k==='rm'){const e=b.dataset.e;if(b.dataset.ok!=='1'){b.dataset.ok='1';b.textContent=T('Confirmar');return}try{await F.deleteDoc(F.doc(fs,'acesso/'+e));acessoPanel('Acesso removido.')}catch(x){acessoPanel('Não foi possível remover. Verifique a conexão.')}return}
 if(k==='install'){if(installEvt){installEvt.prompt();try{await installEvt.userChoice}catch(e){}installEvt=null}closePanel();return}
}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvt=e});
window.LUMEN={
 voceHtml:()=>me?`<div class="sec lacct"><h3>${esc('Conta')}</h3><p class="small">${esc('Conectado como')} <b data-noi18n>${esc(me.email)}</b>${isMod?' · '+esc('moderador'):''}</p>
  <div class="row">${isMod?`<button data-a="lumen" data-id="acesso">Pessoas com acesso</button>`:''}<button data-a="lumen" data-id="instalar">Instalar no celular</button><button data-a="lumen" data-id="importar">Importar dados</button><button data-a="lumen" data-id="exportar">Baixar cópia dos meus dados</button><button data-a="lumen" data-id="sair">Sair da conta</button></div></div>`:'',
 act:(id,b)=>{if(id==='acesso')return acessoPanel();if(id==='instalar')return installPanel();if(id==='importar')return importPanel();if(id==='exportar')return doExport();
  if(id==='sair'){if(b&&b.dataset.ok!=='1'){b.dataset.ok='1';b.textContent=T('Toque de novo para sair');return}A.signOut(auth).then(()=>location.reload())}}
};

/* ---------- funcionar sem internet ---------- */
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'))navigator.serviceWorker.register('sw.js').catch(()=>{});
start();
