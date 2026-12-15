/* Lumen: nuvem própria. Login com Google e dados no Firebase (Firestore), no lugar da nuvem do Claude.
   O app (js/app.js) continua igual: ele pede window.claude.use('db'|'user'|'assets'), e esta camada responde.
   Qualquer pessoa entra com a conta Google. A biblioteca só abre para quem o moderador aprovar (coleção "acesso"):
   a pessoa pede pelo app (coleção "pedidos") e o moderador aprova pelo painel ou pelo e-mail. O uso do app fica em "uso". */
const FBV='10.12.2',CDN='https://www.gstatic.com/firebasejs/'+FBV+'/';
const CFG=(window.LUMEN_CONFIG||{}).firebase||{};
const T=s=>(window.AB&&window.AB.T?window.AB.T(s):s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const gate=document.getElementById('lgate');
const PART=250000; // caracteres por parte (cada documento do Firestore tem no máximo 1 MB)
const KEYS=['perfil','rot','ter','ora','dia','nov','con','med','esc','liv','can','cam'];
let A,F,auth,fs,me=null,isMod=false,libAccess=false,pedido=null,PEND=0,AVISO=null,booted=false,installEvt=null;
const TESTE=sessionStorage.getItem('lumen-teste')==='1';
/* se o app foi fechado no meio de um teste, devolve os dados do moderador */
if(!TESTE){try{const b=localStorage.getItem('lumen-bkp');if(b){const o=JSON.parse(b);Object.keys(localStorage).filter(k=>k.startsWith('abba-')).forEach(k=>localStorage.removeItem(k));Object.entries(o).forEach(([k,v])=>localStorage.setItem(k,v));localStorage.removeItem('lumen-bkp')}}catch(e){}}
const H0=location.hash,APROV=(H0.match(/^#aprovar=([^&]+)/)||[])[1],MODH=/^#moderador/.test(H0);
if(APROV||MODH)history.replaceState(null,'',location.pathname+location.search);

/* ---------- aparência da tela de entrada ---------- */
(function(){try{const lk=JSON.parse(localStorage.getItem('abba-look')||'{}');const m=lk.mode==='auto'||!lk.mode?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):lk.mode;document.documentElement.setAttribute('data-theme',m)}catch(e){}})();
const st=document.createElement('style');st.textContent=`
#lgate{--e-bg:#f6f4ef;--e-ink:#22201c;--e-lap:#7f1d2d;--e-gold:#9a7a2e;--e-gl:#e8c873;--e-mute:#6e6a62;--e-line:#e5e1d8;--e-card:#fffdf9;--e-ease:cubic-bezier(.4,0,.2,1);position:fixed;inset:0;z-index:9999;background:radial-gradient(90% 55% at 50% 28%,color-mix(in srgb,var(--e-gl) 22%,var(--e-bg)) 0,var(--e-bg) 70%);color:var(--e-ink);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;text-align:center;font-family:"Figtree",system-ui,sans-serif;overflow:auto}
:root[data-theme=dark] #lgate{--e-corpo:#fbf2d8;--e-cruz:#b8892a;--e-bg:#101614;--e-ink:#e9eeea;--e-lap:#86aaf2;--e-gold:#d6b86a;--e-mute:#9aa59f;--e-line:#243029;--e-card:#17201d}
#lgate.off{display:none}
#lgate.fade{opacity:0;transition:opacity .4s var(--e-ease)}
#lgate .lslot{width:100%;min-height:20px}
#lgate .lg{max-width:380px;width:100%;position:relative}
#lgate h1{font-family:"Newsreader",Georgia,serif;font-weight:400;font-size:56px;color:var(--e-ink);margin:0 0 4px}
#lgate .sun{width:96px;margin:0 auto 6px}
#lgate p{color:var(--e-mute);line-height:1.45;margin:10px 0}
#lgate .gbtn{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:54px;border-radius:99px;border:1px solid var(--e-line);background:var(--e-card);color:var(--e-ink);font:600 16px "Figtree",system-ui,sans-serif;margin-top:18px;cursor:pointer;transition:transform .2s var(--e-ease)}
#lgate .gbtn:active{transform:scale(.98)}
#lgate .gbtn:focus-visible,#lgate button:focus-visible{outline:2px solid var(--e-lap);outline-offset:2px}
#lgate .gbtn svg{width:20px;height:20px}
#lgate .alt{background:none;border:0;color:var(--e-mute);text-decoration:underline;margin-top:14px;font-size:14px;cursor:pointer;min-height:44px}
#lgate .err{color:#9b1b30}
:root[data-theme=dark] #lgate .err{color:#f29b9b}
/* abertura C · Claustro: o arco se desenha, a cruz de luz acende, o nome aparece e os santos chegam (≈2,5 s) */
#lgate .lx{position:static;width:100%;max-width:400px;display:flex;flex-direction:column;align-items:center}
#lgate .lstage{position:relative;width:150px;height:150px;margin-bottom:6px}
#lgate .lstage svg{position:relative;width:100%;height:100%;overflow:visible}
#lgate .lhalo{position:absolute;inset:-50px;border-radius:50%;background:radial-gradient(circle,color-mix(in srgb,var(--e-gl) 70%,transparent) 0,color-mix(in srgb,var(--e-gl) 22%,transparent) 30%,transparent 62%);animation:lHalo 1.2s .8s var(--e-ease) both}
#lgate .larco{fill:none;stroke:var(--e-lap);stroke-width:2.5;stroke-linecap:round;stroke-dasharray:300;stroke-dashoffset:300;animation:lDraw 1s .1s var(--e-ease) forwards}
#lgate .lcv,#lgate .lch{fill:var(--e-cruz,var(--e-gl));filter:drop-shadow(0 0 6px var(--e-gl))}
#lgate .lcv{transform-box:fill-box;transform-origin:50% 100%;animation:lBeamV .5s .65s var(--e-ease) both}
#lgate .lch{transform-box:fill-box;transform-origin:50% 50%;animation:lBeamH .45s .95s var(--e-ease) both}
#lgate .lcorpo{fill:var(--e-corpo,#8a5f16);animation:lFade .6s 1.25s var(--e-ease) both}
#lgate .lname{font-family:"Newsreader",Georgia,serif;font-weight:400;font-size:58px;margin:0;line-height:1;display:flex;justify-content:center;color:var(--e-ink)}
#lgate .lname span{display:inline-block;animation:lLetter .6s var(--e-ease) both;animation-delay:calc(1.15s + var(--i)*.06s)}
#lgate .lrule{height:1px;margin:12px auto 4px;background:var(--e-line);width:120px;transform-origin:center;animation:lRule .6s 1.5s var(--e-ease) both}
#lgate .ltag{font-family:"Newsreader",Georgia,serif;font-style:italic;font-size:19px;color:var(--e-mute);margin:4px 0 0;animation:lFade .6s 1.6s var(--e-ease) both}
#lgate .lsaints{display:flex;justify-content:center;align-items:flex-end;gap:2px;margin:16px 0 2px;height:64px}
#lgate .lsaints .px{width:46px;height:auto;animation:lWalk .6s var(--e-ease) both,bob 1.6s steps(2) 2.6s infinite;animation-delay:calc(1.6s + var(--i)*.09s),calc(2.6s + var(--i)*.2s)}
#lgate .lsaints .px:nth-child(1),#lgate .lsaints .px:nth-child(2){--dx:-40px}
#lgate .lsaints .px:nth-child(4),#lgate .lsaints .px:nth-child(5){--dx:40px}
#lgate .lact{width:100%;animation:lRise .6s 2.3s var(--e-ease) both}
@media (max-height:700px){#lgate .lstage{width:120px;height:120px}#lgate .lname{font-size:48px}#lgate .lsaints{height:52px;margin-top:10px}#lgate .lsaints .px{width:38px}}
@media (max-height:600px){#lgate .lsaints{display:none}}
#lgate .lfala{margin:6px 0 0;font-size:14px;color:var(--e-mute);font-weight:600;animation:lFade .6s 2.1s both;min-height:1.2em}
#lgate .lnote{font-size:13px}
#lgate .linst{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:48px;margin-top:6px;border-radius:99px;border:1.5px solid var(--e-lap);background:transparent;color:var(--e-lap);font:600 15px "Figtree",system-ui,sans-serif;cursor:pointer}
#lgate .linst svg{width:18px;height:18px}
#lgate .linst:active{transform:scale(.98)}
#lgate .llang{position:absolute;top:calc(14px + env(safe-area-inset-top));left:14px;display:flex;gap:4px;z-index:3;animation:lFade .5s 2.4s both}
#lgate .llang button,#lgate .lskip{min-height:40px;padding:6px 14px;border-radius:99px;border:1px solid var(--e-line);background:transparent;color:var(--e-ink);font-size:14px;cursor:pointer}
#lgate .llang button[aria-pressed=true]{background:var(--e-ink);color:var(--e-bg);border-color:var(--e-ink)}
#lgate .lskip{position:absolute;top:calc(14px + env(safe-area-inset-top));right:14px;z-index:3;animation:lOut .3s 2.6s both}
#lgate .lx.done *,#lgate .lx.done{animation-delay:0s!important;animation-duration:.01s!important}
#lgate .lx.done .larco{stroke-dashoffset:0}
#lgate .lx.done .lsaints .px{animation:bob 1.6s steps(2) infinite!important}
@keyframes lDraw{to{stroke-dashoffset:0}}
@keyframes lBeamV{from{transform:scaleY(0);opacity:.3}to{transform:scaleY(1);opacity:1}}
@keyframes lBeamH{from{transform:scaleX(0);opacity:.3}to{transform:scaleX(1);opacity:1}}
@keyframes lHalo{from{transform:scale(.4);opacity:0}to{transform:scale(1);opacity:1}}
@keyframes lLetter{from{opacity:0;transform:translateY(10px);filter:blur(4px)}to{opacity:1;transform:none;filter:none}}
@keyframes lRule{from{transform:scaleX(0);opacity:0}to{transform:scaleX(1);opacity:1}}
@keyframes lFade{from{opacity:0}to{opacity:1}}
@keyframes lRise{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@keyframes lOut{to{opacity:0;visibility:hidden}}
@keyframes lWalk{from{opacity:0;transform:translate(var(--dx,0),24px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){#lgate .lx *{animation-delay:0s!important;animation-duration:.01s!important}#lgate .larco{stroke-dashoffset:0}}
#iosg{position:fixed;inset:0;z-index:10001;background:rgba(10,12,12,.58);display:flex;flex-direction:column;align-items:center;padding:16px;font-family:"Figtree",system-ui,sans-serif;--ig-card:#fffdf9;--ig-ink:#22201c;--ig-mute:#6e6a62;--ig-acc:#7f1d2d;--ig-gold:#e8c873;animation:igIn .3s cubic-bezier(.4,0,.2,1) both}
:root[data-theme=dark] #iosg{--ig-card:#17201d;--ig-ink:#e9eeea;--ig-mute:#9aa59f;--ig-acc:#86aaf2}
#iosg.bot{justify-content:flex-end;padding-bottom:6px}#iosg.top{justify-content:flex-start;padding-top:6px}
#iosg .ig-card{width:100%;max-width:420px;background:var(--ig-card);color:var(--ig-ink);border-radius:20px;padding:18px 18px 14px;box-shadow:0 20px 50px -20px rgba(0,0,0,.6)}
#iosg.top .ig-card{order:2;margin-top:8px}#iosg.bot .ig-card{margin-bottom:8px}
#iosg .ig-k{margin:0 0 10px;font:400 22px "Newsreader",Georgia,serif}
#iosg ol{list-style:none;margin:0;padding:0;display:grid;gap:10px}
#iosg li{display:flex;gap:10px;align-items:flex-start;font-size:15px;line-height:1.4;color:var(--ig-mute)}
#iosg li.on{color:var(--ig-ink)}#iosg li b{color:var(--ig-ink)}
#iosg .n{flex:none;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font-weight:700;font-size:14px;background:color-mix(in srgb,var(--ig-acc) 14%,transparent);color:var(--ig-acc)}
#iosg li.on .n{background:var(--ig-acc);color:var(--ig-card)}
#iosg .ig-sh{width:18px;height:18px;vertical-align:-3px;color:var(--ig-acc)}
#iosg .ig-b{display:flex;gap:10px;margin-top:14px}
#iosg .ig-b button{flex:1;min-height:46px;border-radius:99px;font:600 15px "Figtree",system-ui,sans-serif;cursor:pointer}
#iosg .ig-ok{background:var(--ig-acc);color:var(--ig-card);border:0}
#iosg .ig-img{background:transparent;color:var(--ig-ink);border:1px solid color-mix(in srgb,var(--ig-ink) 20%,transparent)}
#iosg button:focus-visible{outline:2px solid var(--ig-gold);outline-offset:2px}
#iosg .ig-seta{width:40px;height:64px;color:var(--ig-gold);filter:drop-shadow(0 0 10px rgba(232,200,115,.8));animation:igBob 1.1s cubic-bezier(.4,0,.2,1) infinite alternate}
#iosg.top .ig-seta{order:1;align-self:flex-end;margin-right:8px;transform:rotate(180deg);animation-name:igBobUp}
@keyframes igIn{from{opacity:0}}
@keyframes igBob{from{transform:translateY(-6px)}to{transform:translateY(8px)}}
@keyframes igBobUp{from{transform:rotate(180deg) translateY(-6px)}to{transform:rotate(180deg) translateY(8px)}}
@media (prefers-reduced-motion:reduce){#iosg,#iosg .ig-seta{animation:none}}
#lpanel{position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center}
#lpanel .in{background:var(--bg);color:var(--ink);width:100%;max-width:560px;max-height:88vh;overflow:auto;border-radius:20px 20px 0 0;padding:20px 18px calc(22px + var(--safe))}
#lpanel h2{font-family:var(--fh);font-weight:500;margin:0 0 10px}
#lpanel .row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
#lpanel .em{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px 0;border-bottom:1px solid var(--line);word-break:break-all}
#lpanel input[type=email]{flex:1 1 200px;min-height:44px}
#lpanel .x{float:right}
#lpanel ol{padding-left:20px;line-height:1.5}
#lpanel .lguia{display:block;width:100%;max-width:420px;margin:12px auto 6px;border-radius:14px;border:1px solid var(--line)}
.lacct .row{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
#lpanel h3{font-family:var(--fh);font-weight:500;margin:22px 0 8px;font-size:19px}
#lpanel .tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
#lpanel .tile{border:1px solid var(--line);border-radius:12px;padding:10px 8px;text-align:center;background:var(--card)}
#lpanel .tile b{display:block;font-size:24px;font-family:var(--fh);font-weight:500;color:var(--ink)}
#lpanel .tile span{font-size:12px;color:var(--mute);line-height:1.2;display:block}
#lpanel .bars{display:flex;align-items:flex-end;gap:3px;height:96px;border-bottom:1px solid var(--line);padding-top:6px}
#lpanel .bars i{flex:1;background:var(--red);border-radius:4px 4px 0 0;min-height:2px;opacity:.85}
#lpanel .bars i.z{background:var(--line);opacity:1}
#lpanel .bx{display:flex;justify-content:space-between;font-size:11px;color:var(--mute);margin-top:4px}
#lpanel .ps{padding:12px 0;border-bottom:1px solid var(--line)}
#lpanel .ps .nm{font-weight:600;word-break:break-word}
#lpanel .ps .ml{font-size:13px;color:var(--mute);word-break:break-all}
#lpanel .ps .ds{font-size:13px;color:var(--mute);margin-top:4px;line-height:1.4}
#lpanel .tag{display:inline-block;font-size:11px;padding:2px 8px;border-radius:99px;border:1px solid var(--line);margin:4px 4px 0 0;color:var(--mute)}
#lpanel .tag.on{border-color:#2f7d4a;color:#2f7d4a}
#lpanel .tag.wait{border-color:#b07a12;color:#b07a12}
#lpanel .ps .row{margin-top:8px}
#lpanel .foco{border:2px solid var(--red);border-radius:14px;padding:12px;margin:8px 0 4px}
#lpanel .alerta{border:1px solid #b07a12;border-radius:14px;padding:12px;margin:8px 0}
#lpanel details{margin-top:16px;border-top:1px solid var(--line);padding-top:10px}
#lpanel summary{cursor:pointer;font-weight:600;min-height:44px;display:flex;align-items:center}
#lpanel input[type=url]{flex:1 1 220px;min-height:44px}
#lpanel textarea{width:100%;min-height:90px;font-family:monospace;font-size:12px}
.liblock{border:1px solid var(--line);border-radius:16px;padding:16px;margin-bottom:16px;background:var(--card)}
.liblock h3{margin:0 0 6px}
.liblock p{margin:6px 0}`;
document.head.appendChild(st);
const GLOGO='<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
const LOGO='<svg viewBox="0 0 120 120" aria-hidden="true"><path class="larco" d="M28 108V58a32 32 0 0 1 64 0v50"/><rect class="lcv" x="57" y="40" width="6" height="56" rx="2"/><rect class="lch" x="44" y="56" width="32" height="6" rx="2"/><g class="lcorpo" transform="translate(60 59) scale(.2286) translate(-256 -209)"><circle cx="254" cy="226" r="11"/><path d="M196 206 Q226 216 246 232 L266 232 Q286 216 316 206 L318 214 Q290 228 270 246 L268 286 Q268 300 270 306 L242 306 Q244 300 244 286 L242 246 Q222 228 194 214 Z"/><path d="M242 304 L270 304 L268 318 L244 318 Z"/><path d="M246 316 L266 316 L262 360 Q258 372 254 372 Q250 372 249 362 Z"/></g></svg>';
function show(html){if(html==null)return;gate.className='';gate.innerHTML=`<div class="lg"><div class="sun">${LOGO}</div><h1>Lumen</h1>${html}</div>`}
function hideGate(){INTRO.then(()=>{gate.classList.add('fade');setTimeout(()=>{gate.className='off';gate.innerHTML=''},420)})}
const lang0=()=>{try{return JSON.parse(localStorage.getItem('abba-lang'))==='es'?'es':'pt'}catch(e){return 'pt'}};
function saintsHtml(){try{const S=(window.AB&&window.AB.santos)||[];return ['jose','fatima','miguel','aparecida','antonio'].map((id,i)=>{const s=S.find(x=>x.id===id);return s&&window.AbbaSprite?window.AbbaSprite(s.s,'px').replace('<svg ','<svg style="--i:'+i+'" '):''}).join('')}catch(e){return ''}}
const lactHtml=msg=>{if(!msg&&sessionStorage.getItem('lumen-apagada')){sessionStorage.removeItem('lumen-apagada');msg='Sua conta foi apagada. Que Deus te acompanhe.'}return `<div class="lact" id="lact">${msg?`<p class="err">${esc(T(msg))}</p>`:''}<button class="gbtn" id="lgin">${GLOGO}<span>${esc(T('Entrar com Google'))}</span></button><p class="lnote">${esc(T('Seus dados ficam guardados na sua conta. O Lumen registra quando e por quanto tempo você usa o app.'))}</p>${instalado()?'':`<button class="linst" id="linst"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5"/><path d="M5 20h14"/></svg><span>${esc(T('Instalar o app no celular'))}</span></button>`}</div>`};
const splashHtml=()=>`<div class="lx${sessionStorage.getItem('lumen-intro')?' done':''}" id="lx">
 <button class="lskip" data-x="skip">${esc(T('Pular'))}</button>
 <div class="lstage" aria-hidden="true"><div class="lhalo"></div>${LOGO}</div>
 <h1 class="lname" aria-label="Lumen">${[...'Lumen'].map((c,i)=>`<span style="--i:${i}" aria-hidden="true">${c}</span>`).join('')}</h1>
 <div class="lrule"></div><p class="ltag">${esc(T('Luz para rezar, confessar e estudar.'))}</p>
 <div class="lsaints" aria-hidden="true">${saintsHtml()}</div><p class="lfala">${esc(T((()=>{const l=((window.LUMEN_FALAS||{}).entrada||[]).slice(1);return l.length?l[Math.floor(Math.random()*l.length)]:''})()))}</p><div class="lslot" id="lslot"></div></div>`;
/* abertura: toda vez que o app abre (pular com um toque). INTRO resolve quando ela termina. */
let introFim=null,T0=0,appOk=false;const INTRO=new Promise(r=>introFim=r);
function startSplash(){T0=performance.now();gate.className='';gate.innerHTML=splashHtml();const x=document.getElementById('lx');
 const fim=()=>{if(!x.classList.contains('done'))x.classList.add('done');introFim()};
 if(x.classList.contains('done')||matchMedia('(prefers-reduced-motion: reduce)').matches){x.classList.add('done');introFim();return}
 x.addEventListener('click',e=>{if(!e.target.closest('#lgin,#linst,[data-l]'))fim()});setTimeout(fim,2900)}
function loginHtml(msg){const x=document.getElementById('lx');const l=lang0();
 const langs=`<div class="llang" role="group" aria-label="Idioma" data-noi18n><button data-l="pt" aria-pressed="${l==='pt'}" lang="pt">Português</button>${window.LUMEN_ES?`<button data-l="es" aria-pressed="${l==='es'}" lang="es">Español</button>`:`<button disabled aria-disabled="true" lang="es" style="opacity:.6">Español · em breve</button>`}</div>`;
 if(!x){startSplash();return loginHtml(msg)}
 const sl=document.getElementById('lslot');sl.innerHTML=lactHtml(msg);if(!x.querySelector('.llang'))x.insertAdjacentHTML('afterbegin',langs);
 const el=(performance.now()-T0)/1000;const a=document.getElementById('lact'),g=x.querySelector('.llang');if(a)a.style.animationDelay=Math.max(0,2.3-el)+'s';if(g)g.style.animationDelay=Math.max(0,2.4-el)+'s';
 return null}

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
/* dois formatos: antigo (iv + texto, chave AES "k") e v2 ("LMN2" + chave do livro embrulhada com RSA + iv + texto, chave privada "p").
   O v2 permite trancar livros novos só com a chave pública do repositório. */
let bookKey=null,bookPriv=null,keyDoc=null;
const b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function keyData(){if(keyDoc)return keyDoc;const d=await F.getDoc(F.doc(fs,'livros/_chave'));keyDoc=d.exists()?d.data():{};return keyDoc}
async function libKey(){if(bookKey)return bookKey;const k=(await keyData()).k;if(!k)return null;
 bookKey=await crypto.subtle.importKey('raw',b64(k),'AES-GCM',false,['decrypt']);return bookKey}
async function libPriv(){if(bookPriv)return bookPriv;const p=(await keyData()).p;if(!p)return null;
 bookPriv=await crypto.subtle.importKey('pkcs8',b64(p),{name:'RSA-OAEP',hash:'SHA-256'},false,['unwrapKey']);return bookPriv}
async function openBook(name){const r=await ofetch('livros/'+name+'.enc');if(!r.ok)return null;
 const buf=new Uint8Array(await r.arrayBuffer());
 if(buf[0]===76&&buf[1]===77&&buf[2]===78&&buf[3]===50){const pk=await libPriv();if(!pk)return null;
  const aes=await crypto.subtle.unwrapKey('raw',buf.slice(4,260),pk,{name:'RSA-OAEP'},{name:'AES-GCM'},false,['decrypt']);
  const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:buf.slice(260,272)},aes,buf.slice(272));return new TextDecoder().decode(pt)}
 const key=await libKey();if(!key)return null;
 const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:buf.slice(0,12)},key,buf.slice(12));return new TextDecoder().decode(pt)}
