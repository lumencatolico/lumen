/* Lumen: painel de controle do moderador. Só é baixado por quem é moderador (js/cloud.js › modFill).
   Mostra apenas @usuário, assinatura, tempo de uso na semana e pagamentos. Nunca e-mail, nome, idade, país nem o que a pessoa reza, estuda ou confessa.
   Os dados são lidos uma vez e ficam guardados por 5 minutos: com 600 pessoas, cada leitura completa custa cerca de 1.200 das 50.000 leituras grátis do dia.
   Por isso liberar, desfazer e lembrar mudam a cópia daqui, sem ler tudo de novo. */
const CSS=`
.pnt{scroll-margin-top:72px;display:flex;gap:4px;margin:0 -4px 18px}
.pnt button{flex:1 1 auto;min-height:46px;padding:0 4px;border:0;border-bottom:2px solid transparent;border-radius:0;background:none;box-shadow:none;color:var(--mute);font-size:clamp(13.5px,3.8vw,15px);font-weight:600;white-space:nowrap}
.pnt button[aria-selected=true]{color:var(--ink);border-bottom-color:var(--ink)}
.pnt i,.pnc{display:inline-flex;align-items:center;justify-content:center;min-width:22px;height:22px;margin-left:5px;padding:0 6px;border-radius:11px;background:var(--ink);color:var(--bg);font:700 12.5px var(--fb,Figtree),sans-serif;vertical-align:3px}
.pnt i{min-width:18px;height:18px;font-size:11px;vertical-align:1px}
.pns{margin:0 0 30px}.modpg .pns h3{margin:0 0 6px;font-size:22px}.pns>p{margin:6px 0}
.pnl{padding:12px 0;border-bottom:1px solid var(--line)}
button.pnl-n{display:block;width:100%;min-height:44px;padding:0;border:0;border-radius:6px;background:none;box-shadow:none;text-align:left;color:var(--ink)}
.pnl-n b{display:block;font-size:16.5px;font-weight:600;word-break:break-word}.pnl-n>span{display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;margin-top:3px}.pnl-n small{font-size:13.5px;color:var(--mute);font-weight:400}
.pnl-b,.pnf{display:flex;gap:8px;flex-wrap:wrap}.pnl-b{margin-top:10px}.pnl-b button{flex:1 1 0;min-height:46px}.modpg .pnl-b button{box-shadow:none}.pnl:has(.pnl-b>button:only-child){display:flex;align-items:center;gap:12px}.pnl:has(.pnl-b>button:only-child) .pnl-n{flex:1}.pnl:has(.pnl-b>button:only-child) .pnl-b{margin:0;flex:none}
.pnl .tag,#lpanel p>.tag,.pns .tag{margin:0;font-size:13px;font-weight:600;padding:2px 10px}
:is(.modpg,#lpanel) .tag.on{border-color:color-mix(in oklab,#2f9d5a 60%,transparent);color:color-mix(in oklab,#2f9d5a 62%,var(--ink))}
:is(.modpg,#lpanel) .tag.wait{border-color:color-mix(in oklab,#d08a1a 70%,transparent);color:color-mix(in oklab,#c07a10 60%,var(--ink))}
:is(.modpg,#lpanel) .tag.off{border-color:color-mix(in oklab,#d0453a 60%,transparent);color:color-mix(in oklab,#d0453a 62%,var(--ink))}
.pnv{display:flex;align-items:baseline;gap:8px}.pnv b{font-family:var(--fv);font-weight:500;font-size:44px;line-height:1}.pnv span{font-size:17px;color:var(--mute)}
.pnbar{height:10px;margin:10px 0 8px;border-radius:5px;background:color-mix(in oklab,var(--ink) 14%,transparent);overflow:hidden}.pnbar i{display:block;height:100%;min-width:3px;border-radius:5px;background:var(--ink)}.pnbar.quase i{background:#d08a1a}.pnbar.cheio i{background:#d0453a}
.pnd{margin:4px 0 14px}.pnd div{display:flex;justify-content:space-between;gap:12px;padding:10px 0;border-bottom:1px solid var(--line)}.pnd dt{color:var(--mute)}.pnd dd{margin:0;font-weight:600;font-variant-numeric:tabular-nums}
.pnav{margin:0 0 26px;padding:16px;border-radius:16px;border:1px solid var(--line);background:var(--card)}.pnav p{margin:4px 0 12px}
.pnf{flex-wrap:nowrap;overflow-x:auto;margin:12px -16px 4px;padding:2px 16px 8px;scrollbar-width:none}.pnf::-webkit-scrollbar{display:none}.pnf button{flex:none;min-height:44px;padding:0 14px;border-radius:22px;font-size:14.5px}.pnf button.on{background:var(--ink);color:var(--bg);border-color:var(--ink)}.pnf small{opacity:.75;font-size:13px}
#pnq{width:100%;min-height:50px;font-size:16px}
.pnvz{padding:18px 0}
.pnm{display:flex;align-items:center;justify-content:space-between;gap:8px}.modpg .pnm h3{margin:0}.pnm button{width:48px;min-height:48px;padding:0;font-size:24px;line-height:1}.pnm button:disabled{opacity:.3}
.pn2{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:16px 0}.pn2 span,.pn2 small{display:block;color:var(--mute);font-size:14px}.pn2 b{display:block;font-family:var(--fv);font-weight:500;font-size:clamp(26px,7.6vw,32px);line-height:1.2;white-space:nowrap}
.pnh{display:grid;grid-template-columns:52px 1fr auto;gap:10px;align-items:baseline;padding:11px 0;border-bottom:1px solid var(--line)}.pnh>span:first-child{color:var(--mute);font-variant-numeric:tabular-nums}.pnh b{font-variant-numeric:tabular-nums;font-weight:600}.pnh.dev b{color:var(--mute);font-weight:400}details .pnh{grid-template-columns:1fr auto}
.pnlb{display:block;margin-top:14px;font-size:14.5px;color:var(--mute)}.pnlb input{display:block;width:100%;min-height:48px;margin-top:5px;font-size:16px;color:var(--ink)}
.pn2f{display:grid;grid-template-columns:1fr 1fr;gap:0 12px;align-items:end}
.modpg .row{margin-top:12px}.modpg .row button,.modpg .row .btn,#lpanel .row button{min-height:46px}.modpg .row input{flex:1 1 200px;min-height:46px}
.modpg details{border-top:1px solid var(--line)}.modpg summary{min-height:52px;display:flex;align-items:center;cursor:pointer;font-weight:600}.modpg details[open]{padding-bottom:14px}
.pnx{margin-top:22px}.pnmsg{margin:0 0 12px;padding:12px 14px;border-radius:12px;background:var(--card);border:1px solid var(--line);font-weight:600}
.pnup{text-align:center;margin-top:8px}.pnup .lnk,.pns>.lnk{padding:0;display:inline-flex;align-items:center;min-height:44px;margin:0}.pnpriv{margin-top:18px}
@media (min-width:600px){.pnl{display:flex;align-items:center;gap:16px}.pnl-n{flex:1}.pnl-b{margin:0}.pnl-b button{flex:none}}`;
export function cria(C){
{const s=document.createElement('style');s.textContent=CSS;document.head.appendChild(s)}
const {F,fs,esc,ms,dur,quando,dia,timeout,toast,DIA}=C,M=()=>C.M();
const E={aba:'resumo',q:'',f:'todos',n:40,mes:0};
const CAP=600; // pessoas por dia que o plano grátis do Firebase aguenta com folga (medido em 22/12/2026)
const FORMA={pix:'Pix',dinheiro:'Dinheiro',cortesia:'Cortesia'};
const mesK=(d=0)=>{const x=new Date();x.setDate(1);x.setMonth(x.getMonth()+d);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')};
const mesN=k=>{const [y,m]=k.split('-').map(Number),s=new Date(y,m-1,1).toLocaleDateString('pt-BR',{month:'long',year:'numeric'});return s[0].toUpperCase()+s.slice(1)};
const din=(c,via)=>(via==='dinheiro'?'€ ':'R$ ')+(c/100).toFixed(2).replace('.',',').replace(/\B(?=(\d{3})+,)/g,'.');
const dm=t=>new Date(t).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'});
const pl=(n,a,b)=>n+' '+(n===1?a:b);
const precos=()=>Object.assign({},C.PRECOS0,(M().acfg||{}).precos||{}),precoDe=(via,primeiro)=>{const p=precos()[via==='dinheiro'?'EU':'BR'];return primeiro?p.p:p.m};
const vale=()=>{const c=M().acfg||{};return !!c.on&&Date.now()>=(c.desde||0)};

/* ---------- as pessoas ---------- */
function pessoas(){const now=Date.now(),cort=new Set(M().acesso.map(x=>x.h)),d7=[...Array(7)].map((_,i)=>dia(new Date(now-i*DIA)));
 return M().uso.filter(x=>x.user).map(x=>{const a=M().ass.get(x.id)||{},ativa=(a.ate||0)>now,d=ativa?Math.max(0,Math.ceil((a.ate-now)/DIA)-1):-1,c=cort.has(x.h)||!!a.livre;
  return {id:x.id,user:x.user,x,a,d,cort:c,st:c?'cortesia':ativa?(d<=3?'vencendo':'ativa'):a.ate?'vencida':'nova',
   avisou:!c&&ms(x.pagou)>(a.t||0)&&ms(x.pagou)>now-15*DIA,fila:!c&&!a.ate&&!!x.fila,s7:d7.reduce((t,k)=>t+((x.dias||{})[k]||0),0)}})}
const ativas=()=>{const now=Date.now();let n=0;M().ass.forEach(a=>{if((a.ate||0)>now&&!a.livre)n++});return n};
const maxV=()=>(M().vagas&&M().vagas.max)||0;
const TAG={cortesia:()=>['','cortesia'],ativa:p=>['on','paga até '+dm(p.a.ate)],vencendo:p=>['wait',p.d===0?'termina hoje':'termina em '+pl(p.d,'dia','dias')],vencida:p=>['off','venceu em '+dm(p.a.ate)],nova:()=>['','não assinou']};
const tag=p=>{const [c,t]=TAG[p.st](p);return `<span class="tag ${c}">${esc(t)}</span>`};
const linha=(p,bt,sub)=>`<div class="pnl"><button class="pnl-n" data-p="abre" data-id="${esc(p.id)}"><b data-noi18n>@${esc(p.user)}</b><span>${tag(p)}${sub?`<small>${esc(sub)}</small>`:''}</span></button>${bt?`<div class="pnl-b">${bt}</div>`:''}</div>`;
const btLib=p=>`<button class="pri" data-p="lib" data-v="pix" data-id="${esc(p.id)}">Recebi o Pix</button><button data-p="lib" data-v="dinheiro" data-id="${esc(p.id)}">Recebi em euro</button>`;
const lembHoje=p=>(p.a.lemb||0)>Date.now()-20*36e5;
const btLemb=p=>`<button data-p="lemb" data-id="${esc(p.id)}">${lembHoje(p)?'Lembrar de novo':'Lembrar'}</button>`;

/* ---------- resumo ---------- */
function bloco(t,l,f,mais){return l.length?`<section class="pns"><h3>${esc(t)} <span class="pnc">${l.length}</span></h3>${l.slice(0,5).map(f).join('')}${l.length>5?`<button class="lnk" data-p="filtro" data-id="${mais}">Ver ${l.length===6?'mais 1':'mais '+(l.length-5)}</button>`:''}</section>`:''}
function vagasHtml(){const mx=maxV();if(!mx)return '';const v=vale(),us=v?ativas():(M().vagas.usadas||0),pc=Math.min(100,Math.round(us/mx*100)),li=mx-us;
 return `<section class="pns"><h3>Vagas</h3><div class="pnv"><b>${us}</b><span>de ${mx}</span></div><div class="pnbar ${pc>=100?'cheio':pc>=85?'quase':''}" role="img" aria-label="${pc}% das vagas ocupadas"><i style="width:${pc}%"></i></div>
 <p class="small">${v?(li>0?`${pl(li,'vaga livre','vagas livres')}. Cada assinatura ativa ocupa uma.`:'Lotado. Quem é novo vê a lista de espera; quem renova continua entrando.'):'Começam a contar em 9 de janeiro.'} O servidor aguenta cerca de ${CAP} pessoas por dia.</p>
 <button data-p="aba" data-id="ajustes">Mudar o número de vagas</button></section>`}
function doMes(k){const l=M().pagosM[k]||[],now=Date.now(),ini=new Date(k+'-01T00:00:00').getTime(),p=l.filter(x=>!x.dev);let sairam=0;M().ass.forEach(a=>{if((a.ate||0)>=ini&&a.ate<now)sairam++});
 const soma=v=>p.filter(x=>x.via===v).reduce((t,x)=>t+(x.v||0),0);return {l,novas:p.filter(x=>x.p1).length,ren:p.filter(x=>!x.p1&&x.via!=='cortesia').length,sairam,pix:soma('pix'),eur:soma('dinheiro'),nPix:p.filter(x=>x.via==='pix').length,nEur:p.filter(x=>x.via==='dinheiro').length,dev:l.filter(x=>x.dev)}}
function usoHtml(){const now=Date.now(),d14=[...Array(14)].map((_,i)=>dia(new Date(now-(13-i)*DIA))),U=M().uso,tot=d14.map(k=>U.reduce((t,x)=>t+((x.dias||{})[k]||0),0)),mx=Math.max(1,...tot),gente=U.filter(x=>(x.dias||{})[d14[13]]).length;
 return `<section class="pns"><h3>Uso do app</h3><div class="bars" role="img" aria-label="Minutos de uso por dia, últimos 14 dias">${tot.map((v,i)=>`<i class="${v?'':'z'}" style="height:${v?Math.max(4,Math.round(v/mx*100)):2}%" title="${esc(d14[i].slice(8)+'/'+d14[i].slice(5,7)+': '+dur(v))}"></i>`).join('')}</div><div class="bx"><span>${esc(d14[0].slice(8)+'/'+d14[0].slice(5,7))}</span><span>hoje: ${esc(dur(tot[13]))}</span></div><p class="small">${pl(gente,'pessoa usou','pessoas usaram')} hoje, de ${pl(U.length,'conta','contas')}.</p></section>`}
function ajudaL(){let v=[];try{v=JSON.parse(localStorage.getItem('lumen-ajuda-vista')||'[]')}catch(e){}const l=[];M().uso.forEach(x=>(x.ajuda||[]).forEach(a=>{const id=(x.id||'')+':'+a.d;if(!v.includes(id))l.push({...a,id,user:a.user||x.user||''})}));return l.sort((a,b)=>b.d-a.d)}
const ajudaHtml=a=>`<div class="ps"><div class="nm" data-noi18n>${esc(a.user?'@'+a.user:'sem nome de usuário')}</div><div class="ds">${esc(new Date(a.d).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}))}</div><p style="white-space:pre-wrap;margin:6px 0">${esc(a.t)}</p>${a.c?`<p class="small" data-noi18n>Resposta para: ${esc(a.c)}</p>`:''}<div class="row"><button data-lp="ajvista" data-id="${esc(a.id)}">Resolvida</button></div></div>`;
function resumo(){const P=pessoas(),av=P.filter(p=>p.avisou).sort((a,b)=>ms(a.x.pagou)-ms(b.x.pagou)),ve=P.filter(p=>p.st==='vencendo'&&!p.avisou).sort((a,b)=>a.a.ate-b.a.ate),fi=vale()?P.filter(p=>p.fila&&!p.avisou).sort((a,b)=>ms(a.x.fila)-ms(b.x.fila)):[],aj=ajudaL(),pd=C.pedidosHtml(),r=doMes(mesK()),c=M().acfg||{};
 const nada=!av.length&&!ve.length&&!fi.length&&!aj.length&&!pd;
 return `${c.on?'':`<div class="pnav"><b>A cobrança está desligada</b><p class="small">O app está aberto para todos.</p><button data-p="aba" data-id="ajustes">Abrir os ajustes</button></div>`}
 ${nada?'<section class="pns pnok"><h3>Tudo em dia</h3><p class="small">Ninguém esperando você agora. Quem pagar e avisar aparece aqui.</p></section>':''}
 ${bloco('Avisaram que pagaram',av,p=>linha(p,btLib(p),'avisou '+quando(ms(p.x.pagou)).replace('online agora','agora')),'avisou')}
 ${bloco('Terminam em até 3 dias',ve,p=>linha(p,btLemb(p),lembHoje(p)?'você já lembrou':ms(p.x.ultimo)>p.a.ate-4*DIA?'já viu o aviso no app':'ainda não abriu o app'),'vencendo')}
 ${bloco('Lista de espera',fi,p=>linha(p,btLib(p),'entrou '+quando(ms(p.x.fila)).replace('online agora','agora')),'fila')}${pd}
 ${aj.length?`<section class="pns"><h3>Mensagens de ajuda <span class="pnc">${aj.length}</span></h3>${aj.map(ajudaHtml).join('')}</section>`:''}
 ${vagasHtml()}
 <section class="pns"><h3>${esc(mesN(mesK()))}</h3><dl class="pnd"><div><dt>Assinaturas ativas</dt><dd>${ativas()}</dd></div><div><dt>Novas no mês</dt><dd>${r.novas}</dd></div><div><dt>Renovaram</dt><dd>${r.ren}</dd></div><div><dt>Venceram sem renovar</dt><dd>${r.sairam}</dd></div><div><dt>Recebido por Pix</dt><dd>${din(r.pix,'pix')}</dd></div><div><dt>Recebido em euro</dt><dd>${din(r.eur,'dinheiro')}</dd></div></dl><button data-p="aba" data-id="dinheiro">Ver os pagamentos</button></section>
 ${usoHtml()}`}

/* ---------- pessoas ---------- */
const FIL=[['todos','Todas'],['avisou','Avisou que pagou'],['ativa','Em dia'],['vencendo','Vencendo'],['vencida','Vencidas'],['nova','Não assinaram'],['fila','Na espera'],['cortesia','Cortesia']];
const passa=(p,f)=>f==='todos'||(f==='avisou'?p.avisou:f==='fila'?p.fila:p.st===f);
function listaHtml(){const q=E.q.trim().toLowerCase().replace(/^@/,''),l=pessoas().filter(p=>(q?p.user.toLowerCase().includes(q):passa(p,E.f)));
 const o={vencendo:0,ativa:1,vencida:2,nova:3,cortesia:4};l.sort((a,b)=>((b.user===q)-(a.user===q))||(b.avisou-a.avisou)||(o[a.st]-o[b.st])||((a.a.ate||0)-(b.a.ate||0))||b.s7-a.s7);
 return (l.slice(0,E.n).map(p=>linha(p,p.avisou?btLib(p):p.st==='vencendo'?btLemb(p):'',(p.avisou?'avisou que pagou · ':'')+(p.s7?dur(p.s7)+' na semana':'não usou na semana'))).join('')||`<p class="small pnvz">${q?'Ninguém com esse @. A pessoa precisa terminar a entrada do app para aparecer aqui.':'Ninguém aqui agora.'}</p>`)+(l.length>E.n?`<button data-p="mais">Ver mais ${Math.min(40,l.length-E.n)} de ${l.length-E.n}</button>`:'')}
function pessoasHtml(){const P=pessoas(),sem=M().uso.length-P.length;
 return `<input type="search" id="pnq" placeholder="Buscar @usuário" value="${esc(E.q)}" aria-label="Buscar pessoa pelo nome de usuário" autocomplete="off" autocapitalize="none" spellcheck="false">
 <div class="pnf" role="group" aria-label="Filtrar">${FIL.map(([k,n])=>[k,n,P.filter(p=>passa(p,k)).length]).filter(([k,,n])=>n||k==='todos'||k===E.f).map(([k,n,c])=>`<button data-p="filtro" data-id="${k}" aria-pressed="${E.f===k}" class="${E.f===k?'on':''}">${n} <small>${c}</small></button>`).join('')}</div>
 <div id="pnlista">${listaHtml()}</div>${sem>0?`<p class="small">${pl(sem,'conta ainda sem nome de usuário: a pessoa não terminou a entrada.','contas ainda sem nome de usuário: as pessoas não terminaram a entrada.')}</p>`:''}`}

/* ---------- ficha ---------- */
let FICHA=null;
function fichaHtml(id){const p=pessoas().find(x=>x.id===id);if(!p)return '<p>Esta pessoa não está mais aqui.</p>';const a=p.a,now=Date.now(),h=(a.hist||[]).slice().reverse(),pode15=a.n===1&&a.pid&&a.via!=='cortesia'&&a.t>now-15*DIA&&p.st!=='vencida',des=a.pid&&a.t>now-3*DIA;
 return `<h2 data-noi18n>@${esc(p.user)}</h2><p>${tag(p)}${p.avisou?` <span class="tag wait">avisou que pagou ${esc(quando(ms(p.x.pagou)).replace('online agora','agora'))}</span>`:''}</p>
 <dl class="pnd"><div><dt>Uso nesta semana</dt><dd>${esc(dur(p.s7))}</dd></div><div><dt>Último uso</dt><dd>${esc(quando(ms(p.x.ultimo)))}</dd></div>${a.desde?`<div><dt>Assina desde</dt><dd>${dm(a.desde)}</dd></div>`:''}${a.n?`<div><dt>Meses liberados</dt><dd>${a.n}</dd></div>`:''}</dl>
 ${p.cort?C.cortHtml(p.x.h,p.id):`<h3>${p.st==='ativa'||p.st==='vencendo'?'Renovar por mais 30 dias':'Liberar 30 dias'}</h3><p class="small">Só libere depois de ver o dinheiro na conta. Print de comprovante pode ser falso.</p>
 <div class="row"><button class="pri" data-p="lib" data-v="pix" data-id="${esc(id)}">Pix, ${din(precoDe('pix',!a.n),'pix')}</button><button data-p="lib" data-v="dinheiro" data-id="${esc(id)}">Dinheiro, ${din(precoDe('dinheiro',!a.n),'dinheiro')}</button><button data-p="lib" data-v="cortesia" data-id="${esc(id)}">30 dias grátis</button><button data-p="cort" data-id="${esc(id)}">Cortesia sem prazo</button></div>
 ${p.d>=0&&p.d<=7?`<div class="row">${btLemb(p)}</div>`:''}`}
 ${h.length?`<h3>Pagamentos</h3>${h.map(x=>`<div class="pnh"><span>${dm(x.t)}</span><span>${FORMA[x.via]||''}</span><b>${x.via==='cortesia'?'':din(x.v||0,x.via)}</b></div>`).join('')}`:''}
 ${!p.cort&&(des||pode15)?`<div class="row pnx">${des?`<button data-p="desf" data-id="${esc(id)}">Desfazer a última liberação</button>`:''}${pode15?`<button data-p="dev" data-id="${esc(id)}">Marcar como devolvido</button>`:''}</div>${pode15?`<p class="small">Devolução: até ${dm(a.t+15*DIA)}. Devolva o dinheiro primeiro; marcar aqui tira do total e fecha o acesso.</p>`:''}`:''}`}
function ficha(id){FICHA=id;C.panel(fichaHtml(id));liga(document.getElementById('lpanel'))}
const fichaAberta=()=>FICHA&&document.getElementById('lpanel');

/* ---------- dinheiro ---------- */
async function mesLe(k){if(M().pagosM[k])return;try{const s=await timeout(F.getDoc(F.doc(fs,'pagos/'+k)),8000);M().pagosM[k]=s.exists()?Object.entries(s.data().itens||{}).map(([id,x])=>({id,...x})):[]}catch(e){toast('Não foi possível abrir este mês. Confira a internet.')}}
function dinheiroHtml(){const k=mesK(E.mes),l=M().pagosM[k];if(!l){mesLe(k).then(()=>pinta());return '<p class="small">Carregando…</p>'}const r=doMes(k),L=l.slice().sort((a,b)=>b.t-a.t);
 return `<div class="pnm"><button data-p="mes" data-id="-1" aria-label="Mês anterior">‹</button><h3>${esc(mesN(k))}</h3><button data-p="mes" data-id="1" aria-label="Mês seguinte" ${E.mes>=0?'disabled':''}>›</button></div>
 <div class="pn2"><div><span>Pix</span><b>${din(r.pix,'pix')}</b><small>${pl(r.nPix,'pagamento','pagamentos')}</small></div><div><span>Dinheiro</span><b>${din(r.eur,'dinheiro')}</b><small>${pl(r.nEur,'pagamento','pagamentos')}</small></div></div>
 ${r.dev.length?`<p class="small">Fora do total: ${pl(r.dev.length,'devolução','devoluções')}.</p>`:''}
 ${L.length?`<div class="row"><button data-p="resumo">Copiar resumo</button><button data-p="csv">Baixar planilha</button></div><p class="small">Compare com o extrato antes do acerto. Aqui só conta o que você liberou.</p>${L.map(x=>`<div class="pnh ${x.dev?'dev':''}"><span>${dm(x.t)}</span><span data-noi18n>@${esc(x.user||'?')}</span><b>${x.dev?'devolvido':x.via==='cortesia'?'cortesia':din(x.v||0,x.via)}</b></div>`).join('')}`:'<p class="small pnvz">Nenhum pagamento neste mês.</p>'}`}

/* ---------- ajustes ---------- */
function ajustesHtml(){const c=M().acfg||{},on=!!c.on,P=precos(),dd=c.desde?dia(new Date(c.desde)):'2027-01-09',pr=(id,r,v)=>`<label class="pnlb">${r}<input id="${id}" inputmode="decimal" value="${(v/100).toFixed(2).replace('.',',')}"></label>`;
 return `<section class="pns"><h3>Cobrança</h3><p><span class="tag ${on?'on':''}">${vale()?'ligada':on?'ligada, começa em '+dm(c.desde):'desligada'}</span></p>
 <label class="pnlb">WhatsApp do Lumen, com o código do país<input id="aswh" type="tel" inputmode="tel" placeholder="34 600 000 000" value="${esc(c.whats||'')}" autocomplete="off"></label>
 <label class="pnlb">Começa a valer em<input id="asde" type="date" value="${dd}"></label>
 <div class="pn2f">${pr('asbp','Pix, primeiro mês (R$)',P.BR.p)}${pr('asbm','Pix, por mês (R$)',P.BR.m)}${pr('asep','Euro, primeiro mês (€)',P.EU.p)}${pr('asem','Euro, por mês (€)',P.EU.m)}</div>
 <div class="row"><button data-p="salva">Salvar</button><button data-lp="asver">Ver a tela trancada</button></div>
 <p class="small">${on?'Desligar abre o app para todo mundo de novo. Os pagamentos continuam guardados.':'Ao ligar, quem não pagou vê a tela trancada a partir da data acima. Quem tem cortesia não paga.'}</p><div class="row"><button class="${on?'':'pri'}" data-p="ligar" data-on="${on?0:1}">${on?'Desligar a cobrança':'Ligar a cobrança'}</button></div></section>
 ${maxV()?`<section class="pns"><h3>Vagas</h3><label class="pnlb">Quantas pessoas podem assinar<input type="number" id="pnmax" min="1" max="100000" value="${maxV()}" inputmode="numeric"></label><p class="small">O servidor grátis aguenta cerca de ${CAP} pessoas por dia. Suba aos poucos: 100, 200, 400, ${CAP}.</p><div class="row"><button data-p="vagas">Salvar as vagas</button></div></section>`:''}
 <section class="pns"><h3>Lembrete antes de vencer</h3><p class="small">O app avisa sozinho 3 dias antes, e todo dia até renovar. Quem instalou no Android e permitiu recebe também um aviso na tela do celular. O botão "Lembrar", no Resumo, abre o WhatsApp com a mensagem pronta.</p></section>
 ${C.extrasHtml()}`}

/* ---------- desenho ---------- */
const ABAS=[['resumo','Resumo'],['pessoas','Pessoas'],['dinheiro','Dinheiro'],['ajustes','Ajustes']];
function pinta(){const el=document.getElementById('lmod');if(!el)return;const m=M(),h=new Date(m.t).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}),pend=pessoas().filter(p=>p.avisou).length;
 el.innerHTML=`${m.msg?`<p class="pnmsg" role="status">${esc(m.msg)}</p>`:''}${C.alertaHtml()}<div class="pnt" role="tablist" aria-label="Painel">${ABAS.map(([k,n])=>`<button role="tab" aria-selected="${E.aba===k}" data-p="aba" data-id="${k}">${n}${k==='resumo'&&pend?`<i aria-label="${pend} avisaram que pagaram">${pend}</i>`:''}</button>`).join('')}</div>
 <div class="pnc0">${E.aba==='pessoas'?pessoasHtml():E.aba==='dinheiro'?dinheiroHtml():E.aba==='ajustes'?ajustesHtml():resumo()}</div>
 <p class="pnup small">Atualizado às ${h}. <button class="lnk" data-p="atualiza">Atualizar</button></p>`;m.msg='';
 C.bindLp(el);liga(el);const q=el.querySelector('#pnq');if(q)q.oninput=()=>{E.q=q.value;E.n=40;repinta()};cheio()}
