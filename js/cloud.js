/* Lumen: nuvem própria. Login com Google e dados no Firebase (Firestore).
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
let APAGANDO=false;
let ESPERA=false;
let A,F,auth,fs,me=null,isMod=false,libAccess=false,pedido=null,PEND=0,AVISO=null,booted=false,installEvt=null;
const TESTE=sessionStorage.getItem('lumen-teste')==='1';
/* se o app foi fechado no meio de um teste, devolve os dados do moderador */
if(!TESTE){try{const b=localStorage.getItem('lumen-bkp');if(b){const o=JSON.parse(b);Object.keys(localStorage).filter(k=>k.startsWith('abba-')).forEach(k=>localStorage.removeItem(k));Object.entries(o).forEach(([k,v])=>localStorage.setItem(k,v));localStorage.removeItem('lumen-bkp')}}catch(e){}}
const H0=location.hash,APROV=(H0.match(/^#aprovar=([^&]+)/)||[])[1],MODH=/^#moderador/.test(H0);
if(APROV||MODH)history.replaceState(null,'',location.pathname+location.search);

/* ---------- aparência da tela de entrada ---------- */
(function(){try{const lk=JSON.parse(localStorage.getItem('abba-look')||'{}');const m=!lk.mode?'dark':lk.mode==='auto'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):lk.mode==='black'?'dark':lk.mode; /* Preto é o padrão; no Natal, a noite é de todos */document.documentElement.setAttribute('data-theme',window.LUMEN_NOEL&&window.LUMEN_NOEL()?'dark':m)}catch(e){}})();
const st=document.createElement('style');st.textContent=`
#lgate{--e-bg:#fffdf9;--e-ink:#1f1a14;--e-lap:#a8834a;--e-gold:#a8834a;--e-gl:#e6cc98;--e-mute:#6b6257;--e-line:#ece4d4;--e-card:#ffffff;--e-cruz0:#a8834a;--e-cruz1:#7a5a2c;--e-corpo:#231b13;--e-raio:#cea050;--e-rec:#c9a46a;--e-glow:rgba(206,160,80,.45);--e-ease:cubic-bezier(.4,0,.2,1);position:fixed;inset:0;z-index:9999;background:radial-gradient(90% 55% at 50% 28%,color-mix(in srgb,var(--e-gl) 22%,var(--e-bg)) 0,var(--e-bg) 70%);color:var(--e-ink);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;text-align:center;font-family:"Figtree",system-ui,sans-serif;overflow:auto}
#lgate .gbtn{--e-ink:#1f1a14}
:root[data-theme=dark] #lgate .gbtn{--e-ink:#fbfbfd}
:root[data-theme=dark] #lgate{--e-corpo:#ffffff;--e-cruz0:#a9abb4;--e-cruz1:#55575f;--e-raio:#ffffff;--e-rec:#26272c;--e-glow:rgba(255,255,255,.55);--e-gl:#ffffff;--e-bg:#050506;--e-ink:#fbfbfd;--e-lap:#ffffff;--e-gold:#d8b76c;--e-mute:#a1a1a8;--e-line:#27272b;--e-card:#121214}
html.natal #lgate{--e-bg:#f6f0e2;--e-card:#fffbf1;--e-line:#e6d9bd;--e-gold:#a5822b}
html.noel[data-theme=dark] #lgate{--e-bg:#070d24;--e-gl:#8fa8ef;--e-card:#131e47;--e-line:#33417a;--e-mute:#b3bee0;--e-lap:#ffe3a0;--e-gold:#f3cf7a;--e-rec:#26305c}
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
/* abertura · Crucifixo de luz: a cruz se ergue, o Cristo aparece e a luz se acende; o nome, a frase, os santos e o botão vêm juntos logo depois (≈2,2 s).
   Depois vira a tela de carregamento: enquanto o app abre (.carrega), a luz respira. */
#lgate .lx{position:static;width:100%;max-width:400px;display:flex;flex-direction:column;align-items:center}
#lgate .lstage{position:relative;width:168px;height:168px;margin-bottom:6px}
:root[data-theme=dark] #lgate{background:radial-gradient(85% 50% at 50% 27%,#141417 0,#050506 72%)}
#lgate .lstage svg,#lgate .sun svg{position:relative;width:100%;height:100%;overflow:visible}
#lgate .lhalo{position:absolute;inset:-52px;border-radius:50%;background:radial-gradient(circle at 50% 33%,color-mix(in srgb,var(--e-gl) 34%,transparent) 0,color-mix(in srgb,var(--e-gl) 10%,transparent) 32%,transparent 66%);animation:lHalo .9s .62s var(--e-ease) both}
#lgate .llogo .lrec{fill:none;stroke:var(--e-rec);stroke-width:.7;stroke-linejoin:round}
#lgate .llogo .lcf{fill:var(--e-corpo)}
#lgate .llogo .lcab{fill:var(--e-corpo);stroke:var(--e-rec);stroke-width:.56}
#lgate .llogo .lcorpo{filter:drop-shadow(0 0 3px var(--e-glow))}
#lgate .lx .lcv{transform-box:fill-box;transform-origin:50% 100%;animation:lBeamV .55s var(--e-ease) both}
#lgate .lx .lch{transform-box:fill-box;transform-origin:50% 50%;animation:lBeamH .45s .3s var(--e-ease) both}
#lgate .lx .lcorpo{animation:lFade .6s .5s var(--e-ease) both}
#lgate .lx .lraios{transform-box:view-box;transform-origin:50px 32.5px;animation:lRaios .9s .62s var(--e-ease) both}
#lgate .lname{font-family:"Newsreader",Georgia,serif;font-weight:400;font-size:58px;margin:0;line-height:1;color:var(--e-ink);animation:lNome .6s 1.05s var(--e-ease) both}
#lgate .lrule{height:1px;margin:12px auto 4px;background:var(--e-line);width:120px;animation:lFade .4s 1.25s var(--e-ease) both}
#lgate .l20{display:inline-flex;align-items:center;gap:8px;margin:2px auto 10px;padding:7px 14px;border-radius:99px;border:1px solid color-mix(in srgb,var(--e-ink) 28%,transparent);font:600 13px/1 Figtree,system-ui,sans-serif;letter-spacing:.02em;color:var(--e-ink);position:relative;overflow:hidden;animation:lRise .5s 1.1s var(--e-ease) both;--dy:6px}#lgate .l20 b{font-weight:700}#lgate .l20 i{width:7px;height:7px;border-radius:50%;background:currentColor;box-shadow:0 0 0 0 currentColor;animation:l20p 2.4s 1.6s ease-out infinite}#lgate .l20::after{content:"";position:absolute;inset:0;background:linear-gradient(105deg,transparent 30%,color-mix(in srgb,var(--e-ink) 22%,transparent) 50%,transparent 70%);transform:translateX(-120%);animation:l20b 3.2s 1.8s ease-in-out infinite}@keyframes l20p{0%{box-shadow:0 0 0 0 color-mix(in srgb,currentColor 55%,transparent)}70%,100%{box-shadow:0 0 0 9px transparent}}@keyframes l20b{0%{transform:translateX(-120%)}55%,100%{transform:translateX(120%)}}@media (prefers-reduced-motion:reduce){#lgate .l20,#lgate .l20 i,#lgate .l20::after{animation:none}}
#lgate .ltag{font-family:"Newsreader",Georgia,serif;font-style:italic;font-size:19px;color:var(--e-mute);margin:4px 0 0;animation:lRise .5s 1.3s var(--e-ease) both;--dy:6px}
#lgate .lsaints{display:flex;justify-content:center;align-items:flex-end;gap:2px;margin:16px 0 2px;height:64px;animation:lRise .5s 1.4s var(--e-ease) both;--dy:6px}
#lgate .lsaints .px{width:46px;height:auto;animation:bob 1.6s steps(2) 2.2s infinite;animation-delay:calc(2.2s + var(--i)*.2s)}
#lgate .lact{width:100%;animation:lRise .5s 1.6s var(--e-ease) both}
@media (max-height:700px){#lgate .lstage{width:124px;height:124px}#lgate .lname{font-size:48px}#lgate .lsaints{height:52px;margin-top:10px}#lgate .lsaints .px{width:38px}}
@media (max-height:600px){#lgate .lsaints{display:none}}
#lgate .lfala{margin:6px 0 0;font-size:14px;color:var(--e-mute);font-weight:600;animation:lFade .4s 1.55s both;min-height:1.2em}
#lgate .vnome{width:100%;min-height:48px;border-radius:14px;border:1px solid var(--e-line);background:var(--e-card);color:var(--e-ink);font:400 16px Figtree,system-ui,sans-serif;padding:0 16px;box-sizing:border-box}
#lgate .vnome:focus-visible{outline:2px solid var(--e-lap);outline-offset:2px}
#lgate .lnote{font-size:13px}#lgate .lnote a{color:inherit;text-decoration:underline;display:inline-block;padding:6px 0}
#lgate .linst{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:48px;margin-top:6px;border-radius:99px;border:1.5px solid var(--e-lap);background:transparent;color:var(--e-lap);font:600 15px "Figtree",system-ui,sans-serif;cursor:pointer}
#lgate .linst svg{width:18px;height:18px}
#lgate .linst:active{transform:scale(.98)}
#lgate .llang{position:absolute;top:calc(14px + env(safe-area-inset-top));left:14px;display:flex;gap:4px;z-index:3;animation:lFade .4s 1.65s both}
#lgate .llang button,#lgate .lskip{min-height:40px;padding:6px 14px;border-radius:99px;border:1px solid var(--e-line);background:transparent;color:var(--e-ink);font-size:14px;cursor:pointer}
#lgate .llang button[aria-pressed=true]{background:var(--e-ink);color:var(--e-bg);border-color:var(--e-ink)}
#lgate .lskip{position:absolute;top:calc(14px + env(safe-area-inset-top));right:14px;z-index:3;animation:lOut .3s 2.1s both}
#lgate .lx.done *,#lgate .lx.done{animation-delay:0s!important;animation-duration:.01s!important}
#lgate .lx.done .lsaints .px{animation:bob 1.6s steps(2) infinite!important}
#lgate .lx.done.carrega .lraios{animation:lResp 2.6s ease-in-out infinite alternate!important}
#lgate .lx.done.carrega .lhalo{animation:lRespH 2.6s ease-in-out infinite alternate!important}
#lgate .lnota{font-size:13px;margin:4px 0 0;animation:lFade .4s both}
@keyframes lBeamV{from{transform:scaleY(0);opacity:.3}to{transform:scaleY(1);opacity:1}}
@keyframes lBeamH{from{transform:scaleX(0);opacity:.3}to{transform:scaleX(1);opacity:1}}
@keyframes lHalo{from{transform:scale(.7);opacity:0}to{transform:scale(1);opacity:1}}
@keyframes lRaios{from{opacity:0;transform:scale(.55) rotate(-8deg)}to{opacity:1;transform:none}}
@keyframes lNome{from{opacity:0;transform:translateY(10px);filter:blur(3px)}to{opacity:1;transform:none;filter:none}}
@keyframes lResp{from{opacity:.6;transform:scale(.97)}to{opacity:1;transform:scale(1.02)}}
@keyframes lRespH{from{opacity:.5;transform:scale(.94)}to{opacity:1;transform:scale(1.04)}}
@keyframes lFade{from{opacity:0}to{opacity:1}}
@keyframes lRise{from{opacity:0;transform:translateY(var(--dy,10px))}to{opacity:1;transform:none}}
@keyframes lOut{to{opacity:0;visibility:hidden}}
@media (prefers-reduced-motion:reduce){#lgate .lx *,#lgate .lx{animation-delay:0s!important;animation-duration:.01s!important}#lgate .lx.done.carrega :is(.lraios,.lhalo){animation:none!important}}
/* ===== abertura de Natal (23/12 a 10/01): o plano-sequência de js/belem.js, com os textos por cima ===== */
:root #lgate.noite{--e-bg:#03050f;--e-ink:#fbfbfd;--e-lap:#ffffff;--e-mute:#b9bfd6;--e-line:#3a4672;--e-card:#101a3d;--e-gl:#ffffff;background:#02040c;color:#fbfbfd;padding:0;display:block;overflow:hidden}
:root #lgate.noite .gbtn{--e-ink:#fbfbfd}
#lgate .lnat{position:absolute;inset:0;max-width:none;margin:0;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding:0 22px calc(16px + env(safe-area-inset-bottom,0px));overflow:hidden}
#lgate .ncena{position:absolute;inset:0;z-index:0;pointer-events:none}
#lgate .nfilme{position:absolute;inset:0;width:100%;height:100%;display:block;opacity:0;image-rendering:pixelated;transform-origin:50% 56%}
#lgate .nfilme.ok{opacity:1}
#lgate .lnat.vai .nfilme{animation:nPuxa 13s calc(5s - var(--ja,0s)) cubic-bezier(.3,0,.3,1) both}
@keyframes nPuxa{from{transform:none}to{transform:scale(1.045)}}
#lgate .nbar{position:absolute;left:0;right:0;height:7vh;background:#000;z-index:1;pointer-events:none;transform:scaleY(0)}#lgate .nbar.t{top:0;transform-origin:50% 0}#lgate .nbar.b{bottom:0;transform-origin:50% 100%}
#lgate .lnat.vai .nbar{animation:nBar 7.9s calc(0s - var(--ja,0s)) linear both}
@keyframes nBar{0%,88%{transform:none;animation-timing-function:cubic-bezier(.5,0,.2,1)}100%{transform:scaleY(0)}}
#lgate .lnat>*:not(.ncena):not(.nbar):not(.nprof){position:relative;z-index:2}
#lgate .lnat .lskip,#lgate .lnat .llang{position:absolute!important;z-index:3}
#lgate .lnat .llang:has([disabled]){display:none}
#lgate .nprof{position:absolute;z-index:2;left:26px;right:26px;top:44%;margin:0 auto;max-width:20em;font-family:"Newsreader",Georgia,serif;font-size:27px;line-height:1.28;color:#f3f5ff;opacity:0;text-wrap:balance;pointer-events:none}
#lgate .nprof span{display:block;margin-top:12px;font:400 13px "Figtree",system-ui,sans-serif;color:#aab2d0}
#lgate .lnat.vai .nprof{animation:nProf 2.35s calc(.25s - var(--ja,0s)) both}
@keyframes nProf{0%{opacity:0;filter:blur(7px);transform:translateY(6px)}26%{opacity:1;filter:none;transform:none}78%{opacity:1;filter:none}100%{opacity:0;filter:blur(9px);transform:scale(1.05)}}
#lgate .nfeliz{font-family:"Newsreader",Georgia,serif;font-weight:400;font-size:clamp(46px,13.5vw,68px);line-height:1;letter-spacing:-.02em;margin:0;color:#fffaf0;text-shadow:0 0 34px rgba(255,214,130,.45),0 2px 14px rgba(0,0,0,.6)}
#lgate .nvers{font-family:"Newsreader",Georgia,serif;font-style:italic;font-size:17.5px;line-height:1.35;color:#e2e5f2;margin:9px 0 0}
#lgate .nvers span{font-style:normal;font-family:"Figtree",system-ui,sans-serif;font-size:12.5px;color:#aeb6d2;white-space:nowrap}
#lgate .nlumen{display:none}
#lgate .lnat .lslot{width:100%;max-width:420px;margin-top:14px}
#lgate .lnat .lact{margin-top:0}
#lgate .lnat .lact,#lgate .lnat .llang,#lgate .lnat .lskip{animation:none}
#lgate .lnat:not(.vai):not(.done) :is(.nfeliz,.nvers,.lact,.llang){opacity:0}
#lgate .lnat.vai .nfeliz{animation:nNome 1.5s calc(8.35s - var(--ja,0s)) cubic-bezier(.16,1,.3,1) both}
@keyframes nNome{from{opacity:0;filter:blur(12px);letter-spacing:.09em;transform:translateY(10px)}to{opacity:1;filter:none;letter-spacing:-.02em;transform:none}}
#lgate .lnat.vai .nvers{animation:lRise .9s calc(9.1s - var(--ja,0s)) var(--e-ease) both;--dy:8px}
#lgate .lnat.vai .lact{animation:lRise .8s calc(9.6s - var(--ja,0s)) var(--e-ease) both}
#lgate .lnat.vai .llang{animation:lFade .5s calc(9.8s - var(--ja,0s)) both}
#lgate .lnat.vai .lskip{animation:lOut .3s calc(10.2s - var(--ja,0s)) both}
#lgate .lnat.corte .nfilme{animation:lFade .6s both}#lgate .lnat.corte :is(.nfeliz,.nvers,.lact){animation:lRise .6s .1s var(--e-ease) both;--dy:10px}
#lgate .lnat.done .nprof,#lgate .lnat.done .nbar,#lgate .lnat.done .lskip{display:none}
@media (max-height:700px){#lgate .nfeliz{font-size:38px}#lgate .nvers{font-size:15px;margin-top:5px}#lgate .lnat .lslot{margin-top:8px}}
@media (max-height:480px) and (orientation:landscape){#lgate .lnat{padding-left:50%}#lgate .ncena{right:50%;-webkit-mask-image:linear-gradient(90deg,#000 82%,transparent);mask-image:linear-gradient(90deg,#000 82%,transparent)}#lgate .nfeliz{font-size:40px}#lgate .nprof{top:30%}}
@media (min-width:760px) and (min-height:481px){#lgate .nprof{font-size:38px;top:40%}#lgate .nfeliz{font-size:62px}}
@media (prefers-reduced-motion:reduce){#lgate .lnat *{animation:none!important;transition:none!important}}
#iosg{position:fixed;inset:0;z-index:10001;background:rgba(10,12,12,.58);display:flex;flex-direction:column;align-items:center;padding:16px;font-family:"Figtree",system-ui,sans-serif;--ig-card:#ffffff;--ig-ink:#1f1a14;--ig-mute:#6b6257;--ig-acc:#8a6a35;--ig-gold:#c9a46a;animation:igIn .3s cubic-bezier(.4,0,.2,1) both}
:root[data-theme=dark] #iosg{--ig-gold:#ffffff;--ig-card:#121214;--ig-ink:#fbfbfd;--ig-mute:#a8a8af;--ig-acc:#ffffff}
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
const LOGO='<svg class="llogo" viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="lgz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--e-cruz0,#a9abb4)"/><stop offset="1" style="stop-color:var(--e-cruz1,#55575f)"/></linearGradient><radialGradient id="lgr" cx="50" cy="32.5" r="27" gradientUnits="userSpaceOnUse"><stop offset=".25" style="stop-color:var(--e-raio,#fff);stop-opacity:.9"/><stop offset="1" style="stop-color:var(--e-raio,#fff);stop-opacity:0"/></radialGradient></defs><g class="lraios" stroke="url(#lgr)" stroke-linecap="round"><line x1="50.0" y1="23.5" x2="50.0" y2="6.5" stroke-width="0.62"/><line x1="51.6" y1="23.6" x2="53.5" y2="12.8" stroke-width="0.42"/><line x1="53.1" y1="24.0" x2="55.5" y2="17.5" stroke-width="0.42"/><line x1="54.5" y1="24.7" x2="63.0" y2="10.0" stroke-width="0.62"/><line x1="55.8" y1="25.6" x2="62.9" y2="17.2" stroke-width="0.42"/><line x1="56.9" y1="26.7" x2="62.3" y2="22.2" stroke-width="0.42"/><line x1="57.8" y1="28.0" x2="72.5" y2="19.5" stroke-width="0.62"/><line x1="58.5" y1="29.4" x2="68.8" y2="25.7" stroke-width="0.42"/><line x1="58.9" y1="30.9" x2="65.8" y2="29.7" stroke-width="0.42"/><line x1="59.0" y1="32.5" x2="76.0" y2="32.5" stroke-width="0.62"/><line x1="58.9" y1="34.1" x2="69.7" y2="36.0" stroke-width="0.42"/><line x1="58.5" y1="35.6" x2="65.0" y2="38.0" stroke-width="0.42"/><line x1="57.8" y1="37.0" x2="72.5" y2="45.5" stroke-width="0.62"/><line x1="56.9" y1="38.3" x2="65.3" y2="45.4" stroke-width="0.42"/><line x1="55.8" y1="39.4" x2="60.3" y2="44.8" stroke-width="0.42"/><line x1="54.5" y1="40.3" x2="63.0" y2="55.0" stroke-width="0.62"/><line x1="53.1" y1="41.0" x2="56.8" y2="51.3" stroke-width="0.42"/><line x1="51.6" y1="41.4" x2="52.8" y2="48.3" stroke-width="0.42"/><line x1="50.0" y1="41.5" x2="50.0" y2="58.5" stroke-width="0.62"/><line x1="48.4" y1="41.4" x2="46.5" y2="52.2" stroke-width="0.42"/><line x1="46.9" y1="41.0" x2="44.5" y2="47.5" stroke-width="0.42"/><line x1="45.5" y1="40.3" x2="37.0" y2="55.0" stroke-width="0.62"/><line x1="44.2" y1="39.4" x2="37.1" y2="47.8" stroke-width="0.42"/><line x1="43.1" y1="38.3" x2="37.7" y2="42.8" stroke-width="0.42"/><line x1="42.2" y1="37.0" x2="27.5" y2="45.5" stroke-width="0.62"/><line x1="41.5" y1="35.6" x2="31.2" y2="39.3" stroke-width="0.42"/><line x1="41.1" y1="34.1" x2="34.2" y2="35.3" stroke-width="0.42"/><line x1="41.0" y1="32.5" x2="24.0" y2="32.5" stroke-width="0.62"/><line x1="41.1" y1="30.9" x2="30.3" y2="29.0" stroke-width="0.42"/><line x1="41.5" y1="29.4" x2="35.0" y2="27.0" stroke-width="0.42"/><line x1="42.2" y1="28.0" x2="27.5" y2="19.5" stroke-width="0.62"/><line x1="43.1" y1="26.7" x2="34.7" y2="19.6" stroke-width="0.42"/><line x1="44.2" y1="25.6" x2="39.7" y2="20.2" stroke-width="0.42"/><line x1="45.5" y1="24.7" x2="37.0" y2="10.0" stroke-width="0.62"/><line x1="46.9" y1="24.0" x2="43.2" y2="13.7" stroke-width="0.42"/><line x1="48.4" y1="23.6" x2="47.2" y2="16.7" stroke-width="0.42"/></g><rect class="lcv" x="47.6" y="14" width="4.8" height="73" rx="1.2" fill="url(#lgz)"/><rect class="lch" x="28.5" y="28.6" width="43" height="4.6" rx="1.2" fill="url(#lgz)"/><g class="lcorpo"><g class="lrec"><ellipse cx="48.5" cy="34.5" rx="2.8" ry="3.3" transform="rotate(-22 48.5 34.5)"/><path d="M29.6 29.7 C34.6 30.1 40.2 32.2 44.6 35.4 C45.4 36 46.2 36.4 47.2 36.6 L53 36.7 C54 36.5 54.8 36.1 55.6 35.5 C60 32.3 65.5 30.2 70.4 29.8 L70.6 31.8 C65.9 32.5 60.9 35.1 57 38.6 C56.2 39.3 55.6 40.4 55.3 41.6 L53.6 51.6 L47.4 51.8 L45.4 41.5 C45.1 40.3 44.4 39.2 43.6 38.5 C39.6 35.1 34.4 32.5 29.4 31.7 Z"/><path d="M46.6 56.4 C48.8 57.3 51.6 57.5 54.3 56.8 C54.6 60.4 54.2 63.8 53.4 67 C52.8 69.6 52.4 72.8 52.1 75.8 L51.9 79.4 C52.6 80.4 52.9 81.6 52.7 83.2 L48.6 83.2 C48.5 81.8 48.8 80.6 49.6 79.4 C49.1 76.6 48.6 73.6 48 70.8 C47.2 67.2 46.6 62.2 46.6 56.4 Z"/><path d="M46.3 50.9 C49 51.8 52.2 51.7 55 50.6 L55.9 55.6 C55.2 56.2 54.6 56.6 54 56.8 L55.3 60.2 L53.5 60.6 L52.6 57.3 C50.6 57.7 48.4 57.6 46.3 57.1 C46.6 55 46.6 52.9 46.3 50.9 Z"/></g><g class="lcf"><path d="M29.6 29.7 C34.6 30.1 40.2 32.2 44.6 35.4 C45.4 36 46.2 36.4 47.2 36.6 L53 36.7 C54 36.5 54.8 36.1 55.6 35.5 C60 32.3 65.5 30.2 70.4 29.8 L70.6 31.8 C65.9 32.5 60.9 35.1 57 38.6 C56.2 39.3 55.6 40.4 55.3 41.6 L53.6 51.6 L47.4 51.8 L45.4 41.5 C45.1 40.3 44.4 39.2 43.6 38.5 C39.6 35.1 34.4 32.5 29.4 31.7 Z"/><path d="M46.6 56.4 C48.8 57.3 51.6 57.5 54.3 56.8 C54.6 60.4 54.2 63.8 53.4 67 C52.8 69.6 52.4 72.8 52.1 75.8 L51.9 79.4 C52.6 80.4 52.9 81.6 52.7 83.2 L48.6 83.2 C48.5 81.8 48.8 80.6 49.6 79.4 C49.1 76.6 48.6 73.6 48 70.8 C47.2 67.2 46.6 62.2 46.6 56.4 Z"/><path d="M46.3 50.9 C49 51.8 52.2 51.7 55 50.6 L55.9 55.6 C55.2 56.2 54.6 56.6 54 56.8 L55.3 60.2 L53.5 60.6 L52.6 57.3 C50.6 57.7 48.4 57.6 46.3 57.1 C46.6 55 46.6 52.9 46.3 50.9 Z"/></g><g class="lcab"><ellipse cx="48.5" cy="34.5" rx="2.8" ry="3.3" transform="rotate(-22 48.5 34.5)"/></g></g></svg>';
function show(html){if(html==null)return;gate.className='';gate.innerHTML=`<div class="lg"><div class="sun">${LOGO}</div><h1>Lumen</h1>${html}</div>`}
function hideGate(){INTRO.then(()=>{gate.classList.add('fade');setTimeout(()=>{gate.className='off';gate.innerHTML=''},420)})}
const lang0=()=>{try{return JSON.parse(localStorage.getItem('abba-lang'))==='es'?'es':'pt'}catch(e){return 'pt'}};
function saintsHtml(){try{const S=(window.AB&&window.AB.santos)||[];return ['jose','fatima','miguel','aparecida','antonio'].map((id,i)=>{const s=S.find(x=>x.id===id);return s&&window.AbbaSprite?window.AbbaSprite(s.s,'px').replace('<svg ','<svg style="--i:'+i+'" '):''}).join('')}catch(e){return ''}}
const lactHtml=msg=>{if(!msg&&sessionStorage.getItem('lumen-apagada')){sessionStorage.removeItem('lumen-apagada');msg='Sua conta foi apagada. Que Deus te acompanhe.'}return `<div class="lact" id="lact">${msg?`<p class="err">${esc(T(msg))}</p>`:''}<button class="gbtn" id="lgin">${GLOGO}<span>${esc(T('Entrar com Google'))}</span></button><p class="lnote">${esc(T('Seus dados ficam guardados na sua conta. O Lumen registra quando e por quanto tempo você usa o app.'))} <a href="privacidade.html" target="_blank" rel="noopener">${esc(T('Política de privacidade'))}</a></p>${instalado()?'':`<button class="linst" id="linst"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5"/><path d="M5 20h14"/></svg><span>${esc(T('Instalar o app no celular'))}</span></button>`}</div>`};
const NATAL=()=>!!(window.LUMEN_NATAL&&window.LUMEN_NATAL())&&lang0()!=='es';
/* abertura de Natal: de 23/12 a 10/01 (ou na prévia do moderador; a prévia do app liga sempre com LUMEN_ABRE_NATAL) */
const NATALAB=()=>{if(window.LUMEN_ABRE_NATAL!==undefined)return !!window.LUMEN_ABRE_NATAL&&lang0()!=='es';const d=new Date(),m=d.getMonth()+1,dd=d.getDate();return lang0()!=='es'&&((m===12&&dd>=23)||(m===1&&dd<=10)||NATAL())};
const natalHtml=()=>`<div class="lx lnat${sessionStorage.getItem('lumen-intro')?' done':''}" id="lx"><button class="lskip" data-x="skip">${esc(T('Pular'))}</button>
 <div class="ncena" id="ncena" role="img" aria-label="A estrela se acende, a noite desce sobre Belém e a luz nasce do Menino Jesus, com Maria e José"></div><span class="nbar t" aria-hidden="true"></span><span class="nbar b" aria-hidden="true"></span>
 <p class="nprof">O povo que andava nas trevas viu uma grande luz.<span>Is 9,1</span></p>
 <h1 class="nfeliz">Feliz Natal</h1><p class="nvers">E o Verbo se fez carne e habitou entre nós. <span>Jo 1,14</span></p><div class="lslot" id="lslot"></div></div>`;
/* anúncio da 2.0 na abertura, até o fim de janeiro */
const L20=()=>{const d=new Date();return d<new Date('2027-02-01T00:00:00')};
const splashHtml=()=>NATALAB()?natalHtml():`<div class="lx${sessionStorage.getItem('lumen-intro')?' done':''}${NATAL()?' natal':''}" id="lx">${NATAL()?'<div class="lstar" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 1l2.2 8.3L22.5 12l-8.3 2.2L12 23l-2.2-8.8L1.5 12l8.3-2.7z" fill="#eef1fb"/><circle cx="12" cy="12" r="2.2" fill="#ffffff"/></svg></div>':''}
 <button class="lskip" data-x="skip">${esc(T('Pular'))}</button>
 <div class="lstage" aria-hidden="true"><div class="lhalo"></div>${LOGO}</div>
 ${L20()?`<span class="l20"><i aria-hidden="true"></i>${esc(T('Chegou o'))} <b>Lumen 2.0</b></span>`:''}
 <h1 class="lname">Lumen</h1>
 <div class="lrule"></div><p class="ltag">${NATAL()?'Feliz Natal':esc(T('Luz para rezar, confessar e estudar.'))}</p>
 <div class="lsaints" aria-hidden="true">${saintsHtml()}</div><p class="lfala">${NATAL()?'E o Verbo se fez carne e habitou entre nós. (Jo 1,14)':esc(T((()=>{const l=((window.LUMEN_FALAS||{}).entrada||[]).slice(1);return l.length?l[Math.floor(Math.random()*l.length)]:''})()))}</p><div class="lslot" id="lslot"></div></div>`;
/* abertura: toda vez que o app abre (pular com um toque). INTRO resolve quando ela termina. */
let introFim=null,T0=0,appOk=false;const INTRO=new Promise(r=>introFim=r);
function startSplash(){T0=performance.now();gate.className='';gate.innerHTML=splashHtml();const x=document.getElementById('lx');
 if(x.classList.contains('lnat'))return natalSplash(x);
 const fim=()=>{if(!x.classList.contains('done'))x.classList.add('done');introFim()};
 let jaViu=false;try{const d=new Date().toLocaleDateString('sv');jaViu=localStorage.getItem('lumen-intro-dia')===d;localStorage.setItem('lumen-intro-dia',d)}catch(e){} // a abertura completa só na primeira vez do dia
 if(jaViu||x.classList.contains('done')||matchMedia('(prefers-reduced-motion: reduce)').matches){x.classList.add('done');introFim();return}
 x.addEventListener('click',e=>{if(!e.target.closest('#lgin,#linst,[data-l]'))fim()});setTimeout(fim,2300)}
function natalSplash(x){gate.classList.add('noite');let jaViu=false,foi=false,filme=null;
 const fim=()=>{if(!x.classList.contains('done')){x.classList.add('done');if(filme)filme.pula()}introFim()},pular=()=>{if(!x.classList.contains('done')){x.classList.remove('vai');x.classList.add('corte')}fim()};
 let ja=0;try{if(localStorage.getItem('lumen-natal-filme'))ja=6900;const d=new Date().toLocaleDateString('sv');jaViu=localStorage.getItem('lumen-intro-dia')===d;localStorage.setItem('lumen-intro-dia',d)}catch(e){}
 const direto=jaViu||x.classList.contains('done')||matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(direto){x.classList.add('done');introFim()}else x.addEventListener('click',e=>{if(!e.target.closest('#lgin,#linst,a,[data-l]'))pular()});
 const cena=document.getElementById('ncena'),sl=document.getElementById('lslot');const ap=sessionStorage.getItem('lumen-apagada');sl.innerHTML=lactHtml('');if(ap)sessionStorage.setItem('lumen-apagada',ap);sl.style.minHeight=sl.offsetHeight+'px';sl.innerHTML=''; // o lugar do botão fica reservado
 const piso=()=>cena.clientWidth<x.clientWidth*.8?cena.clientHeight*.93:x.querySelector('.nfeliz').offsetTop;
 try{filme=window.LUMEN_FILME(cena,direto,piso);filme.pronto.then(()=>{if(foi)return;foi=true;if(direto||x.classList.contains('done'))return;T0=performance.now();try{localStorage.setItem('lumen-natal-filme','1')}catch(e){}if(ja){filme.de(ja);x.style.setProperty('--ja',ja+'ms')}x.classList.add('vai');setTimeout(fim,filme.tempos.fim-ja)}).catch(()=>{if(!direto)pular()})}catch(e){if(!direto)pular()}
 if(!direto)setTimeout(()=>{if(!foi){foi=true;pular()}},4000)}
function loginHtml(msg){const x=document.getElementById('lx');const l=lang0();
 const langs=`<div class="llang" role="group" aria-label="Idioma" data-noi18n><button data-l="pt" aria-pressed="${l==='pt'}" lang="pt">Português</button>${window.LUMEN_ES?`<button data-l="es" aria-pressed="${l==='es'}" lang="es">Español</button>`:`<button disabled aria-disabled="true" lang="es" style="opacity:.6">Español · em breve</button>`}</div>`;
 if(!x){startSplash();return loginHtml(msg)}
 const sl=document.getElementById('lslot');sl.innerHTML=lactHtml(msg);if(!x.querySelector('.llang'))x.insertAdjacentHTML('afterbegin',langs);
 const el=(performance.now()-T0)/1000;const a=document.getElementById('lact'),g=x.querySelector('.llang');if(!x.classList.contains('lnat')){if(a)a.style.animationDelay=Math.max(0,1.6-el)+'s';if(g)g.style.animationDelay=Math.max(0,1.65-el)+'s'}x.classList.remove('carrega');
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

/* ---------- o que o app pede à nuvem ---------- */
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
async function checkAccess(u){const em=(u.email||'').toLowerCase(),ref=F.doc(fs,'acesso/'+em),okKey='lumen-ok-'+u.uid;ASS.livre=!!assCache(u).livre;const cf=assinaCfg(u);
 try{const s=await F.getDoc(ref);
  if(s.exists()){isMod=!!s.data().mod;libAccess=true;ASS.livre=true}
  else{isMod=false;libAccess=true;ASS.livre=false;await cf;if(!assinaVale()&&!(await vagaOk(u,false))){ESPERA=true;return}} /* não grava nada aqui: sem internet, a gravação ficava na fila e o app esperava 5 s; quem é moderador já tem a linha em acesso/ */
  localStorage.setItem(okKey,isMod?'mod':libAccess?'ok':'')}
 catch(e){const k=localStorage.getItem(okKey);isMod=k==='mod';libAccess=true}
 await cf;if(ASS.cfg&&ASS.cfg.on&&!ASS.livre)await assinaMinha(u);else assGuarda(u);
 if(!libAccess){try{const p=await F.getDoc(F.doc(fs,'pedidos/'+em));pedido=p.exists()?p.data():null;if(pedido)pedido.t=ms(pedido.quando)||Date.now()}catch(e){pedido=null}
  try{F.onSnapshot(ref,s=>{if(s.exists()&&!libAccess){libAccess=true;pedido=null;localStorage.setItem(okKey,'ok');const ap=window.LUMEN_APP;if(ap){ap.toast(T('Biblioteca e Confissão liberadas. Bom caminho!'));ap.render()}}},()=>{})}catch(e){}}}
/* ---------- assinatura: Pix ou dinheiro, conferido e liberado pelo moderador ----------
   config/assina  {on, desde(ms), whats, precos:{BR:{m,p},EU:{m,p}}} em centavos; m = mês, p = primeiro mês. Só o dono grava.
   assina/{uid}   {user, ate(ms), n: pagamentos, t, via, ant, pid, mes}. Só o dono grava; cada pessoa lê a própria.
   pagos/{aaaa-mm} {itens:{id:{uid,user,via,v,t}}}. Só o dono lê e grava: é a conta do mês.
   Enquanto on for falso nada muda para ninguém. Moderador e quem está em acesso/ (cortesia) nunca são cobrados.
   Sem internet vale o que ficou guardado no aparelho; sem nada guardado, a pessoa entra. */
const PRECOS0={BR:{m:1990,p:990},EU:{m:499,p:249}},DIA=864e5;
const ASS={cfg:null,ate:0,n:0,livre:false,nsei:false};
const assK=u=>'lumen-assina-'+u.uid,assCache=u=>{try{return JSON.parse(localStorage.getItem(assK(u))||'{}')||{}}catch(e){return {}}};
const assGuarda=u=>{try{localStorage.setItem(assK(u),JSON.stringify({cfg:ASS.cfg,ate:ASS.ate,n:ASS.n,livre:ASS.livre}))}catch(e){}};
async function assinaCfg(u){try{const c=await timeout(F.getDoc(F.doc(fs,'config/assina')),5000);ASS.cfg=c.exists()?c.data():null}catch(e){ASS.cfg=assCache(u).cfg||null}}
const assinaVale=()=>!!(ASS.cfg&&ASS.cfg.on&&Date.now()>=(ASS.cfg.desde||0));
async function assinaMinha(u){const ref=F.doc(fs,'assina/'+u.uid),c=assCache(u),poe=s=>{const d=s.exists()?s.data():{};ASS.ate=d.ate||0;ASS.n=d.n||0;ASS.nsei=false;assGuarda(u)};
 try{poe(await timeout(F.getDoc(ref),5000))}catch(e){ASS.ate=c.ate||0;ASS.n=c.n||0;ASS.nsei=c.ate===undefined}
 /* o pagamento foi confirmado com o app aberto: destranca na hora */
 try{F.onSnapshot(ref,s=>{const a=ASS.ate;poe(s);const ap=window.LUMEN_APP;if(ASS.ate===a||!ap)return;if(ASS.ate>Date.now()&&ASS.ate>a)ap.toast(T('Pagamento confirmado. Bom caminho!'));ap.render()},()=>{})}catch(e){}}
const verTrava=()=>{try{return isMod&&sessionStorage.getItem('lumen-ver-trava')==='1'}catch(e){return false}};
function assinaEstado(){const c=ASS.cfg||{},P=Object.assign({},PRECOS0,c.precos||{}),v=verTrava(),on=!!c.on&&!TESTE,vale=on&&Date.now()>=(c.desde||0),em=ASS.ate>Date.now();
 if(v)return {on:true,vale:true,trava:true,teste:true,ate:0,n:0,livre:false,dias:0,whats:c.whats||'',desde:c.desde||0,precos:P};
 return {on,vale,livre:ASS.livre||isMod,trava:vale&&!ASS.livre&&!isMod&&!em&&!ASS.nsei,ate:ASS.ate,n:ASS.n,dias:em?Math.max(0,Math.ceil((ASS.ate-Date.now())/DIA)-1):-1,whats:c.whats||'',desde:c.desde||0,precos:P}}
async function avisaPago(){if(verTrava())return true;try{await timeout(F.setDoc(F.doc(fs,'uso/'+me.uid),{pagou:F.serverTimestamp()},{merge:true}),8000);return true}catch(e){return false}}
/* ---------- vagas: a partir de 1/01/2027 cada conta nova ocupa uma das vagas (config/vagas: max e usadas).
   Quem já usava o Lumen antes (uso/uid com "desde" anterior), o moderador e quem ele liberou (acesso/) não contam.
   As regras do Firebase garantem que "usadas" nunca passa de "max". Sem internet, sem regras novas ou sem config/vagas, ninguém fica de fora. */
const VAGAS_DESDE=new Date(2027,0,1).getTime();
const VAGAS_HOJE=()=>window.LUMEN_VAGAS_TESTE!==undefined?!!window.LUMEN_VAGAS_TESTE:Date.now()>=VAGAS_DESDE;
async function vagaOk(u,temAcesso){if(isMod||temAcesso||!VAGAS_HOJE())return true;
 const uid=u.uid,vRef=F.doc(fs,'vagas/'+uid),cRef=F.doc(fs,'config/vagas');
 try{const us=await timeout(F.getDoc(F.doc(fs,'uso/'+uid)),5000);if(us.exists()){const d=ms(us.data().desde);if(!d||d<VAGAS_DESDE)return true}
  const v=await timeout(F.getDoc(vRef),5000);if(v.exists())return true;
  const c=await timeout(F.getDoc(cRef),5000);if(!c.exists())return true;
  const {max,usadas}=c.data();if(typeof max!=='number')return true;
  if((usadas||0)>=max)return false;
  try{const b=F.writeBatch(fs);b.set(vRef,{quando:F.serverTimestamp()});b.update(cRef,{usadas:F.increment(1)});await timeout(b.commit(),8000);
   F.deleteDoc(F.doc(fs,'pedidos/'+(u.email||'').toLowerCase())).catch(()=>{});return true}
  catch(e){return !/permission/.test((e&&e.code)||'')} /* recusado = a última vaga acabou de ser ocupada */
 }catch(e){return true}}
async function devolveVaga(uid){try{const vRef=F.doc(fs,'vagas/'+uid),v=await F.getDoc(vRef);if(!v.exists())return;
 const b=F.writeBatch(fs);b.delete(vRef);b.update(F.doc(fs,'config/vagas'),{usadas:F.increment(-1)});await timeout(b.commit(),8000)}catch(e){}}
let ESPED=null;
async function esperaTela(u,msg){const em=(u.email||'').toLowerCase();
 if(ESPED===null){try{const p=await F.getDoc(F.doc(fs,'pedidos/'+em));ESPED=p.exists()?p.data().status:false}catch(e){ESPED=false}}
 const sai=`<button class="alt" id="vsai">${esc(T('Sair desta conta'))}</button>`;
if(ESPED==='recusado'){show(`<p class="ltag" style="animation:none">${esc(T('As vagas do Lumen estão esgotadas.'))}</p><p>${esc(T('Você não está mais na lista de espera. Quando abrir uma vaga, é só abrir o Lumen de novo.'))}</p><button class="gbtn" id="vtenta">${esc(T('Abrir de novo'))}</button>${sai}`)}
 else show(ESPED?`<p class="ltag" style="animation:none">${esc(T('Você está na lista de espera.'))}</p><p>${esc(T('Quando abrir uma vaga, é só abrir o Lumen de novo e você entra direto.'))}</p>${msg?`<p class="err">${esc(T(msg))}</p>`:''}<button class="gbtn" id="vtenta">${esc(T('Abrir de novo'))}</button>${sai}`
  :`<p class="ltag" style="animation:none">${esc(T('As vagas do Lumen estão esgotadas.'))}</p><p>${esc(T('O Lumen cresce devagar, para cuidar bem de quem já está caminhando. Entre na lista de espera e você é avisado aqui assim que abrir uma vaga.'))}</p>
  <label class="lnote" for="vnome" style="display:block;text-align:left;margin-top:14px">${esc(T('Um nome de usuário para a lista (opcional)'))}</label><input id="vnome" class="vnome" maxlength="20" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="maria.silva">
  ${msg?`<p class="err" role="alert">${esc(T(msg))}</p>`:''}<button class="gbtn" id="vfila">${esc(T('Entrar na lista de espera'))}</button>${sai}`);
 const g=id=>document.getElementById(id);
 g('vsai').onclick=()=>A.signOut(auth).catch(()=>location.reload());
 if(g('vtenta'))g('vtenta').onclick=()=>location.reload();
 if(g('vfila'))g('vfila').onclick=async()=>{const b=g('vfila');let nm=(g('vnome').value||'').trim().toLowerCase().replace(/^@/,'');
  if(nm&&(!/^[a-z0-9._]{3,20}$/.test(nm)||(window.LUMEN_FILTRO&&window.LUMEN_FILTRO.ofensivo(nm)))){esperaTela(u,'Use de 3 a 20 letras sem acento, números, ponto ou _.');return}
  b.disabled=true;b.textContent=T('Enviando…');
  try{await timeout(F.setDoc(F.doc(fs,'pedidos/'+em),{email:em,uid:u.uid,user:nm,status:'pendente',quando:F.serverTimestamp()}),8000);ESPED='pendente';aviso('pedido',{user:nm}).catch(()=>{});esperaTela(u)}
  catch(e){ESPED=null;esperaTela(u,'Não foi possível entrar na lista. Confira a internet e tente de novo.')}};
 /* se o moderador liberar, a pessoa entra sem precisar fazer nada */
 try{F.onSnapshot(F.doc(fs,'acesso/'+em),s=>{if(s.exists())location.reload()},()=>{})}catch(e){}}
function sameDevice(u){const last=localStorage.getItem('lumen-uid');if(last&&last!==u.uid){const keep=['abba-lang','abba-look','abba-reader'];Object.keys(localStorage).filter(k=>k.startsWith('abba-')&&!keep.includes(k)).forEach(k=>localStorage.removeItem(k));idb.clear().catch(()=>{})}localStorage.setItem('lumen-uid',u.uid)}
function bootApp(){if(booted)return;booted=true;const lx0=document.getElementById('lx');if(lx0)lx0.classList.add('carrega');INTRO.then(()=>{const sl=document.getElementById('lslot');if(!appOk&&sl)sl.innerHTML=`<p>${esc(T('Abrindo…'))}</p>`});
 setTimeout(()=>{const sl=document.getElementById('lslot');if(!appOk&&sl&&!sl.querySelector('.lnota'))sl.insertAdjacentHTML('beforeend',`<p class="lnota">${esc(T('Está demorando mais que o normal. Confira a internet.'))}</p>`)},9000);const c=caps();window.claude={use:async k=>c[k]||null};hookFetch();
 const s=document.createElement('script');s.src='js/app.js';s.onload=()=>{appOk=true;hideGate();afterBoot()};s.onerror=()=>show(`<p class="err">${esc(T('Não foi possível abrir o app. Verifique a conexão e tente de novo.'))}</p>`);document.body.appendChild(s)}
function afterBoot(){if(TESTE){testeBarra();return}startUso();
 if(APROV||MODH){setTimeout(()=>{if(isMod)modPanel('',APROV?decodeURIComponent(APROV):'');else window.LUMEN_APP&&window.LUMEN_APP.toast(T('Este link é só para o moderador.'))},700);return}
 if(isMod)setTimeout(async()=>{const l=await pendentes();if(l.length&&window.LUMEN_APP){window.LUMEN_APP.toast(l.length===1?T('1 pessoa na lista de espera. Veja na aba Moderador.'):T('Pessoas na lista de espera:')+' '+l.length);window.LUMEN_APP.render()}},1500)}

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
  if(!first){if(APAGANDO)return;if(!u||(me&&u.uid!==me.uid))location.reload();return}
  if(!u){show(loginHtml(''));bindLogin();return}
  first=false;me=u;
  if(TESTE){isMod=false;libAccess=true;pedido=null;bootApp();return}
  await checkAccess(u);
  sameDevice(u);if(ESPERA){esperaTela(u);return}bootApp()});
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
async function ajudaEnviar(t,c){if(!me)return false;try{await timeout(F.setDoc(F.doc(fs,'uso/'+me.uid),{ajuda:F.arrayUnion({t:String(t).slice(0,600),c:String(c||'').slice(0,80),d:Date.now(),user:PERF.user||''})},{merge:true}),8000);return true}catch(e){return false}}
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
 try{const [u,a,p,c,nm,sd,vg,vc,as,ac,pg0,pg1]=await Promise.allSettled([lista('uso'),lista('acesso'),lista('pedidos'),F.getDoc(F.doc(fs,'config/geral')),F.getDoc(F.doc(fs,'nomes/_teste')),lista('saidas'),lista('vagas'),F.getDoc(F.doc(fs,'config/vagas')),lista('assina'),F.getDoc(F.doc(fs,'config/assina')),F.getDoc(F.doc(fs,'pagos/'+mesK(0))),F.getDoc(F.doc(fs,'pagos/'+mesK(-1)))]);
 const regrasVelhas=[u,p,c,nm,sd,vg,as,pg0].some(x=>x.status==='rejected'&&/permission/.test((x.reason&&x.reason.code)||''));
 if(c.status==='fulfilled')AVISO=c.value.exists()&&c.value.data().aviso||'';
 MOD={uso:u.status==='fulfilled'?u.value:[],acesso:a.status==='fulfilled'?a.value:[],pedidos:p.status==='fulfilled'?p.value:[],saidas:sd.status==='fulfilled'?sd.value:[],vagas:vc.status==='fulfilled'&&vc.value.exists()?vc.value.data():null,vagasN:vg.status==='fulfilled'?vg.value.length:null,ass:new Map((as.status==='fulfilled'?as.value:[]).map(x=>[x.id,x])),acfg:ac.status==='fulfilled'&&ac.value.exists()?ac.value.data():{},pagos:[pg0,pg1].map(x=>x.status==='fulfilled'&&x.value.exists()?Object.values(x.value.data().itens||{}):[]),regrasVelhas,foco,msg};
 if(!MOD.vagas&&vc.status==='fulfilled'&&!regrasVelhas){try{await F.setDoc(F.doc(fs,'config/vagas'),{max:100,usadas:0});MOD.vagas={max:100,usadas:0}}catch(e){}} /* cria as 100 vagas na primeira vez que o dono abre o painel */
 for(const x of [...MOD.acesso,...MOD.pedidos])x.h=await hashMail(x.email);for(const x of MOD.uso)if(!x.h&&x.email)x.h=await hashMail(x.email);
 const el=document.getElementById('lmod');if(!el)return;
 if(a.status==='rejected'){el.innerHTML=`<p class="err">${esc(T('Não foi possível carregar. Verifique a conexão.'))}</p>`;return}
 drawMod();fetchTextos()}finally{modBusy=false}}
const mesK=d=>{const x=new Date();x.setDate(1);x.setMonth(x.getMonth()+d);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')};
const mesN=k=>{const [y,m]=k.split('-').map(Number);return new Date(y,m-1,1).toLocaleDateString('pt-BR',{month:'long'})};
const din=(c,m)=>(m==='BR'?'R$ ':'€ ')+(c/100).toFixed(2).replace('.',',');
const dm=t=>new Date(t).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'});
let ASSQ='';
const assDe=x=>{const a=MOD.ass.get(x.id)||{},now=Date.now(),d=a.ate?Math.ceil((a.ate-now)/DIA)-1:-1;return {a,ativa:(a.ate||0)>now,d,avisou:ms(x.pagou)>(a.t||0)&&ms(x.pagou)>now-15*DIA}};
function assLinha(x){const {a,ativa,d,avisou}=assDe(x),cort=MOD.acesso.some(y=>y.h===x.h);
 const st=cort?['on','cortesia, não paga']:ativa?[d<=3?'wait':'on',d<=0?'termina hoje':d<=3?'termina em '+d+(d===1?' dia':' dias'):'paga até '+dm(a.ate)]:a.ate?['','venceu em '+dm(a.ate)]:['','ainda não assinou'];
 return `<div class="ps" data-as="${esc(x.id)}"><div class="nm" data-noi18n>@${esc(x.user)}</div><div><span class="tag ${st[0]}">${esc(st[1])}</span>${avisou?`<span class="tag wait">${esc('avisou que pagou '+quando(ms(x.pagou)).replace('online agora','agora'))}</span>`:''}</div>
 ${cort?'':`<div class="row"><button class="pri" data-lp="aslib" data-v="pix" data-id="${esc(x.id)}">Liberar 30 dias: Pix</button><button data-lp="aslib" data-v="dinheiro" data-id="${esc(x.id)}">Dinheiro</button>${a.pid&&a.t>Date.now()-3*DIA?`<button data-lp="asdesf" data-id="${esc(x.id)}">Desfazer</button>`:''}</div>`}</div>`}
function assLista(){const q=ASSQ.trim().toLowerCase().replace(/^@/,''),U=MOD.uso.filter(x=>x.user);
 if(q){const l=U.filter(x=>x.user.toLowerCase().includes(q)).slice(0,20);return l.length?l.map(assLinha).join(''):`<p class="small">${esc('Ninguém com esse @. Confira se a pessoa já fez a entrada do app.')}</p>`}
 const P=U.map(x=>[x,assDe(x)]),av=P.filter(([,s])=>s.avisou).map(x=>x[0]),ve=P.filter(([x,s])=>!s.avisou&&s.ativa&&s.d<=3).map(x=>x[0]);
 return (av.length?`<h4>${esc('Avisaram que pagaram')} (${av.length})</h4>${av.map(assLinha).join('')}`:'')+(ve.length?`<h4>${esc('Terminam em até 3 dias')} (${ve.length})</h4>${ve.map(assLinha).join('')}`:'')+(!av.length&&!ve.length?`<p class="small">${esc('Ninguém esperando liberação. Para liberar alguém, busque pelo @ acima.')}</p>`:'')}
function assSec(){const c=MOD.acfg||{},on=!!c.on,P=Object.assign({},PRECOS0,c.precos||{}),at=[...MOD.ass.values()].filter(a=>(a.ate||0)>Date.now()).length,mx=MOD.vagas&&MOD.vagas.max,dd=c.desde?dia(new Date(c.desde)):'2027-01-01',ja=on&&Date.now()>=(c.desde||0);
 const soma=l=>{const o={pix:[0,0],dinheiro:[0,0]};l.forEach(x=>{const k=o[x.via]||o.pix;k[0]++;k[1]+=x.v||0});return o},mes=(l,k)=>{const o=soma(l);return `<div class="ps"><div class="nm" style="text-transform:capitalize">${esc(mesN(k))}</div><div class="ds">Pix: ${o.pix[0]} · ${din(o.pix[1],'BR')}<br>Dinheiro: ${o.dinheiro[0]} · ${din(o.dinheiro[1],'EU')}</div></div>`};
 const pr=(id,r,v)=>`<label class="small" style="flex:1 1 130px">${esc(r)}<input id="${id}" inputmode="decimal" value="${(v/100).toFixed(2).replace('.',',')}"></label>`;
 return `<h3>Assinaturas</h3><p class="small"><span class="tag ${on?'on':''}">${ja?'cobrança ligada':on?'ligada, começa em '+dm(c.desde):'cobrança desligada'}</span></p>
 <div class="tiles" style="grid-template-columns:1fr"><div class="tile"><b>${at}${mx?' de '+mx:''}</b><span>assinaturas ativas</span></div></div>${mx&&at>=mx?'<p class="small"><b>Chegou ao número de vagas.</b> Aumente as vagas antes de liberar mais gente.</p>':''}
 <input type="search" id="asq" placeholder="Buscar @usuário" value="${esc(ASSQ)}" aria-label="Buscar pessoa pelo nome de usuário" autocomplete="off" autocapitalize="none" spellcheck="false" style="margin:12px 0 4px"><div id="aslista">${assLista()}</div>
 <h4>Entrou no mês</h4>${mes(MOD.pagos[0],mesK(0))}${MOD.pagos[1].length?mes(MOD.pagos[1],mesK(-1)):''}<p class="small">Compare com o extrato antes do acerto. Só conta o que você liberou aqui.</p>
 <details ${on?'':'open'}><summary>Preço, WhatsApp e ligar a cobrança</summary>
 <label class="small" style="display:block;margin-top:8px">WhatsApp do Lumen, com o código do país<input id="aswh" type="tel" inputmode="tel" placeholder="34 600 000 000" value="${esc(c.whats||'')}" autocomplete="off"></label>
 <label class="small" style="display:block;margin-top:8px">Começa a valer em<input id="asde" type="date" value="${dd}"></label>
 <div class="row" style="margin-top:8px">${pr('asbp','Pix, primeiro mês (R$)',P.BR.p)}${pr('asbm','Pix, por mês (R$)',P.BR.m)}</div><div class="row" style="margin-top:8px">${pr('asep','Euro, primeiro mês (€)',P.EU.p)}${pr('asem','Euro, por mês (€)',P.EU.m)}</div>
 <div class="row" style="margin-top:12px"><button data-lp="assalva">Salvar</button><button data-lp="asver">Ver a tela trancada</button></div>
 <p class="small" style="margin-top:14px">${on?'Desligar abre o app para todo mundo de novo. Os pagamentos continuam guardados.':'Ao ligar, quem não pagou vê a tela trancada a partir da data acima. Quem você liberou por e-mail entra como cortesia e não paga.'}</p><div class="row"><button class="${on?'':'pri'}" data-lp="asliga" data-on="${on?0:1}">${on?'Desligar a cobrança':'Ligar a cobrança'}</button></div></details>`}
function assLiga(el){const q=el.querySelector('#asq');if(q)q.oninput=()=>{ASSQ=q.value;const l=el.querySelector('#aslista');l.innerHTML=assLista();bindLp(l)}}
/* fim do dia, 30 dias depois; quem renova antes não perde os dias que faltam */
const assAte=(ate,now)=>{const d=new Date(Math.max(now,ate||0)+30*DIA);d.setHours(23,59,59,0);return d.getTime()};
async function assLibera(id,via){const x=MOD.uso.find(y=>y.id===id);if(!x)throw new Error('x');const now=Date.now(),s=await F.getDoc(F.doc(fs,'assina/'+id)),a=s.exists()?s.data():{},P=Object.assign({},PRECOS0,(MOD.acfg||{}).precos||{})[via==='pix'?'BR':'EU'],n=a.n||0,pid='p'+now.toString(36)+Math.random().toString(36).slice(2,5),mes=mesK(0),ate=assAte(a.ate,now);
 const b=F.writeBatch(fs);b.set(F.doc(fs,'assina/'+id),{user:x.user||'',ate,n:n+1,t:now,via,ant:a.ate||0,antT:a.t||0,pid,mes,desde:a.desde||now});b.set(F.doc(fs,'pagos/'+mes),{itens:{[pid]:{uid:id,user:x.user||'',via,v:n?P.m:P.p,t:now}}},{merge:true});await timeout(b.commit(),10000);return ate}
async function assDesfaz(id){const s=await F.getDoc(F.doc(fs,'assina/'+id)),a=s.exists()?s.data():{};if(!a.pid)return;const b=F.writeBatch(fs);
 if(a.n>1)b.set(F.doc(fs,'assina/'+id),{user:a.user||'',ate:a.ant||0,n:a.n-1,t:a.antT||0,via:a.via,desde:a.desde||0});else b.delete(F.doc(fs,'assina/'+id));
 b.set(F.doc(fs,'pagos/'+a.mes),{itens:{[a.pid]:F.deleteField()}},{merge:true});await timeout(b.commit(),10000)}
function assLeCfg(){const g=id=>(document.getElementById(id)||{}).value||'',num=id=>{const v=Math.round(parseFloat(g(id).replace(/\s/g,'').replace(',','.'))*100);return v>=0&&v<1000000?v:NaN},w=g('aswh').replace(/\D/g,''),d=new Date(g('asde')+'T00:00:00').getTime(),pr={BR:{p:num('asbp'),m:num('asbm')},EU:{p:num('asep'),m:num('asem')}};
 if([pr.BR.p,pr.BR.m,pr.EU.p,pr.EU.m].some(isNaN))return {erro:'Confira os preços: use números, como 19,90.'};if(!d)return {erro:'Escolha a data em que começa a valer.'};if(w&&(w.length<9||w.length>15))return {erro:'O WhatsApp precisa do código do país, como 34 ou 55.'};return {whats:w,desde:d,precos:pr}}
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
 if(foco){h+=fc?`<div class="foco"><b data-noi18n>${quem(fc)}</b>${lib.has(fc.h)?`<p>${esc(T('Já foi liberada para entrar.'))}</p>`:`<p>${esc(T('Está na lista de espera.'))}</p><div class="row"><button class="pri" data-lp="aprovar" data-e="${esc(fc.email)}" data-u="${esc(fc.user||'')}">${esc(T('Liberar'))}</button>${fc.status==='pendente'?`<button data-lp="recusar" data-e="${esc(fc.email)}">${esc(T('Tirar da lista'))}</button>`:''}</div>`}</div>`:`<div class="foco"><p>${esc(T('Esse pedido já foi resolvido.'))}</p></div>`}
 if(regrasVelhas)h+=`<div class="alerta"><b>${esc(T('Falta um passo: atualizar as regras do Firebase.'))}</b><p class="small">${esc(T('As regras mudaram com as novidades do app. Sem atualizar, o nome de usuário pode se repetir e alguns recursos novos não funcionam.'))}</p><div class="row"><button class="pri" data-lp="cpregras">${esc(T('Copiar regras'))}</button><a class="btn" href="https://console.firebase.google.com/project/${esc(CFG.projectId)}/firestore/databases/-default-/rules" target="_blank" rel="noopener">${esc(T('Abrir o Firebase'))}</a></div></div>`;
 {const vg=MOD.vagas;if(vg){const us=vg.usadas||0,cheio=us>=vg.max;h+=`<h3>${esc(T('Vagas'))}</h3><div class="tiles"><div class="tile"><b>${us} ${esc(T('de'))} ${vg.max}</b><span>${esc(T(cheio?'vagas usadas · lotado':'vagas usadas'))}</span></div></div><p class="small">${esc(T(Date.now()<VAGAS_DESDE?'Começam a contar em 1º de janeiro. Quem entrou antes não ocupa vaga.':'Quem entrou antes de 1º de janeiro e quem você liberou não ocupam vaga.'))}</p><div class="row"><input type="number" id="lpvmax" min="${us}" max="100000" value="${vg.max}" aria-label="${esc(T('Número de vagas'))}" inputmode="numeric" style="max-width:120px"><button class="pri" data-lp="vagasmax">${esc(T('Mudar o número de vagas'))}</button></div>`}}
 if(!regrasVelhas)h+=assSec();
 h+=`<h3>${esc(T('Lista de espera'))} (${pend.length})</h3>${pend.length?`<p class="small">${esc(T('Liberar deixa a pessoa entrar mesmo com as vagas cheias. Para abrir vaga para toda a lista, aumente o número de vagas: quem está esperando entra ao abrir o app.'))}</p>`:''}`+(pend.length?pend.map(x=>`<div class="ps"><div class="nm" data-noi18n>${quem(x)}</div><div class="ds">${esc(T('Pediu'))} ${esc(quando(ms(x.quando)).replace('online agora','agora'))}</div><div class="row"><button class="pri" data-lp="aprovar" data-e="${esc(x.email)}" data-u="${esc(x.user||'')}">${esc(T('Liberar'))}</button><button data-lp="recusar" data-e="${esc(x.email)}">${esc(T('Tirar da lista'))}</button></div></div>`).join(''):`<p class="small">${esc(T('Ninguém esperando.'))}</p>`);
 const AJV=(()=>{try{return JSON.parse(localStorage.getItem('lumen-ajuda-vista')||'[]')}catch(e){return []}})();const AJ=[];uso.forEach(x=>(x.ajuda||[]).forEach(a=>{const id=(x.id||'')+':'+a.d;if(!AJV.includes(id))AJ.push({...a,id,user:a.user||x.user||''})}));AJ.sort((a,b)=>b.d-a.d);
 h+=`<h3>${esc(T('Mensagens de ajuda'))} (${AJ.length})</h3>`+(AJ.length?AJ.map(a=>`<div class="ps"><div class="nm" data-noi18n>${esc(a.user?'@'+a.user:T('sem nome de usuário ainda'))}</div><div class="ds">${esc(new Date(a.d).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}))}</div><p style="white-space:pre-wrap;margin:6px 0">${esc(a.t)}</p>${a.c?`<p class="small" data-noi18n>${esc(T('Resposta para'))}: ${esc(a.c)}</p>`:''}<div class="row"><button data-lp="ajvista" data-id="${esc(a.id)}">${esc(T('Resolvida'))}</button></div></div>`).join(''):`<p class="small">${esc(T('Nenhuma mensagem nova.'))}</p>`);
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
 h+=`<p class="small" style="margin-top:16px">${esc(T('O painel mostra só o nome de usuário, se a pessoa tem acesso, até quando a assinatura está paga e o tempo de uso na semana. E-mail, nome, idade e tudo o que ela reza, estuda ou confessa continuam só dela.'))}</p>`;
 el.innerHTML=h;bindLp(el);assLiga(el);if(fc){const f=el.querySelector('.foco');if(f)f.scrollIntoView({block:'center'})}}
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
 <p class="small">${esc(T('Antes, se quiser, baixe uma cópia no menu, em Meus dados e privacidade.'))}</p>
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
  await devolveVaga(uid); /* a vaga volta para quem está na lista de espera */
  await F.deleteDoc(F.doc(fs,'uso/'+uid)).catch(()=>{});await F.deleteDoc(F.doc(fs,'pedidos/'+em)).catch(()=>{});await F.deleteDoc(F.doc(fs,'acesso/'+em)).catch(()=>{});await F.deleteDoc(F.doc(fs,'assina/'+uid)).catch(()=>{});localStorage.removeItem('lumen-assina-'+uid);
  usoRef=null;
  /* enquanto apaga, a troca de login não recarrega a página: primeiro termina de limpar o celular */
  APAGANDO=true;
  const cu=auth.currentUser||me;try{await A.deleteUser(cu)}catch(e){if(/recent-login/.test((e&&e.code)||'')){const prov=new A.GoogleAuthProvider();await A.reauthenticateWithPopup(cu,prov);await A.deleteUser(cu)}else throw e}
  await limpaLocal();
  /* apaga também a cópia do banco que o Firebase guarda no celular */
  try{await F.terminate(fs);await F.clearIndexedDbPersistence(fs)}catch(e){}
  sessionStorage.setItem('lumen-apagada','1');location.reload()}
 catch(e){APAGANDO=false;b.disabled=false;b.textContent=T('Apagar para sempre');say('Não foi possível terminar ('+((e&&e.code)||'erro')+'). Verifique a conexão e tente de novo.')}}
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
  const KS=[...new Set([...KEYS,...Object.keys(j.dados).filter(k=>/^[a-z][a-z0-9]{1,15}$/.test(k))])];
  for(const k of KS){if(k==='con'&&j.dados.con&&typeof j.dados.con==='object'){localStorage.setItem('abba-con',JSON.stringify(j.dados.con));continue}if(j.dados[k]&&typeof j.dados[k]==='object'){await F.setDoc(F.doc(fs,`users/${me.uid}/data/${k}`),{j:JSON.stringify(j.dados[k]),t:Date.now()});localStorage.setItem('abba-'+k,JSON.stringify(j.dados[k]))}}
  const arq=j.arquivos||{};for(const id of Object.keys(arq)){const a=arq[id];if(a&&typeof a.text==='string')await putText(`users/${me.uid}/arquivos/${id}`,a.text,{type:a.type||'text/markdown',name:a.name||''})}
  if(isMod&&typeof j.chave==='string'&&j.chave.length>20){await F.setDoc(F.doc(fs,'livros/_chave'),{k:j.chave},{merge:true});bookKey=null;keyDoc=null}
  if(isMod&&typeof j.chavePrivada==='string'&&j.chavePrivada.length>200){await F.setDoc(F.doc(fs,'livros/_chave'),{p:j.chavePrivada},{merge:true});bookPriv=null;keyDoc=null}
  const liv=j.livros||{};if(isMod){for(const fn of Object.keys(liv)){if(!/^[\w.-]+\.(md|json)$/.test(fn)||fn==='index.json')continue;say(T('Enviando livro')+' '+fn+'…');await putText('livros/'+fn,String(liv[fn]),{})}}
  say('Pronto. Abrindo o app com os dados importados…');setTimeout(()=>location.reload(),900)}
 catch(e){say('A importação parou no meio ('+((e&&e.code)||'erro')+'). Verifique a conexão e tente de novo.')}}
async function doExport(){try{const dados={};try{const c=localStorage.getItem('abba-con');if(c)dados.con=JSON.parse(c)}catch(e){}const qd=await F.getDocs(F.collection(fs,`users/${me.uid}/data`));qd.forEach(s=>{if(s.id==='con')return;try{dados[s.id]=JSON.parse(s.data().j)}catch(e){}});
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
 if(k==='ajvista'){try{const l=JSON.parse(localStorage.getItem('lumen-ajuda-vista')||'[]');l.push(b.dataset.id);localStorage.setItem('lumen-ajuda-vista',JSON.stringify(l.slice(-500)))}catch(e){}const c=b.closest('.ps');if(c)c.remove();return}
 if(k==='apgmot'){APG.motivo=b.dataset.m;document.querySelectorAll('.apg-mot button').forEach(x=>{const on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-checked',on)});const ok=document.getElementById('apgok'),bt=document.querySelector('[data-lp=apgo]');if(bt)bt.disabled=ok.value.trim().toUpperCase()!=='APAGAR';return}
 if(k==='apgo')return apagarConta(b);
 if(k==='teste-on'){if(b.dataset.ok!=='1'){b.dataset.ok='1';b.textContent=T('Toque de novo para começar');return}return testeEntra()}
 if(k==='aprovar'){const e=b.dataset.e;b.disabled=true;try{const r=await aprovar(e,b.dataset.u);MOD.foco='';await modPanel(r?'Aprovado. A pessoa recebeu um e-mail avisando.':'Aprovado. A Biblioteca e a Confissão já abrem para essa pessoa.')}catch(x){b.disabled=false;toast('Não foi possível aprovar. Verifique a conexão.')}return}
 if(k==='vagasmax'){const n=parseInt((document.getElementById('lpvmax')||{}).value,10),us=(MOD.vagas&&MOD.vagas.usadas)||0;if(!(n>=us&&n<=100000)){toast(T('Use um número a partir de')+' '+us+'.');return}try{await F.updateDoc(F.doc(fs,'config/vagas'),{max:n});await modPanel(T('Agora são')+' '+n+' '+T('vagas.'))}catch(x){toast('Não foi possível salvar. Confira a internet.')}return}
 const duas=t=>{if(b.dataset.ok==='1')return true;const o=b.textContent;b.dataset.ok='1';b.textContent=t;setTimeout(()=>{if(b.isConnected&&!b.disabled){delete b.dataset.ok;b.textContent=o}},6000);return false};
 if(k==='aslib'){if(!duas(b.dataset.v==='pix'?'Confirmar: o Pix caiu':'Confirmar: recebi em dinheiro'))return;b.disabled=true;try{const ate=await assLibera(b.dataset.id,b.dataset.v);ASSQ='';await modPanel('Liberado até '+dm(ate)+'. O app da pessoa já abriu.')}catch(x){b.disabled=false;toast('Não foi possível liberar. Confira a internet.')}return}
 if(k==='asdesf'){if(!duas('Confirmar: desfazer'))return;b.disabled=true;try{await assDesfaz(b.dataset.id);await modPanel('Desfeito. A última liberação foi retirada.')}catch(x){b.disabled=false;toast('Não foi possível desfazer. Confira a internet.')}return}
 if(k==='asver'){try{sessionStorage.setItem('lumen-ver-trava','1')}catch(e){}location.hash='#hoje';window.LUMEN_APP&&window.LUMEN_APP.render();return}
 if(k==='assalva'||k==='asliga'){const c=assLeCfg();if(c.erro){toast(c.erro);return}const on=k==='asliga'?b.dataset.on==='1':!!(MOD.acfg&&MOD.acfg.on);
  if(on&&!c.whats){toast('Coloque o WhatsApp do Lumen antes de ligar.');return}
  if(k==='asliga'&&!duas(on?(c.desde<=Date.now()?'Confirmar: trancar agora':'Confirmar: trancar em '+dm(c.desde)):'Confirmar: abrir para todos'))return;b.disabled=true;
  try{const v={on,...c};await timeout(F.setDoc(F.doc(fs,'config/assina'),v),8000);ASS.cfg=v;await modPanel(k==='assalva'?'Salvo.':on?'Cobrança ligada.':'Cobrança desligada. O app está aberto para todos.')}catch(x){b.disabled=false;toast('Não foi possível salvar. Confira a internet.')}return}
 if(k==='recusar'){const e=b.dataset.e;if(b.dataset.ok!=='1'){b.dataset.ok='1';b.textContent=T('Confirmar');return}try{await F.updateDoc(F.doc(fs,'pedidos/'+e),{status:'recusado'});await modPanel('Tirado da lista de espera.')}catch(x){toast('Não foi possível. Verifique a conexão.')}return}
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
 conta:()=>me?{email:me.email,mod:isMod}:null,
 isMod:()=>isMod&&!TESTE,
 modHtml,modFill,ajudaEnviar,assina:assinaEstado,avisaPago,verTravaFim:()=>{try{sessionStorage.removeItem('lumen-ver-trava')}catch(e){}location.hash='#mod';window.LUMEN_APP&&window.LUMEN_APP.render()},
 act:(id,b)=>{if(id==='apagar')return apagarPanel();if(id==='painel'||id==='acesso')return modPanel();if(id==='pedir')return pedir(b);if(id==='instalar')return installPanel();if(id==='importar')return importPanel();if(id==='exportar')return doExport();
  if(id==='sair'){if(b&&b.dataset.ok!=='1'){b.dataset.ok='1';b.textContent=T('Toque de novo para sair');return}usoFlush(true);A.signOut(auth).then(()=>location.reload())}}
};

/* ---------- funcionar sem internet ---------- */
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'))navigator.serviceWorker.register('sw.js').catch(()=>{});
start();