const quick=p=>Promise.race([p,new Promise(r=>setTimeout(r,1500))]); // gravação offline: fica na fila e sobe quando voltar a internet

/* ---------- o que o app pede (mesma interface da nuvem do Claude) ---------- */
function testeEntra(){const keep=['abba-lang','abba-look','abba-reader'];const o={};Object.keys(localStorage).filter(k=>k.startsWith('abba-')).forEach(k=>{o[k]=localStorage.getItem(k);if(!keep.includes(k))localStorage.removeItem(k)});
 localStorage.setItem('lumen-bkp',JSON.stringify(o));sessionStorage.setItem('lumen-teste','1');sessionStorage.removeItem('lumen-intro');location.hash='';location.reload()}
function testeSai(){sessionStorage.removeItem('lumen-teste');sessionStorage.setItem('lumen-intro','1');location.hash='#mod';location.reload()}
function testeCaps(){const db={collection:()=>({doc:()=>({get:async()=>({exists:false,data:()=>undefined}),set:async()=>{},del:async()=>{}})})};
 return {db,user:{id:async()=>'teste',isOwner:async()=>false,canEdit:async()=>true},assets:null}}
function testeBarra(){const b=document.createElement('div');b.id='ltbar';b.innerHTML=`<span>${esc(T('Modo teste: usuário novo'))}</span><button data-t="aprova">${esc(T('Simular aprovação'))}</button><button data-t="sai">${esc(T('Sair do teste'))}</button>`;document.body.appendChild(b);
 b.querySelector('[data-t=sai]').onclick=testeSai;b.querySelector('[data-t=aprova]').onclick=()=>{libAccess=true;pedido=null;window.LUMEN_APP&&(window.LUMEN_APP.toast(T('Biblioteca e Confissão liberadas. Bom caminho!')),window.LUMEN_APP.render())}}