function repinta(){const l=document.getElementById('pnlista');if(l){l.innerHTML=listaHtml();liga(l)}}
/* avisa o app de quem ainda não assinou que as vagas acabaram (ou que abriram) */
function cheio(){const c=M().acfg||{},v=vale()&&maxV()>0&&ativas()>=maxV();if(c.on&&!!c.cheio!==v){c.cheio=v;F.setDoc(F.doc(fs,'config/assina'),{cheio:v},{merge:true}).catch(()=>{})}}
function liga(el){if(el)el.querySelectorAll('[data-p]').forEach(b=>{b.onclick=()=>acao(b.dataset.p,b)})}
const duas=(b,t)=>{if(b.dataset.ok==='1')return true;const o=b.innerHTML;b.dataset.ok='1';b.textContent=t;setTimeout(()=>{if(b.isConnected&&!b.disabled){delete b.dataset.ok;b.innerHTML=o}},6000);return false};
const fim=(t)=>{toast(t);const f=fichaAberta();pinta();if(f)ficha(FICHA)};

/* ---------- gravações ---------- */
/* fim do dia, 30 dias depois; quem renova antes não perde os dias que faltam */
const ateDe=(ate,now)=>{const d=new Date(Math.max(now,ate||0)+30*DIA);d.setHours(23,59,59,0);return d.getTime()};
const ref=p=>F.doc(fs,p),guarda=b=>timeout(b.commit(),10000);
async function libera(id,via){const x=M().uso.find(y=>y.id===id),s=await timeout(F.getDoc(ref('assina/'+id)),8000),a=s.exists()?s.data():{},now=Date.now(),n=a.n||0,pid='p'+now.toString(36)+Math.random().toString(36).slice(2,5),mes=mesK(),gr=via==='cortesia',v=gr?0:precoDe(via,!n),it={uid:id,user:x.user||'',via,v,t:now};if(!n&&!gr)it.p1=1;
 const d={user:x.user||'',ate:ateDe(a.ate,now),n:gr?n:n+1, /* cortesia não gasta o desconto do primeiro mês */ t:now,via,ant:a.ate||0,antT:a.t||0,pid,mes,desde:a.desde||now,hist:[...(a.hist||[]),{t:now,via,v,pid}].slice(-24)},b=F.writeBatch(fs);
 b.set(ref('assina/'+id),d);b.set(ref('pagos/'+mes),{itens:{[pid]:it}},{merge:true});await guarda(b);M().ass.set(id,d);(M().pagosM[mes]=M().pagosM[mes]||[]).push({id:pid,...it});return d.ate}
