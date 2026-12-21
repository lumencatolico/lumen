/* Lumen: funciona sem internet. Guarda o app no aparelho e serve os arquivos enviados só neste aparelho. */
const V='lumen-v62';
const CORE=['./','index.html','manifest.webmanifest','js/config.js','js/cloud.js','js/app.js','js/data.js','js/exame.js','js/examedia.js','js/arte.js','js/natal.js','js/quaresma.js','js/vitrais.js','js/entrada.js','js/progresso.js','js/frases.js','vitrais/fund.svg','vitrais/ora.svg','vitrais/pad.svg','vitrais/natal.svg','js/selo.js','js/es.js','js/sprites.js','js/reacoes.js','js/filtro.js','js/falas.js','livros/index.json','livros/confissoes.jpg','livros/spe-salvi.jpg','livros/catecismo-maior-de-sao-pio-x.jpg','icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png'];
const CDN=['www.gstatic.com','fonts.googleapis.com','fonts.gstatic.com'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!=='lumen-arte').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
function idbGet(k){return new Promise(res=>{const r=indexedDB.open('lumen',1);r.onupgradeneeded=()=>r.result.createObjectStore('blobs');r.onerror=()=>res(null);r.onsuccess=()=>{try{const q=r.result.transaction('blobs').objectStore('blobs').get(k);q.onsuccess=()=>res(q.result||null);q.onerror=()=>res(null)}catch(e){res(null)}}})}
async function netFirst(req){const c=await caches.open(V);try{const r=await fetch(req.url,{cache:'no-cache',credentials:'same-origin'});if(r.ok)c.put(req,r.clone());return r}catch(e){const m=await c.match(req,{ignoreSearch:true});if(m)return m;if(req.mode==='navigate'){const i=await c.match('index.html');if(i)return i}throw e}}
async function staleWhile(req,nome){const c=await caches.open(nome||V),m=await c.match(req);const f=fetch(req).then(r=>{if(r.ok||r.type==='opaque')c.put(req,r.clone());return r}).catch(()=>m);return m||f}
self.addEventListener('fetch',e=>{const req=e.request;if(req.method!=='GET')return;const u=new URL(req.url);
 const bm=u.pathname.match(/\/_blob\/([^/]+)$/);
 if(bm&&u.origin===location.origin){e.respondWith(idbGet(decodeURIComponent(bm[1])).then(b=>b?new Response(b,{headers:{'Content-Type':b.type||'application/octet-stream'}}):new Response('<meta charset="utf-8"><p style="font:16px system-ui;padding:24px">Este arquivo foi enviado em outro aparelho e só existe lá.</p>',{status:404,headers:{'Content-Type':'text/html; charset=utf-8'}})));return}
 if(u.origin===location.origin){if(/\/arte\/[^/]+\.webp$/.test(u.pathname)){e.respondWith(staleWhile(req,'lumen-arte'));return}if(/\/(lib\/|livros\/.*\.(jpg|enc)$|icons\/|vitrais\/)/.test(u.pathname))e.respondWith(staleWhile(req));else e.respondWith(netFirst(req));return}
 if(CDN.includes(u.hostname))e.respondWith(staleWhile(req));
});