function caps(){if(TESTE)return testeCaps();
 const docRef=(c,k)=>{const m=String(c).match(/^data\/users\/[^/]+$/);return F.doc(fs,m?`users/${me.uid}/data/${k}`:`${c}/${k}`)};
 const db={collection:c=>({doc:k=>({
  get:async()=>{const s=await F.getDoc(docRef(c,k));const ex=s.exists();let v;if(ex){const d=s.data();try{v=typeof d.j==='string'?JSON.parse(d.j):d}catch(e){v=undefined}}return {exists:ex&&v!==undefined,data:()=>v}},
  set:async d=>{const p=F.setDoc(docRef(c,k),{j:JSON.stringify(d),t:Date.now()});p.catch(e=>console.warn('lumen set',e&&e.code));await quick(p)},
  del:async()=>{try{await F.deleteDoc(docRef(c,k))}catch(e){}}})})};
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
function bindLogin(){const b=document.getElementById('lgin');if(b)b.onclick=login;const bi=document.getElementById('linst');if(bi){bi.onclick=()=>installPanel();iosGuideAuto()}const x=document.getElementById('lx');if(!x)return;
 x.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{if(b.dataset.l===lang0())return;localStorage.setItem('abba-lang',JSON.stringify(b.dataset.l));try{sessionStorage.setItem('lumen-intro','1')}catch(e){}location.reload()})}
const dia=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const myMail=()=>(me&&me.email||'').toLowerCase();
const timeout=(p,ms)=>Promise.race([p,new Promise((_,r)=>setTimeout(()=>r(new Error('timeout')),ms))]);
/* todos entram e têm tudo liberado (Biblioteca e Confissão abertas desde 15/12/2026). O dono vira moderador sozinho no primeiro login. */
async function checkAccess(u){const em=(u.email||'').toLowerCase(),ref=F.doc(fs,'acesso/'+em),okKey='lumen-ok-'+u.uid;
 try{const s=await F.getDoc(ref);
  if(s.exists()){isMod=!!s.data().mod;libAccess=true}
  else{try{await timeout(F.setDoc(ref,{mod:true,email:em,add:dia()}),5000);isMod=true;libAccess=true}catch(e){isMod=false;libAccess=true}}
  localStorage.setItem(okKey,isMod?'mod':libAccess?'ok':'')}
 catch(e){const k=localStorage.getItem(okKey);isMod=k==='mod';libAccess=true}
 if(!libAccess){try{const p=await F.getDoc(F.doc(fs,'pedidos/'+em));pedido=p.exists()?p.data():null;if(pedido)pedido.t=ms(pedido.quando)||Date.now()}catch(e){pedido=null}
  try{F.onSnapshot(ref,s=>{if(s.exists()&&!libAccess){libAccess=true;pedido=null;localStorage.setItem(okKey,'ok');const ap=window.LUMEN_APP;if(ap){ap.toast(T('Biblioteca e Confissão liberadas. Bom caminho!'));ap.render()}}},()=>{})}catch(e){}}}