async function desfaz(id){const a=M().ass.get(id);if(!a||!a.pid)return;const b=F.writeBatch(fs),d=a.ant?{user:a.user||'',ate:a.ant,n:Math.max(0,a.n-(a.via==='cortesia'?0:1)),t:a.antT||0,via:a.via,desde:a.desde||0,hist:(a.hist||[]).filter(h=>h.pid!==a.pid)}:null;
 if(d)b.set(ref('assina/'+id),d);else b.delete(ref('assina/'+id));b.set(ref('pagos/'+a.mes),{itens:{[a.pid]:F.deleteField()}},{merge:true});await guarda(b);if(d)M().ass.set(id,d);else M().ass.delete(id);if(M().pagosM[a.mes])M().pagosM[a.mes]=M().pagosM[a.mes].filter(x=>x.id!==a.pid)}
async function devolve(id){const a=M().ass.get(id),now=Date.now(),d={...a,ate:now-1000,dev:now};delete d.pid;const b=F.writeBatch(fs);b.set(ref('assina/'+id),d);b.set(ref('pagos/'+a.mes),{itens:{[a.pid]:{dev:now}}},{merge:true});await guarda(b);M().ass.set(id,d);const x=(M().pagosM[a.mes]||[]).find(y=>y.id===a.pid);if(x)x.dev=now}
function leCfg(){const g=id=>(document.getElementById(id)||{}).value||'',num=id=>{const v=Math.round(parseFloat(g(id).replace(/\s/g,'').replace(',','.'))*100);return v>=0&&v<1000000?v:NaN},w=g('aswh').replace(/\D/g,''),d=new Date(g('asde')+'T00:00:00').getTime(),pr={BR:{p:num('asbp'),m:num('asbm')},EU:{p:num('asep'),m:num('asem')}};
 if([pr.BR.p,pr.BR.m,pr.EU.p,pr.EU.m].some(isNaN))return {erro:'Confira os preços: use números, como 19,90.'};if(!d)return {erro:'Escolha a data em que começa a valer.'};if(w&&(w.length<9||w.length>15))return {erro:'O WhatsApp precisa do código do país, como 34 ou 55.'};return {whats:w,desde:d,precos:pr}}