function sameDevice(u){const last=localStorage.getItem('lumen-uid');if(last&&last!==u.uid){const keep=['abba-lang','abba-look','abba-reader'];Object.keys(localStorage).filter(k=>k.startsWith('abba-')&&!keep.includes(k)).forEach(k=>localStorage.removeItem(k));idb.clear().catch(()=>{})}localStorage.setItem('lumen-uid',u.uid)}
function bootApp(){if(booted)return;booted=true;INTRO.then(()=>{const sl=document.getElementById('lslot');if(!appOk&&sl)sl.innerHTML=`<p>${esc(T('Abrindo…'))}</p>`});const c=caps();window.claude={use:async k=>c[k]||null};hookFetch();
 const s=document.createElement('script');s.src='js/app.js';s.onload=()=>{appOk=true;hideGate();afterBoot()};s.onerror=()=>show(`<p class="err">${esc(T('Não foi possível abrir o app. Verifique a conexão e tente de novo.'))}</p>`);document.body.appendChild(s)}
function afterBoot(){if(TESTE){testeBarra();return}startUso();
 if(APROV||MODH){setTimeout(()=>{if(isMod)modPanel('',APROV?decodeURIComponent(APROV):'');else window.LUMEN_APP&&window.LUMEN_APP.toast(T('Este link é só para o moderador.'))},700);return}
 if(isMod)setTimeout(async()=>{const l=await pendentes();if(l.length&&window.LUMEN_APP){window.LUMEN_APP.toast(l.length===1?T('1 pedido de acesso esperando você. Veja na aba Moderador.'):T('Pedidos de acesso esperando você:')+' '+l.length);window.LUMEN_APP.render()}},1500)}

async function start(){
 if(!CFG.apiKey){show(`<p>${esc(T('O app ainda não foi ligado ao Firebase.'))}</p>`);return}
 startSplash();try{sessionStorage.setItem('lumen-intro','1')}catch(e){}
 try{const [ap,au,fi]=await Promise.all([import(CDN+'firebase-app.js'),import(CDN+'firebase-auth.js'),import(CDN+'firebase-firestore.js')]);A=au;F=fi;
  const app=ap.initializeApp(CFG);auth=A.getAuth(app);
  try{fs=F.initializeFirestore(app,{localCache:F.persistentLocalCache({tabManager:F.persistentMultipleTabManager()})})}catch(e){fs=F.getFirestore(app)}}
 catch(e){show(`<p class="err">${esc(T('Sem conexão. Na primeira vez, o Lumen precisa de internet para abrir.'))}</p><button class="gbtn" onclick="location.reload()">${esc(T('Tentar de novo'))}</button>`);return}
 A.getRedirectResult(auth).catch(e=>{if(e&&e.code)show(loginHtml('Não foi possível entrar. Tente de novo.')),bindLogin()});
 let first=true;
 A.onAuthStateChanged(auth,async u=>{
  if(!first){if(!u||(me&&u.uid!==me.uid))location.reload();return}
  if(!u){show(loginHtml(''));bindLogin();return}
  first=false;me=u;
  if(TESTE){isMod=false;libAccess=true;pedido=null;bootApp();return}
  await checkAccess(u);
  sameDevice(u);bootApp()});
}

/* ---------- uso do app: quando e por quanto tempo (o moderador vê no painel) ---------- */
const aparelho=()=>{const ua=navigator.userAgent;return /iphone|ipad|ipod/i.test(ua)?'iPhone':/android/i.test(ua)?'Android':'Computador'};
const instalado=()=>matchMedia('(display-mode: standalone)').matches||!!navigator.standalone;
let usoRef=null,usoAcc=0,usoSince=0,PERF={};
async function hashMail(e){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('lumen:'+String(e||'').toLowerCase()));return [...new Uint8Array(b)].slice(0,10).map(x=>x.toString(16).padStart(2,'0')).join('')}
const PAIS={"BR": "Brasil", "ES": "Espanha", "PT": "Portugal", "AO": "Angola", "MZ": "Moçambique", "CV": "Cabo Verde", "GW": "Guiné-Bissau", "ST": "São Tomé e Príncipe", "TL": "Timor-Leste", "AR": "Argentina", "BO": "Bolívia", "CL": "Chile", "CO": "Colômbia", "CR": "Costa Rica", "CU": "Cuba", "DO": "República Dominicana", "EC": "Equador", "SV": "El Salvador", "GT": "Guatemala", "HN": "Honduras", "MX": "México", "NI": "Nicarágua", "PA": "Panamá", "PY": "Paraguai", "PE": "Peru", "PR": "Porto Rico", "UY": "Uruguai", "VE": "Venezuela", "US": "Estados Unidos", "CA": "Canadá", "IT": "Itália", "FR": "França", "DE": "Alemanha", "GB": "Reino Unido", "IE": "Irlanda", "BE": "Bélgica", "CH": "Suíça", "LU": "Luxemburgo", "PL": "Polônia", "PH": "Filipinas", "JP": "Japão", "AU": "Austrália", "VA": "Vaticano", "OUTRO": "Outro país"};
const bandeira=c=>c&&c.length===2?String.fromCodePoint(...[...c].map(x=>127397+x.charCodeAt(0))):'🌍';
const paisRot=c=>c?bandeira(c)+' '+(PAIS[c]||c):'';
const usoTake=()=>{if(usoSince){const n=Date.now();usoAcc+=Math.min(300,(n-usoSince)/1000);usoSince=n}};
function usoFlush(saindo){if(!usoRef)return;usoTake();const sec=Math.floor(usoAcc);usoAcc-=sec;const d={ultimo:F.serverTimestamp(),ativo:!saindo&&document.visibilityState==='visible'};
 if(sec>0){d.seg=F.increment(sec);d.dias={[dia()]:F.increment(sec)}}
 F.setDoc(usoRef,d,{merge:true}).catch(()=>{})}
async function startUso(){if(usoRef||!me)return;usoRef=F.doc(fs,'uso/'+me.uid);
 const base={h:await hashMail(myMail()),ultimo:F.serverTimestamp(),ativo:true,email:F.deleteField(),nome:F.deleteField(),aparelho:F.deleteField(),instalado:F.deleteField(),pais:F.deleteField(),faixa:F.deleteField()};if(PERF.user)base.user=PERF.user;
 try{const s=await timeout(F.getDoc(usoRef),4000);const v=s.exists()?s.data():null;
  if(!v||!v.desde)base.desde=F.serverTimestamp();
  if(v&&v.dias){const lim=dia(new Date(Date.now()-60*864e5));const old=Object.keys(v.dias).filter(k=>k<lim);if(old.length){base.dias={};old.forEach(k=>base.dias[k]=F.deleteField())}}}catch(e){}
 F.setDoc(usoRef,base,{merge:true}).catch(()=>{});
 usoSince=document.visibilityState==='visible'?Date.now():0;
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){usoTake();usoSince=0;usoFlush()}else usoSince=Date.now()});
 window.addEventListener('pagehide',()=>{usoTake();usoSince=0;usoFlush()});
 setInterval(()=>{if(usoSince)usoFlush()},120000)}

/* ---------- avisos por e-mail (Apps Script do moderador) ---------- */
async function avisoUrl(){if(AVISO!==null)return AVISO;try{const s=await F.getDoc(F.doc(fs,'config/geral'));AVISO=s.exists()&&s.data().aviso||''}catch(e){AVISO=''}return AVISO}
async function aviso(acao,extra){try{const url=await avisoUrl();if(!url)return false;
 const body=JSON.stringify(Object.assign({acao,token:await me.getIdToken(),lang:(window.LUMEN_APP&&window.LUMEN_APP.lang&&window.LUMEN_APP.lang())||'pt'},extra||{}));
 try{const r=await ofetch(url,{method:'POST',body,headers:{'Content-Type':'text/plain;charset=utf-8'}});const j=await r.json();return !!j.ok}
 catch(e){try{await ofetch(url,{method:'POST',mode:'no-cors',body,headers:{'Content-Type':'text/plain;charset=utf-8'}});return null}catch(e2){return false}}}
 catch(e){return false}}

/* ---------- biblioteca trancada: pedir acesso ---------- */
/* Biblioteca e Confissão: trancadas até o moderador aprovar. A espera tem animação e falas que mudam. */
const falaEspera=()=>{const l=(window.LUMEN_FALAS&&window.LUMEN_FALAS.espera)||['A espera também é oração.'];return l[Math.floor(Math.random()*l.length)]};
const haQuanto=t=>{if(!t)return '';const m=Math.round((Date.now()-t)/60000);return m<2?'agora há pouco':m<60?'há '+m+' min':'há '+Math.round(m/60)+' h'};
function lockHtml(area){if(libAccess||isMod)return '';
 const st=pedido&&pedido.status,nome=area==='confissao'?'Confissão':'Biblioteca';
 const priv=`<p class="small lk-priv">${esc('O que você confessa fica só no seu celular. O que você estuda fica na sua conta. Ninguém da equipe vê isso pelo app.')}</p>`;
 if(st==='pendente')return `<div class="liblock espera"><div class="esp-luz" aria-hidden="true"><div class="esp-raios"></div><div class="esp-cruz"><i></i><i></i></div></div>
  <h3>${esc('Pedido enviado')}</h3><p class="esp-prazo">${esc('A resposta chega em até 24 horas.')}</p>${pedido.t?`<p class="small">${esc('Pedido feito')} ${esc(haQuanto(pedido.t))}</p>`:''}
  <p class="esp-fala" id="espfala" aria-live="polite">${esc(falaEspera())}</p><div class="esp-barra" aria-hidden="true"><i></i></div>
  <p class="small">${esc('Quando for aprovado, a Biblioteca e a Confissão abrem sozinhas aqui.')}</p>${priv}</div>`;
 if(st==='recusado')return `<div class="liblock"><h3>${esc(nome+' trancada')}</h3><p>${esc('Seu pedido de acesso não foi aprovado.')}</p></div>`;
 return `<div class="liblock"><div class="lk-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg></div><h3>${esc(nome+' trancada')}</h3>
  <p>${esc('A Biblioteca e a Confissão são liberadas pela equipe do Lumen, uma pessoa por vez. Peça acesso: a resposta chega em até 24 horas.')}</p>${priv}<button class="pri" data-a="lumen" data-id="pedir">${esc('Pedir acesso')}</button></div>`}
let espT=0;
function esperaLiga(){clearInterval(espT);const el=document.getElementById('espfala');if(!el)return;
 espT=setInterval(()=>{const e=document.getElementById('espfala');if(!e){clearInterval(espT);return}e.classList.add('sai');setTimeout(()=>{e.textContent=T(falaEspera());e.classList.remove('sai')},450)},6500)}
async function pedir(b){if(pedido||libAccess)return;if(TESTE){pedido={status:'pendente',t:Date.now()};window.LUMEN_APP&&window.LUMEN_APP.render();return}if(b){b.disabled=true;b.textContent=T('Enviando…')}
 const em=myMail();
 try{await timeout(F.setDoc(F.doc(fs,'pedidos/'+em),{email:em,uid:me.uid,user:PERF.user||'',status:'pendente',quando:F.serverTimestamp()}),8000);
  pedido={status:'pendente',t:Date.now()};window.LUMEN_APP&&window.LUMEN_APP.render();aviso('pedido',{user:PERF.user||''})}
 catch(e){if(b){b.disabled=false;b.textContent=T('Pedir acesso')}window.LUMEN_APP&&window.LUMEN_APP.toast(T('Não foi possível enviar o pedido agora. Verifique a conexão e tente de novo.'))}}

/* ---------- painel do moderador ---------- */
function panel(html){let p=document.getElementById('lpanel');if(!p){p=document.createElement('div');p.id='lpanel';p.setAttribute('role','dialog');p.setAttribute('aria-modal','true');document.body.appendChild(p);p.addEventListener('click',e=>{if(e.target===p)closePanel()})}
 p.innerHTML=`<div class="in"><button class="x" data-lp="close" aria-label="${esc(T('Fechar'))}">${esc(T('Fechar'))}</button>${html}</div>`;bindLp(p)}
function bindLp(el){el.querySelectorAll('[data-lp]').forEach(b=>b.onclick=()=>pact(b.dataset.lp,b))}
function closePanel(){const p=document.getElementById('lpanel');if(p)p.remove()}
document.addEventListener('keydown',e=>{if(e.key==='Escape')closePanel()});
const lista=async c=>{const q=await F.getDocs(F.collection(fs,c));const l=[];q.forEach(d=>l.push(Object.assign({id:d.id},d.data())));return l};
const ms=v=>v&&typeof v.toMillis==='function'?v.toMillis():typeof v==='number'?v:v&&v.seconds?v.seconds*1000:0;
async function pendentes(){try{const l=(await lista('pedidos')).filter(p=>p.status==='pendente');PEND=l.length;return l}catch(e){return []}}
const dur=s=>{s=Math.round(s||0);if(s<60)return s?'menos de 1 min':'0 min';const m=Math.round(s/60);if(m<60)return m+' min';const h=Math.floor(m/60),r=m%60;return h+' h'+(r?' '+r+' min':'')};
const quando=t=>{if(!t)return 'nunca';const d=(Date.now()-t)/1000;if(d<240)return 'online agora';if(d<3600)return 'há '+Math.round(d/60)+' min';if(d<86400)return 'há '+Math.round(d/3600)+' h';const n=Math.round(d/86400);return n===1?'ontem':'há '+n+' dias'};
const data=t=>t?new Date(t).toLocaleDateString('pt-BR'):'';
let MOD={};
let MODARGS={msg:'',foco:''},modBusy=false;
async function modPanel(msg,foco){MODARGS={msg:msg||'',foco:foco||''};if(location.hash!=='#mod')location.hash='#mod';else modFill()}
const modHtml=()=>`<div class="modpg"><p class="small modsub">${esc(T('Área só sua. Ninguém mais vê esta aba.'))}</p><div id="lmod"><p class="small">${esc(T('Carregando…'))}</p></div></div>`;
async function modFill(){if(modBusy)return;modBusy=true;const {msg,foco}=MODARGS;MODARGS={msg:'',foco:''};
 try{const [u,a,p,c,nm,sd]=await Promise.allSettled([lista('uso'),lista('acesso'),lista('pedidos'),F.getDoc(F.doc(fs,'config/geral')),F.getDoc(F.doc(fs,'nomes/_teste')),lista('saidas')]);
 const regrasVelhas=[u,p,c,nm,sd].some(x=>x.status==='rejected'&&/permission/.test((x.reason&&x.reason.code)||''));
 if(c.status==='fulfilled')AVISO=c.value.exists()&&c.value.data().aviso||'';
 MOD={uso:u.status==='fulfilled'?u.value:[],acesso:a.status==='fulfilled'?a.value:[],pedidos:p.status==='fulfilled'?p.value:[],saidas:sd.status==='fulfilled'?sd.value:[],regrasVelhas,foco,msg};
 for(const x of [...MOD.acesso,...MOD.pedidos])x.h=await hashMail(x.email);for(const x of MOD.uso)if(!x.h&&x.email)x.h=await hashMail(x.email);
 const el=document.getElementById('lmod');if(!el)return;
 if(a.status==='rejected'){el.innerHTML=`<p class="err">${esc(T('Não foi possível carregar. Verifique a conexão.'))}</p>`;return}
 drawMod();fetchTextos()}finally{modBusy=false}}