const lembTxt=p=>{const v=din(precoDe(p.a.via==='dinheiro'?'dinheiro':'pix',false),p.a.via),q=p.d===0?'termina hoje':'termina em '+pl(p.d,'dia','dias')+', em '+dm(p.a.ate);return `Paz e bem, @${p.user}! A sua assinatura do Lumen ${q}. Para continuar a caminhada, é só renovar por ${v}${p.a.via==='dinheiro'?'':', no Pix'}. Os dias que faltam não se perdem.`};
function resumoTxt(){const k=mesK(E.mes),r=doMes(k);return `Lumen, ${mesN(k)}\nPix: ${din(r.pix,'pix')} (${pl(r.nPix,'pagamento','pagamentos')})\nDinheiro: ${din(r.eur,'dinheiro')} (${pl(r.nEur,'pagamento','pagamentos')})\nNovas: ${r.novas} · Renovações: ${r.ren}${r.dev.length?' · Devoluções: '+r.dev.length:''}`}
function csv(){const k=mesK(E.mes),q=s=>'"'+String(s).replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')+'"',l=(M().pagosM[k]||[]).slice().sort((a,b)=>a.t-b.t).map(x=>[new Date(x.t).toLocaleDateString('pt-BR'),x.user||'',FORMA[x.via]||'',x.via==='dinheiro'?'EUR':'BRL',((x.v||0)/100).toFixed(2).replace('.',','),x.dev?'devolvido':'recebido'].map(q).join(';'));
 const b=new Blob(['\ufeff'+['"Data";"Usuário";"Forma";"Moeda";"Valor";"Situação"',...l].join('\r\n')],{type:'text/csv;charset=utf-8'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='lumen-pagamentos-'+k+'.csv';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}

async function acao(k,b){const id=b.dataset.id,topo=()=>{pinta();const t=document.querySelector('.pnt');if(t)t.scrollIntoView({block:'start'})},p=()=>pessoas().find(x=>x.id===id);
 if(k==='aba'){E.aba=id;return topo()}
 if(k==='filtro'){E.aba='pessoas';E.f=id;E.q='';E.n=40;return b.closest('.pnf')?pinta():topo()}
 if(k==='mais'){E.n+=40;return repinta()}
 if(k==='abre')return ficha(id);
 if(k==='mes'){E.mes=Math.min(0,E.mes+Number(id));return pinta()}
 if(k==='atualiza'){b.disabled=true;b.textContent='Atualizando…';return C.recarrega()}
 if(k==='lib'){const x=p(),v=b.dataset.v;if(!x)return;if(!x.a.ate&&vale()&&maxV()&&ativas()>=maxV()){toast('As vagas estão cheias. Aumente o número em Ajustes.');return}
  const hoje=(x.a.t||0)>Date.now()-DIA&&x.d>=0;if(!duas(b,hoje?'Já liberada hoje. Somar mais 30 dias?':v==='pix'?'Confirmar: o Pix caiu':v==='dinheiro'?'Confirmar: recebi':'Confirmar: 30 dias grátis'))return;
  b.disabled=true;try{const a=await libera(id,v);fim('Liberado até '+dm(a)+'. O app da pessoa já abriu.')}catch(e){b.disabled=false;delete b.dataset.ok;toast('Não foi possível liberar. Confira a internet.')}return}
 if(k==='cort'||k==='cortfim'){const x=p();if(!x||!duas(b,k==='cort'?'Confirmar: nunca paga':'Confirmar: tirar'))return;b.disabled=true;try{await (k==='cort'?C.cortDa(id,x.user):C.cortTira(id));fim(k==='cort'?'Cortesia dada a @'+x.user+'.':'Cortesia retirada.')}catch(e){b.disabled=false;delete b.dataset.ok;toast('Não foi possível. Confira a internet.')}return}
 if(k==='desf'||k==='dev'){if(!duas(b,k==='desf'?'Confirmar: desfazer':'Confirmar: já devolvi'))return;b.disabled=true;try{await (k==='desf'?desfaz(id):devolve(id));fim(k==='desf'?'Desfeito.':'Marcado como devolvido. O acesso fechou.')}catch(e){b.disabled=false;delete b.dataset.ok;toast('Não foi possível. Confira a internet.')}return}
 if(k==='lemb'){const x=p();if(!x)return;window.open('https://wa.me/?text='+encodeURIComponent(lembTxt(x)),'_blank','noopener');const l=Date.now();x.a.lemb=l;F.setDoc(ref('assina/'+id),{lemb:l},{merge:true}).catch(()=>{});return fim('No WhatsApp, escolha a conversa com @'+x.user+'.')}
 if(k==='resumo'){toast(await C.copiar(resumoTxt())?'Resumo copiado.':'Não foi possível copiar.');return}
 if(k==='csv')return csv();
 if(k==='vagas'){const n=parseInt((document.getElementById('pnmax')||{}).value,10),mi=vale()?ativas():(M().vagas.usadas||0);if(!(n>=Math.max(1,mi)&&n<=100000)){toast('Use um número a partir de '+Math.max(1,mi)+'.');return}
  if(n>CAP&&!duas(b,'Passa de '+CAP+'. Confirmar?'))return;b.disabled=true;try{await timeout(F.updateDoc(ref('config/vagas'),{max:n}),8000);M().vagas.max=n;fim('Agora são '+n+' vagas.')}catch(e){b.disabled=false;toast('Não foi possível salvar. Confira a internet.')}return}
 if(k==='salva'||k==='ligar'){const c=leCfg();if(c.erro){toast(c.erro);return}const on=k==='ligar'?b.dataset.on==='1':!!(M().acfg&&M().acfg.on);if(on&&!c.whats){toast('Coloque o WhatsApp do Lumen antes de ligar.');return}
  if(k==='ligar'&&!duas(b,on?(c.desde<=Date.now()?'Confirmar: trancar agora':'Confirmar: trancar em '+dm(c.desde)):'Confirmar: abrir para todos'))return;b.disabled=true;
  try{const v={...c,on,cheio:false};await timeout(F.setDoc(ref('config/assina'),v),8000);M().acfg=v;C.setCfg(v);fim(k==='salva'?'Salvo.':on?'Cobrança ligada.':'Cobrança desligada. O app está aberto para todos.')}catch(e){b.disabled=false;toast('Não foi possível salvar. Confira a internet.')}return}
}
return {pinta,mesK}}