function drawMod(){const el=document.getElementById('lmod');if(!el)return;const {uso,acesso,pedidos,regrasVelhas,foco,msg}=MOD,now=Date.now();
 /* o painel mostra só: @usuário, se tem acesso e o tempo de uso na semana. Nada de e-mail, nome, país ou idade. */
 const pend=pedidos.filter(x=>x.status==='pendente').sort((x,y)=>ms(y.quando)-ms(x.quando));PEND=pend.length;
 const lib=new Map(acesso.map(x=>[x.h,x])),ped=new Map(pedidos.map(x=>[x.h,x]));
 const arroba=x=>x&&x.user?'@'+x.user:null;
 const pess=new Map();uso.forEach(x=>pess.set(x.h||x.id,x));acesso.forEach(x=>{if(!pess.has(x.h))pess.set(x.h,{h:x.h,user:x.user||'',convite:true})});
 const d7=[...Array(7)].map((_,i)=>dia(new Date(now-i*864e5))),d14=[...Array(14)].map((_,i)=>dia(new Date(now-(13-i)*864e5)));
 const s7=x=>d7.reduce((t,k)=>t+((x.dias||{})[k]||0),0);
 const L=[...pess.values()].sort((x,y)=>s7(y)-s7(x));
 const t7=uso.reduce((t,x)=>t+s7(x),0);
 const tot=d14.map(k=>uso.reduce((t,x)=>t+((x.dias||{})[k]||0),0)),mx=Math.max(1,...tot);
 const fc=foco?(foco.startsWith('u:')?pedidos.find(x=>x.uid===foco.slice(2)):pedidos.find(x=>String(x.email).toLowerCase()===foco.toLowerCase()))||null:null;
 const quem=x=>esc(arroba(x)||T('sem nome de usuário ainda'));
 let h='';
 if(msg)h+=`<p class="small"><b>${esc(T(msg))}</b></p>`;
 if(foco){h+=fc?`<div class="foco"><b data-noi18n>${quem(fc)}</b>${lib.has(fc.h)?`<p>${esc(T('Já tem a Biblioteca e a Confissão liberadas.'))}</p>`:`<p>${esc(T('Pediu acesso à Biblioteca e à Confissão.'))}</p><div class="row"><button class="pri" data-lp="aprovar" data-e="${esc(fc.email)}" data-u="${esc(fc.user||'')}">${esc(T('Aprovar'))}</button>${fc.status==='pendente'?`<button data-lp="recusar" data-e="${esc(fc.email)}">${esc(T('Recusar'))}</button>`:''}</div>`}</div>`:`<div class="foco"><p>${esc(T('Esse pedido já foi resolvido.'))}</p></div>`}
 if(regrasVelhas)h+=`<div class="alerta"><b>${esc(T('Falta um passo: atualizar as regras do Firebase.'))}</b><p class="small">${esc(T('As regras mudaram com as novidades do app. Sem atualizar, o nome de usuário pode se repetir e alguns recursos novos não funcionam.'))}</p><div class="row"><button class="pri" data-lp="cpregras">${esc(T('Copiar regras'))}</button><a class="btn" href="https://console.firebase.google.com/project/${esc(CFG.projectId)}/firestore/databases/-default-/rules" target="_blank" rel="noopener">${esc(T('Abrir o Firebase'))}</a></div></div>`;
 h+=`<h3>${esc(T('Pedidos de acesso'))} (${pend.length})</h3>`+(pend.length?pend.map(x=>`<div class="ps"><div class="nm" data-noi18n>${quem(x)}</div><div class="ds">${esc(T('Pediu'))} ${esc(quando(ms(x.quando)).replace('online agora','agora'))}</div><div class="row"><button class="pri" data-lp="aprovar" data-e="${esc(x.email)}" data-u="${esc(x.user||'')}">${esc(T('Aprovar'))}</button><button data-lp="recusar" data-e="${esc(x.email)}">${esc(T('Recusar'))}</button></div></div>`).join(''):`<p class="small">${esc(T('Nenhum pedido esperando.'))}</p>`);
 h+=`<h3>${esc(T('Resumo'))}</h3><div class="tiles">${[[pess.size,'contas'],[acesso.length,'com acesso'],[dur(t7).replace('menos de 1 min','<1 min'),'de uso na semana']].map(([n,l])=>`<div class="tile"><b>${esc(String(n))}</b><span>${esc(T(l))}</span></div>`).join('')}</div>`;
 h+=`<h3>${esc(T('Minutos de uso por dia'))}</h3><div class="bars" role="img" aria-label="${esc(T('Minutos de uso por dia, últimos 14 dias'))}">${tot.map((v,i)=>`<i class="${v?'':'z'}" style="height:${v?Math.max(4,Math.round(v/mx*100)):2}%" title="${esc(d14[i].slice(8)+'/'+d14[i].slice(5,7)+': '+dur(v))}"></i>`).join('')}</div><div class="bx"><span>${esc(d14[0].slice(8)+'/'+d14[0].slice(5,7))}</span><span>${esc(T('hoje'))}: ${esc(dur(tot[13]))}</span></div>`;
 h+=`<h3>${esc(T('Pessoas'))} (${L.length})</h3>`+L.map(x=>{const ac=lib.get(x.h),pd=ped.get(x.h),em=(ac&&ac.email)||(pd&&pd.email)||'';
  const tag=ac&&ac.mod?['on','moderador']:ac?['on','com acesso']:pd&&pd.status==='pendente'?['wait','pediu acesso']:['','sem acesso'];
  const nome=x.convite&&!x.user?esc(T('convite por e-mail (ainda não entrou)')):quem(x);
  const bt=ac&&ac.mod?'':ac?`<button data-lp="tirar" data-e="${esc(em)}">${esc(T('Tirar acesso'))}</button>`:em?`<button data-lp="aprovar" data-e="${esc(em)}" data-u="${esc(x.user||'')}">${esc(T('Liberar acesso'))}</button>`:'';
  return `<div class="ps"><div class="nm" data-noi18n>${nome}</div><div><span class="tag ${tag[0]}">${esc(T(tag[1]))}</span></div><div class="ds">${esc(T('Esta semana'))}: ${esc(dur(s7(x)))}</div>${bt?`<div class="row">${bt}</div>`:''}</div>`}).join('');
 h+=`<div class="modteste"><h3>${esc(T('Testar como usuário novo'))}</h3><p class="small">${esc(T('Abre o app do zero, como alguém que acabou de chegar: abertura, boas-vindas, trancas e espera. Nada é salvo na nuvem e seus dados voltam ao sair do teste.'))}</p><button class="pri" data-lp="teste-on">${esc(T('Começar o teste'))}</button></div>`;
 {const sd=MOD.saidas||[];if(sd.length){const c={};sd.forEach(x=>{c[x.motivo]=(c[x.motivo]||0)+1});h+=`<h3>${esc(T('Contas apagadas'))} (${sd.length})</h3><p class="small">${esc(T('Motivos informados, sem identificar ninguém.'))}</p>`+Object.entries(c).sort((a,b)=>b[1]-a[1]).map(([m,n])=>`<div class="ps"><div class="nm">${esc(m)}</div><div class="ds">${n} ${n===1?'conta':'contas'}</div></div>`).join('')+sd.filter(x=>x.texto).slice(-5).map(x=>`<p class="small" style="margin:6px 0">“${esc(x.texto)}”</p>`).join('')}}
 h+=`<details><summary>${esc(T('Liberar por e-mail'))}</summary><p class="small">${esc(T('Para quem ainda não pediu. Use o e-mail da conta Google da pessoa.'))}</p><div class="row"><input type="email" id="lpe" placeholder="email@gmail.com" aria-label="${esc(T('E-mail da pessoa'))}" autocomplete="off"><button class="pri" data-lp="add">${esc(T('Liberar'))}</button></div></details>`;
 h+=`<details ${AVISO?'':'open'}><summary>${esc(T('Avisos no seu Gmail'))}: ${esc(T(AVISO?'ligados':'desligados'))}</summary><p class="small">${esc(T('Quando alguém pede acesso, chega um e-mail para você com o @nome de usuário e o botão Aprovar. A pessoa é avisada dentro do app, sem e-mail.'))}</p>
  <div class="row"><input type="url" id="lpurl" placeholder="https://script.google.com/macros/s/…/exec" value="${esc(AVISO||'')}" aria-label="${esc(T('Endereço do aviso'))}"><button class="pri" data-lp="seturl">${esc(T('Salvar'))}</button></div>
  <div class="row" style="margin-top:8px"><button data-lp="cpgs">${esc(T('Copiar código do aviso'))}</button><a class="btn" href="https://script.google.com/home/projects/create" target="_blank" rel="noopener">${esc(T('Abrir o Apps Script'))}</a>${AVISO?`<button data-lp="teste">${esc(T('Enviar e-mail de teste'))}</button>`:''}</div><p id="lpav" class="small"></p></details>`;
 h+=`<details><summary>${esc(T('Regras do Firebase'))}</summary><p class="small">${esc(T('Se o app pedir, copie as regras e cole no Firebase, em Firestore, Regras. Depois toque em Publicar.'))}</p><div class="row"><button data-lp="cpregras">${esc(T('Copiar regras'))}</button><a class="btn" href="https://console.firebase.google.com/project/${esc(CFG.projectId)}/firestore/databases/-default-/rules" target="_blank" rel="noopener">${esc(T('Abrir o Firebase'))}</a></div></details>`;
 h+=`<p class="small" style="margin-top:16px">${esc(T('O painel mostra só o nome de usuário, se a pessoa tem acesso e o tempo de uso na semana. E-mail, nome, idade e tudo o que ela reza, estuda ou confessa continuam só dela.'))}</p>`;
 el.innerHTML=h;bindLp(el);if(fc){const f=el.querySelector('.foco');if(f)f.scrollIntoView({block:'center'})}}
let TXT={};
async function fetchTextos(){const base=location.origin+location.pathname.replace(/index\.html$/,'');
 try{const [r,g]=await Promise.all([ofetch('firestore.rules',{cache:'no-cache'}).then(x=>x.text()),ofetch('ferramentas/aviso.gs',{cache:'no-cache'}).then(x=>x.text())]);
  TXT={regras:r.replace(/SEU_EMAIL/g,myMail()),gs:g.replace("'SEU_EMAIL'","'"+myMail()+"'").replace("'ENDERECO_DO_APP'","'"+base+"'").replace("'CHAVE_FIREBASE'","'"+CFG.apiKey+"'")}}catch(e){}}
async function copiar(t){if(!t)return false;try{await navigator.clipboard.writeText(t);return true}catch(e){}
 try{const a=document.createElement('textarea');a.value=t;a.style.position='fixed';a.style.opacity='0';document.body.appendChild(a);a.select();const ok=document.execCommand('copy');a.remove();return ok}catch(e){return false}}
/* ----- apagar a conta: aviso, motivo e confirmação escrita ----- */
const MOTIVOS=['Não uso mais o app','Não encontrei o que procurava','O app tem problemas','Prefiro outro app','Questão de privacidade','Outro motivo'];
let APG={motivo:''};
function apagarPanel(msg){APG={motivo:''};panel(`<h2>${esc(T('Apagar minha conta'))}</h2>
 <div class="alerta1"><b>${esc(T('Isto não pode ser desfeito.'))}</b><span>${esc(T('Serão apagados para sempre: seu perfil, seu @nome de usuário, seu progresso, marcadores e citações, sua rotina e orações, a confissão guardada neste celular e o seu acesso à Biblioteca e à Confissão.'))}</span></div>
 <p class="small">${esc(T('Antes, se quiser, baixe uma cópia em Você, Conta, Baixar cópia dos meus dados.'))}</p>
 <h3>${esc(T('Por que você está saindo?'))}</h3><div class="apg-mot" role="radiogroup">${MOTIVOS.map(m=>`<button role="radio" aria-checked="false" data-lp="apgmot" data-m="${esc(m)}">${esc(T(m))}</button>`).join('')}</div>
 <textarea id="apgtx" maxlength="200" placeholder="${esc(T('Quer contar mais? (opcional)'))}" aria-label="${esc(T('Comentário'))}"></textarea>
 <p class="small">${esc(T('O motivo é guardado sem o seu nome nem e-mail, só para melhorar o Lumen.'))}</p>
 <label class="oblab" for="apgok">${esc(T('Para confirmar, escreva APAGAR'))}</label><input id="apgok" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="APAGAR">
 <p class="err" id="apgmsg" role="alert">${esc(T(msg||''))}</p>
 <div class="row"><button class="apg-btn" data-lp="apgo" disabled>${esc(T('Apagar para sempre'))}</button><button data-lp="close">${esc(T('Cancelar'))}</button></div>`);
 const ok=document.getElementById('apgok'),bt=document.querySelector('[data-lp=apgo]');ok.oninput=()=>{bt.disabled=ok.value.trim().toUpperCase()!=='APAGAR'||!APG.motivo}}
async function apagarConta(b){const say=t=>{const m=document.getElementById('apgmsg');if(m)m.textContent=T(t)};
 if(document.getElementById('apgok').value.trim().toUpperCase()!=='APAGAR'||!APG.motivo){say('Escolha um motivo e escreva APAGAR.');return}
 if(isMod&&!TESTE){say('A conta do moderador não pode ser apagada pelo app.');return}
 b.disabled=true;b.textContent=T('Apagando…');const tx=(document.getElementById('apgtx').value||'').trim().slice(0,200);
 const limpaLocal=async()=>{Object.keys(localStorage).filter(k=>k.startsWith('abba-')&&!['abba-lang','abba-look'].includes(k)).forEach(k=>localStorage.removeItem(k));localStorage.removeItem('lumen-uid');try{await idb.clear()}catch(e){}};
 if(TESTE){await limpaLocal();closePanel();window.LUMEN_APP&&window.LUMEN_APP.toast(T('No teste, a conta foi apagada só de mentira. Voltando ao moderador…'));setTimeout(testeSai,1600);return}
 try{const tx2=tx&&window.LUMEN_FILTRO&&window.LUMEN_FILTRO.ofensivo(tx)?'':tx;
  await F.setDoc(F.doc(F.collection(fs,'saidas')),{motivo:APG.motivo,texto:tx2,quando:F.serverTimestamp()}).catch(()=>{});
  const em=myMail(),uid=me.uid;
  const data=await F.getDocs(F.collection(fs,`users/${uid}/data`));const dd=[];data.forEach(d=>dd.push(d.id));for(const k of dd)await F.deleteDoc(F.doc(fs,`users/${uid}/data/${k}`));
  const arq=await F.getDocs(F.collection(fs,`users/${uid}/arquivos`));const ids=[];arq.forEach(d=>ids.push(d.id));for(const id of ids)await delText(`users/${uid}/arquivos/${id}`);
  if(PERF.user)await F.deleteDoc(F.doc(fs,'nomes/'+PERF.user)).catch(()=>{});
  await F.deleteDoc(F.doc(fs,'uso/'+uid)).catch(()=>{});await F.deleteDoc(F.doc(fs,'pedidos/'+em)).catch(()=>{});await F.deleteDoc(F.doc(fs,'acesso/'+em)).catch(()=>{});
  usoRef=null;
  const cu=auth.currentUser||me;try{await A.deleteUser(cu)}catch(e){if(/recent-login/.test((e&&e.code)||'')){const prov=new A.GoogleAuthProvider();await A.reauthenticateWithPopup(cu,prov);await A.deleteUser(cu)}else throw e}
  await limpaLocal();sessionStorage.setItem('lumen-apagada','1');location.reload()}
 catch(e){b.disabled=false;b.textContent=T('Apagar para sempre');say('Não foi possível terminar ('+((e&&e.code)||'erro')+'). Verifique a conexão e tente de novo.')}}
function instModo(){const u=navigator.userAgent||'',ios=/iphone|ipad|ipod/i.test(u)||(/Macintosh/.test(u)&&navigator.maxTouchPoints>1);
 if(instalado())return 'instalado';
 if(/Instagram|FBAN|FBAV|FB_IAB|TikTok|musical_ly|Bytedance|Snapchat|Line\/|Pinterest|Twitter/i.test(u))return 'inapp';
 if(ios)return /CriOS|FxiOS|EdgiOS|OPiOS|GSA\//.test(u)?'ios-outro':'ios';
 if(installEvt)return 'nativo';
 if(/SamsungBrowser/i.test(u))return 'samsung';
 return 'android'}
function iosGuide(){const chrome=instModo()==='ios-outro';closePanel();let g=document.getElementById('iosg');if(g)g.remove();
 g=document.createElement('div');g.id='iosg';g.className=chrome?'top':'bot';g.setAttribute('role','dialog');g.setAttribute('aria-modal','true');g.setAttribute('aria-label',T('Como instalar o Lumen no iPhone'));
 const seta=`<div class="ig-seta" aria-hidden="true"><svg viewBox="0 0 40 64"><path d="M20 4v52M6 42l14 16 14-16" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg></div>`;
 const share=`<svg class="ig-sh" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3M7 8l5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>`;
 g.innerHTML=`<div class="ig-card"><p class="ig-k">${esc(T('Instalar no iPhone'))}</p><ol>
  <li class="on"><span class="n">1</span><span>${esc(T('Toque em'))} ${share} <b>${esc(T('Compartilhar'))}</b> ${esc(chrome?T('aqui em cima, ao lado do endereço.'):T('aqui embaixo, na barra do Safari. Se não aparecer, toque em ⋯ primeiro.'))}</span></li>
  <li><span class="n">2</span><span>${esc(T('Role a lista e toque em'))} <b>${esc(T('Adicionar à Tela de Início'))}</b>.</span></li>
  <li><span class="n">3</span><span>${esc(T('Se aparecer "Abrir como App Web", deixe ligado. Toque em'))} <b>${esc(T('Adicionar'))}</b>.</span></li></ol>
  <div class="ig-b"><button class="ig-ok" data-ig="ok">${esc(T('Entendi'))}</button><button class="ig-img" data-ig="img">${esc(T('Ver em imagem'))}</button></div></div>${seta}`;
 document.body.appendChild(g);try{localStorage.setItem('iosg-visto',Date.now())}catch(e){}
 g.addEventListener('click',e=>{const b=e.target.closest('[data-ig]');if(!b&&e.target!==g)return;g.remove();if(b&&b.dataset.ig==='img')installPanel(true)});
 const ok=g.querySelector('.ig-ok');if(ok)ok.focus()}
function iosGuideAuto(){const m=instModo();if(m!=='ios'&&m!=='ios-outro')return;let v=0;try{v=+localStorage.getItem('iosg-visto')||0}catch(e){}if(Date.now()-v<3*864e5)return;setTimeout(()=>{if(!document.getElementById('iosg'))iosGuide()},3400)}
function installPanel(img){const m=instModo();if(!img&&(m==='ios'||m==='ios-outro'))return iosGuide();const ios=/iphone|ipad|ipod/i.test(navigator.userAgent),link=location.origin+location.pathname;
 const guia=`<img class="lguia" src="ajuda/instalar-${ios?'iphone':'android'}.jpg" alt="${esc(T('Passo a passo para instalar o Lumen'))}"><p class="small"><a href="ajuda/instalar-android.jpg" target="_blank" rel="noopener">${esc(T('Passo a passo no Android'))}</a> · <a href="ajuda/instalar-iphone.jpg" target="_blank" rel="noopener">${esc(T('no iPhone'))}</a></p>`;
 const copiar=`<button class="pri" data-lp="cplink" data-u="${esc(link)}">${esc(T('Copiar o link'))}</button>`;
 const corpo={
  instalado:`<p>${esc(T('O Lumen já está instalado neste aparelho.'))}</p>`,
  nativo:`<p>${esc(T('Toque no botão para colocar o Lumen na tela inicial.'))}</p><button class="pri" data-lp="install">${esc(T('Instalar o Lumen'))}</button>`,
  inapp:`<p><b>${esc(T('Você está no navegador de outro app (Instagram, Facebook ou TikTok), e ele não deixa instalar.'))}</b></p><ol><li>${esc(T('Toque nos três pontinhos, no canto da tela.'))}</li><li>${esc(ios?T('Escolha Abrir no Safari.'):T('Escolha Abrir no Chrome (ou no navegador).'))}</li><li>${esc(T('Lá, volte aqui e toque em Instalar.'))}</li></ol><p class="small">${esc(T('Se não achar a opção, copie o link e cole no navegador:'))}</p>${copiar}`,
  'ios-outro':`<ol><li>${esc(T('Toque em Compartilhar (o quadrado com a seta para cima, ao lado do endereço).'))}</li><li>${esc(T('Escolha Adicionar à Tela de Início e toque em Adicionar.'))}</li></ol><p class="small">${esc(T('Se a opção não aparecer, atualize o navegador ou abra o link no Safari:'))}</p>${copiar}`,
  ios:`<ol><li>${esc(T('Toque em Compartilhar (o quadrado com a seta para cima). Se não aparecer, toque em ⋯ primeiro.'))}</li><li>${esc(T('Escolha Adicionar à Tela de Início e toque em Adicionar.'))}</li></ol>`,
  samsung:`<ol><li>${esc(T('Toque no menu (as três linhas, embaixo à direita).'))}</li><li>${esc(T('Escolha Adicionar página a e depois Tela inicial.'))}</li></ol>`,
  android:`<ol><li>${esc(T('Toque no menu de três pontos, no canto de cima.'))}</li><li>${esc(T('Escolha Instalar app ou Adicionar à tela inicial.'))}</li></ol><p class="small">${esc(T('Se a opção não aparecer, abra este link no Chrome.'))}</p>`}[m];
 panel(`<h2>${esc(T('Instalar no celular'))}</h2>${corpo}${m==='instalado'||m==='nativo'?'':guia}<p class="small">${esc(T('Instalado, o Lumen abre em tela cheia, com ícone próprio, e funciona sem internet depois da primeira vez.'))}</p>`)}
function importPanel(msg){panel(`<h2>${esc(T('Importar dados'))}</h2><p>${esc(T('Escolha o arquivo .json com os seus dados (por exemplo, o que veio do Lumen antigo). O que estiver no arquivo substitui o que está no app.'))}</p><input type="file" id="lpf" accept=".json,application/json" aria-label="${esc(T('Arquivo de dados'))}"><p id="lpm" class="small">${esc(T(msg||''))}</p>`);
 document.getElementById('lpf').onchange=e=>doImport(e.target.files[0])}
async function doImport(f){const m=document.getElementById('lpm'),say=t=>{if(m)m.textContent=T(t)};if(!f)return;
 let j;try{j=JSON.parse(await f.text())}catch(e){say('Este arquivo não é um arquivo de dados do Lumen.');return}
 if(!j||j.tipo!=='lumen-dados'||typeof j.dados!=='object'){say('Este arquivo não é um arquivo de dados do Lumen.');return}
 try{say('Importando seus dados…');
  for(const k of KEYS){if(k==='con'&&j.dados.con&&typeof j.dados.con==='object'){localStorage.setItem('abba-con',JSON.stringify(j.dados.con));continue}if(j.dados[k]&&typeof j.dados[k]==='object'){await F.setDoc(F.doc(fs,`users/${me.uid}/data/${k}`),{j:JSON.stringify(j.dados[k]),t:Date.now()});localStorage.setItem('abba-'+k,JSON.stringify(j.dados[k]))}}
  const arq=j.arquivos||{};for(const id of Object.keys(arq)){const a=arq[id];if(a&&typeof a.text==='string')await putText(`users/${me.uid}/arquivos/${id}`,a.text,{type:a.type||'text/markdown',name:a.name||''})}
  if(isMod&&typeof j.chave==='string'&&j.chave.length>20){await F.setDoc(F.doc(fs,'livros/_chave'),{k:j.chave},{merge:true});bookKey=null;keyDoc=null}
  if(isMod&&typeof j.chavePrivada==='string'&&j.chavePrivada.length>200){await F.setDoc(F.doc(fs,'livros/_chave'),{p:j.chavePrivada},{merge:true});bookPriv=null;keyDoc=null}
  const liv=j.livros||{};if(isMod){for(const fn of Object.keys(liv)){if(!/^[\w.-]+\.(md|json)$/.test(fn)||fn==='index.json')continue;say(T('Enviando livro')+' '+fn+'…');await putText('livros/'+fn,String(liv[fn]),{})}}
  say('Pronto. Abrindo o app com os dados importados…');setTimeout(()=>location.reload(),900)}
 catch(e){say('A importação parou no meio ('+((e&&e.code)||'erro')+'). Verifique a conexão e tente de novo.')}}
async function doExport(){try{const dados={};try{const c=localStorage.getItem('abba-con');if(c)dados.con=JSON.parse(c)}catch(e){}for(const k of KEYS){if(k==='con')continue;const s=await F.getDoc(F.doc(fs,`users/${me.uid}/data/${k}`));if(s.exists())try{dados[k]=JSON.parse(s.data().j)}catch(e){}}
 const arquivos={};const q=await F.getDocs(F.collection(fs,`users/${me.uid}/arquivos`));const ids=[];q.forEach(d=>{if(!d.data().local)ids.push(d.id)});
 for(const id of ids){const r=await getText(`users/${me.uid}/arquivos/${id}`);if(r&&r.text!=null)arquivos[id]={type:r.meta.type,name:r.meta.name,text:r.text}}
 const bl=new Blob([JSON.stringify({tipo:'lumen-dados',v:1,data:new Date().toISOString(),email:me.email,dados,arquivos})],{type:'application/json'});
 const a=document.createElement('a');a.href=URL.createObjectURL(bl);a.download='lumen-meus-dados-'+new Date().toISOString().slice(0,10)+'.json';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000)}
 catch(e){window.LUMEN_APP&&window.LUMEN_APP.toast(T('Não foi possível gerar a cópia. Verifique a conexão.'))}}
async function aprovar(e,user){await F.setDoc(F.doc(fs,'acesso/'+e),{mod:false,email:e,user:user||'',add:dia()});
 try{await F.deleteDoc(F.doc(fs,'pedidos/'+e))}catch(x){}
 return false}
async function pact(k,b){const toast=t=>window.LUMEN_APP&&window.LUMEN_APP.toast(T(t)),say=t=>{const p=document.getElementById('lpav');if(p)p.textContent=T(t)};
 if(k==='close')return closePanel();
 if(k==='apgmot'){APG.motivo=b.dataset.m;document.querySelectorAll('.apg-mot button').forEach(x=>{const on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-checked',on)});const ok=document.getElementById('apgok'),bt=document.querySelector('[data-lp=apgo]');if(bt)bt.disabled=ok.value.trim().toUpperCase()!=='APAGAR';return}
 if(k==='apgo')return apagarConta(b);
 if(k==='teste-on'){if(b.dataset.ok!=='1'){b.dataset.ok='1';b.textContent=T('Toque de novo para começar');return}return testeEntra()}
 if(k==='aprovar'){const e=b.dataset.e;b.disabled=true;try{const r=await aprovar(e,b.dataset.u);MOD.foco='';await modPanel(r?'Aprovado. A pessoa recebeu um e-mail avisando.':'Aprovado. A Biblioteca e a Confissão já abrem para essa pessoa.')}catch(x){b.disabled=false;toast('Não foi possível aprovar. Verifique a conexão.')}return}
 if(k==='recusar'){const e=b.dataset.e;if(b.dataset.ok!=='1'){b.dataset.ok='1';b.textContent=T('Confirmar recusa');return}try{await F.updateDoc(F.doc(fs,'pedidos/'+e),{status:'recusado'});await modPanel('Pedido recusado.')}catch(x){toast('Não foi possível recusar. Verifique a conexão.')}return}
 if(k==='tirar'){const e=b.dataset.e;if(b.dataset.ok!=='1'){b.dataset.ok='1';b.textContent=T('Confirmar');return}try{await F.deleteDoc(F.doc(fs,'acesso/'+e));await modPanel('Acesso retirado.')}catch(x){toast('Não foi possível retirar. Verifique a conexão.')}return}
 if(k==='add'){const e=(document.getElementById('lpe').value||'').trim().toLowerCase();if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)){toast('Escreva um e-mail válido.');return}
  try{await aprovar(e,'');await modPanel('Acesso liberado para '+e+'.')}catch(x){toast('Não foi possível salvar. Verifique a conexão.')}return}
 if(k==='cpregras'){if(!TXT.regras)await fetchTextos();toast(await copiar(TXT.regras)?'Regras copiadas. Agora cole no Firebase.':'Não foi possível copiar.');return}
 if(k==='cpgs'){if(!TXT.gs)await fetchTextos();toast(await copiar(TXT.gs)?'Código copiado. Agora cole no Apps Script.':'Não foi possível copiar.');return}
 if(k==='seturl'){const u=(document.getElementById('lpurl').value||'').trim();if(u&&!/^https:\/\/script\.google(usercontent)?\.com\//.test(u)){say('O endereço precisa começar com https://script.google.com/');return}
  try{await F.setDoc(F.doc(fs,'config/geral'),{aviso:u},{merge:true});AVISO=u;if(!u){await modPanel('Avisos desligados.');return}say('Salvo. Enviando um e-mail de teste…');const r=await aviso('teste');
   await modPanel(r===true?'Avisos ligados. Chegou um e-mail de teste no seu Gmail.':r===null?'Avisos salvos. Veja se chegou um e-mail de teste no seu Gmail.':'Salvo, mas o teste falhou. Confira se o Apps Script foi publicado para Qualquer pessoa.')}
  catch(x){say('Não foi possível salvar. Atualize as regras do Firebase primeiro.')}return}
 if(k==='teste'){say('Enviando…');const r=await aviso('teste');say(r===true?'Enviado. Veja o seu Gmail.':r===null?'Enviado. Veja se chegou no seu Gmail.':'O teste falhou. Confira se o Apps Script foi publicado para Qualquer pessoa.');return}
 if(k==='cplink'){const u=b.dataset.u;try{await navigator.clipboard.writeText(u);b.textContent=T('Link copiado')}catch(e){prompt(T('Copie o link:'),u)}return}
 if(k==='install'){if(installEvt){installEvt.prompt();try{await installEvt.userChoice}catch(e){}installEvt=null}closePanel();return}
}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvt=e});
window.addEventListener('appinstalled',()=>{installEvt=null;const b=document.getElementById('instb');if(b)b.remove()});
window.LUMEN={
 inst:()=>instModo(),
 libOk:()=>libAccess||isMod,
 esperaLiga,
 perfil:o=>{Object.assign(PERF,o);if(TESTE)return;if(usoRef&&o.user)F.setDoc(usoRef,{user:o.user},{merge:true}).catch(()=>{})},
 conta:()=>me?{nome:me.displayName||'',email:me.email||''}:null,
 claimUser:async(u,old)=>{if(TESTE)return 'ok';try{const ref=F.doc(fs,'nomes/'+u);const s=await timeout(F.getDoc(ref),6000);if(s.exists()&&s.data().uid!==me.uid)return 'taken';
   if(!s.exists())await timeout(F.setDoc(ref,{uid:me.uid,t:Date.now()}),6000);
   if(old&&old!==u)F.deleteDoc(F.doc(fs,'nomes/'+old)).catch(()=>{});return 'ok'}
  catch(e){if(/permission/.test((e&&e.code)||''))return 'ok';return 'offline'}},
 lockHtml,
 voceHtml:()=>me?`<div class="sec lacct"><h3>${esc('Conta')}</h3><p class="small">${esc('Conectado como')} <b data-noi18n>${esc(me.email)}</b>${isMod?' · '+esc('moderador'):''}</p>
  <div class="row"><button data-a="lumen" data-id="instalar">Instalar no celular</button><button data-a="lumen" data-id="importar">Importar dados</button><button data-a="lumen" data-id="exportar">Baixar cópia dos meus dados</button><button data-a="lumen" data-id="sair">Sair da conta</button></div>
  <p class="small" style="margin-top:10px">${esc('O Lumen registra quando e por quanto tempo você usa o app. O que você reza, confessa ou anota fica só com você.')}</p>${isMod?'':`<button class="apg-link" data-a="lumen" data-id="apagar">${esc('Apagar minha conta')}</button>`}</div>`:'',
 isMod:()=>isMod&&!TESTE,
 modHtml,modFill,
 act:(id,b)=>{if(id==='apagar')return apagarPanel();if(id==='painel'||id==='acesso')return modPanel();if(id==='pedir')return pedir(b);if(id==='instalar')return installPanel();if(id==='importar')return importPanel();if(id==='exportar')return doExport();
  if(id==='sair'){if(b&&b.dataset.ok!=='1'){b.dataset.ok='1';b.textContent=T('Toque de novo para sair');return}usoFlush(true);A.signOut(auth).then(()=>location.reload())}}
};

/* ---------- funcionar sem internet ---------- */
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'))navigator.serviceWorker.register('sw.js').catch(()=>{});
start();
