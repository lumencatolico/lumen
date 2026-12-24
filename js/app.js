/* Lumen (antes Abba) — aplicativo */
{
const D=window.AB;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const dkey=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const parseD=k=>{const [y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d)};
/* horário da capital do país onde a pessoa mora: Brasília, Lisboa, Madri ou Cidade do Vaticano. Sem país: o do aparelho. */
const TZS={BR:'America/Sao_Paulo',PT:'Europe/Lisbon',ES:'Europe/Madrid',VA:'Europe/Vatican'},TZF={};
function tzAtual(){try{return TZS[S.perfil.pais]||null}catch(e){return null}}
function agora(){const d=new Date(),tz=tzAtual();if(!tz)return d;try{const f=TZF[tz]||(TZF[tz]=new Intl.DateTimeFormat('en-US',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',second:'numeric'}));
 const o={};f.formatToParts(d).forEach(x=>o[x.type]=x.value);return new Date(+o.year,o.month-1,+o.day,+o.hour%24,+o.minute,+o.second,d.getMilliseconds())}catch(e){return d}}
const today=()=>dkey(agora());
const daysAgo=n=>{const d=agora();d.setDate(d.getDate()-n);return dkey(d)};
const addD=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const diffD=(a,b)=>Math.round((parseD(b)-parseD(a))/864e5);
const fmtD=k=>parseD(k).toLocaleDateString(D.LOC||'pt-BR',{day:'numeric',month:'short',year:'numeric'});
const fmtDM=d=>d.toLocaleDateString(D.LOC||'pt-BR',{day:'numeric',month:'short'});
const uidg=()=>Math.random().toString(36).slice(2,10);
const httpsOk=u=>/^https:\/\//i.test(String(u||''));
const clone=o=>JSON.parse(JSON.stringify(o));
const lsGet=k=>{try{return JSON.parse(localStorage.getItem('abba-'+k))}catch(e){return null}};
const lsSet=(k,v)=>{try{localStorage.setItem('abba-'+k,JSON.stringify(v))}catch(e){}};
const ROMAN=['','I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV'];

/* ---------- estado ---------- */
const DEF={
 perfil:{nome:'',santo:null,ok:false,desde:null,medals:[]},
 rot:{habits:[{id:'h1',nome:'Oração da manhã',hora:'07:00'},{id:'h2',nome:'Leitura bíblica',hora:'07:20'},{id:'h3',nome:'Estudo / leitura de livro',hora:'19:00'},{id:'h4',nome:'Santo Terço',hora:'21:00'},{id:'h5',nome:'Exame de consciência',hora:'22:30'}],done:{},auto:{}},
 ter:{log:[],via:[]},ora:{int:[]},dia:{list:[]},nov:{list:[]},
 con:{marks:{},n:{},notas:{},extra:[],last:null,hist:[],pen:'',penOk:false},
 med:{log:[]},esc:{lidos:{},plano:'ev'},liv:{books:[]},can:{mine:[],seg:[],vids:[]},cam:{},regra:{grau:null,ids:[]}
};
const S=clone(DEF);
for(const k in DEF){const v=lsGet(k);if(v&&typeof v==='object')S[k]=Object.assign(clone(DEF[k]),v)}
let db=null,uid=null,assets=null,sample=null,booted=false;
const tm={},ch={},dirty=new Set();
function migrate(){if(S.ora&&S.ora.dia){if(!S.dia.list.length)S.dia.list=S.ora.dia;delete S.ora.dia;dirty.add('dia');dirty.add('ora');lsSet('dia',S.dia);lsSet('ora',S.ora)}}
migrate();
const LIMIT=240000;
function status(t){const e=$('#st');if(e)e.textContent=location.hash==='#confissao'&&/^Salvo na/.test(t)?'A confissão fica só neste celular':t}
function save(k){
 if(k==='dia'){while(JSON.stringify(S.dia).length>200000&&S.dia.list.length>1)S.dia.list.pop()}
 if(k==='ter'&&JSON.stringify(S.ter).length>200000)S.ter.log=S.ter.log.slice(-1500);
 const size=JSON.stringify(S[k]).length;
 lsSet(k,S[k]);
 if(booted&&k!=='perfil')setTimeout(checkMedals,60);
 if(k==='con'){status('A confissão fica só neste celular');return} /* a confissão fica só neste aparelho: nunca vai para a nuvem */
 if(!db||!uid){dirty.add(k);return}
 if(size>LIMIT){toast('Esta seção ficou grande demais para a nuvem. Apague itens antigos.');status('Salvo só neste aparelho');return}
 clearTimeout(tm[k]);
 tm[k]=setTimeout(()=>{const body=clone(S[k]);ch[k]=(ch[k]||Promise.resolve()).then(()=>db.collection('data/users/'+uid).doc(k).set(body)).then(()=>status('Salvo na sua conta')).catch(e=>status('Não salvou na nuvem ('+((e&&e.code)||'erro')+')'))},700);
}

/* ---------- liturgia ---------- */
function easter(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mo=Math.floor((h+l-7*m+114)/31),da=((h+l-7*m+114)%31)+1;return new Date(y,mo-1,da)}
const same=(a,b)=>dkey(a)===dkey(b);
function adventStart(y){const x=new Date(y,11,25),dw=x.getDay();return addD(x,-(dw===0?7:dw)-21)}
function baptism(y){let ep;for(let k=2;k<=8;k++){const t=new Date(y,0,k);if(t.getDay()===0){ep=t;break}}return ep.getDate()>=7?addD(ep,1):addD(ep,7)}
const SOLEN={'12-25':['branco','Natal do Senhor'],'01-01':['branco','Santa Maria, Mãe de Deus'],'12-08':['branco','Imaculada Conceição, solenidade'],'08-15':['branco','Assunção de Nossa Senhora, solenidade'],'11-01':['branco','Todos os Santos, solenidade'],'11-02':['roxo','Fiéis Defuntos'],'06-29':['vermelho','São Pedro e São Paulo, solenidade'],'06-24':['branco','Natividade de São João Batista'],'03-19':['branco','São José, solenidade'],'03-25':['branco','Anunciação do Senhor, solenidade']};
function liturgy(d0){const r=litSeason(d0);if(/Santa|Ramos|Páscoa|Paixão|Cinzas|Pentecostes/.test(r.t))return r;
 const d=new Date(d0.getFullYear(),d0.getMonth(),d0.getDate()),key=x=>pad(x.getMonth()+1)+'-'+pad(x.getDate()),forte=/Advento|Quaresma/.test(r.t);
 let s=SOLEN[key(d)];if(s&&d.getDay()===0&&forte&&key(d)!=='11-02')s=null;
 if(!s&&d.getDay()===1&&forte){const ont=addD(d,-1),k=key(ont);if(SOLEN[k]&&k!=='11-02')s=SOLEN[k]}
 return s?{c:s[0],t:s[1]}:r}
function litSeason(d0){
 const d=new Date(d0.getFullYear(),d0.getMonth(),d0.getDate()),y=d.getFullYear(),E=easter(y),ash=addD(E,-46),palm=addD(E,-7),pent=addD(E,49),adv=adventStart(y);
 const wk=(from)=>Math.floor((d-from)/864e5/7)+1;
 if(d>=new Date(y,11,25))return {c:'branco',t:'Tempo do Natal'};
 if(d>=adv){const g=same(d,addD(adv,14));return {c:g?'rosa':'roxo',t:wk(adv)+'ª semana do Advento'+(g?', domingo Gaudete':'')}}
 if(d<=baptism(y))return {c:'branco',t:same(d,baptism(y))?'Batismo do Senhor':'Tempo do Natal'};
 if(d>=ash&&d<palm){if(same(d,ash))return {c:'roxo',t:'Quarta-feira de Cinzas'};const l=same(d,addD(E,-21));const s1=addD(ash,4);return {c:l?'rosa':'roxo',t:(d<s1?'Início da Quaresma':wk(s1)+'ª semana da Quaresma')+(l?', domingo Laetare':'')}}
 if(same(d,palm))return {c:'vermelho',t:'Domingo de Ramos'};
 if(d>palm&&d<addD(E,-3))return {c:'roxo',t:'Semana Santa'};
 if(same(d,addD(E,-3)))return {c:'branco',t:'Quinta-feira Santa'};
 if(same(d,addD(E,-2)))return {c:'vermelho',t:'Sexta-feira da Paixão'};
 if(same(d,addD(E,-1)))return {c:'roxo',t:'Sábado Santo'};
 if(d>=E&&d<pent)return {c:'branco',t:same(d,E)?'Domingo de Páscoa':wk(E)+'ª semana da Páscoa'};
 if(same(d,pent))return {c:'vermelho',t:'Pentecostes'};
 return {c:'verde',t:'Tempo Comum'};
}

/* ---------- aparência: modo (claro, escuro, preto) e cor principal ---------- */
const LOOK=Object.assign({mode:'dark',acc:'vinho',style:'missal'},lsGet('look')||{}); // Preto é o padrão (dez/2026)
LOOK.style='missal';LOOK.acc='vinho';if(LOOK.mode==='black')LOOK.mode='dark'; // uma identidade só (dez/2026)
const mqDark=window.matchMedia?matchMedia('(prefers-color-scheme: dark)'):null;
const corEscolhida=()=>LOOK.mode==='auto'?(mqDark&&mqDark.matches?'dark':'light'):LOOK.mode;
const noelOn=()=>!!(window.LUMEN_NOEL&&window.LUMEN_NOEL(typeof S==='undefined'||!S?undefined:agora())); /* de 24/12 a 10/01 o app inteiro é Natal */
const effMode=()=>document.documentElement.classList.contains('noel')?'dark':corEscolhida();
const appDark=()=>corEscolhida()!=='light'; /* o leitor continua na cor que a pessoa escolheu */
function applyLook(){const de=document.documentElement;
 de.setAttribute('data-theme',effMode());
 de.setAttribute('data-style','missal');
 let m=document.querySelector('meta[name=theme-color]');if(!m){m=document.createElement('meta');m.name='theme-color';document.head.appendChild(m)}
 m.content=getComputedStyle(de).getPropertyValue('--bg').trim()||'#fff'}
applyLook();
if(mqDark&&mqDark.addEventListener)mqDark.addEventListener('change',()=>{applyLook();if(typeof R!=='undefined'&&R)$('#reader').className=rTheme()});
const rTheme=()=>RP.mod==='simples'?(RP.ths==='preto'||(!RP.ths&&appDark())?'s-preto':'s-branco'):RP.theme==='auto'?(appDark()?(LOOK.mode==='black'?'preto':'noite'):''):RP.theme;

/* ---------- avisos da Igreja (normas da Conferência Episcopal Espanhola) ---------- */
const PRECEITO={'01-01':'Santa Maria, Mãe de Deus','01-06':'Epifania do Senhor','07-25':'Santiago Apóstolo, padroeiro da Espanha','08-15':'Assunção de Nossa Senhora','11-01':'Todos os Santos','12-08':'Imaculada Conceição','12-25':'Natal do Senhor'};
const mdk=d=>pad(d.getMonth()+1)+'-'+pad(d.getDate());
function sJose(y){const E=easter(y),palm=addD(E,-7),d=new Date(y,2,19);return d>=palm&&d<E?addD(palm,-1):d}
function preceito(d){const k=mdk(d);let n=PRECEITO[k]||(same(d,sJose(d.getFullYear()))?'São José':'');if(!n&&d.getDay()!==0)return null;return {nome:n,dom:d.getDay()===0}}
function solene(d){const y=d.getFullYear(),E=easter(y),k=mdk(d);
 if(d>=E&&d<=addD(E,7))return true;if(same(d,addD(E,68)))return true;if(same(d,sJose(y)))return true;
 return ['12-25','01-01','01-06','03-25','06-24','06-29','07-25','08-15','11-01','12-08'].includes(k)}
function avisos(d0){const d=new Date(d0.getFullYear(),d0.getMonth(),d0.getDate()),y=d.getFullYear(),E=easter(y),h=d0.getHours(),L=[],dw=d.getDay(),qua=addD(E,-46);
 const p=preceito(d);
 if(p)L.push({id:'missa',ic:'igreja',hi:1,t:p.nome?(p.dom?'Domingo e '+p.nome:p.nome)+': dia de Missa':'Domingo: dia de Missa',s:'Dia de preceito: participar da Missa é obrigação para os católicos. Para comungar, jejum de uma hora antes da Comunhão.'+(p.nome?' Os dias santos seguem o calendário da Espanha; no Brasil e em Portugal, confira na sua paróquia.':'')});
 const am=addD(d,1),pa=preceito(am);
 if(pa&&h>=12)L.push({id:'vespera',ic:'sino',t:'Amanhã é dia de Missa',s:(pa.nome?(pa.dom?'Domingo e '+pa.nome:pa.nome):'Domingo')+'. A Missa desta tarde ou noite (véspera) já cumpre o preceito.'});
 if(same(d,qua))L.push({id:'cinzas',ic:'cinzas',hi:1,t:'Quarta-feira de Cinzas: jejum e abstinência',s:'Começa a Quaresma. Abstinência de carne a partir dos 14 anos; jejum dos 18 aos 59 (uma refeição completa no dia).'});
 if(dw===5){const santa=same(d,addD(E,-2)),quar=d>qua&&d<addD(E,-3);
  if(santa)L.push({id:'sexta',ic:'peixe',hi:1,t:'Sexta-feira Santa: jejum e abstinência',s:'Dia da Paixão do Senhor. Abstinência de carne a partir dos 14 anos; jejum dos 18 aos 59.'});
  else if(solene(d))L.push({id:'sexta',ic:'peixe',t:'Sexta-feira de solenidade',s:'Hoje é solenidade: não há obrigação de abstinência de carne.'});
  else if(quar)L.push({id:'sexta',ic:'peixe',hi:1,t:'Sexta-feira da Quaresma: sem carne',s:'Abstinência de carne obrigatória a partir dos 14 anos.'});
  else L.push({id:'sexta',ic:'peixe',t:'Sexta-feira: sem carne',s:'Dia de penitência em memória da Paixão. Na Espanha, fora da Quaresma, a abstinência pode ser trocada por outra penitência ou obra de caridade.'})}
 if(dw===5&&d.getDate()<=7)L.push({id:'1sexta',ic:'coracao',t:'Primeira sexta-feira do mês',s:'Devoção ao Sagrado Coração de Jesus: confissão e comunhão em reparação.'});
 if(dw===6&&d.getDate()<=7)L.push({id:'1sabado',ic:'rosa',t:'Primeiro sábado do mês',s:'Devoção ao Imaculado Coração de Maria: confissão, comunhão, terço e quinze minutos de meditação.'});
 if(dw===6&&d>qua&&d<addD(E,-1))L.push({id:'pascal',ic:'chave',t:'Preceito pascal',s:'Confessar-se ao menos uma vez por ano e comungar no tempo da Páscoa. A Quaresma é o tempo próprio para a confissão.'});
 return L}
const evgUrl=d=>D.LANG==='es'?`https://www.vaticannews.va/es/evangelio-de-hoy/${d.getFullYear()}/${pad(d.getMonth()+1)}/${pad(d.getDate())}.html`:`https://www.vaticannews.va/pt/palavra-do-dia/${d.getFullYear()}/${pad(d.getMonth()+1)}/${pad(d.getDate())}.html`;
const pascal=d=>{const E=easter(d.getFullYear());return d>=E&&d<=addD(E,49)};

/* ---------- conteúdo ---------- */
const saint=id=>D.santos.find(s=>s.id===id);
const mySaint=()=>saint(S.perfil.santo);
const hsh=t=>[...t].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,0);
const SP=(s,st)=>window.AbbaSprite(s.s,'px'+(s.s.levita?' lev':'')).replace('<svg ','<svg style="--d:'+(hsh(s.id)%40)/10+'s;'+(st||'')+'" ');
const doy=()=>{const n=agora();return Math.floor((n-new Date(n.getFullYear(),0,0))/864e5)};
const verseFor=off=>D.vers[((doy()-off)%D.vers.length+D.vers.length)%D.vers.length];
const mmdd=d=>pad(d.getMonth()+1)+'-'+pad(d.getDate());
const feastOn=d=>({santos:D.santos.filter(s=>s.f===mmdd(d)),extra:D.festasExtras[mmdd(d)]||null});
function nextFeasts(n){const out=[];let d=agora();for(let i=1;i<370&&out.length<n;i++){d=addD(d,1);D.santos.filter(s=>s.f===mmdd(d)).forEach(s=>{if(out.length<n)out.push({s,d})})}return out}
function terStreak(){const set=new Set(S.ter.log.map(x=>x.d));let n=0,i=set.has(today())?0:1;while(set.has(daysAgo(i))){n++;i++}return n}
const last7=a=>{const lim=daysAgo(6);return a.filter(x=>x.d>=lim)};
const capsDone=pl=>{const [,l]=D.planos[pl];let f=0,t=0;l.forEach(([ab,n])=>{t+=n;for(let i=1;i<=n;i++)if(S.esc.lidos[ab+'-'+i])f++});return [f,t]};
function stats(){
 const dates=[...new Set(S.ter.log.map(x=>x.d))].sort();let mx=0,run=0,prev=null;
 for(const d of dates){run=prev&&diffD(prev,d)===1?run+1:1;mx=Math.max(mx,run);prev=d}
 const hab=S.rot.habits;let perf=0;for(const k in S.rot.done){const dn=S.rot.done[k];if(hab.length&&hab.every(h=>dn.includes(h.id)))perf++}
 const [ef,et]=capsDone('ev'),[sf,stt]=capsDone('sl');
 return {ter:S.ter.log.length,mx,med:S.med.log.reduce((a,x)=>a+x.min,0),lidos:S.liv.books.filter(b=>b.st==='lido').length,caps:Object.keys(S.esc.lidos).length,conf:(S.con.hist||[]).length,gr:S.ora.int.filter(x=>x.ok).length,perf,ev:ef>=et,sl:sf>=stt,via:(S.ter.via||[]).length,nov:S.nov.list.filter(n=>n.fim).length,cit:S.liv.books.reduce((a,b)=>a+(b.cit||[]).length,0),cam:Object.values(S.cam||{}).filter(x=>x.fim).length,selo:Object.keys(S.cam||{}).filter(id=>S.cam[id].fim&&pack(id)).length};
}
const MEDALS=[
 ['terco1','Primeiro terço','Rezou o primeiro terço','I',s=>s.ter>=1],['terco7','Semana com Maria','7 dias seguidos de terço','VII',s=>s.mx>=7],
 ['terco30','Rosário fiel','30 terços rezados','XXX',s=>s.ter>=30],['terco100','Cem terços','100 terços rezados','C',s=>s.ter>=100],
 ['conf','Coração lavado','Registrou uma confissão','✝',s=>s.conf>=1],['via','Caminho da cruz','Rezou a Via-Sacra','XIV',s=>s.via>=1],
 ['nov','Nove dias','Completou uma novena','IX',s=>s.nov>=1],['med60','Silêncio','1 hora de meditação','60',s=>s.med>=60],
 ['med600','Contemplativo','10 horas de meditação','600',s=>s.med>=600],['dia','Dia completo','Cumpriu toda a rotina num dia','✓',s=>s.perf>=1],
 ['graca','Graça alcançada','Marcou uma graça alcançada','G',s=>s.gr>=1],['livro1','Primeiro livro','Terminou um livro','L',s=>s.lidos>=1],
 ['livro5','Biblioteca viva','5 livros lidos','V',s=>s.lidos>=5],['cit','Colecionador','20 citações guardadas','XX',s=>s.cit>=20],
 ['ev','Os quatro Evangelhos','Leu os 89 capítulos','IV',s=>s.ev],['sl','Saltério','Leu os 150 Salmos','CL',s=>s.sl],
 ['santo','Amigo dos santos','Escolheu um santo de devoção','S',()=>!!S.perfil.santo],['cam','Caminhante','Completou uma caminhada com um santo','III',s=>s.cam>=1],['cam3','Em boa companhia','Completou três caminhadas','IX',s=>s.cam>=3],['selo','Selo dourado','Completou a caminhada de um santo com selo dourado','✦',s=>s.selo>=1]
];
/* a medalha da confissão fica só neste aparelho (S.con), nunca no perfil da nuvem */
const MED_APARELHO=new Set(['conf']);
const medHave=()=>new Set([...(S.perfil.medals||[]).filter(id=>!MED_APARELHO.has(id)),...(S.con.medals||[])]);
/* o que entra em cena e os avisos esperam a abertura sair da tela (LUMEN_SAI, em cloud.js) */
function depoisAbre(f,ms){const s=window.LUMEN_SAI;if(s&&!s.saiu)s.then(()=>setTimeout(f,ms+600));else setTimeout(f,ms)}
function checkMedals(){
 if(!booted||!S.perfil.ok)return;const st=stats(),have=medHave(),nw=MEDALS.filter(m=>!have.has(m[0])&&m[4](st));
 if(!nw.length)return;const loc=nw.filter(m=>MED_APARELHO.has(m[0])).map(m=>m[0]),nuv=nw.filter(m=>!MED_APARELHO.has(m[0])).map(m=>m[0]);
 if(loc.length){S.con.medals=[...new Set([...(S.con.medals||[]),...loc])];save('con')}
 if(nuv.length){S.perfil.medals=[...new Set([...(S.perfil.medals||[]),...nuv])];save('perfil')}depoisAbre(()=>celebrate('Nova conquista: '+nw.map(m=>m[1]).join(', ')),400);
}
const medalSvg=(g,on)=>`<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M20 2h8l4 14h-8zM40 2h-8l-4 14h8z" fill="${on?'#9b1b30':'#999'}"/><circle cx="30" cy="36" r="20" fill="${on?'#e3b33c':'#bbb'}"/><circle cx="30" cy="36" r="15.5" fill="none" stroke="${on?'#b8862a':'#999'}" stroke-width="2"/><text x="30" y="${g.length>2?41:42}" text-anchor="middle" font-family="EB Garamond,serif" font-size="${g.length>2?13:17}" font-weight="600" fill="${on?'#5a3a10':'#777'}">${esc(g)}</text></svg>`;

/* ---------- automação da rotina ---------- */
function autoHabit(re,why){const h=S.rot.habits.find(x=>re.test(x.nome));if(!h)return;const dn=S.rot.done[today()]||(S.rot.done[today()]=[]);if(dn.includes(h.id))return;dn.push(h.id);
 S.rot.auto=S.rot.auto||{};S.rot.auto[today()+':'+h.id]=why;for(const k in S.rot.auto)if(k<daysAgo(30))delete S.rot.auto[k];save('rot');toast('Rotina: “'+h.nome+'” marcado')}
const RE={terco:/ter[çc]o|ros[áa]rio|coronilla/i,biblia:/b[íi]bli|escritura|evangel|palavra|palabra/i,medita:/medita|contempla|sil[êe]ncio/i,estudo:/estud|livro|libro|lectura de/i,exame:/exame|examen/i,oracao:/ora[çc][ãa]o|oraci[óo]n/i};

/* ---------- ícones ---------- */
const IC={
 caminho:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 21c0-4 10-4 10-8s-8-3-8-7"/><circle cx="9" cy="4" r="1.6"/><path d="M15.5 21h3"/></svg>',
 hoje:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
 rezar:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="9" r="6" stroke-dasharray="1.6 2.4"/><path d="M12 15v7M9.5 18h5"/></svg>',
 confissao:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M4 4h16v12H10l-6 4z"/><path d="M12 7v6M9.5 9.5h5"/></svg>',
 estudo:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 5c3-1 6-1 9 1 3-2 6-2 9-1v14c-3-1-6-1-9 1-3-2-6-2-9-1z"/><path d="M12 6v14"/></svg>',
 voce:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
 vela:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2c1.8 2.4 3 3.6 3 5.4a3 3 0 0 1-6 0C9 5.6 10.2 4.4 12 2z"/><rect x="8.5" y="12" width="7" height="10" rx="1"/></svg>',
 check:'<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'
,marca:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z"/></svg>',enviar:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>',outra:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.3-5.7"/><path d="M20 4v5h-5"/></svg>'};

/* ---------- rotas ---------- */
const GROUPS=[['hoje','Hoje',['hoje']],['rezar','Rezar',['terco','via','novenas','oracoes','intencoes','diario','meditacao']],['confissao','Confissão',['confissao']],['estudo','Estudo',['aprender','biblioteca','vitrais','escrituras','citacoes']],['caminho','Caminho',['caminho','progresso']],['voce','Você',['voce','santos']]];
/* páginas que moram dentro de outra: sem botão próprio no alto, com volta */
const DENTRO={escrituras:'biblioteca',citacoes:'biblioteca'};
const RN={aprender:'Aprender',vitrais:'Vitrais',hoje:'Hoje',terco:'Terço',via:'Via-Sacra',novenas:'Novenas',oracoes:'Orações',intencoes:'Intenções',diario:'Diário',meditacao:'Meditação',confissao:'Confissão',biblioteca:'Biblioteca',citacoes:'Citações',escrituras:'Escrituras',voce:'Perfil',santos:'Santos',caminho:'Caminho',progresso:'Seu progresso'};
const ALIAS={inicio:'hoje',oracao:'intencoes',canais:'aprender',criadores:'aprender',estudo:'aprender'};
const cur=()=>{let h=location.hash.slice(1);h=ALIAS[h]||h;return RN[h]?h:'hoje'};
const groupOf=r=>GROUPS.find(g=>g[2].includes(r));
const lastSub=lsGet('lastsub')||{};
let FIRST=true,ANIMNOW=false;
/* ----- falas do Lumen: escolhidas pelo momento (aba, hora, tempo litúrgico, sequência, volta, aniversário, festa do santo) ----- */
const FALAS=window.LUMEN_FALAS||{};
const ABAS_FALA=['hoje','terco','via','novenas','oracoes','intencoes','diario','meditacao','confissao','biblioteca','citacoes','escrituras','voce','santos'];
function visitas(){let v=lsGet('visitas')||[];const t=today();if(v[v.length-1]!==t){v.push(t);v=v.slice(-150);lsSet('visitas',v)}return v}
function sequencia(){const v=new Set(visitas());let n=0,d=agora();while(v.has(dkey(d))){n++;d=addD(d,-1)}return n}
function sumiu(){const v=visitas();if(v.length<2)return 0;const a=new Date(v[v.length-2]+'T12:00:00'),b=new Date(v[v.length-1]+'T12:00:00');return Math.round((b-a)/864e5)}
const SUMIU=sumiu();
function tempoLit(){const t=litSeason(agora()).t;return /Advento/.test(t)?'advento':/Natal|Batismo/.test(t)?'natal':/Quaresma|Cinzas|Ramos|Santa|Paixão/.test(t)?'quaresma':/Páscoa|Pentecostes/.test(t)?'pascoa':'comum'}
function horaFala(){const h=agora().getHours();return h<5?'madrugada':h<12?'manha':h<18?'tarde':'noite'}
const festaHoje=()=>{const ms=mySaint();return !!(ms&&ms.f&&ms.f===today().slice(5))};
function preenche(t){const ms=mySaint(),nm=S.perfil.nome||'';if(t.includes('{nome}')&&!nm)return null;if(t.includes('{santo}')&&!ms)return null;
 const r=t.replace(/\{nome\}/g,nm).replace(/\{santo\}/g,ms?ms.n:'').replace(/\{n\}/g,String(sequencia()));return t.includes('{santo}')&&ms?pronSanto(r,ms):r}
/* as falas com {santo} são escritas no masculino singular: ajusta para santa (ela) e para grupos (eles) */
function pronSanto(t,s){if(ehEles(s))return t.replace(/\bdele\b/g,'deles').replace(/\ba ele\b/g,'a eles').replace(/\bpara ele\b/g,'para eles').replace(/ intercede /g,' intercedem ').replace(/ reza /g,' rezam ').replace(/ está rezando/g,' estão rezando').replace(/ chegou lá/g,' chegaram lá').replace(/ começou assim/g,' começaram assim').replace(/ foi fiel/g,' foram fiéis').replace(/quem foi /g,'quem foram ');
 if(ehEla(s))return t.replace(/\bdele\b/g,'dela').replace(/\ba ele\b/g,'a ela').replace(/\bpara ele\b/g,'para ela');return t}
function falaDe(r){const seq=sequencia(),pools=[];const add=(k,w)=>{if(FALAS[k]&&FALAS[k].length)pools.push([k,w])};
 if(ABAS_FALA.includes(r))add(r,60);
 const rezar=['terco','via','novenas','oracoes','intencoes','diario','meditacao'].includes(r);
 if(r==='hoje'||rezar)add(horaFala(),horaFala()==='madrugada'?60:14);
 add(tempoLit(),r==='hoje'?16:8);
 if(r==='hoje'||r==='voce'){if(seq>=3)add('firme',[3,7,10,14,21,30,40,50,60,100].includes(seq)?120:12)}
 if(r==='hoje'&&agora().getDay()===0)add('domingo',30);
 if((r==='hoje'||r==='voce')&&aniver())add('aniver',400);
 if((r==='hoje'||r==='santos')&&festaHoje())add('festa',300);
 if(r==='hoje'&&SUMIU>=2&&!sessionStorage.getItem('lumen-volta')){add('volta',500);try{sessionStorage.setItem('lumen-volta','1')}catch(e){}}
 if(!pools.length)return null;
 const rec=lsGet('falarec')||[];
 for(let tent=0;tent<30;tent++){let x=Math.random()*pools.reduce((a,p)=>a+p[1],0),k=pools[0][0];for(const [pk,w] of pools){if((x-=w)<=0){k=pk;break}}
  const l=FALAS[k],t=l[Math.floor(Math.random()*l.length)],id=k+':'+l.indexOf(t);if(rec.includes(id)&&tent<25)continue;const txt=preenche(t);if(!txt)continue;
  rec.push(id);lsSet('falarec',rec.slice(-120));return {k,txt}}
 return null}
let FALA={r:'',f:null};
const SELO_R=['aprender','oracoes','intencoes','confissao','biblioteca']; // estas telas já trazem a citação de um santo
const FALA_M={hoje:'Para hoje',terco:'Terço',via:'Via-Sacra',novenas:'Novenas',oracoes:'Oração',intencoes:'Intenções',diario:'Diário',meditacao:'Meditação',confissao:'Confissão',biblioteca:'Leitura',citacoes:'Citações',escrituras:'Escrituras',voce:'Seu caminho',santos:'Santos',manha:'Manhã',tarde:'Tarde',noite:'Noite',madrugada:'Madrugada',advento:'Advento',natal:'Natal',quaresma:'Quaresma',pascoa:'Tempo pascal',comum:'Tempo comum',volta:'Que bom que voltou',firme:'Dias seguidos',domingo:'Domingo',aniver:'Seu aniversário',festa:'Festa do seu santo',espera:'Enquanto espera',entrada:'Lumen'};
const FALA_P={hoje:'A santidade se constrói no dia comum. Esta frase é um empurrão para hoje.',terco:'O terço medita a vida de Jesus com os olhos de Maria: cinco mistérios, cada um com dez Ave-Marias.',via:'A Via-Sacra acompanha Jesus em 14 estações, do julgamento ao sepulcro. É rezada sobretudo às sextas e na Quaresma.',novenas:'Novena são nove dias de oração por uma intenção, como os apóstolos que rezaram com Maria à espera do Espírito Santo.',oracoes:'As orações da Igreja ensinam a rezar quando faltam palavras. Rezadas com atenção, viram conversa com Deus.',intencoes:'Rezar pelos outros é uma obra de misericórdia. Anotar ajuda a cumprir a promessa de rezar.',diario:'Escrever o que Deus fez no dia ajuda a perceber a graça e a ver o caminho com o tempo.',meditacao:'Meditar é ler devagar e deixar uma palavra de Deus descer ao coração. O silêncio é o primeiro passo.',confissao:'Na confissão, Cristo perdoa pelo padre. Basta o arrependimento, dizer os pecados e cumprir a penitência.',biblioteca:'Estudar a fé ajuda a amar o que se crê e a responder a quem pergunta.',citacoes:'Frases guardadas viram companhia nos dias difíceis. Releia as suas.',escrituras:'A Bíblia é Palavra de Deus escrita por autores humanos inspirados. A Igreja ensina a lê-la junto com a Tradição.',voce:'Os números mostram constância, não santidade. Servem para você não desistir.',santos:'Os santos estão vivos em Deus e rezam por nós. Pedir a ajuda deles é pedir a oração de um amigo.',manha:'Oferecer o dia logo cedo coloca tudo o que vem depois nas mãos de Deus.',tarde:'Uma pausa no meio do dia, como o Angelus ao meio-dia ou a Hora da Misericórdia às 15h, devolve o dia a Deus.',noite:'À noite, o exame de consciência é rever o dia: agradecer, ver onde falhou e pedir perdão.',madrugada:'Rezar um pouco e descansar também é confiar. O sono faz parte do cuidado de Deus com você.',advento:'O Advento são as quatro semanas antes do Natal: tempo de preparar o coração para a vinda de Cristo.',natal:'No Natal, Deus se fez homem em Jesus. O tempo do Natal vai até o Batismo do Senhor.',quaresma:'A Quaresma são 40 dias de preparação para a Páscoa, com oração, jejum e esmola.',pascoa:'O tempo pascal são 50 dias de festa pela Ressurreição, da Páscoa até Pentecostes.',comum:'O tempo comum é a maior parte do ano: tempo de crescer na fé no dia a dia. A cor da liturgia é o verde.',volta:'Voltar é sempre possível. Deus não conta as faltas: espera o retorno.',firme:'Constância é virtude: repetir o bem todos os dias faz dele um hábito.',domingo:'O domingo é o dia da Ressurreição. Ir à Missa é o primeiro mandamento da Igreja.',aniver:'Cada ano de vida é um dom de Deus. Agradecer é a melhor forma de comemorar.',festa:'Em geral, a festa de um santo lembra o dia em que ele entrou no céu. É um bom dia para pedir a sua intercessão.',espera:'Seu pedido de acesso foi enviado ao moderador. Enquanto isso, o resto do app está aberto.',entrada:'Lumen quer dizer luz, em latim.'};
const falasSalvas=()=>lsGet('falas-salvas')||[];
function lumenFala(r,nova){if(nova||FALA.r!==r)FALA={r,f:falaDe(r)};const f=FALA.f;if(!f)return '';
 const m=f.txt.match(/^(.*?)("[^"]+")\s*(\([^)]+\))(.*)$/);let wi=0;
 const W=t=>esc(t).split(/(\s+)/).map(w=>w.trim()?`<span class="w" style="--i:${wi++}">${w}</span>`:w).join(''); // palavra a palavra
 const corpo=m?`${W(m[1])}<q>${W(m[2].slice(1,-1))}</q> <cite>${W(m[3].slice(1,-1))}</cite>${W(m[4])}`:W(f.txt);
 const salva=falasSalvas().some(x=>x.t===f.txt),mom=f.k==='firme'?sequencia()+' dias seguidos':(FALA_M[f.k]||'');
 const mini=r!=='hoje',semM=r==='hoje'&&f.k==='hoje';
 return `<section class="lfx f-${f.k}${mini?' mini':''}">${semM?'':`<span class="lfx-m"><i aria-hidden="true"></i>${esc(mom)}</span>`}<button class="lfx-t" data-a="falawhy" aria-expanded="false">${corpo}<span class="lfx-luz" aria-hidden="true"></span></button><div class="lfx-why"><div><p>${esc(FALA_P[f.k]||'')}</p></div></div><div class="lfx-a"><button data-a="falasave" aria-pressed="${salva}" class="${salva?'on':''}">${IC.marca}<span class="lb">${salva?'Guardada':'Guardar'}</span></button><button data-a="falasend" aria-label="Enviar">${IC.enviar}<span class="lb">Enviar</span></button><button data-a="falanext" aria-label="Outra frase">${IC.outra}</button></div></section>`}
function modTab(){if(window.LUMEN&&window.LUMEN.isMod&&window.LUMEN.isMod()&&!GROUPS.some(g=>g[0]==='mod')){GROUPS.push(['mod','Moderador',['mod']]);RN.mod='Moderador';IC.mod='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l7 3v5c0 5-3 8.5-7 10-4-1.5-7-5-7-10V6z"/><path d="M12 8v8M9 11h6"/></svg>'}
 document.documentElement.style.setProperty('--ntabs',GROUPS.length);document.documentElement.dataset.ntabs=GROUPS.length}
/* enfeite de Advento e Natal em todas as abas: luzes na borda da barra e a estrela (no Advento ela caminha até o centro, onde chega no Natal) */
/* liga e desliga o Natal do app inteiro; a Confissão fica sóbria */
function noelLiga(){const de=document.documentElement,on=noelOn(),sob=['confissao','mod'].includes(cur());if(on!==de.classList.contains('noel')){de.classList.toggle('noel',on);applyLook()}else if(on&&de.dataset.theme!=='dark')applyLook();de.classList.toggle('sobrio',on&&sob);if(window.LUMEN_CEU)window.LUMEN_CEU(on,sob)}
function natDeco(){const t=$('#tabs');if(!t)return;let d=t.querySelector('.natdeco');const on=natalOn()||advOn();
 if(!on){if(d)d.remove();return}
 const nat=natalOn(),p=nat?50:Math.round(8+42*(1-Math.min(28,diasNatal())/28)),k=(nat?'n':'a')+p;if(d&&d.dataset.k===k)return;if(d)d.remove();
 t.insertAdjacentHTML('afterbegin',`<div class="natdeco ${nat?'nat':'adv'}" data-k="${k}" aria-hidden="true">${nat?'<span class="nluzes">'+'<i></i>'.repeat(17)+'</span>':''}<span class="nstar" style="--p:${p}%"><svg viewBox="0 0 24 24"><path d="M12 1.5l2 7.6 7.5 2.9-7.5 2.9-2 8.6-2-8.6-7.5-2.9 7.5-2.9z"/></svg></span></div>`)}
function render(anim){ANIMNOW=!!anim;if(anim)document.documentElement.classList.add('anim');modTab();document.documentElement.classList.toggle('natal',natalOn());document.documentElement.classList.toggle('adv',advOn());noelLiga();natDeco();
 {const tv=travado();document.documentElement.classList.toggle('trava',tv);if(tv){if(SH)closeSheet();$('#head').innerHTML='';$('#view').innerHTML=travaHtml();return}}
 const r=cur(),g=groupOf(r),gi=GROUPS.indexOf(g);
 lastSub[g[0]]=r;lsSet('lastsub',lastSub);
 document.documentElement.style.setProperty('--fita',D.lit[liturgy(agora()).c]);
 $('#tabs .in').innerHTML=`<span class="pill" style="transform:translateX(${gi*100}%)"></span>`+GROUPS.map(([k,n,rs])=>`<a href="#${k!=='estudo'&&lastSub[k]&&rs.includes(lastSub[k])?lastSub[k]:rs[0]}" class="${k===g[0]?'on':''}" ${k===g[0]?'aria-current="page"':''}>${IC[k]}<span>${n}</span></a>`).join('');
 $('#head').innerHTML=(r==='hoje'?heroHtml(anim&&FIRST):`${r==='vitrais'?'':tabArteHtml(g[0])}<div class="top"><h1>${g[1]}</h1></div>${g[2].length>1?`<div class="chips">${g[2].filter(x=>!DENTRO[x]).map(x=>`<a href="#${x}" class="${x===r||x===DENTRO[r]?'on':''}">${RN[x]}</a>`).join('')}</div>`:''}${DENTRO[r]?`<a class="dvolta" href="#${DENTRO[r]}"><span aria-hidden="true">‹</span> ${RN[DENTRO[r]]}</a>`:''}`)+(r==='vitrais'||r==='mod'||SELO_R.includes(r)?'':lumenFala(r,anim));
if(r==='mod'&&!(window.LUMEN&&window.LUMEN.isMod&&window.LUMEN.isMod())){location.hash='#hoje';return}
 const m=$('#view');m.innerHTML=r==='confissao'&&libLocked()&&window.LUMEN&&window.LUMEN.lockHtml?window.LUMEN.lockHtml('confissao'):V[r]();if(window.LUMEN&&window.LUMEN.esperaLiga)window.LUMEN.esperaLiga();if(r==='mod'&&window.LUMEN.modFill)window.LUMEN.modFill();if(r==='vitrais')vitLiga();
 if(anim){m.classList.remove('enter');void m.offsetWidth;m.classList.add('enter');clearTimeout(render.t);render.t=setTimeout(()=>{m.classList.remove('enter');document.documentElement.classList.remove('anim')},1700);if(r==='voce')countUp()}
 {const e=$('#st'),cf='A confissão fica só neste celular';if(e){if(r==='confissao')e.textContent=cf;else if(/só neste (celular|aparelho)$/.test(e.textContent)&&/^(A confissão|Guardado)/.test(e.textContent))e.textContent=''}}
 if(anim&&r==='hoje'){FIRST=false;lembAuto()}
 const on=$('.chips .on');if(on)on.scrollIntoView({block:'nearest',inline:'center'});
 if(MENU!==null)menuPinta();
}

/* ---------- folha, aviso, festa ---------- */
let SH=null,lastFocus=null;
function openSheet(fn){if(!SH)lastFocus=document.activeElement;SH=fn;const s=$('#sheet');s.innerHTML='<div class="grab"></div>'+fn();s.classList.add('on');$('#scrim').classList.add('on');s.scrollTop=0;setTimeout(()=>{try{s.focus({preventScroll:true})}catch(e){}},50)}
function refreshSheet(){if(SH&&$('#sheet').classList.contains('on')){const s=$('#sheet'),y=s.scrollTop,a=document.activeElement,id=a&&a.id;s.innerHTML='<div class="grab"></div>'+SH();s.scrollTop=y;if(id&&$('#'+id))$('#'+id).focus({preventScroll:true})}}
function closeSheet(){if(!SH&&!$('#sheet').classList.contains('on'))return;SH=null;$('#sheet').classList.remove('on');$('#scrim').classList.remove('on');setTimeout(()=>{if(!SH)$('#sheet').innerHTML=''},420);if(lastFocus&&document.contains(lastFocus))try{lastFocus.focus({preventScroll:true})}catch(e){}}
const TQ=[];let tBusy=false;
function toast(t){if(TQ[TQ.length-1]===t)return;TQ.push(t);const s=window.LUMEN_SAI;if(s&&!s.saiu){depoisAbre(()=>{if(!tBusy&&TQ.length)nextToast()},0);return}if(!tBusy)nextToast()}
function nextToast(){const e=$('#toast'),t=TQ.shift();if(!t){tBusy=false;return}tBusy=true;if(t.cel){celebraJa(t.cel);setTimeout(nextToast,3800);return}e.textContent=t;e.classList.add('on');setTimeout(()=>{e.classList.remove('on');setTimeout(nextToast,320)},2400)}
const VELA='<svg class="vela" viewBox="0 0 12 24" aria-hidden="true" shape-rendering="crispEdges"><g class="chama"><rect x="5" y="2" width="2" height="2" fill="#fff3c4"/><rect x="4" y="4" width="4" height="3" fill="#f4b942"/><rect x="5" y="7" width="2" height="1" fill="#e0762c"/></g><rect x="5.5" y="8" width="1" height="2" fill="#3a2f28"/><rect x="3" y="10" width="6" height="12" fill="#f2ead8"/><rect x="3" y="10" width="1" height="12" fill="#d8ccb4"/><rect x="2" y="22" width="8" height="2" fill="#b8892a"/></svg>';
/* conquista e aviso usam a mesma fila: um de cada vez, nunca um por cima do outro */
function celebrate(t){TQ.push({cel:t});if(!tBusy)nextToast()}
function celebraJa(t){burst();const ms=mySaint()||saint('fatima'),el=document.createElement('div');el.className='stoast';el.setAttribute('role','status');el.innerHTML=SP(ms,'width:54px')+'<p></p>'+VELA;el.querySelector('p').textContent=t;document.body.appendChild(el);setTimeout(()=>el.classList.add('out'),3200);setTimeout(()=>el.remove(),3700)}
function burst(){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;const b=document.createElement('div');b.className='brilho';b.setAttribute('aria-hidden','true');document.body.appendChild(b);setTimeout(()=>b.remove(),900)}
let armed=null;
function confirmOnce(b){const key=b.dataset.a+(b.dataset.id||'');if(armed===key){armed=null;return true}armed=key;const old=b.textContent;b.textContent='Toque de novo para confirmar';setTimeout(()=>{if(armed===key){armed=null;b.textContent=old}},4000);return false}
const prayerHtml=k=>`<h3>${esc(D.PR[k][0])}</h3><p class="pr">${esc(D.PR[k][1])}</p>`;
const ringSvg=(p,sz)=>{const r=sz/2-5,c=2*Math.PI*r;return `<svg class="ring" width="${sz}" height="${sz}" viewBox="0 0 ${sz} ${sz}" aria-hidden="true"><circle cx="${sz/2}" cy="${sz/2}" r="${r}" fill="none" stroke="var(--line)" stroke-width="6"/><circle cx="${sz/2}" cy="${sz/2}" r="${r}" fill="none" stroke="var(--red)" stroke-width="6" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c*(1-p)}"/></svg>`};

/* ================= VIEWS ================= */
const V={};
V.mod=()=>(window.LUMEN&&window.LUMEN.modHtml?window.LUMEN.modHtml():'')+`<div class="sec modnat"><h3>Prévia do Natal</h3><p class="small">O app inteiro vira Natal sozinho de 24/12 a 10/01. Ligue a prévia para ver antes, só neste aparelho.</p><button data-a="natalprev">${natalPrev()?'Desligar a prévia':'Ver o Natal agora'}</button></div>`;
function countUp(){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;$$('.stats b').forEach(el=>{const v=+el.textContent;if(!(v>0))return;const t0=performance.now(),dur=900;const f=t=>{const k=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-k,3);el.textContent=Math.round(v*e);if(k<1)requestAnimationFrame(f)};el.textContent='0';requestAnimationFrame(f)})}
/* Topo do Hoje (Parte 3): a arte do tempo litúrgico atrás, a luz da hora do dia e o santo da pessoa na frente.
   A arte vem da lista do tempo (OBRAS), sem repetir a obra do card "Para contemplar hoje"; nas grandes festas, a obra da festa. */
const TOPO_FESTA=[[/Natal do Senhor/,'g3'],[/Epifania/,'x_magos'],[/Sexta-feira da Paixão/,'d5'],[/Domingo de Páscoa/,'r1'],[/Pentecostes/,'r3']];
function topoArte(){const L=liturgy(agora()),f=TOPO_FESTA.find(([re])=>re.test(L.t));if(f&&ARTE()[f[1]])return f[1];
 /* a pintura do topo troca a cada vez que o app abre (não repete a 'Para contemplar hoje'); nos últimos dias do Advento entra a Natividade */
 let Ls=(OBRAS[tempoLit()]||OBRAS.comum).slice();if(tempoLit()==='advento'&&agora().getMonth()===11&&agora().getDate()>=17)Ls.push('g3','g4');
 Ls=Ls.filter(k=>ARTE()[k]);if(!Ls.length)return null;const od=obraDoDia(),L2=Ls.length>1?Ls.filter(k=>k!==od):Ls;return L2[TOPO_N%L2.length]}
const TOPO_N=(()=>{let n=0;try{n=(+localStorage.getItem('lumen-topo-n')||0)+1;localStorage.setItem('lumen-topo-n',String(n))}catch(e){n=Math.floor(Math.random()*9)}return n})();
function luzHora(){const h=agora().getHours();return h<5?'noite':h<11?'manha':h<15?'dia':h<18?'tarde':'noite'}
function topoHtml(){const k=topoArte();if(!k)return '';const [autor,obra,,,w,h,foco]=ARTE()[k];
 return `<figure class="hart" aria-hidden="true"><img src="arte/${k}.webp" alt="" width="${w}" height="${h}" decoding="async" style="${foco?'object-position:'+foco:''}" onload="this.classList.add('ok')"></figure><span class="hluz" aria-hidden="true"></span><span class="hcap">${esc(obra)} · ${esc(autor)}</span>`}
function heroHtml(anim){
 const h=agora().getHours(),sau=D.T(h<5?'Boa noite':h<12?'Bom dia':h<18?'Boa tarde':'Boa noite');
 const ms=mySaint()||saint('fatima'),L=liturgy(agora());
 const sol=/solenidade|Natal|Páscoa|Pentecostes/.test(L.t)||!!preceito(agora());
 return `<div class="hero ${sol&&anim?'sol':''}" data-luz="${luzHora()}">${topoHtml()}<button class="who" data-a="speak" aria-label="Ouvir ${esc(ms.n)}"><span class="halo" aria-hidden="true"></span>${SP(ms)}</button><div><span class="d">${esc(agora().toLocaleDateString(D.LOC||'pt-BR',{weekday:'long',day:'numeric',month:'long'}))}</span>
 <h1>${aniver()?`<span class="ini">F</span>eliz aniversário${S.perfil.nome?', '+esc(S.perfil.nome):''}!`:`<span class="ini">${sau[0]}</span>${esc(sau.slice(1))}${S.perfil.nome?', '+esc(S.perfil.nome):''}.`}</h1>${aniver()?`<span class="lit">${esc(Voz(S.perfil.santo))}${S.perfil.santoDia&&S.perfil.santoDia!==S.perfil.santo&&saint(S.perfil.santoDia)?' e '+esc(saint(S.perfil.santoDia).n):''} ${S.perfil.santoDia&&S.perfil.santoDia!==S.perfil.santo?'rezam':'reza'} por você hoje.</span>`:''}<span class="lit"><i></i>${esc(L.t)}</span></div>
 ${S.perfil.santo?'':'<p class="small" style="margin:8px 0 0">Toque no santo para escolher o seu.</p>'}<div class="bubble" id="bub" hidden></div></div>`;
}
function agoraHtml(dn){
 const h=agora().getHours()+agora().getMinutes()/60,hab=re=>S.rot.habits.find(x=>re.test(x.nome)),feito=re=>{const x=hab(re);return x&&dn.includes(x.id)},terHoje=S.ter.log.some(x=>x.d===today());
 let a=null;
 if(h>=5&&h<11&&!feito(/manh[ãa]/i))a=['Bom começo de dia','Ofereça o dia a Deus com a oração da manhã.','<button class="pri" data-a="prs" data-id="manha">Rezar agora</button>'];
 else if(h>=11.5&&h<13.5)a=pascal(agora())?['Hora do Regina Caeli','No tempo pascal, ao meio-dia, a Igreja saúda Maria pela Ressurreição.','<button class="pri" data-a="prs" data-id="regina">Rezar o Regina Caeli</button>']:['Hora do Angelus','Ao meio-dia, a Igreja lembra a Anunciação.','<button class="pri" data-a="prs" data-id="angelus">Rezar o Angelus</button>'];
 else if(h>=14.5&&h<16)a=['Hora da Misericórdia','Às 15h, lembre a morte de Jesus na cruz.','<button class="pri" data-a="gomis">Rezar o Terço da Misericórdia</button>'];
 else if(h>=18&&h<22.5&&!terHoje)a=['Hora do terço','Mistérios '+D.diaMist[agora().getDay()].toLowerCase()+' de hoje.','<a class="pri btn" href="#terco">Rezar o terço</a>'];
 else if((h>=21||h<5)&&!feito(RE.exame))a=['Antes de dormir','Dois minutos para agradecer, ver onde falhou e pedir perdão.','<button class="pri" data-a="goexame">Fazer o exame do dia</button>'];
 if(!a)return '';
 return `<div class="agora"><span class="pulse" aria-hidden="true"></span><div style="flex:1"><p class="small" style="margin:0">Agora, ${pad(agora().getHours())}:${pad(agora().getMinutes())}</p><h3 style="margin:2px 0 4px">${a[0]}</h3><p style="margin:0 0 10px">${a[1]}</p>${a[2]}</div></div>`;
}
function falaHtml(fs){const l=D.santos.filter(x=>x.fala);const s=fs&&fs.fala?fs:l[doy()%l.length];
 return `<div class="sec falad" data-a="saint" data-id="${s.id}" role="button"><div class="saintrow">${SP(s,'width:52px')}<blockquote class="fala" style="margin:0;flex:1"><p>${esc(s.fala)}</p><cite>${esc(s.n)}, ${esc(s.fonte)}</cite></blockquote></div></div>`}
const PRARTE={angelus:'x_angelus',regina:'r1',manha:'x_angelus',contr:'x_prodigo',contr2:'x_prodigo',es:'r3',noite:'x_prodigo',
 /* Parte 4: cada oração com a sua pintura (o Pai-Nosso no Sermão da Montanha, a Ave-Maria na Anunciação, a Salve-Rainha na Coroação…) */
 pai:'l3',ave:'g1',gloria:'l4',credo:'l1',sinal:'d5',salve:'r5',lembrai:'r4',subtuum:'g2',jesus:'x_emaus',fe:'l3',esperanca:'r4',caridade:'d5',eterno:'d5',paixao:'d5',deussanto:'l4',confio:'r1',jose1:'g3',jose2:'g3',josep:'g3',josesalve:'g3',adoramos:'d4',omj:'d4'};
const PREARTE={manha:'x_angelus',noite:'x_prodigo',ess:'l3',maria:'r5',atos:'l3'};
/* a pintura começa apagada e clareia devagar enquanto a pessoa reza (classe lento) */
const prArte=k=>{const a=PRARTE[k];if(!a||!D.arte||!D.arte[a])return '';ARTL={k:a,rv:.3};return arteHtml(a,1,'sheetarte lento')};
const prSheet=k=>()=>{if(k==='noite')return prArte(k)+`<h2>Antes de dormir</h2><ol><li>Coloque-se na presença de Deus.</li><li>Agradeça três coisas de hoje.</li><li>Reveja o dia: onde amou, onde falhou.</li><li>Peça perdão com o ato de contrição.</li><li>Entregue o amanhã.</li></ol>${prayerHtml('contr')}${prayerHtml('noite')}${prayerHtml('anjo')}<button class="pri" style="width:100%" data-a="prdone" data-id="noite">Fiz o exame e rezei</button><button class="lnk" data-a="recpre" data-id="noite">Rezar as orações em recolhimento</button>`;
 return prArte(k)+prayerHtml(k)+`<button class="pri" style="width:100%" data-a="prdone" data-id="${k}">Rezei</button><button class="lnk" data-a="${k==='manha'?'recpre':'recone'}" data-id="${k}">Rezar em recolhimento</button>`};
const AVIC={igreja:'<path d="M12 2v4M10 4h4M6 21V11l6-5 6 5v10M3 21h18M10 21v-5h4v5"/>',sino:'<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0"/>',peixe:'<path d="M3 12c3-5 9-6 13-3l5-3v12l-5-3c-4 3-10 2-13-3z"/><circle cx="8" cy="11" r=".8"/>',cinzas:'<path d="M12 3v18M7 9h10"/>',coracao:'<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/><path d="M12 3v3"/>',rosa:'<circle cx="12" cy="10" r="3"/><path d="M12 13v8M9 17l3-2 3 2M12 7c0-2 1-3 3-4M12 7c0-2-1-3-3-4"/>',chave:'<circle cx="8" cy="8" r="4"/><path d="M11 11l9 9M16 16l2-2M18 18l2-2"/>',livro:'<path d="M3 5.5c3-1.3 6-1.3 9 .8 3-2.1 6-2.1 9-.8V19c-3-1.3-6-1.3-9 .8-3-2.1-6-2.1-9-.8z"/><path d="M12 6.3V19.8"/>'};
const avIc=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${AVIC[k]||AVIC.igreja}</svg>`;
function avisosHtml(){const now=agora(),L=avisos(now),fui=(S.perfil.missa||[]).includes(today());
 let h=L.map((a,i)=>`<div class="aviso ${a.hi?'hi':''} av-${a.id}" style="--i:${i}"><span class="avi">${avIc(a.ic)}</span><div style="flex:1"><b>${esc(a.t)}</b><p>${esc(a.s)}</p>${a.id==='missa'?(fui?'<p class="ok">Missa de hoje: feito. Deus seja louvado!</p>'+seloMini('missa'):'<div class="row"><button class="pri" data-a="missaok">Fui à Missa</button><a class="btn" href="https://www.google.com/maps/search/'+(D.LANG==='es'?'iglesia':'igreja')+'+cat%C3%B3lica" target="_blank" rel="noopener">Igreja perto de mim</a></div>'):''}</div></div>`).join('');
 const cl=S.con.last?diffD(S.con.last,today()):null,pr=S.con.prop,t0=today();let k=L.length+1;
 if(pr&&pr.t&&(pr.de||t0)<=t0&&pr.ate>=t0)h+=`<div class="aviso av-prop" style="--i:${k++}"><span class="avi">${avIc('chave')}</span><div style="flex:1"><b>Seu propósito</b><p>${esc(pr.t)}</p></div></div>`;
 if(S.con.pen&&!S.con.penOk)h+=`<div class="aviso" style="--i:${k++}"><span class="avi">${avIc('cinzas')}</span><div style="flex:1"><b>Penitência a cumprir</b><p>${esc(S.con.pen)}</p><button data-a="penok">Cumpri a penitência</button></div></div>`;
 if(cl!==null&&cl>=30)h+=`<div class="aviso" style="--i:${k++}"><span class="avi">${avIc('chave')}</span><div style="flex:1"><b>Faz ${cl} dias da sua última confissão</b><p>Preparar a confissão com calma ajuda a não esquecer nada.</p><a class="btn" href="#confissao">Preparar a confissão</a></div></div>`;
 return h?`<div class="avisos" aria-label="Avisos da Igreja">${h}</div>`:''}
function instalaHtml(){const L=window.LUMEN;if(!L||!L.inst||L.inst()==='instalado')return '';let f=0;try{f=+localStorage.getItem('inst-fechado')||0}catch(e){}if(Date.now()-f<3*864e5)return '';
 return `<div class="instb" id="instb"><img src="icons/icon-192.png" alt="" width="44" height="44"><div class="tx"><b>Instale o Lumen no seu celular</b><span class="small">Abre em tela cheia, com ícone próprio, e funciona sem internet.</span></div><button class="pri" data-a="lumen" data-id="instalar">Instalar</button><button class="ix" data-a="instx" aria-label="Fechar aviso de instalação">×</button></div>`}
/* ----- Natal: antífonas "Ó", tempo do Natal, presépio vivo ----- */
const NT=()=>D.natal;
const natalPrev=()=>{try{return localStorage.getItem('lumen-natal')==='1'}catch(e){return false}};
function epifania(y,pais){if(pais==='ES'||pais==='VA'||!pais&&D.LANG==='es')return new Date(y,0,6);for(let k=2;k<=8;k++){const t=new Date(y,0,k);if(t.getDay()===0)return t}}
function batismoDe(y,pais){if(pais==='ES'||pais==='VA'){const j6=new Date(y,0,6);return addD(j6,7-j6.getDay()||7)}return baptism(y)}
function sagradaFam(y){for(let k=26;k<=31;k++){const t=new Date(y,11,k);if(t.getDay()===0)return t}return new Date(y,11,30)}
/* qual o dia do tempo do Natal (ou null fora dele) */
function natalHoje(d0){const d=new Date(d0.getFullYear(),d0.getMonth(),d0.getDate()),m=d.getMonth(),dd=d.getDate(),y=d.getFullYear(),pais=S.perfil.pais||'';
 if(m===11&&dd===24)return {k:'vespera',pre:true};
 if(m===11&&dd>=25){if(dd===25)return {k:'natal'};if(same(d,sagradaFam(y)))return {k:'familia'};
  const mp={26:'estevao',27:'joao',28:'inocentes',31:'silvestre'};return {k:mp[dd]||null,oit:dd-24}}
 if(m===0){const ep=epifania(y,pais),bt=batismoDe(y,pais);if(d>bt)return null;
  if(same(d,bt))return {k:'batismo'};if(same(d,ep))return {k:'epifania'};if(dd===1)return {k:'maedeus'};
  if(d.getDay()===0&&d<ep)return {k:'dom2'};if(dd===2)return {k:'basilio'};if(dd===3)return {k:'nome'};return {k:null}}
 return null}
const natalOn=()=>!!NT()&&(natalPrev()||(()=>{const n=natalHoje(agora());return n&&(!n.pre||(n.k==='vespera'&&agora().getHours()>=18))})());
/* Advento: da 1ª semana até a tarde de 24/12 */
const advOn=()=>!natalOn()&&tempoLit()==='advento';
const diasNatal=()=>{const d=agora(),n=new Date(d.getFullYear(),11,25);return Math.max(0,Math.ceil((n-new Date(d.getFullYear(),d.getMonth(),d.getDate()))/864e5))};
function natalDiaHtml(){const n=natalHoje(agora())||{k:'natal'},N=NT(),i=doy();
 const [tit,ev,med,ges,pre]=n.k?N.dia[n.k]:[n.oit?n.oit+'º dia da Oitava do Natal':'Tempo do Natal','',...N.comum[i%N.comum.length]];
 const feito=lsGet('natalg')===today();
 return `<div class="natdia"><p class="small" style="margin:0">${n.oit&&!n.k?esc(N.oitava[0]):'Hoje no Natal'}</p><h3>${esc(tit)}</h3>${ev?`<p class="small natev">Evangelho: ${esc(ev)}</p>`:''}<p class="pr">${esc(med)}</p>
 <div class="natges ${feito?'ok':''}"><b>Gesto de hoje</b><p>${esc(ges)}</p>${feito?'<p class="ok">Feito. Que o Menino te abençoe.</p>':'<button data-a="natges">Fiz o gesto de hoje</button>'}</div>
 <div class="row" style="margin-top:10px"><a class="btn" href="${evgUrl(agora())}" target="_blank" rel="noopener">Leituras da Missa de hoje</a></div></div>`}
/* presépio em pixel art: Maria e José no mesmo estilo dos santos do app */
const PXG=(rows,cols,x0,y0)=>{let h='';rows.forEach((r,y)=>[...r].forEach((c,x)=>{if(cols[c])h+=`<rect x="${x0+x}" y="${y0+y}" width="1" height="1" fill="${cols[c]}"/>`}));return h};
function presepioSvg(){
 const maria=window.AbbaSprite({robe:'#e9e1d2',manto:'#2f5fb0',mhead:1,trim:'#c9a54e',items:[]},'px'),jose=window.AbbaSprite({hair:'curto',beard:'#5a3a22',robe:'#5c7a4e',manto:'#c48a3a',items:['cajado']},'px');
 const nest=(svg,x,y,w)=>svg.replace('<svg ',`<svg x="${x}" y="${y}" width="${w}" height="${w*1.5}" style="width:${w}px;height:${w*1.5}px;display:inline" `);
 /* Menino, animais e estrela no mesmo traço fino dos santos: formas numa grade miúda, com contorno na cor da peça */
 const U=.4,fino=(x0,y0,f,cont)=>{const G=new Map(),k=(x,y)=>x+','+y,P=(x,y,c)=>G.set(k(Math.round(x),Math.round(y)),c),
   E=(cx,cy,rx,ry,c)=>{for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++)if(((x-cx)/rx)**2+((y-cy)/ry)**2<=1)P(x,y,c)},
   Q=(x,y,w,a,c)=>{for(let b=0;b<a;b++)for(let d=0;d<w;d++)P(x+d,y+b,c)};f({P,E,Q});
  if(cont)[...G.keys()].forEach(q=>{const [x,y]=q.split(',').map(Number);[[1,0],[-1,0],[0,1],[0,-1]].forEach(([a,b])=>{if(!G.has(k(x+a,y+b)))G.set(k(x+a,y+b),cont)})});
  const cor={},l=U+.02;G.forEach((c,q)=>{const [x,y]=q.split(',').map(Number);(cor[c]=cor[c]||[]).push(`M${(x0+x*U).toFixed(2)} ${(y0+y*U).toFixed(2)}h${l}v${l}h-${l}z`)});return Object.entries(cor).map(([c,d])=>`<path fill="${c}" d="${d.join('')}"/>`).join('')};
 const ovelhaF=esp=>({P,E,Q})=>{const X=x=>esp?20-x:x;E(X(9),7,7.4,4.8,'#f3efe6');[[4,4],[8,3],[12,4],[6,8],[11,8],[14,6]].forEach(([x,y])=>E(X(x),y,1.6,1.3,'#ffffff'));[[5,11],[8,11.6],[12,10.6]].forEach(([x,y])=>E(X(x),y,1.4,.8,'#d8d0c0'));E(X(17),6,3,3.4,'#4a3d36');E(X(16),2.6,2.2,1.2,'#f3efe6');P(X(18),5,'#fff');Q(esp?6:4,11,2,4,'#4a3d36');Q(esp?14:12,11,2,4,'#4a3d36')};
 const ovelha=fino(5.2,40,ovelhaF(false),'#8b8172'),ovelha2='';
 const boi=fino(67.5,36.4,({P,E,Q})=>{E(12,13,8.6,5.6,'#8a5f3e');E(12,10.6,6.5,2,'#9d7050');Q(6,17,2,6,'#6b4730');Q(10,18,2,5,'#6b4730');Q(15,18,2,5,'#6b4730');Q(18,17,2,6,'#6b4730');E(3.6,8,4,4.6,'#8a5f3e');E(2.8,11.4,3.2,2.2,'#e3cdb2');P(2,11,'#4a3125');P(4,11,'#4a3125');P(2,7,'#2b1d16');P(5,7,'#2b1d16');Q(-1,2,1,3,'#efe6d0');Q(8,2,1,3,'#efe6d0');P(0,4,'#efe6d0');P(7,4,'#efe6d0');E(-1.6,6.4,1.4,1,'#6b4730');E(8.6,6.4,1.4,1,'#6b4730')},'#4b3222');
 const mang=fino(33.2,38.2,({P,E,Q})=>{for(let i=0;i<9;i++){P(6+i,13+i,'#5b3b27');P(7+i,13+i,'#7a5233');P(27-i,13+i,'#5b3b27');P(26-i,13+i,'#7a5233')}Q(3,9,28,4,'#7a5233');Q(3,10,28,1,'#94683f');Q(3,12,28,1,'#5b3b27');for(let x=2;x<32;x++){const a=1+((x*7)%5>2?2:((x*3)%4>1?1:0));Q(x,9-a,1,a,x%3?'#e3bd5f':'#f2d684')}},'#3c2618');
 const bebe=fino(33.2,38.2,({P,E,Q})=>{E(10,2.5,6.2,6.2,'#f7d978');E(10,2.5,5,5,'#fdf0bd');E(19,5,8.5,3.5,'#fffaf0');E(20,6.6,7,1.7,'#dfe3ee');[14,18,22].forEach(x=>{for(let y=2;y<8;y++)P(x+(y>4?1:0),y,'#c9d2e6')});E(10.2,3,3.6,3.7,'#f5cda8');Q(8,-1,5,1,'#7a4f30');P(8,0,'#7a4f30');P(12,0,'#7a4f30');P(8.6,3,'#5b3a28');P(12,3,'#5b3a28');P(9,5,'#e9a38c');P(11,5,'#cf7f6c');P(8,4,'#f1b6a0');P(13,4,'#f1b6a0')});
 const estrela=fino(36.6,1.2,({P,E,Q})=>{E(8,9,2.6,2.6,'#fff6d6');for(let i=0;i<9;i++){const c=i<4?'#fff6d6':i<7?'#f7d978':'#e3b33c';P(8,9-i,c);P(8,9+i*1.3,c);if(i<7){P(8-i,9,c);P(8+i,9,c)}if(i<5){P(8-i,9-i,c);P(8+i,9-i,c);P(8-i,9+i,c);P(8+i,9+i,c)}}});
 return `<svg class="presepio" viewBox="0 0 80 50" shape-rendering="crispEdges" role="img" aria-label="Presépio: Maria, José e o Menino Jesus na manjedoura">
 <defs><linearGradient id="nceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1424"/><stop offset="1" stop-color="#1b2b4a"/></linearGradient>
 <linearGradient id="nfeixe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3c4" stop-opacity=".55"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></linearGradient></defs>
 <rect width="80" height="50" fill="url(#nceu)"/>
 ${[[6,6],[15,3],[24,9],[55,5],[63,10],[72,4],[47,8],[10,14],[70,16]].map(([x,y],i)=>`<rect class="nst" style="--n:${i}" x="${x}" y="${y}" width="1" height="1" fill="#f5e7b8"/>`).join('')}
 <polygon class="feixe" points="38.5,6 40.5,6 49,41 30,41" fill="url(#nfeixe)"/>
 <g class="estrela">${estrela}</g>
 <path d="M12 23 L40 13 L68 23" stroke="#6b4a2e" stroke-width="2" fill="none"/><rect x="14" y="23" width="2" height="23" fill="#5b3b27"/><rect x="64" y="23" width="2" height="23" fill="#5b3b27"/>
 <rect x="0" y="46" width="80" height="4" fill="#3b2a1d"/><rect x="0" y="46" width="80" height="1" fill="#5b3f29"/>
 ${boi}${ovelha}
 <g class="nmaria">${nest(maria,17,22,16)}</g><g class="njose">${nest(jose,47,20,17)}</g>
 ${mang}<g class="nbebe" data-a="presepio" role="button" aria-label="Tocar no Menino Jesus">${bebe}<rect x="33" y="33" width="15" height="10" fill="transparent"/></g>
 <g class="nfaisca" aria-hidden="true">${[[34,32],[46,31],[40,29],[31,36],[49,35],[37,30],[44,33]].map(([x,y],i)=>`<rect style="--n:${i}" x="${x}" y="${y}" width="1" height="1" fill="#ffe9a6"/>`).join('')}</g>
 </svg>`}
/* coroa do Advento: uma vela por semana (a 3ª, Gaudete, rosa); a chama tremula; some na noite de 24/12 */
function coroaHtml(){if(!advOn())return '';const L=litSeason(agora()).t,m=/(\d)ª semana do Advento/.exec(L),sem=m?+m[1]:1,dn=diasNatal();
 const cor=['#6a3d8f','#6a3d8f','#c77a9e','#6a3d8f'],xs=[22,40,58,76];
 const velas=xs.map((x,i)=>`<g class="cv ${i<sem?'acesa':''}" style="--i:${i}"><rect x="${x-4}" y="${i===2?24:22}" width="8" height="${i===2?22:24}" rx="2" fill="${cor[i]}"/>${i<sem?`<path class="cfl" d="M${x} ${i===2?11:9}c3 4 3 7 0 9c-3-2-3-5 0-9z"/>`:''}</g>`).join('');
 return `<div class="sec coroa"><svg class="coroasvg" viewBox="0 0 98 60" aria-hidden="true"><ellipse cx="49" cy="48" rx="44" ry="9" class="crm"/>${velas}<ellipse cx="49" cy="50" rx="40" ry="6" class="crf"/></svg><div><p class="small" style="margin:0">${esc(L)}</p><h3 style="margin:2px 0 2px">${dn<=1?'O Natal é amanhã':'Faltam '+dn+' dias para o Natal'}</h3><p class="small" style="margin:0">${sem>=4?'As quatro velas acesas: Ele está chegando.':sem===3?'A vela rosa da alegria: Ele está perto.':'Uma vela a cada semana, até a luz do Natal.'}</p></div></div>`}
function natalHtml(){if(!natalOn())return '';const N=NT();
 return `<div class="natal-card" id="natalc"><div class="natcena">${presepioSvg()}<p class="natglo" aria-live="polite"><span>${esc(N.gloria[0])}</span><small>${esc(N.gloria[1])}</small></p></div>
 <div class="nattxt"><p class="natv">${esc(N.verbo[0])} <small>${esc(N.verbo[1])}</small></p>${natalDiaHtml()}</div></div>`}
function antifonaHtml(){const N=NT(),d=agora();if(!N||d.getMonth()!==11)return '';
 if(d.getDate()===24){const [t,,med,ges]=N.dia.vespera;return `<div class="sec antf"><p class="small" style="margin:0">Hoje</p><h3>${esc(t)}</h3><p class="pr">${esc(med)}</p><p class="small"><b>Gesto:</b> ${esc(ges)}</p></div>`}
 const a=N.ant[d.getDate()];if(!a)return '';const [la,pt,lat,tr,ref]=a;
 return `<div class="sec antf"><p class="small" style="margin:0">Antífona de hoje · ${d.getDate()} de dezembro</p><h3>${esc(pt)}</h3><p class="pr">${esc(tr)}</p>
 <details class="why"><summary>Em latim · ${esc(la)}</summary><p class="pr" lang="la"><i>${esc(lat)}</i></p></details><p class="small">${esc(ref)}. ${esc(N.antTxt)}</p></div>`}

/* ----- Caminho: regra de vida em degraus, "Com a Igreja", ano da Igreja ----- */
/* práticas: [nome (o nome casa com as marcações automáticas), minutos, hora padrão, explicação, ação] */
const RGP={
 manha:['Oração da manhã',2,'07:00','Ofereça o dia a Deus logo ao acordar.','prs:manha'],
 jacul:['Jaculatórias durante o dia',1,'10:00','Frases curtas de oração no meio das tarefas, como "Jesus, eu confio em vós".',''],
 evangelho:['Evangelho do dia',5,'07:15','O Evangelho da Missa de hoje, lido devagar.','evg'],
 medita:['Meditação em silêncio',10,'07:30','Dez minutos em silêncio diante de Deus.','#meditacao'],
 angelus:['Angelus ao meio-dia',2,'12:00','A oração do meio-dia que lembra a Anunciação.','prs:angelus'],
 dezena:['Uma dezena do terço',5,'21:00','Um Pai-Nosso, dez Ave-Marias e um Glória.','#terco'],
 terco:['Santo Terço',20,'21:00','Os cinco mistérios do dia.','#terco'],
 leitura:['Leitura espiritual (livro)',10,'19:00','Algumas páginas de um bom livro da Biblioteca.','#biblioteca'],
 visita:['Visita ao Santíssimo',10,'18:00','Uma visita a Jesus no sacrário de uma igreja.',''],
 exame:['Exame de consciência',3,'22:30','O exame do dia, antes de dormir.','goexame']
};
const GRAUS=[['Semente','uns 5 minutos por dia',3],['Raiz','uns 15 minutos por dia',4],['Tronco','uns 30 minutos por dia',5],['Fruto','cerca de 1 hora por dia',7]];
const GRAU_BASE=[['manha','jacul','exame'],['manha','evangelho','dezena','exame'],['manha','evangelho','terco','exame'],['manha','medita','evangelho','angelus','terco','leitura','exame']];
const RG=()=>S.regra||(S.regra={});
const temRegra=()=>RG().grau!=null&&(RG().ids||[]).length>0;
const rgHabs=()=>S.rot.habits.filter(h=>h.rg);
const rgMin=ids=>ids.reduce((a,k)=>a+(RGP[k]?RGP[k][1]:0),0);
function rgHora(k){const H=((window.AB.entrada||{}).horarios||{})[RG().calma||'manha'];return (H&&H[k])||RGP[k][2]}
function rgAplica(ids,horas){const old=S.rot.habits;if(!old.some(h=>h.rg)&&old.length&&!S.rot.old)S.rot.old=old.map(h=>Object.assign({},h));
 S.rot.habits=ids.map(k=>({id:'rg-'+k,rg:k,nome:RGP[k][0],hora:(horas&&horas[k])||rgHora(k)}));
 RG().ids=ids.slice();save('rot');save('regra')}
/* um dia "cumprido": 3 de 3, 3 de 4, 4 de 5, 6 de 7 */
function rgDiaOk(k){const hs=rgHabs();if(!hs.length)return false;const dn=S.rot.done[k]||[],n=hs.filter(h=>dn.includes(h.id)).length;return n>=Math.max(1,Math.ceil(hs.length*.75))}
function rgJanela(fim,len){let n=0;for(let i=0;i<len;i++){if(rgDiaOk(daysAgo(fim+i)))n++}return n}
function rgSugestao(){const r=RG();if(!temRegra()||!r.desde)return null;const dias=diffD(r.desde,today()),t=today();
 if(r.grau<3&&dias>=21&&!(r.subNo&&r.subNo>=t)&&[1,8,15].every(f=>rgJanela(f,7)>=5))return 'sobe';
 if(r.grau>0&&dias>=14&&!(r.desNo&&r.desNo>=t)&&rgJanela(1,14)<5)return 'desce';return null}
function diasComDeus(){const d=agora(),y=d.getFullYear(),m=d.getMonth(),hoje=d.getDate(),set=new Set();
 Object.entries(S.rot.done).forEach(([k,v])=>{if(v&&v.length)set.add(k)});S.ter.log.forEach(x=>set.add(x.d));(S.ter.via||[]).forEach(x=>set.add(x));
 /* conta só a partir do dia em que a pessoa começou no Lumen: antes disso não é dia perdido */
 const ini=[S.perfil.desde,RG().desde].filter(Boolean).sort()[0]||'',k1=dkey(new Date(y,m,1)),d0=ini>k1?parseD(ini).getDate():1;
 let n=0;const cells=[];for(let i=1;i<=new Date(y,m+1,0).getDate();i++){const k=dkey(new Date(y,m,i)),f=set.has(k);if(f&&i<=hoje&&i>=d0)n++;cells.push([i,f,i===hoje,i>hoje,i<d0&&!f])}return {n,hoje:Math.max(1,hoje-d0+1),cells,d0}}
const grauIc=g=>`<svg class="grauic" viewBox="0 0 24 24" aria-hidden="true">${[
 '<path d="M12 20v-5M12 15c-3 0-5-2-5-5 3 0 5 2 5 5zM12 15c0-3 2-5 5-5 0 3-2 5-5 5z"/>',
 '<path d="M12 20V9M12 13c-3 0-5-2-5-5 3 0 5 2 5 5zM12 11c0-3 2-5 5-5 0 3-2 5-5 5zM8 22c1-2 3-2 4-2s3 0 4 2"/>',
 '<path d="M12 21V8M9 21h6M12 12c-3 0-6-2-6-6 3 0 6 2 6 6zM12 10c0-3 3-6 6-6 0 4-3 6-6 6z"/>',
 '<path d="M12 21v-6M9 21h6M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12z"/><circle cx="10" cy="8" r="1.2"/><circle cx="14.5" cy="10" r="1.2"/>'][g||0]}</svg>`;
function rgAcao(k){const a=RGP[k][4];if(!a)return '';if(a==='evg')return `<a class="btn" href="${evgUrl(agora())}" target="_blank" rel="noopener" data-evg="1">Ler</a>`;
 if(a.startsWith('#'))return `<a class="btn" href="${a}">Começar</a>`;if(a.startsWith('prs:'))return `<button data-a="prs" data-id="${a.slice(4)}">Rezar</button>`;return `<button data-a="${a}">Começar</button>`}
/* ano da Igreja: faixa com os tempos nas suas cores */
function anoIgreja(){const d=agora(),y=d.getFullYear();let a0=adventStart(y);if(d<a0)a0=adventStart(y-1);const Y=a0.getFullYear()+1,E=easter(Y),ash=addD(E,-46),pent=addD(E,49),bat=baptism(Y),a1=adventStart(Y);
 const segs=[['Advento','roxo',a0,new Date(Y-1,11,25)],['Natal','branco',new Date(Y-1,11,25),addD(bat,1)],['Tempo Comum','verde',addD(bat,1),ash],['Quaresma','roxo',ash,E],['Páscoa','branco',E,addD(pent,1)],['Tempo Comum','verde',addD(pent,1),a1]];
 const tot=a1-a0,pos=Math.min(1,Math.max(0,(d-a0)/tot)),L=litSeason(d);
 const prox=[['Natal',new Date(Y-1,11,25)],['Epifania',epifania(Y,S.perfil.pais)],['Quarta-feira de Cinzas',ash],['Páscoa',E],['Pentecostes',pent],['Advento',a1]].find(([,t])=>t>new Date(d.getFullYear(),d.getMonth(),d.getDate()));
 return `<div class="ano"><div class="anobar" role="img" aria-label="Ano da Igreja: hoje no ${esc(L.t)}">${segs.map(([n,c,s,e])=>`<i style="flex:${(e-s)/864e5};background:${D.lit[c]}" title="${esc(n)}"></i>`).join('')}<b class="anomark" style="left:${(pos*100).toFixed(2)}%"></b></div>
 <div class="anoleg">${[['Advento','roxo'],['Natal','branco'],['Tempo Comum','verde'],['Quaresma','roxo'],['Páscoa','branco']].map(([n,c])=>`<span><i style="background:${D.lit[c]}"></i>${n}</span>`).join('')}</div>
 <p style="margin:10px 0 0"><b>${esc(L.t)}</b>${prox?` · ${esc(prox[0])} ${diffD(today(),dkey(prox[1]))===1?'amanhã':'em '+diffD(today(),dkey(prox[1]))+' dias'}`:''}</p></div>`}
function comIgrejaHtml(){const r=RG(),d=agora(),y=d.getFullYear(),E0=easter(y),E=E0>d?E0:easter(y+1),ash=addD(E,-46),cl=S.con.last?diffD(S.con.last,today()):null;
 const it=[
  ['Missa aos domingos e dias de preceito',r.missa&&r.missa!=='sempre'?'O primeiro passo da sua regra: ir à Missa no domingo.':'Toda semana, no domingo ou na véspera à tarde.',r.missa&&r.missa!=='sempre'],
  ['Confissão ao menos uma vez por ano',cl==null?(r.conf==='longe'?'Faz tempo? O Lumen ajuda a preparar, sem pressa.':'Prepare a sua com calma.'):'Última confissão '+lastTxt()+'.',r.conf==='longe'&&cl==null,'#confissao'],
  ['Comunhão no tempo da Páscoa','Páscoa em '+fmtD(dkey(E))+'.'],
  ['Jejum e abstinência nos dias marcados','Próximo jejum: Quarta-feira de Cinzas, '+fmtD(dkey(ash))+'. Às sextas-feiras, abstinência de carne ou outra penitência.'],
  ['Ajudar a Igreja nas suas necessidades','Com o que puder: tempo, oração ou contribuição.']];
 return `<div class="sec"><h2 style="margin:0 0 4px">Com a Igreja</h2><p class="small" style="margin:0 0 8px">Não são devoções que você escolhe: são os mandamentos da Igreja, o mínimo para todo católico.</p>
 ${it.map(([t,s,hi,href])=>`<div class="cig ${hi?'hi':''}"><b>${esc(t)}</b><p>${esc(s)}</p>${href&&hi?`<a class="btn" href="${href}">Preparar a confissão</a>`:''}</div>`).join('')}</div>`}
V.caminho=()=>{
 if(!temRegra())return `<div class="sec rgvazio">${mySaint()?SP(mySaint(),'width:64px'):''}<h2>Sua regra de vida</h2><p>Os santos viviam com uma regra: poucas coisas, todo dia, no horário certo. Responda 5 perguntas e o Lumen monta a sua, do seu tamanho.</p><button class="pri" data-a="rgq" data-id="0">Montar minha regra</button><p class="small">Leva menos de um minuto.</p></div>${tempoCaminhoHtml()}${anoSec()}${comIgrejaHtml()}`;
 const r=RG(),g=GRAUS[r.grau],hs=rgHabs().slice().sort((a,b)=>a.hora.localeCompare(b.hora)),dn=S.rot.done[today()]||[],feitos=hs.filter(h=>dn.includes(h.id)).length,sug=rgSugestao(),dc=diasComDeus();
 const d7=r.desde?diffD(r.desde,today()):0;
 return `<div class="sec rgcard"><div class="rghead">${grauIc(r.grau)}<div style="flex:1"><p class="small" style="margin:0">Sua regra · degrau ${r.grau+1} de 4</p><h2 style="margin:0">${esc(g[0])}</h2><p class="small" style="margin:0">${esc(g[1])} · ${rgMin(r.ids)} min</p></div><span class="rgcnt"><b>${feitos}/${hs.length}</b><small>hoje</small></span></div>
 <div class="graus" aria-hidden="true">${GRAUS.map((x,i)=>`<i class="${i<=r.grau?'on':''}"></i>`).join('')}</div>
 ${hs.map(h=>{const on=dn.includes(h.id),k=h.rg;return `<div class="rgit ${on?'ok':''}"><label class="chk ns"><input type="checkbox" data-c="hab" data-id="${esc(h.id)}" ${on?'checked':''}><span class="box">${IC.check}</span><span class="t">${esc(h.nome)}<br><span class="small">${esc(h.hora)} · ${RGP[k]?RGP[k][1]:''} min</span></span></label>${on?'':rgAcao(k)}</div>`}).join('')}
 <div class="row" style="margin-top:12px;flex-wrap:wrap;gap:8px"><button data-a="rgedit">Ajustar a regra</button><button data-a="rgics">Lembretes no celular</button><button class="lnk" data-a="rgpadre">Levar ao meu confessor</button></div></div>
 ${d7<7?`<div class="sec rg7"><h3 style="margin:0 0 6px">Seus 7 dias com Deus</h3><div class="d7">${[...Array(7)].map((_,i)=>{const k=dkey(addD(parseD(r.desde),i)),ok=rgDiaOk(k),hj=k===today();return `<span class="${ok?'ok':''} ${hj?'hj':''}">${i+1}</span>`}).join('')}</div><p class="small">Um dia conta quando você cumpre quase toda a regra. Faltou um? Recomece no dia seguinte: nada se perde.</p></div>`:''}
 ${sug==='sobe'?`<div class="sec rgsug"><h3>Sua regra ficou leve</h3><p>Você cumpriu a regra em pelo menos 5 de 7 dias, três semanas seguidas. Quer subir para <b>${esc(GRAUS[r.grau+1][0])}</b> (${esc(GRAUS[r.grau+1][1])})?</p><div class="row"><button class="pri" data-a="rggrau" data-id="${r.grau+1}">Subir de degrau</button><button data-a="rgsubno">Ainda não</button></div></div>`:''}
 ${sug==='desce'?`<div class="sec rgsug"><h3>A regra pesou?</h3><p>Acontece. Melhor pouco e todo dia do que muito e de vez em quando. Quer voltar para <b>${esc(GRAUS[r.grau-1][0])}</b> por um tempo?</p><div class="row"><button class="pri" data-a="rggrau" data-id="${r.grau-1}">Voltar um degrau</button><button data-a="rgdesno">Vou manter</button></div></div>`:''}
 ${tempoCaminhoHtml()}
 <div class="sec"><div class="row sp"><h3 style="margin:0">Dias com Deus neste mês</h3><span class="small"><b>${dc.n}</b> de ${dc.hoje}</span></div>
 <div class="mes"><b>S</b><b>T</b><b>Q</b><b>Q</b><b>S</b><b>S</b><b>D</b>${'<i class="vz"></i>'.repeat((new Date(agora().getFullYear(),agora().getMonth(),1).getDay()+6)%7)}${dc.cells.map(([i,f,h,fut,pre])=>`<i class="${f?'f':''} ${h?'h':''} ${fut?'fut':''} ${pre?'pre':''}" title="${i}"></i>`).join('')}</div><p class="small" style="margin:8px 0 0">Conta todo dia em que você fez ao menos uma coisa com Deus. Aqui não existe sequência quebrada.</p></div>
 ${anoSec()}${comIgrejaHtml()}
 <div class="sec"><p class="small">A regra não é voto nem promessa a Deus: é um apoio. O Lumen não substitui o diretor espiritual. Mostre a sua ao seu confessor e ajuste com ele.</p><button class="lnk" data-a="rgq" data-id="0">Refazer as perguntas</button></div>`};
const anoSec=()=>`<div class="sec"><h2 style="margin:0 0 8px">O ano da Igreja</h2>${anoIgreja()}</div>`;
/* perguntas: o santo pergunta, uma por tela */
let RQ=null;
const RQSV={vida:{conhecendo:0,voltando:0,vezes:1,dia:2,firme:3},tempo:{'5':0,'15':1,'30':2,'60':3}};
const RQS=[['fe','vida'],['tempo','tempo'],['calma','calma'],['missa','missa'],['confissao','conf']].map(([qid,k])=>{const q=(window.AB.entrada.perguntas||[]).find(x=>x.id===qid);return [q.titulo,k,q.ops.map(([o,l])=>[l,RQSV[k]?RQSV[k][o]:o])]});
function rqSheet(){const s=mySaint()||saint('fatima'),i=RQ.i;
 if(i>=RQS.length){const g=Math.min(RQ.vida,RQ.tempo),ids=GRAU_BASE[g];
  return `<div class="rqfim"><div class="rqsaint">${SP(s,'width:70px')}<span class="halo" aria-hidden="true"></span></div><p class="small" style="margin:6px 0 0">${esc(s.n)}</p><h2>Sua regra</h2><div class="rqgrau">${grauIc(g)}<span>Degrau ${g+1}: <b>${esc(GRAUS[g][0])}</b>, ${esc(GRAUS[g][1])}</span></div>
  <ol class="rqlist">${ids.map((k,n)=>`<li style="--n:${n}"><b>${esc(RGP[k][0])}</b><span>${rgHoraQ(k)} · ${RGP[k][1]} min</span><small>${esc(RGP[k][3])}</small></li>`).join('')}</ol>
  ${['vezes','nunca'].includes(RQ.missa)?`<p class="rqnota" style="--n:${ids.length}"><b>Primeiro passo:</b> a Missa de domingo. É o que a Igreja pede a todos, e vem antes de qualquer devoção.</p>`:''}
  ${['longe','naolembro'].includes(RQ.conf)?`<p class="rqnota" style="--n:${ids.length+1}"><b>Também:</b> uma boa confissão. O Lumen te ajuda a preparar, com calma, na aba Confissão.</p>`:''}
  ${S.rot.habits.some(h=>!h.rg)?`<p class="small">Sua rotina atual fica guardada e dá lugar à regra.</p>`:''}
  <button class="pri" style="width:100%" data-a="rqok">Começar meus 7 dias com Deus</button><button class="lnk" style="width:100%" data-a="rgq" data-id="0">Refazer</button></div>`}
 const [p,k,ops]=RQS[i];
 return `<div class="rq"><div class="rqtop"><span class="small">${i+1} de ${RQS.length}</span><div class="bar"><i style="width:${(i+1)/RQS.length*100}%"></i></div></div>
 <div class="rqfala"><div class="rqsaint">${SP(s,'width:56px')}</div><p class="rqbal"><span class="small">${esc(s.n)} pergunta</span>${esc(p)}</p></div>
 <div class="rqops">${ops.map(([t,v])=>`<button data-a="rqr" data-id="${k}" data-v="${v}" aria-pressed="${RQ[k]===v}">${esc(t)}</button>`).join('')}</div>
 ${i>0?`<button class="lnk" data-a="rgq" data-id="${i-1}">Voltar</button>`:''}</div>`}
const rgHoraQ=k=>{const H=((window.AB.entrada||{}).horarios||{})[(RQ&&RQ.calma)||'manha'];return (H&&H[k])||RGP[k][2]};
function rgEditSheet(){const r=RG(),max=GRAUS[r.grau][2],hs={};rgHabs().forEach(h=>hs[h.rg]=h.hora);
 return `<h2>Ajustar a regra</h2><p class="small">Degrau <b>${esc(GRAUS[r.grau][0])}</b>: até ${max} práticas. Escolha poucas e cumpra todo dia.</p>
 <div class="seg rgg" role="radiogroup" aria-label="Degrau">${GRAUS.map((x,i)=>`<button role="radio" aria-checked="${i===r.grau}" class="${i===r.grau?'on':''}" data-a="rgsetg" data-id="${i}">${esc(x[0])}</button>`).join('')}</div>
 ${Object.keys(RGP).map(k=>{const on=k in hs;return `<div class="rged"><label class="chk ns"><input type="checkbox" data-c="rgk" data-id="${k}" ${on?'checked':''}><span class="box">${IC.check}</span><span class="t">${esc(RGP[k][0])}<br><span class="small">${RGP[k][1]} min · ${esc(RGP[k][3])}</span></span></label>${on?`<input type="time" value="${esc(hs[k])}" data-i="rgh" data-id="${k}" aria-label="Horário de ${esc(RGP[k][0])}">`:''}</div>`}).join('')}
 <p class="small" id="rgmax">${Object.keys(hs).length} de ${max} · ${rgMin(Object.keys(hs))} min por dia</p><button class="pri" style="width:100%" data-a="rgfecha">Pronto</button>`}
function rgTexto(){const r=RG();return `Minha regra de vida (degrau ${GRAUS[r.grau][0]}):\n`+rgHabs().slice().sort((a,b)=>a.hora.localeCompare(b.hora)).map(h=>`• ${h.hora} ${h.nome}`).join('\n')+`\n\nCom a Igreja: Missa aos domingos e dias de preceito; confissão ao menos uma vez por ano; comunhão na Páscoa; jejum e abstinência nos dias marcados.\n\nPadre, o senhor me ajuda a ajustar esta regra?`}

/* lembretes: um arquivo de calendário (.ics) com a regra; o celular cria os alarmes diários */
function rgIcs(){const d=agora(),ymd=dkey(d).replace(/-/g,''),st=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+/,''),esc2=t=>String(t).replace(/[\\;,]/g,m=>'\\'+m).replace(/\n/g,'\\n');
 const ev=(uid,hora,tit,desc,rr)=>['BEGIN:VEVENT','UID:'+uid+'@lumen','DTSTAMP:'+st,'DTSTART:'+ymd+'T'+hora.replace(':','')+'00','DURATION:PT10M','RRULE:'+rr,'SUMMARY:'+esc2(tit),'DESCRIPTION:'+esc2(desc),'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+esc2(tit),'TRIGGER:-PT0M','END:VALARM','END:VEVENT'].join('\r\n');
 const L=rgHabs().map(h=>ev('rg-'+h.rg,h.hora,'Lumen · '+h.nome,(RGP[h.rg]?RGP[h.rg][3]:'')+' Abra o Lumen: https://lumencatolico.github.io/lumen/','FREQ=DAILY'));
 let dom=new Date(d);dom.setDate(d.getDate()+((7-d.getDay())%7));const yd=dkey(dom).replace(/-/g,'');
 L.push(ev('missa-dom','09:00','Lumen · Missa de domingo','Hoje é dia de Missa.','FREQ=WEEKLY;BYDAY=SU').replace('DTSTART:'+ymd,'DTSTART:'+yd));
 const fold=l=>{let o='';while(l.length>70){o+=l.slice(0,70)+'\r\n ';l=l.slice(70)}return o+l};
 return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Lumen//Regra de vida//PT','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-CALNAME:Lumen · Minha regra',...L,'END:VCALENDAR'].join('\r\n').split('\r\n').map(fold).join('\r\n')}
function regraHojeHtml(){if(temRegra()||!RG().ev)return '';if(obPendHtml())return ''; /* quem vem do 1.0 e adiou vê só a tela do Lumen 2.0, como combinado: nada de um segundo convite com outro questionário */return `<div class="sec rgcta"><div class="saintrow">${mySaint()?SP(mySaint(),'width:48px'):''}<div style="flex:1"><h3 style="margin:0 0 2px">Monte a sua regra de vida</h3><p class="small" style="margin:0">Poucas coisas, todo dia, do seu tamanho. Cinco perguntas.</p></div></div><button class="pri" style="margin-top:10px" data-a="rgq" data-id="0">Montar minha regra</button></div>`}
function agoraRegra(){if(!temRegra())return '';const hs=rgHabs();if(!hs.length)return '';const dn=S.rot.done[today()]||[],now=pad(agora().getHours())+':'+pad(agora().getMinutes());
 const falta=hs.filter(h=>!dn.includes(h.id)).sort((a,b)=>a.hora.localeCompare(b.hora));if(!falta.length)return `<div class="agp ok">${atImg('l',1)}<div class="agx"><p>Sua regra de hoje</p><h2>Regra cumprida. Deus seja louvado!</h2></div></div>`;
 /* primeiro o que ficou para trás há até 3 h (é o que o lembrete trouxe), depois o próximo */
 const mi=t=>+t.slice(0,2)*60+ +t.slice(3,5),atras=falta.find(h=>h.hora<now&&mi(now)-mi(h.hora)<=180);
 const prox=atras||falta.find(h=>h.hora>=now)||falta[falta.length-1],k=prox.rg;
 return `<div class="agp">${atImg(RGARTE(k),1)}<div class="agx"><p>${atras?'Ainda dá tempo':'Agora na sua regra'} · ${esc(prox.hora)}</p><h2>${esc(prox.nome)}</h2><span>${esc(RGP[k][3])}</span><div class="row">${rgAcao(k).replace('class="btn"','class="pri btn"').replace('<button ','<button class="pri" ')||`<button class="pri" data-a="agfeito" data-id="${esc(prox.id)}">Feito</button>`}<a class="btn" href="#caminho">Ver a regra</a></div></div></div>`}

/* ----- caminhos do tempo: Quaresma (um passo por dia) e "Caminho de volta" da confissão ----- */
const QU=()=>D.quaresma;
function quaIdx(d0){const d=d0||agora(),y=d.getFullYear(),ash=addD(easter(y),-46),i=diffD(dkey(ash),dkey(d));return QU()&&i>=0&&i<QU().dia.length?i:null}
/* sexta de Quaresma que cai em solenidade (ex.: São José, 19/03/2027): a abstinência não obriga */
const quaPr=(pr,d)=>solene(d)&&/^Abstinência de carne\. ?/.test(pr)?pr.replace(/^Abstinência de carne\. ?/,'Hoje é solenidade: a abstinência de carne não obriga. '):pr;
function quaDiaHtml(i,cls){const [t,ref,med,pr0,pil]=QU().dia[i],pr=quaPr(pr0,addD(addD(easter(agora().getFullYear()),-46),i)),k='qua:'+dkey(addD(addD(easter(agora().getFullYear()),-46),i)),feito=(lsGet('quaf')||[]).includes(k),hj=i===quaIdx();
 return `<div class="sec qua ${cls||''}"><p class="small" style="margin:0">Caminho da Quaresma · dia ${i+1} de ${QU().dia.length} <span class="qpil q-${pil}">${esc(QU().pilar[pil])}</span></p><h3 style="margin:4px 0">${esc(t)}</h3><p class="small qref">Leia: ${esc(ref)}</p><p class="pr">${esc(med)}</p>
 <div class="natges ${feito?'ok':''}"><b>Passo de hoje</b><p>${esc(pr)}</p>${hj?(feito?'<p class="ok">Feito. Deus vê no segredo.</p>':`<button data-a="quaok" data-id="${k}">Fiz o passo de hoje</button>`):''}</div>
 ${cls==='hoje'?'<button class="lnk" data-a="qualista">Ver o caminho inteiro</button>':''}</div>`}
function quaListaSheet(){const y=agora().getFullYear(),E=easter(agora()>addD(easter(y),1)?y+1:y),ash=addD(E,-46),f=lsGet('quaf')||[],hi=quaIdx();
 return `<h2>Caminho da Quaresma</h2><p class="small">${esc(QU().intro)}</p><p class="small"><b>Regras da Igreja:</b> ${esc(QU().regras)}</p>
 <ol class="qlist">${QU().dia.map(([t,ref,,pr,pil],i)=>{const k='qua:'+dkey(addD(ash,i));return `<li class="${f.includes(k)?'ok':''} ${i===hi?'hj':''}"><span class="qd">${esc(fmtD(dkey(addD(ash,i))))}</span><b>${esc(t)}</b><span class="small">${esc(ref)} · ${esc(QU().pilar[pil])}: ${esc(quaPr(pr,addD(ash,i)))}</span></li>`}).join('')}</ol>`}
function tempoCaminhoHtml(){const d=agora(),qi=quaIdx();
 if(qi!=null)return quaDiaHtml(qi,'hoje');
 if(natalOn())return `<div class="sec"><h2 style="margin:0 0 6px">Caminho do Natal</h2>${natalDiaHtml()}</div>`;
 const an=antifonaHtml();if(an)return an;
 const y=d.getFullYear(),E0=easter(y),E=addD(E0,-46)>d?E0:easter(y+1),ash=addD(E,-46),n=diffD(today(),dkey(ash));
 return QU()?`<div class="sec"><h2 style="margin:0 0 4px">Próximo caminho</h2><p style="margin:0 0 8px"><b>Quaresma</b>, a partir da Quarta-feira de Cinzas (${esc(fmtD(dkey(ash)))}), ${n===1?'amanhã':'daqui a '+n+' dias'}. Um passo por dia até a Páscoa.</p><button data-a="qualista">Ver os ${QU().dia.length} passos</button></div>`:''}
/* caminho de volta: para quem não se confessa há muito tempo */
const VOLTA=[
 ['Deus está esperando','Não importa quanto tempo passou. Na parábola do filho pródigo (Lc 15,11-32), o pai vê o filho de longe e corre ao encontro dele. A confissão não é um tribunal para condenar: é o abraço do Pai.'],
 ['Como é a confissão','Faça o sinal da cruz e diga: "Abençoe-me, padre, porque pequei. Faz mais ou menos tantos anos desde a minha última confissão." Conte os pecados, ouça o conselho e a penitência, reze o ato de contrição e receba a absolvição. Se travar, diga ao padre: "Faz muito tempo, me ajude." Ele ajuda.'],
 ['O exame, sem medo','Pense sobretudo nos pecados graves desde a última confissão e, se puder, quantas vezes mais ou menos. Ninguém precisa lembrar de tudo: o que você esquecer sem querer também é perdoado, e se lembrar depois, conta na próxima confissão. O exame do Lumen já separa o que é grave.'],
 ['Onde e quando','Muitas paróquias atendem confissões antes das Missas ou em horários fixos. Você também pode pedir um horário ao padre. Quem volta depois de anos costuma ser recebido com alegria.'],
 ['Depois','Cumpra a penitência logo. Volte à Comunhão. E comece uma regra pequena, para não se perder de novo: poucas coisas, todo dia.']];
let VOI=0;
function voltaSheet(){const [t,x]=VOLTA[VOI],n=VOLTA.length;
 return `<div class="volta"><p class="small" style="margin:0">Caminho de volta · ${VOI+1} de ${n}</p><div class="bar"><i style="width:${(VOI+1)/n*100}%"></i></div><h2>${esc(t)}</h2><p class="pr">${esc(x)}</p>
 ${VOI===2?'<button data-a="voltaex">Abrir o exame</button>':''}${VOI===3?`<a class="btn" href="https://www.google.com/maps/search/${D.LANG==='es'?'iglesia':'igreja'}+cat%C3%B3lica" target="_blank" rel="noopener">Igrejas perto de mim</a>`:''}${VOI===4&&!temRegra()?'<button data-a="rgq" data-id="0">Montar minha regra</button>':''}
 <div class="row sp" style="margin-top:16px">${VOI>0?'<button data-a="voltago" data-id="-1">Voltar</button>':'<span></span>'}${VOI<n-1?'<button class="pri" data-a="voltago" data-id="1">Continuar</button>':'<button class="pri" data-a="voltafim">Vou me confessar</button>'}</div></div>`}
function voltaCard(){const r=RG(),u=S.con.ultima;if((r.sac||[]).includes('nenhum')||['mes','ano','nunca'].includes(u))return '';if(S.con.last&&diffD(S.con.last,today())<365)return '';if(['longe','naolembro'].includes(u))return voltaHtml();if(!(r.conf==='longe'||!S.con.last))return '';
 return voltaHtml()}
function voltaHtml(){
 return `<div class="sec voltac"><h3 style="margin:0 0 4px">Faz muito tempo?</h3><p class="small" style="margin:0 0 10px">O caminho de volta em 5 passos curtos: sem medo, sem pressa.</p><button class="pri" data-a="volta">Começar o caminho de volta</button></div>`}


/* arte sacra pelo app: faixa no topo de cada aba e a obra do dia no Hoje */
const TABARTE={rezar:'x_angelus',confissao:'x_prodigo',estudo:'x_jeronimo',caminho:'x_emaus'};
const TABNOEL={rezar:'x_magos',estudo:'g5',caminho:'g2',voce:'g4'}; /* no Natal, as pinturas das abas contam a infância de Jesus */
function tabArteHtml(g){const k=(noelOn()&&TABNOEL[g])||TABARTE[g];if(!k||!ARTE()[k])return '';const [autor,obra,,,w,h,foco]=ARTE()[k];
 return `<figure class="tabarte" aria-label="${esc(obra)}, de ${esc(autor)}"><img src="arte/${k}.webp" alt="" width="${w}" height="${h}" decoding="async" style="${foco?'object-position:'+foco:''}" onload="this.classList.add('ok')"><figcaption>${esc(obra)} · ${esc(autor)}</figcaption></figure>`}
const OBRAS={advento:['g1','g2'],natal:['g3','x_magos','g4','g5'],quaresma:['d1','x_prodigo','d2','d3','d4','d5','v4','v6'],pascoa:['r1','x_emaus','r2','r3','r4'],comum:['l1','x_tempestade','l2','l3','x_angelus','l4','l5','x_jeronimo']};
function obraDoDia(){const t=tempoLit(),L=(OBRAS[t]||OBRAS.comum).filter(k=>ARTE()[k]);return L.length?L[doy()%L.length]:null}
function obraHtml(){const k=obraDoDia();if(!k)return '';const [autor,obra,data,local,w,h]=ARTE()[k];
 return `<div class="obra" data-a="contempla" data-id="${k}" role="button" tabindex="0"><p class="small" style="margin:0 0 8px">Para contemplar hoje</p><div class="obimg" style="--ar:${(w/h).toFixed(4)}"><img src="arte/${k}.webp" alt="${esc(obra)}, de ${esc(autor)}" width="${w}" height="${h}" decoding="async" loading="lazy" onload="this.classList.add('ok')"><span class="obbt">Contemplar 1 minuto</span></div><p class="obcap"><b>${esc(obra)}</b> · ${esc(autor)}, ${esc(data)} · ${esc(local)}</p></div>`}
let CTP=null;
function contemplar(k){const a=ARTE()[k];if(!a)return;const [autor,obra,data,local]=a;fechaContempla();const el=document.createElement('div');el.id='contemp';el.setAttribute('role','dialog');el.setAttribute('aria-label','Contemplação: '+obra);
 el.innerHTML=`<div class="ctimg"><img src="arte/${k}.webp" alt="${esc(obra)}, de ${esc(autor)}"></div><div class="ctx"><p class="ctq">Olhe sem pressa. O que Deus quer te mostrar aqui?</p><p class="ctcap"><b>${esc(obra)}</b><br>${esc(autor)}, ${esc(data)} · ${esc(local)}</p><div class="ctbar"><i></i></div></div><button class="ctx-x" data-a="contemplax" aria-label="Fechar">×</button>`;
 document.body.appendChild(el);requestAnimationFrame(()=>el.classList.add('on'));CTP=setTimeout(()=>{el.classList.add('fim');const q=el.querySelector('.ctq');if(q)q.textContent='Amém. Leve esta imagem com você hoje.'},60000)}
function fechaContempla(){clearTimeout(CTP);const el=$('#contemp');if(el){el.classList.remove('on');setTimeout(()=>el.remove(),400)}}
/* cartões com arte sacra: a pintura mostra aonde o toque leva. Recortes em arte/m/ (ferramentas/arte/atalhos.py) */
const MARTE={Gozosos:'g',Luminosos:'l',Dolorosos:'d',Gloriosos:'r'};
const atImg=(k,gr)=>`<img src="arte/m/${k}.webp" alt="" width="720" height="480" decoding="async"${gr?'':' loading="lazy"'}>`;
const atl=(img,t,sub,{h,a,id,ext,ok}={})=>{const c=`${atImg(img)}<span class="atx"><b>${esc(t)}</b><small>${ok?'✓ ':''}${esc(sub)}</small></span>`;
 return h?`<a class="atl" href="${esc(h)}"${ext?' target="_blank" rel="noopener" data-evg="1"':''}${a?` data-a="${a}"`:''}${id?` data-id="${esc(id)}"`:''}>${c}</a>`:`<button class="atl" data-a="${a}"${id?` data-id="${esc(id)}"`:''}>${c}</button>`};
const RGARTE=k=>({manha:'angelus',jacul:'d',evangelho:'emaus',medita:'mar',angelus:'g',leitura:'jeronimo',visita:'ceia',exame:'prodigo'})[k]||MARTE[D.diaMist[agora().getDay()]];
/* os seis atalhos do Hoje, sempre no mesmo lugar */
function atalhosHtml(){const mi=D.diaMist[agora().getDay()],tr=S.ter.log.some(x=>x.d===today()),sk=terStreak(),lido=lsGet('evg')===today(),md=last7(S.med.log).reduce((a,x)=>a+x.min,0),nv=S.nov.list.filter(n=>!n.fim),n=nv.find(x=>!x.days[today()])||nv[0],ns=n&&saint(n.santo),nc=n?Object.keys(n.days).length:0,E=vitEstado(),e=E.length?E[vitAtual(E)]:null;
 return `<section class="atls" aria-label="Atalhos">${atl(MARTE[mi],tr?'Terço':'Terço de hoje',tr?'Rezado hoje':'Mistérios '+mi.toLowerCase()+(sk>1?', '+sk+' dias seguidos':''),{h:'#terco',ok:tr})}${atl('emaus','Evangelho',lido?'Lido hoje':'As leituras de hoje',{h:evgUrl(agora()),ext:1,ok:lido})}${atl('mar','Meditar',md?md+' min nesta semana':'Uns minutos em silêncio',{h:'#meditacao'})}${atl('prodigo','Confissão',S.con.last?'Última: '+lastTxt():'O exame, passo a passo',{h:'#confissao'})}${n?atl('pentecostes','Novena',n.days[today()]?nc+' de 9 dias rezados':'Hoje: dia '+(nc+1)+' de 9',n.days[today()]?{h:'#novenas',ok:1}:{a:'novday',id:n.id}):atl('pentecostes','Novenas','Nove dias por uma intenção',{h:'#novenas'})}${atl('vitral','Vitrais',e&&e.ps.some(p=>p>0)&&!e.full?'Continue: '+e.j.nome:'Cada leitura acende um pedaço',{h:'#vitrais'})}</section>`}
V.hoje=()=>{
 const [ref,txt]=verseFor(0),hab=S.rot.habits,dn=S.rot.done[today()]||[],auto=S.rot.auto||{};
 const done=hab.filter(x=>dn.includes(x.id)).length,p=hab.length?done/hab.length:0;
 const f=feastOn(agora()),fs=f.santos[0];
 const week=[...Array(7)].map((_,i)=>{const k=daysAgo(6-i),d=(S.rot.done[k]||[]).filter(id=>hab.some(x=>x.id===id)).length;return [k,hab.length?d/hab.length:0]});
 const nv=S.nov.list.filter(n=>!n.fim);
 /* Sua regra de hoje logo depois de 'Agora na sua regra': é o que a pessoa veio fazer */
 /* um bloco de contemplação por dia, além do versículo: a antífona quando houver; no dia de festa, a fala do santo; nos outros dias, alterna pintura e frase do santo */
 const umBloco=()=>{const an=natalOn()?'':antifonaHtml(),fa=()=>fs&&fs.fala&&!pack(fs.id)?falaHtml(fs):seloFala('',fs&&pack(fs.id)?fs.id:'');if(an)return an;if(fs)return fa();return (agora().getDate()%2===0||rgEfs('jeito:').includes('imagens'))&&!natalOn()?obraHtml():fa()};
 const hojeLista=()=>`
<div class="sec"><div class="row sp"><div><h2 style="margin:0">${temRegra()?'Sua regra de hoje':'Rotina de hoje'}</h2><span class="small">${done} de ${hab.length} feitos</span></div><div style="position:relative">${ringSvg(p,60)}<b style="position:absolute;inset:0;display:grid;place-items:center;font-size:14.5px">${Math.round(p*100)}%</b></div></div>
 ${hab.slice().sort((a,b)=>a.hora.localeCompare(b.hora)).map(x=>`<label class="chk"><input type="checkbox" data-c="hab" data-id="${esc(x.id)}" ${dn.includes(x.id)?'checked':''}><span class="box">${IC.check}</span><span class="t">${esc(x.nome)}${auto[today()+':'+x.id]?`<span class="auto">automático</span>`:''}</span><span class="h">${esc(x.hora)}</span></label>`).join('')||'<p class="empty">Nenhum hábito ainda. Toque em Editar rotina.</p>'}
 <div class="row sp" style="margin-top:10px">${temRegra()?'<button data-a="rgedit">Ajustar a regra</button>':'<button data-a="rotedit">Editar rotina</button>'}<span class="small" style="max-width:52%;text-align:right">Terço, leitura, meditação e estudo se marcam sozinhos</span></div>
 <div class="week ${ANIMNOW?'an':''}" aria-label="Constância dos últimos 7 dias">${week.map(([k,v],i)=>`<div title="${esc(fmtD(k))}: ${Math.round(v*100)}%" style="height:${Math.max(5,v*100)}%;opacity:${k===today()?1:.5};animation-delay:${i*60}ms"></div>`).join('')}</div>
 <div class="wl">${week.map(([k])=>`<span>${esc(parseD(k).toLocaleDateString(D.LOC||'pt-BR',{weekday:'short'}).slice(0,3))}</span>`).join('')}</div></div>
 `;
 const dia25=today().endsWith('-12-25'); /* no dia de Natal o presépio vem antes dos atalhos */
 /* dia de festa: o santo do dia vem logo depois dos atalhos */
 const festa=fs?`<div class="feast"><div class="santinho">${SP(fs)}</div><div><p class="small" style="margin:0">Festa de hoje</p><h2 style="margin:2px 0 4px">${esc(fs.n)}</h2><p style="margin:0 0 6px">${esc(fs.bio)}</p><p class="small" style="margin:0"><i>${esc(fs.n)}, rogai por nós.</i></p>${f.santos.length>1?`<p class="small" style="margin:6px 0 0">Também hoje: ${f.santos.slice(1).map(x=>`<a href="#santos" data-a="saint" data-id="${x.id}">${esc(x.n)}</a>`).join(', ')}</p>`:''}${S.perfil.santo!==fs.id?`<button style="margin-top:10px" data-a="pick" data-id="${fs.id}">Escolher como meu santo</button>`:''}</div></div>`:f.extra&&!natalOn()?`<div class="feast"><div><p class="small" style="margin:0">Hoje a Igreja celebra</p><h2 style="margin:2px 0 0">${esc(f.extra)}</h2></div></div>`:'';
 return `${avisosHtml()}${obPendHtml()}${faltaHtml()}${agoraRegra()||(temRegra()?'':agoraHtml(dn))}${regraHojeHtml()}${dia25?natalHtml():''}${atalhosHtml()}${dia25?'':natalHtml()||coroaHtml()}${festa}${precoHtml()}${quaIdx()!=null?quaDiaHtml(quaIdx(),'hoje'):''}${continuarHtml(true)}${hojeLista()}${lampCard(true)}${convHtml()}${marcoHtml()}${paraVoceHtml()}${umBloco()}<div class="epi"><div class="orn" aria-hidden="true">✠</div><p class="verse">${esc(txt)}</p><span class="ref">${esc(ref)}</span> <span class="small">tradução livre da Vulgata</span></div>
 ${camHoje()}
 ${(nv.length>1?nv:[]).map(n=>{const s=saint(n.santo),c=Object.keys(n.days).length;return `<div class="sec"><div class="row sp"><div><h3 style="margin:0">Novena a ${esc(s?s.n:'')}</h3><span class="small">${n.days[today()]?c+' de 9 dias rezados':'Dia '+(c+1)+' de 9'}, ${esc(n.int)}</span></div>${n.days[today()]?'<span class="small">Rezada hoje</span>':`<button class="pri" data-a="novday" data-id="${esc(n.id)}">Rezar o dia ${c+1}</button>`}</div><div class="nov9">${[...Array(9)].map((_,i)=>`<i class="${i<c?'f':''}"></i>`).join('')}</div></div>`}).join('')}
 <div class="sec"><h3>Próximas festas</h3>${nextFeasts(3).map(({s,d})=>`<div class="saintrow" style="padding:8px 0;cursor:pointer" data-a="saint" data-id="${s.id}">${SP(s,'width:40px')}<div style="flex:1"><b>${esc(s.n)}</b><br><span class="small">${esc(fmtDM(d))}, ${esc(s.d.charAt(0).toLowerCase()+s.d.slice(1))}</span></div></div>`).join('')}<p style="margin:10px 0 0"><a href="#santos">Ver todos os santos</a></p></div>${instalaHtml()}`;
};

/* ----- santos ----- */
let SQ='',SF='todos';
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
function saintGrid(sel,act){const q=norm(SQ.trim());const l=D.santos.filter(s=>(SF==='todos'||(SF==='cam'?!!(S.cam||{})[s.id]:SF==='selo'?!!pack(s.id):s.tags.includes(SF)))&&(!q||norm(s.n+' '+s.d+' '+s.pat+' '+s.ped).includes(q)));
 return l.map(s=>{const c=(S.cam||{})[s.id],g=!!pack(s.id);return `<button class="sc ${s.id===sel?'sel':''} ${c?(c.fim?'camfim':'camon'):''} ${g?'gold':''}" data-a="${act}" data-id="${s.id}" aria-pressed="${s.id===sel}">${c?`<em class="camb" aria-label="${c.fim?'Caminhada completa':'Em caminhada'}">${c.fim?'✦':camState(s.id).feitos+'/'+camState(s.id).total}</em>`:''}${fotoSt(s)}<b>${esc(s.n)}</b><span>${esc(s.d)}</span>${g?`<span class="selot">${seloSvg(c&&c.fim?'won':'')}Selo dourado</span>`:''}</button>`}).join('')||(SF==='cam'?'<p class="empty">Nenhuma caminhada ainda. Abra um santo e toque em “Começar a caminhada”.</p>':'<p class="empty">Nenhum santo com esse nome. Tente “padroeiro” ou parte do nome.</p>')}
/* lista dos santos: cada cartão começa com uma foto do desenho (leve de rolar). Com a tela parada, os que estão à vista viram o desenho vivo; ao sair, voltam a ser foto */
const FOTO_N=120,fotoSt=s=>{const i=D.santos.indexOf(s);if(D.santos.length!==FOTO_N)return SP(s);const l=Math.ceil(FOTO_N/12);return `<i class="px foto" data-foto="${s.id}" aria-hidden="true" style="background-size:1200% ${l*100}%;background-position:${(i%12/11*100).toFixed(3)}% ${(Math.floor(i/12)/(l-1)*100).toFixed(3)}%"></i>`}; /* arte/santos.webp: refazer com node ferramentas/santos/fotos.js quando mudar um santo */
(()=>{if(typeof IntersectionObserver==='undefined')return;const vis=new Set();let t=0,rol=0;
 const vive=()=>{clearTimeout(t);if(RMOT()||document.documentElement.classList.contains('leve'))return;t=setTimeout(function um(){if(performance.now()-rol<260){t=setTimeout(um,280);return}
  const c=[...vis].find(x=>x.isConnected&&!x._sv);if(!c)return;const d=document.createElement('div');d.innerHTML=SP(saint(c.dataset.foto));c._sv=d.firstElementChild;c.style.display='none';c.after(c._sv);t=setTimeout(um,70)},300)};
 const foto=c=>{if(c._sv){c._sv.remove();c._sv=null;c.style.display=''}};
 const avista=new IntersectionObserver(es=>{es.forEach(e=>{const c=e.target.querySelector('.foto');if(!c)return;if(e.isIntersecting)vis.add(c);else{vis.delete(c);foto(c)}});vive()});
 addEventListener('scroll',()=>{rol=performance.now()},{passive:true,capture:true});
 let p=0;new MutationObserver(()=>{if(!p){p=1;requestAnimationFrame(()=>{p=0;for(const c of vis)if(!c.isConnected)vis.delete(c);document.querySelectorAll('.foto:not([data-l])').forEach(c=>{c.dataset.l='1';avista.observe(c.closest('.sc')||c.parentNode)})})}}).observe(document.documentElement,{childList:true,subtree:true})})();
const saintFilters=()=>`<input class="search" type="search" placeholder="Buscar santo, padroeiro, causa" value="${esc(SQ)}" data-i="sq" aria-label="Buscar santo"><div class="seg segs">${D.grupos.map(([k,n])=>`<button data-a="sf" data-id="${k}" class="${SF===k?'on':''}">${n} <span class="small">${k==='todos'?D.santos.length:D.santos.filter(s=>s.tags.includes(k)).length}</span></button>`).join('')}<button data-a="sf" data-id="selo" class="${SF==='selo'?'on':''}">Selo dourado <span class="small">${Object.keys(D.selo||{}).length}</span></button>${Object.keys(S.cam||{}).some(saint)?`<button data-a="sf" data-id="cam" class="${SF==='cam'?'on':''}">Em caminhada <span class="small">${Object.keys(S.cam).filter(saint).length}</span></button>`:''}</div>`;
/* ----- caminhada com os santos ----- */
const CAMN=[['Conhecer','Saber quem é e o que viveu'],['Conviver','Rezar com ele e imitar sua virtude'],['Aprofundar','Estudar, perseverar e guardar o que aprendeu']];
const ehEla=s=>s.g==='m'||/^(Santa|Nossa Senhora|Beata|Imaculada)/.test(s.n);
const ehEles=s=>['cosme','ana','pastorinhos','cunhau'].includes(s.id)||/^Santos /.test(s.n);
const padLbl=s=>ehEla(s)?'Padroeira':/^Santos |^Santas | e (São|Santa|Santo)/.test(s.n)?'Padroeiros':'Padroeiro';
function camSteps(s){const P=pack(s.id);if(P)return P.passos;const el=ehEla(s),ps=ehEles(s),pr=ps?'eles':el?'ela':'ele',fd=s.f?parseD(agora().getFullYear()+'-'+s.f):null,fs=fd?fd.toLocaleDateString(D.LOC||'pt-BR',{day:'numeric',month:'long'}):'';
 return [
 {id:'ficha',lv:0,t:'Ler a vida e a ficha',d:`${s.bio}${s.pat?' '+D.T(padLbl(s))+' '+s.pat+'.':''}${fs?' '+D.T('Festa em')+' '+fs+'.':''}`,tipo:'um',bt:'Li a ficha'},
 {id:'frase',lv:0,t:s.fala?'Meditar uma frase':'A primeira oração',d:s.fala?`“${s.fala}” (${s.fonte})`:`Reze com calma: ${s.n}, rogai por nós.`,tipo:'um',bt:s.fala?'Meditei':'Rezei'},
 {id:'pedido',lv:0,t:'Confiar um pedido',d:`Muitos pedem a ${pr}: ${s.ped}. Escreva o seu pedido.`,tipo:'txt',ph:'Meu pedido'},
 {id:'rezar7',lv:1,t:'Sete dias pedindo sua intercessão',d:`Uma vez por dia, reze um Pai-Nosso, uma Ave-Maria e um Glória e diga: ${s.n}, rogai por nós.`,tipo:'dias',n:7,bt:'Rezei hoje'},
 {id:'virtude',lv:1,t:`Sete dias de ${s.vir}`,d:`É a virtude que brilha em ${s.n}. A cada dia, um gesto concreto.`,tipo:'dias',n:7,bt:'Vivi hoje'},
 {id:'terco',lv:1,t:`Um terço na companhia ${ps?'deles':el?'dela':'dele'}`,d:`Reze um terço oferecendo seu pedido pela intercessão de ${s.n}.`,tipo:'um',bt:'Rezei o terço'},
 {id:'ler',lv:2,t:el&&s.g==='m'?'Conhecer mais esta devoção':'Ler mais sobre a vida',d:fd?'O Santo do dia, do Vatican News, conta a história de quem a Igreja lembra na data da festa.':'Procure uma boa biografia ou artigo sobre '+pr+'.',tipo:'link',url:fd?`https://www.vaticannews.va/${D.LANG==='es'?'es/santos':'pt/santo-do-dia'}/${s.f.slice(0,2)}/${s.f.slice(3,5)}.html`:'https://www.google.com/search?q='+encodeURIComponent(s.n+' vida'),bt:fd?'Ler no Vatican News':'Pesquisar'},
 {id:'novena',lv:2,t:`Uma novena com ${pr}`,d:'Nove dias seguidos pela sua intenção.',tipo:'novena'},
 {id:'licao',lv:2,t:'O que aprendi',d:`Escreva o que ${s.n} te ensinou nesta caminhada.`,tipo:'txt',ph:'O que aprendi'}]}
function camDone(c,st,sid){const v=(c.p||{})[st.id];if(st.tipo==='dias'||st.tipo==='frases')return (v||[]).length>=st.n;if(st.tipo==='txt')return !!(v||'').trim();if(st.tipo==='novena')return !!v||S.nov.list.some(n=>n.santo===sid&&n.fim&&n.fim>=c.ini);return !!v}
function camState(sid){const s=saint(sid),c=S.cam[sid];if(!s||!c)return null;const st=camSteps(s),dn=st.map(x=>camDone(c,x,sid)),lv=[0,1,2].map(l=>st.filter((x,i)=>x.lv===l).every(x=>dn[st.indexOf(x)]));
 const nivel=lv[0]?(lv[1]?(lv[2]?3:2):1):0,next=st.find((x,i)=>!dn[i]&&(x.lv===0||lv[x.lv-1])),feitos=dn.filter(Boolean).length;if(c.fim&&feitos<st.length){delete c.fim;save('cam')}return {s,c,st,dn,lv,nivel,next,feitos,total:st.length,gold:!!pack(sid)}}
function camHtml(sid){const s=saint(sid),c=S.cam[sid],P=pack(sid);
 if(!c)return P?`<div class="cam gold"><div class="camgh">${seloSvg()}<div><h3 style="margin:0">Caminhada com ${esc(s.n)}</h3><p class="small" style="margin:2px 0 0">Selo dourado: ${P.passos.length} passos em três níveis</p></div></div><p>${esc(P.intro)}</p><button class="pri" style="width:100%" data-a="camini" data-id="${sid}">Começar a caminhada</button></div>`:`<div class="cam"><h3>Caminhada com ${esc(s.n)}</h3><p class="small">Três níveis para conhecer, conviver e aprofundar a amizade com ${ehEla(s)?'ela':'ele'}: nove passos, no seu ritmo.</p><button class="pri" style="width:100%" data-a="camini" data-id="${sid}">Começar a caminhada</button></div>`;
 const k=camState(sid),t=today();
 return `<div class="cam ${P?'gold':''}"><div class="row sp">${P?`<div class="camgh">${seloSvg(c.fim?'won':'')}<h3 style="margin:0">Caminhada com ${esc(s.n)}</h3></div>`:`<h3 style="margin:0">Caminhada com ${esc(s.n)}</h3>`}<span class="small">${k.feitos} de ${k.total}</span></div>${P?`<div class="bar"><i style="width:${Math.round(k.feitos/k.total*100)}%"></i></div>`:''}${c.fim?`<p class="ok camok">${P?'Selo dourado conquistado':'Caminhada completa'} em ${esc(fmtD(c.fim))}. ${esc(s.n)}, rogai por nós!</p>`:''}
 ${CAMN.map(([n,d],l)=>{const lock=l>0&&!k.lv[l-1];return `<div class="camlv ${lock?'lock':''} ${k.lv[l]?'done':''}"><div class="camh"><b>${['I','II','III'][l]}. ${n}</b><span class="small">${lock?'Complete o nível anterior':d}</span></div>
  ${lock?'':k.st.map((x,i)=>{if(x.lv!==l)return '';const ok=k.dn[i],v=(c.p||{})[x.id];let act='';
   if(x.tipo==='um')act=ok?'':`<button data-a="camstep" data-id="${sid}:${x.id}">${x.bt}</button>`;
   if(x.tipo==='txt')act=`<input data-i="camtxt" data-id="${sid}:${x.id}" value="${esc(v||'')}" placeholder="${esc(x.ph)}" aria-label="${esc(x.t)}">`;
   if(x.tipo==='dias'){const l2=v||[];act=`<div class="camd">${[...Array(x.n)].map((_,j)=>`<i class="${j<l2.length?'f':''}"></i>`).join('')}</div>${ok?'':l2.includes(t)?'<span class="small">Hoje já está marcado. Volte amanhã.</span>':`<button data-a="camday" data-id="${sid}:${x.id}">${x.bt}</button>`}`}
   if(x.tipo==='link')act=ok?`<a class="small" href="${esc(httpsOk(x.url)?x.url:'#')}" target="_blank" rel="noopener">Abrir de novo</a>`:`<a class="btn" href="${esc(httpsOk(x.url)?x.url:'#')}" target="_blank" rel="noopener" data-camlink="${sid}:${x.id}">${x.bt}</a>`;
   if(x.tipo==='novena'){const at=S.nov.list.find(n=>n.santo===sid&&!n.fim);act=ok?'':at?`<a class="btn" href="#novenas" data-a="closesheet">Novena em andamento: dia ${Object.keys(at.days).length} de 9</a>`:`<button data-a="novnew" data-id="${sid}">Começar a novena</button>`}
   if(x.tipo==='ora')act=`<div class="row"><button class="${ok?'':'pri'}" data-a="recsel" data-id="${sid}:${x.pr}:${x.id}">${ok?'Rezar de novo':'Rezar em recolhimento'}</button>${ok?'':`<button data-a="camstep" data-id="${sid}:${x.id}">${esc(x.bt||'Já rezei')}</button>`}</div>`;
   if(x.tipo==='leitor')act=`<button class="${ok?'':'pri'}" data-a="camler" data-id="${sid}:${x.id}">${ok?'Ler de novo':esc(x.bt)}</button>`;
   if(x.tipo==='timer')act=`<button class="${ok?'':'pri'}" data-a="camtimer" data-id="${sid}:${x.id}">${ok?'Repetir os '+x.min+' minutos':'Começar '+x.min+' minutos'}</button>`;
   if(x.tipo==='frases'){const n2=(v||[]).length;act=`<div class="camd">${[...Array(x.n)].map((_,j)=>`<i class="${j<n2?'f':''}"></i>`).join('')}</div><button data-a="camfr" data-id="${sid}:${x.id}">${ok?'Reler as frases':n2?'Continuar: '+n2+' de '+x.n:'Abrir as frases'}</button>`}
   if(x.tipo==='dias'&&x.dd&&P){const L=P.mais[x.dd],l2=v||[],j=Math.min(L.length-1,l2.includes(t)?l2.length-1:l2.length);if(!ok)act=`<p class="camdd"><b>${esc(L[j][0])}</b><br>${esc(L[j][1])}</p>`+act}
   if(x.go&&!ok)act+=x.go[0]==='#'?` <a class="btn" href="${x.go}" data-a="closesheet">${esc(x.gobt)}</a>`:x.go==='conf'?` <button data-a="confopen">${esc(x.gobt)}</button>`:` <button data-a="rectimer" data-id="${x.go.replace('timer','')}">${esc(x.gobt)}</button>`;
   const ms=x.mais&&P?(P.mais&&P.mais[x.mais])||P[x.mais]:null;
   return `<div class="camst ${ok?'ok':''}"><span class="cmk" aria-hidden="true">${ok?IC.check:''}</span><div style="flex:1"><b>${esc(x.t)}</b><p class="small">${esc(x.d)}</p>${ms?`<details class="cmais"><summary>Ler</summary>${ms.map(([a,b])=>`<p>${/^\d+$/.test(a)?esc(a)+'. '+esc(b):`<b>${esc(a)}</b><br>${esc(b)}`}</p>`).join('')}</details>`:''}${act}</div></div>`}).join('')}</div>`}).join('')}
 ${c.fim?'':`<button class="lnk" data-a="camstop" data-id="${sid}">Encerrar esta caminhada</button>`}</div>`}
function camCheck(sid){const k=camState(sid);if(!k||k.c.fim)return;if(k.feitos===k.total){k.c.fim=today();save('cam');setTimeout(async()=>{if(RMOT())celebrate(k.gold?'Selo dourado conquistado com '+k.s.n+'!':'Caminhada completa com '+k.s.n+'!');else await cenaSanto(k.s,{linha:k.gold?'Selo dourado: vocês chegaram ao fim da caminhada':'Vocês completaram a caminhada',ok:'Amém'})},300)}}
function camHoje(){const ids=Object.keys(S.cam||{}).filter(id=>!S.cam[id].fim&&saint(id));if(!ids.length)return '';
 return ids.slice(0,2).map(id=>{const k=camState(id);if(!k)return '';const nx=k.next;return `<div class="sec camhoje ${k.gold?'gold':''}"><div class="saintrow">${SP(k.s,'width:52px')}<div style="flex:1"><p class="small" style="margin:0">Caminhada com ${esc(k.s.n)}, nível ${['I','II','III'][Math.min(2,k.nivel)]}</p><h3 style="margin:2px 0">${esc(nx?nx.t:'Quase lá')}</h3><div class="bar"><i style="width:${Math.round(k.feitos/k.total*100)}%"></i></div></div></div><button style="margin-top:10px" data-a="saint" data-id="${id}">Continuar a caminhada</button></div>`}).join('')}
/* ----- selo dourado ----- */
const pack=id=>(D.selo||{})[id]||null;
const SELOP=(()=>{let p='';for(let i=0;i<32;i++){const r=i%2?9.7:11.5,a=Math.PI*i/16-Math.PI/2;p+=(i?'L':'M')+(12+r*Math.cos(a)).toFixed(2)+' '+(12+r*Math.sin(a)).toFixed(2)}return p+'Z'})();
const seloSvg=(cls)=>`<svg class="selo-svg ${cls||''}" viewBox="0 0 24 24" aria-hidden="true"><path d="${SELOP}" class="s1"/><circle cx="12" cy="12" r="7.3" class="s2"/><path d="M12 7.8v8.4M8.9 10.7h6.2" class="s3"/></svg>`;
const MOMT={manha:'Para esta manhã',tarde:'Para esta tarde',noite:'Para esta noite',estudo:'Para estudar',oracao:'Para rezar',dor:'Na dificuldade',missa:'Para a Missa',confissao:'Para o exame',leitura:'Para ler',trabalho:'Para o trabalho'};
const horaMom=()=>{const h=agora().getHours();return h>=5&&h<12?'manha':h>=12&&h<19?'tarde':'noite'};
const FROFF={};
function seloPick(ctx,pref){const all=Object.keys(D.selo||{}),mom=ctx||horaMom(),tem=(sid,i)=>pack(sid).frases[i][2].split(' ').includes(mom);
 const first=[pref,S.perfil.santo,...Object.keys(S.cam||{}).filter(id=>!S.cam[id].fim)].find(id=>id&&pack(id));
 const of=sid=>pack(sid).frases.map((f,i)=>[sid,i]).filter(([a,i])=>tem(a,i));
 let pool=first?of(first):[];if(pool.length<3)pool=pool.concat(all.filter(x=>x!==first).flatMap(of));
 if(!pool.length)pool=all.flatMap(sid=>pack(sid).frases.map((f,i)=>[sid,i]));if(!pool.length)return null;
 const k=(ctx||'h')+':'+(pref||''),seed=doy()*3+['manha','tarde','noite'].indexOf(horaMom())+(FROFF[k]||0);return pool[seed%pool.length]}
function seloFala(ctx,pref,cls){if(D.LANG==='es')return '';const r=seloPick(ctx,pref);if(!r)return '';const [sid,i]=r,s=saint(sid),f=pack(sid).frases[i],m=ctx||horaMom();
 return `<div class="sec selofala ${cls||''}"><div class="sfh"><span class="sfm">${seloSvg()}${esc(MOMT[m]||'')}</span><button class="lnk sfo" data-a="frout" data-id="${ctx||''}:${pref||''}" aria-label="Mostrar outra frase">Outra frase</button></div><div class="saintrow sfb" data-a="saint" data-id="${sid}" role="button" tabindex="0">${SP(s,'width:44px')}<blockquote class="fala" style="margin:0;flex:1"><p>${esc(f[0])}</p><cite>${esc(s.n)}, ${esc(f[1])}</cite></blockquote></div></div>`}
function seloSheetTop(s){const P=pack(s.id),c=(S.cam||{})[s.id];
 return `<blockquote class="fala"><p>${esc(P.lema[0])}</p><cite>${esc(P.lema[1])}</cite></blockquote>
 <div class="selobox"><div class="selohd">${seloSvg(c&&c.fim?'won':'')}<div style="text-align:left"><b>Selo dourado</b><p class="small" style="margin:0">${P.frases.length} frases com fonte, ${P.oracoes.length} ${P.oracoes.length>1?'orações':'oração'} e uma caminhada de ${P.passos.length} passos</p></div></div>
 <div class="selopr">${P.oracoes.map(o=>`<button data-a="recsel" data-id="${s.id}:${o.id}:">${esc(o.t)}</button>`).join('')}</div>
 <button class="lnk" data-a="frall" data-id="${s.id}">Ver todas as frases</button></div>`}
const frSheet=(sid,st)=>()=>{const P=pack(sid),s=saint(sid),c=(S.cam||{})[sid],x=st&&P.passos.find(y=>y.id===st),v=x&&c?(c.p[st]||[]):[];
 return `<button class="lnk" data-a="saint" data-id="${sid}">Voltar a ${esc(s.n)}</button><h2 style="margin-top:6px">Frases de ${esc(s.n)}</h2>
 <p class="small">${x?`${v.length} de ${x.n} meditadas. Leia devagar, guarde uma palavra e toque em “Meditei”.`:'Cada frase traz a obra de onde vem. As traduções livres estão indicadas.'}</p>
 ${P.frases.map((f,i)=>{const on=v.includes(i);return `<div class="frit ${on?'on':''}"><blockquote class="fala"><p>${esc(f[0])}</p><cite>${esc(f[1])}</cite></blockquote>${x?`<button class="${on?'':'pri'}" data-a="frmed" data-id="${sid}:${st}:${i}" aria-pressed="${on}">${on?'Meditada':'Meditei'}</button>`:''}</div>`}).join('')}`};
function seloMini(ctx){if(D.LANG==='es')return '';const r=seloPick(ctx);if(!r)return '';const [sid,i]=r,f=pack(sid).frases[i],s=saint(sid);return `<p class="smini">“${esc(f[0])}”<br><span class="small">${esc(s.n)}, ${esc(f[1])}</span></p>`}
/* ----- Confissões no leitor, a partir da caminhada ----- */
async function openConf(L,c){await loadPre();const p=(PRE||[]).find(x=>x.id==='confissoes');if(!p){toast('As Confissões não estão disponíveis agora.');return}if(preFora(p)){openSheet(foraSheet(p));return}
 let bk=S.liv.books.find(x=>x.pre==='confissoes');
 if(!bk){bk=S.liv.books.find(x=>!x.txt&&norm(x.tit)===norm(p.tit));if(!bk){bk={id:uidg(),tit:p.tit,aut:p.aut||'',tema:p.tema||'',st:'lendo',cit:[],add:today()};S.liv.books.unshift(bk)}Object.assign(bk,{pre:p.id,txt:{id:'pre:'+p.id,name:p.tit},capa:p.capa||null})}
 if(bk.st==='quero')bk.st='lendo';save('liv');openReader(bk.id,L?{L,c}:null)}
/* ----- modo recolhimento ----- */
let RC=null,WL=null;const RCP=Object.assign({fs:26,vela:true},lsGet('recol')||{});
const RMO=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
async function wake(on){try{if(on&&!WL&&'wakeLock' in navigator)WL=await navigator.wakeLock.request('screen');else if(!on&&WL){const w=WL;WL=null;await w.release()}}catch(e){WL=null}}
function prGet(id){if(String(id).startsWith('selo:')){const [,sid,pid]=id.split(':'),P=pack(sid),o=P&&P.oracoes.find(x=>x.id===pid);return o?{t:o.t,x:o.x,la:o.la,lal:o.lal||'Latim',fonte:o.fonte,sid}:null}
 const p=D.PR[id];return p?{t:p[0],x:p[1]}:null}
const RPRE=[['manha','Oração da manhã','Ofereça o dia',['sinal','manha','es','pai','ave','gloria','anjo']],['noite','Antes de dormir','Contrição e entrega',['sinal','contr','noite','anjo','salve']],['ess','Essenciais','Pai-Nosso, Ave-Maria, Glória e Credo',['sinal','pai','ave','gloria','credo']],['maria','Com Maria','As orações marianas',null],['atos','Fé, esperança e caridade','Os três atos',['fe','esperanca','caridade']]];
const rpreIds=k=>k==='maria'?['salve',pascal(agora())?'regina':'angelus','lembrai','subtuum']:(RPRE.find(x=>x[0]===k)||[])[3]||[];
function openRecol(ids,opt){const list=ids.map(prGet).filter(Boolean);if(!list.length)return;RC=Object.assign({list,ids,i:0,lat:false},opt||{});{const k=rcArteKey();if(k)ARTL={k,rv:.3}}closeSheet();rcMount();rcDraw(0)}
function openTimer(min,opt){RC=Object.assign({timer:true,min,left:min*60,run:false,end:0,iv:null},opt||{});closeSheet();rcMount();rcDraw(0)}
function rcMount(){let el=$('#recol');if(!el){el=document.createElement('div');el.id='recol';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Modo recolhimento');document.body.appendChild(el);
  let x0=null,y0=0;el.addEventListener('touchstart',e=>{const t=e.touches[0];x0=t.clientX;y0=t.clientY},{passive:true});
  el.addEventListener('touchend',e=>{if(x0===null||!RC||RC.timer)return;const t=e.changedTouches[0],dx=t.clientX-x0,dy=t.clientY-y0;x0=null;if(Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*1.5){dx<0?A.rcnext():A.rcprev()}},{passive:true})}
 el.className='on';document.body.classList.add('rcon');wake(true)}
const rcVerse=t=>{const l=t.split('\n').filter(x=>x.trim());return l.length>1&&l.reduce((a,x)=>a+x.length,0)/l.length<52};
const rcStz=(t)=>(/\n\s*\n/.test(t)||rcVerse(t)?t.split(/\n\s*\n/):t.split('\n')).map(p=>`<p>${esc(p.trim()).replace(/\n/g,'<br>')}</p>`).join('');
function rcDraw(dir){const el=$('#recol');if(!el||!RC)return;el.style.setProperty('--rfs',RCP.fs+'px');
 const vela=RCP.vela?`<div class="vela" aria-hidden="true"><i class="halo"></i><i class="chama"></i><i class="pavio"></i><i class="cera"></i></div>`:'';
 const tools=`<div class="rc-tools"><button data-a="rcfs" data-id="-2" aria-label="Diminuir a letra">A−</button><button data-a="rcfs" data-id="2" aria-label="Aumentar a letra">A+</button><button data-a="rcvela" aria-pressed="${RCP.vela}" aria-label="Vela">${RCP.vela?'Vela acesa':'Vela'}</button></div>`;
 let top,body,nav;
 if(RC.timer){const m=Math.floor(RC.left/60),s=RC.left%60,fim=RC.left<=0;
  top=`<div class="rc-top"><button class="rc-x" data-a="rcx" aria-label="Sair do recolhimento">✕</button><span class="rc-n">${RC.min} minutos</span>${tools}</div>`;
  body=`<div class="rc-body rc-tm">${vela}${rcArte()}<h2 class="rc-t">${esc(RC.titulo||'Silêncio diante de Deus')}</h2><p class="rc-clock" aria-live="off">${pad(m)}:${pad(s)}</p><p class="rc-sub">${fim?'Tempo concluído. Termine com um Glória ao Pai.':RC.run?'Em silêncio, na presença de Deus.':esc(RC.sub||'Quando estiver pronto, comece. A tela fica acesa.')}</p></div>`;
  nav=`<div class="rc-nav">${fim?'<button class="pri" data-a="rcend">Amém</button>':`<button data-a="rcx">Sair</button><button class="pri" data-a="rcrun">${RC.run?'Pausar':RC.left<RC.min*60?'Continuar':'Começar'}</button>`}</div>`}
 else{const p=RC.list[RC.i],n=RC.list.length,last=RC.i===n-1,lat=RC.lat&&p.la;
  top=`<div class="rc-top"><button class="rc-x" data-a="rcx" aria-label="Sair do recolhimento">✕</button><span class="rc-n">${n>1?(RC.i+1)+' de '+n:''}</span>${tools}</div>`;
  body=`<div class="rc-body ${dir===1?'in-r':dir===-1?'in-l':dir===0?'in-0':''}">${vela}${rcArte()}<h2 class="rc-t">${esc(p.t)}</h2>${p.la?`<div class="seg rc-lat"><button data-a="rclat" data-id="0" class="${lat?'':'on'}" aria-pressed="${!lat}">Português</button><button data-a="rclat" data-id="1" class="${lat?'on':''}" aria-pressed="${!!lat}">${esc(p.lal)}</button></div>`:''}<div class="rc-txt ${rcVerse(lat?p.la.join('\n'):p.x)?'verse':''}" lang="${lat?(p.lal==='Latim'?'la':'es'):'pt'}">${lat?p.la.map(x=>rcStz(x)).join(''):rcStz(p.x)}</div>${p.fonte?`<p class="rc-fonte">${esc(p.fonte)}</p>`:''}</div>`;
  nav=`<div class="rc-nav"><button data-a="rcprev" ${RC.i?'':'disabled'}>Anterior</button><button class="pri" data-a="rcnext">${last?'Amém':'Próxima'}</button></div>`}
 el.innerHTML=top+body+nav;const sc=el.querySelector('.rc-body');if(sc)sc.scrollTop=0;
 if(dir===0)setTimeout(()=>{const x=el.querySelector('.rc-x');if(x)x.focus({preventScroll:true})},60)}
/* a pintura do recolhimento: a do conjunto (manhã, noite, essenciais, com Maria) ou a da primeira oração; no silêncio, a obra do dia.
   Clareia a cada oração rezada (e, no silêncio, conforme o tempo passa). */
function rcArteKey(){if(!RC)return null;let k=RC.timer?null:(RC.pre&&PREARTE[RC.pre])||(RC.ids&&PRARTE[RC.ids[0]]);if(!k||!ARTE()[k])k=obraDoDia();return k&&ARTE()[k]?k:null}
function rcRv(){if(!RC)return 1;if(RC.timer)return .3+.7*(1-RC.left/(RC.min*60));const n=RC.list.length;return n>1?.3+.7*(RC.i+1)/n:1}
function rcArte(){const k=rcArteKey();if(!k)return '';return arteHtml(k,rcRv(),'rcarte'+(!RC.timer&&RC.list.length===1?' lento':''))}
function rcClose(){if(RC&&RC.iv)clearInterval(RC.iv);RC=null;const el=$('#recol');if(el){el.className='off';setTimeout(()=>{if(!RC){el.innerHTML='';el.className=''}},340)}document.body.classList.remove('rcon');wake(false)}
function rcFinish(){const r=RC;rcClose();if(!r)return;
 if(r.step){const [sid,st]=r.step,c=S.cam[sid];if(c&&!c.p[st]){c.p[st]=today();save('cam');camCheck(sid);toast('Passo concluído. Amém.')}else toast('Amém.');if(r.back)setTimeout(()=>openSheet(saintSheet(sid)),200);render();return}
 if(r.pre==='manha')autoHabit(/manh[ãa]/i,'oração da manhã');
 if(r.list&&r.list.some(p=>/Angelus|Regina/.test(p.t)))autoHabit(/angelus|regina/i,'Angelus');
 toast('Amém. Deus te abençoe.');render()}
const recMenu=()=>`<h2>Modo recolhimento</h2><p class="small">Tela limpa, letra grande, uma oração por vez. Deslize ou use as setas para passar.</p>
 <div class="recm">${RPRE.map(([k,t,d])=>{const h=agora().getHours(),ag=(k==='manha'&&h>=5&&h<11)||(k==='noite'&&(h>=20||h<5))||(k==='maria'&&h>=11&&h<14);return `<button data-a="recpre" data-id="${k}" class="${ag?'agora':''}"><b>${esc(t)}</b><span>${ag?'Para agora':esc(d)}</span></button>`}).join('')}</div>
 <h3>Com os santos</h3><div class="recm">${Object.keys(D.selo||{}).flatMap(sid=>pack(sid).oracoes.map(o=>`<button data-a="recsel" data-id="${sid}:${o.id}:"><b>${esc(o.t)}</b><span>${esc(saint(sid).n)}</span></button>`)).join('')}</div>
 <h3>Silêncio com a vela</h3><div class="row">${[5,10,15,20].map(m=>`<button data-a="recpre" data-id="t${m}">${m} min</button>`).join('')}</div>`;
V.santos=()=>`<p class="small">${D.santos.length} santos. Toque para ver o santinho, vire-o para ler a ficha e comece uma caminhada com quem quiser. O seu santo aparece no topo do app.</p>${saintFilters()}<div class="sgrid" id="sg">${saintGrid(S.perfil.santo,'saint')}</div>`;
const saintSheet=id=>()=>{const s=saint(id),f=s.f?parseD(agora().getFullYear()+'-'+s.f):null;
 return `<div class="flipc" data-a="flip" role="button" tabindex="0" aria-label="Virar o santinho"><div class="fin"><div class="face fr"><div class="santinho big">${SP(s,'width:96px;margin:auto;animation:bob 1.6s steps(2) infinite')}</div></div>
 <div class="face bk"><div class="santinho big verso"><p class="ref" style="margin:0">Ficha</p><dl>${s.pat?`<dt>${padLbl(s)}</dt><dd>${esc(s.pat)}</dd>`:''}${s.vir?`<dt>Virtude</dt><dd>${esc(s.vir)}</dd>`:''}${s.ped?`<dt>Peça por</dt><dd>${esc(s.ped)}</dd>`:''}${f?`<dt>Festa</dt><dd>${esc(f.toLocaleDateString(D.LOC||'pt-BR',{day:'numeric',month:'long'}))}</dd>`:''}</dl></div></div></div></div>
 <p class="small" style="text-align:center;margin:6px 0 0">Toque no santinho para virar</p>
 <div style="text-align:center"><h2 style="margin-top:10px">${esc(s.n)}</h2><p class="ref">${esc(s.d)}</p><p>${esc(s.bio)}</p>
 ${pack(s.id)?seloSheetTop(s):s.fala?`<blockquote class="fala"><p>${esc(s.fala)}</p><cite>${esc(s.fonte)}</cite></blockquote>`:''}
 <p class="pr" style="font-size:19px"><i>${esc(s.n)}, rogai por nós.</i></p>
 ${S.perfil.santo===s.id?'<p class="small">Este é o seu santo de devoção.</p>':`<button class="pri" style="width:100%" data-a="pick" data-id="${s.id}">Escolher como meu santo</button>`}<button style="width:100%;margin-top:8px" data-a="novnew" data-id="${s.id}">Começar uma novena</button></div>${camHtml(s.id)}`};
/* ----- terço e misericórdia ----- */
let T=lsGet('terco-run')||{};if(T.d!==today()){let pz=T.pausa&&T.pausa.d>=daysAgo(2)?T.pausa:null;if(!pz&&T.started&&!T.pick&&T.step>0&&T.d>=daysAgo(2)&&(T.kind==='ros'||T.kind==='full'))pz={kind:T.kind,set:T.set||D.diaMist[parseD(T.d).getDay()],step:T.step,d:T.d};T={step:0,set:null,kind:T.kind||'ros',d:today(),pick:true,pausa:pz||undefined}}
const FULL=['Gozosos','Luminosos','Dolorosos','Gloriosos'];
const PLANO=[['Gozosos','Manhã','7h–10h',[5,11]],['Luminosos','Meio-dia','12h–14h',[11,15]],['Dolorosos','Tarde','15h–18h',[15,19]],['Gloriosos','Noite','20h–23h',[19,29]]];
const JOSEM=['Pai amado','Pai na ternura','Pai na obediência e no acolhimento','Pai com coragem criativa e trabalhador','Pai na sombra'];
const terSet=()=>T.set||D.diaMist[agora().getDay()];
const hhmm=()=>{const d=agora();return pad(d.getHours())+':'+pad(d.getMinutes())};
function terSteps(){
 if(T.kind==='mis'){const s=[{t:'Início',p:['sinal','pai','ave','credo'],b:'cross'}];
  for(let d=0;d<5;d++){s.push({t:(d+1)+'ª dezena',p:['eterno'],b:'L'+(d*11),dz:d});for(let i=1;i<=10;i++)s.push({t:'Conta '+i+' de 10',p:['paixao'],b:'L'+(d*11+i),dz:d})}
  s.push({t:'Encerramento',sub:'Reze três vezes',p:['deussanto','confio'],b:'medal'});return s}
 if(T.kind==='jose'){const s=[{t:'Sinal da cruz',p:['sinal'],b:'cross'}];
  JOSEM.forEach((m,d)=>{s.push({t:'Conta grande',jm:d,p:['jose1'],b:'L'+(d*11)});for(let i=1;i<=10;i++)s.push({t:'Conta '+i+' de 10',jm:d,p:['jose2'],b:'L'+(d*11+i)});s.push({t:'Glória e oração ao Patriarca',jm:d,p:['gloria','josep'],b:'L'+(d*11+10)})});
  s.push({t:'Oração final',p:['josesalve'],b:'medal'});return s}
 const sets=T.kind==='full'?FULL:[terSet()],s=[{t:'Sinal da cruz e Credo',p:['sinal','credo'],b:'cross',si:0},{t:'Pai-Nosso',p:['pai'],b:'t0',si:0}];
 for(let i=1;i<=3;i++)s.push({t:'Ave-Maria '+i+' de 3',sub:'Pela fé, pela esperança e pela caridade',p:['ave'],b:'t'+i,si:0});
 s.push({t:'Glória',p:['gloria'],b:'medal',si:0});
 sets.forEach((set,si)=>D.mist[set].forEach((x,d)=>{s.push({t:'Pai-Nosso',set,mi:d,si,p:['pai'],b:'L'+(d*11)});for(let i=1;i<=10;i++)s.push({t:'Ave-Maria '+i+' de 10',set,mi:d,si,p:['ave'],b:'L'+(d*11+i)});s.push({t:'Glória e Ó meu Jesus',set,mi:d,si,p:['gloria','omj'],b:'L'+(d*11+10)})}));
 s.push({t:'Salve-Rainha',p:['salve'],b:'medal',si:sets.length-1});return s;
}
function rosarySvg(st,i,arte){
 const c0=i<st.length?st[i]:st[st.length-1],csi=c0.si,curB=i<st.length?st[i].b:null,fin=i>=st.length;
 const done=new Set(st.slice(0,i).filter(x=>csi==null||x.si===csi).map(x=>x.b));if(csi>0)['cross','t0','t1','t2','t3'].forEach(k=>done.add(k));
 const col=k=>fin||done.has(k)?'var(--red)':'var(--card)';
 const cx=150,cy=128,R=108;let h=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="var(--line)" stroke-width="1.5"/><path d="M150 236V330" stroke="var(--line)" stroke-width="1.5"/>`;
 for(let k=0;k<55;k++){const a=(90+14+k*(332/54))*Math.PI/180,x=cx+R*Math.cos(a),y=cy+R*Math.sin(a),big=k%11===0,id='L'+k;
  h+=`<circle class="b ${id===curB?'cur':''}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${big?7.5:5}" fill="${id===curB?'var(--leaf)':col(id)}" stroke="${big?'var(--gold)':'var(--red)'}" stroke-width="2"/>`}
 h+=`<path class="${curB==='medal'?'cur':''}" d="M150 228l10 10-10 10-10-10z" fill="${curB==='medal'||done.has('medal')||fin?'var(--leaf)':'var(--card)'}" stroke="var(--gold)" stroke-width="2"/>`;
 if(T.kind!=='jose')[['t3',266,5],['t2',281,5],['t1',296,5],['t0',314,7.5]].forEach(([k,y,r])=>h+=`<circle class="b ${k===curB?'cur':''}" cx="150" cy="${y}" r="${r}" fill="${k===curB?'var(--leaf)':col(k)}" stroke="${r>6?'var(--gold)':'var(--red)'}" stroke-width="2"/>`);
 h+=`<path class="${curB==='cross'?'cur':''}" d="M146 326h8v12h10v8h-10v20h-8v-20h-10v-8h10z" fill="${curB==='cross'?'var(--leaf)':done.has('cross')||fin?'var(--red)':'var(--card)'}" stroke="var(--red)" stroke-width="2"/>`;
 const c=i<st.length?st[i]:null,dz=c?(c.mi!=null?c.mi:c.jm!=null?c.jm:c.dz):null;
 if(!arte)h+=`<text x="150" y="${cy-4}" text-anchor="middle" font-family="EB Garamond,serif" font-size="34" fill="var(--ink)">${fin?'Amém':dz!=null?ROMAN[dz+1]:'✠'}</text><text x="150" y="${cy+20}" text-anchor="middle" font-size="12.5" fill="var(--mute)">${fin?'concluído':dz!=null?(T.kind==='mis'?'dezena':'mistério'):'início'}</text>`;
 return `<svg class="ros" viewBox="0 0 300 372" data-a="ternext" role="button" aria-label="Avançar uma conta">${h}</svg>`;
}
const terHoje=()=>S.ter.log.filter(x=>x.d===today());
const planoFeito=k=>terHoje().some(x=>x.m===k);
function planoHtml(compact){const h=agora().getHours(),feitos=PLANO.filter(p=>planoFeito(p[0])).length,prox=PLANO.find(p=>!planoFeito(p[0])&&h<p[3][1])||PLANO.find(p=>!planoFeito(p[0]));
 return `<div class="plano ${compact?'cp':''}"><div class="row sp"><b>Rosário ao longo do dia</b><span class="small">${feitos} de 4</span></div>
 <div class="plg">${PLANO.map(p=>{const ok=planoFeito(p[0]),agora=!ok&&p===prox&&h>=p[3][0]-1;return `<button class="plp ${ok?'ok':''} ${agora?'agora':''}" data-a="terplan" data-id="${p[0]}" ${ok?'aria-pressed="true"':''}><span class="plh">${esc(p[1])}</span><b>${esc(p[0])}</b><span class="small">${ok?'Rezado':esc(p[2])}</span></button>`}).join('')}</div>
 ${feitos===4?'<p class="ok" style="margin:10px 0 0">Rosário completo hoje. Ave Maria!</p>':''}</div>`}
function terPick(){const hj=D.diaMist[agora().getDay()],h=agora().getHours(),pz=T.pausa;
 return `<div class="tpk">${pz?`<div class="tpc tcont"><div class="tph"><b>Continuar de onde parou</b><span class="small">${pz.kind==='full'?'Rosário completo':'Mistérios '+esc(String(pz.set).toLowerCase())}${pz.pc?', '+pz.pc+'% rezado':''}${pz.d!==today()?', '+(pz.d===daysAgo(1)?'ontem':'anteontem'):''}</span></div><button class="pri" data-a="tercont">Continuar</button></div>`:''}<h2 class="tpt">O que vai rezar?</h2>
 <div class="tpc">${natalOn()&&hj!=='Gozosos'?'<p class="small natter">✦ No Natal, os Mistérios Gozosos rezam o nascimento de Jesus. <button class="lnk" data-a="terstart" data-id="ros:Gozosos">Rezar os Gozosos</button></p>':''}
  <div class="agp">${atImg(MARTE[hj],1)}<div class="agx"><p>O terço de hoje</p><h2>Mistérios ${hj.toLowerCase()}</h2><div class="row"><button class="pri" data-a="terstart" data-id="ros:${hj}">Rezar agora</button></div></div></div>
  <div class="atls tres">${['Gozosos','Luminosos','Dolorosos','Gloriosos'].filter(k=>k!==hj).map(k=>atl(MARTE[k],k,D.mist[k][0][0],{a:'terstart',id:'ros:'+k})).join('')}</div></div>
 <div class="tpc"><div class="tph"><b>Rosário completo</b><span class="small">Os 20 mistérios, guiado do começo ao fim.</span></div>
  <div class="row"><button data-a="terstart" data-id="full">Rezar de uma vez</button><button data-a="terplano">Ao longo do dia</button></div></div>
 ${(T.plano===today()||terHoje().some(x=>x.k==='plano'))?planoHtml():''}
 <div class="atls">${atl('cruz','Terço da Misericórdia',h>=14&&h<16?'Agora é a hora':'Às 15h, ou quando quiser',{a:'terstart',id:'mis'})}${atl('jose','Terço de São José','Com os mistérios da Patris corde',{a:'terstart',id:'jose'})}${atl('via','Via-Sacra','As 14 estações da cruz',{h:'#via'})}${atl('angelus','Orações','As que a Igreja reza sempre',{h:'#oracoes'})}</div></div>`}
function terRegistro(){const dias=[...Array(28)].map((_,i)=>daysAgo(27-i)),set=new Set(S.ter.log.map(x=>x.d)),hj=terHoje(),mes=today().slice(0,7),nm=S.ter.log.filter(x=>x.d.startsWith(mes)).length,sk=terStreak();
 const nome=x=>x.m==='Misericórdia'?'Terço da Misericórdia':x.m==='São José'?'Terço de São José':'Mistérios '+String(x.m).toLowerCase();
 return `<div class="sec treg"><div class="row sp"><h3 style="margin:0">Sua constância</h3><button class="lnk" data-a="terquick">Já rezei: só registrar</button></div>
 <div class="tst"><div><b>${sk}</b><span>${sk===1?'dia seguido':'dias seguidos'}</span></div><div><b>${nm}</b><span>neste mês</span></div><div><b>${S.ter.log.length}</b><span>no total</span></div></div>
 <div class="tcal" aria-label="Últimas quatro semanas">${dias.map(d=>`<i class="${set.has(d)?'f':''} ${d===today()?'t':''}" title="${esc(fmtD(d))}"></i>`).join('')}</div>
 ${hj.length?`<div class="thj"><span class="small">Hoje</span>${hj.map(x=>`<p><span>${esc(nome(x))}</span><span class="small">${esc(x.h||'')}</span></p>`).join('')}</div>`:''}</div>`}

/* ----- arte sacra (terço e via-sacra): obras em domínio público, guardadas no próprio app ----- */
const ARTE=()=>D.arte||{};
const ARTOK=new Set();let ARTL={k:'',rv:1};
function arteHtml(k,rv,cls,semCap){const a=ARTE()[k];if(!a)return '';const [autor,obra,data,local,w,h,foco]=a,to=rv==null?1:rv,de=ARTL.k===k?ARTL.rv:to,ok=ARTOK.has(k);ARTL={k,rv:to};
 if(de!==to)setTimeout(()=>document.querySelectorAll('.arte[data-to]').forEach(f=>f.style.setProperty('--rv',f.dataset.to)),40);
 return `<figure class="arte ${cls||''}" style="--rv:${de};--ar:${(w/h).toFixed(4)}" data-to="${to}"${cls==='medal'?' data-a="ternext" aria-hidden="true"':''}><div class="arteimg"><img src="arte/${k}.webp" alt="${esc(obra)}, de ${esc(autor)}" width="${w}" height="${h}" decoding="async" class="${ok?'ok':''}"${foco&&cls==='medal'?` style="object-position:${foco}"`:''} onload="this.classList.add('ok');window.LUMEN_ARTOK&&window.LUMEN_ARTOK('${k}')"></div>
 ${semCap?'':arteCap(k)}</figure>`}
function arteCap(k){const a=ARTE()[k];if(!a)return '';const [autor,obra,data,local]=a;return `<figcaption class="artecap"><b>${esc(obra)}</b> · ${esc(autor)}, ${esc(data)} · ${esc(local)}</figcaption>`}
window.LUMEN_ARTOK=k=>ARTOK.add(k);
function artePre(k){if(ARTE()[k]){const i=new Image();i.src='arte/'+k+'.webp'}}
const MKEY={Gozosos:'g',Luminosos:'l',Dolorosos:'d',Gloriosos:'r'};
V.terco=()=>{
 if(T.pick||T.step===0&&!T.started)return terPick()+terRegistro();
 const st=terSteps(),i=Math.min(T.step,st.length),fin=i>=st.length,c=fin?null:st[i],k=T.kind,set=c&&c.set||terSet();
 const mi=c&&c.mi!=null?D.mist[c.set||set][c.mi]:null,jm=c&&c.jm!=null?JOSEM[c.jm]:null;
 const ak=mi&&MKEY[c.set||set]?MKEY[c.set||set]+(c.mi+1):null,am=c&&/Ave-Maria (\d+)/.exec(c.t),arv=!ak?1:c.t==='Pai-Nosso'?.0:am?(+am[1])/10:1;
 if(ak){const nx=MKEY[c.set||set]+(c.mi+2);setTimeout(()=>artePre(nx),1500)}
 const tit=k==='mis'?'Terço da Misericórdia':k==='jose'?'Terço de São José':k==='full'?'Rosário completo · '+((c?c.si:3)+1)+' de 4':'Mistérios '+set.toLowerCase();
 const sub=k==='full'&&c&&c.set?'Mistérios '+c.set.toLowerCase():k==='mis'?'Às 15h, a hora da misericórdia, ou quando quiser':k==='jose'?'Roteiro da Diocese de Limeira para o Ano de São José':'';
 const fimT=k==='mis'?['Jesus, eu confio em vós.','Que a misericórdia de Deus envolva você e o mundo inteiro.']:k==='jose'?['São José, rogai por nós.','Que São José guarde você e a sua família.']:k==='full'?['Rosário completo','Que a Virgem Maria interceda por você.']:['Terço concluído','Que a Virgem Maria interceda por você.'];
 return `<div class="trun"><div class="row sp trh"><button class="lnk" data-a="terback">Escolher outro</button><span class="small">${i<st.length?Math.round(i/st.length*100)+'%':''}</span></div>
 <div style="text-align:center"><h3 class="ttl">${esc(tit)}</h3>${sub?`<p class="small" style="margin:0">${esc(sub)}</p>`:''}
 ${ak?`<div class="roswrap">${rosarySvg(st,i,true)}${arteHtml(ak,arv,'medal',true)}</div>${arteCap(ak)}`:rosarySvg(st,i)}
 ${fin?`<h2>${esc(fimT[0])}</h2><p>${esc(fimT[1])}</p><button class="pri tap" data-a="terreg">Registrar</button>`:
 `${mi?`<p class="ref" style="margin:4px 0 0">${esc(mi[0])}</p><p class="small" style="margin:0 0 8px">${esc(mi[1])}. Fruto: ${esc(mi[2])}</p>`:''}${jm?`<p class="ref" style="margin:4px 0 8px">${ROMAN[c.jm+1]}. ${esc(jm)}</p>`:''}<h3>${esc(c.t)}</h3>${c.sub?`<p class="small">${esc(c.sub)}</p>`:''}<div style="text-align:left">${c.p.map(x=>`<p class="prayer">${esc(D.PR[x][1])}</p>`).join('')}</div>
 <button class="pri tap terprox" data-a="ternext">${i===st.length-1?'Concluir':'Próxima conta'}</button>`}
 <div class="row" style="justify-content:center;margin-top:10px"><button data-a="terprev">Voltar uma conta</button><button data-a="terreset">Recomeçar</button></div></div></div>
 ${k==='ros'&&(T.plano===today())?planoHtml(true):''}${terRegistro()}`;
};

/* ----- via-sacra ----- */
let VS=lsGet('via-run')||0;
V.via=()=>{const n=D.via.length;
 if(VS>=n+1)return `<div style="text-align:center;padding:20px 0"><div class="roman">✠</div><h2>Via-Sacra concluída</h2><p>Pela vossa santa cruz remistes o mundo.</p><button class="pri tap" data-a="viareg">Registrar</button><button style="margin-top:10px" data-a="viago" data-id="0">Recomeçar</button></div>`;
 if(VS===0)return `<div class="sec"><h2>Caminho da cruz</h2><p>Acompanhe Jesus em 14 estações, do pretório ao sepulcro. Em cada uma: a aclamação, uma breve meditação, um Pai-Nosso, uma Ave-Maria e um Glória.</p><p class="small">Tradicional nas sextas-feiras e na Quaresma. ${(S.ter.via||[]).length?'Você já rezou '+(S.ter.via||[]).length+(S.ter.via.length===1?' vez.':' vezes.'):''}</p><button class="pri tap" data-a="viago" data-id="1">Começar</button></div>`;
 const [t,m]=D.via[VS-1];if(VS<n)setTimeout(()=>artePre('v'+(VS+1)),1200);
 return `<div class="bar" aria-label="Estação ${VS} de ${n}"><i style="width:${VS/n*100}%"></i></div>${arteHtml('v'+VS,1,'viaarte')}<div style="text-align:center;margin:14px 0 6px"><div class="roman">${ROMAN[VS]}</div><p class="small" style="margin:0">Estação ${VS} de ${n}</p><h2 style="margin-top:6px">${esc(t)}</h2></div>
 <p class="pr">${esc(D.PR.adoramos[1])}</p><p class="pr" style="font-style:italic">${esc(m)}</p><p class="small">Reze um Pai-Nosso, uma Ave-Maria e um Glória.</p>
 <button class="pri tap" data-a="viago" data-id="${VS+1}">${VS===n?'Concluir':'Próxima estação'}</button><div class="row" style="justify-content:center;margin-top:10px"><button data-a="viago" data-id="${VS-1}">Voltar</button></div>`};

/* ----- novenas ----- */
V.novenas=()=>{const at=S.nov.list.filter(n=>!n.fim),fe=S.nov.list.filter(n=>n.fim);
 return `<div class="sec"><p>Nove dias seguidos de oração por uma intenção, pedindo a intercessão de um santo. Cada dia: sinal da cruz, sua intenção, Pai-Nosso, Ave-Maria e Glória.</p><button class="pri" data-a="novnew">Começar uma novena</button></div>
 ${at.map(n=>{const s=saint(n.santo),c=Object.keys(n.days).length,miss=n.last&&n.last<daysAgo(1)&&!n.days[today()];return `<div class="sec"><div class="saintrow">${s?SP(s,'width:56px'):''}<div style="flex:1"><h3 style="margin:0">${esc(s?s.n:'Novena')}</h3><p class="small" style="margin:2px 0">${esc(n.int)}</p></div></div>
 <div class="nov9">${[...Array(9)].map((_,i)=>`<i class="${i<c?'f':''}"></i>`).join('')}</div><p class="small">${n.days[today()]?c+' de 9 dias rezados':'Próximo: dia '+(c+1)+' de 9'}${miss?'. Você pulou um dia; pode continuar de onde parou.':''}</p>
 <div class="row">${n.days[today()]?'<span class="small">Dia de hoje rezado.</span>':`<button class="pri" data-a="novday" data-id="${esc(n.id)}">Rezar o dia ${c+1}</button>`}<button data-a="novdel" data-id="${esc(n.id)}">Encerrar</button></div></div>`}).join('')}
 ${fe.length?`<div class="sec"><h3>Novenas concluídas</h3>${fe.slice(-10).reverse().map(n=>`<p>${esc((saint(n.santo)||{}).n||'')}<br><span class="small">${esc(n.int)}, concluída em ${esc(fmtD(n.fim))}</span></p>`).join('')}</div>`:''}`};
let NOVSEL=null;
const novNewSheet=()=>`<h2>Nova novena</h2><label class="small" for="nvs">Santo de intercessão</label><select id="nvs">${D.santos.map(s=>`<option value="${s.id}" ${s.id===(NOVSEL||S.perfil.santo)?'selected':''}>${esc(s.n)}</option>`).join('')}</select>
 <label class="small" for="nvi" style="display:block;margin-top:12px">Sua intenção</label><input id="nvi" placeholder="Ex.: pela saúde da minha mãe" maxlength="140"><button class="pri" style="width:100%;margin-top:14px" data-a="novstart">Começar hoje</button>`;
/* novena: a pintura do santo (ou da devoção) começa apagada e clareia um pouco a cada dia; no 9º dia, acesa */
function novArteKey(s){if(!s)return 'x_angelus';const t=s.tags||[];return s.g==='m'?'r5':s.id==='jose'?'g3':t.includes('a')?'g1':t.includes('ap')?'r3':t.includes('d')?'x_jeronimo':t.includes('mt')?'d5':'x_angelus'}
function novArte(n,c){const k=novArteKey(saint(n.santo));if(!ARTE()[k])return '';ARTL={k,rv:.25+.75*(c-1)/9};return arteHtml(k,.25+.75*c/9,'sheetarte')+`<p class="small novluz">${c<9?`A luz cresce a cada dia da novena. Hoje: dia ${c} de 9.`:'Último dia: a luz se acende inteira.'}</p>`}
const novDaySheet=id=>()=>{const n=S.nov.list.find(x=>x.id===id);if(!n)return '';const s=saint(n.santo),c=Object.keys(n.days).length+1;
 return `${novArte(n,c)}<h2>Novena a ${esc(s.n)}</h2><p class="ref">Dia ${c} de 9</p><p class="pr">${esc(D.PR.sinal[1])}</p><p class="pr">${esc(s.n)}, intercedei por mim junto de Deus por esta intenção: ${esc(n.int)}.</p>${['pai','ave','gloria'].map(k=>`<p class="pr">${esc(D.PR[k][1])}</p>`).join('')}<p class="pr"><i>${esc(s.n)}, rogai por nós.</i></p><button class="pri tap" data-a="novdone" data-id="${esc(n.id)}">Concluir o dia ${c}</button>`};

/* ----- orações, intenções, diário ----- */
let OQ='';
V.oracoes=()=>`<div class="recolhero"><div class="rh-v" aria-hidden="true"><i class="chama"></i><i class="cera"></i></div><div style="flex:1"><h3 style="margin:0">Modo recolhimento</h3><p class="small" style="margin:2px 0 0">Tela limpa, letra grande, uma oração por vez.</p></div><button class="pri" data-a="recolmenu">Começar</button></div>
 ${seloFala('oracao','','mini')}<input class="search" type="search" placeholder="Buscar oração" value="${esc(OQ)}" data-i="oq" aria-label="Buscar oração"><div id="orl">${oraList()}</div>`;
function oraCats(){const sl=Object.keys(D.selo||{}).flatMap(sid=>pack(sid).oracoes.map(o=>['selo:'+sid+':'+o.id,o.t+', '+saint(sid).n,o.x]));return D.oracoes.concat(sl.length?[['Com os santos',sl]]:[])}
function oraList(){const q=norm(OQ.trim());return oraCats().map(([cat,l],ci)=>{const f=l.map((x,i)=>[x,i]).filter(([[,t,x]])=>!q||norm(t+' '+x).includes(q));return f.length?`<div class="sec"><div class="row sp orh"><h3 style="margin:0">${esc(cat)}</h3><button class="lnk" data-a="recol" data-id="${ci}:0">Rezar em recolhimento</button></div>${f.map(([[,t,x],i])=>`<details ${q?'open':''}><summary>${esc(t)}</summary><p class="pr">${esc(x)}</p><button class="lnk orx" data-a="recol" data-id="${ci}:${i}">Rezar esta em recolhimento</button></details>`).join('')}</div>`:''}).join('')||'<p class="empty">Nenhuma oração com esse termo.</p>'}
let oraTab='int';
V.intencoes=()=>{const pend=S.ora.int.filter(x=>!x.ok),gr=S.ora.int.filter(x=>x.ok),list=oraTab==='int'?pend:gr;
 return `<p>Guarde por quem e pelo que você reza, e registre as graças alcançadas.</p>${seloFala('dor','','mini')}<div class="seg"><button data-a="oratab" data-id="int" class="${oraTab==='int'?'on':''}">Pedindo (${pend.length})</button><button data-a="oratab" data-id="gr" class="${oraTab==='gr'?'on':''}">Graças alcançadas (${gr.length})</button></div>
 ${oraTab==='int'&&intSug().length?`<div class="intsug"><span class="small">Sugestões para você</span>${intSug().map(k=>`<button class="chip" data-a="intsug" data-id="${k}">+ ${esc(INT_TXT[k])}</button>`).join('')}</div>`:''}${oraTab==='int'?`<div class="row" style="margin-bottom:10px"><input id="ni" style="flex:1 1 220px;width:auto" placeholder="Por quem ou pelo que você reza?" aria-label="Nova intenção"><button class="pri" data-a="intadd">Adicionar</button></div>`:''}
 ${list.map(x=>`<div class="row" style="padding:10px 0;border-bottom:1px solid var(--line)"><span style="flex:1 1 180px">${esc(x.t)}<br><span class="small">${oraTab==='int'?'desde '+esc(fmtD(x.d)):'alcançada em '+esc(fmtD(x.ok))}</span></span>${oraTab==='int'?`<button data-a="intok" data-id="${esc(x.id)}">Graça alcançada</button>`:''}<button data-a="intdel" data-id="${esc(x.id)}">Apagar</button></div>`).join('')||`<p class="empty">${oraTab==='int'?'Escreva a primeira intenção acima.':'Quando marcar uma graça alcançada, ela aparece aqui.'}</p>`}`};
V.diario=()=>`<div class="sec"><textarea id="nd" placeholder="O que você disse a Deus hoje? O que sentiu que Ele disse?" aria-label="Escrever no diário"></textarea><div class="row" style="margin-top:10px"><button class="pri" data-a="diaadd">Guardar no diário</button></div></div>
 ${S.dia.list.slice(0,40).map(x=>`<div class="sec"><span class="ref">${esc(fmtD(x.d))}</span><p style="white-space:pre-wrap">${esc(x.t)}</p><button data-a="diadel" data-id="${esc(x.id)}">Apagar</button></div>`).join('')}`;

/* ----- meditação ----- */
const M={total:600,left:600,run:false,iv:null,end:0};let actx=null;const BR={on:false,t:null,phase:0};
/* Parte 5 · Meditação nova: o tema de cada dia da semana (tradição: domingo a Ressurreição, sexta a Paixão, sábado Nossa Senhora…),
   uma pintura do tema que clareia junto com o cronômetro e orações curtas para rezar respirando. As frases são da Escritura ou da tradição, com a referência. */
const MEDT=[{d:'Domingo',t:'A Ressurreição',arte:['r1','x_emaus'],r:'meusenhor',dica:'Domingo é o dia da Ressurreição: agradeça pela vida nova.'},
 {d:'Segunda-feira',t:'O Espírito Santo',arte:['r3','l1'],r:'vinde',dica:'Peça ao Espírito Santo luz para a semana que começa.'},
 {d:'Terça-feira',t:'Os santos anjos',arte:['g1'],r:'anjos',dica:'Os anjos louvam a Deus e nos guardam: peça a proteção do seu.'},
 {d:'Quarta-feira',t:'São José',arte:['g3','g4'],r:'jmj',dica:'São José trabalhou em silêncio: ofereça a Deus o seu trabalho de hoje.'},
 {d:'Quinta-feira',t:'A Eucaristia',arte:['l5','x_emaus'],r:'digno',dica:'Quinta é o dia da Eucaristia: deseje receber Jesus.'},
 {d:'Sexta-feira',t:'A Paixão do Senhor',arte:['d1','d2','d3','d4','d5'],r:'jesus',dica:'Sexta é o dia da Paixão: fique um pouco com Jesus na cruz.'},
 {d:'Sábado',t:'Nossa Senhora',arte:['r5','r4','g2'],r:'ave',dica:'Sábado é de Nossa Senhora: guarde as coisas no coração, como ela.'}];
const RESP={jesus:['Oração de Jesus','Senhor Jesus Cristo, Filho de Deus,','tende piedade de mim, pecador.','tradição dos Padres do deserto; cf. Lc 18,13'],
 meusenhor:['Meu Senhor e meu Deus','Meu Senhor','e meu Deus!','Jo 20,28'],
 vinde:['Vinde, Espírito Santo','Vinde, Espírito Santo,','enchei os corações dos vossos fiéis.','oração tradicional'],
 anjos:['Bendizei o Senhor','Bendizei o Senhor,','todos os seus anjos.','Sl 103(102),20'],
 jmj:['Jesus, Maria e José','Jesus, Maria e José,','eu vos dou o coração e a alma minha.','jaculatória tradicional'],
 digno:['Senhor, eu não sou digno','Senhor, eu não sou digno,','mas dizei uma palavra e serei salvo.','da Missa; cf. Mt 8,8'],
 ave:['Ave, Maria','Ave, Maria, cheia de graça,','o Senhor é convosco.','Lc 1,28'],
 confio:['Jesus, eu confio em vós','Jesus,','eu confio em vós.','Santa Faustina, Diário'],
 fala:['Fala, Senhor','Fala, Senhor,','que o teu servo escuta.','1Sm 3,9'],
 pastor:['O Senhor é o meu pastor','O Senhor é o meu pastor,','nada me falta.','Sl 23(22),1'],
 alivio:['Vinde a mim','Vinde a mim,','e eu vos aliviarei.','Mt 11,28']};
let RESPSEL=null;
const medTema=()=>MEDT[agora().getDay()];
function medArteKey(){const t=medTema(),l=t.arte.filter(k=>ARTE()[k]);return l.length?l[Math.floor(doy()/7)%l.length]:null}
function respLista(){const t=medTema(),ef=rgEfs('meditacao:'),pv=[];if(ef.includes('consolo'))pv.push('pastor','alivio');if(ef.includes('familia'))pv.push('jmj');
 return [...new Set([t.r,...pv,'jesus','confio','fala'])].filter(k=>RESP[k])}
const respAt=()=>{const k=RESPSEL&&RESP[RESPSEL]?RESPSEL:medTema().r;return RESP[k]?k:'jesus'};
const medRv=()=>M.done?1:.3+.7*(1-M.left/M.total);
V.meditacao=()=>{const [ref,txt]=verseFor(0),min=last7(S.med.log).reduce((a,x)=>a+x.min,0),p=1-M.left/M.total,tm=medTema(),ak=medArteKey(),rk=respAt(),R0=RESP[rk];
 return `<div class="sec medtema"><p class="small">Meditação de ${esc(tm.d.toLowerCase())}</p><h2>${esc(tm.t)}</h2>${ak?arteHtml(ak,medRv(),'sheetarte medarte'):''}<p class="small">${esc(tm.dica)} Olhe a pintura em silêncio enquanto o tempo corre: ela clareia até o fim.</p>${santoDiz('meditacao',medMomento())}</div>
 <div style="text-align:center"><div style="position:relative;width:220px;height:220px;margin:0 auto">${ringSvg(p,220).replace('<svg ','<svg id="mring" ')}<div class="time" id="tt" role="timer" style="position:absolute;inset:0;display:grid;place-items:center">${pad(Math.floor(M.left/60))}:${pad(M.left%60)}</div></div>
 <div class="seg" style="justify-content:center;margin-top:14px">${[5,10,15,20,30].map(m=>`<button data-a="medset" data-id="${m}" class="${M.total===m*60?'on':''}">${m} min</button>`).join('')}</div>
 <div class="row" style="justify-content:center"><button class="pri" data-a="medgo" style="min-width:150px">${M.run?'Pausar':M.left<M.total?'Continuar':'Começar'}</button><button data-a="medreset">Zerar</button></div>
 <p class="small" style="margin-top:12px">${min} minutos nos últimos 7 dias. Um sino suave marca o fim.</p></div>
 <div class="sec" style="text-align:center"><h3>Rezar respirando</h3><p class="small">Inspire em 4 tempos com a primeira parte, expire em 6 com a segunda.</p>
 <div class="chips resps" role="radiogroup" aria-label="Oração da respiração">${respLista().map(k=>`<button role="radio" aria-checked="${k===rk}" class="${k===rk?'on':''}" data-a="respsel" data-id="${k}">${esc(RESP[k][0])}</button>`).join('')}</div>
 <div class="breath ${BR.on&&BR.phase===0?'in':''}" id="br"><span id="brt">${BR.on?(BR.phase===0?esc(R0[1]):esc(R0[2])):'Toque em começar'}</span></div><p class="ref respref">${esc(R0[1])} ${esc(R0[2])} <span>${esc(R0[3])}</span></p><button data-a="brgo">${BR.on?'Parar':'Começar'}</button></div>
 <div class="sec"><h3>Lectio divina com o versículo de hoje</h3><p class="verse" style="font-size:23px">${esc(txt)} <span class="ref">${esc(ref)}</span></p><ol>
 <li><b>Leitura:</b> leia devagar, duas ou três vezes. Qual palavra chama sua atenção?</li><li><b>Meditação:</b> repita essa palavra por dentro. O que ela diz sobre a sua vida hoje?</li>
 <li><b>Oração:</b> responda a Deus com suas palavras: agradeça, peça, ofereça.</li><li><b>Contemplação:</b> fique em silêncio na presença d’Ele, sem pressa de fazer nada.</li></ol></div>
 <div class="sec"><h3>Exame do dia, à noite</h3><p class="small">Dois minutos para agradecer, ver onde falhou e pedir perdão. O que você marcar fica guardado para a próxima confissão.</p><button data-a="goexame">Fazer o exame do dia</button></div>`};
function paintTimer(){const fa=$('.medarte');if(fa)fa.style.setProperty('--rv',medRv().toFixed(3));const t=$('#tt');if(t)t.textContent=pad(Math.floor(M.left/60))+':'+pad(M.left%60);const c=$$('#mring circle')[1];if(c){const r=+c.getAttribute('r'),C=2*Math.PI*r;c.setAttribute('stroke-dashoffset',C*(M.left/M.total))}}
function tick(){if(!M.run)return;M.left=Math.max(0,Math.round((M.end-Date.now())/1000));
 if(M.left<=0){M.run=false;clearInterval(M.iv);S.med.log.push({d:today(),min:Math.round(M.total/60)});if(S.med.log.length>1500)S.med.log=S.med.log.slice(-1500);save('med');bell();M.left=M.total;M.done=true;autoHabit(RE.medita,'meditação');if(cur()==='meditacao')render();toast('Meditação registrada');return}
 paintTimer()}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&M.run)tick()});
function bell(){try{if(!actx)return;const t=actx.currentTime;[528,792].forEach((f,i)=>{const o=actx.createOscillator(),g=actx.createGain();o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(i?.06:.18,t+.03);g.gain.exponentialRampToValueAtTime(.0001,t+4);o.connect(g).connect(actx.destination);o.start(t);o.stop(t+4.1)})}catch(e){}}
function breathStep(){if(!BR.on)return;const b=$('#br'),t=$('#brt');if(!b){BR.on=false;return}BR.phase=BR.phase?0:1;
 b.style.transitionDuration=BR.phase===0?'4s':'6s';b.classList.toggle('in',BR.phase===0);const R0=RESP[respAt()];if(t)t.textContent=BR.phase===0?R0[1]:R0[2];
 BR.t=setTimeout(breathStep,BR.phase===0?4000:6000)}

/* ----- confissão ----- */
/* Três passos: 0 o exame (um mandamento por tela, frases prontas de js/confessa.js), 1 o que dizer ao padre, 2 depois. Tudo em S.con, que nunca sai do aparelho. */
let CST=Math.min(2,lsGet('cfpasso')||0),CSEC=Math.min(9,lsGet('cfsec')||0),cfMais=new Set();
const STEPN=['Exame','O que dizer','Depois'];
let CMODE=lsGet('conmodo')||'conf';
const X2=()=>D.ex2,conEst=()=>S.con.est||[],itVis=it=>!it[7]||conEst().includes(it[7]),itById=id=>X2().it.find(x=>x[0]===id);
function conMigrate(){const c=S.con;let ch=false;if(!c.d){c.d={};ch=true}if(!c.est){c.est=[];ch=true}
 for(const k of Object.keys(c.marks)){const m=/^c(\d+)-(\d+)$/.exec(k);if(!m)continue;const o=D.exam&&D.exam[+m[1]]&&D.exam[+m[1]][2][+m[2]];if(o)c.extra.push({id:uidg(),nome:o[1],g:o[2],n:c.n[k]||'',nota:c.notas[k]||''});delete c.marks[k];delete c.n[k];delete c.notas[k];ch=true}
 if(ch)save('con')}
const diasTxt=n=>n===1?'1 dia':n+' dias';
function lastTxt(){const l=S.con.last;if(!l)return '';const d=diffD(l,today());if(d===0)return 'hoje';if(d<14)return d===1?'há 1 dia':'há '+d+' dias';if(d<60)return 'há '+Math.round(d/7)+' semanas';if(d<730)return 'há '+Math.round(d/30)+' meses';return 'há '+Math.round(d/365)+' anos'}
const PROPS={deus:'Rezar alguns minutos todas as manhãs',nome:'Falar o nome de Deus só com respeito',domingo:'Ir à Missa todos os domingos, com calma',familia:'Um gesto de carinho por dia em casa',vida:'Perdoar e não guardar rancor',pureza:'Guardar os olhos e fugir das ocasiões',bens:'Ajudar alguém necessitado nesta semana',verdade:'Não falar mal de ninguém',igreja:'Marcar desde já a próxima confissão',vicios:'Um ato de humildade por dia'};
/* Cada linha é uma frase objetiva. Chave da linha: 'id' (pecado de uma frase só) ou 'id.0', 'id.1'… S.con.marks[id] diz que o pecado foi marcado e S.con.v[id] diz em quais frases.
   Marca sem frase (veio do Exame do dia ou da versão antiga) vira uma linha geral, com a chave 'id', até a pessoa marcar a frase certa. */
const cfF=id=>[].concat(D.cf.f[id]),cfV=id=>((S.con.v||{})[id]||[]).filter(i=>cfF(id)[i]),cfVarias=id=>cfF(id).length>1;
const cfGeral=id=>!!S.con.marks[id]&&cfVarias(id)&&!cfV(id).length;
const cfLinhas=it=>{const id=it[0],f=cfF(id);return !cfVarias(id)?[{id,k:id,it,t:f[0],on:!!S.con.marks[id]}]:[...(cfGeral(id)?[{id,k:id,it,t:D.cf.g[id],on:true,geral:true}]:[]),...f.map((t,i)=>({id,i,k:id+'.'+i,it,t,on:cfV(id).includes(i)}))]};
const cfLinhaDe=k=>{const it=itById(k.split('.')[0]);return it&&cfLinhas(it).find(x=>x.k===k)};
const cfVz=n=>!n?'':n==='algumas'?', algumas vezes':n==='muitas'?', muitas vezes':String(n)==='1'?', uma vez':', '+n+' vezes';
const cfDias=l=>l.i===undefined?((S.con.d||{})[l.id]||[]).length:0,cfNum=l=>{const ds=cfDias(l);return S.con.n[l.k]||(ds>1?String(ds):'')};
const cfDiz=l=>{const nt=(S.con.notas[l.k]||'').trim();return l.t.replace(/\.$/,'')+cfVz(cfNum(l))+(nt?' ('+nt.replace(/\.$/,'')+')':'')+'.'};
/* marca ou desmarca uma linha */
function cfMarca(k,on){const [id,p]=k.split('.'),c=S.con,V0=c.v||(c.v={});
 const limpa=q=>{delete c.n[q];delete c.notas[q]};
 if(on){if(p!==undefined){if(cfGeral(id)){for(const o of [c.n,c.notas])if(o[id]){o[k]=o[id];delete o[id]}}V0[id]=[...new Set([...cfV(id),+p])].sort((a,b)=>a-b)}c.marks[id]=1}
 else{limpa(k);if(p!==undefined){V0[id]=cfV(id).filter(i=>i!==+p);if(!V0[id].length)delete V0[id]}if(!V0[id]){delete c.marks[id];if(c.d)delete c.d[id];limpa(id)}}
 save('con')}
const CFN=[['1','1 vez'],['algumas','Algumas'],['muitas','Muitas']];
function itRow(l){const [,,q,,why,cic,g]=l.it,k=l.k,ds=cfDias(l),n=cfNum(l),num=/^\d+$/.test(n)&&n!=='1';
 return `<div class="it ${l.on?'on':''}" data-it="${k}"><div class="itl"><label><input type="checkbox" data-c="cmark" data-id="${k}" ${l.on?'checked':''}><span class="box">${IC.check}</span><span class="itt">${esc(l.t)}${l.geral?`<small>${ds?'Veio do seu exame do dia. ':''}Se souber qual foi, marque a frase certa logo abaixo.</small>`:ds?`<small>${ds===1?'Você marcou no exame do dia':'Você marcou em '+diasTxt(ds)}</small>`:''}</span></label><button class="itq" data-a="cfpq" aria-expanded="false" aria-label="O que é: ${esc(l.t)}">?</button></div>
 <div class="itw" hidden><p>${esc(why)}</p><p>Entra aqui: ${esc(q.charAt(0).toLowerCase()+q.slice(1))}</p><p><span class="tag g-${g}">${D.grav[g]}</span> <span class="cic">Catecismo, ${/[-,]/.test(cic)?'§§':'§'} ${esc(cic)}</span></p></div>
 ${l.on?`<div class="itx">${g==='leve'||D.cf.uma.includes(l.id)?'':`<p>Quantas vezes?</p><div class="cfc cfn">${CFN.map(([v,t])=>`<button data-a="cfn" data-id="${k}" data-v="${v}" aria-pressed="${n===v}">${t}</button>`).join('')}<input type="number" min="1" max="9999" inputmode="numeric" placeholder="Nº" value="${num?esc(n):''}" data-i="cnum" data-id="${k}" aria-label="Número de vezes"></div>`}
 <input type="text" class="cfd" placeholder="Detalhe para o padre (opcional)" value="${esc(S.con.notas[k]||'')}" data-i="cnota" data-id="${k}" aria-label="Detalhe para dizer ao padre" autocomplete="off"></div>`:''}</div>`}
function exameDiaV1(){const t=today(),its=X2().it.filter(x=>x[8]&&itVis(x)),feito=(S.con.diaLog||[]).includes(t),pr=S.con.prop;
 return `<div class="sec"><p class="pr" style="margin-bottom:6px">${esc(X2().dia.intro)}</p><details class="why"><summary>Vinde, Espírito Santo</summary><p class="pr">${esc(D.PR.es[1])}</p></details></div>
 <div class="sec"><h3>Agradecer</h3><p class="small">${esc(X2().dia.grat)}</p><textarea data-i="dgrat" placeholder="Hoje agradeço por…" aria-label="Agradecimentos de hoje" style="min-height:76px">${esc(S.con.grat&&S.con.grat.d===t?S.con.grat.t:'')}</textarea></div>
 <div class="sec"><h3>Onde falhei hoje</h3><p class="small">O que você marcar vai para a sua lista e fica guardado até a próxima confissão.</p>
 ${its.map(it=>{const [id,,q,nome]=it,on=(S.con.d[id]||[]).includes(t);return `<label class="chk ns"><input type="checkbox" data-c="dmark" data-id="${id}" ${on?'checked':''}><span class="box">${IC.check}</span><span class="t">${esc(q)}<br><span class="small">${esc(nome)}</span></span></label>`}).join('')}
 <div class="row" style="margin-top:12px"><input id="cx" placeholder="Outra coisa de hoje (opcional)" aria-label="Outra falta de hoje" style="flex:1 1 200px;width:auto"><button data-a="conadd">Adicionar</button></div></div>
 <div class="sec"><h3>Pedir perdão</h3><p class="pr">${esc(D.PR.contr2[1])}</p></div>
 <div class="sec"><h3>Propósito para amanhã</h3><input data-i="cpropd" placeholder="Ex.: não falar mal de ninguém" value="${esc(pr&&pr.de>t?pr.t:'')}" aria-label="Propósito para amanhã"><p class="small">Aparece no Hoje amanhã de manhã.</p></div>
 <div class="sec">${prayerHtml('noite')}${feito?'<p class="ok" style="text-align:center">Exame de hoje feito. Boa noite, e que Deus te guarde.</p>':'<button class="pri" style="width:100%" data-a="diaok">Terminei o exame de hoje</button>'}</div>`}
/* Exame do dia em 5 passos: luz, agradecer, rever, perdão, propósito. Tudo em S.con (só no aparelho). */
const XD=()=>D.exd;let XS=null,XSD='';
const exModo=()=>lsGet('exmodo')||'completo';
function exSt(){const c=S.con;c.ex=c.ex||{};const e=c.ex;e.vistos=e.vistos||[];e.log=e.log||{};e.prop=e.prop||{};return e}
function exHash(s){let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
function exRnd(seed){let a=seed|0;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const exVis=q=>!q[4]||conEst().includes(q[4]),exQ=id=>XD().q.find(q=>q[0]===id),exArea=k=>XD().area[k]||[k,''];
function exTema(){return XD().sem[agora().getDay()]}
function exPick(){const e=exSt(),t=today();if(e.sel&&e.sel.d===t&&e.sel.ids.every(exQ))return e.sel.ids;
 const rnd=exRnd(exHash(t+'|'+(S.perfil.user||''))),Q=XD().q.filter(exVis),vistos=new Set(e.vistos),ids=[];
 const take=(area,n)=>{const pool=Q.filter(q=>q[1]===area&&!ids.includes(q[0]));let fresh=pool.filter(q=>!vistos.has(q[0]));
  if(fresh.length<n){pool.forEach(q=>vistos.delete(q[0]));fresh=pool}
  const a=fresh.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  a.slice(0,n).forEach(q=>{ids.push(q[0]);vistos.add(q[0])})};
 if(e.luta&&e.luta.ate>=t)take(e.luta.a,1);
 take(exTema(),2);
 const tl=tempoLit();if(XD().area[tl])take(tl,1);
 take(exTema(),1);
 const G=XD().geral;let k=exHash(t)%G.length,guard=0;while(ids.length<8&&guard<12){take(G[k%G.length],1);k++;guard++}
 e.vistos=[...vistos];e.sel={d:t,ids};save('con');return ids}
function exShown(){const ids=exPick();return exModo()==='rapido'?ids.slice(0,3):ids}
const exLog=t=>{const e=exSt();return e.log[t]||(e.log[t]={f:[],v:[]})};
function exFalhasPorArea(dias){const e=exSt(),c={},lim=dkey(addD(agora(),-dias));Object.entries(e.log).forEach(([d,l])=>{if(d<=lim)return;(l.f||[]).forEach(id=>{const q=exQ(id);if(q)c[q[1]]=(c[q[1]]||0)+1})});return c}
function exLutaSug(){const e=exSt(),t=today();if(e.luta&&e.luta.ate>=t)return null;if(e.lutaNo&&e.lutaNo>=t)return null;
 const c=exFalhasPorArea(14),best=Object.entries(c).filter(([a])=>!['advento','natal','quaresma','pascoa'].includes(a)).sort((a,b)=>b[1]-a[1])[0];return best&&best[1]>=((RG().foco||[]).includes('vicio')?2:3)?best[0]:null}
function exLutaInfo(){const e=exSt(),L=e.luta,t=today();if(!L||L.ate<t)return null;const dia=diffD(L.de,t)+1;let fi=0,fa=0;
 Object.entries(e.log).forEach(([d,l])=>{if(d<L.de||d>t)return;(l.v||[]).forEach(id=>{const q=exQ(id);if(q&&q[1]===L.a)fi++});(l.f||[]).forEach(id=>{const q=exQ(id);if(q&&q[1]===L.a)fa++})});return {a:L.a,dia:Math.min(dia,7),fi,fa}}
function exPropHoje(){const p=S.con.prop,t=today();return p&&p.t&&p.de<=t&&p.ate>=t?p:null}
function exPropSeq(){const e=exSt();let n=0,d=agora();for(let i=0;i<60;i++){const k=dkey(addD(d,-i));if(e.prop[k]==='sim')n++;else if(i>0||e.prop[k])break}return n}
function exGraveHoje(){const l=exLog(today());return (l.f||[]).some(id=>{const q=exQ(id),it=q&&q[3]&&itById(q[3]);return it&&it[6]==='grave'})}
function exMarca(q,on){const t=today(),link=q[3];S.con.d=S.con.d||{};
 if(link){const l=S.con.d[link]||(S.con.d[link]=[]);
  if(on){if(!l.includes(t))l.push(t);S.con.marks[link]=1}
  else{const outra=(exLog(t).f||[]).some(id=>id!==q[0]&&(exQ(id)||[])[3]===link);if(!outra){const k=l.indexOf(t);if(k>=0)l.splice(k,1);if(!l.length){delete S.con.d[link];if(!cfV(link).length){delete S.con.marks[link];delete S.con.n[link];delete S.con.notas[link]}}}}}
 else{const xid='ex-'+q[0]+'-'+t;S.con.extra=S.con.extra.filter(x=>x.id!==xid);if(on)S.con.extra.push({id:xid,nome:q[5]||'Falta do dia',d:t})}}
function exQHtml(id,luta){const q=exQ(id),l=exLog(today()),st=(l.f||[]).includes(id)?'f':(l.v||[]).includes(id)?'v':'';
 return `<div class="exq ${st?'s-'+st:''}" data-q="${id}">${luta?`<span class="exluta">${esc(XD().txt.luta)}</span>`:''}<p>${esc(q[2])}</p><div class="exbt" role="group" aria-label="Resposta">
 <button data-a="exans" data-id="${id}" data-v="v" aria-pressed="${st==='v'}">Fui fiel</button><button data-a="exans" data-id="${id}" data-v="f" aria-pressed="${st==='f'}">Falhei</button></div></div>`}
function exameDia(){if(!XD()||D.LANG==='es')return exameDiaV1();
 const t=today(),e=exSt(),feito=(S.con.diaLog||[]).includes(t),N=['Luz','Agradecer','Rever','Perdão','Propósito'];
 if(XSD!==t){XSD=t;XS=feito?5:0}
 const passos=XS<5?`<ol class="expas" aria-label="Passos do exame">${N.map((n,i)=>`<li class="${i<XS?'ok':i===XS?'on':''}"><button data-a="exstep" data-id="${i}" ${i===XS?'aria-current="step"':''}><span>${i+1}</span>${n}</button></li>`).join('')}</ol>`:'';
 const modo=`<div class="exmodo"><span class="small">${exModo()==='rapido'?'Rápido · 3 perguntas':'Completo · 8 perguntas'}</span><button class="lnk" data-a="exmodo">${exModo()==='rapido'?'Fazer o completo':'Fazer o rápido'}</button></div>`;
 const nav=(prox,lbl)=>`<div class="row sp exnav">${XS>0?`<button data-a="exstep" data-id="${XS-1}">Voltar</button>`:'<span></span>'}<button class="pri" data-a="exstep" data-id="${prox}">${lbl}</button></div>`;
 let b='';
 if(XS===0){const p=exPropHoje(),r=e.prop[t];
  b=`<div class="sec exs"><h3>Na presença de Deus</h3><p class="pr">${esc(XD().txt.luz)}</p><details class="why"><summary>Vinde, Espírito Santo</summary><p class="pr">${esc(D.PR.es[1])}</p></details></div>
  ${p?`<div class="sec exs exprop"><h3>Seu propósito de hoje</h3><p class="exprt">${esc(p.t)}</p><p class="small">Você cumpriu?</p><div class="exbt three" role="group" aria-label="Cumpriu o propósito">${[['sim','Cumpri'],['parte','Em parte'],['nao','Não cumpri']].map(([k,n])=>`<button data-a="exprop" data-v="${k}" aria-pressed="${r===k}">${n}</button>`).join('')}</div>${exPropSeq()>1?`<p class="small exseq">${exPropSeq()} dias seguidos cumprindo o propósito.</p>`:''}</div>`:''}
  ${nav(1,'Começar')}`}
 else if(XS===1){const g=XD().grat,gp=g[exHash(t)%g.length];
  b=`<div class="sec exs"><h3>Agradecer</h3><p class="pr">${esc(XD().txt.grat)}</p><p class="exgp">${esc(gp)}</p><textarea data-i="dgrat" placeholder="Hoje agradeço por…" aria-label="Agradecimentos de hoje" style="min-height:${exModo()==='rapido'?60:90}px">${esc(S.con.grat&&S.con.grat.d===t?S.con.grat.t:'')}</textarea></div>${nav(2,'Rever o dia')}`}
 else if(XS===2){const ids=exShown(),L=e.luta&&e.luta.ate>=t?e.luta.a:null,[an,ad]=exArea(exTema());
  b=`<div class="sec exs"><p class="extema">${esc(an)}</p><p class="small">${esc(ad)}</p>
  ${exModo()==='completo'?`<details class="why exmom"><summary>Repassar o dia como um filme</summary><ul>${XD().mom.map(([m,p])=>`<li><b>${esc(m)}:</b> ${esc(p)}</li>`).join('')}</ul></details>`:''}
  <p class="small" style="margin-top:10px">${esc(XD().txt.rever)}</p>
  ${ids.map((id,i)=>exQHtml(id,L&&i===0&&exQ(id)[1]===L)).join('')}
  <div class="row" style="margin-top:12px"><input id="cx" placeholder="Outra falta de hoje (opcional)" aria-label="Outra falta de hoje" style="flex:1 1 200px;width:auto"><button data-a="conadd">Adicionar</button></div></div>${nav(3,'Pedir perdão')}`}
 else if(XS===3){b=`<div class="sec exs"><h3>Pedir perdão</h3><p class="small">${esc(XD().txt.perdao)}</p>${exGraveHoje()?`<p class="exgrave">${esc(XD().txt.grave)}</p>`:''}<p class="pr">${esc(D.PR.contr2[1])}</p></div>${nav(4,'Fazer o propósito')}`}
 else if(XS===4){const pr=S.con.prop,am=dkey(addD(agora(),1)),l=exLog(t),areas=[...new Set((l.f||[]).map(id=>(exQ(id)||[])[1]).filter(Boolean))],sug=[...new Set([...areas,exTema()].map(a=>XD().prop[a]).filter(Boolean))].slice(0,3);
  const lut=exLutaInfo(),ls=exLutaSug();
  b=`<div class="sec exs"><h3>Propósito para amanhã</h3><p class="small">${esc(XD().txt.prop)}</p>
  <div class="exsug">${sug.map(s=>`<button data-a="exsug" data-id="${esc(s)}" aria-pressed="${!!(pr&&pr.de===am&&pr.t===s)}">${esc(s)}</button>`).join('')}</div>
  <input data-i="cpropd" placeholder="Ou escreva o seu" value="${esc(pr&&pr.de===am&&!sug.includes(pr.t)?pr.t:'')}" aria-label="Propósito para amanhã"></div>
  ${lut?`<div class="sec exs exlut"><h3>${esc(XD().txt.luta)}: ${esc(exArea(lut.a)[0])}</h3><p class="small">Dia ${lut.dia} de 7 · fiel ${lut.fi} ${lut.fi===1?'vez':'vezes'}, falhou ${lut.fa}.</p></div>`
  :ls?`<div class="sec exs exlut"><h3>Uma luta para esta semana?</h3><p class="small">Nos últimos 14 dias, a área <b>${esc(exArea(ls)[0])}</b> foi onde você mais falhou. ${esc(XD().txt.lutaTxt)}</p><div class="row"><button class="pri" data-a="exluta" data-id="${ls}">Lutar nisso por 7 dias</button><button data-a="exlutano">Agora não</button></div></div>`:''}
  <div class="row sp exnav"><button data-a="exstep" data-id="3">Voltar</button><button class="pri" data-a="diaok">Terminar o exame</button></div>`}
 else{const l=exLog(t),fi=(l.v||[]).length,fa=(l.f||[]).length,pr=S.con.prop,am=dkey(addD(agora(),1)),lut=exLutaInfo();
  b=`<div class="sec exs exfim"><div class="exok" aria-hidden="true">${IC.check}</div><h3>Exame de hoje feito</h3><p class="small">${fi||fa?`Fiel em ${fi}, falhou em ${fa}. `:''}${fa?'As falhas foram para a sua lista da confissão.':''}</p>
  ${pr&&pr.de===am?`<p class="exprt">Amanhã: ${esc(pr.t)}</p>`:''}${lut?`<p class="small">${esc(XD().txt.luta)}: ${esc(exArea(lut.a)[0])}, dia ${lut.dia} de 7.</p>`:''}
  <button class="lnk" data-a="exstep" data-id="2">Rever as respostas</button></div><div class="sec">${prayerHtml('noite')}</div>`}
 return (XS<5?modo:'')+passos+b}

function conGroups(){const G={grave:[],depende:[],outros:[]};
 X2().it.forEach(it=>{if(S.con.marks[it[0]])G[it[6]==='grave'?'grave':it[6]==='depende'?'depende':'outros'].push({diz:cfLinhas(it).filter(l=>l.on).map(cfDiz)})});
 S.con.extra.forEach(x=>G[x.g==='grave'?'grave':x.g==='depende'?'depende':'outros'].push({diz:[String(x.nome).trim().replace(/^./,c=>c.toUpperCase()).replace(/\.$/,'')+cfVz(x.n)+(x.nota?' ('+x.nota+')':'')+'.']}));return G}
const conCount=()=>{const G=conGroups();return [...G.grave,...G.depende,...G.outros].reduce((a,x)=>a+x.diz.length,0)};
/* há quanto tempo: o app sabe quando a última confissão foi registrada aqui; senão, a pessoa toca numa opção */
const CFQ=[['semanas','Algumas semanas','Faz algumas semanas que me confessei.'],['meses','Alguns meses','Faz alguns meses que me confessei.'],['ano','Mais de um ano','Faz mais de um ano que não me confesso.'],['anos','Muitos anos','Faz muitos anos que não me confesso e preciso de ajuda.'],['primeira','É a primeira vez','É a minha primeira confissão.']];
const cfQuando=()=>S.con.last?'Minha última confissão foi '+lastTxt()+'.':(CFQ.find(x=>x[0]===S.con.faz)||[])[2]||'';
const abertura=()=>'Abençoe-me, padre, porque pequei. '+(cfQuando()||'Minha última confissão foi há… (diga mais ou menos quando).');
const fechoTxt='Destes pecados e de todos os da minha vida passada, peço perdão a Deus.';
function conListHtml(){const G=conGroups(),a=[...G.grave,...G.depende],li=x=>x.diz.map(t=>`<li>${esc(t)}</li>`).join('');
 return `<p class="cfs">${esc(abertura())}</p>${a.length||G.outros.length?`<p class="cfs">Estes são os meus pecados:</p>${a.length?`<ul class="cfl forte">${a.map(li).join('')}</ul>`:''}${G.outros.length?`<ul class="cfl">${G.outros.map(li).join('')}</ul>`:''}`:''}<p class="cfs">${esc(fechoTxt)}</p>`}
function conTxt(){const G=conGroups(),l=[...G.grave,...G.depende,...G.outros].flatMap(x=>x.diz);return [abertura(),l.length?'Estes são os meus pecados:\n'+l.map(t=>'• '+t).join('\n'):'',fechoTxt].filter(Boolean).join('\n\n')}
/* passo 0: um mandamento por tela */
const cfItens=k=>X2().it.filter(x=>x[1]===k&&(itVis(x)||S.con.marks[x[0]])),cfN=k=>X2().it.filter(x=>x[1]===k&&S.con.marks[x[0]]).reduce((a,x)=>a+cfLinhas(x).filter(l=>l.on).length,0);
function cfExame(){const secs=X2().sec,[k,nome,sub]=secs[CSEC],ls=cfItens(k).flatMap(cfLinhas),com=D.cf.comuns[k],pos=l=>{const i=com.indexOf(l.i?l.k:l.id);return l.geral?-1:i<0?99:i};
 const abre=cfMais.has(k),base=ls.filter(x=>pos(x)<99||x.on||cfGeral(x.id)).sort((a,b)=>pos(a)-pos(b)),ger=base.filter(x=>cfGeral(x.id)).sort((a,b)=>X2().it.indexOf(a.it)-X2().it.indexOf(b.it)||(b.geral?1:0)-(a.geral?1:0)),l=[...ger,...base.filter(x=>!ger.includes(x))],resto=ls.filter(x=>!l.includes(x)),ult=CSEC===secs.length-1,pr=CSEC===0;
 return `<nav class="cfp" aria-label="Mandamentos">${secs.map(([q,n,m],i)=>`<button data-a="cfsec" data-id="${i}" class="${i===CSEC?'on':''} ${cfN(q)?'tem':''}" ${i===CSEC?'aria-current="step"':''} aria-label="${esc(m+': '+n+(cfN(q)?', '+cfN(q)+' marcados':''))}"><i></i></button>`).join('')}</nav>
 <div class="cft"><p>${esc(sub)}<span>${CSEC+1} de ${secs.length}</span></p><h2 id="cfh" tabindex="-1">${esc(nome)}</h2>${pr?'<p class="small">Marque o que você fez. Se nada servir, passe adiante.</p>':''}</div>
 <div class="cfi">${l.map(itRow).join('')}${abre?resto.map(itRow).join(''):''}</div>
 ${resto.length&&!abre?`<button class="cfm" data-a="cfmais" data-id="${k}">Ver mais ${resto.length}</button>`:''}
 <div class="row cfnav">${pr?'':'<button data-a="cfsec" data-id="'+(CSEC-1)+'">Voltar</button>'}<button class="pri" ${ult?'data-a="cstep" data-id="1"':`data-a="cfsec" data-id="${CSEC+1}"`}>${ult?'Ver o que dizer':'Próximo'}</button></div>
 ${ult?'':`<p class="cfj"><button class="lnk" data-a="cstep" data-id="1">Já terminei: ver o que dizer</button></p>`}`}
/* o que ajuda antes do exame, fechado para não atrapalhar quem quer ir direto */
function cfAntes(){return `<details class="cfa"><summary>Rezar antes e escolher o seu estado de vida</summary>${prayerHtml('es')}<p><b>O que vale para você?</b> O exame mostra só as frases que servem.</p><div class="seg">${X2().est.map(([k,n])=>`<button data-a="cest" data-id="${k}" class="${conEst().includes(k)?'on':''}" aria-pressed="${conEst().includes(k)}">${n}</button>`).join('')}</div></details>
 <details class="cfa"><summary>Quando um pecado é grave?</summary><p>Para haver pecado mortal são precisos três elementos juntos: matéria grave, pleno conhecimento e consentimento deliberado (Catecismo, § 1857). O toque no <b>?</b> mostra a matéria de cada um. Na dúvida, pergunte ao padre.</p></details>`}
/* passo 1: a fala pronta */
function cfDizer(){const nm=conCount(),q=!S.con.last;
 return `<div class="cft"><h2 id="cfh" tabindex="-1">O que dizer ao padre</h2><p class="small">Leia assim mesmo, no seu ritmo. Se travar, diga: “Padre, me ajude”.</p></div>
 ${q?`<p class="cfql">Há quanto tempo você se confessou?</p><div class="cfc">${CFQ.map(([k,t])=>`<button data-a="cfaz" data-id="${k}" aria-pressed="${S.con.faz===k}">${t}</button>`).join('')}</div>`:''}
 <section class="cfr" aria-label="Fala para a confissão"><p class="cfe">Faça o sinal da cruz e diga</p>${conListHtml()}${nm?'':'<p class="small">Você ainda não marcou nada no exame.</p>'}
 <p class="cfe">Ouça o conselho e a penitência. Depois, reze</p><p class="cfs">${esc(D.PR.contr2[1])}</p><p class="cfe">O padre dá a absolvição. Responda</p><p class="cfs">Amém.</p></section>
 <div class="row cfb"><button class="pri" data-a="fila">Abrir em tela cheia</button>${nm?'':'<button data-a="cstep" data-id="0">Fazer o exame</button>'}</div>
 <div class="sec"><h3>Faltou alguma coisa?</h3><p class="small">Escreva do seu jeito. Entra na lista.</p><div class="row"><input id="cx" maxlength="200" placeholder="Ex.: quebrei uma promessa a um amigo" aria-label="Outro pecado, com as suas palavras" autocomplete="off" style="flex:1 1 200px;width:auto"><button data-a="conadd">Adicionar</button></div>
 ${S.con.extra.map(x=>`<div class="cfx"><span>${esc(x.nome)}</span><button data-a="condel" data-id="${esc(x.id)}" aria-label="Remover: ${esc(x.nome)}">Remover</button></div>`).join('')}</div>
 <details class="cfa"><summary>Tenho medo ou faz muito tempo</summary><ul><li>O padre te acolhe em nome de Cristo, e tudo o que você disser fica sob sigilo absoluto (Catecismo, § 1467).</li><li>Diga os pecados graves de que se lembra. Se não souber o número, diga mais ou menos: “muitas vezes”, “uma vez por semana”.</li><li>O que você esquecer sem querer também é perdoado. Se lembrar depois, diga na próxima confissão.</li><li>Se puder, marque um horário com o padre para ter mais calma.</li></ul></details>
 <details class="cfa"><summary>O ato de contrição tradicional</summary><p class="cfs">${esc(D.PR.contr[1])}</p></details>
 ${nm?'<details class="cfa"><summary>Copiar ou apagar a lista</summary><p>Se copiar, o texto sai do Lumen e vai para onde você colar. Cuidado com quem pode ver.</p><div class="row"><button data-a="concopy">Copiar</button><button data-a="cclear">Apagar tudo</button></div></details>':''}
 <div class="row cfnav"><button data-a="cstep" data-id="0">Voltar</button><button class="pri" data-a="cstep" data-id="2">Já me confessei</button></div>`}
V.confissao=()=>{conMigrate();const semBat=(RG().sac||[]).includes('nenhum')?`<div class="sec cfbat"><b>A confissão é para quem já é batizado.</b><span class="small">Enquanto você se prepara para o Batismo, o exame ajuda a olhar a vida com honestidade. No Batismo, Deus perdoa todos os pecados.</span></div>`:'';
 if(CST===2&&S.con.last!==today()&&!conCount()&&!S.con.pen)CST=0;
 const nm=conCount(),t=today();
 const modos=`<div class="seg cmodo" role="tablist">${[['dia','Exame do dia'],['conf','Preparar a confissão']].map(([k,n])=>`<button role="tab" aria-selected="${CMODE===k}" data-a="cmodo" data-id="${k}" class="${CMODE===k?'on':''}">${n}</button>`).join('')}</div>`;
 const cofre=`<p class="cfk"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg><span><b>Só neste celular.</b> Não vai para a internet, nem quem cuida do Lumen vê. Some quando você registra a confissão.</span></p>`;
 const resumo=`<p class="small cres">${nm?`<b>${nm} ${nm>1?'itens':'item'}</b> na sua lista`:'Sua lista está vazia'}${S.con.last?`, desde a última confissão (${lastTxt()})`:''}.</p>`;
 if(CMODE==='dia'){const ex=exameDia();return semBat+modos+(XD()&&XS>0&&XS<5?'':seloFala('confissao','','mini'))+cofre+resumo+ex}
 const steps=`<div class="steps tres">${STEPN.map((n,i)=>`<button data-a="cstep" data-id="${i}" class="${i===CST?'on':i<CST?'done':''}" ${i===CST?'aria-current="step"':''}><i></i>${n}${i===1&&nm?` (${nm})`:''}</button>`).join('')}</div>`;
 let body='';
 if(CST===0)body=cfExame()+(CSEC===0?cfAntes()+(semBat?'':voltaCard())+seloFala('confissao','','mini'):'');
 else if(CST===1)body=cfDizer();
 else{const secs=[...new Set(X2().it.filter(x=>S.con.marks[x[0]]).map(x=>x[1]))],sug=(secs.length?secs:['deus','verdade','vida']).slice(0,4).map(k=>PROPS[k]),pr=S.con.prop&&S.con.prop.ate>=t?S.con.prop:null;
  body=`<div class="sec" style="text-align:center"><h2>Deus seja louvado</h2><p>Você recebeu o perdão de Deus. Agora, um propósito concreto e a penitência.</p></div>
 <div class="sec"><h3>Propósito desta semana</h3><p class="small">Escolha um ou escreva o seu. Ele aparece no Hoje durante 7 dias.</p><div class="seg">${sug.map(x=>`<button data-a="cpropset" data-id="${esc(x)}" class="${pr&&pr.t===x?'on':''}">${esc(x)}</button>`).join('')}</div><input data-i="cprop7" placeholder="Meu propósito" value="${esc(pr?pr.t:'')}" aria-label="Propósito desta semana"></div>
 <div class="sec"><h3>Penitência</h3><input placeholder="Ex.: rezar um terço pelas almas" value="${esc(S.con.pen||'')}" data-i="cpen" aria-label="Penitência"><label class="chk" style="margin-top:6px"><input type="checkbox" data-c="cpenok" ${S.con.penOk?'checked':''}><span class="box">${IC.check}</span><span class="t">Penitência cumprida</span></label></div>
 <div class="sec">${S.con.last===t?'<p class="ref">Confissão de hoje registrada. A lista foi apagada.</p>':`<button class="pri" style="width:100%" data-a="conhoje">Me confessei hoje: registrar e apagar a lista</button>`}</div>
 <div class="sec"><h3>Ação de graças</h3><p class="pr">Obrigado, Senhor, pela vossa misericórdia. Dai-me a graça de não voltar a vos ofender e de viver como filho amado do Pai. Amém.</p>${nm?'<button data-a="cclear">Só apagar a lista, sem registrar</button>':''}</div>`}
 return semBat+modos+cofre+steps+body};
function openFila(){let f=$('#fila');if(!f){f=document.createElement('div');f.id='fila';f.setAttribute('role','dialog');f.setAttribute('aria-label','Lista para a confissão');document.body.appendChild(f)}
 f.className='';f.innerHTML=`<div class="fila-top"><button data-a="filahide">Esconder</button><button data-a="filax">Sair</button></div><div class="fila-body">${conListHtml()}</div><button class="fila-cover" data-a="filahide" aria-label="Mostrar a lista de novo">Toque para mostrar</button>`;document.body.style.overflow='hidden'}
/* ----- escrituras ----- */
V.escrituras=()=>{const [ref,txt]=verseFor(0),pl=D.planos[S.esc.plano]?S.esc.plano:'ev',[,livros]=D.planos[pl],[f,t]=capsDone(pl),p=Math.round(f/t*100);
 return `<div class="epi" style="padding-top:8px"><p class="verse">${esc(txt)}</p><span class="ref">${esc(ref)}</span><p class="small">Muda todo dia. Tradução livre da Vulgata, para meditar; para estudo, use uma edição católica completa.</p></div>
 <div class="sec"><h3>Plano de leitura</h3><div class="seg">${Object.entries(D.planos).map(([k,v])=>`<button data-a="plano" data-id="${k}" class="${pl===k?'on':''}">${esc(v[0])}</button>`).join('')}</div>
 <p class="small"><span id="capf">${f}</span> de ${t} capítulos, <span id="capp">${p}</span>%</p><div class="bar"><i id="capb" style="width:${p}%"></i></div>
 ${livros.map(([ab,n,nm])=>`<h3 style="margin-top:16px">${esc(nm)}</h3><div class="caps">${[...Array(n)].map((_,i)=>`<button data-a="cap" data-id="${ab}-${i+1}" class="${S.esc.lidos[ab+'-'+(i+1)]?'f':''}" aria-pressed="${!!S.esc.lidos[ab+'-'+(i+1)]}" aria-label="${esc(nm)} ${i+1}">${i+1}</button>`).join('')}</div>`).join('')}</div>
 <div class="sec"><h3>Versículos dos últimos dias</h3>${[1,2,3,4,5,6].map(o=>{const [r,tx]=verseFor(o);return `<p><span class="ref">${esc(r)}</span> ${esc(tx)}</p>`}).join('')}</div>`};

/* ----- aprender: a Pergunta do dia (js/perguntas.js) e o que a pessoa deixou pela metade -----
   S.cam.perg = {v:{id:{d:dia, ok:1 já sabia | 0 aprendi, n:vezes, r:dia de rever}}, dias:{dia:1}}. Uma pergunta nova por vez, na ordem da lista;
   o que a pessoa aprendeu agora volta para rever em 3, 10 e 30 dias. */
const PERGS=()=>(D.perguntas&&D.perguntas.lista)||[],PERG=()=>{const p=S.cam.perg=S.cam.perg||{};p.v=p.v||{};p.dias=p.dias||{};return p};
const perguntouHoje=()=>!!(S.cam.perg&&S.cam.perg.dias&&S.cam.perg.dias[today()]);
const pergDe=id=>PERGS().find(x=>x[0]===id),pergNova=()=>PERGS().find(x=>!PERG().v[x[0]]);
const pergRever=()=>{const v=PERG().v,t=today();return PERGS().filter(x=>v[x[0]]&&v[x[0]].r&&v[x[0]].r<=t&&v[x[0]].d!==t).sort((a,b)=>v[a[0]].r<v[b[0]].r?-1:1)[0]};
let PQ=null; /* {id, ab: resposta aberta} */
const PSEMI=[3,10,30];
const pergResp=x=>`<p class="pgr">${esc(x[3])}</p><p class="pgl">${esc(x[4])}</p><p class="small pgf">Para ir mais fundo: Catecismo da Igreja Católica, ${esc(x[5])}</p>`;
function pergHtml(){const L=PERGS();if(!L.length)return '';const p=PERG(),n=L.filter(x=>p.v[x[0]]).length,hj=perguntouHoje();
 if(PQ&&PQ.auto&&!PQ.ab)PQ=null; /* os dados podem ter chegado da nuvem depois da primeira pintura */
 if(!PQ&&!hj){const x=pergNova()||pergRever();if(x)PQ={id:x[0],ab:false,auto:1}}
 const barra=`<div class="pgb"><div class="bar"><i style="width:${Math.round(n/L.length*100)}%"></i></div><span class="small">${n} de ${L.length} estudadas</span></div>`;
 if(!PQ){const nv=pergNova(),rv=pergRever();
  return `<section class="pg feito" aria-labelledby="pgt"><p class="pgk">Pergunta do dia</p><h2 class="pgq" id="pgt" tabindex="-1">${hj?'Por hoje, está feito.':'Você estudou todas as perguntas.'}</h2><p class="pgr">${hj?'O que você aprendeu hoje pôs azeite na sua lâmpada.':'Novas chegam aos poucos. Enquanto isso, reveja as que quiser, logo abaixo.'}</p>
  ${nv||rv?`<div class="row">${rv?`<button data-a="pgrever" data-id="${rv[0]}">Rever uma de antes</button>`:''}${nv?'<button data-a="pgmais">Mais uma pergunta</button>':''}</div>`:''}${barra}</section>`}
 const x=pergDe(PQ.id);if(!x){PQ=null;return pergHtml()}const rev=!!p.v[x[0]];
 return `<section class="pg" aria-labelledby="pgt"><p class="pgk">${rev?'Para rever':'Pergunta do dia'} · ${esc(D.perguntas.temas[x[1]])}</p><h2 class="pgq" id="pgt" tabindex="-1">${esc(x[2])}</h2>
 ${PQ.ab?`<div class="pga" id="pga" tabindex="-1">${pergResp(x)}</div><div class="row pgs"><button data-a="pgsei" data-id="0" class="pri">${rev?'Ainda preciso rever':'Aprendi agora'}</button><button data-a="pgsei" data-id="1">${rev?'Agora eu sei':'Já sabia'}</button></div>`
 :`<p class="small pgi">Pense um pouco. Como você explicaria isso a um amigo?</p><button class="pri" data-a="pgver">Ver a resposta</button>`}${barra}</section>`}
function continuarHtml(hj){const lk=libLocked(),rd=S.liv.books.filter(b=>b.txt&&b.pos&&(b.pos.p||0)<.995).sort((a,b)=>(b.pos.t||0)-(a.pos.t||0))[0],l=[];
 if(rd&&!lk)l.push(`<button class="ctl" data-a="read" data-id="${esc(rd.id)}">${rd.capa?`<img src="${esc(rd.capa)}" alt="" width="400" height="600" decoding="async">`:`<span class="ctlc">${IC.estudo}</span>`}<span><small>Continuar lendo</small><b>${esc(rd.tit)}</b><span class="small">${rd.pos.pg?'Página '+rd.pos.pg+' · ':''}${Math.round((rd.pos.p||0)*100)}% lido</span></span><span class="cts" aria-hidden="true">›</span></button>`);
 const E=vitEstado(),i=E.length?vitAtual(E):-1,e=E[i];if(!hj&&e&&!e.full&&e.ps.some(p=>p>0)){const k=e.ps.findIndex(p=>p<1),t=e.j.leit[k];if(t)l.push(`<a class="ctl" href="#vitrais"><span class="ctlc">${IC.estudo}</span><span><small>Continuar o vitral</small><b>${esc(e.j.nome)}</b><span class="small">Próxima leitura: ${esc(t.t)}</span></span><span class="cts" aria-hidden="true">›</span></a>`)}
 if(hj&&(!rd||lk))l.push(`<a class="ctl" href="#biblioteca"><span class="ctlc">${IC.marca}</span><span><small>Biblioteca</small><b>Escolher um livro</b><span class="small">Para ler aqui, no seu ritmo</span></span><span class="cts" aria-hidden="true">›</span></a>`);
 if(hj)l.push(`<a class="ctl" href="#aprender"><span class="ctlc">${IC.estudo}</span><span><small>Estudo</small><b>Pergunta do dia</b><span class="small">${perguntouHoje()?'Já respondida hoje':'Dois minutos de estudo'}</span></span><span class="cts" aria-hidden="true">›</span></a>`);
 return !l.length?'':`<div class="sec"><h3>${!hj||rd&&!lk?'Continue de onde parou':'Quando tiver mais tempo'}</h3>${l.join('')}</div>`}
function estudadasHtml(){const v=PERG().v,L=PERGS().filter(x=>v[x[0]]);if(!L.length)return '';
 return `<details class="sec pgd"><summary><b>O que você já estudou</b> <span class="small">${L.length}</span></summary>${Object.entries(D.perguntas.temas).map(([k,n])=>{const l=L.filter(x=>x[1]===k);return l.length?`<h3>${esc(n)}</h3>${l.map(x=>`<button class="pvl" data-a="pgsheet" data-id="${x[0]}">${esc(x[2])}<span aria-hidden="true">›</span></button>`).join('')}`:''}).join('')}</details>`}
V.aprender=()=>pergHtml()+continuarHtml()+`<div class="atls">${atl('jeronimo','Biblioteca','Livros para ler aqui',{h:'#biblioteca'})}${atl('vitral','Vitrais','Cada leitura acende um pedaço',{h:'#vitrais'})}${atl('l','Escrituras','Um capítulo da Bíblia por dia',{h:'#escrituras'})}${atl('emaus','Citações','O que você guardou',{h:'#citacoes'})}</div>`+estudadasHtml();
const pergPinta=foco=>{const el=$('#view .pg');if(!el||cur()!=='aprender')return render();el.outerHTML=pergHtml();const f=$(foco);if(f)f.focus({preventScroll:true})};

/* ----- você ----- */
/* cores: a miniatura é o Hoje da própria pessoa, com o santo e a pintura dela */
const temaMini=k=>{const ar=topoArte(),h=agora().getHours(),sau=h<5?'Boa noite':h<12?'Bom dia':h<18?'Boa tarde':'Boa noite';
 return `<span class="mini-t ${k}" aria-hidden="true">${ar?`<img src="arte/${ar}.webp" alt="" decoding="async">`:''}<span class="mini-t-s">${SP(mySaint()||saint('fatima'))}</span><b>${sau}${S.perfil.nome?',<br>'+esc(S.perfil.nome.split(' ')[0]):''}</b><span class="mini-t-l"></span><span class="mini-t-l c"></span><span class="mini-t-c"><i></i><u></u></span><span class="mini-t-t">${'<i></i>'.repeat(5)}</span></span>`};
const lookHtml=()=>{const au=LOOK.mode==='auto',at=corEscolhida(),no=noelOn();
 return `${no?`<div class="noelcor">${temaMini('noel')}<p><b>O Lumen está em festa.</b><br><span class="small">Até 10 de janeiro, a noite de Natal é de todos. Depois, a sua cor volta sozinha.</span></p></div><h3 style="margin:0 0 4px">A sua cor depois do Natal</h3>`:''}<div class="cores2" role="radiogroup" aria-label="Cores do app">${[['dark','Preto','com prata'],['light','Branco','com luz dourada']].map(([k,n,sub])=>`<button role="radio" aria-checked="${at===k}" data-a="look" data-k="mode" data-id="${k}" class="tmb ${at===k?'on':''}">${temaMini(k)}<span class="tmn"><b>${n}</b><small>${sub}</small></span></button>`).join('')}</div>
 <button class="mnl sw" role="switch" aria-checked="${au}" data-a="look" data-k="mode" data-id="${au?at:'auto'}"><span class="mnt"><b>Seguir o celular</b><small>Claro de dia e escuro à noite, junto com o aparelho</small></span><span class="swb" aria-hidden="true"></span></button>`};

/* ----- menu de três barrinhas: tudo o que é ajuste mora aqui ----- */
let MENU=null;
const mIc=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const MIC={cor:mIc('<path d="M12 3a9 9 0 1 0 0 18c1.6 0 2-1 1.6-2.1-.5-1.5.4-2.6 1.9-2.6H18a3 3 0 0 0 3-3C21 7 17 3 12 3z"/><circle cx="7.6" cy="11" r=".9"/><circle cx="11" cy="7.4" r=".9"/><circle cx="15.8" cy="8.6" r=".9"/>'),
 sino:mIc('<path d="M6 10a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6z"/><path d="M10 19.5a2.2 2.2 0 0 0 4 0"/>'),regra:mIc('<path d="M5 7h9M18 7h1M5 17h1M10 17h9"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>'),
 perfil:mIc('<circle cx="12" cy="8.5" r="3.6"/><path d="M5 20c.6-3.8 3.4-5.8 7-5.8s6.4 2 7 5.8"/>'),idioma:mIc('<circle cx="12" cy="12" r="8.6"/><path d="M3.6 12h16.8M12 3.4c2.6 2.6 3.6 5.4 3.6 8.6s-1 6-3.6 8.6c-2.6-2.6-3.6-5.4-3.6-8.6s1-6 3.6-8.6z"/>'),
 inst:mIc('<rect x="6.5" y="3" width="11" height="18" rx="2.4"/><path d="M12 7.5v6M9.5 11l2.5 2.5L14.5 11M10.5 18h3"/>'),conv:mIc('<path d="M12 15V4M8 7.5 12 3.500l4 4"/><path d="M5 12v7.500h14V12"/>'),
 ajuda:mIc('<path d="M4 5h16v11.500H9.500L5.5 20v-3.500H4z"/><path d="M10 9.200c.3-1.2 1.1-1.7 2-1.7 1.2 0 2 .7 2 1.7 0 1.4-1.9 1.5-1.9 2.700M12.1 13.900h0"/>'),
 dados:mIc('<path d="M12 4v10M8.5 10.5 12 14l3.5-3.5"/><path d="M4.5 15v4.500h15V15"/>'),conta:mIc('<rect x="4" y="10.5" width="16" height="10" rx="2.2"/><path d="M8 10.500V7.500a4 4 0 0 1 8 0v3"/>'),assina:mIc('<rect x="3.5" y="6" width="17" height="12.5" rx="2.2"/><path d="M3.5 10.500h17"/>')};
const SETA='<svg class="mns" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.5 6 15.5 12l-6 6"/></svg>';
const contaInfo=()=>window.LUMEN&&window.LUMEN.conta?window.LUMEN.conta():null;
const instalado=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const mLin=(ic,t,sub,at)=>`<button class="mnl" ${at}>${MIC[ic]}<span class="mnt"><b>${t}</b>${sub?`<small>${sub}</small>`:''}</span>${SETA}</button>`;
const mBot=(t,sub,at,cls)=>`<button class="mnl ${cls||''}" ${at}><span class="mnt"><b>${t}</b>${sub?`<small>${sub}</small>`:''}</span>${SETA}</button>`;
const menuItens=()=>{const c=contaInfo(),P=k=>`data-a="menup" data-id="${k}"`;return [
 ['O seu Lumen',[mLin('cor','Aparência',noelOn()?'Natal, até 10 de janeiro':LOOK.mode==='auto'?'Seguindo o celular':LOOK.mode==='light'?'Branco':'Preto',P('cor')),
  mLin('regra',temRegra()?'Ajustar a regra':'Editar a rotina',temRegra()?esc(GRAUS[RG().grau][0])+', '+RG().ids.length+' práticas':'',`data-a="${temRegra()?'rgedit':'rotedit'}"`),
  temRegra()?mLin('sino','Lembretes','No calendário do celular','data-a="rgics"'):'',
  mLin('perfil','Perfil e país',(S.perfil.user?'@'+esc(S.perfil.user):'')+(S.perfil.pais?(S.perfil.user?' · ':'')+esc(paisNome(S.perfil.pais)):''),P('perfil')),mLin('idioma','Idioma',(D.LANG||'pt')==='es'?'Español':'Português',P('idioma'))]],
 ['O aplicativo',[c&&!instalado()?mLin('inst','Instalar no celular','O ícone na tela de início','data-a="lumen" data-id="instalar"'):'',mLin('conv','Convidar alguém','','data-a="convmenu"'),mLin('ajuda','Ajuda','',P('ajuda'))]],
 ['A sua conta',[ASSI().on||assPre(ASSI())?mLin('assina','Assinatura',ASSI().livre?'Cortesia':ASSI().ate>Date.now()?'Ativa até '+assDia(ASSI().ate):assPre(ASSI())?'Grátis até '+assDia(assPreDe(ASSI())-1):'',P('assina')):'',mLin('dados','Meus dados e privacidade','',P('dados')),c?mLin('conta','Conta','',P('conta')):'']]]};
const MPAG={cor:['Aparência',()=>lookHtml()],perfil:['Perfil e país',()=>perfilHtml()],idioma:['Idioma',()=>langHtml()],ajuda:['Ajuda',()=>ajudaHtml()],assina:['Assinatura',()=>assinaHtml()],
 dados:['Meus dados e privacidade',()=>`<p class="mnp">A confissão fica só neste celular. Orações, anotações e leituras ficam guardadas na sua conta, e os outros usuários não veem. O Lumen registra quando e por quanto tempo você usa o app.</p>${contaInfo()?mBot('Baixar uma cópia','Um arquivo com tudo o que é seu, menos a confissão','data-a="lumen" data-id="exportar"')+mBot('Importar dados','Trazer uma cópia que você baixou','data-a="lumen" data-id="importar"'):''}${mBot('Copiar meus dados','Para colar em outro lugar','data-a="export"')}<a class="mnl" href="privacidade.html" target="_blank" rel="noopener"><span class="mnt"><b>Política de privacidade</b></span>${SETA}</a>`],
 conta:['Conta',()=>{const c=contaInfo();return c?`<p class="mnp">Conectado como<br><b data-noi18n>${esc(c.email)}</b>${c.mod?' · moderador':''}</p><button class="mnl" data-a="lumen" data-id="sair"><span class="mnt"><b>Sair da conta</b></span></button>${c.mod?'':'<button class="apg-link" data-a="lumen" data-id="apagar">Apagar minha conta</button>'}`:''}]};
function menuPinta(dir){const m=$('#menu');if(!m||MENU===null)return;const pg=MPAG[MENU],c=m.querySelector('.mn-in'),y=c&&!dir?c.scrollTop:0,ms=mySaint();
 m.innerHTML=(pg?`<div class="mn-top"><button class="mn-b" data-a="menuv" aria-label="Voltar ao menu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.500 6 8.500 12l6 6"/></svg></button><h2 id="mnh">${pg[0]}</h2></div>`
  :`<div class="mn-top"><span class="mn-s" aria-hidden="true">${SP(ms||saint('fatima'))}</span><h2 id="mnh">${esc(S.perfil.nome||'Menu')}</h2><button class="mn-b" data-a="menux" aria-label="Fechar o menu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M6.500 6.500l11 11M17.500 6.500l-11 11"/></svg></button></div>`)
  +`<div class="mn-in ${dir||''} p-${MENU||'raiz'}">${pg?pg[1]():menuItens().map(([t,l])=>{l=l.filter(Boolean);return l.length?`<section><h3>${t}</h3>${l.join('')}</section>`:''}).join('')}</div>`;
 const n=m.querySelector('.mn-in');if(n)n.scrollTop=y}
function menuFora(v){['#app','#tabs'].forEach(q=>{const e=$(q);if(e)e.inert=v})}
function menuAbre(p){let m=$('#menu');if(!m){document.body.insertAdjacentHTML('beforeend','<div id="mnsc" data-a="menux"></div><div id="menu" role="dialog" aria-modal="true" aria-labelledby="mnh" tabindex="-1"></div>');m=$('#menu');void m.offsetWidth}
 MENU=p||'';m.inert=false;menuPinta();m.classList.add('on');$('#mnsc').classList.add('on');document.body.classList.add('mnon');menuFora(true);try{m.focus({preventScroll:true})}catch(e){}}
function menuFecha(){if(MENU===null)return;MENU=null;const m=$('#menu');m.classList.remove('on');m.inert=true;$('#mnsc').classList.remove('on');document.body.classList.remove('mnon');menuFora(false);const b=$('#mbtn');if(b)try{b.focus({preventScroll:true})}catch(e){}}
document.addEventListener('keydown',e=>{if(e.key!=='Escape'||MENU===null||SH)return;e.preventDefault();MENU?A.menuv():menuFecha()});
document.addEventListener('click',e=>{if(MENU!==null&&e.target.closest('#menu a[href^="#"]'))menuFecha()});

function langHtml(){const l=D.LANG||'pt';if(!window.LUMEN_ES)return `<div class="sec" id="idioma"><h3>Idioma</h3><div class="seg lang" role="group" aria-label="Idioma do app" data-noi18n><button class="on" aria-pressed="true" lang="pt">Português</button><button disabled aria-disabled="true" lang="es" style="opacity:.55">Español · em breve</button></div><p class="small" style="margin:8px 0 0">A versão em espanhol está sendo revisada com cuidado e chega em breve.</p></div>`;return `<div class="sec" id="idioma"><h3>Idioma</h3><div class="seg lang" role="group" aria-label="${l==='es'?'Idioma de la app':'Idioma do app'}" data-noi18n><button data-a="lang" data-id="pt" class="${l==='pt'?'on':''}" aria-pressed="${l==='pt'}" lang="pt">Português</button><button data-a="lang" data-id="es" class="${l==='es'?'on':''}" aria-pressed="${l==='es'}" lang="es">Español</button></div><p class="small" style="margin:8px 0 0">${l==='es'?'Toda la app y los libros que tengan versión en español cambian de idioma. Tus datos no cambian.':'O app inteiro e os livros que tiverem versão em português mudam de idioma. Seus dados não mudam.'}</p></div>`}
/* ----- recomendar o Lumen: o link já leva a prévia com a logo ----- */
const LUMEN_URL='https://lumencatolico.github.io/lumen/';
const conviteTxt=()=>['Oi! Quero te indicar o Lumen, um app católico para viver a fé no dia a dia: rezar com constância, se preparar para a confissão e estudar a fé.',
 'No app você encontra:\n• Uma regra de vida do seu tamanho, que o app monta com você\n• Terço guiado, Via-Sacra, novenas e orações\n• 120 santos, com a vida e a intercessão de cada um\n• Exame de consciência e preparação para a confissão\n• Uma biblioteca católica com leitor',
 ...(ASSI().on&&ASSI().vale?[]:['Já vem tudo liberado, inclusive a Confissão e a Biblioteca.']),
 'Abra o link, entre com a sua conta Google e pronto:'].join('\n\n');
const conviteSheet=()=>`<h2>Recomende o Lumen</h2><p class="small" style="margin:0 0 14px">Vai uma mensagem apresentando o app, com o link e a prévia da logo.</p><div class="convite">${navigator.share?`<button class="pri" data-a="convshare">${IC.enviar}Compartilhar</button>`:''}<button data-a="convzap">WhatsApp</button><button data-a="convcopy">Copiar convite</button><button data-a="convguia">Enviar o passo a passo (imagens)</button></div>`;
V.voce=()=>{const st=stats(),ms=mySaint(),have=medHave();
 const days=16*7,start=addD(agora(),-(days-1)-agora().getDay());
 const act={},add=(d,n)=>act[d]=(act[d]||0)+n;
 for(const k in S.rot.done)add(k,S.rot.done[k].length);S.ter.log.forEach(x=>add(x.d,2));S.med.log.forEach(x=>add(x.d,1));Object.values(S.esc.lidos).forEach(d=>add(d,1));(S.ter.via||[]).forEach(d=>add(d,2));
 const cells=[],tk=today();let d=new Date(start);for(let i=0;i<days+7;i++){const k=dkey(d);if(k>tk)break;const v=act[k]||0;cells.push(`<i class="${v>=5?'l3':v>=3?'l2':v>=1?'l1':''}" title="${esc(fmtD(k))}: ${v}"></i>`);d=addD(d,1)}
 return `<div class="prof">${SP(ms||saint('fatima'))}<div><h2 style="margin:0">${esc(S.perfil.nome||'Você')}</h2><p class="small" style="margin:2px 0 8px">${ms?'Devoção: '+esc(ms.n):'Ainda sem santo de devoção'}${S.perfil.desde?', desde '+esc(fmtD(S.perfil.desde)):''}</p><a href="#santos">${ms?'Trocar santo':'Escolher santo'}</a></div></div>
 <div class="sec"><div class="stats"><div><b class="${st.ter?'':'z'}">${st.ter}</b><span>terços</span></div><div><b class="${st.mx?'':'z'}">${st.mx}</b><span>maior sequência</span></div><div><b class="${st.med?'':'z'}">${st.med}</b><span>min meditados</span></div><div><b class="${st.caps?'':'z'}">${st.caps}</b><span>capítulos lidos</span></div><div><b>${st.lidos}</b><span>livros lidos</span></div><div><b>${st.conf}</b><span>confissões</span></div></div></div>
 <div class="sec"><h3>Constância</h3><p class="small">Cada quadrado é um dia: rotina, terço, meditação, Via-Sacra e leitura. Quanto mais escuro, mais você rezou.</p><div class="heat" role="img" aria-label="Atividade das últimas 16 semanas">${cells.join('')}</div></div>
 <div class="sec"><h3>Conquistas <span class="small">${have.size} de ${MEDALS.length}</span></h3><div class="medals">${MEDALS.map(([id,n,dsc,gl])=>`<div class="medal ${have.has(id)?'on':'off'}">${medalSvg(gl,have.has(id))}<b>${esc(n)}</b><br><span class="small">${esc(dsc)}</span></div>`).join('')}</div></div>`};

/* ----- biblioteca ----- */
const STL={quero:'Quero ler',lendo:'Lendo',estudando:'Estudando',relendo:'Relendo',pausado:'Pausado',consulta:'Consulta',lido:'Lido',abandonado:'Abandonado'};
/* livros do próprio app, em livros/ */
let PRE=null;
async function loadPre(){try{const r=await fetch('livros/index.json',{cache:'no-cache'});PRE=r.ok?await r.json():[]}catch(e){PRE=[]}if(!Array.isArray(PRE))PRE=[];syncLib();return PRE}
let libReady=false;
function syncLib(){if(!libReady||!PRE||!PRE.length||!S||!S.liv)return;let ch=false;PRE.forEach(p=>{let bk=S.liv.books.find(x=>x.pre===p.id)||S.liv.books.find(x=>!x.txt&&norm(x.tit)===norm(p.tit));
 if(!bk){bk={id:uidg(),tit:p.tit,aut:p.aut||'',tema:p.tema||'',st:'quero',cit:[],add:today()};S.liv.books.push(bk);ch=true}
 if(bk.pre!==p.id||!bk.txt||bk.capa!==(p.capa||null)){Object.assign(bk,{pre:p.id,txt:{id:'pre:'+p.id,name:p.tit},capa:p.capa||null});ch=true}});if(ch)save('liv')}
const libLocked=()=>!!(window.LUMEN&&window.LUMEN.libOk&&!window.LUMEN.libOk());
const preOf=b=>b&&b.pre&&PRE?PRE.find(x=>x.id===b.pre):null;
const cssUrl=u=>'url('+encodeURI(String(u)).replace(/[()'"]/g,c=>'%'+c.charCodeAt(0).toString(16))+')';
const capaBg=b=>b.capa?`${corDe(b)} ${cssUrl(b.capa)} center/cover`:corDe(b);
const CORES=['#7a1224','#1f3a5f','#2f5d3a','#5b3a1e','#3d2b55','#8a5a12','#24504f','#4a4a4a'];
const corDe=b=>(/^#[0-9a-f]{3,8}$/i.test(b.cor||'')?b.cor:'')||CORES[[...String(b.tit+b.aut)].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,0)%CORES.length];
const blob=id=>'_blob/'+encodeURIComponent(id);
let livFil='todos',LQ='',LS=lsGet('libsort')||'rec';
V.biblioteca=()=>{const q=norm(LQ.trim());let bs=S.liv.books.filter(b=>(livFil==='todos'||b.st===livFil)&&(!q||norm(b.tit+' '+b.aut+' '+(b.tema||'')).includes(q)));
 bs=bs.slice().sort(LS==='tit'?(a,b)=>a.tit.localeCompare(b.tit):(a,b)=>((b.pos&&b.pos.t)||0)-((a.pos&&a.pos.t)||0)||String(b.add).localeCompare(String(a.add)));
 const rd=S.liv.books.filter(b=>b.txt&&b.pos).sort((a,b)=>(b.pos.t||0)-(a.pos.t||0))[0];
 const lk=window.LUMEN&&window.LUMEN.lockHtml?window.LUMEN.lockHtml('biblioteca'):'';
 return `${lk}
 ${rd&&!lk?`<div class="card"><div class="row sp"><div><p class="small" style="margin:0">Continuar lendo</p><h3 style="margin:2px 0">${esc(rd.tit)}</h3><span class="small">${rd.pos.pg?'Página '+rd.pos.pg+', ':''}${esc(rd.pos.cht||'')}, ${Math.round((rd.pos.p||0)*100)}% do livro</span></div><button class="pri" data-a="read" data-id="${esc(rd.id)}">Abrir</button></div></div>`:''}
 ${S.liv.books.length>3?`<input class="search" type="search" placeholder="Buscar por título, autor ou tema" value="${esc(LQ)}" data-i="lq" aria-label="Buscar livro">`:''}
 ${S.liv.books.length?'':preHtml()}
 ${S.liv.books.length?`<div class="row sp" style="margin-bottom:12px"><div class="seg" style="margin:0">${[['todos','Todos'],...Object.entries(STL).filter(([k])=>k===livFil||S.liv.books.some(b=>b.st===k))].map(([k,v])=>`<button data-a="bfil" data-id="${k}" class="${livFil===k?'on':''}">${v} (${k==='todos'?S.liv.books.length:S.liv.books.filter(b=>b.st===k).length})</button>`).join('')}</div>
 <select data-c="lsort" style="width:auto" aria-label="Ordenar"><option value="rec" ${LS==='rec'?'selected':''}>Recentes</option><option value="tit" ${LS==='tit'?'selected':''}>Título</option></select></div>`:''}
 <div id="shelf">${shelfHtml(bs)}</div>
 ${S.liv.books.length?preHtml():''}
 <div class="atls">${atl('l','Escrituras','Um capítulo da Bíblia por dia',{h:'#escrituras'})}${atl('emaus','Citações','O que você guardou',{h:'#citacoes'})}</div>
 ${breveHtml()}
 ${seloFala('leitura','','mini')}
 ${D.LANG==='es'&&S.liv.books.some(b=>b.pre)?'<div class="card" style="margin-top:14px"><b>Libros en español: en revisión</b><p class="small" style="margin:4px 0 0">La versión en español de cada libro se abre cuando esté revisada. Por ahora, los libros se leen en portugués.</p></div>':''}
 <p class="small" style="margin-top:14px">A biblioteca do Lumen é a mesma para todos e cresce aos poucos. O seu progresso, os marcadores e as citações ficam na sua conta, e os outros usuários não veem.</p>`};
const preFora=p=>!!(p&&(p.fora||(p.ate&&today()>p.ate)));
const foraSheet=p=>()=>`<h2>${esc(p.tit)}</h2><p>${esc(p.motivo||'Este livro saiu da biblioteca do Lumen.')}</p>${p.link?`<div class="row"><a class="btn pri" href="${esc(p.link)}" target="_blank" rel="noopener">Ler no site do Vaticano</a></div>`:''}`;
const preHtml=()=>{if(!PRE)return '';const novos=PRE.filter(p=>!preFora(p)&&!S.liv.books.some(b=>b.pre===p.id));if(!novos.length)return '';
 return `<div class="card pre" style="margin-top:18px"><h3 style="margin:0 0 4px">Novos na biblioteca</h3><p class="small" style="margin:0 0 10px">${novos.length?'Revisados e com as páginas do livro original.':''}</p>
 ${novos.map(p=>`<div class="row" style="gap:14px;align-items:flex-start;margin-top:12px"><div class="cover" style="width:64px;flex:none;padding:0;background:${p.capa?'#5b3a1e '+cssUrl(p.capa)+' center/cover':'#7a1224'}"></div><div style="flex:1"><b>${esc(preVer(p,bookLang(null,p)).tit)}</b>${preLangs(p).length>1?` <span class="lgt">${preLangs(p).map(l=>LSG[l]||l).join(' · ')}</span>`:''}<br><span class="small">${esc(p.aut||'')}${p.paginas?', <span>'+p.paginas+' páginas</span>':''}${p.fonte?'. <span>'+esc(p.fonte)+'</span>':''}</span><br><button class="pri" style="margin-top:8px" data-a="padd" data-id="${esc(p.id)}">Colocar na estante</button></div></div>`).join('')}</div>`};
/* livros que ainda vão chegar: só capa, nome e uma linha sobre cada um. Quando o livro entra no index.json com o mesmo id, ele sai daqui sozinho. */
const BREVE=[
 ["biblia-sagrada","Bíblia Sagrada","","A Palavra de Deus, do Gênesis ao Apocalipse."],
 ["didaque","Didaqué","Doutrina dos Doze Apóstolos","Um dos escritos cristãos mais antigos fora da Bíblia: o caminho da vida, o batismo e a Eucaristia."],
 ["cartas-de-santo-inacio-de-antioquia","Cartas","Santo Inácio de Antioquia","Sete cartas escritas a caminho do martírio."],
 ["carta-a-diogneto","Carta a Diogneto","Autor desconhecido","Como os primeiros cristãos viviam no meio do mundo."],
 ["regra-de-sao-bento","Regra de São Bento","São Bento","A regra que formou os mosteiros do Ocidente: oração, trabalho e vida em comum."],
 ["imitacao-de-cristo","Imitação de Cristo","Tomás de Kempis","Conselhos curtos e diretos para a vida interior."],
 ["exercicios-espirituais","Exercícios Espirituais","Santo Inácio de Loyola","Um método de oração para ordenar a vida e escolher bem diante de Deus."],
 ["o-combate-espiritual","O Combate Espiritual","Lourenço Scupoli","Como lutar contra os próprios defeitos confiando em Deus."],
 ["filoteia","Filoteia","São Francisco de Sales","Introdução à vida devota: a santidade para quem vive no mundo."],
 ["a-pratica-do-amor-a-jesus-cristo","A Prática do Amor a Jesus Cristo","Santo Afonso de Ligório","O hino da caridade de São Paulo, vivido passo a passo."],
 ["tratado-da-verdadeira-devocao","Tratado da Verdadeira Devoção à Santíssima Virgem","São Luís Maria Grignion de Montfort","A consagração a Jesus pelas mãos de Maria."],
 ["as-glorias-de-maria","As Glórias de Maria","Santo Afonso de Ligório","Meditações sobre a Salve Rainha e as virtudes de Nossa Senhora."],
 ["caminho-de-perfeicao","Caminho de Perfeição","Santa Teresa de Ávila","Santa Teresa ensina a rezar, com um comentário ao Pai-Nosso."],
 ["castelo-interior","Castelo Interior","Santa Teresa de Ávila","A alma como um castelo de sete moradas, com Deus no centro."],
 ["subida-do-monte-carmelo","Subida do Monte Carmelo","São João da Cruz","O desapego que leva a alma à união com Deus."],
 ["noite-escura","Noite Escura","São João da Cruz","O que Deus faz na alma quando a oração parece seca."],
 ["historia-de-uma-alma","História de uma Alma","Santa Teresinha do Menino Jesus","A autobiografia de Santa Teresinha e o seu pequeno caminho."],
 ["o-dialogo","O Diálogo","Santa Catarina de Sena","A conversa da alma com Deus Pai sobre a misericórdia e a verdade."],
 ["florinhas-de-sao-francisco","Florinhas de São Francisco","Autor anônimo","Histórias de São Francisco e dos seus primeiros companheiros."],
 ["ortodoxia","Ortodoxia","G. K. Chesterton","Como Chesterton descobriu, com humor, que a fé cristã explicava o mundo."]
].map(([id,tit,aut,d])=>({id,tit,aut,d,capa:'livros/breve/'+id+'.jpg'}));
const breveLista=()=>BREVE.filter(x=>!(PRE||[]).some(p=>p.id===x.id));
const CADEADO='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
const breveHtml=()=>{const l=breveLista();if(!l.length)return '';
 return `<section class="brv" aria-labelledby="brvt"><h3 id="brvt">Chegando em breve</h3><p class="small">${l.length} livros em preparo.</p>
 <div class="brvg">${l.map(x=>`<button class="brvb" data-a="breve" data-id="${esc(x.id)}" aria-label="${esc(x.tit)}${x.aut?', '+esc(x.aut):''}, em breve"><img src="${esc(x.capa)}" alt="" width="400" height="600" loading="lazy" decoding="async"><span class="brvc">${CADEADO}</span></button>`).join('')}</div></section>`};
const breveSheet=x=>()=>`<div class="row" style="align-items:flex-start;gap:16px;flex-wrap:nowrap"><img class="brvi" src="${esc(x.capa)}" alt="" width="400" height="600"><div style="flex:1"><h2 style="margin:0">${esc(x.tit)}</h2>${x.aut?`<p class="small">${esc(x.aut)}</p>`:''}<p>${esc(x.d)}</p></div></div><p class="brvn">${CADEADO}<span>Este livro ainda está em preparo. Quando ficar pronto, ele abre aqui na biblioteca.</span></p>`;
const shelfHtml=bs=>bs.length?`<div class="shelf">${bs.map(b=>{const l=b.txt&&b.pre&&libLocked()?'Trancado':STL[b.st]||(!b.txt&&b.asset?'PDF':'');return `<div class="bk"><button class="book" data-a="bopen" data-id="${esc(b.id)}" aria-label="${esc(b.tit)}${l?', '+esc(l):''}"><div class="cover ${b.capa?'img':''}" style="background:${capaBg(b)}">${l?`<span class="bs"><span>${esc(l)}</span></span>`:''}<span class="bt">${b.capa?'':esc(b.tit)}</span><span class="ba">${b.capa?'':esc(b.aut)}</span>${b.pos?`<span class="pg"><i style="width:${Math.round((b.pos.p||0)*100)}%"></i></span>`:''}</div></button><button class="bfi" data-a="binfo" data-id="${esc(b.id)}">${b.txt?'Ficha':'Ficha · sem texto'}</button></div>`}).join('')}</div>`:`<p class="empty">${S.liv.books.length?'Nenhum livro com esse filtro.':'Sua estante ainda está vazia.'}</p>`;
let upBusy=false,upMsg='';
const newBookSheet=()=>`<h2>Novo livro</h2><div class="grid2"><input id="bt" placeholder="Título" aria-label="Título"><input id="ba" placeholder="Autor" aria-label="Autor"><input id="bm" placeholder="Tema (ex.: Filosofia)" aria-label="Tema"><select id="bs" aria-label="Situação">${Object.entries(STL).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></div>
 <p class="small" style="margin-top:14px">${assets?'Arquivo: PDF com texto (até 20 MB), TXT ou MD. Ou cole um link https.':'O envio de arquivos não está disponível nesta visualização; você pode colar um link https.'}</p>
 <div class="grid2">${assets?'<input id="bf" type="file" accept="application/pdf,.pdf,.txt,.md,text/plain,text/markdown" aria-label="Arquivo">':''}<input id="bu" placeholder="https://… (opcional)" aria-label="Link"></div>
 ${upMsg?`<p class="small" style="color:var(--red)">${esc(upMsg)}</p>`:''}<div class="row" style="margin-top:14px"><button class="pri" data-a="badd" ${upBusy?'disabled':''}>${upBusy?'Enviando…':'Guardar na estante'}</button></div>`;
let CONV=null,CONVERR='';
const bookSheet=id=>()=>{const b=S.liv.books.find(x=>x.id===id);if(!b)return '<p class="empty">Livro removido.</p>';
 return `<div class="row" style="align-items:flex-start;gap:16px"><div class="cover" style="width:92px;background:${capaBg(b)}"><span class="bs"></span><span class="bt" style="font-size:15px">${b.capa?'':esc(b.tit)}</span><span class="ba"></span></div><div style="flex:1"><h2 style="margin:0">${esc(b.tit)}</h2><p class="small">${esc(b.aut)}${b.tema?', '+esc(b.tema):''}</p>
 <select data-c="bst" data-id="${esc(b.id)}" style="width:auto" aria-label="Situação">${Object.entries(STL).map(([k,v])=>`<option value="${k}" ${b.st===k?'selected':''}>${v}</option>`).join('')}</select>
 ${b.capa?'':`<div class="row" style="gap:6px;margin-top:10px" aria-label="Cor da capa">${CORES.map(c=>`<button data-a="bcor" data-id="${esc(b.id)}" data-c2="${c}" style="min-height:26px;width:26px;padding:0;border-radius:50%;background:${c};border:${corDe(b)===c?'3px solid var(--gold)':'1px solid var(--line)'}" aria-label="Cor"></button>`).join('')}</div>`}</div></div>
 <div class="row" style="margin:16px 0">${b.txt?`<button class="pri" data-a="read" data-id="${esc(b.id)}">Ler no Lumen</button>`:''}
 ${!b.txt&&b.asset?`<button class="pri" data-a="conv" data-id="${esc(b.id)}" ${CONV?'disabled':''}>Transformar em livro</button>`:''}
 ${b.asset?`<a href="${blob(b.asset.id)}" target="_blank" rel="noopener">Abrir arquivo original</a>`:''}${httpsOk(b.url)?`<a href="${esc(b.url)}" target="_blank" rel="noopener">Abrir link</a>`:''}</div>
 ${CONV&&CONV.id===b.id?`<p class="small">${esc(CONV.msg)}</p><div class="bar"><i style="width:${Math.round(CONV.p*100)}%"></i></div>`:''}
 ${CONVERR&&!CONV?`<p class="small" style="color:var(--red)">${esc(CONVERR)}</p>`:''}
 ${!b.asset&&!b.txt?`<p class="small">Este livro ainda não tem o texto no Lumen.</p>`:''}
 ${(()=>{const p=preOf(b);if(!p)return '';const rv=p.rev||[];const pv=preVer(p,bookLang(b,p));return `<p class="small"><span>Edição do Lumen${p.paginas?': '+p.paginas+' páginas do original':''}.</span>${pv.fonte?' <span data-noi18n>'+esc(pv.fonte).replace(/\.$/,'')+'.</span>':''}</p>${rv.length?(()=>{const tot=rv.reduce((a,r)=>a+(r.n||1),0);return `<details class="rv"><summary>Revisão: ${tot} ${tot>1?'correções':'correção'}${p.ortografia==='nova'?', com a grafia atualizada':''}</summary>${rv.map(r=>`<p class="small" style="margin:6px 0"><s>${esc(r.de)}</s> → <b>${esc(r.para)}</b>${r.n>1?` <span style="opacity:.7">×${r.n}</span>`:''}${r.pag?` <span style="opacity:.7">(p. ${r.pag})</span>`:''}</p>`).join('')}<p class="small">As palavras do autor e da tradução não foram reescritas: só a grafia foi atualizada e os erros de digitalização corrigidos.</p></details>`})():''}`})()}
 ${b.min?`<p class="small">${b.min} min de leitura no Lumen${(b.marks||[]).length?', '+b.marks.length+' marcadores':''}.</p>`:''}
 <h3>Anotações</h3><textarea data-i="bnota" data-id="${esc(b.id)}" placeholder="Ideias, resumo, perguntas…" aria-label="Anotações">${esc(b.notas||'')}</textarea>
 <h3 style="margin-top:16px">Citações (${(b.cit||[]).length})</h3>${(b.cit||[]).map((c,i)=>`<div class="it"><p class="quote">${esc(c)}</p><button style="margin-top:6px" data-a="bcdel" data-id="${esc(b.id)}" data-n="${i}">Remover</button></div>`).join('')}
 <div class="row" style="margin-top:8px"><input id="bc" style="flex:1 1 220px;width:auto" placeholder="Trecho marcante" aria-label="Nova citação"><button data-a="bcadd" data-id="${esc(b.id)}">Guardar</button></div>
 <div class="row" style="margin-top:18px">${b.pre?'':`<button data-a="bdel" data-id="${esc(b.id)}">Remover da estante</button>`}</div>`};

let CQ='';
V.citacoes=()=>{const q=norm(CQ.trim()),all=[];S.liv.books.forEach(b=>(b.cit||[]).forEach((c,i)=>all.push({b,c,i})));const f=all.filter(x=>!q||norm(x.c+' '+x.b.tit+' '+x.b.aut).includes(q));const fl=falasSalvas();
 return `${fl.length?`<div class="sec"><h3>Frases do Lumen guardadas</h3>${fl.map(x=>`<div class="fsalva"><p class="quote">${esc(preenche(x.t)||x.t)}</p><p class="small" style="margin:4px 0 0">${esc(FALA_M[x.k]||'')} · ${esc(fmtD(x.d))} <button class="lnk" data-a="falarm" data-id="${esc(x.t)}">Tirar</button></p></div>`).join('')}</div>`:''}<p class="small">Todas as citações que você guardou, de todos os livros.</p>${all.length>4?`<input class="search" type="search" placeholder="Buscar nas citações" value="${esc(CQ)}" data-i="cq" aria-label="Buscar citação">`:''}<div id="cil">${f.map(x=>`<div class="sec"><p class="quote">${esc(x.c)}</p><p class="small" style="margin:6px 0 0">${esc(x.b.tit)}${x.b.aut?', '+esc(x.b.aut):''}</p><div class="row" style="margin-top:6px"><button data-a="cicopy" data-id="${esc(x.b.id)}" data-n="${x.i}">Copiar</button></div></div>`).join('')||`<p class="empty">${all.length?'Nenhuma citação com esse termo.':'Selecione um trecho no leitor e toque em Guardar citação.'}</p>`}</div>`};

/* ----- conversão de PDF em livro ----- */
async function pdfToBook(buf,onp){
 const pdfjs=await import(new URL('lib/pdf.js',location.href).href);
 pdfjs.GlobalWorkerOptions.workerSrc=new URL('lib/pdf.worker.js',location.href).href;
 const doc=await pdfjs.getDocument({data:buf}).promise,N=doc.numPages,pages=[];let chars=0;
 for(let p=1;p<=N;p++){const pg=await doc.getPage(p),tc=await pg.getTextContent(),lines=[];let cl=null;
  for(const it of tc.items){if(typeof it.str!=='string')continue;const y=it.transform[5],x=it.transform[4],h=Math.abs(it.transform[3])||it.height||10;
   if(!cl||Math.abs(cl.y-y)>h*.6){cl={y,x,h,s:''};lines.push(cl)}cl.s+=it.str;if(it.hasEOL)cl=null}
  const L=lines.map(l=>({...l,s:l.s.replace(/\s+/g,' ').trim()})).filter(l=>l.s);chars+=L.reduce((a,l)=>a+l.s.length,0);pages.push(L);
  if(p%3===0||p===N)onp(p/N,'Lendo página '+p+' de '+N);pg.cleanup&&pg.cleanup()}
 if(chars<N*40)throw new Error('scanned');
 const nk=s=>s.toLowerCase().replace(/\d+/g,'#').trim(),cnt={};
 const edge=L=>{if(!L.length)return [];let a=L[0],b=L[0];L.forEach(l=>{if(l.y>a.y)a=l;if(l.y<b.y)b=l});return [a,b]};
 pages.forEach(L=>{const seen=new Set();edge(L).forEach(l=>{const k=nk(l.s);if(!seen.has(k)){seen.add(k);cnt[k]=(cnt[k]||0)+1}})});
 const rep=new Set(Object.keys(cnt).filter(k=>cnt[k]>=Math.max(3,N*.3)&&k.length<55));
 const out=[];let para='';const flush=()=>{if(para.trim())out.push(para.trim());para=''};
 const allH=pages.flat().map(l=>l.h).sort((a,b)=>a-b),medH=allH[Math.floor(allH.length/2)]||10;
 const isHead=s=>s.length<70&&(/^(cap[ií]tulo|livro|parte|chapter|pr[oó]logo|introdu[çc][ãa]o|pref[áa]cio|ep[ií]logo)\b/i.test(s)||(/[A-ZÀ-Ý]/.test(s)&&s===s.toUpperCase()&&/[A-ZÀ-Ý]{3}/.test(s)));
 pages.forEach(L0=>{const E=edge(L0);const L=L0.filter(l=>!(E.includes(l)&&rep.has(nk(l.s)))&&!/^\d{1,4}$/.test(l.s));
  const gaps=[];for(let i=1;i<L.length;i++){const g=L[i-1].y-L[i].y;if(g>0)gaps.push(g)}gaps.sort((a,b)=>a-b);const mg=gaps[Math.floor(gaps.length/2)]||medH*1.3;
  const minX=Math.min(...L.map(l=>l.x));
  L.forEach((l,i)=>{const g=i?L[i-1].y-l.y:0;
   if(isHead(l.s)&&(g>mg*1.3||i===0)||l.h>medH*1.35&&l.s.length<80){flush();out.push('# '+l.s);return}
   if(g>mg*1.45||g<0||(l.x-minX)>l.h*1.2&&para)flush();
   if(para.endsWith('-')&&/^[a-zà-ÿ]/.test(l.s))para=para.slice(0,-1)+l.s;else para+=(para?' ':'')+l.s});
  const ln=L.map(l=>l.s.length).sort((a,b)=>a-b),ml=ln[Math.floor(ln.length*.75)]||60,lst=L[L.length-1];if(lst&&/[.!?:»”"]$/.test(para)&&lst.s.length<ml*.8)flush()});
 flush();
 const md=[];out.forEach(x=>{if(x.startsWith('# ')&&md.length&&md[md.length-1].startsWith('# '))md[md.length-1]+=': '+x.slice(2);else md.push(x)});
 return md.join('\n\n');
}
function parseBook(text){
 const chs=[];let c=null,carry='';
 for(const b0 of text.replace(/\r/g,'').split(/\n\s*\n/)){let b=b0.trim();if(!b)continue;
  const lead=b.match(/^((?:⟦\d+⟧\s*)+)(?=#)/);if(lead){carry+=lead[1].replace(/\s+/g,'');b=b.slice(lead[0].length)}
  if(/^# /.test(b)){c={t:b.slice(2).trim(),p:[]};chs.push(c);continue}
  if(!c){c={t:'Início',p:[]};chs.push(c)}
  if(/^## /.test(b))c.p.push({h:b.slice(3).trim()});
  else if(/^> /.test(b)){c.p.push({q:carry+b.replace(/^> /gm,'').replace(/\n/g,' ')});carry=''}
  else{c.p.push(carry+b.replace(/\n/g,' '));carry=''}}
 const res=[];chs.forEach(ch=>{
  const hs=ch.p.filter(x=>x&&x.h!==undefined).length;
  if(!ch.p.length&&res.length&&!res[res.length-1].g){res[res.length-1].p.push({h:ch.t});return}
  if(hs>=3&&ch.p.length>30){ // divide pelos subcapítulos (ex.: Livro I → capítulos 1, 2, 3…)
   let intro=[],cur=null,firstP=true;
   for(const x of ch.p){if(x&&x.h!==undefined){if(cur)res.push(cur);cur={t:x.h,g:ch.t,p:[],open:firstP?intro:null};firstP=false}else if(cur)cur.p.push(x);else intro.push(x)}
   if(cur)res.push(cur);return}
  if(ch.p.length>60){for(let i=0;i<ch.p.length;i+=40)res.push({t:ch.t+(i?' (continuação)':''),p:ch.p.slice(i,i+40)})}else res.push(ch)});
 return res.length?res:[{t:'Livro',p:['(vazio)']}];
}
const TXT={},NOTES={};
const LN={pt:'Português',es:'Español'},LSG={pt:'PT',es:'ES'};
const preBase=p=>p.lang||'pt',preLangs=p=>[preBase(p)].concat(Object.keys(p.vers||{}).filter(l=>l!==preBase(p)));
const preVer=(p,l)=>!p||!l||l===preBase(p)||!(p.vers&&p.vers[l])?p:Object.assign({},p,p.vers[l],{vers:p.vers,lang:p.lang});
function bookLang(b,p){const w=(b&&b.lg)||D.LANG||'pt';return p&&preLangs(p).includes(w)?w:preBase(p||{})}
const preKey=(b,p)=>{const l=bookLang(b,p);return l===preBase(p)?b.pre:b.pre+'@'+l};
async function loadNotes(b){if(!b||!b.pre)return null;const P=PRE||await loadPre(),p0=P.find(x=>x.id===b.pre);if(!p0)return null;const k=preKey(b,p0),p=preVer(p0,bookLang(b,p0));if(NOTES[k])return NOTES[k];if(!p.notas)return null;try{const r=await fetch(p.notas);if(r.ok)NOTES[k]=await r.json()}catch(e){}return NOTES[k]||null}
async function loadText(id){if(TXT[id])return TXT[id];if(String(id).startsWith('pre:')){const P=PRE||await loadPre(),[pid,pl]=id.slice(4).split('@'),p=preVer(P.find(x=>x.id===pid),pl);if(!p)throw new Error('pre');const fs=p.partes||[p.arquivo];let t='';for(const f of fs){const r=await fetch(f);if(!r.ok)throw new Error('http '+r.status);t+=(t?'\n\n':'')+await r.text()}TXT[id]=t;return t}const r=await fetch(blob(id));if(!r.ok)throw new Error('http '+r.status);const t=await r.text();TXT[id]=t;return t}
async function convertBook(id){
 const b=S.liv.books.find(x=>x.id===id);if(!b||!b.asset||CONV)return;
 CONVERR='';CONV={id,p:0,msg:'Baixando o arquivo…'};refreshSheet();
 try{const r=await fetch(blob(b.asset.id));if(!r.ok)throw new Error('download');const buf=await r.arrayBuffer();
  const md=await pdfToBook(buf,(p,m)=>{CONV.p=p*.9;CONV.msg=m;refreshSheet()});
  CONV.msg='Guardando o livro…';refreshSheet();
  const up=await assets.upload(new Blob([md],{type:'text/markdown'}));
  b.txt={id:up.id,name:(b.tit||'livro')+'.md'};TXT[up.id]=md;save('liv');CONV=null;refreshSheet();toast('Livro pronto para ler');burst();
 }catch(e){CONVERR=e&&e.message==='scanned'?'Este PDF é feito de imagens de páginas (escaneado). Ele não pode ser lido aqui.':'Não foi possível transformar este PDF. Tente de novo ou envie outro arquivo.';CONV=null;refreshSheet()}
}

/* ----- leitor ----- */
let R=null;const RP=Object.assign({fs:20,theme:'auto',font:'serif'},lsGet('reader')||{});if(!RP.v){if(RP.theme==='')RP.theme='auto';RP.v=2}if(!RP.mod)RP.mod='simples';
async function openReader(id,jump){
 const b=S.liv.books.find(x=>x.id===id);if(!b||!b.txt)return;closeSheet();
 if(b.pre){if(!PRE)await loadPre();const pf=(PRE||[]).find(x=>x.id===b.pre);if(preFora(pf)){openSheet(foraSheet(pf));return}}
 if(b.pre&&libLocked()){toast('Este livro abre quando o seu acesso for liberado.');if(location.hash!=='#biblioteca')location.hash='#biblioteca';return}
 const el=$('#reader');el.className=rTheme();el.innerHTML='<div class="page"><p>Abrindo o livro…</p></div>';document.body.classList.add('rd');document.body.style.overflow='hidden';
 try{if(b.pre&&!PRE)await loadPre();const p0=b.pre&&(PRE||[]).find(x=>x.id===b.pre),t=await loadText(p0?'pre:'+preKey(b,p0):b.txt.id),nt=await loadNotes(b);R={id,notes:nt||{},chs:parseBook(t),ch:(b.pos&&b.pos.ch)||0,t0:Date.now(),hasPg:/⟦\d+⟧/.test(t)};let y0=(b.pos&&b.pos.y)||0;if(jump){const j=R.chs.findIndex(x=>(x.g||'').startsWith('Livro '+jump.L+':')&&String(x.t).startsWith(jump.c+'.'));if(j>=0){R.ch=j;y0=0}}R.ch=Math.min(R.ch,R.chs.length-1);renderReader(y0)}
 catch(e){el.innerHTML='<div class="rbar"><button data-a="rclose">Voltar</button></div><div class="page"><p>Não foi possível abrir o texto deste livro. Verifique a conexão e tente de novo.</p></div>'}
}
function renderReader(y){A.fnx();
 const b=S.liv.books.find(x=>x.id===R.id),c=R.chs[R.ch],el=$('#reader');el.className=rTheme();let first=true;
 const mk=(b.marks||[]).some(m=>m.ch===R.ch);
 el.innerHTML=`<div class="rprog" id="rpg"></div><div class="rbar"><button data-a="rclose">Voltar</button><span class="tt">${esc(c.g?chTitle(c):b.tit+', '+(R.ch+1)+' de '+R.chs.length)}</span>${R.hasPg?'<span class="rpn" id="rpgn"></span>':''}<button data-a="rtoc">Sumário</button><button data-a="raa" aria-label="Aparência e ferramentas">Aa</button></div>
 <article class="page ${RP.font==='sans'?'sans':''} ${RP.mod==='simples'?'simples':''} ${R.dir>0?'turn-n':R.dir<0?'turn-p':''}" style="--fs:${RP.fs}px;--lh:${RP.lh==='a'?'1.9':'1.65'}">${mk?'<span class="mk" aria-label="Capítulo com marcador"></span>':''}${c.g?(c.open?`<header class="opening"><p class="gt">${inl(c.g.split(':')[0])}</p>${c.g.includes(':')?`<p class="gs">${inl(c.g.split(':').slice(1).join(':').trim())}</p>`:''}${c.open.map(x=>typeof x==='string'?`<p class="gi">${inl(x)}</p>`:x.q!==undefined?`<p class="q">${inl(x.q)}</p>`:'').join('')}<div class="orn" aria-hidden="true">✦ ✦ ✦</div></header>`:`<p class="grp">${inl(c.g)}</p>`):''}<h2>${inl(c.t)}</h2>${c.g?'':'<div class="orn" aria-hidden="true">✦ ✦ ✦</div>'}${c.p.map((p,i)=>{if(p&&p.h!==undefined){first=true;return `<h3>${inl(p.h)}</h3>`}if(p&&p.q!==undefined)return `<p class="q" data-i="${i}">${inl(p.q)}</p>`;const it=/^(⟦\d+⟧\s?)?\*/.test(p),h=`<p class="${first&&!it?'first':''}" data-i="${i}">${inl(p)}</p>`;if(!it)first=false;return h}).join('')}</article>
 <div class="rnav">${R.ch>0?`<button data-a="rch" data-id="${R.ch-1}">Capítulo anterior</button>`:'<span></span>'}${R.ch<R.chs.length-1?`<button data-a="rch" data-id="${R.ch+1}">Próximo capítulo</button>`:`<button data-a="rfim">Terminei o livro</button>`}</div>`;
 requestAnimationFrame(()=>{R.dir=0;el.scrollTop=y?y*(el.scrollHeight-el.clientHeight):0;if(R.goPg){const t=$('#pg'+R.goPg);if(t)el.scrollTop+=t.getBoundingClientRect().top-90;R.goPg=0}if(R.goI!==undefined){const t=el.querySelector('[data-i="'+R.goI+'"]');if(t){el.scrollTop+=t.getBoundingClientRect().top-110;t.classList.add('hit')}R.goI=undefined}rProg()});
}
let rposT=null;
const chTitle=c=>unpg((c.g?c.g.split(':')[0]+' · ':'')+c.t);
function rFrac(){const el=$('#reader');return el.scrollHeight>el.clientHeight?el.scrollTop/(el.scrollHeight-el.clientHeight):1}
function curPg(){let pg=0;const rd=$('#reader'),end=rd.scrollTop+rd.clientHeight>=rd.scrollHeight-4;for(const e of document.querySelectorAll('#reader .pn')){if(e.getBoundingClientRect().top<(end?innerHeight-60:140))pg=+e.dataset.p;else break}
 if(!pg)for(let i=R.ch-1;i>=0&&!pg;i--){const m=chPgs(R.chs[i]).match(/⟦(\d+)⟧/g);if(m)pg=+m[m.length-1].slice(1,-1)}return pg}
function rProg(now){if(!R)return;const f=rFrac(),g=$('#rpg');if(g)g.style.transform='scaleX('+f.toFixed(4)+')';const pg=R.hasPg?curPg():0,pe=$('#rpgn');if(pe)pe.textContent=pg?'p. '+pg:'';
 const rid=R.id,rch=R.ch,cht=chTitle(R.chs[R.ch]).slice(0,80),n=R.chs.length;
 clearTimeout(rposT);rposT=setTimeout(()=>{const b=S.liv.books.find(x=>x.id===rid);if(!b)return;b.pos={ch:rch,y:+f.toFixed(3),cht,p:+((rch+f)/n).toFixed(3),t:Date.now()};b.mx=Math.max(b.mx||0,b.pos.p);if(pg)b.pos.pg=pg;if(b.st==='quero')b.st='lendo';save('liv')},now?0:1500)}
function closeReader(){if(!R)return;rProg(true);const mins=Math.round((Date.now()-R.t0)/60000),b=S.liv.books.find(x=>x.id===R.id);
 if(b&&mins>=1){b.min=(b.min||0)+Math.min(mins,240);const ld=S.liv.dias=S.liv.dias||{};ld[today()]=1;const ks=Object.keys(ld).sort();ks.slice(0,Math.max(0,ks.length-120)).forEach(k=>delete ld[k]);save('liv')}if(mins>=3)autoHabit(RE.estudo,'leitura no Lumen');
 R=null;RS=null;A.fnx();$('#reader').innerHTML='';document.body.classList.remove('rd');document.body.style.overflow='';const sb=$('.selbar');if(sb)sb.remove();setTimeout(render,0)}
const aaSheet=()=>{const b=S.liv.books.find(x=>x.id===R.id),p0=b.pre&&(PRE||[]).find(x=>x.id===b.pre),ls=p0?preLangs(p0):[],cl=p0?bookLang(b,p0):'',mkd=(b.marks||[]).some(m=>m.ch===R.ch);
 const TH=[['auto','Automático','#fffdf9','#151213'],['','Claro','#fffdf9'],['sepia','Sépia','#f4ecd8'],['noite','Noite','#151213']];
 const TS=[['branco','Branco','#ffffff'],['preto','Preto','#000000']],simp=RP.mod==='simples',tsel=RP.ths||(appDark()?'preto':'branco');
 return `<h2>Leitura</h2>
 <div class="aa-row"><span class="aa-l">Modelo</span><div class="aa-two" role="radiogroup" aria-label="Modelo de leitura">${[['ornado','Ornado'],['simples','Simples']].map(([k,n])=>`<button role="radio" aria-checked="${(RP.mod||'simples')===k}" data-a="rmod" data-id="${k}" class="${(RP.mod||'simples')===k?'on':''}">${n}</button>`).join('')}</div></div>
 <div class="aa-row"><span class="aa-l">Tamanho</span><div class="aa-sz"><button data-a="rfs" data-id="-1" aria-label="Letra menor"><span style="font-size:15px">A</span></button><b aria-live="polite">${RP.fs}</b><button data-a="rfs" data-id="1" aria-label="Letra maior"><span style="font-size:23px">A</span></button></div></div>
 <div class="aa-row"><span class="aa-l">Letra</span><div class="aa-two" role="radiogroup" aria-label="Letra">${[['serif','Clássica','EB Garamond,Georgia,serif'],['sans','Moderna','Figtree,sans-serif']].map(([k,n,f])=>`<button role="radio" aria-checked="${RP.font===k}" data-a="rfont" data-id="${k}" class="${RP.font===k?'on':''}" style="font-family:${f}">${n}</button>`).join('')}</div></div>
 <div class="aa-row"><span class="aa-l">Linhas</span><div class="aa-two" role="radiogroup" aria-label="Espaço entre linhas">${[['n','Normal'],['a','Mais espaço']].map(([k,n])=>`<button role="radio" aria-checked="${(RP.lh||'n')===k}" data-a="rlh" data-id="${k}" class="${(RP.lh||'n')===k?'on':''}">${n}</button>`).join('')}</div></div>
 <div class="aa-row col"><span class="aa-l">Fundo</span><div class="aa-th" role="radiogroup" aria-label="Fundo da página">${simp?TS.map(([k,n,c1])=>`<button role="radio" aria-checked="${tsel===k}" data-a="rths" data-id="${k}" class="${tsel===k?'on':''}"><i style="background:${c1};border:1px solid rgba(128,128,128,.45)"></i>${n}</button>`).join(''):TH.map(([k,n,c1,c2])=>`<button role="radio" aria-checked="${RP.theme===k}" data-a="rth" data-id="${k}" class="${RP.theme===k?'on':''}"><i style="background:${c2?`linear-gradient(135deg,${c1} 50%,${c2} 50%)`:c1}"></i>${n}</button>`).join('')}</div></div>
 ${p0?`<div class="aa-row"><span class="aa-l">Idioma</span><div class="aa-two" data-noi18n>${ls.map(l=>`<button data-a="rlang" data-id="${l}" class="${l===cl?'on':''}" aria-pressed="${l===cl}" lang="${l}">${LN[l]||l}</button>`).join('')}${ls.includes('es')?'':`<button disabled aria-disabled="true" lang="es" title="${D.LANG==='es'?'En revisión':'Em revisão'}" style="opacity:.55">Español · ${D.LANG==='es'?'en revisión':'em revisão'}</button>`}</div></div>`:''}
 <h2 style="margin-top:18px">Estudo</h2>
 <div class="aa-list"><button data-a="rmark">${mkd?'Atualizar o marcador':'Marcar esta página'}</button>
 <button data-a="rinfo">Ficha do livro, anotações e citações</button>
 ${sample?`<button data-a="rai" data-id="resumo">Resumir o capítulo</button><button data-a="rai" data-id="perguntas">Perguntas de estudo</button>`:''}</div>
 <p class="small" style="margin-top:12px">Dica: selecione um trecho para guardar como citação${sample?' ou pedir explicação':''}.</p>`};
let RS=null;
const tocSheet=()=>{const b=S.liv.books.find(x=>x.id===R.id),mk=b.marks||[];
 const groups=[];R.chs.forEach((c,i)=>{const g=c.g||'';const last=groups[groups.length-1];if(g&&last&&last.g===g)last.items.push(i);else groups.push({g,items:[i]})});
 const row=i=>`<div class="chn" data-a="rch" data-id="${i}" style="cursor:pointer;${i===R.ch?'color:var(--red);font-weight:700':''}">${esc(unpg(R.chs[i].t))}</div>`;
 return `<h2>Sumário</h2>
 <div class="row" style="margin-bottom:10px"><input id="rsq" type="search" placeholder="Buscar no livro" aria-label="Buscar no livro" value="${esc(RS?RS.q:'')}" style="flex:1 1 160px;width:auto"><button data-a="rsrch">Buscar</button></div>
 ${RS?`<div class="rsres">${RS.r.length?RS.r.map(x=>`<div class="chn" data-a="rsgo" data-id="${x.i}" data-n="${x.j}" style="cursor:pointer"><b>${esc(x.t)}</b><br><span class="small">…${esc(x.s)}…</span></div>`).join(''):'<p class="small">Nada encontrado.</p>'}${RS.more?`<p class="small">Mostrando os primeiros ${RS.r.length} resultados.</p>`:''}</div>`:''}
 ${R.hasPg?`<div class="row" style="margin:6px 0 14px"><input id="gopg" type="number" inputmode="numeric" min="1" placeholder="Número da página" aria-label="Ir para a página" style="flex:1 1 160px;width:auto"><button class="pri" data-a="rpg">Ir para a página</button></div>`:''}
 ${mk.length?`<h3>Marcadores</h3>${mk.map((m,i)=>`<div class="chn row sp"><span style="cursor:pointer;flex:1" data-a="rgo" data-id="${i}"><b>${esc(R.chs[m.ch]?chTitle(R.chs[m.ch]):'')}</b><br><span class="small">${esc(fmtD(m.d))}, ${Math.round(m.y*100)}% do capítulo</span></span><button data-a="rmdel" data-id="${i}">Remover</button></div>`).join('')}<h3 style="margin-top:16px">Capítulos</h3>`:''}
 ${groups.map(gr=>gr.g?`<details class="tg" ${gr.items.includes(R.ch)?'open':''}><summary>${esc(unpg(gr.g))} <span class="small">(${gr.items.length})</span></summary>${gr.items.map(row).join('')}</details>`:gr.items.map(row).join('')).join('')}`};
let REV=null;
const revSheet=()=>{if(!REV)return '';if(REV.busy)return `<h2>Revisando…</h2><p class="small">${esc(REV.msg)}</p><div class="bar"><i style="width:${Math.round(REV.p*100)}%"></i></div>`;
 if(REV.err)return `<h2>Revisão</h2><p>${esc(REV.err)}</p>`;
 if(!REV.list.length)return `<h2>Revisão</h2><p>Nenhum erro de ortografia ou de digitalização neste capítulo.</p>`;
 return `<h2>Revisão: ${REV.list.length} ${REV.list.length>1?'sugestões':'sugestão'}</h2><p class="small">Marque as que quer aplicar. A grafia antiga de citações é mantida.</p>${REV.list.map((x,i)=>`<label class="chk ns"><input type="checkbox" data-c="revk" data-id="${i}" ${x.ok?'checked':''}><span class="box">${IC.check}</span><span class="t"><s>${esc(x.de)}</s> → <b>${esc(x.para)}</b><br><span class="small">${esc(x.motivo||'')}</span></span></label>`).join('')}<button class="pri" style="width:100%;margin-top:12px" data-a="revapply">Aplicar correções</button>`};
const unpg=s=>String(s).replace(/⟦\d+⟧\s?|⟨\d+⟩/g,'').replace(/\*([^*\n]+)\*/g,'$1');
const chText=(c,max)=>c.p.filter(p=>typeof p==='string').map(unpg).join('\n\n').slice(0,max);
const pgHtml=s=>esc(s).replace(/⟦(\d+)⟧\s?/g,'<span class="pn" id="pg$1" data-p="$1"></span>');
const smartq=s=>String(s).replace(/(^|[\s(\[—–⟧*])"/g,'$1“').replace(/"/g,'”');
const inl=s=>{let h=pgHtml(smartq(s)).replace(/\*([^*\n]{1,3000}?)\*/g,'<em>$1</em>').replace(/⟨(\d+)⟩/g,(m,k)=>{const n=R&&R.notes&&R.notes[k];return n?`<a class="fn" href="#" role="button" data-a="fn" data-id="${k}" data-n="${n.n}" aria-label="Nota ${n.n}"></a>`:''});
 return h.replace(/^((?:<span class="pn"[^>]*><\/span>)?)(\d{1,3})\. (?=[^\d])/,'$1<span class="vn" data-v="$2" aria-hidden="true"></span>')};
async function runRevision(){
 const c=R.chs[R.ch],paras=c.p.filter(p=>typeof p==='string'),chunks=[];let cu='';
 paras.forEach(p=>{if((cu+p).length>5000&&cu){chunks.push(cu);cu=''}cu+=p+'\n\n'});if(cu)chunks.push(cu);const n=Math.min(chunks.length,8);
 REV={busy:true,p:0,msg:'Lendo o capítulo…',list:[]};openSheet(revSheet);
 try{for(let i=0;i<n;i++){REV.msg='Trecho '+(i+1)+' de '+n;REV.p=i/n;refreshSheet();
   const r=await sample.json(`Você revisa um livro digitalizado em português. Encontre APENAS erros de ortografia e de digitalização (letras trocadas, palavras coladas ou partidas, hífens de quebra de linha, caracteres estranhos). Não altere estilo, pontuação intencional nem grafias antigas de citações.
Responda só JSON: {"correcoes":[{"de":"trecho exato com o erro, copiado do texto","para":"trecho corrigido","motivo":"curto"}]}. Máximo 25 itens.
Texto:
"""${chunks[i]}"""`);
   (r&&Array.isArray(r.correcoes)?r.correcoes:[]).forEach(x=>{if(x&&typeof x.de==='string'&&typeof x.para==='string'&&x.de!==x.para&&x.de.length<200&&chunks[i].includes(x.de))REV.list.push({de:x.de,para:x.para,motivo:String(x.motivo||'').slice(0,100),ok:true})})}
  REV.busy=false}catch(e){REV={err:e&&e.code==='rate_limited'?'Muitas consultas seguidas. Tente de novo em alguns minutos.':'Não foi possível revisar agora. Tente de novo.',list:[]}}
 refreshSheet();
}
async function applyRevision(){
 const b=S.liv.books.find(x=>x.id===R.id),c=R.chs[R.ch],ok=REV.list.filter(x=>x.ok);if(!ok.length){closeSheet();return}
 c.p=c.p.map(p=>{if(typeof p!=='string')return p;ok.forEach(x=>{p=p.split(x.de).join(x.para)});return p});
 const md=R.chs.map(ch=>'# '+ch.t+'\n\n'+ch.p.map(p=>typeof p==='string'?p:'## '+p.h).join('\n\n')).join('\n\n');
 REV={busy:true,p:.9,msg:'Guardando o livro corrigido…',list:[]};refreshSheet();
 try{const up=await assets.upload(new Blob([md],{type:'text/markdown'}));const old=b.txt.id;b.txt={id:up.id,name:b.txt.name};b.rev=(b.rev||0)+ok.length;TXT[up.id]=md;save('liv');
  if(!b.asset||old!==b.asset.id){try{await assets.delete(old)}catch(e){}}
  closeSheet();toast(ok.length+(ok.length>1?' correções aplicadas':' correção aplicada'));renderReader(rFrac())}
 catch(e){REV={err:'Não foi possível guardar as correções. Tente de novo.',list:[]};refreshSheet()}
}
let AI=null;
const aiSheet=()=>`<h2>${esc(AI.title)}</h2>${AI.q?`<p class="quote" style="margin-bottom:12px">${esc(AI.q.slice(0,400))}${AI.q.length>400?'…':''}</p>`:''}<div id="aiout" style="white-space:pre-wrap">${esc(AI.t||'Pensando…')}</div>${AI.done&&AI.t?`<button style="width:100%;margin-top:14px" data-a="aisave">Guardar nas anotações do livro</button>`:''}`;
async function askAI(title,prompt,q){AI={title,t:'',q,done:false};openSheet(aiSheet);
 try{await sample(prompt,{onText:({text})=>{AI.t=text;const o=$('#aiout');if(o&&SH===aiSheet)o.textContent=text}});AI.done=true;refreshSheet()}
 catch(e){AI.t=e&&e.code==='rate_limited'?'Muitas consultas seguidas. Tente de novo em instantes.':'Não foi possível responder agora. Tente de novo.';refreshSheet()}}
document.addEventListener('selectionchange',()=>{if(!R)return;const s=getSelection(),t=s?String(s).trim():'';let bar=$('.selbar');
 const pg=$('#reader .page'),inPage=s&&s.anchorNode&&pg&&pg.contains(s.anchorNode);
 if(t.length>=3&&t.length<=2000&&inPage){if(!bar){bar=document.createElement('div');bar.className='selbar';document.body.appendChild(bar)}bar.innerHTML=`<button data-a="rquote">Guardar citação</button>${sample?'<button data-a="rexp">Explicar</button>':''}`;bar.dataset.q=t}
 else if(bar)setTimeout(()=>{const s2=getSelection();if(!s2||!String(s2).trim())bar.remove()},250)});

/* ----- rotina (folha) ----- */
const rotSheet=()=>`<h2>Sua rotina</h2>${S.rot.habits.map(x=>`<div class="row" style="padding:8px 0;border-bottom:1px solid var(--line)"><input style="flex:1 1 170px;width:auto" value="${esc(x.nome)}" data-i="habn" data-id="${esc(x.id)}" aria-label="Nome do hábito"><input type="time" style="width:120px" value="${esc(x.hora)}" data-i="habh" data-id="${esc(x.id)}" aria-label="Horário"><button data-a="habdel" data-id="${esc(x.id)}">Remover</button></div>`).join('')}
 <div class="row" style="margin-top:12px"><input id="nh" style="flex:1 1 170px;width:auto" placeholder="Novo hábito (ex.: Angelus)" aria-label="Novo hábito"><input id="nhh" type="time" value="12:00" style="width:120px" aria-label="Horário"><button class="pri" data-a="habadd">Adicionar</button></div>
 <p class="small" style="margin-top:12px">Marcação automática: hábitos com “terço”, “bíblia”, “meditação”, “estudo” ou “livro”, e “exame” no nome se marcam sozinhos quando você faz a atividade no app.</p>`;


/* ----- Assinatura: grátis até 08/01/2027; de 09/01/2027, mensal. Reembolso: 15 dias, só na primeira cobrança. ----- */
/* Ligada e desligada no painel do moderador (config/assina). Desligada, o app só avisa a data e o preço, e o aviso some sozinho no dia 9. */
const PAGO_EM=new Date(2027,0,9).getTime();
const assPre=a=>!a.livre&&(a.on?!a.vale:Date.now()<PAGO_EM),assPreDe=a=>a.on?a.desde:PAGO_EM;
const ASSI=()=>(window.LUMEN&&window.LUMEN.assina&&window.LUMEN.assina())||{on:false};
const travado=()=>{const a=ASSI();return !!a.trava&&(!!a.teste||!!S.perfil.ok&&!OB)};
const PRECO=()=>{const br=S.perfil.pais==='BR',p=(ASSI().precos||{})[br?'BR':'EU']||{m:0,p:0},f=c=>(br?'R$\u00a0':'€\u00a0')+(c/100).toFixed(2).replace('.',',');return {m:f(p.m),p:f(p.p),br,desc:p.p<p.m}};
const assDia=t=>{const d=new Date(t);return d.getDate()+' de '+MESES[d.getMonth()]};
const zapAss=t=>{const a=ASSI();return a.whats?`https://wa.me/${a.whats}?text=${encodeURIComponent(t+' Meu usuário é @'+(S.perfil.user||'')+'.')}`:'mailto:app.lumencatolico@gmail.com?subject=Assinatura%20do%20Lumen'};
const zapBot=(rot,msg,cls)=>`<a class="btn ${cls||'pri'}" href="${esc(zapAss(msg))}" target="_blank" rel="noopener">${rot}</a>`;
function precoHtml(){const a=ASSI();if(a.livre||!a.on&&!assPre(a))return '';const P=PRECO();
 if(assPre(a))return lsGet('preco-ok')?'':`<div class="precoc"><button class="precox" data-a="precook" aria-label="Fechar aviso">×</button><b>O Lumen é grátis até ${esc(assDia(assPreDe(a)-1))}</b><span>A partir de ${esc(assDia(assPreDe(a)))}, ele passa a ser por assinatura: ${P.desc?`${P.p} no primeiro mês e ${P.m} por mês depois`:`${P.m} por mês`}. Nada é cobrado sozinho.</span><button class="lnk precol" data-a="assver">Como vai funcionar</button></div>`;
 if(a.dias>3&&!lsGet('aviso-ok')&&window.LUMEN.avEstado()==='pode')return `<div class="precoc"><button class="precox" data-a="avnao" aria-label="Fechar aviso">×</button><b>Quer um lembrete antes de renovar?</b><span>O celular avisa 3 dias antes de a assinatura terminar.</span><button class="precol" data-a="avliga">Me avisar no celular</button></div>`;
 if(a.dias<0||a.dias>3)return '';
 return `<div class="precoc"><b>${assFim(a.dias)}</b><span>Renove quando quiser: os dias que faltam não se perdem.</span>${zapBot('Renovar por '+P.m,'Olá! Quero renovar a minha assinatura do Lumen.','precob')}</div>`}
const assFim=d=>d===0?'A sua assinatura termina hoje':`A sua assinatura termina em ${d} ${d===1?'dia':'dias'}`;
/* lembrete dentro do app: nos 3 últimos dias, uma vez por dia, quando a pessoa abre o Hoje e nada mais está aberto */
const lembSheet=()=>{const a=ASSI(),P=PRECO();return `<h2>${assFim(a.dias)}</h2><p>Ela vale até ${esc(assDia(a.ate))}. Renove quando quiser: os 30 dias novos começam depois dos que faltam.</p>${zapBot('Renovar por '+P.m,'Olá! Quero renovar a minha assinatura do Lumen.','pri trv-b')}<div class="row" style="margin-top:12px"><button data-a="closesheet">Agora não</button></div>`};
function lembAuto(n=0){const a=ASSI(),g=document.getElementById('lgate');if(!a.on||!a.vale||a.livre||a.dias<0||a.dias>3||lsGet('lemb')===today())return;
 setTimeout(()=>{if((g&&g.isConnected&&!g.hidden&&g.offsetHeight)||SH||OB||MENU!==null||document.getElementById('lpanel')||document.hidden){if(n<20)lembAuto(n+1);return}if(cur()!=='hoje'||lsGet('lemb')===today())return;lsSet('lemb',today());openSheet(lembSheet)},n?3000:2200)}
const assIcs=()=>{const a=ASSI(),z=n=>String(n).padStart(2,'0'),f=d=>`${d.getFullYear()}${z(d.getMonth()+1)}${z(d.getDate())}`,d=new Date(a.ate-3*864e5);return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Lumen//PT','BEGIN:VEVENT','UID:lumen-assina-'+f(new Date(a.ate))+'@lumen','DTSTAMP:'+f(new Date())+'T000000Z',`DTSTART:${f(d)}T100000`,`DTEND:${f(d)}T101500`,'SUMMARY:Lumen: renovar a assinatura','DESCRIPTION:A assinatura vale até '+assDia(a.ate)+'.','BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:PT0M','DESCRIPTION:Lumen','END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n')};
const assLembHtml=()=>{const a=ASSI(),e=window.LUMEN.avEstado();if(a.ate-3*864e5<Date.now())return '';return e==='ligado'?'<p class="small">O celular vai avisar 3 dias antes de terminar.</p>':`<div class="row">${e==='pode'?'<button data-a="avliga">Me avisar no celular</button>':'<button data-a="assics">Pôr o lembrete no calendário</button>'}</div>`};
const assRegras=()=>`<p class="small">Nada é cobrado sozinho: a cada mês, você decide se renova. Desistiu? Em até 15 dias depois do primeiro pagamento, o valor volta inteiro.</p>`;
function assinaHtml(){const a=ASSI();if(!a.on&&!assPre(a))return '';const P=PRECO(),preco=`${P.desc&&!a.n?`${P.p} no primeiro mês, depois ${P.m} por mês`:`${P.m} por mês`}`;
 if(a.livre)return `<div class="sec" id="assina"><p><b>O seu acesso é uma cortesia.</b></p><p>Você usa o Lumen inteiro sem pagar.</p></div>`;
 if(assPre(a))return `<div class="sec" id="assina"><p><b>O Lumen é grátis até ${esc(assDia(assPreDe(a)-1))}.</b></p><p>A partir de ${esc(assDia(assPreDe(a)))}: ${preco}. ${a.on?`O pagamento é ${P.br?'por Pix':'combinado'} no WhatsApp do Lumen, e o app abre assim que for confirmado.`:'Em breve, o app explica aqui como assinar.'} Tudo o que você guardou continua na sua conta.</p>${assRegras()}</div>`;
 return `<div class="sec" id="assina"><p><b>${a.ate>Date.now()?'Assinatura ativa até '+esc(assDia(a.ate)):'Assinatura terminada'}.</b></p><p>${P.m} por mês${P.br?', por Pix':''}. Renovando antes, os dias que faltam não se perdem.</p>${zapBot('Renovar pelo WhatsApp','Olá! Quero renovar a minha assinatura do Lumen.')}${assLembHtml()}${assRegras()}</div>`}
/* a tela trancada: aparece depois da entrada (a pessoa já tem a sua regra) ou quando a assinatura termina */
function travaHtml(){const a=ASSI(),P=PRECO(),ms=mySaint()||saint('fatima'),volta=a.ate>0,nome=esc((S.perfil.nome||'').split(' ')[0]),avisou=lsGet('pagou')===today();
 if(a.cheio&&!volta)return `<section class="trv" aria-labelledby="trvt"><div class="trv-s" aria-hidden="true">${SP(ms)}</div><h1 id="trvt">As vagas acabaram por agora.</h1><p class="trv-l">A sua regra está guardada. Entre na lista de espera: quando abrir uma vaga, o app mostra aqui como assinar.</p>
 <button class="pri trv-b" data-a="entrafila" ${lsGet('fila')?'disabled':''}>${lsGet('fila')?'Você está na lista de espera':'Entrar na lista de espera'}</button><p class="trv-f"><button class="lnk" data-a="travamenu" data-id="dados">Meus dados</button><button class="lnk" data-a="travamenu" data-id="conta">Conta</button><button class="lnk" data-a="ajuda">Ajuda</button></p></section>`;
 return `<section class="trv" aria-labelledby="trvt">${a.teste?'<button class="trvx" data-a="travafim">Sair desta visualização</button>':''}
 <div class="trv-s" aria-hidden="true">${SP(ms)}</div>
 <h1 id="trvt">${volta?`Que bom te ver${nome?', '+nome:''}.`:temRegra()?'A sua regra está pronta.':'Falta um passo.'}</h1>
 <p class="trv-l">${volta?`A sua assinatura terminou em ${esc(assDia(a.ate))}. Tudo o que você guardou continua aqui.`:`${esc(ms.n)} já está ao seu lado${nome?', '+nome:''}. Para caminhar todos os dias, assine o Lumen.`}</p>
 <div class="trv-p"><b>${a.n||!P.desc?P.m:P.p}</b><span>${a.n||!P.desc?'por mês':`no primeiro mês. Depois, ${P.m} por mês.`}</span></div>
 ${zapBot(volta?'Renovar pelo WhatsApp':'Assinar pelo WhatsApp',volta?'Olá! Quero renovar a minha assinatura do Lumen.':'Olá! Quero assinar o Lumen.','pri trv-b')}
 <ol class="trv-o"><li>O WhatsApp abre com a mensagem pronta. É só enviar.</li><li>${P.br?'Você recebe a chave e paga por Pix.':'Você recebe as formas de pagar em euro.'}</li><li>Quando o pagamento for confirmado, o app abre sozinho.</li></ol>
 <button class="trv-pg" data-a="japaguei" ${avisou?'disabled':''}>${avisou?'Aviso enviado. Já vamos conferir.':'Já paguei'}</button>
 ${assRegras()}
 <p class="trv-f"><button class="lnk" data-a="travamenu" data-id="dados">Meus dados</button><button class="lnk" data-a="travamenu" data-id="conta">Conta</button><button class="lnk" data-a="ajuda">Ajuda</button></p></section>`}
const SUP=()=>window.LUMEN_SUPORTE||{};
function ajudaHtml(){const s=SUP();return `<div class="sec"><h3>Ajuda</h3><p class="small">Algo não funciona ou ficou difícil de entender? Conte aqui. A mensagem chega para quem cuida do Lumen, com o seu @nome de usuário.</p><div class="row"><button data-a="ajuda">Escrever uma mensagem</button>${s.whats?`<a class="btn" href="https://wa.me/${esc(s.whats)}" target="_blank" rel="noopener">WhatsApp</a>`:''}${s.email?`<a class="btn" href="mailto:${esc(s.email)}">E-mail</a>`:''}</div></div>`}
const ajudaSheet=()=>`<h2>Mensagem para o Lumen</h2><p class="small">Escreva o que aconteceu e em que tela. Não coloque nada da sua confissão.</p><textarea id="ajtx" maxlength="600" rows="5" placeholder="O que aconteceu?" aria-label="Mensagem"></textarea><input id="ajct" maxlength="80" placeholder="Se quiser resposta: seu WhatsApp ou e-mail (opcional)" aria-label="Contato para resposta (opcional)"><p class="small">O contato só é enviado se você escrever aqui.</p><p class="obmsg" id="ajmsg" role="alert"></p><div class="row"><button class="pri" data-a="ajudaenv">Enviar</button></div>`;

/* ----- o Hoje se adapta às respostas da entrada ----- */
const PV_HOJE={oracao:['Orações para rezar melhor','#oracoes'],vitrais:['Os vitrais da formação','#vitrais'],evangelho:['O Evangelho de hoje','#escrituras'],
 exame:['O exame do dia, com a sua luta','exame'],consolo:['Nossa Senhora das Dores, consolo na dor','santo:dores'],discernir:['Santo Inácio, para discernir','santo:inacio'],lampada:['A sua lâmpada','lamp'],volta:['O caminho de volta, em passos curtos','#confissao'],silencio:['Um minuto de silêncio antes de rezar','#meditacao'],seca:['São João da Cruz, para quando a oração seca','santo:joaocruz'],
 'jeito-ler':['Do seu jeito: ler a Palavra','#escrituras'],'jeito-silencio':['Do seu jeito: meditar em silêncio','#meditacao'],'jeito-imagens':['Do seu jeito: a Via-Sacra com arte sacra','#via'],'jeito-prontas':['Do seu jeito: as orações da Igreja','#oracoes'],sacramento:['Seu caminho até o sacramento','#progresso']};
const INT_TXT={familia:'Pela minha família',vocacao:'Pela minha vocação',namoro:'Pelo meu namoro',viuvez:'Por quem partiu',filhos:'Pelos meus filhos',estudos:'Pelos meus estudos',trabalho:'Pelo meu trabalho'};
const rgEfs=pre=>[...new Set((RG().efs||[]).filter(t=>t.startsWith(pre)).map(t=>t.slice(pre.length)))];
function paraVoceHtml(){const fase=RG().fase&&diffD(RG().fase,today())<30,l0=rgEfs('jeito:').map(k=>'jeito-'+k).concat(rgEfs('hoje:').filter(k=>!(k==='oracao'&&rgEfs('jeito:').includes('prontas')||k==='evangelho'&&rgEfs('jeito:').includes('ler')||k==='silencio'&&rgEfs('jeito:').includes('silencio')))).concat(fase&&!rgEfs('hoje:').includes('consolo')?['consolo']:[]);const l=l0.filter(k=>PV_HOJE[k]&&(k!=='sacramento'||pgProx()||pgTrAtivas().length)).map(k=>{let [t,h]=PV_HOJE[k];if(k==='sacramento'){const px=(pgTrAtivas()[0]||[])[0]||pgProx(),T=PG().trilhas[px];if(T)t='Seu caminho até '+T.art}
  return h==='lamp'?`<button class="pvl" data-a="lampinfo">${esc(t)}<span aria-hidden="true">›</span></button>`:h==='exame'?`<button class="pvl" data-a="pvexame">${esc(t)}<span aria-hidden="true">›</span></button>`:h.startsWith('santo:')?`<button class="pvl" data-a="saint" data-id="${h.slice(6)}">${esc(t)}<span aria-hidden="true">›</span></button>`:`<a class="pvl" href="${h}">${esc(t)}<span aria-hidden="true">›</span></a>`});
 if(rgEfs('novena:').includes('miguel')&&!S.nov.list.some(n=>!n.fim))l.push(`<button class="pvl" data-a="novnew" data-id="miguel">Uma novena a São Miguel<span aria-hidden="true">›</span></button>`);
 if(intSug().length)l.push(`<a class="pvl" href="#intencoes">Rezar pelas suas intenções<span aria-hidden="true">›</span></a>`);
 return l.length?`<div class="sec pvoce"><p class="small" style="margin:0 0 6px">Para você</p>${l.slice(0,4).join('')}</div>`:''}
function intSug(){const tem=new Set(S.ora.int.map(x=>norm(x.t)));return rgEfs('intencao:').filter(k=>INT_TXT[k]&&!tem.has(norm(INT_TXT[k])))}
/* o dia seguinte a um dia sem nada da regra: o santo chama de volta no tom que a pessoa escolheu na entrada */
function faltaHtml(){const r=RG(),tom=rgEfs('tom:')[0],ms=mySaint(),hs=temRegra()?rgHabs():[];if(!tom||tom==='nada'||!ms||!hs.length||!r.desde)return '';
 const fez=k=>(S.rot.done[k]||[]).some(id=>hs.some(h=>h.id===id)),o=daysAgo(1);if(r.desde>=o||fez(o)||fez(today()))return '';
 const f=((EN().falta||{})[pgSemHumor()&&tom==='leve'?'carinho':tom]||{})[pgTipo()];return f?`<div class="sec faltou"><div class="obfala sfala">${SP(ms,'width:56px')}<p>${esc(f)}</p></div></div>`:''}
function obPendHtml(){if(OB||!S.perfil.ok||RG().ev)return '';const ms=mySaint();
 return `<div class="sec rgcta"><div class="saintrow">${ms?SP(ms,'width:48px'):''}<div style="flex:1"><h3 style="margin:0 0 2px">O Lumen 2.0 quer te conhecer</h3><p class="small" style="margin:0">Umas perguntas de um toque para montar a sua regra e o seu exame.</p></div></div><button class="pri" style="margin-top:10px" data-a="obabrir">Responder agora</button></div>`}
/* ----- progresso: trilhas dos sacramentos, Conversa do mês que lê o cenário, marcos e a tela Seu progresso (falas em js/progresso.js) ----- */
const PG=()=>window.AB.progresso;
const pgTipo=()=>((window.AB.entrada||{}).santoTipo||{})[S.perfil.santo]||'pastor';
const pgSemHumor=()=>{const r=RG();return (r.foco||[]).includes('sofrimento')||r.motivo==='dificil'||!!(r.fase&&diffD(r.fase,today())<30)};
function pgLinha(src,vars){if(!src)return '';const f=src.fala||src,t=pgTipo();
 let l=f.todos!==undefined?f.todos:(pgSemHumor()&&src.h&&src.h[t]&&src.serio&&src.serio[t])?src.serio[t]:(f[t]||'');
 Object.entries(vars||{}).forEach(([k,v])=>{l=l.split('{'+k+'}').join(String(v))});return l}
/* ----- o seu santo fala nos vitrais, na lâmpada e na meditação (js/frases.js) -----
   As mesmas 8 vozes da entrada. Quem está numa fase difícil (sofrimento, luto) ouve a versão sem humor. */
const FSANTO=()=>(window.AB&&window.AB.frasesSanto)||{};
const semHumorSanto=()=>pgSemHumor()||RG().estado==='viuvo';
function santoDiz(lugar,mom,vars){const ms=mySaint(),src=(FSANTO()[lugar]||{})[mom];if(!ms||!src)return '';const tp=pgTipo(),f=src.fala||{};
 let t=(semHumorSanto()&&src.h&&src.h[tp]&&src.serio&&src.serio[tp])?src.serio[tp]:(f[tp]||'');if(!t)return '';
 Object.entries(vars||{}).forEach(([k,v])=>{t=t.split('{'+k+'}').join(String(v))});
 return `<div class="obfala sfala" data-fala="${lugar}:${mom}">${SP(ms,'width:40px')}<p>${esc(t)}</p></div>`}
function vitMomento(e){if(!e||!e.aberta||e.breve)return '';if(e.full)return 'acesa';const falta=e.j.leit.filter((l,k)=>e.ps[k]<1);
 if(falta.length===1&&!falta[0].breve)return 'falta1';if(e.luz>0)return 'acende';return rgEfs('frases:').includes('fe')?'fe':'comeca'}
const lampMomento=L=>L.nivel===3?(L.n>=7?'firme':'acesa'):L.nivel===2?'hoje':L.nivel===1?'fraca':'apagada';
function medMomento(){if(M.done)return 'fim';const ef=rgEfs('meditacao:');if(ef.includes('consolo')||(RG().fase&&diffD(RG().fase,today())<30))return 'consolo';
 if(!(S.med.log||[]).length)return 'primeira';return ef.includes('familia')?'familia':'antes'}
/* dias com a regra cumprida: os últimos 30, contando hoje */
function pgDias30(){let n=0;for(let i=0;i<30;i++)if(rgDiaOk(daysAgo(i)))n++;return n}
const pgFaixa=n=>n>=20?'alto':n>=10?'medio':'baixo';
const pgTr=()=>RG().trilhas||{};
const pgProx=()=>window.AB.entradaCtx({sacramentos:RG().sac||[]}).prox;
function pgTrAtivas(){return Object.entries(pgTr()).filter(([k,o])=>o&&o.p>0&&o.p<4&&PG().trilhas[k])}
function pgTrSet(k,p,quieto){const r=RG(),T=PG().trilhas[k];if(!T)return null;const tr=Object.assign({},r.trilhas||{}),o=tr[k]||{p:0,h:[]};if(p===o.p)return null;
 tr[k]={p,d:today(),h:[...(o.h||[]),[p,today()]].slice(-20)};if(p>=4)tr[k].fim=today();r.trilhas=tr;
 if(p>=4){const sac=new Set(r.sac||[]);sac.delete('nenhum');sac.add('batismo');sac.add(k);r.sac=[...sac]}
 save('regra');const m=p>=4?{id:'sacramento:'+k,tipo:'sacramento',vars:{s:T.art}}:{id:'passo:'+k+':'+p,tipo:'passo',vars:{s:T.art}};if(!quieto)pgMarco(m);return m}
/* a trilha da confissão fica só no celular (S.con nunca vai para a nuvem) */
const pgConf=()=>S.con.trilha&&!S.con.trilha.fim?S.con.trilha:null;
function pgConfSet(p,quieto){const o=S.con.trilha;if(!o)return null;S.con.trilha=Object.assign({},o,{p,d:today(),h:[...(o.h||[]),[p,today()]].slice(-20)});
 let m=null;if(p>=3){S.con.trilha.fim=today();S.con.ultima='mes';m={id:'confissao:'+today(),tipo:'confissao',aparelho:true}}save('con');if(m&&!quieto)pgMarco(m);return m}
/* marcos: guardados na regra (nuvem) ou, os da confissão, só no celular */
let MK=null;
function pgMarcoGuarda(m){if(m.aparelho){S.con.marcos=Object.assign({},S.con.marcos||{},{[m.id]:today()});save('con')}else{const r=RG();r.marcos=Object.assign({},r.marcos||{},{[m.id]:today()});save('regra')}}
function pgMarco(m){pgMarcoGuarda(m);MK=m;burst();openSheet(marcoSheet)}
function marcoSheet(){const m=MK;if(!m)return '';const D=PG().marcos[m.tipo],ms=mySaint();
 return `<div class="mkfolha">${ms?`<div class="santinho mks">${SP(ms,'width:72px;margin:auto;animation:descend .9s both')}</div>`:''}<h2>${esc(D.titulo)}</h2><div class="obfala obfc"><p>${esc(pgLinha(D,m.vars))}</p></div><div class="row mkrow"><button class="pri" data-a="mkok">Amém</button><button class="lnk" data-a="mkver">Ver Seu progresso</button></div></div>`}
function pgMarcoPendente(){const r=RG();if(!temRegra()||!r.ev)return null;const vis=r.marcos||{};
 if(r.grau<3&&rgSugestao()==='sobe'){const id='regra-21:'+r.grau;if(!vis[id])return {id,tipo:'regra-21',acao:'sobe'}}
 const L=lampEstado();if(L.n>=30&&!vis['lampada-30'])return {id:'lampada-30',tipo:'lampada-30'};if(L.n>=7&&!vis['lampada-7'])return {id:'lampada-7',tipo:'lampada-7'};return null}
function marcoHtml(){const m=pgMarcoPendente();if(!m)return '';const D=PG().marcos[m.tipo],ms=mySaint(),r=RG();
 return `<div class="sec mkcard"><div class="saintrow">${ms?SP(ms,'width:52px'):''}<div style="flex:1"><p class="small mkt">${esc(D.titulo)}</p><p class="mkfala">${esc(pgLinha(D,m.vars))}</p></div></div><div class="row">${m.acao==='sobe'?`<button class="pri" data-a="mkgrau" data-id="${esc(m.id)}">Subir para ${esc(GRAUS[r.grau+1][0])}</button><button data-a="mkfecha" data-id="${esc(m.id)}">Ainda não</button>`:`<button class="pri" data-a="mkfecha" data-id="${esc(m.id)}">Amém</button>`}</div></div>`}
function pgMarcoNome(id){const P=PG(),[t,a,b]=id.split(':'),T=P.trilhas[a];
 if(t==='regra-21')return P.marcos['regra-21'].titulo+(GRAUS[+a]?' · degrau '+GRAUS[+a][0]:'');if(t==='sacramento'&&T)return 'Recebeu '+T.art;if(t==='passo'&&T)return T.n+': '+(T.passos[+b]||'');
 return (P.marcos[t]||{}).titulo||id}


/* ----- tela Seu progresso (aba Caminho) ----- */
let TRK=null;
const SACN={batismo:'Batismo',comunhao:'Primeira Comunhão',crisma:'Crisma',matrimonio:'Matrimônio',ordem:'Ordem'};
function trSheet(){const k=TRK;if(!k)return '';
 if(k==='conf'){const c=pgConf(),T=PG().trilhas.conf;if(!c)return '';return `<h2>${esc(T.tipos[c.k])}</h2><p class="small">Fica só no seu celular.</p><div class="obops">${[2,3].filter(p=>p>c.p).map(p=>`<button class="obop" data-a="prtrp" data-id="${p}">${p===2?'Já sei quando vou':'Me confessei: registrar na aba Confissão'}</button>`).join('')}</div>`}
 const T=PG().trilhas[k],o=pgTr()[k]||{p:0};return `<h2>${esc(T.n)}</h2><p class="small">Em que passo você está agora?</p><div class="obops">${[1,2,3,4].filter(p=>p>o.p).map(p=>`<button class="obop" data-a="prtrp" data-id="${p}">${esc(T.resp[p])}</button>`).join('')}</div>`}
function prPassos(T,p,ini){return `<ol class="prpassos">${T.passos.map((t,i)=>i<ini?'':`<li class="${i<p?'ok':i===p?'cur':''}"><span aria-hidden="true"></span>${esc(t)}${i===p?' <b class="sr">(você está aqui)</b>':''}</li>`).join('')}</ol>`}
V.progresso=()=>{const r=RG(),ms=mySaint();
 if(!temRegra())return `<div class="sec rgvazio">${ms?SP(ms,'width:64px'):''}<h2>Seu progresso</h2><p>Monte a sua regra para o Lumen acompanhar o seu caminho e te ajudar a crescer.</p><button class="pri" data-a="${S.perfil.ok&&!r.ev?'obabrir':'rgq'}" data-id="0">Começar</button></div>`;
 const g=r.grau,n=pgDias30(),L=lampEstado(),dc=r.desde?Math.min(30,diffD(r.desde,today())+1):30;
 const w=[1,8,15].map(f=>rgJanela(f,7)>=5),firmes=w[0]?(w[1]?(w[2]?3:2):1):0;
 const prox=g>=3?'Você está no último degrau. Agora é perseverar.':firmes>=3&&r.desde&&diffD(r.desde,today())>=21?`Você já pode subir para ${GRAUS[g+1][0]}. A sugestão está no Caminho.`:`${firmes} de 3 semanas firmes. Com 3 seguidas, o Lumen sugere subir para ${GRAUS[g+1][0]}.`;
 const dias=[...Array(30)].map((_,i)=>{const k=daysAgo(29-i);return `<i class="${rgDiaOk(k)?'f':''} ${i===29?'h':''}"></i>`}).join('');
 const base=r.conv||r.desde,falta=base?Math.max(0,30-diffD(base,today())):30;
 const rec=(r.sac||[]).filter(k=>SACN[k]),trs=Object.entries(pgTr()).filter(([k,o])=>PG().trilhas[k]&&o.p>0&&!o.fim),px=pgProx(),pxT=px&&PG().trilhas[px],pxAtivo=px&&trs.some(([k])=>k===px);
 const semBat=(r.sac||[]).includes('nenhum'),c=pgConf(),u=S.con.ultima,last=S.con.last,dl=last?diffD(last,today()):null;
 const ultTxt=last?`Última confissão registrada: ${dl===0?'hoje':dl===1?'ontem':'há '+dl+' dias'}.`:u?`Você respondeu: ${((EQ('confissao').ops.find(o=>o[0]===u)||[])[1]||'').toLowerCase()}.`:'Quando você registrar uma confissão na aba Confissão, ela aparece aqui.';
 const podeConf=!c&&(['longe','naolembro','nunca'].includes(u)||(dl!=null&&dl>365));
 const mk=[...Object.entries(r.marcos||{}),...Object.entries(S.con.marcos||{})].sort((a,b)=>b[1].localeCompare(a[1]));
 return `<div class="sec prsec"><div class="rghead">${grauIc(g)}<div style="flex:1"><p class="small" style="margin:0">Sua regra · degrau ${g+1} de 4</p><h2 style="margin:0">${esc(GRAUS[g][0])}</h2></div><span class="rgcnt"><b>${n}</b><small>de ${dc} dias</small></span></div>
 <div class="prdias" role="img" aria-label="Regra cumprida em ${n} dos últimos ${dc} dias">${dias}</div><p class="small">Cada quadradinho é um dia dos últimos 30. Aceso: regra cumprida.</p>
 <p class="prprox">${esc(prox)}</p><p class="small">Conversa do mês ${falta?`em ${falta} ${falta===1?'dia':'dias'}`:'disponível no Hoje'}.</p></div>
 <div class="sec prsec prlamp">${lampSvg(L.nivel)}<div><h3 style="margin:0">${L.n} ${L.n===1?'dia':'dias'} de lâmpada acesa</h3><p class="small" style="margin:2px 0 0">${L.nivel===3?'Acesa hoje.':L.nivel?'Acenda hoje para não perder a sequência.':'Acenda hoje: rezar, ler ou fazer o exame já conta.'}</p></div></div>
 <div class="sec prsec"><h3>Sacramentos</h3>${rec.length?`<p class="prrec">${rec.map(k=>`<span class="tag">✓ ${esc(SACN[k])}</span>`).join(' ')}</p>`:''}
 ${trs.map(([k,o])=>{const T=PG().trilhas[k];return `<div class="prtr"><h4>${esc(T.n)}</h4>${prPassos(T,o.p,1)}${T.dica[o.p]?`<p class="small">${esc(T.dica[o.p])}</p>`:''}<button data-a="prtr" data-id="${k}">Avancei um passo</button></div>`}).join('')}
 ${pxT&&!pxAtivo?`<div class="prtr"><h4>Próximo: ${esc(pxT.n)}</h4><p class="small">${esc(pxT.dica[1])}</p><button data-a="prtrnovo" data-id="${px}">Quero começar</button></div>`:''}
 ${!rec.length&&!trs.length&&!pxT?'<p class="small">Os sacramentos que você recebeu e os passos da sua preparação aparecem aqui.</p>':''}</div>
 ${semBat?'':`<div class="sec prsec prconf"><h3>Confissão <span class="tag">só no seu celular</span></h3><p class="small">${esc(ultTxt)}</p>
 ${c?`<div class="prtr"><h4>${esc(PG().trilhas.conf.tipos[c.k])}</h4>${prPassos(PG().trilhas.conf,c.p,1)}${PG().trilhas.conf.dica[c.p]?`<p class="small">${esc(PG().trilhas.conf.dica[c.p])}</p>`:''}<div class="row"><button data-a="prtr" data-id="conf">Avancei um passo</button><a class="lnk" href="#confissao">Ir para a Confissão</a></div></div>`:podeConf?`<button data-a="prtrnovo" data-id="conf">Quero me preparar</button>`:''}</div>`}
 <div class="sec prsec"><h3>Marcos</h3>${mk.length?`<ul class="prmarcos">${mk.slice(0,20).map(([id,d])=>`<li><b>${esc(pgMarcoNome(id))}</b><span>${fmtD(d)}</span></li>`).join('')}</ul>`:'<p class="small">Os seus marcos aparecem aqui: três semanas firmes, a lâmpada acesa, cada passo dos sacramentos.</p>'}</div>`};
/* ----- Conversa do mês: lê o cenário (regra dos últimos 30 dias, trilhas) e pergunta o que faz sentido para a pessoa ----- */
let CV=null;
function convHtml(){const r=RG();if(!temRegra()||!r.ev)return '';const base=r.conv||r.desde;if(!base||diffD(base,today())<30)return '';const ms=mySaint(),n=pgDias30();
 return `<div class="sec rgcta convc"><div class="saintrow">${ms?SP(ms,'width:48px'):''}<div style="flex:1"><h3 style="margin:0 0 2px">Conversa do mês</h3><p class="small" style="margin:0">Regra cumprida em ${n} dos últimos 30 dias. Umas perguntas rápidas para a sua regra acompanhar você.</p></div></div><button class="pri" style="margin-top:10px" data-a="mesconv">Conversar</button></div>`}
const CVQ={fe:'fe',tempo:'tempo',calma:'calma',foco:'foco'};
function convCtx(){const r=RG();return {r:{estado:r.estado,tambem:r.tambem||[],fe:CV.r.fe||r.fe,sacramentos:r.sac||[],foco:CV.r.foco||[]},x:window.AB.entradaCtx({sacramentos:r.sac||[]},{idade:idade(S.perfil.nasc)})}}
function convQ(k){const P=PG(),r=RG();
 if(CVQ[k]){const q=EQ(k),c=convCtx();return {id:k,tipo:q.tipo,max:q.max,titulo:window.AB.entradaTitulo(q,c.r,c.x),fala:window.AB.entradaFala(q,c.r,c.x,pgTipo(),pgSemHumor()),ops:window.AB.entradaOps(q,c.r,c.x),reacao:q.reacao||{},hr:q.hr,serioR:q.serioR}}
 if(k==='atrapalhou'){const q=P.perguntas.atrapalhou;return {id:k,tipo:'um',titulo:q.titulo,fala:pgLinha(q),ops:q.ops,reacao:q.reacao}}
 if(k.startsWith('tr:')){const t=k.slice(3),T=P.trilhas[t],o=pgTr()[t]||{p:0},q=P.perguntas.trilha;
  return {id:k,tipo:'um',titulo:'E '+T.art+', como está?',fala:pgLinha(q),ops:[...[1,2,3,4].filter(p=>p>o.p).map(p=>[String(p),T.resp[p]]),['igual',q.igual]],reacao:{}}}
 if(k==='conf'){const q=P.perguntas.trilhaConf,c=pgConf()||{k:'volta',p:1};return {id:k,tipo:'um',titulo:q.titulos[c.k]||q.titulo,fala:pgLinha(q),ops:q.ops.filter(([o])=>!(o==='marcado'&&c.p>=2)),reacao:q.reacao}}
 return null}
function convRes(){const r=RG(),g=r.grau,fe=CV.r.fe?{conhecendo:0,voltando:0,vezes:1,dia:2,firme:3}[CV.r.fe]:3,tp=CV.r.tempo?{'5':0,'15':1,'30':2,'60':3}[CV.r.tempo]:(r.tempo!=null?r.tempo:3);
 if(CV.fx==='baixo')return ['tempo','desanimo','fase'].includes(CV.r.atrapalhou)&&g>0?{tipo:'desce',alvo:g-1}:{tipo:'mantem',alvo:g};
 const cap=Math.min(fe,tp);if(CV.fx==='alto'&&cap>g&&g<3)return {tipo:'sobe',alvo:g+1};if(cap<g)return {tipo:'desce',alvo:g-1};return {tipo:'mantem',alvo:g}}
function convSheet(){if(!CV)return '';const ms=mySaint(),k=CV.pass[CV.i],L=lampEstado(),bub=t=>t?`<div class="obfala">${ms?SP(ms,'width:40px'):''}<p id="cvfala">${esc(t)}</p></div>`:'';
 const top=`<p class="small cvpasso">Conversa do mês · ${Math.min(CV.i+1,CV.pass.length)} de ${CV.pass.length}</p>`;
 if(k==='intro')return `${top}<h2>Conversa do mês</h2>${bub(pgLinha(PG().numeros[CV.fx],{n:CV.n}))}<div class="cvnum"><span><b>${CV.n}</b> de 30 dias<br><small>com a regra</small></span><span><b>${L.n}</b> ${L.n===1?'dia':'dias'}<br><small>de lâmpada acesa</small></span><span><b>${esc(GRAUS[RG().grau][0])}</b><br><small>o seu degrau</small></span></div><div class="row"><button class="pri" data-a="mesnext">Vamos</button></div>`;
 if(k==='fim'){const R=convRes(),mud=[];if(CV.r.calma)mud.push('Horários novos, à '+({manha:'manhã',meio:'tarde',noite:'noite'}[CV.r.calma]||'')+'.');
  Object.entries(CV.tr).forEach(([t,p])=>{const T=PG().trilhas[t];if(T&&p!=='igual')mud.push(T.n+': '+T.passos[+p]+'.')});if(CV.r.conf==='feito')mud.push('Confissão feita. Deus seja louvado.');
  return `${top}<h2>Combinado</h2>${bub(PG().resultado[R.tipo]+' '+pgLinha(PG().fim))}${mud.length?`<ul class="cvmud">${mud.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:''}
  ${R.tipo==='mantem'?`<div class="row"><button class="pri" data-a="mesfim" data-id="0">Combinado</button></div>`:`<div class="cvsug">${grauIc(R.alvo)}<span>Sugestão: ir para o degrau <b>${esc(GRAUS[R.alvo][0])}</b>, ${esc(GRAUS[R.alvo][1])}.</span></div><div class="row"><button class="pri" data-a="mesfim" data-id="1">Mudar para ${esc(GRAUS[R.alvo][0])}</button><button data-a="mesfim" data-id="0">Manter como está</button></div>`}`}
 const q=convQ(k);if(!q){CV.i++;return convSheet()}const ans=CV.r[q.id.startsWith('tr:')?q.id:q.id],sel=o=>q.tipo==='um'?ans===o:(ans||[]).includes(o),pronto=q.tipo==='um'?!!ans:(ans||[]).length>0;
 return `${top}${bub(CV.re||q.fala)}<h3 class="cvq">${esc(q.titulo)}</h3><div class="obops ${q.tipo==='varios'?'multi':''}">${q.ops.map(([o,l])=>`<button class="obop ${sel(o)?'on':''}" aria-pressed="${sel(o)}" data-a="mesr" data-o="${esc(o)}">${esc(l)}</button>`).join('')}</div><div class="row"><button class="pri" data-a="mesnext" ${pronto?'':'disabled'}>Continuar</button></div>`}

/* ----- Vitrais da formação (aba Estudo) -----
   Cada leitura acende uma faixa do vitral, pedaço por pedaço, conforme o progresso:
   livro do Lumen pelo leitor (ou situação "Lido"), livro da Bíblia pelos capítulos marcados em Escrituras, ou "Já li".
   Uma janela abre quando a anterior acende inteira. Os vitrais (vitrais/*.svg) vêm de ferramentas/vitrais/gerar.py. */
const VIT=()=>(window.AB&&window.AB.vitrais)||[];
const VSVG={};let VJ=null,VTILT=null;
const vitMarc=()=>{S.cam.vit=S.cam.vit||{};S.cam.vit.f=S.cam.vit.f||{};return S.cam.vit.f};
const vitLeit=id=>{for(const j of VIT())for(const l of j.leit)if(l.id===id)return l;return null};
function vitBib(l){const [ab,a,z]=l.bib;let f=0;for(let i=a;i<=z;i++)if(S.esc.lidos[ab+'-'+i])f++;return [f,z-a+1]}
const vitBook=l=>S.liv.books.find(b=>b.pre===l.pre);
function vitProg(l){if(l.breve)return 0;if(vitMarc()[l.id])return 1;
 if(l.bib){const [f,t]=vitBib(l);return f/t}
 if(l.pre){const b=vitBook(l);if(!b)return 0;if(b.st==='lido')return 1;const p=Math.max(b.mx||0,(b.pos&&b.pos.p)||0);return p>=.97?1:p}return 0}
function vitEstado(){let aberta=true;return VIT().map(j=>{const ps=j.leit.map(vitProg),done=ps.filter(p=>p>=1).length,
 e={j,ps,done,full:done===j.leit.length,breve:j.leit.every(l=>l.breve),aberta,luz:ps.reduce((a,p)=>a+p,0)/j.leit.length};aberta=aberta&&e.full;return e})}
const vitAtual=E=>{const i=E.findIndex(e=>e.aberta&&!e.full);return i<0?E.length-1:i};
async function vitSvg(id){if(VSVG[id])return VSVG[id];try{const r=await fetch('vitrais/'+id+'.svg');if(r.ok){const t=await r.text();if(t.startsWith('<svg'))VSVG[id]=t}}catch(e){}return VSVG[id]||''}
const cenaSanto=(s,o)=>window.cenaSanto?window.cenaSanto(s,Object.assign(noelOn()?{vitral:'natal'}:{},o)):Promise.resolve();
const vitPreload=()=>VIT().forEach(j=>vitSvg(j.id));
const LOCK='<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
/* acende os pedaços; só os que acenderam desde a última visita vêm com animação */
function vitAcende(el,e,anim){const svg=el&&el.querySelector('svg');if(!svg)return 0;const id=e.j.id,ps=e.ps,mem=lsGet('vitluz')||{},prev=mem[id];
 const by=[[],[],[],[]];svg.querySelectorAll('.vc path').forEach(p=>{const g=+p.dataset.g;if(by[g])by[g].push(p)});
 const novos=[];svg.classList.add('sem');
 by.forEach((l,g)=>{const n=Math.round((ps[g]||0)*l.length),pv=prev?Math.min(n,Math.round((prev[g]||0)*l.length)):(anim?0:n);
  l.forEach(p=>{const o=+p.dataset.o;p.style.transitionDelay='';p.classList.toggle('on',o<pv);if(o>=pv&&o<n)novos.push([p,o-pv,g])})});
 void svg.getBoundingClientRect();svg.classList.remove('sem');
 if(RMOT()||!anim)novos.forEach(([p])=>p.classList.add('on'));
 else requestAnimationFrame(()=>requestAnimationFrame(()=>novos.forEach(([p,k,g])=>{p.style.transitionDelay=(g*140+Math.min(k,70)*32)+'ms';p.classList.add('on')})));
 mem[id]=ps.slice();lsSet('vitluz',mem);return novos.length}
/* capinha de cada leitura dos Vitrais: o livro da Biblioteca com a própria capa; os livros da Bíblia e os em preparo com uma capa no mesmo estilo (cruz e nome) */
const VCAP_NOME={mc:'Marcos',at:'Atos',jo:'João',lc:'Lucas',mt:'Mateus',sl1:'Salmos',imit:'Imitação de Cristo',didaque:'Didaqué',inacio:'Santo Inácio',diogneto:'A Diogneto',conf:'Confissões'};
const VCAP_BREVE={imit:'imitacao-de-cristo',didaque:'didaque',inacio:'cartas-de-santo-inacio-de-antioquia',diogneto:'carta-a-diogneto'};
function vitCapa(l,p){const vf=`<span class="vfx" style="--p:${p.toFixed(3)}" aria-hidden="true"></span>`;
 if(l.pre){const b=vitBook(l),cp=(b&&b.capa)||((Array.isArray(PRE)?PRE:[]).find(x=>x.id===l.pre)||{}).capa;if(cp)return `<span class="vcap img" style="background-image:${cssUrl(cp)}" aria-hidden="true">${vf}</span>`}
 if(l.breve&&VCAP_BREVE[l.id])return `<span class="vcap img" style="background-image:${cssUrl('livros/breve/'+VCAP_BREVE[l.id]+'.jpg')}" aria-hidden="true"></span>`;
 const bk=l.bib&&l.bib[0],cor=l.breve?'#4a4a4a':['Mt','Mc','Lc','Jo'].includes(bk)?'#7a1224':bk==='At'?'#1f3a5f':bk==='Sl'?'#2f5d3a':'#3d2b55';
 return `<span class="vcap" style="background:${cor}" aria-hidden="true"><i>✝</i><b>${esc(VCAP_NOME[l.id]||l.t)}</b>${vf}</span>`}
function vitRow(l,p,aberta){const pc=Math.round(p*100),manual=!!vitMarc()[l.id];let meta='',btn='';
 if(l.breve)meta='Em preparo';
 else if(l.bib){const [f,t]=vitBib(l);meta=`${f} de ${t} capítulos`;btn=`<button data-a="vitcap" data-id="${l.id}">Marcar capítulos</button>`}
 else if(l.pre){const b=vitBook(l);meta=b?(p>=1?'Lido':pc+'% lido'):'No leitor do Lumen';btn=`<button class="pri" data-a="vitler" data-id="${l.id}">${b&&b.pos?'Continuar':'Ler no Lumen'}</button>`}
 const acts=!aberta||l.breve?'':p>=1&&!manual?'<span class="vok">Acesa</span>':`${p<1?btn:''}<button class="vjali ${manual?'on':''}" data-a="vitjali" data-id="${l.id}" aria-pressed="${manual}">${manual?'Já li ✓':'Já li'}</button>`;
 return `<div class="vrow ${p>=1?'ok':''} ${l.breve?'breve':''}">${vitCapa(l,p)}<div class="vrt"><b>${esc(l.t)}</b><span class="small">${esc(l.d)}</span><span class="vmeta">${esc(meta)}</span>${acts?`<div class="vrb">${acts}</div>`:''}</div></div>`}
function vitInfo(E,i){const e=E[i],j=e.j;if(!e)return '';
 const st=e.full?j.fim:!e.aberta?`Abre quando a Janela ${E[i-1].j.n} acender inteira.`:e.breve?'As leituras desta janela estão em preparo.':`${e.done} de ${j.leit.length} leituras acesas.${e.done===j.leit.length-1?' Falta uma para a janela inteira acender.':''}`;
 return `<div class="vhead"><div><h2>Janela ${j.n} · ${esc(j.nome)}</h2><p class="small">${esc(j.sub)}</p></div><div class="vdots" role="img" aria-label="${e.done} de ${j.leit.length} leituras acesas">${e.ps.map(p=>`<i class="${p>=1?'on':p>0?'meio':''}"></i>`).join('')}</div></div>
 <p class="vstat">${esc(st)}</p>${santoDiz('vitrais',vitMomento(e))}${e.aberta?`<button class="vcheiab" data-a="vitcheia" data-id="${i}">${ICEXP}Ver em tela cheia</button>`:''}<div class="vlist">${j.leit.map((l,k)=>vitRow(l,e.ps[k],e.aberta)).join('')}</div>
 ${e.aberta&&j.santo?seloFala(j.momento,j.santo,'mini'):''}${(ARTE()[j.arte]||[])[1]?`<p class="small vobra">Vitral feito a partir de <i>${esc(ARTE()[j.arte][1])}</i>, de ${esc(ARTE()[j.arte][0])}.</p>`:''}`}
V.vitrais=()=>{const L=VIT();if(!L.length)return '<p class="empty">Os vitrais estão chegando.</p>';const E=vitEstado();if(VJ==null||VJ>=L.length)VJ=vitAtual(E);
 return `<div class="vnave" id="vnave" style="--tx:0;--luz:${E[VJ].luz.toFixed(2)}">
 <div class="vtrack" id="vtrack">${E.map((x,i)=>`<button class="vwin ${x.full?'full':''} ${x.aberta?'':'lock'} ${i===VJ?'cur':''}" data-a="vitfoco" data-id="${i}" aria-label="Janela ${x.j.n}: ${esc(x.j.nome)}${x.aberta?'':', fechada'}"><span class="vglass" data-vj="${x.j.id}">${VSVG[x.j.id]||''}</span>${x.aberta?'':`<span class="vlk">${LOCK}</span>`}<span class="vnum">${x.j.n}</span></button>`).join('')}</div>
 <div class="vbeam" aria-hidden="true"></div><div class="vpool" aria-hidden="true"></div>${VTILT==='ios'?'<button class="vluzbtn" data-a="vitluz">Mover a luz</button>':''}</div>
 <div id="vinfo">${vitInfo(E,VJ)}</div>${lampCard()}
 <p class="small vnext">Novas leituras chegam com a biblioteca.</p>`};
function vitCentro(){const tr=$('#vtrack');if(!tr)return VJ;const c=tr.scrollLeft+tr.clientWidth/2;let bi=VJ,bd=1e9;tr.querySelectorAll('.vwin').forEach((w,i)=>{const d=Math.abs(w.offsetLeft+w.offsetWidth/2-c);if(d<bd){bd=d;bi=i}});return bi}
function vitTilt3d(){const tr=$('#vtrack');if(!tr)return;const c=tr.scrollLeft+tr.clientWidth/2;
 tr.querySelectorAll('.vwin').forEach(w=>{const d=Math.max(-1.6,Math.min(1.6,(w.offsetLeft+w.offsetWidth/2-c)/(w.offsetWidth+18))),a=Math.abs(d);
  w.style.transform=`rotateY(${(-d*34).toFixed(1)}deg) scale(${(1-Math.min(a,1)*.2).toFixed(3)})`;w.style.opacity=(1-Math.min(a,1.4)*.32).toFixed(2)})}
function vitScrollTo(i,suave){const tr=$('#vtrack'),w=tr&&tr.querySelectorAll('.vwin')[i];if(!w)return;tr.scrollTo({left:w.offsetLeft-(tr.clientWidth-w.offsetWidth)/2,behavior:suave&&!RMOT()?'smooth':'auto'})}
function vitInfoUpd(){const E=vitEstado(),el=$('#vinfo');if(el)el.innerHTML=vitInfo(E,VJ);const n=$('#vnave');if(n)n.style.setProperty('--luz',E[VJ].luz.toFixed(2));
 document.querySelectorAll('#vtrack .vwin').forEach((w,i)=>w.classList.toggle('cur',i===VJ))}
function vitFim(E){const A2=S.cam.vit=S.cam.vit||{},ok=A2.ok=A2.ok||{},ac=A2.acesas=A2.acesas||{};let mudou=false,festa=-1;const avisos=[];
 E.forEach((e,i)=>{if(!e.aberta)return;e.j.leit.forEach((l,k)=>{if(e.ps[k]>=1&&!ok[l.id]){ok[l.id]=today();mudou=true;if(i===VJ)avisos.push('A luz entrou: '+l.t)}});
  if(e.full&&!ac[e.j.id]){ac[e.j.id]=today();mudou=true;festa=i}});
 if(festa<0)avisos.forEach(t=>toast(t));
 if(festa>=0){const e=E[festa];setTimeout(()=>{if($('#vtrack')&&!$('#vcheia'))vitCheia(festa,true);else{celebrate(`A Janela ${e.j.n} acendeu inteira. ${e.j.fim}`);if(E[festa+1])setTimeout(()=>toast(`A Janela ${E[festa+1].j.n} se abriu: ${E[festa+1].j.nome}`),3600)}},900)}
 if(mudou)save('cam')}
function vitLiga(){const tr=$('#vtrack');if(!tr)return;const E=vitEstado();
 E.forEach((e,i)=>{const g=tr.querySelector(`.vglass[data-vj="${e.j.id}"]`);if(!g)return;
  const go=()=>{const n=vitAcende(g,e,true);if(n&&i===VJ){const w=g.parentElement;w.classList.remove('brilha');void w.offsetWidth;w.classList.add('brilha')}};
  if(g.querySelector('svg'))go();else vitSvg(e.j.id).then(t=>{if(t&&g.isConnected){g.innerHTML=t;go()}})});
 vitScrollTo(VJ,false);vitTilt3d();vitFim(E);
 tr.onscroll=()=>{vitTilt3d();clearTimeout(tr._t);tr._t=setTimeout(()=>{const i=vitCentro();if(i!==VJ){VJ=i;vitInfoUpd()}},110)};
 const nv=$('#vnave');if(nv&&!nv._pm){nv._pm=1;nv.addEventListener('pointermove',ev=>{if(ev.pointerType!=='mouse')return;const r=nv.getBoundingClientRect();nv.style.setProperty('--tx',(((ev.clientX-r.left)/r.width)*2-1).toFixed(3))},{passive:true})}
 vitMotion()}
function vitMotion(){if(RMOT()||VTILT===true)return;if(typeof DeviceOrientationEvent==='undefined')return;const ios=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 const h=e=>{if(e.gamma==null)return;const v=Math.max(-1,Math.min(1,e.gamma/28)).toFixed(3),n=$('#vnave'),c=$('#vcheia');if(n)n.style.setProperty('--tx',v);if(c)c.style.setProperty('--tx',v)};
 if(ios&&typeof DeviceOrientationEvent.requestPermission==='function'){if(VTILT!=='ios'&&VTILT!==true){VTILT=lsGet('vitluzok')?'ios-ok':'ios'}if(VTILT==='ios-ok'){DeviceOrientationEvent.requestPermission().then(r=>{if(r==='granted'){window.addEventListener('deviceorientation',h,{passive:true});VTILT=true}}).catch(()=>{})}return}
 window.addEventListener('deviceorientation',h,{passive:true});VTILT=true}

/* ----- Janela em tela cheia e imagem para o status -----
   Toque na janela do centro (ou em "Ver em tela cheia"): a janela grande, no escuro, com a luz caindo no chão.
   Quando a janela acende inteira, ela abre sozinha e a luz sobe faixa por faixa.
   "Pôr no status" faz uma imagem 1080×1920 com a janela, a frase e o link do Lumen (sem nome nem e-mail). */
let VCH=null;
const ICST='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke-dasharray="4.1 2.9"/><circle cx="12" cy="12" r="3.3" fill="currentColor" stroke="none"/></svg>';
const ICEXP='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
/* acende as peças de uma vez, ou (festa) de baixo para cima, faixa por faixa; devolve quanto tempo leva */
function vchAcende(svg,ps,festa){const by=[[],[],[],[]];svg.querySelectorAll('.vc path').forEach(p=>{const g=+p.dataset.g;if(by[g])by[g].push(p)});
 const lig=[];by.forEach((l,g)=>{const n=Math.round((ps[g]||0)*l.length);l.forEach(p=>{p.style.transitionDelay='';p.classList.remove('on');if(+p.dataset.o<n)lig.push([p,+p.dataset.o/l.length,g])})});
 svg.classList.add('sem');
 if(!festa||RMOT()){lig.forEach(([p])=>p.classList.add('on'));void svg.getBoundingClientRect();svg.classList.remove('sem');return 0}
 void svg.getBoundingClientRect();svg.classList.remove('sem');
 requestAnimationFrame(()=>requestAnimationFrame(()=>lig.forEach(([p,f,g])=>{p.style.transitionDelay=Math.round(250+g*600+f*560)+'ms';p.classList.add('on')})));
 return 3300}
function vitCheia(i,festa){const E=vitEstado(),e=E[i];if(!e||!e.aberta)return;const j=e.j,t=VSVG[j.id];
 if(!t){vitSvg(j.id).then(x=>{if(x)vitCheia(i,festa)});return}
 const jaTem=!!$('#vcheia'),volta=jaTem&&VCH?VCH.volta:document.activeElement;fechaVcheia(true,true);festa=festa&&!RMOT();
 const n=j.leit.length,prox=festa&&E[i+1]&&!E[i+1].breve?E[i+1].j:null;
 const st=e.full?j.fim:e.done?`${e.done} de ${n} leituras acesas. A luz vai subindo.`:'Cada leitura acende uma faixa desta janela.';
 const el=document.createElement('div');el.id='vcheia';el.className=festa?'festa':'';el.tabIndex=-1;
 el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',`Janela ${j.n}: ${j.nome}`);
 el.innerHTML=`<div class="vcwin"><div class="vcbox"><span class="vcbeam" aria-hidden="true"></span><span class="vcpool" aria-hidden="true"></span><span class="vglass">${t}</span></div></div>
 <div class="vctx"><p class="vct">Janela ${j.n} · ${esc(j.nome)}</p><p class="vcq">${esc(st)}</p>${prox?`<p class="vcprox">A Janela ${prox.n} se abriu: ${esc(prox.nome)}.</p>`:''}${e.done?`<button class="pri vcst" data-a="vitstatus" data-id="${i}">${ICST}<span>Pôr no status</span></button>`:''}</div>
 <button class="vcx" data-a="vitcheiax" aria-label="Fechar">×</button>`;
 el.style.setProperty('--luz',(festa?0:e.luz).toFixed(2));
 document.body.appendChild(el);document.documentElement.classList.add('vc-on');
 if(!jaTem&&!(history.state&&history.state.vcheia))try{history.pushState({vcheia:1},'')}catch(x){}
 const svg=el.querySelector('.vglass svg'),dur=svg?vchAcende(svg,e.ps,festa):0;
 VCH={i,el,volta,img:null,pronto:false};
 requestAnimationFrame(()=>{el.classList.add('on');if(festa)requestAnimationFrame(()=>el.style.setProperty('--luz',e.luz.toFixed(2)))});
 if(dur){el.style.setProperty('--d',dur+'ms');setTimeout(()=>{const bx=el.querySelector('.vcbox');if(bx&&el.isConnected)bx.classList.add('brilha')},dur-600)}
 try{el.focus({preventScroll:true})}catch(er){}
 el.addEventListener('keydown',ev=>{if(ev.key==='Escape'){ev.preventDefault();fechaVcheia();return}
  if(ev.key==='Tab'){const f=[...el.querySelectorAll('button')].filter(b=>!b.disabled&&b.offsetParent);if(!f.length)return;const a=f.indexOf(document.activeElement);
   if(ev.shiftKey&&a<=0){ev.preventDefault();f[f.length-1].focus()}else if(!ev.shiftKey&&a===f.length-1){ev.preventDefault();f[0].focus()}}});
 el.addEventListener('pointermove',ev=>{if(ev.pointerType==='mouse')el.style.setProperty('--tx',((ev.clientX/innerWidth)*2-1).toFixed(3))},{passive:true});
 /* a imagem do status fica pronta antes do toque, depois da animação, para o compartilhar abrir na hora */
 if(e.done)setTimeout(()=>{if(VCH&&VCH.el===el){const v=VCH;v.img=vitStatusImg(i).then(b=>{v.pronto=true;return b}).catch(()=>null)}},dur+500)}
function fechaVcheia(porVoltar,trocando){const el=$('#vcheia');if(!el||el.classList.contains('sai'))return;
 if(trocando){el.remove();VCH=null;return}
 el.classList.add('sai');el.classList.remove('on');const v=VCH&&VCH.volta;VCH=null;setTimeout(()=>el.remove(),420);document.documentElement.classList.remove('vc-on');
 if(!porVoltar&&history.state&&history.state.vcheia)try{history.back()}catch(x){}
 if(v&&v.isConnected)try{v.focus({preventScroll:true})}catch(x){}}
window.addEventListener('popstate',()=>fechaVcheia(true));
try{if(history.state&&history.state.vcheia)history.replaceState(null,'')}catch(x){}
/* a imagem: a janela acesa como está, a luz no chão, o nome, a frase e o link */
const VSTY='.vbg{fill:#0b0908}.vc path{fill:#17130f;fill:color-mix(in oklab,var(--c) 15%,#0c0a08);stroke:#120e0b;stroke-width:1.6;stroke-linejoin:round}.vc path.on{fill:var(--c)}.vsh{mix-blend-mode:soft-light}.vfr{fill:none;stroke:#2b241d;stroke-width:9}.vfr2{fill:none;stroke:#c9a85a;stroke-width:1.2;stroke-opacity:.7}';
function vitSvgImg(t,ps,w,h){const d=new DOMParser().parseFromString(t,'image/svg+xml'),s=d.documentElement;if(!s||s.nodeName!=='svg')return Promise.reject(new Error('svg'));
 const by=[[],[],[],[]];s.querySelectorAll('.vc path').forEach(p=>{const g=+p.getAttribute('data-g');if(by[g])by[g].push(p)});
 by.forEach((l,g)=>{const n=Math.round((ps[g]||0)*l.length);l.forEach(p=>{if(+p.getAttribute('data-o')<n)p.setAttribute('class','on')})});
 const st=d.createElementNS('http://www.w3.org/2000/svg','style');st.textContent=VSTY;s.insertBefore(st,s.firstChild);s.setAttribute('width',w);s.setAttribute('height',h);
 const u=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(s)],{type:'image/svg+xml'})),im=new Image();
 return new Promise((ok,no)=>{im.onload=()=>{URL.revokeObjectURL(u);ok(im)};im.onerror=()=>{URL.revokeObjectURL(u);no(new Error('img'))};im.src=u})}
const linkCurto=()=>LUMEN_URL.replace(/^https?:\/\//,'').replace(/\/$/,'');
function fontesImg(txt){if(!document.fonts||!document.fonts.load)return Promise.resolve();
 return Promise.race([Promise.all(['italic 400 62px Newsreader','500 52px Newsreader','600 36px Figtree','400 31px Figtree'].map(f=>document.fonts.load(f,txt).catch(()=>0))),new Promise(r=>setTimeout(r,1800))])}
function linhasTxt(c,t,max){const L=[];let l='';t.split(/\s+/).forEach(w=>{const x=l?l+' '+w:w;if(l&&c.measureText(x).width>max){L.push(l);l=w}else l=x});if(l)L.push(l);return L}
async function vitStatusImg(i){const e=vitEstado()[i];if(!e)throw new Error('janela');const j=e.j,t=await vitSvg(j.id);if(!t)throw new Error('svg');
 const W=1080,H=1920,wh=1010,ww=Math.round(wh*216/456),wx=Math.round((W-ww)/2),wy=200,L=e.luz,fy=wy+wh+64;
 const rot=`Janela ${j.n} · ${j.nome}`,frase=e.full?j.fim:`${e.done} de ${j.leit.length} leituras acesas.`;
 const [im]=await Promise.all([vitSvgImg(t,e.ps,ww*2,wh*2),fontesImg(rot+frase+'Lumen'+linkCurto())]);
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');
 let g=c.createRadialGradient(W/2,wy+wh*.36,0,W/2,wy+wh*.36,H*.8);g.addColorStop(0,'#26322e');g.addColorStop(.42,'#121917');g.addColorStop(1,'#040605');c.fillStyle=g;c.fillRect(0,0,W,H);
 g=c.createLinearGradient(0,0,W,0);g.addColorStop(0,'rgba(0,0,0,.45)');g.addColorStop(.24,'rgba(0,0,0,0)');g.addColorStop(.76,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.45)');c.fillStyle=g;c.fillRect(0,0,W,H);
 /* a luz no chão: desenhada em 1/4 do tamanho e ampliada, para as bordas ficarem macias em qualquer celular */
 const sm=document.createElement('canvas');sm.width=W/4;sm.height=H/4;const s=sm.getContext('2d');s.scale(.25,.25);s.globalAlpha=.22+.78*L;
 s.beginPath();s.moveTo(W/2-ww*.3,wy+wh*.55);s.lineTo(W/2+ww*.3,wy+wh*.55);s.lineTo(W/2+ww*1.02,fy+30);s.lineTo(W/2-ww*1.02,fy+30);s.closePath();
 g=s.createLinearGradient(0,wy+wh*.55,0,fy+30);g.addColorStop(0,'rgba(255,226,170,.30)');g.addColorStop(.6,'rgba(150,175,255,.12)');g.addColorStop(1,'rgba(150,175,255,0)');s.fillStyle=g;s.fill();
 s.save();s.translate(W/2,fy);s.scale(1,.17);g=s.createRadialGradient(0,0,0,0,0,ww*1.2);g.addColorStop(0,'rgba(245,200,110,.62)');g.addColorStop(.44,'rgba(200,50,70,.28)');g.addColorStop(.72,'rgba(70,100,230,.2)');g.addColorStop(1,'rgba(70,100,230,0)');s.fillStyle=g;s.fillRect(-ww*1.3,-ww*1.3,ww*2.6,ww*2.6);s.restore();
 c.save();c.globalCompositeOperation='screen';c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(sm,0,0,W,H);c.restore();
 const brilho=(cor,b)=>{c.save();c.shadowColor=cor;c.shadowBlur=b;c.drawImage(im,wx,wy,ww,wh);c.restore()};
 brilho(`rgba(110,150,255,${(.08+.3*L).toFixed(2)})`,150);brilho(`rgba(255,214,150,${(.14+.46*L).toFixed(2)})`,64);c.drawImage(im,wx,wy,ww,wh);
 c.textAlign='center';c.textBaseline='alphabetic';
 c.fillStyle='rgba(236,231,221,.7)';c.font='600 36px Figtree, system-ui, sans-serif';c.fillText(rot,W/2,fy+124);
 c.fillStyle='#f6f2ea';c.font='italic 400 62px Newsreader, Georgia, serif';linhasTxt(c,frase,880).slice(0,3).forEach((l,k)=>c.fillText(l,W/2,fy+214+k*78));
 c.font='500 52px Newsreader, Georgia, serif';c.fillText('Lumen',W/2,H-232);
 c.fillStyle='rgba(236,231,221,.62)';c.font='400 31px Figtree, system-ui, sans-serif';c.fillText(linkCurto(),W/2,H-182);
 const b=await new Promise(ok=>{try{cv.toBlob(ok,'image/jpeg',.92)}catch(x){ok(null)}});if(b)return b;
 return await (await fetch(cv.toDataURL('image/jpeg',.92))).blob()}
function baixaArq(b,nome){const u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=nome;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5000)}

/* ----- Lâmpada (Mt 25,1-13): cada dia com oração, leitura, exame, terço, meditação ou novena põe azeite -----
   Um dia sem azeite só diminui a chama; dois dias seguidos apagam, e o primeiro gesto acende de novo. */
function lampDias(){const s=new Set(),add=k=>{if(typeof k==='string'&&k.length===10)s.add(k)};
 Object.entries(S.rot.done||{}).forEach(([k,v])=>{if(v&&v.length)add(k)});(S.ter.log||[]).forEach(x=>x&&add(x.d));(S.ter.via||[]).forEach(add);
 (S.med.log||[]).forEach(x=>x&&add(x.d));(S.con.diaLog||[]).forEach(add);Object.keys((S.cam.perg&&S.cam.perg.dias)||{}).forEach(add);Object.values(S.esc.lidos||{}).forEach(add);Object.keys(S.liv.dias||{}).forEach(add);
 (S.nov.list||[]).forEach(n=>Object.keys(n.days||{}).forEach(add));return s}
function lampEstado(){const s=lampDias(),h=agora();let gap=null;for(let i=0;i<90;i++)if(s.has(dkey(addD(h,-i)))){gap=i;break}
 const nivel=gap===0?3:gap===1?2:gap===2?1:0;let n=0;
 if(nivel){let i=gap,f=0;for(;i<500;i++){if(s.has(dkey(addD(h,-i))))f=0;else if(++f>=2)break}n=(i>=500?i:i-2)+1}
 const sem=[...Array(7)].map((_,i)=>{const d=addD(h,-(6-i));return [s.has(dkey(d)),'DSTQQSS'[d.getDay()],i===6]});return {nivel,n,sem}}
const lampSvg=nv=>`<svg class="lamp f${nv}" viewBox="0 0 46 40" aria-hidden="true"><g class="lchama">${nv?'<ellipse class="lhalo" cx="33" cy="8" rx="9" ry="9"/><path class="lfogo" d="M33 1c3 4 4.5 7.5 0 11.5-4.5-4-3-7.5 0-11.5z"/><path class="lnucleo" d="M33 6c1.2 1.8 1.6 3.2 0 5-1.6-1.8-1.2-3.2 0-5z"/>':'<path class="lfumo" d="M33 13c-2.4-3 2.4-4 0-8"/>'}</g><path class="lcorpo" d="M6 24c0-5 8-8 17-8s14 2 18 0c-2 4-5 6-8 7 1 5-5 9-14 9S6 29 6 24z"/><path class="lfio" d="M6 24c4 2 11 3 17 3 5 0 9-1 12-3"/><circle class="lboca" cx="19" cy="21" r="2.2"/><path class="lpe" d="M14 33h14l-2 4H16z"/></svg>`;
function lampCard(mini){const L=lampEstado(),n=L.n,d=n===1?'dia':'dias';
 const t=mini?(L.nivel===3?`Lâmpada acesa · ${n} ${d}`:L.nivel===2?'Falta azeite hoje':L.nivel===1?'A chama está fraca':'Acenda a lâmpada'):(L.nivel===3?`Lâmpada acesa há ${n} ${d}`:L.nivel===2?'Hoje ainda falta azeite':L.nivel===1?'A chama está fraca':'Acenda a lâmpada hoje');
 const s=L.nivel===3?'Hoje já tem azeite.':L.nivel===2?`Acesa há ${n} ${d}. Uma oração, uma leitura ou o exame mantêm a chama.`:L.nivel===1?'Dois dias sem azeite. Um gesto hoje reacende a chama.':'Uma oração, uma leitura ou o exame acendem a chama.';
 return `<button class="lampc ${mini?'mini':''} n${L.nivel}" data-a="lampinfo"><span class="lampic">${lampSvg(L.nivel)}</span><span class="lampt"><b>${esc(t)}</b><span class="small">${esc(s)}</span></span><span class="lsem" role="img" aria-label="Últimos sete dias: ${L.sem.filter(x=>x[0]).length} com azeite">${L.sem.map(([on,l,hj])=>`<span><i class="${on?'on':''}"></i>${hj?'hoje':l}</span>`).join('')}</span></button>`}
const lampSheet=()=>{const L=lampEstado();return `<div class="lampsh">${lampSvg(L.nivel)}</div><h2>A lâmpada</h2>${santoDiz('lampada',lampMomento(L),{n:L.n})}<p>Na parábola das dez virgens, as prudentes levaram azeite para a lâmpada não apagar enquanto esperavam o noivo.</p>
 <p class="pr"><i>"Vigiai, pois, porque não sabeis o dia nem a hora."</i> <span class="small">(Mt 25,13)</span></p>
 <p>No Lumen, cada dia com oração, leitura, exame de consciência, terço, meditação ou novena põe azeite na sua lâmpada.</p>
 <p>Se faltar um dia, a chama diminui, mas não apaga. Com dois dias seguidos sem azeite, ela se apaga e volta a acender no primeiro gesto. Não é placar: é um lembrete para manter a chama.</p>`};

/* ----- boas-vindas ----- */
let OB=null;
/* a lista tem só três; quem mora em outro país da Europa escolhe o do mesmo horário (decisão do Pedro, 22/12). América Latina depois */
const PAISES=[['ES','Espanha'],['PT','Portugal'],['BR','Brasil']],PAIS_NOTA='O Lumen funciona em toda a Europa: em outro país, escolha o que tem o mesmo horário que o seu. América Latina em breve.';
const bandeira=c=>c&&c.length===2?String.fromCodePoint(...[...c].map(x=>127397+x.charCodeAt(0))):'🌍';
const FLAG3D={VA:'<rect width="90" height="60" fill="#fff"/><rect width="45" height="60" fill="#ffe000"/><g fill="none" stroke-width="2.4" stroke-linecap="round"><path d="M57 42 76 20" stroke="#d4a017"/><path d="M76 42 57 20" stroke="#a8a8a8"/></g><circle cx="58" cy="43" r="3" fill="none" stroke="#a8a8a8" stroke-width="2"/><circle cx="75" cy="43" r="3" fill="none" stroke="#d4a017" stroke-width="2"/><path d="M62 18h10l-1-5-4-3-4 3z" fill="#d4a017"/>',PT:'<rect width="90" height="60" fill="#da291c"/><rect width="36" height="60" fill="#046a38"/><circle cx="36" cy="30" r="11" fill="#ffe900"/><circle cx="36" cy="30" r="7.5" fill="#fff" stroke="#da291c" stroke-width="3"/>',ES:'<rect width="90" height="60" fill="#c60b1e"/><rect y="15" width="90" height="30" fill="#ffc400"/>',
 BR:'<rect width="90" height="60" fill="#009c3b"/><path d="M45 7 83 30 45 53 7 30z" fill="#ffdf00"/><circle cx="45" cy="30" r="13" fill="#002776"/><path d="M32.6 26.5c8.5-1.6 17.6.4 24.9 5l-.8 2.6c-7-4.5-15.6-6.4-23.8-4.9z" fill="#fff"/><g fill="#fff"><circle cx="40" cy="36" r=".9"/><circle cx="44" cy="38.5" r=".9"/><circle cx="48" cy="36.5" r=".9"/><circle cx="51" cy="39" r=".7"/><circle cx="45" cy="41.5" r=".7"/><circle cx="38" cy="39.5" r=".7"/></g>'};
const flag3d=c=>FLAG3D[c]?`<svg class="flag3d" viewBox="0 0 90 60" aria-hidden="true"><defs><clipPath id="fw${c}"><path d="M0 4C15 -2 30 10 45 4S75 -2 90 4V60C75 54 60 66 45 60S15 54 0 60Z"/></clipPath><linearGradient id="fs${c}" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".18" stop-color="#000" stop-opacity=".18"/><stop offset=".36" stop-color="#fff" stop-opacity=".28"/><stop offset=".55" stop-color="#000" stop-opacity=".2"/><stop offset=".74" stop-color="#fff" stop-opacity=".25"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient></defs><g clip-path="url(#fw${c})">${FLAG3D[c]}<rect width="90" height="60" fill="url(#fs${c})"/></g></svg>`:'';
const paisNome=c=>c==='VA'?'Vaticano':(PAISES.find(x=>x[0]===c)||[,''])[1],paisRot=c=>c?bandeira(c)+' '+paisNome(c):'';
const paisPick=(cur,act)=>`<div class="pgrid">${PAISES.map(([c,n])=>`<button class="pflag ${cur===c?'pri':''}" data-a="${act}" data-id="${c}" aria-pressed="${cur===c}">${flag3d(c)}<span>${esc(n)}</span></button>`).join('')}</div>`;
const paisSheet=()=>`<h2>Em que país você mora?</h2><p class="small">O app usa o horário da capital do país. Dá para trocar depois no menu.</p>${paisPick(S.perfil.pais,'setpais')}`;
/* seletor de data do Lumen: três rodas (dia, mês, ano) com a faixa dourada no meio */
const MESES=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const DPH=46;
const dpAnos=()=>{const y=agora().getFullYear(),l=[];for(let a=y-4;a>=y-105;a--)l.push(a);return l};
const dpDias=(m,y)=>m&&y?new Date(y,m,0).getDate():31;
let DPS=null;
function dpParts(){const o=DPS||OB,n=o.nasc;if(o.dp)return o.dp;if(n){const [y,m,d]=n.split('-').map(Number);return o.dp={d,m,y}}return o.dp={d:0,m:0,y:0}}
const dpCol=(k,lab,items,sel)=>`<div class="dcol" data-k="${k}" tabindex="0" role="listbox" aria-label="${lab}"><div class="dpad"></div>${items.map(([v,t])=>`<div class="dit ${v===sel?'on':''}" data-v="${v}" role="option" aria-selected="${v===sel}">${t}</div>`).join('')}<div class="dpad"></div></div>`;
function dpSum(){const p=dpParts();if(!(p.d&&p.m&&p.y))return `<span class="dph">Gire as rodas: dia, mês e ano</span>`;const a=idade(p.y+'-'+pad(p.m)+'-'+pad(p.d));return `<b>${p.d} de <span>${MESES[p.m-1]}</span> de ${p.y}</b><span class="dage">${a} ${a===1?'ano':'anos'}</span>`}
function dpHtml(){const p=dpParts(),nd=dpDias(p.m,p.y);
 return `<div class="dpick" aria-labelledby="obnl"><div class="dsum" id="dsum" aria-live="polite">${dpSum()}</div><div class="dcols"><div class="dband" aria-hidden="true"></div>
 ${dpCol('d','Dia',[[0,'Dia'],...Array.from({length:nd},(_,i)=>[i+1,String(i+1)])],p.d)}${dpCol('m','Mês',[[0,'Mês'],...MESES.map((n,i)=>[i+1,n.slice(0,1).toUpperCase()+n.slice(1)])],p.m)}${dpCol('y','Ano',[[0,'Ano'],...dpAnos().map(y=>[y,String(y)])],p.y)}</div></div>`}
function dpWire(){const root=$('.dpick');if(!root)return;const p=dpParts();
 root.querySelectorAll('.dcol').forEach(c=>{const k=c.dataset.k,its=[...c.querySelectorAll('.dit')];let idx=Math.max(0,its.findIndex(e=>+e.dataset.v===p[k]));c.scrollTop=idx*DPH;let t=0;
  const pick=(i,scroll)=>{i=Math.max(0,Math.min(its.length-1,i));if(scroll)c.scrollTo({top:i*DPH,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
   its.forEach((e,j)=>{e.classList.toggle('on',j===i);e.setAttribute('aria-selected',j===i)});const v=+its[i].dataset.v;if(p[k]===v)return;p[k]=v;
   if(k!=='d'){const nd=dpDias(p.m,p.y);if(p.d>nd)p.d=nd;const dc=root.querySelector('.dcol[data-k=d]');const cur=dc.querySelectorAll('.dit').length-1;if(cur!==nd){const sc=dc.scrollTop;dc.outerHTML=dpCol('d','Dia',[[0,'Dia'],...Array.from({length:nd},(_,i)=>[i+1,String(i+1)])],p.d);dpWire1(root.querySelector('.dcol[data-k=d]'))}}
   $('#dsum').innerHTML=dpSum();if(navigator.vibrate)try{navigator.vibrate(4)}catch(e){}if(window.dpMuda)dpMuda()};
  c.addEventListener('scroll',()=>{clearTimeout(t);t=setTimeout(()=>pick(Math.round(c.scrollTop/DPH),false),90)},{passive:true});
  c.addEventListener('click',e=>{const it=e.target.closest('.dit');if(it)pick(its.indexOf(it),true)});
  c.addEventListener('keydown',e=>{const i=Math.round(c.scrollTop/DPH);if(e.key==='ArrowDown'){e.preventDefault();pick(i+1,true)}if(e.key==='ArrowUp'){e.preventDefault();pick(i-1,true)}});
 });
 function dpWire1(c){const its=[...c.querySelectorAll('.dit')],k='d';let t=0;c.scrollTop=Math.max(0,its.findIndex(e=>+e.dataset.v===p.d))*DPH;
  const pick=(i,scroll)=>{i=Math.max(0,Math.min(its.length-1,i));if(scroll)c.scrollTo({top:i*DPH,behavior:'smooth'});its.forEach((e,j)=>{e.classList.toggle('on',j===i);e.setAttribute('aria-selected',j===i)});p.d=+its[i].dataset.v;$('#dsum').innerHTML=dpSum();if(window.dpMuda)dpMuda()};
  c.addEventListener('scroll',()=>{clearTimeout(t);t=setTimeout(()=>pick(Math.round(c.scrollTop/DPH),false),90)},{passive:true});
  c.addEventListener('click',e=>{const it=e.target.closest('.dit');if(it)pick(its.indexOf(it),true)});
  c.addEventListener('keydown',e=>{const i=Math.round(c.scrollTop/DPH);if(e.key==='ArrowDown'){e.preventDefault();pick(i+1,true)}if(e.key==='ArrowUp'){e.preventDefault();pick(i-1,true)}})}}
/* ----- perfil: tudo editável aqui; usuário e data de nascimento uma vez por semana ----- */
function perfilHtml(){const P=S.perfil,ms=mySaint(),V=Voz(P.santo);
 const trava=k=>podeMudar(k)?'':k==='nasc'?`<span class="pe-lock">Já corrigida uma vez. Não pode mais ser mudada.</span>`:`<span class="pe-lock">Você poderá mudar de novo em ${diasFalta(k)} ${diasFalta(k)===1?'dia':'dias'}.</span>`;
 const nasc=P.nasc?(()=>{const [y,m,d]=P.nasc.split('-').map(Number),a=idade(P.nasc);return `${d} de <span>${MESES[m-1]}</span> de ${y} · ${a} anos`})():'';
 return `<div class="sec pe"><h3>Seu perfil</h3>
 <div class="pe-row"><label class="pe-l" for="pn">Como ${esc(V)} te chama</label><input id="pn" value="${esc(P.nome)}" data-i="pnome" placeholder="Seu nome ou apelido" maxlength="40"></div>
 <div class="pe-row"><span class="pe-l">Nome de usuário</span><div class="pe-v"><b data-noi18n>${P.user?'@'+esc(P.user):'—'}</b>${P.user&&!podeMudar('user')?trava('user'):`<button data-a="peuser">${P.user?'Trocar':'Escolher'}</button>`}</div></div>
 <div class="pe-row"><span class="pe-l">Aniversário</span><div class="pe-v"><b>${nasc||'—'}</b>${P.nasc&&!podeMudar('nasc')?trava('nasc'):`<button data-a="penasc">${P.nasc?'Corrigir':'Informar'}</button>`}</div></div>
 <div class="pe-row"><span class="pe-l">Onde você mora</span><div class="pe-flags">${PAISES.map(([c,n])=>`<button class="pe-f ${P.pais===c?'on':''}" data-a="setpais" data-id="${c}" aria-pressed="${P.pais===c}" title="${esc(n)}">${flag3d(c)}<span>${esc(n)}</span></button>`).join('')}</div>
  <p class="small" style="margin:6px 0 0">${PAIS_NOTA}</p>
  <p class="small" style="margin:6px 0 0">${tzAtual()?`<span>Horário ${({BR:'de Brasília',PT:'de Lisboa',ES:'de Madri',VA:'da Cidade do Vaticano'})[P.pais]}</span>: ${pad(agora().getHours())}:${pad(agora().getMinutes())}`:'<span>Horário do seu aparelho</span>'}</p></div>
 <div class="pe-row"><span class="pe-l">Santo de devoção</span><div class="pe-v"><b>${ms?esc(ms.n):'—'}</b><a class="btn" href="#santos">${ms?'Trocar':'Escolher'}</a></div></div>
 <p class="small pe-n">O nome de usuário pode ser trocado uma vez por semana. A data de nascimento só pode ser corrigida <b>uma única vez</b>.</p></div>`}
let PE=null;
const peUserSheet=()=>`<h2>Seu nome de usuário</h2><p class="small">${esc(Voz(S.perfil.santo))} vai te reconhecer por ele. Letras, números, ponto ou _. De 3 a 20.</p>
 <div class="obuser pe-in"><span aria-hidden="true">@</span><input id="peu" value="${esc(PE.user)}" autocapitalize="none" spellcheck="false" maxlength="20" aria-label="Nome de usuário"></div>
 ${S.perfil.user?'<p class="small">Depois de trocar, só será possível mudar de novo daqui a uma semana.</p>':''}<p class="obmsg" id="pemsg" role="alert"></p><div class="row"><button class="pri" data-a="peusave">Salvar</button></div>`;
const peNascSheet=()=>`<h2>Data de nascimento</h2>${S.perfil.nasc?`<div class="alerta1"><b>Atenção: esta é a sua única correção.</b><span>Depois de salvar, a data de nascimento não poderá mais ser mudada. Confira bem o dia, o mês e o ano.</span></div>`:'<p class="small">Gire as rodas até a data certa.</p>'}<div class="pe-dp">${dpHtml()}</div>
 ${S.perfil.nasc?`<label class="chk1"><input type="checkbox" id="peok"><span>Conferi: esta é a minha data de nascimento verdadeira.</span></label>`:''}<p class="obmsg" id="pemsg" role="alert"></p><div class="row"><button class="pri" data-a="penasave">${S.perfil.nasc?'Salvar de vez':'Salvar'}</button></div>`;
const peSay=t=>{const m=$('#pemsg');if(m)m.textContent=t};
/* ----- cenas com santos: São Miguel barra nomes ofensivos, o santo do dia do aniversário é lembrado -----
   As falas são explicações do Lumen no jeito do santo (sem aspas). Entre aspas, só o que é real, com a fonte. */
const santosDoDia=(m,d)=>D.santos.filter(x=>x.f===pad(m)+'-'+pad(d));
const nomeSanto=l=>l.map(x=>x.n).join(' e ');
/* São Miguel: aparece com o escudo quando alguém tenta um nome ofensivo */
function saoMiguel(alvo,txt){document.querySelectorAll('.miguel').forEach(x=>x.remove());const m=saint('miguel'),rm=RMOT();
 /* cena 2.0: a tela escurece, um feixe de luz desce, São Miguel chega com a espada e as asas, o escudo de prata trava, e a mensagem aparece */
 document.body.insertAdjacentHTML('beforeend',`<div class="miguel" role="alertdialog" aria-modal="true" aria-labelledby="mgt" aria-describedby="mgp"><div class="mg-feixe" aria-hidden="true"></div><div class="mg-raios" aria-hidden="true"></div>
 <div class="mg-s" aria-hidden="true">${SP(m,'width:118px')}<svg class="mg-esc" viewBox="0 0 60 72"><path d="M30 3 56 12v20c0 18-11 31-26 37C15 63 4 50 4 32V12z" fill="#15171d" stroke="#e3e7f0" stroke-width="4"/><path d="M30 17v36M19 30h22" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/></svg><span class="mg-flash"></span></div><div class="mg-chao" aria-hidden="true"></div>
 <div class="mg-txt"><b id="mgt">“Quem como Deus?”</b><small>o significado do nome Miguel, em hebraico</small><p id="mgp">${esc(txt||'Este nome não entra no Lumen. Escolha outro.')}</p></div><button class="mg-ok" data-a="mgok">Entendi</button></div>`);
 const el=document.querySelector('.miguel:last-of-type')||document.querySelector('.miguel'),sv=el.querySelector('.mg-s svg.px2');
 const fecha=()=>{if(!el.isConnected)return;el.classList.add('sai');setTimeout(()=>el.remove(),380);document.removeEventListener('keydown',esc0)},esc0=e=>{if(e.key==='Escape')fecha()};
 document.addEventListener('keydown',esc0);el._fecha=fecha;
 setTimeout(()=>{const b=el.querySelector('.mg-ok');if(b)b.focus({preventScroll:true})},rm?0:1300);
 if(sv&&!rm)setTimeout(()=>{sv.classList.add('reage');setTimeout(()=>sv.classList.remove('reage'),1700)},950);
 setTimeout(fecha,6500);if(navigator.vibrate)try{navigator.vibrate([20,60,40])}catch(e){}}
const idade=n=>{if(!n)return null;const b=new Date(n+'T12:00:00'),t=agora();let a=t.getFullYear()-b.getFullYear();if(t.getMonth()<b.getMonth()||(t.getMonth()===b.getMonth()&&t.getDate()<b.getDate()))a--;return a};
const faixa=n=>{const a=idade(n);return a==null?'':a<18?'menor':'maior'};
const sugUser=n=>String(n||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().trim().replace(/\s+/g,'.').replace(/[^a-z0-9._]/g,'').slice(0,20);
function sendPerfil(){if(window.LUMEN&&window.LUMEN.perfil){const o={};if(S.perfil.pais)o.pais=S.perfil.pais;if(S.perfil.user)o.user=S.perfil.user;if(S.perfil.nasc)o.faixa=faixa(S.perfil.nasc);window.LUMEN.perfil(o)}}
const perfilFalta=()=>!S.perfil.ok||!S.perfil.pais||!S.perfil.user||!S.perfil.nasc;
/* voz do santo de devoção: "São Paulo quer te chamar…", ou o Lumen se a pessoa ainda não escolheu */
const voz=id=>{const s=saint(id);return s?{n:s.n,ela:ehEla(s),art:''}:{n:'o Lumen',ela:false,art:'o'}};
const Voz=id=>{const v=voz(id);return v.n.charAt(0).toUpperCase()+v.n.slice(1)};
const SEMANA=7*864e5;
const podeMudar=k=>{if(k==='nasc')return !(S.perfil.trava||{}).nasc;const t=(S.perfil.trava||{})[k];return !t||Date.now()-t>=SEMANA};
const diasFalta=k=>{const t=(S.perfil.trava||{})[k];return t?Math.max(1,Math.ceil((t+SEMANA-Date.now())/864e5)):0};
const nomeRuim=n=>window.LUMEN_FILTRO&&window.LUMEN_FILTRO.ofensivo(n);
const userRuim=u=>window.LUMEN_FILTRO&&(window.LUMEN_FILTRO.ofensivo(u)||window.LUMEN_FILTRO.reservado(u));
const aniver=()=>{const n=S.perfil.nasc;if(!n)return false;const t=today();return t.slice(5)===n.slice(5)};
function openOnb2(){if(OB)return;const R=RG();OB={step:0,extra:true,nome:S.perfil.nome||'',user:S.perfil.user||'',nasc:S.perfil.nasc||'',pais:S.perfil.pais||'',santo:S.perfil.santo||null,msg:'',vit:{},r:{},re:{},pular:{},semHumor:false};
 if(R.tempo!=null&&R.grau!=null){OB.r.tempo=['5','15','30','60'][R.tempo];OB.pular.tempo=true}if(R.calma&&R.grau!=null){OB.r.calma=R.calma;OB.pular.calma=true}
 const vf=(S.cam.vit||{}).f||{};Object.keys(vf).forEach(k=>OB.vit[k]=true);OB.passos=obPassos();renderOnb()}
function openOnb(){const g=window.LUMEN&&window.LUMEN.conta?window.LUMEN.conta():null,gn=g&&g.nome?g.nome.split(' ')[0]:'';
 OB={step:0,novo:true,nome:S.perfil.nome||gn,user:S.perfil.user||sugUser(g&&g.nome||gn),nasc:S.perfil.nasc||'',pais:S.perfil.pais||paisDoAparelho(),santo:S.perfil.santo||null,msg:'',dp:null,vit:{},r:{},re:{},pular:{},semHumor:false};OB.passos=obPassos();SQ='';SF='todos';renderOnb()}
/* ----- entrada 2.0: as perguntas vêm de js/entrada.js; o santo da pessoa conduz tudo ----- */
const EN=()=>window.AB.entrada;
const EQ=id=>EN().perguntas.find(q=>q.id===id);
const obTelas=()=>EN().perguntas.filter(q=>!q.mesmaTela).map(q=>'q:'+q.id);
/* o país já vem sugerido pelo fuso do aparelho; a pessoa confere no fim */
const paisDoAparelho=()=>{let z='';try{z=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){}
 return /^America\/(Sao_Paulo|Bahia|Fortaleza|Recife|Maceio|Belem|Manaus|Cuiaba|Campo_Grande|Porto_Velho|Rio_Branco|Boa_Vista|Araguaina|Santarem|Eirunepe|Noronha)$/.test(z)?'BR':/^(Europe\/(Lisbon|London|Dublin|Belfast|Jersey|Guernsey|Isle_of_Man)|Atlantic\/(Madeira|Azores|Faroe))$/.test(z)?'PT':/^(Europe\/|Africa\/Ceuta$)/.test(z)?'ES':/^Atlantic\/Canary$/.test(z)?'ES':''};
/* 2.0: o santo primeiro, um cadastro curto (nome e aniversário), a conversa, e só no fim o nome de usuário e o país */
const obPassos=()=>[...(OB.extra?['intro2']:['santo','nome']),...obTelas(),...(OB.extra?[]:['conta']),'caminho'];
const obKey=()=>OB.passos[OB.step];
const obMenor=()=>{const a=idade(OB.nasc||S.perfil.nasc);return a!=null&&a<18};
const obCtx=()=>window.AB.entradaCtx(OB.r,{idade:idade(OB.nasc||S.perfil.nasc)});
const obVT=()=>EN().santoTipo[OB.santo||S.perfil.santo]||'pastor';
function obPula(k){if(!k.startsWith('q:'))return false;const q=EQ(k.slice(2));if(!q)return true;if(OB.pular[q.id])return true;return !window.AB.entradaVisivel(q,OB.r,obCtx())}
function obVai(d){OB.r=Object.assign(window.AB.entradaLimpa(OB.r,{idade:idade(OB.nasc||S.perfil.nasc)}),obFixas());let i=OB.step+d;while(i>0&&i<OB.passos.length-1&&obPula(OB.passos[i]))i+=d;OB.step=Math.max(0,Math.min(OB.passos.length-1,i))}
/* respostas que vêm de antes (regra antiga de quem já usa) e não podem ser apagadas pela limpeza */
const obFixas=()=>{const f={};Object.keys(OB.pular||{}).forEach(k=>{if(OB.r[k]!==undefined)f[k]=OB.r[k]});return f};
function obLinha(obj,hmap,serio){if(!obj)return '';if(obj.todos!==undefined)return obj.todos;const t=obVT();if(OB.semHumor&&hmap&&hmap[t]&&serio&&serio[t])return serio[t];return obj[t]||''}
const obAbre=q=>window.AB.entradaFala(q,OB.r,obCtx(),obVT(),OB.semHumor);
const obPlano=()=>window.AB.entradaPlano(OB.r,{base:GRAU_BASE,idade:idade(OB.nasc||S.perfil.nasc)});
const obOps=q=>window.AB.entradaOps(q,OB.r,obCtx());
const obMarc=(q,o)=>q.tipo==='um'?OB.r[q.id]===o:(OB.r[q.id]||[]).includes(o);
const obOpsHtml=q=>`<div class="obops ${q.tipo==='varios'?'multi':''}" data-qb="${q.id}" role="${q.tipo==='um'?'radiogroup':'group'}" aria-label="${esc(window.AB.entradaTitulo(q,OB.r,obCtx()))}">${obOps(q).map(([o,l])=>`<button class="obop ${obMarc(q,o)?'on':''}" data-a="obq" data-q="${q.id}" data-o="${esc(o)}" aria-pressed="${obMarc(q,o)}">${esc(l)}</button>`).join('')}</div>`;
const obRespondida=q=>q.tipo==='um'?!!OB.r[q.id]:(OB.r[q.id]||[]).length>0;
function obFala(t,so){const sel=saint(OB.santo);if(!t)return '';if(so)return `<div class="obfala obfc"><p id="obfalat">${esc(t)}</p></div>`;return `<div class="obfala">${sel?SP(sel,'width:46px;animation:bob 1.6s steps(2) infinite'):'<span class="obmark obmk" aria-hidden="true"><i></i><i></i></span>'}<p id="obfalat">${esc(t)}</p></div>`}
/* ----- a conversa: o santo fica no palco o tempo todo, a fala dele é a pergunta, ele reage a cada resposta e o vitral atrás dele se acende ----- */
const obTxt=t=>String(t||'').split('{nome}, ').join(OB.nome?OB.nome+', ':'').split(', {nome}').join(OB.nome?', '+OB.nome:'').split('{nome}').join(OB.nome||'');
const obConv=k=>k==='nome'||k==='conta'||k.startsWith('q:');
let cvT=0;const cvPara=()=>{clearTimeout(cvT);cvT=0;const c=$('#onb .cv');if(c)c.classList.remove('reage')};
function cvFala(t,troca){const p=$('#obfalat');if(!p)return;t=obTxt(t);t=t.charAt(0).toUpperCase()+t.slice(1);p.setAttribute('aria-label',t);
 p.innerHTML=t.split(' ').map((w,i)=>`<span class="cvw" style="--i:${i}" aria-hidden="true">${esc(w)}</span>`).join(' ');p.classList.toggle('curta',t.length<34);p.classList.toggle('longa',t.length>92);
 if(troca){const l=$('#cvlive');if(l)l.textContent=t}}
const obFalaTroca=t=>{if($('#onb .cv')){cvFala(t,true);cvGesto()}};
function cvGesto(){const v=$('#onb .cv-s svg.px2');if(v)tocaSanto(v)}
/* cada resposta acende mais um pedaço do vitral, a partir do santo */
function cvLuz(){const c=$('#onb .cv');if(!c||!c._P)return;const N=OB.passos.length-1,k=Math.round(c._P.length*Math.min(1,Math.max(0,(OB.step+(c.classList.contains('reage')?1:0)-(OB.extra?0:1))/(N-1))));let a=0;
 c._P.forEach((p,i)=>{const on=i<k;if(on!==p.classList.contains('on')){p.style.transitionDelay=RMOT()?'0ms':(on?(a++)*13:0)+'ms';p.classList.toggle('on',on)}})}
function cvMonta(sel){const el=$('#onb');el.innerHTML=`<div class="ob cv" data-s="${esc(OB.santo||'')}"><div class="cv-top"><button class="cv-v" data-a="obb" aria-label="Voltar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button><div class="obprog"><span id="cvcap"></span><div class="obbar" aria-hidden="true"><i id="cvbar"></i></div></div></div>
 <div class="cv-palco" aria-hidden="true"><div class="cv-cam"><div class="cv-jan"></div><div class="cv-feixe"></div><div class="cv-chao"></div><div class="cv-s">${sel?SP(sel):`<span class="cv-vela">${IC.vela}</span>`}</div></div></div>
 <h1 class="cv-fala" id="obfalat"></h1><div class="cv-corpo"></div><div class="foot"></div><p class="so" id="cvlive" aria-live="polite"></p></div>`;
 vitSvg('fund').then(t=>{const c=$('#onb .cv'),g=c&&c.querySelector('.cv-jan');if(!t||!g||g.firstChild)return;g.innerHTML=t.replace(/vsh-fund/g,'cv-vsh');
  c._P=[...g.querySelectorAll('.vc path')].map((p,i)=>{const m=/M\s*(-?[\d.]+)[ ,]+(-?[\d.]+)/.exec(p.getAttribute('d'))||[0,100,200];return [Math.hypot(+m[1]-100,(+m[2]-215)*.8)+(i*37%29),p]}).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);requestAnimationFrame(()=>requestAnimationFrame(cvLuz))});
 return el.querySelector('.cv')}
function cvNasc(){const [y,m,d]=(OB.nasc||'--').split('-');if(!OB.dt)OB.dt={d:d?String(+d):'',m:m?String(+m):'',y:y||''};const t=OB.dt;
 return `<fieldset class="cv-nasc"><legend>Seu aniversário</legend><div class="cv-data"><input id="obd" data-dt="d" inputmode="numeric" maxlength="2" placeholder="Dia" aria-label="Dia" autocomplete="bday-day" value="${esc(t.d)}"><input id="obm" data-dt="m" inputmode="numeric" maxlength="2" placeholder="Mês" aria-label="Mês, em número" autocomplete="bday-month" value="${esc(t.m)}"><input id="oby" data-dt="y" inputmode="numeric" maxlength="4" placeholder="Ano" aria-label="Ano" autocomplete="bday-year" value="${esc(t.y)}"></div></fieldset>`}
function renderConversa(k){cvPara();const sel=saint(OB.santo);let c=$('#onb .cv');const novo=!c||c.dataset.s!==(OB.santo||'');if(novo)c=cvMonta(sel);
 const q=k.startsWith('q:')?EQ(k.slice(2)):null,N=OB.passos.length,cap=q?(EN().capitulos.find(x=>x[0]===q.cap)||[])[1]:'Você';
 $('#cvcap').textContent=cap||'';$('#cvbar').style.width=Math.round((OB.step+1)/N*100)+'%';c.querySelector('.cv-v').hidden=OB.step===0;
 const T=EN().telas,msg=`<p class="obmsg" id="obmsg" role="alert">${esc(OB.msg||'')}</p>`;let h='',f='',bt='Continuar',dis=false,foot=true;
 if(k==='nome'){f=obLinha(T.nome.fala);h=`<label class="oblab" for="obname">Seu nome ou apelido</label><input id="obname" value="${esc(OB.nome)}" autocomplete="given-name" maxlength="40" enterkeyhint="next">${cvNasc()}<p class="obhint">Confira bem a data: depois de entrar, só dá para corrigir uma vez. A idade só serve para o Lumen se adaptar a você.</p>${msg}`}
 if(k==='conta'){f=obLinha(T.conta.fala);dis=!OB.pais;h=`<label class="oblab" for="obuser">Seu nome de usuário</label><div class="obuser"><span aria-hidden="true">@</span><input id="obuser" value="${esc(OB.user)}" placeholder="seu.nome" autocapitalize="none" autocomplete="username" spellcheck="false" maxlength="20"></div><p class="obhint">Só seu: ninguém mais pode usar. De 3 a 20 letras, números, ponto ou _. Depois de hoje, dá para trocar uma vez por semana.</p><p class="oblab" id="obpl">País onde você mora</p><div role="group" aria-labelledby="obpl">${paisPick(OB.pais,'obpais')}</div><p class="obhint">${PAIS_NOTA}</p>${msg}`}
 if(q){const dep=EN().perguntas.filter(x=>x.mesmaTela===q.id);f=OB.re[q.id]&&obRespondida(q)&&q.tipo!=='um'?OB.re[q.id]:obAbre(q);foot=!obSozinha(q);dis=!obRespondida(q);
  h=`${q.sub?`<p class="cv-sub">${esc(q.sub)}</p>`:''}${obOpsHtml(q)}${dep.map(x=>`<h2 class="obh2">${esc(window.AB.entradaTitulo(x,OB.r,obCtx()))}</h2>${obOpsHtml(x)}`).join('')}<p class="obmsg" id="obmsg" role="alert"></p>`}
 const cp=c.querySelector('.cv-corpo'),ft=c.querySelector('.foot');c.classList.toggle('cheia',!!q&&(q.ops.length>6||q.tipo==='varios')||k==='conta');
 cp.innerHTML=h;cp.classList.remove('entra');void cp.offsetWidth;cp.classList.add('entra');
 ft.hidden=!foot;ft.innerHTML=`<button class="pri" style="width:100%" data-a="obn" ${dis?'disabled':''}>${bt}</button>`;
 cvFala(f);cvLuz();if(novo&&sel)setTimeout(cvGesto,700)}
/* pergunta de uma resposta só: o toque já responde. O santo reage e a conversa segue sem apertar Continuar */
const obSozinha=q=>q.tipo==='um'&&!EN().perguntas.some(x=>x.mesmaTela===q.id);
function cvSegue(){cvPara();if(!OB)return;OB.msg='';obVai(1);renderOnb();$('#onb').scrollTop=0}
function cvReage(t){const c=$('#onb .cv');if(!c){cvSegue();return}cvPara();c.classList.add('reage');cvLuz();cvGesto();const el=$('#onb');if(el.scrollTop>0)el.scrollTo({top:0,behavior:RMOT()?'auto':'smooth'});
 if(t)cvFala(t,true);const ft=c.querySelector('.foot');ft.hidden=false;ft.innerHTML=`<button class="cv-seg" data-a="cvsegue">Seguir</button>`;
 if(!RMOT())cvT=setTimeout(cvSegue,t?Math.min(4200,1500+obTxt(t).length*30):700)} /* tempo de ler; tocar em Seguir adianta */
function renderOnb(){const el=$('#onb');DPS=null;if(!OB){el.innerHTML='';return}if(!OB.passos)OB.passos=obPassos();
 const k=obKey();if(obConv(k)){renderConversa(k);return}cvPara();
 const st=OB.step,sel=saint(OB.santo),N=OB.passos.length;let h='';
 const cap=k==='caminho'?'Seu caminho':k==='intro2'?'Lumen 2.0':'Você';
 const prog=`<div class="obprog"><span>${esc(cap||'')}</span><div class="obbar" aria-hidden="true"><i style="width:${Math.round((st+1)/N*100)}%"></i></div></div>`;
 const foot=(btn,dis,extra)=>`<div class="foot"><button class="pri" style="width:100%" data-a="obn" ${dis?'disabled':''}>${btn}</button>${extra||''}${st>0?'<button class="obback" data-a="obb">Voltar</button>':''}</div>`;
 if(k==='santo')h=`<p class="obk">Boas-vindas ao Lumen</p><h1>Quem vai caminhar com você?</h1><p class="small">Escolha seu santo de devoção. Ele te acompanha no app e conversa com você. Dá para trocar depois.</p>${saintFilters()}<div class="sgrid" id="sg">${saintGrid(OB.santo,'obpick')}</div>${foot(sel?'Seguir com '+esc(sel.n):'Escolher depois')}`;
 if(k==='intro2'){const ms=mySaint()||saint('fatima');h=`${obFala(`${OB.nome?esc(OB.nome)+', o':'O'} Lumen 2.0 chegou!`)}<h1>O que há de novo</h1>
 <div class="nov20">
  <div class="obcard nvc"><span class="nvi">${SP(ms,'width:40px')}</span><div><b>Santos vivos</b><span class="small">120 santos que respiram, piscam e reagem ao seu toque, cada um do seu jeito.</span></div></div>
  <div class="obcard nvc"><span class="nvi">${IC.vela}</span><div><b>Sua regra de vida</b><span class="small">Poucas coisas, todo dia, do seu tamanho. O Lumen monta com você e acompanha o seu caminho.</span></div></div>
  <div class="obcard nvc"><span class="nvi">${IC.estudo}</span><div><b>Vitrais que acendem</b><span class="small">Leia na Biblioteca e veja as janelas da sua catedral se acenderem.</span></div></div>
  <div class="obcard nvc"><span class="nvi"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l1.9 7.1L21 11l-7.1 1.9L12 22l-1.9-9.1L3 11l7.1-1.9z" fill="currentColor"/></svg></span><div><b>Advento e Natal</b><span class="small">O app inteiro se prepara para o Natal, com presépio e uma abertura nova.</span></div></div>
 </div>
 <p class="small" style="margin-top:14px">Para montar a sua regra: umas perguntas de um toque, uns 2 minutos. As respostas ficam só na sua conta.</p>${foot('Começar',false,'<button class="obback" data-a="obadiar">Agora não</button>')}`}
 if(k==='caminho')h=obCaminhoHtml();
 el.innerHTML=`<div class="ob"><div class="obtop"><span class="obmark" aria-hidden="true"><i></i><i></i></span>${prog}</div><div class="obst" style="animation:obIn .45s cubic-bezier(.2,.8,.2,1)">${h}</div></div>`;
 if(k==='caminho'){const g=$('.obvg2');if(g){const pinta=()=>{const j0=VIT()[0],svg=g.querySelector('svg');if(!svg||!j0)return;svg.querySelectorAll('.vc path').forEach(p=>{const l=j0.leit[+p.dataset.g];p.classList.toggle('on',!!(l&&(OB.vit[l.id]||vitProg(l)>=1)))})};if(g.querySelector('svg'))pinta();else vitSvg(g.dataset.vj).then(t=>{if(t&&g.isConnected){g.innerHTML=t;pinta()}})}}
}
const EXN={casado:'casados',namoro:'quem namora',pais:'pais e mães',estudo:'estudantes',trabalho:'quem trabalha',chefe:'quem tem pessoas sob a sua responsabilidade'};
function obCaminhoHtml(){const P=obPlano(),E=EN(),sel=saint(OB.santo);
 const pr=P.ids.map(k=>[P.horas[k]||RGP[k][2],k]).sort((a,b)=>a[0].localeCompare(b[0]));
 const exN=P.exame.map(x=>EXN[x]).filter(Boolean),nv=VIT()[0]?VIT()[0].leit.filter(l=>OB.vit[l.id]||vitProg(l)>=1).length:0;
 const st=P.santos.map(id=>saint(id)).filter(x=>x&&x.id!==(OB.santo||S.perfil.santo));
 return `<div class="obcam">${sel?`<div class="santinho obcs">${SP(sel,'width:84px;margin:auto;animation:descend .9s both,bob 1.6s steps(2) 1s infinite')}</div>`:''}${obFala(obLinha(E.final.fala,E.final.h,E.final.serio),!!sel)}<h1>${esc(E.final.titulo)}</h1>
 <div class="obcard"><div class="rqgrau">${grauIc(P.grau)}<span>Degrau ${P.grau+1}: <b>${esc(GRAUS[P.grau][0])}</b>, ${esc(GRAUS[P.grau][1])}</span></div>
 <ol class="rqlist">${pr.map(([h,k],n)=>`<li style="--n:${n}"><b>${esc(RGP[k][0])}</b><span>${h} · ${RGP[k][1]} min</span></li>`).join('')}<li style="--n:${pr.length}"><b>Com a Igreja</b><span>${P.missa==='semana'?'domingo e semana':'domingo'}</span><small>${P.missa==='semana'?'A Missa no domingo e nos dias de semana em que você puder.':'A Missa de domingo e dos dias de preceito.'}</small></li></ol></div>
 <div class="obcard obcamv"><span class="vglass obvg2" data-vj="${VIT()[0]?VIT()[0].id:''}">${VIT()[0]?VSVG[VIT()[0].id]||'':''}</span><div><b>Sua primeira janela</b><span class="small">Janela I · Os fundamentos. ${nv?nv+' de 4 leituras acesas.':'Cada leitura acende um pedaço, em Estudo › Vitrais.'}</span></div></div>
 <div class="obcard"><b>Seu exame de consciência</b><span class="small">${exN.length?'Com as perguntas para '+esc(exN.join(', ')):'Com as perguntas para todos'}.</span></div>
 ${(()=>{const T=PG().trilhas,l=Object.entries(P.trilhas).map(([k,p])=>T[k]?`<li><b>${esc(T[k].n)}</b><span>${esc(T[k].passos[p])}</span></li>`:'').concat(P.conf?[`<li><b>${esc(T.conf.tipos[P.conf.k])}</b><span>${esc(T.conf.passos[P.conf.p])} · só no seu celular</span></li>`]:[]);return l.length?`<div class="obcard"><b>Seus próximos passos</b><ul class="obtr">${l.join('')}</ul><span class="small">O Lumen acompanha cada passo em Caminho › Seu progresso.</span></div>`:''})()}
 ${P.notas.map(k=>E.notas[k]?`<p class="rqnota">${esc(E.notas[k])}</p>`:'').join('')}
 ${st.length?`<p class="rqnota">Para rezar com você nesse momento: ${st.map(x=>esc(x.n)).join(' e ')}.</p>`:''}
 ${OB.extra&&S.perfil.priv?'':privCaixa(idade(OB.nasc||S.perfil.nasc))}
 </div><div class="foot"><button class="pri" style="width:100%" data-a="obdone">${OB.extra?'Começar':'Entrar no Lumen'}</button><button class="obback" data-a="obb">Voltar</button></div>`}

/* ================= AÇÕES ================= */
const A={};
A.precook=()=>{lsSet('preco-ok',today());const c=$('.precoc');if(c)c.remove()};
A.assver=()=>menuAbre('assina');A.travamenu=b=>menuAbre(b.dataset.id);A.travafim=()=>window.LUMEN.verTravaFim();
A.japaguei=async b=>{b.disabled=true;b.textContent='Enviando…';const ok=await window.LUMEN.avisaPago();if(ok){if(!ASSI().teste)lsSet('pagou',today());b.textContent='Aviso enviado. Já vamos conferir.'}else{b.disabled=false;b.textContent='Já paguei';toast('Não foi possível avisar agora. Confira a internet.')}};
A.agfeito=b=>{const c=document.querySelector(`[data-c="hab"][data-id="${CSS.escape(b.dataset.id)}"]`);if(c&&!c.checked)c.click()};
A.entrafila=async b=>{b.disabled=true;if(await window.LUMEN.entraFila()){lsSet('fila',today());b.textContent='Você está na lista de espera'}else{b.disabled=false;toast('Não foi possível agora. Confira a internet.')}};
A.avnao=()=>{lsSet('aviso-ok',today());const c=$('.precoc');if(c)c.remove()};
A.avliga=async()=>{const ok=await window.LUMEN.avLiga();lsSet('aviso-ok',today());toast(ok?'Combinado: o celular avisa 3 dias antes.':'O celular não deixou ligar os avisos. O app avisa quando você abrir.');MENU!==null?menuPinta():render()};
A.assics=()=>{try{const u=URL.createObjectURL(new Blob([assIcs()],{type:'text/calendar;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download='lumen-renovar.ics';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(u);a.remove()},4000);toast('Arquivo baixado. Abra para pôr no calendário.')}catch(e){toast('Não deu para criar o arquivo aqui.')}};
A.ajuda=()=>openSheet(ajudaSheet);
A.ajudaenv=async b=>{const t=(($('#ajtx')||{}).value||'').trim(),c=(($('#ajct')||{}).value||'').trim(),m=$('#ajmsg');if(t.length<5){if(m)m.textContent='Escreva um pouco mais sobre o que aconteceu.';return}
 if(!(window.LUMEN&&window.LUMEN.ajudaEnviar)){if(m)m.textContent='Sem conexão com a nuvem agora. Tente de novo com internet.';return}
 b.disabled=true;b.textContent='Enviando…';const ok=await window.LUMEN.ajudaEnviar(t,c);if(ok){closeSheet();toast('Mensagem enviada. Obrigado!')}else{b.disabled=false;b.textContent='Enviar';if(m)m.textContent='Não deu para enviar agora. Confira a internet e tente de novo.'}};
/* vitrais e lâmpada */
A.vitluz=()=>{try{DeviceOrientationEvent.requestPermission().then(r=>{if(r==='granted'){lsSet('vitluzok',1);VTILT='ios-ok';vitMotion();const b=$('.vluzbtn');if(b)b.remove()}else toast('Sem permissão, a luz fica parada.')})}catch(e){}};
A.vitfoco=b=>{const i=+b.dataset.id;if(i===VJ){vitCheia(i,false);return}VJ=i;vitScrollTo(i,true);vitInfoUpd()};
A.vitcheia=b=>vitCheia(+b.dataset.id,false);
A.vitcheiax=()=>fechaVcheia();
A.vitstatus=async b=>{const i=+b.dataset.id,e=vitEstado()[i];if(!e||b.dataset.ocupado)return;const j=e.j,lb=b.querySelector('span'),t0=lb?lb.textContent:'';b.dataset.ocupado=1;b.setAttribute('aria-busy','true');
 try{const v=VCH&&VCH.i===i?VCH:null;if(lb&&!(v&&v.pronto))lb.textContent='Preparando a imagem…';let bl=v&&v.img?await v.img:null;if(!bl)bl=await vitStatusImg(i);
  const nome=`Lumen - Janela ${j.n}.jpg`,f=new File([bl],nome,{type:'image/jpeg'}),txt=(e.full?`Acendi a Janela ${j.n} do Lumen: ${j.nome}.`:`Estou acendendo a Janela ${j.n} do Lumen: ${j.nome}.`)+'\n'+LUMEN_URL;
  if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],text:txt});return}catch(x){if(x&&x.name==='AbortError')return}}
  baixaArq(bl,nome);toast('Imagem salva. No WhatsApp, toque em Status e escolha a imagem.')}
 catch(x){toast('Não consegui fazer a imagem agora. Tente de novo.')}
 finally{delete b.dataset.ocupado;b.removeAttribute('aria-busy');if(lb)lb.textContent=t0}};
A.vitjali=b=>{const id=b.dataset.id,m=vitMarc();if(m[id])delete m[id];else m[id]=today();save('cam');render()};
A.vitcap=b=>{const l=vitLeit(b.dataset.id);if(!l)return;const ab=l.bib[0];S.esc.plano=Object.keys(D.planos).find(k=>D.planos[k][1].some(x=>x[0]===ab))||'nt';save('esc');location.hash='#escrituras';
 setTimeout(()=>{const el=document.querySelector(`[data-id="${ab}-${l.bib[1]}"]`);if(el)el.scrollIntoView({block:'center',behavior:'smooth'})},400)};
A.vitler=async b=>{const l=vitLeit(b.dataset.id);if(!l)return;let bk=vitBook(l);
 if(!bk){if(!PRE)await loadPre();const p=(PRE||[]).find(x=>x.id===l.pre);if(!p){toast('Este livro ainda não chegou ao seu aparelho. Tente de novo com internet.');return}
  bk={id:uidg(),tit:p.tit,aut:p.aut||'',tema:p.tema||'',st:'lendo',cit:[],add:today(),pre:p.id,txt:{id:'pre:'+p.id,name:p.tit},capa:p.capa||null};S.liv.books.unshift(bk);save('liv')}
 openReader(bk.id)};
A.lampinfo=()=>openSheet(lampSheet);
A.rotedit=()=>openSheet(rotSheet);
A.prs=b=>openSheet(prSheet(b.dataset.id));
A.prdone=b=>{const k=b.dataset.id;closeSheet();if(k==='manha')autoHabit(/manh[ãa]/i,'oração da manhã');if(k==='noite')autoHabit(RE.exame,'exame do dia');if(k==='angelus'||k==='regina')autoHabit(/angelus|regina/i,'Angelus');toast('Amém. Que Deus abençoe seu dia.');render()};
A.gomis=()=>{T={step:0,set:null,kind:'mis',d:today(),started:true};lsSet('terco-run',T);location.hash='#terco'};
let bubT=null;
A.speak=()=>{const ms=mySaint();const b=$('#bub');if(!b)return;if(!ms){location.hash='#santos';return}
 const t=ms.fala||(ms.n+', rogai por nós.');clearInterval(bubT);b.hidden=false;b.classList.remove('out');b.innerHTML='<p></p><button data-a="saint" data-id="'+ms.id+'">Ver santinho</button>';const p=b.querySelector('p');let i=0;
 const st=matchMedia('(prefers-reduced-motion:reduce)').matches?t.length:0;i=st;p.textContent=t.slice(0,i);
 bubT=setInterval(()=>{i+=2;p.textContent=t.slice(0,i);if(i>=t.length){clearInterval(bubT);setTimeout(()=>{b.classList.add('out');setTimeout(()=>{b.hidden=true},300)},6000)}},28);
 const w=$('.hero .who .px');if(w)tocaSanto(w)};
A.flip=b=>{b.classList.toggle('f')};
A.habdel=b=>{S.rot.habits=S.rot.habits.filter(x=>x.id!==b.dataset.id);save('rot');refreshSheet();render()};
A.habadd=()=>{const n=$('#nh').value.trim();if(!n){$('#nh').focus();return}S.rot.habits.push({id:uidg(),nome:n.slice(0,60),hora:$('#nhh').value||'12:00'});save('rot');refreshSheet();render()};
A.saint=b=>openSheet(saintSheet(b.dataset.id));
A.pick=async b=>{const s=saint(b.dataset.id);S.perfil.santo=s.id;save('perfil');closeSheet();render();if(RMOT())celebrate(s.n+' agora é seu santo de devoção');else await cenaSanto(s,{linha:'agora é seu santo de devoção',ok:'Amém'});checkMedals()};
A.sf=b=>{SF=b.dataset.id;if(OB)renderOnb();else render()};
A.obpick=b=>{OB.santo=b.dataset.id;$$('#sg .sc').forEach(e=>{e.classList.toggle('sel',e.dataset.id===OB.santo);e.setAttribute('aria-pressed',e.dataset.id===OB.santo)});const f=$('.ob .foot .pri');if(f)f.textContent='Continuar com '+saint(OB.santo).n};
const obSay=t=>{OB.msg=t;const m=$('#obmsg');if(m){m.textContent=t;if(t)try{m.scrollIntoView({block:'center',behavior:RMOT()?'auto':'smooth'})}catch(e){}}}; /* o erro precisa aparecer: rola até ele */
A.obn=async b=>{const k=obKey();
 if(k==='nome'){const n=($('#obname').value||'').trim().replace(/\s+/g,' ').slice(0,40);OB.nome=n;if(!n){obSay('Escreva o seu nome ou apelido.');return}if(nomeRuim(n)){obSay('');saoMiguel($('#onb .ob'),'Esse nome não entra no Lumen. Escolha outro.');return}
  const t=OB.dt||{},dd=+t.d,mm=+t.m,yy=+t.y,dt=new Date(yy,mm-1,dd),vale=dd&&mm&&String(t.y).length===4&&dt.getFullYear()===yy&&dt.getMonth()===mm-1&&dt.getDate()===dd,d=vale?yy+'-'+pad(mm)+'-'+pad(dd):'',a=idade(d);
  if(!dd||!mm||!yy){obSay('Falta o seu aniversário: dia, mês e ano.');return}if(!d||a==null||a<3||a>115){obSay('Essa data não existe. Confira o dia, o mês e o ano com 4 números.');return}
  if((a<7||a>95)&&OB.confere!==d){OB.confere=d;obSay(`${a} anos? Se estiver certo, toque em Continuar de novo.`);return}
  OB.nasc=d;const l=santosDoDia(mm,dd);OB.santoDia=l.length?l[0].id:'';const T=EN().telas.nome;OB.msg='';obSay('');if(document.activeElement)document.activeElement.blur();
  cvReage(l.length?T.festa.todos.split('{santo}').join(l[0].n):obLinha(T.reacao));return}
 if(k==='conta'){if(!OB.pais){obSay('Escolha o país onde você mora.');return}const u=($('#obuser').value||'').trim().replace(/^@/,'').toLowerCase();OB.user=u;
  if(!/^[a-z0-9._]{3,20}$/.test(u)){obSay('O nome de usuário precisa ter de 3 a 20 letras, números, ponto ou _.');return}
  if(userRuim(u)){obSay('');saoMiguel($('#onb .ob'),'Esse nome de usuário não entra no Lumen. Escolha outro.');return}
  if(u!==S.perfil.user&&window.LUMEN&&window.LUMEN.claimUser){if(b){b.disabled=true;b.textContent='Conferindo…'}const r=await window.LUMEN.claimUser(u,S.perfil.user||'');if(b){b.disabled=false;b.textContent='Continuar'}
   if(r==='taken'){obSay('Esse nome de usuário já está em uso. Escolha outro.');return}
   if(r==='offline'){obSay('Sem conexão para conferir o nome de usuário. Tente de novo com internet.');return}}}
 if(k.startsWith('q:')&&!obRespondida(EQ(k.slice(2)))){obSay('Escolha uma opção para continuar.');return}
 if(k==='santo'&&OB.santo){if(b)b.disabled=true;await cenaSanto(saint(OB.santo),{linha:'vai caminhar com você'});if(!OB)return}
 OB.msg='';obVai(1);renderOnb();$('#onb').scrollTop=0};
A.obb=()=>{cvPara();obVai(-1);OB.msg='';renderOnb();$('#onb').scrollTop=0};
A.obq=b=>{const q=EQ(b.dataset.q),o=b.dataset.o;if(!q||!OB)return;
 if(q.tipo==='um')OB.r[q.id]=o;
 else{let l=(OB.r[q.id]||[]).slice();const on=!l.includes(o);
  if(on){if(q.unico&&q.unico.includes(o))l=[o];else{l=l.filter(x=>!(q.unico||[]).includes(x));if(q.max&&l.length>=q.max){toast(`Escolha até ${q.max}.`);return}l.push(o);const dep=q.requer&&q.requer[o];if(dep&&!l.includes(dep))l.push(dep)}}
  else{l=l.filter(x=>x!==o);if(q.requer)Object.entries(q.requer).forEach(([a,dep])=>{if(dep===o)l=l.filter(x=>x!==a)})}
  OB.r[q.id]=l}
 if(q.id==='foco'||q.id==='motivo')OB.semHumor=(OB.r.foco||[]).includes('sofrimento')||OB.r.motivo==='dificil';
 const tela=q.mesmaTela?EQ(q.mesmaTela):q;let ro=o,rc=(q.reacao||{})[o];if(rc&&rc.mesmo){ro=rc.mesmo;rc=q.reacao[ro]}
 const so=obSozinha(q),rt=rc&&obMarc(q,o)?obLinha(rc,(q.hr||{})[ro],(q.serioR||{})[ro]):'';
 if(so){}else if(rt){OB.re[tela.id]=rt;obFalaTroca(rt)}
 else if(q.tipo==='um'&&OB.re[tela.id]){delete OB.re[tela.id];obFalaTroca(obAbre(tela))}
 $$(`#onb [data-q="${q.id}"]`).forEach(x=>{const on=obMarc(q,x.dataset.o);x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)});
 EN().perguntas.filter(x=>x.mesmaTela===tela.id&&x.id!==q.id).forEach(x=>{const bx=$(`#onb [data-qb="${x.id}"]`);if(!bx)return;const ok=new Set(obOps(x).map(o=>o[0]));if(Array.isArray(OB.r[x.id]))OB.r[x.id]=OB.r[x.id].filter(v=>ok.has(v));else if(OB.r[x.id]&&!ok.has(OB.r[x.id]))delete OB.r[x.id];bx.outerHTML=obOpsHtml(x)});
 const bt=$('#onb .foot .pri');if(bt)bt.disabled=!obRespondida(tela);obSay('');
 if(navigator.vibrate)try{navigator.vibrate(6)}catch(e){}
 if(so)cvReage(rt)};
A.cvsegue=()=>cvSegue();
A.obadiar=()=>{const r=RG();r.evAdiado=today();save('regra');OB=null;renderOnb();render()};
A.obabrir=()=>{const r=RG();delete r.evAdiado;openOnb2()};
A.mesconv=()=>{const r=RG(),n=pgDias30(),fx=pgFaixa(n),pass=['intro','fe',fx==='baixo'?'atrapalhou':'tempo'];
 pgTrAtivas().forEach(([t])=>pass.push('tr:'+t));if(pgConf())pass.push('conf');pass.push('foco','fim');
 CV={i:0,pass,r:{foco:(r.foco||[]).slice()},tr:{},n,fx,re:''};openSheet(convSheet)};
A.mesr=b=>{if(!CV)return;const k=CV.pass[CV.i],q=convQ(k),o=b.dataset.o;if(!q)return;
 if(q.tipo==='um'){CV.r[q.id]=o;if(k.startsWith('tr:'))CV.tr[k.slice(3)]=o}
 else{let l=(CV.r[q.id]||[]).slice();if(l.includes(o))l=l.filter(x=>x!==o);else{if(q.max&&l.length>=q.max){toast(`Escolha até ${q.max}.`);return}l.push(o)}CV.r[q.id]=l}
 let rc=(q.reacao||{})[o];if(rc&&rc.mesmo){rc=q.reacao[rc.mesmo]}CV.re=rc&&(q.tipo==='um'||(CV.r[q.id]||[]).includes(o))?(rc.todos!==undefined?rc.todos:pgLinha({fala:rc,h:(q.hr||{})[o],serio:(q.serioR||{})[o]})):CV.re;
 if(k==='atrapalhou'){const i=CV.pass.indexOf('calma');if(o==='esqueco'&&i<0)CV.pass.splice(CV.i+1,0,'calma');else if(o!=='esqueco'&&i>=0){CV.pass.splice(i,1);delete CV.r.calma}}
 openSheet(convSheet)};
A.mesnext=()=>{if(!CV)return;CV.i=Math.min(CV.i+1,CV.pass.length-1);CV.re='';openSheet(convSheet)};
A.mesfim=b=>{if(!CV)return;const r=RG(),R=convRes(),FE={conhecendo:0,voltando:0,vezes:1,dia:2,firme:3},TP={'5':0,'15':1,'30':2,'60':3},eventos=[];
 if(CV.r.fe){r.fe=CV.r.fe;r.vida=FE[CV.r.fe]}if(CV.r.tempo)r.tempo=TP[CV.r.tempo];if(CV.r.calma)r.calma=CV.r.calma;
 if(CV.r.atrapalhou==='fase')r.fase=today();
 if(CV.r.foco){const qf=EQ('foco'),velhos=new Set(Object.values(qf.efeitos).flat()),novos=[].concat(...CV.r.foco.map(k=>qf.efeitos[k]||[]));r.efs=[...new Set((r.efs||[]).filter(e=>!velhos.has(e)).concat(novos))];r.foco=CV.r.foco.slice()}
 if(b.dataset.id==='1'&&R.tipo!=='mantem'){r.grau=R.alvo;r.desde=today();r.subNo=null;r.desNo=null}
 r.conv=today();r.mes=[...(r.mes||[]),{d:today(),n:CV.n,fe:CV.r.fe||'',a:CV.r.atrapalhou||''}].slice(-12);
 rgAplica(GRAU_BASE[r.grau]);
 Object.entries(CV.tr).forEach(([t,p])=>{if(p!=='igual'){const m=pgTrSet(t,+p,true);if(m)eventos.push(m)}});
 if((CV.r.foco||[]).includes('sacramento')){const px=pgProx();if(px&&!(pgTr()[px]&&pgTr()[px].p>0))pgTrSet(px,1,true)}
 if(CV.r.conf==='feito'){const m=pgConfSet(3,true);if(m)eventos.push(m)}else if(CV.r.conf==='marcado')pgConfSet(2,true);
 save('regra');CV=null;closeSheet();
 const big=eventos.find(m=>m.tipo==='sacramento')||eventos.find(m=>m.tipo==='confissao')||eventos[0];
 if(big){pgMarcoGuarda(big);MK=big;setTimeout(()=>{burst();openSheet(marcoSheet)},350)}
 else toast(b.dataset.id==='1'?'Regra ajustada.':'Combinado. Daqui a 30 dias a gente conversa de novo.');
 eventos.filter(m=>m!==big).forEach(pgMarcoGuarda);render()};
A.pvexame=()=>{CMODE='dia';lsSet('conmodo','dia');location.hash='#confissao'};
A.mkok=()=>{MK=null;closeSheet();render()};
A.mkver=()=>{MK=null;closeSheet();location.hash='#progresso'};
A.mkfecha=b=>{const id=b.dataset.id,r=RG();r.marcos=Object.assign({},r.marcos||{},{[id]:today()});if(id.startsWith('regra-21'))r.subNo=dkey(addD(agora(),7));save('regra');render()};
A.mkgrau=b=>{const id=b.dataset.id,r=RG();r.marcos=Object.assign({},r.marcos||{},{[id]:today()});save('regra');A.rggrau({dataset:{id:String(r.grau+1)}})};
A.prtr=b=>{TRK=b.dataset.id;openSheet(trSheet)};
A.prtrp=b=>{const k=TRK,p=+b.dataset.id;TRK=null;closeSheet();if(k==='conf'){if(p>=3){location.hash='#confissao';return}pgConfSet(p);render();return}pgTrSet(k,p);render()};
A.prtrnovo=b=>{const k=b.dataset.id;if(k==='conf'){const u=S.con.ultima;S.con.trilha={k:u==='nunca'?'primeira':'volta',p:1,d:today(),h:[[1,today()]]};save('con');toast('Combinado. O caminho está na aba Confissão.');render();return}pgTrSet(k,1);render()};
A.intsug=b=>{const k=b.dataset.id,t=INT_TXT[k];if(!t)return;S.ora.int.unshift({id:uidg(),t,d:today(),ok:null});save('ora');render();toast('Intenção guardada')};
A.obpais=b=>{OB.pais=b.dataset.id;const u=$('#obuser');if(u)OB.user=u.value;$$('#onb .pflag').forEach(x=>{const on=x.dataset.id===OB.pais;x.classList.toggle('pri',on);x.setAttribute('aria-pressed',on)});const f=$('#onb .foot .pri');if(f)f.disabled=false};
A.setpais=b=>{if(S.perfil.pais===b.dataset.id)return;S.perfil.pais=b.dataset.id;save('perfil');sendPerfil();render();toast('País: '+paisRot(S.perfil.pais))};
/* privacidade: aceite do dado religioso (RGPD art. 9) e, abaixo de 14 anos, autorização dos pais */
const PRIV_V='2026-12-24';
function privCaixa(id){const m=id!=null&&id<14;return `<div class="privbox"><label><input type="checkbox" id="privok"> <span>Li a <a href="privacidade.html" target="_blank" rel="noopener">política de privacidade</a> e aceito que o Lumen guarde na minha conta a minha regra, orações e leituras, que são dados sobre a minha fé.</span></label>${m?'<label><input type="checkbox" id="privpais"> <span>Tenho menos de 14 anos e meus pais ou responsáveis autorizam que eu use o Lumen.</span></label>':''}</div>`}
function privConfere(){const c=$('#privok');if(!c)return true;if(!c.checked){toast('Para continuar, marque que leu e aceita a política de privacidade.');c.scrollIntoView({block:'center'});c.focus({preventScroll:true});return false}const p=$('#privpais');if(p&&!p.checked){toast('Abaixo de 14 anos, é preciso a autorização dos pais ou responsáveis.');p.scrollIntoView({block:'center'});p.focus({preventScroll:true});return false}S.perfil.priv=PRIV_V;S.perfil.privEm=today();save('perfil');return true}
function privGate(){if(document.getElementById('privgate'))return;const d=document.createElement('div');d.id='privgate';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-labelledby','privgt');
 d.innerHTML=`<div class="pgin"><h2 id="privgt">Sua privacidade no Lumen</h2><p>Deixamos a política de privacidade mais clara. Em resumo: a confissão fica só no seu celular; a sua regra, orações e leituras ficam na sua conta, e os outros usuários não veem; quem administra o Lumen tem acesso técnico ao banco de dados, só para manter o app funcionando; não há anúncios nem rastreadores; você pode apagar tudo quando quiser.</p>${privCaixa(idade(S.perfil.nasc))}<button class="pri" style="width:100%" data-a="privaceita">Aceitar e continuar</button><button class="obback" data-a="privnao">Não aceito: quero apagar minha conta</button></div>`;document.body.appendChild(d);setTimeout(()=>{const b=d.querySelector('h2');if(b){b.tabIndex=-1;b.focus()}},50)}
A.privaceita=()=>{if(!privConfere())return;const g=$('#privgate');if(g)g.remove();sendPerfil&&sendPerfil();toast('Obrigado. Bom caminho!')};
A.privnao=()=>{const g=$('#privgate');if(g)g.remove();location.hash='#voce';setTimeout(()=>{try{window.LUMEN&&window.LUMEN.act&&window.LUMEN.act('apagar')}catch(e){}},500)};
A.obdone=()=>{if(!privConfere())return;const extra=OB.extra,P=obPlano(),R=P.r;
 if(!extra){Object.assign(S.perfil,{nome:OB.nome,user:OB.user,nasc:OB.nasc,santoDia:OB.santoDia||'',trava:{},santo:OB.santo||S.perfil.santo,pais:OB.pais||S.perfil.pais||'',ok:true,desde:S.perfil.desde||today()});save('perfil')}
 const r=RG();Object.assign(r,{grau:P.grau,vida:{conhecendo:0,voltando:0,vezes:1,dia:2,firme:3}[R.fe]||0,tempo:{'5':0,'15':1,'30':2,'60':3}[R.tempo]||0,calma:R.calma||P.calma,missa:R.missa||'',
  fe:R.fe||'',motivo:R.motivo||'',trava:R.trava||'',jeito:P.jeito,tom:P.tom,estado:R.estado||'',tambem:R.tambem||[],sac:R.sacramentos||[],foco:R.foco||[],efs:[...new Set(P.efsNuvem||P.efs)],desde:today(),conv:today(),ev:1,subNo:null,desNo:null});delete r.conf;delete r.evAdiado;
 const tr=Object.assign({},r.trilhas||{});Object.entries(P.trilhas).forEach(([k,p])=>{const o=tr[k];if(!o||o.p<p)tr[k]={p,d:today(),h:[...((o&&o.h)||[]),[p,today()]]}});r.trilhas=tr;
 rgAplica(P.ids,P.horas);
 if(R.confissao)S.con.ultima=R.confissao;if(P.exame.length||R.estado&&R.estado!=='naodizer')S.con.est=P.exame.slice();
 if(P.conf){const o=S.con.trilha;if(!o||o.fim||o.k!==P.conf.k||o.p<P.conf.p)S.con.trilha={k:P.conf.k,p:P.conf.p,d:today(),h:[[P.conf.p,today()]]}}
 save('con');
 if(OB.vit&&Object.keys(OB.vit).length){const m=vitMarc();Object.keys(OB.vit).forEach(k=>{if(!m[k])m[k]=today()});save('cam')}
 if(P.rapido&&!lsGet('exmodo'))lsSet('exmodo','rapido'); /* quem disse que falta tempo começa pelo exame de 3 perguntas */
 sendPerfil();OB=null;renderOnb();FIRST=true;render(true);checkMedals();setTimeout(()=>toast('Sua regra começou hoje.'),900)};
A.obx=()=>{OB=null;renderOnb();render()};
A.falanext=b=>{const r=cur(),old=b.closest('.lfx');FALA={r,f:falaDe(r)};const n=document.createElement('div');n.innerHTML=lumenFala(r);const nb=n.firstElementChild;if(nb&&old){old.replaceWith(nb);nb.classList.add('troca')}};
A.falawhy=b=>{const x=b.closest('.lfx'),on=!x.classList.contains('aberto');x.classList.toggle('aberto',on);b.setAttribute('aria-expanded',on)};
A.falasave=b=>{const f=FALA.f;if(!f)return;let l=falasSalvas();const on=!l.some(x=>x.t===f.txt);l=on?[{t:f.txt,k:f.k,d:today()},...l].slice(0,300):l.filter(x=>x.t!==f.txt);lsSet('falas-salvas',l);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);b.lastChild.textContent=on?'Guardada':'Guardar';if(on)toast('Guardada em Estudo › Citações')};
A.pgver=()=>{if(PQ){PQ.ab=true;pergPinta('#pga')}};
A.pgsei=b=>{if(!PQ)return;const p=PERG(),t=today(),o=p.v[PQ.id]||{n:0},ok=+b.dataset.id,n=ok?(o.n||0)+(o.d?1:0):0,dias=ok?(o.d?PSEMI[n]:0):PSEMI[0];
 const x={d:t,ok,n};if(dias)x.r=dkey(addD(agora(),dias));p.v[PQ.id]=x;p.dias[t]=1;const ks=Object.keys(p.dias).sort();while(ks.length>120)delete p.dias[ks.shift()];
 PQ=null;save('cam');toast(dias?`Anotado. Ela volta para você rever em ${dias} dias.`:'Anotado.');render();const f=$('#pgt');if(f)f.focus({preventScroll:true})};
A.pgmais=()=>{const x=pergNova();if(x){PQ={id:x[0],ab:false};pergPinta('#pgt')}};
A.pgrever=b=>{if(pergDe(b.dataset.id)){PQ={id:b.dataset.id,ab:false};pergPinta('#pgt')}};
A.pgsheet=b=>{const x=pergDe(b.dataset.id);if(x)openSheet(()=>`<p class="pgk">${esc(D.perguntas.temas[x[1]])}</p><h2>${esc(x[2])}</h2>${pergResp(x)}<div class="row"><button data-a="pgenvia" data-id="${x[0]}">Enviar para um amigo</button></div>`)};
A.pgenvia=async b=>{const x=pergDe(b.dataset.id);if(!x)return;const t=x[2]+'\n\n'+x[3]+'\n\nLumen';try{if(navigator.share){await navigator.share({text:t,url:LUMEN_URL});return}}catch(e){if(e&&e.name==='AbortError')return}try{await navigator.clipboard.writeText(t+': '+LUMEN_URL);toast('Pergunta copiada')}catch(e){toast('Não foi possível copiar')}};
A.falasend=async()=>{const f=FALA.f;if(!f)return;const t=(preenche(f.txt)||f.txt)+'\n\nLumen: '+LUMEN_URL;try{if(navigator.share){await navigator.share({text:(preenche(f.txt)||f.txt)+'\n\nLumen',url:LUMEN_URL});return}}catch(e){if(e&&e.name==='AbortError')return}try{await navigator.clipboard.writeText(t);toast('Frase copiada')}catch(e){toast('Não foi possível copiar')}};
A.falarm=b=>{lsSet('falas-salvas',falasSalvas().filter(x=>x.t!==b.dataset.id));render()};
A.mgok=b=>{const m=b.closest('.miguel');if(m){if(m._fecha)m._fecha();else m.remove()}};
A.peuser=()=>{if(!podeMudar('user'))return;PE={user:S.perfil.user||''};openSheet(peUserSheet)};
A.peusave=async b=>{const u=($('#peu').value||'').trim().replace(/^@/,'').toLowerCase();if(u===S.perfil.user){closeSheet();return}
 if(!/^[a-z0-9._]{3,20}$/.test(u)){peSay('O nome de usuário precisa ter de 3 a 20 letras, números, ponto ou _.');return}
 if(userRuim(u)){peSay('');saoMiguel($('#sheet'),'Esse nome de usuário não entra no Lumen. Escolha outro.');return}
 b.disabled=true;b.textContent='Conferindo…';const r=window.LUMEN&&window.LUMEN.claimUser?await window.LUMEN.claimUser(u,S.perfil.user||''):'ok';b.disabled=false;b.textContent='Salvar';
 if(r==='taken'){peSay('Esse nome de usuário já está em uso. Escolha outro.');return}if(r==='offline'){peSay('Sem conexão para conferir. Tente de novo com internet.');return}
 const tinha=!!S.perfil.user;S.perfil.user=u;if(tinha)S.perfil.trava=Object.assign({},S.perfil.trava,{user:Date.now()});save('perfil');sendPerfil();closeSheet();render();toast('Agora você é @'+u)};
A.penasc=()=>{if(!podeMudar('nasc'))return;PE={nasc:S.perfil.nasc||'',dp:null};DPS=PE;openSheet(peNascSheet);requestAnimationFrame(dpWire)};
A.penasave=()=>{if(S.perfil.nasc&&!($('#peok')||{}).checked){peSay('Marque que você conferiu a data antes de salvar.');return}const dp=dpParts(),d=dp.d&&dp.m&&dp.y?dp.y+'-'+pad(dp.m)+'-'+pad(dp.d):'',a=idade(d);if(!d||a==null||a<3||a>115){peSay('Escolha o dia, o mês e o ano em que você nasceu.');return}
 if(d===S.perfil.nasc){closeSheet();return}const tinha=!!S.perfil.nasc;S.perfil.nasc=d;{const [,mm,dd]=d.split('-').map(Number),l=santosDoDia(mm,dd);S.perfil.santoDia=l.length?l[0].id:''}if(tinha)S.perfil.trava=Object.assign({},S.perfil.trava,{nasc:Date.now()});save('perfil');sendPerfil();DPS=null;closeSheet();render();toast(tinha?'Data corrigida. Ela não pode mais ser mudada.':'Data de nascimento salva')};
A.oratab=b=>{oraTab=b.dataset.id;render()};
A.intadd=()=>{const t=$('#ni').value.trim();if(!t){$('#ni').focus();return}S.ora.int.unshift({id:uidg(),t:t.slice(0,300),d:today(),ok:null});save('ora');render();toast('Intenção guardada')};
A.intok=b=>{const x=S.ora.int.find(x=>x.id===b.dataset.id);if(x){x.ok=today();save('ora');render();celebrate('Graça alcançada. Deus seja louvado!')}};
A.intdel=b=>{if(!confirmOnce(b))return;S.ora.int=S.ora.int.filter(x=>x.id!==b.dataset.id);save('ora');render()};
A.diaadd=()=>{const t=$('#nd').value.trim();if(!t){$('#nd').focus();return}S.dia.list.unshift({id:uidg(),t:t.slice(0,6000),d:today()});save('dia');render();toast('Guardado no diário')};
A.diadel=b=>{if(!confirmOnce(b))return;S.dia.list=S.dia.list.filter(x=>x.id!==b.dataset.id);save('dia');render()};
const terSave=()=>{T.d=today();lsSet('terco-run',T)};
/* no terço, a tela não pode pular a cada conta: redesenha e mantém a rolagem onde estava */
const terFica=()=>{const y=window.scrollY;render();window.scrollTo(0,y)};
A.ternext=()=>{const n=terSteps().length;if(T.step>=n)return;T.step++;T.started=true;if(T.step>=n){A.terreg();return}terSave();terFica();try{navigator.vibrate&&navigator.vibrate(12)}catch(e){}};
A.terprev=()=>{T.step=Math.max(0,T.step-1);terSave();terFica()};
A.terreset=()=>{T=Object.assign({},T,{step:0,started:true});terSave();render()};
A.terback=()=>{const n=terSteps().length;if(T.started&&T.step>0&&T.step<n&&(T.kind==='ros'||T.kind==='full'))T.pausa={kind:T.kind,set:T.set||terSet(),step:T.step,d:today(),pc:Math.round(T.step/n*100)};T=Object.assign({},T,{pick:true,step:0,started:false});terSave();render()};
A.tercont=()=>{const p=T.pausa;if(!p)return;T={step:p.step,set:p.set,kind:p.kind,d:today(),started:true,plano:T.plano};terSave();render();window.scrollTo({top:0,behavior:'smooth'})};
A.terstart=b=>{const [k,set]=b.dataset.id.split(':');T={pausa:T.pausa,step:0,set:set&&set!==D.diaMist[agora().getDay()]?set:(set?null:null),kind:k,d:today(),started:true,plano:T.plano};if(k==='ros'&&set)T.set=set;terSave();render();window.scrollTo({top:0,behavior:'smooth'})};
A.terplano=()=>{T.plano=today();terSave();render();setTimeout(()=>{const e=$('.plano');if(e)e.scrollIntoView({block:'center',behavior:'smooth'})},80)};
A.terplan=b=>{const k=b.dataset.id;if(planoFeito(k)){toast('Este já foi rezado hoje');return}T={step:0,set:k,kind:'ros',d:today(),started:true,plano:today()};terSave();render();window.scrollTo({top:0,behavior:'smooth'})};
A.terset=b=>{T={step:0,set:b.dataset.id,kind:'ros',d:today(),started:true,plano:T.plano};terSave();render()};
A.terkind=b=>{T={step:0,set:null,kind:b.dataset.id,d:today(),started:true,plano:T.plano};terSave();render()};
function terLog(){const k=T.kind,h=hhmm(),pl=T.plano===today()?'plano':undefined;
 if(k==='full')FULL.forEach(m=>S.ter.log.push({d:today(),m,h,k:'full'}));
 else S.ter.log.push({d:today(),m:k==='mis'?'Misericórdia':k==='jose'?'São José':terSet(),h,k:k==='ros'&&pl?pl:k});
 save('ter');autoHabit(RE.terco,'terço')}
A.terreg=()=>{const k=T.kind,wasPlan=k==='ros'&&T.plano===today();terLog();const all=PLANO.every(p=>planoFeito(p[0]));T={step:0,set:null,kind:k,d:today(),pick:true,plano:T.plano};terSave();
 celebrate(k==='mis'?'Jesus, eu confio em vós!':k==='jose'?'São José, rogai por nós!':k==='full'||(wasPlan&&all)?'Rosário completo. Ave Maria!':'Terço rezado. Ave Maria!');render()};
A.terquick=b=>{const k=T.pick?'ros':T.kind,m=k==='mis'?'Misericórdia':k==='jose'?'São José':terSet();if(S.ter.log.some(x=>x.d===today()&&x.m===m)&&!confirmOnce(b))return;S.ter.log.push({d:today(),m,h:hhmm(),k:'reg'});save('ter');autoHabit(RE.terco,'terço');toast('Terço registrado');render()};
A.viago=b=>{VS=Math.max(0,Math.min(D.via.length+1,+b.dataset.id));if(VS===D.via.length+1&&+b.dataset.id>1){A.viareg();window.scrollTo({top:0,behavior:'smooth'});return}lsSet('via-run',VS);render();window.scrollTo({top:0,behavior:'smooth'})};
A.viareg=()=>{(S.ter.via=S.ter.via||[]).push(today());save('ter');VS=0;lsSet('via-run',0);celebrate('Via-Sacra rezada. Pela vossa santa cruz!');render()};
A.novnew=b=>{NOVSEL=b&&b.dataset&&b.dataset.id||null;openSheet(novNewSheet)};
A.novstart=()=>{const s=$('#nvs').value,i=$('#nvi').value.trim();if(!i){$('#nvi').focus();return}S.nov.list.push({id:uidg(),santo:s,int:i.slice(0,140),ini:today(),days:{},last:null,fim:null});save('nov');closeSheet();location.hash='#novenas';render();toast('Novena começada. Reze o primeiro dia.')};
A.novday=b=>openSheet(novDaySheet(b.dataset.id));
A.novdone=b=>{const n=S.nov.list.find(x=>x.id===b.dataset.id);if(!n)return;n.days[today()]=1;n.last=today();if(Object.keys(n.days).length>=9){n.fim=today();celebrate('Novena concluída. Deus seja louvado!')}else toast('Dia '+Object.keys(n.days).length+' rezado');save('nov');closeSheet();render()};
A.novdel=b=>{if(!confirmOnce(b))return;S.nov.list=S.nov.list.filter(x=>x.id!==b.dataset.id);save('nov');render()};
const camKey=b=>b.dataset.id.split(':');
const camRefresh=sid=>{camCheck(sid);if($('#sheet').classList.contains('on'))refreshSheet();render()};
A.camini=b=>{const sid=b.dataset.id;S.cam[sid]={ini:today(),p:{}};save('cam');toast('Caminhada começada. Um passo de cada vez.');camRefresh(sid)};
A.camstep=b=>{const [sid,st]=camKey(b);const c=S.cam[sid];if(!c)return;c.p[st]=today();save('cam');camRefresh(sid)};
A.camday=b=>{const [sid,st]=camKey(b);const c=S.cam[sid];if(!c)return;const l=c.p[st]||(c.p[st]=[]);if(!l.includes(today()))l.push(today());save('cam');camRefresh(sid)};
A.camstop=b=>{if(!confirmOnce(b))return;delete S.cam[b.dataset.id];save('cam');camRefresh(b.dataset.id)};
/* ações: selo dourado e recolhimento */
A.frout=b=>{const [ctx,pref]=b.dataset.id.split(':'),k=(ctx||'h')+':'+(pref||'');FROFF[k]=(FROFF[k]||0)+1;const box=b.closest('.selofala');if(!box)return;const cls=[...box.classList].filter(c=>!['sec','selofala'].includes(c)).join(' ');const t=document.createElement('div');t.innerHTML=seloFala(ctx,pref||null,cls);const n=t.firstElementChild;if(!n)return;n.classList.add('swap');box.replaceWith(n);const nb=n.querySelector('.sfo');if(nb)nb.focus({preventScroll:true})};
A.frall=b=>openSheet(frSheet(b.dataset.id,null));
A.camfr=b=>{const [sid,st]=camKey(b);openSheet(frSheet(sid,st))};
A.frmed=b=>{const [sid,st,i]=b.dataset.id.split(':'),c=S.cam[sid];if(!c)return;const l=c.p[st]||(c.p[st]=[]),n=+i,j=l.indexOf(n);if(j<0)l.push(n);else l.splice(j,1);save('cam');
 const x=pack(sid).passos.find(y=>y.id===st);if(j<0&&l.length===x.n)toast('Passo concluído: '+x.t);camCheck(sid);refreshSheet()};
A.camler=b=>{const [sid,st]=camKey(b),c=S.cam[sid],x=pack(sid)&&pack(sid).passos.find(y=>y.id===st);if(!c||!x)return;if(!c.p[st]){c.p[st]=today();save('cam');camCheck(sid)}openConf(x.L,x.c)};
A.confopen=()=>openConf();
A.rcx=()=>rcClose();
A.rcnext=()=>{if(!RC||RC.timer)return;if(RC.i<RC.list.length-1){RC.i++;RC.lat=RC.lat&&!!RC.list[RC.i].la;rcDraw(1)}else rcFinish()};
A.rcprev=()=>{if(!RC||RC.timer||!RC.i)return;RC.i--;rcDraw(-1)};
A.rcend=()=>rcFinish();
A.rcfs=b=>{RCP.fs=Math.max(18,Math.min(40,RCP.fs+(+b.dataset.id)));lsSet('recol',RCP);const el=$('#recol');if(el)el.style.setProperty('--rfs',RCP.fs+'px')};
A.rcvela=()=>{RCP.vela=!RCP.vela;lsSet('recol',RCP);rcDraw(RC&&RC.timer?0:2)};
A.rclat=b=>{if(!RC)return;RC.lat=b.dataset.id==='1';rcDraw(2)};
A.rcrun=()=>{if(!RC||!RC.timer)return;if(RC.run){RC.run=false;clearInterval(RC.iv);RC.iv=null;rcDraw(0);return}
 try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();actx.resume()}catch(e){}
 RC.run=true;RC.end=Date.now()+RC.left*1000;RC.iv=setInterval(()=>{if(!RC)return;RC.left=Math.max(0,Math.round((RC.end-Date.now())/1000));const c=$('#recol .rc-clock');if(c)c.textContent=pad(Math.floor(RC.left/60))+':'+pad(RC.left%60);const fa=$('#recol .arte');if(fa)fa.style.setProperty('--rv',rcRv().toFixed(3));if(RC.left<=0){clearInterval(RC.iv);RC.iv=null;RC.run=false;bell();try{navigator.vibrate&&navigator.vibrate([200,100,200])}catch(e){}rcDraw(0)}},500);rcDraw(0)};
A.recsel=b=>{const [sid,pid,st]=b.dataset.id.split(':');openRecol(['selo:'+sid+':'+pid],st?{step:[sid,st],back:true}:{})};
A.camtimer=b=>{const [sid,st]=camKey(b),x=pack(sid).passos.find(y=>y.id===st);openTimer(x.min,{step:[sid,st],back:true,titulo:x.t,sub:x.d})};
A.rectimer=b=>openTimer(+b.dataset.id||10,{});
A.recol=b=>{const [ci,i]=b.dataset.id.split(':').map(Number),cats=oraCats(),c=cats[ci];if(!c)return;openRecol(c[1].map(x=>x[0]),{});if(RC){RC.i=Math.min(i,RC.list.length-1);rcDraw(0)}};
A.recpre=b=>{const k=b.dataset.id;if(k.startsWith('t')){openTimer(+k.slice(1),{});return}openRecol(rpreIds(k),{pre:k})};
A.recolmenu=()=>openSheet(recMenu);
A.recone=b=>openRecol([b.dataset.id],{});
A.rlang=async btn=>{const b=S.liv.books.find(x=>x.id===R.id);if(!b)return;const l=btn.dataset.id;if(l===(D.LANG||'pt'))delete b.lg;else b.lg=l;save('liv');const ch=R.ch,n=R.chs.length;closeSheet();
 const p0=(PRE||[]).find(x=>x.id===b.pre);const t=await loadText('pre:'+preKey(b,p0)),nt=await loadNotes(b),chs=parseBook(t);R.chs=chs;R.notes=nt||{};R.hasPg=/⟦\d+⟧/.test(t);R.ch=chs.length===n?ch:Math.min(ch,chs.length-1);R.dir=0;renderReader(0);toast(LN[l]||l)};
A.lang=b=>{const l=b.dataset.id;if(l==='es'&&!window.LUMEN_ES)return;if(l===(D.LANG||'pt'))return;lsSet('lang',l);document.body.classList.add('lgo');setTimeout(()=>location.reload(),180)};
A.closesheet=b=>{closeSheet();const h=b&&b.getAttribute&&b.getAttribute('href');if(h&&h[0]==='#')location.hash=h};
document.addEventListener('change',e=>{const el=e.target;if(el.dataset&&el.dataset.i==='camtxt'){const sid=el.dataset.id.split(':')[0];camCheck(sid);refreshSheet()}});
document.addEventListener('click',e=>{const a=e.target.closest('[data-camlink]');if(!a)return;const [sid,st]=a.dataset.camlink.split(':');const c=S.cam[sid];if(c){c.p[st]=today();save('cam');setTimeout(()=>camRefresh(sid),500)}});
document.addEventListener('error',e=>{const t=e.target;if(t&&t.classList&&t.classList.contains('vimg'))t.remove()},true);
A.cmodo=b=>{CMODE=b.dataset.id;lsSet('conmodo',CMODE);render(true);window.scrollTo({top:0,behavior:'smooth'})};
A.goexame=()=>{CMODE='dia';lsSet('conmodo','dia');closeSheet();if(location.hash==='#confissao')render(true);else location.hash='#confissao'};
A.cest=b=>{const k=b.dataset.id,l=conEst();S.con.est=l.includes(k)?l.filter(x=>x!==k):[...l,k];save('con');render()};
A.diaok=()=>{const l=S.con.diaLog||[];if(!l.includes(today()))l.push(today());S.con.diaLog=l.slice(-60);save('con');autoHabit(RE.exame,'exame do dia');XS=5;XSD=today();burst();toast('Exame feito. Boa noite, e que Deus te guarde.');render();window.scrollTo({top:0,behavior:'smooth'})};
A.rgq=b=>{const i=+b.dataset.id;if(!RQ||i===0&&!RQ.i)RQ=Object.assign({i:0},{vida:RG().vida,tempo:RG().tempo,calma:RG().calma,missa:RG().missa,conf:S.con.ultima});RQ.i=i;openSheet(rqSheet)};
A.rqr=b=>{const k=b.dataset.id,v=b.dataset.v;RQ[k]=/^\d$/.test(v)?+v:v;RQ.i++;openSheet(rqSheet)};
A.rqok=()=>{const r=RG(),g=Math.min(RQ.vida,RQ.tempo);Object.assign(r,{grau:g,vida:RQ.vida,tempo:RQ.tempo,calma:RQ.calma,missa:RQ.missa,desde:today(),subNo:null,desNo:null});delete r.conf;if(RQ.conf){S.con.ultima=RQ.conf;save('con')}rgAplica(GRAU_BASE[g]);RQ=null;closeSheet();celebrate('Sua regra começou. Sete dias com Deus!');if(location.hash!=='#caminho')location.hash='#caminho';else render(true)};
A.rgedit=()=>openSheet(rgEditSheet);
A.quaok=b=>{const l=lsGet('quaf')||[];if(!l.includes(b.dataset.id))l.push(b.dataset.id);lsSet('quaf',l.slice(-80));burst();toast('Passo de hoje feito. Deus vê no segredo.');render()};
A.qualista=()=>openSheet(quaListaSheet);
A.volta=()=>{VOI=0;openSheet(voltaSheet)};
A.voltago=b=>{VOI=Math.max(0,Math.min(VOLTA.length-1,VOI+(+b.dataset.id)));openSheet(voltaSheet)};
A.voltaex=()=>{closeSheet();CMODE='conf';lsSet('conmodo','conf');CST=0;lsSet('cfpasso',0);render(true);window.scrollTo({top:0,behavior:'smooth'})};
A.voltafim=()=>{closeSheet();toast('Coragem. O Pai já está esperando.')};
A.rgics=()=>openSheet(()=>`<h2>Lembretes no celular</h2><p>O Lumen cria um arquivo de calendário com a sua regra. Abra o arquivo e confirme: o calendário do celular vai avisar todo dia no horário de cada prática, e também no domingo da Missa.</p><ol class="small"><li>Toque em <b>Baixar lembretes</b>.</li><li>Abra o arquivo baixado (no iPhone abre sozinho).</li><li>Escolha o calendário e toque em <b>Adicionar</b> ou <b>Importar</b>.</li></ol><p class="small">Se mudar os horários da regra, baixe de novo. Para tirar os avisos, apague os eventos "Lumen" no calendário.</p><button class="pri" style="width:100%" data-a="rgicsdl">Baixar lembretes</button>`);
A.rgicsdl=()=>{try{const b=new Blob([rgIcs()],{type:'text/calendar;charset=utf-8'}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download='lumen-minha-regra.ics';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(u);a.remove()},4000);toast('Arquivo baixado. Abra para adicionar ao calendário.')}catch(e){toast('Não deu para criar o arquivo aqui.')}};
A.rgfecha=()=>{closeSheet();render()};
A.rgsetg=b=>{const g=+b.dataset.id,r=RG(),max=GRAUS[g][2];r.grau=g;let ids=r.ids.slice();if(ids.length>max)ids=ids.filter(k=>GRAU_BASE[g].includes(k)).concat(ids.filter(k=>!GRAU_BASE[g].includes(k))).slice(0,max);const hs={};rgHabs().forEach(h=>hs[h.rg]=h.hora);rgAplica(ids,hs);openSheet(rgEditSheet)};
A.rggrau=b=>{const g=+b.dataset.id,r=RG(),sobe=g>r.grau;r.grau=g;r.subNo=null;r.desNo=null;r.desde=r.desde||today();rgAplica(GRAU_BASE[g]);if(sobe)celebrate('Novo degrau: '+GRAUS[g][0]+'!');else toast('Degrau '+GRAUS[g][0]+'. Pouco e todo dia.');render()};
A.rgsubno=()=>{RG().subNo=dkey(addD(agora(),7));save('regra');render()};
A.rgdesno=()=>{RG().desNo=dkey(addD(agora(),7));save('regra');render()};
A.rgpadre=async()=>{const t=rgTexto();try{if(navigator.share){await navigator.share({title:'Minha regra de vida',text:t});return}}catch(e){if(e&&e.name==='AbortError')return}try{await navigator.clipboard.writeText(t);toast('Regra copiada. Cole na conversa com o seu confessor.')}catch(e){toast('Não deu para copiar aqui.')}};
A.contempla=b=>contemplar(b.dataset.id);
A.contemplax=()=>fechaContempla();
A.presepio=()=>{const c=$('#natalc');if(!c)return;c.classList.remove('glo');void c.offsetWidth;c.classList.add('glo');try{navigator.vibrate&&navigator.vibrate([10,40,10])}catch(e){}clearTimeout(A._glo);A._glo=setTimeout(()=>c.classList.remove('glo'),4200)};
A.natges=()=>{lsSet('natalg',today());burst();toast('Gesto de hoje feito. Feliz Natal!');render()};
A.natalprev=()=>{try{if(natalPrev())localStorage.removeItem('lumen-natal');else localStorage.setItem('lumen-natal','1')}catch(e){}render();toast(natalPrev()?'Prévia do Natal ligada':'Prévia do Natal desligada')};
A.exstep=b=>{XS=+b.dataset.id;XSD=today();render();const v=$('#view');if(v)window.scrollTo({top:Math.max(0,v.getBoundingClientRect().top+scrollY-70),behavior:'smooth'})};
A.exmodo=()=>{lsSet('exmodo',exModo()==='rapido'?'completo':'rapido');render()};
A.exans=b=>{const id=b.dataset.id,v=b.dataset.v,q=exQ(id),l=exLog(today()),era=l.f.includes(id)?'f':l.v.includes(id)?'v':'',novo=era===v?'':v;
 l.f=l.f.filter(x=>x!==id);l.v=l.v.filter(x=>x!==id);if(novo)l[novo].push(id);
 if(era==='f'&&novo!=='f')exMarca(q,false);if(novo==='f')exMarca(q,true);
 const e=exSt(),lim=dkey(addD(agora(),-60));Object.keys(e.log).forEach(d=>{if(d<lim)delete e.log[d]});save('con');
 const el=b.closest('.exq');if(el){el.className='exq'+(novo?' s-'+novo:'');el.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.v===novo))}
 const r=$('.cres');if(r){const nm=conCount();r.innerHTML=nm?`<b>${nm} ${nm>1?'itens':'item'}</b> na sua lista.`:'Sua lista está vazia.'}};
A.exprop=b=>{const e=exSt(),t=today(),v=b.dataset.v;e.prop[t]=e.prop[t]===v?undefined:v;if(!e.prop[t])delete e.prop[t];save('con');if(e.prop[t]==='sim')burst();render()};
A.exsug=b=>{const am=dkey(addD(agora(),1));S.con.prop={t:b.dataset.id,de:am,ate:am};save('con');render();toast('Propósito para amanhã guardado')};
A.exluta=b=>{const e=exSt(),t=today();e.luta={a:b.dataset.id,de:t,ate:dkey(addD(agora(),6))};save('con');toast('Luta particular por 7 dias. Coragem!');render()};
A.exlutano=()=>{const e=exSt();e.lutaNo=dkey(addD(agora(),7));save('con');render()};
A.cpropset=b=>{S.con.prop={t:b.dataset.id,de:today(),ate:dkey(addD(agora(),6))};save('con');render()};
A.penok=()=>{S.con.penOk=true;save('con');burst();toast('Penitência cumprida. Deus seja louvado!');render()};
A.fila=()=>openFila();
A.filahide=()=>{const f=$('#fila');if(f)f.classList.toggle('off')};
A.filax=()=>{const f=$('#fila');if(f)f.remove();document.body.style.overflow=''};
/* troca de tela dentro da Confissão: volta ao começo dos passos e leva o leitor de tela ao título */
const cfTopo=()=>{render();const p=$('#view .steps');if(p){const y=p.getBoundingClientRect().top+scrollY-12;if(scrollY>y)window.scrollTo(0,y)}const h=$('#cfh');if(h)h.focus({preventScroll:true})};
A.cstep=b=>{CST=Math.max(0,Math.min(2,+b.dataset.id));lsSet('cfpasso',CST);cfTopo()};
A.cfsec=b=>{CSEC=Math.max(0,Math.min(X2().sec.length-1,+b.dataset.id));lsSet('cfsec',CSEC);cfTopo()};
A.cfmais=b=>{const n=$$('#view .cfi .it').length;cfMais.add(b.dataset.id);render();const x=$$('#view .cfi .it')[n];if(x)x.querySelector('input').focus({preventScroll:true})};
const cfPinta=k=>{const el=$(`#view [data-it="${k}"]`),l=cfLinhaDe(k);if(!el||!l)return;const w=!el.querySelector('.itw').hidden;el.outerHTML=itRow(l);if(w)A.cfpq($(`#view [data-it="${k}"] .itq`))};
A.cfpq=b=>{const w=b.closest('.it').querySelector('.itw');w.hidden=!w.hidden;b.setAttribute('aria-expanded',String(!w.hidden))};
A.cfn=b=>{const k=b.dataset.id,v=b.dataset.v;if(S.con.n[k]===v)delete S.con.n[k];else S.con.n[k]=v;save('con');cfPinta(k);const n=$(`#view [data-it="${k}"] [data-a="cfn"][data-v="${v}"]`);if(n)n.focus({preventScroll:true})};
A.cfaz=b=>{S.con.faz=S.con.faz===b.dataset.id?'':b.dataset.id;save('con');render()};
A.conhoje=()=>{const tr=S.con.trilha,mk=S.con.marcos;S.con={marks:{},n:{},notas:{},extra:[],d:{},est:S.con.est||[],prop:S.con.prop,diaLog:S.con.diaLog||[],ex:S.con.ex,grat:S.con.grat,last:today(),hist:[...(S.con.hist||[]),today()].slice(-300),pen:S.con.pen,penOk:false,ultima:'mes',trilha:tr,marcos:mk};save('con');CSEC=0;lsSet('cfsec',0);cfMais.clear();burst();toast('Deus seja louvado. Exame apagado.');render();if(tr&&!tr.fim)setTimeout(()=>pgConfSet(3),900)};
A.cclear=b=>{if(!confirmOnce(b))return;Object.assign(S.con,{marks:{},n:{},notas:{},extra:[],d:{},v:{}});save('con');CST=CSEC=0;lsSet('cfpasso',0);lsSet('cfsec',0);cfTopo()};
A.conadd=()=>{const t=$('#cx').value.trim();if(!t){$('#cx').focus();return}S.con.extra.push({id:uidg(),nome:t.slice(0,200),d:today()});toast('Adicionado à sua lista');save('con');render()};
A.condel=b=>{S.con.extra=S.con.extra.filter(x=>x.id!==b.dataset.id);save('con');render()};
const copyText=(t,b)=>{try{navigator.clipboard.writeText(t).then(()=>{if(b)b.textContent='Copiado';else toast('Copiado')},()=>toast('Não foi possível copiar'))}catch(e){toast('Não foi possível copiar')}};
A.concopy=b=>copyText(conTxt(),b);
A.medset=b=>{if(M.run)return;M.total=M.left=+b.dataset.id*60;render()};
A.medgo=()=>{try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();actx.resume()}catch(e){}
 if(M.run){M.run=false;clearInterval(M.iv);M.left=Math.max(1,Math.round((M.end-Date.now())/1000))}else{M.run=true;M.done=false;M.end=Date.now()+M.left*1000;clearInterval(M.iv);M.iv=setInterval(tick,500)}render()};
A.medreset=()=>{M.run=false;M.done=false;clearInterval(M.iv);M.left=M.total;render()};
A.respsel=b=>{RESPSEL=b.dataset.id;const on=BR.on;render();if(on){BR.on=true;BR.phase=1;clearTimeout(BR.t);breathStep()}};
A.brgo=()=>{BR.on=!BR.on;clearTimeout(BR.t);if(BR.on){BR.phase=1;breathStep()}else render();const b=$('[data-a=brgo]');if(b)b.textContent=BR.on?'Parar':'Começar'};
A.exameok=()=>{autoHabit(RE.exame,'exame do dia');toast('Exame do dia feito. Boa noite!')};
A.plano=b=>{S.esc.plano=b.dataset.id;save('esc');render()};
A.cap=b=>{const k=b.dataset.id;if(S.esc.lidos[k])delete S.esc.lidos[k];else{S.esc.lidos[k]=today();autoHabit(RE.biblia,'leitura bíblica')}save('esc');b.classList.toggle('f');b.setAttribute('aria-pressed',!!S.esc.lidos[k]);
 const [f,t]=capsDone(S.esc.plano);$('#capf').textContent=f;$('#capp').textContent=Math.round(f/t*100);$('#capb').style.width=Math.round(f/t*100)+'%'};
A.export=()=>{const o=Object.assign({},S);delete o.con;copyText(JSON.stringify(o,null,1))}; /* a confissão nunca sai do aparelho, nem pela área de transferência */
A.bfil=b=>{livFil=b.dataset.id;render()};
A.bnew=()=>{upMsg='';openSheet(newBookSheet)};
A.bopen=b=>{const bk=S.liv.books.find(x=>x.id===b.dataset.id);if(bk&&bk.txt){openReader(bk.id);return}CONVERR='';openSheet(bookSheet(b.dataset.id))};
A.breve=b=>{const x=BREVE.find(y=>y.id===b.dataset.id);if(x)openSheet(breveSheet(x))};
A.binfo=b=>{CONVERR='';openSheet(bookSheet(b.dataset.id))};
A.rinfo=()=>{if(!R)return;const id=R.id;closeSheet();closeReader();setTimeout(()=>{CONVERR='';openSheet(bookSheet(id))},30)};
A.bcor=b=>{const bk=S.liv.books.find(x=>x.id===b.dataset.id);if(!bk)return;bk.cor=b.dataset.c2;save('liv');refreshSheet();render()};
A.bconf=()=>{S.liv.books.unshift({id:uidg(),tit:'Confissões',aut:'Santo Agostinho',tema:'Filosofia e espiritualidade',st:'lendo',url:'https://lusosofia.ubi.pt/textos/agostinho_de_hipona_confessiones_livros_vii_x_xi.pdf',notas:'Livros VII, X e XI (trad. A. do Espírito Santo, J. Beato e M. C. Pimentel). Para ler no Lumen, baixe o PDF pelo link e envie em “Adicionar livro”.',cit:[],add:today()});save('liv');render()};
A.badd=async()=>{const tit=$('#bt').value.trim();if(!tit){upMsg='Escreva o título do livro.';refreshSheet();$('#bt').focus();return}
 const bk={id:uidg(),tit:tit.slice(0,120),aut:$('#ba').value.trim().slice(0,80),tema:$('#bm').value.trim().slice(0,60),st:$('#bs').value,url:'',notas:'',cit:[],add:today()};
 const u=$('#bu').value.trim();if(u){if(!httpsOk(u)){upMsg='O link precisa começar com https://';refreshSheet();return}bk.url=u}
 const f=$('#bf')&&$('#bf').files[0];
 if(f){if(f.size>20*1024*1024){upMsg='O arquivo passa de 20 MB. Envie uma versão menor.';refreshSheet();return}
  const v=[bk.tit,bk.aut,bk.tema,bk.st];upBusy=true;upMsg='';refreshSheet();['bt','ba','bm','bs'].forEach((k,i)=>{const e=$('#'+k);if(e)e.value=v[i]});
  try{const r=await assets.upload(f);bk.asset={id:r.id,name:f.name};if(/\.(txt|md)$/i.test(f.name)||/^text\//.test(f.type))bk.txt={id:r.id,name:f.name}}
  catch(e){upBusy=false;upMsg='O envio falhou. Verifique a conexão e tente de novo.';refreshSheet();return}upBusy=false}
 S.liv.books.unshift(bk);save('liv');render();CONVERR='';openSheet(bookSheet(bk.id));
 if(bk.asset&&!bk.txt)convertBook(bk.id)};
A.conv=b=>convertBook(b.dataset.id);
A.instx=()=>{try{localStorage.setItem('inst-fechado',Date.now())}catch(e){}const b=document.getElementById('instb');if(b)b.remove()};
A.lumen=b=>{if(window.LUMEN)window.LUMEN.act(b.dataset.id,b)};
A.read=b=>openReader(b.dataset.id);
A.padd=b=>{const p=(PRE||[]).find(x=>x.id===b.dataset.id);if(!p)return;let bk=S.liv.books.find(x=>!x.txt&&norm(x.tit)===norm(p.tit));
 if(!bk){bk={id:uidg(),tit:p.tit,aut:p.aut||'',tema:p.tema||'',st:'quero',cit:[],add:today()};S.liv.books.unshift(bk)}
 Object.assign(bk,{pre:p.id,txt:{id:'pre:'+p.id,name:p.tit},capa:p.capa||null});save('liv');render();toast('Na estante: '+p.tit);openSheet(bookSheet(bk.id))};
const pgOf=x=>typeof x==='string'?x:x&&x.q!==undefined?x.q:'';
const chPgs=c=>(c.open||[]).concat(c.p).map(pgOf).join(' ');
A.rpg=()=>{const n=+(($('#gopg')||{}).value||0);if(!n||!R)return;let best=null,max=0;
 R.chs.forEach((c,i)=>{for(const m of chPgs(c).matchAll(/⟦(\d+)⟧/g)){const v=+m[1];if(v>max)max=v;if(v<=n&&(!best||v>best.v))best={v,i}}});
 if(!best){toast('Página não encontrada');return}if(n>max)toast('Este livro vai até a página '+max);R.ch=best.i;R.goPg=best.v;closeSheet();renderReader(0)};
A.bcadd=b=>{const t=$('#bc').value.trim(),bk=S.liv.books.find(x=>x.id===b.dataset.id);if(!t||!bk)return;(bk.cit=bk.cit||[]).push(t.slice(0,1500));save('liv');refreshSheet();toast('Citação guardada')};
A.bcdel=b=>{const bk=S.liv.books.find(x=>x.id===b.dataset.id);if(!bk)return;bk.cit.splice(+b.dataset.n,1);save('liv');refreshSheet()};
A.cicopy=b=>{const bk=S.liv.books.find(x=>x.id===b.dataset.id);if(bk)copyText('“'+bk.cit[+b.dataset.n]+'” ('+bk.tit+(bk.aut?', '+bk.aut:'')+')',b)};
A.bdel=async b=>{if(!confirmOnce(b))return;const bk=S.liv.books.find(x=>x.id===b.dataset.id);
 if(bk&&assets){const ids=[...new Set([bk.asset&&bk.asset.id,bk.txt&&bk.txt.id].filter(Boolean))];for(const id of ids){try{await assets.delete(id)}catch(e){}}}
 S.liv.books=S.liv.books.filter(x=>x.id!==b.dataset.id);save('liv');closeSheet();render()};
A.rclose=()=>closeReader();
A.rch=b=>{const n=+b.dataset.id;R.dir=n>R.ch?1:-1;R.ch=n;closeSheet();renderReader(0);rProg()};
A.rtoc=()=>openSheet(tocSheet);
A.rsrch=()=>{const q=norm((($('#rsq')||{}).value||'').trim());if(!R)return;if(q.length<3){RS=null;refreshSheet();return}const r=[];let more=false;
 R.chs.forEach((c,i)=>c.p.forEach((p,j)=>{const t=typeof p==='string'?p:p&&p.q;if(!t)return;const u=unpg(t),k=norm(u).indexOf(q);if(k<0)return;if(r.length>=60){more=true;return}r.push({i,j,t:chTitle(c),s:u.slice(Math.max(0,k-50),k+q.length+70)})}));
 RS={q:($('#rsq')||{}).value,r,more};refreshSheet()};
A.rsgo=b=>{R.ch=+b.dataset.id;R.goI=+b.dataset.n;closeSheet();renderReader(0)};
A.fn=b=>{const n=R&&R.notes&&R.notes[b.dataset.id];if(!n)return;let pop=$('#fnpop');if(!pop){pop=document.createElement('div');pop.id='fnpop';pop.setAttribute('role','dialog');document.body.appendChild(pop)}
 pop.innerHTML=`<div class="row sp"><b>Nota ${esc(n.n)}</b><button data-a="fnx" aria-label="Fechar nota">Fechar</button></div><p>${esc(smartq(n.t)).replace(/\*([^*\n]{1,300}?)\*/g,'<em>$1</em>')}</p>`;pop.classList.add('on')};
A.fnx=()=>{const p=$('#fnpop');if(p)p.classList.remove('on')};
A.raa=()=>openSheet(aaSheet);
A.rfs=b=>{RP.fs=Math.max(15,Math.min(30,RP.fs+ +b.dataset.id));lsSet('reader',RP);const p=$('#reader .page');if(p)p.style.setProperty('--fs',RP.fs+'px');refreshSheet()};
A.missaok=b=>{const l=S.perfil.missa||[];if(!l.includes(today()))l.push(today());S.perfil.missa=l.slice(-400);save('perfil');burst&&burst();toast('Missa de hoje marcada. Deus seja louvado!');render()};
document.addEventListener('click',e=>{if(e.target.closest('[data-evg]')){lsSet('evg',today());autoHabit(/evangelho|b[ií]blia|escritura/i,'Evangelho do dia');setTimeout(render,400)}});
A.menu=()=>menuAbre('');A.menux=menuFecha;A.menuv=()=>{MENU='';menuPinta('volta')};A.menup=b=>{MENU=b.dataset.id;menuPinta('vai');const h=$('#menu .mn-b');if(h)h.focus({preventScroll:true})};
A.convmenu=()=>openSheet(conviteSheet);
A.convguia=async()=>{const nomes=['android','iphone'];try{const fs=await Promise.all(nomes.map(async n=>{const r=await fetch('ajuda/instalar-'+n+'.jpg');return new File([await r.blob()],'Como instalar o Lumen - '+n+'.jpg',{type:'image/jpeg'})}));if(navigator.canShare&&navigator.canShare({files:fs})){await navigator.share({files:fs,text:'Como instalar o Lumen: '+LUMEN_URL});return}}catch(e){if(e&&e.name==='AbortError')return}window.open(LUMEN_URL+'ajuda/instalar-android.jpg','_blank','noopener');toast('Abri a imagem: salve e envie')};
A.convshare=async()=>{try{await navigator.share({title:'Lumen',text:conviteTxt(),url:LUMEN_URL})}catch(e){if(!(e&&e.name==='AbortError'))A.convcopy()}};
A.convzap=()=>{window.open('https://wa.me/?text='+encodeURIComponent(conviteTxt()+'\n'+LUMEN_URL),'_blank','noopener')};
A.convcopy=async()=>{try{await navigator.clipboard.writeText(conviteTxt()+'\n'+LUMEN_URL);toast('Convite copiado')}catch(e){toast(LUMEN_URL)}};
A.look=b=>{const go=()=>{LOOK[b.dataset.k]=b.dataset.id;lsSet('look',LOOK);applyLook();const y=window.scrollY;$('#view').classList.remove('enter');render();window.scrollTo(0,y)};
 const de=document.documentElement;
 if(b.dataset.k!=='mode'||b.dataset.id===LOOK.mode||!document.startViewTransition||matchMedia('(prefers-reduced-motion:reduce)').matches)return go();
 const r=b.getBoundingClientRect();de.style.setProperty('--vtx',(r.left+r.width/2)+'px');de.style.setProperty('--vty',(r.top+r.height/2)+'px');de.classList.add('vt-luz');
 try{const t=document.startViewTransition(go);t.finished.finally(()=>de.classList.remove('vt-luz'))}catch(e){de.classList.remove('vt-luz');go()}};
/* as duas chaves de São Pedro: ouro (claro), prata (escuro), cruzadas no automático */
function chaveSvg(k){const ch=(f,s,t)=>`<g ${t?`transform="${t}"`:''}><path fill="${f}" stroke="${s}" stroke-width=".6" fill-rule="evenodd" d="M6 8.2a3.8 3.8 0 1 0 0 7.6a3.8 3.8 0 1 0 0-7.6zm0 2.2a1.6 1.6 0 1 1 0 3.2a1.6 1.6 0 1 1 0-3.2z"/><rect fill="${f}" stroke="${s}" stroke-width=".6" x="9.6" y="11" width="11.4" height="2" rx=".8"/><rect fill="${f}" stroke="${s}" stroke-width=".6" x="16" y="12.6" width="1.8" height="3.4" rx=".5"/><rect fill="${f}" stroke="${s}" stroke-width=".6" x="19.2" y="12.6" width="1.8" height="2.6" rx=".5"/></g>`;
 const ouro=['#c9a46a','#7a5a2a'],prata=['#e6e6ea','#8a8a92'];
 return `<svg viewBox="0 0 24 24">${k==='light'?ch(...ouro):k==='dark'?ch(...prata):ch(...ouro,'rotate(-45 12 12)')+ch(...prata,'rotate(45 12 12) translate(24 0) scale(-1 1)')}</svg>`}
A.rth=b=>{RP.theme=b.dataset.id;lsSet('reader',RP);$('#reader').className=rTheme();refreshSheet()};
A.rmod=b=>{RP.mod=b.dataset.id;lsSet('reader',RP);$('#reader').className=rTheme();const p=$('#reader .page');if(p)p.classList.toggle('simples',RP.mod==='simples');refreshSheet()};
A.rths=b=>{RP.ths=b.dataset.id;lsSet('reader',RP);$('#reader').className=rTheme();refreshSheet()};
A.rlh=b=>{RP.lh=b.dataset.id;lsSet('reader',RP);const p=$('#reader .page');if(p)p.style.setProperty('--lh',RP.lh==='a'?'1.9':'1.65');refreshSheet()};
A.rfont=b=>{RP.font=b.dataset.id;lsSet('reader',RP);const p=$('#reader .page');if(p)p.classList.toggle('sans',RP.font==='sans');refreshSheet()};
A.rmark=()=>{const b=S.liv.books.find(x=>x.id===R.id);b.marks=(b.marks||[]).filter(m=>m.ch!==R.ch);b.marks.push({ch:R.ch,y:+rFrac().toFixed(3),d:today()});save('liv');closeSheet();toast('Marcador guardado');renderReader(rFrac())};
A.rgo=b=>{const bk=S.liv.books.find(x=>x.id===R.id),m=bk.marks[+b.dataset.id];if(!m)return;R.ch=m.ch;closeSheet();renderReader(m.y)};
A.rmdel=b=>{const bk=S.liv.books.find(x=>x.id===R.id);bk.marks.splice(+b.dataset.id,1);save('liv');refreshSheet()};
A.rfim=()=>{const b=S.liv.books.find(x=>x.id===R.id);if(b&&b.st!=='lido'){b.st='lido';b.fim=today();save('liv')}burst();toast('Livro concluído. Parabéns!')};
A.rquote=()=>{const bar=$('.selbar'),q=bar&&bar.dataset.q;if(!q)return;const b=S.liv.books.find(x=>x.id===R.id);(b.cit=b.cit||[]).push(q.slice(0,1500));save('liv');bar.remove();getSelection().removeAllRanges();toast('Citação guardada')};
A.rexp=()=>{const bar=$('.selbar'),q=bar&&bar.dataset.q;if(!q||!sample)return;bar.remove();const b=S.liv.books.find(x=>x.id===R.id);
 askAI('Explicação',`Explique de forma clara e breve (até 180 palavras), ${D.LANG==='es'?'em espanhol':'em português'}, este trecho do livro "${b.tit}"${b.aut?' de '+b.aut:''}. Dê o contexto, o sentido e, se for o caso, a ligação com a fé católica. Sem títulos.\nTrecho: """${q.slice(0,1500)}"""`,q)};
A.rai=b=>{const bk=S.liv.books.find(x=>x.id===R.id),c=R.chs[R.ch],t=chText(c,12000);
 if(b.dataset.id==='resumo')askAI('Resumo: '+c.t,`Resuma ${D.LANG==='es'?'em espanhol':'em português'}, em até 200 palavras e em tópicos curtos, este capítulo do livro "${bk.tit}"${bk.aut?' de '+bk.aut:''}. Destaque a ideia central e 3 a 5 pontos principais.\nCapítulo "${c.t}":\n"""${t}"""`);
 else askAI('Perguntas: '+c.t,`Crie 5 perguntas de estudo e reflexão, ${D.LANG==='es'?'em espanhol':'em português'}, sobre este capítulo do livro "${bk.tit}"${bk.aut?' de '+bk.aut:''}. Misture compreensão do texto, interpretação filosófica e aplicação à vida de fé. Numere de 1 a 5, sem respostas.\nCapítulo "${c.t}":\n"""${t}"""`)};
A.aisave=()=>{if(!R||!AI)return;const b=S.liv.books.find(x=>x.id===R.id);b.notas=((b.notas||'')+'\n\n'+AI.title+'\n'+AI.t).trim().slice(0,20000);save('liv');closeSheet();toast('Guardado nas anotações')};
A.rrev=()=>runRevision();
A.revapply=()=>applyRevision();

document.addEventListener('click',e=>{const fp=$('#fnpop');if(fp&&fp.classList.contains('on')&&!e.target.closest('#fnpop,.fn'))A.fnx();const b=e.target.closest('[data-a]');if(!b)return;const f=A[b.dataset.a];if(f){e.preventDefault();f(b,e)}});
$('#scrim').addEventListener('click',closeSheet);
document.addEventListener('keydown',e=>{if(RC){if(e.key==='Escape'){e.preventDefault();rcClose();return}if(!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){if(e.key==='ArrowRight'){e.preventDefault();A.rcnext()}else if(e.key==='ArrowLeft'){e.preventDefault();A.rcprev()}}return}if(e.key==='Escape'){const fp=$('#fnpop');if(fp&&fp.classList.contains('on'))A.fnx();else if($('#sheet').classList.contains('on'))closeSheet();else if(R)closeReader()}
/* elementos com role=button (arte, santo da lista, santinho) também abrem com Enter ou Espaço */
document.addEventListener('keydown',e=>{const t=e.target;if((e.key==='Enter'||e.key===' ')&&t&&t.getAttribute&&t.getAttribute('role')==='button'&&!/BUTTON|A|INPUT|TEXTAREA|SELECT/.test(t.tagName)){e.preventDefault();t.click()}});
 if(cur()==='terco'&&!R&&!SH&&!OB&&(e.key===' '||e.key==='ArrowRight')&&!/INPUT|TEXTAREA|SELECT|BUTTON/.test(document.activeElement.tagName)){e.preventDefault();A.ternext()}});
document.addEventListener('change',e=>{const el=e.target,c=el.dataset&&el.dataset.c;if(!c)return;
 if(c==='hab'){const dn=S.rot.done[today()]||(S.rot.done[today()]=[]);const i=dn.indexOf(el.dataset.id);if(el.checked&&i<0)dn.push(el.dataset.id);if(!el.checked&&i>=0){dn.splice(i,1);if(S.rot.auto)delete S.rot.auto[today()+':'+el.dataset.id]}const lim=daysAgo(130);for(const k in S.rot.done)if(k<lim)delete S.rot.done[k];save('rot');setTimeout(render,320)}
 if(c==='rgk'){const k=el.dataset.id,r=RG(),max=GRAUS[r.grau][2],hs={};rgHabs().forEach(h=>hs[h.rg]=h.hora);let ids=r.ids.filter(x=>x in hs);if(el.checked){if(ids.length>=max){el.checked=false;toast('No degrau '+GRAUS[r.grau][0]+', até '+max+' práticas. Suba de degrau ou tire uma.');return}ids.push(k)}else{if(ids.length<=1){el.checked=true;toast('A regra precisa de ao menos uma prática.');return}ids=ids.filter(x=>x!==k)}const ord=Object.keys(RGP);ids.sort((a,b)=>ord.indexOf(a)-ord.indexOf(b));rgAplica(ids,hs);openSheet(rgEditSheet);return}
 if(c==='cmark'){const id=el.dataset.id,era=cfGeral(id.split('.')[0]);cfMarca(id,el.checked);if(era)render();else cfPinta(id);
  const inp=$(`#view [data-it="${id}"] input[type=checkbox]`);if(inp)inp.focus({preventScroll:true});const nm=conCount(),pt=$$('#view .cfp button')[CSEC],st=$$('#view .steps button')[1];if(pt)pt.classList.toggle('tem',!!cfN(X2().sec[CSEC][0]));if(st)st.lastChild.textContent='O que dizer'+(nm?` (${nm})`:'')}
 if(c==='dmark'){const id=el.dataset.id,t=today();S.con.d=S.con.d||{};const l=S.con.d[id]||(S.con.d[id]=[]);if(el.checked){if(!l.includes(t))l.push(t);S.con.marks[id]=1}else{const k=l.indexOf(t);if(k>=0)l.splice(k,1);if(!l.length){delete S.con.d[id];if(!S.con.n[id]&&!S.con.notas[id]&&!cfV(id).length)delete S.con.marks[id]}}save('con');const r=$('.cres');if(r){const n=conCount();r.innerHTML=(n?`<b>${n} ${n>1?'itens':'item'}</b> na sua lista`:'Sua lista está vazia')+(S.con.last?`, desde a última confissão (${lastTxt()})`:'')+'.'}}
 if(c==='cpenok'){S.con.penOk=el.checked;save('con');if(el.checked){burst();toast('Penitência cumprida')}}
 if(c==='bst'){const bk=S.liv.books.find(x=>x.id===el.dataset.id);if(bk){bk.st=el.value;if(el.value==='lido')bk.fim=today();save('liv');render()}}
 if(c==='lsort'){LS=el.value;lsSet('libsort',LS);render()}
 if(c==='ppais'&&el.value){S.perfil.pais=el.value;save('perfil');sendPerfil();render();toast('País: '+paisRot(S.perfil.pais))}
 if(c==='revk'&&REV&&REV.list[+el.dataset.id])REV.list[+el.dataset.id].ok=el.checked;
});
/* aniversário: dia, mês e ano em números; pula sozinho para o próximo campo */
document.addEventListener('input',e=>{const el=e.target,k=el.dataset&&el.dataset.dt;if(!k||!OB)return;const v=el.value.replace(/\D/g,'');if(v!==el.value)el.value=v;OB.dt=Object.assign(OB.dt||{},{[k]:v});
 const cheio=k==='y'?false:v.length===2||(k==='d'?+v>3:+v>1);if(cheio){const n=$(k==='d'?'#obm':'#oby');if(n){n.focus();n.select()}}});
document.addEventListener('keydown',e=>{const el=e.target;if(e.key==='Backspace'&&el.dataset&&el.dataset.dt&&!el.value&&el.dataset.dt!=='d'){const n=$(el.dataset.dt==='y'?'#obm':'#obd');if(n){e.preventDefault();n.focus()}}
 if(e.key==='Enter'&&OB&&el.id==='obname'){e.preventDefault();const n=$('#obd');if(n)n.focus()}});
document.addEventListener('input',e=>{const el=e.target,i=el.dataset&&el.dataset.i;if(!i)return;const id=el.dataset.id;
 if(i==='habn'||i==='habh'){const h=S.rot.habits.find(x=>x.id===id);if(h){h[i==='habn'?'nome':'hora']=el.value.slice(0,60);save('rot')}}
 if(i==='cnum'){const v=el.value.replace(/\D/g,'').replace(/^0+/,'').slice(0,4);if(v)S.con.n[id]=v;else delete S.con.n[id];save('con');$$(`#view [data-it="${id}"] [data-a="cfn"]`).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===v)))}
 if(i==='cnota'){if(el.value)S.con.notas[id]=el.value.slice(0,300);else delete S.con.notas[id];save('con')}
 if(i==='cpen'){S.con.pen=el.value.slice(0,300);save('con')}
 if(i==='camtxt'){const [sid,st]=el.dataset.id.split(':');const c=S.cam[sid];if(c){c.p[st]=el.value.slice(0,600);save('cam');const b=el.closest('.camst');if(b){const ok=!!el.value.trim();b.classList.toggle('ok',ok);const m=b.querySelector('.cmk');if(m)m.innerHTML=ok?IC.check:''}}}
 if(i==='rgh'){const h=S.rot.habits.find(x=>x.rg===el.dataset.id);if(h&&el.value){h.hora=el.value;save('rot')}}
 if(i==='dgrat'){S.con.grat={d:today(),t:el.value.slice(0,500)};save('con')}
 if(i==='cpropd'){const v=el.value.trim().slice(0,160),am=dkey(addD(agora(),1));S.con.prop=v?{t:v,de:am,ate:am}:null;save('con')}
 if(i==='cprop7'){const v=el.value.trim().slice(0,160);S.con.prop=v?{t:v,de:today(),ate:dkey(addD(agora(),6))}:null;save('con')}
 if(i==='bnota'){const bk=S.liv.books.find(x=>x.id===id);if(bk){bk.notas=el.value.slice(0,20000);save('liv')}}
 if(i==='pnome'){const n=el.value.slice(0,40);if(nomeRuim(n)){el.setCustomValidity('x');el.classList.add('bad');return}el.setCustomValidity('');el.classList.remove('bad');S.perfil.nome=n;save('perfil')}
 if(i==='sq'){SQ=el.value;const g=$('#sg');if(g)g.innerHTML=saintGrid(OB?OB.santo:S.perfil.santo,OB?'obpick':'saint')}
 if(i==='oq'){OQ=el.value;const o=$('#orl');if(o)o.innerHTML=oraList()}
 if(i==='lq'){LQ=el.value;const q=norm(LQ.trim());const bs=S.liv.books.filter(b=>(livFil==='todos'||b.st===livFil)&&(!q||norm(b.tit+' '+b.aut+' '+(b.tema||'')).includes(q)));$('#shelf').innerHTML=shelfHtml(bs)}
 if(i==='cq'){CQ=el.value;const v=document.createElement('div');v.innerHTML=V.citacoes();const n=v.querySelector('#cil');if(n)$('#cil').innerHTML=n.innerHTML}
});
$('#reader').addEventListener('scroll',()=>{if(R)rProg();const fp=$('#fnpop');if(fp&&fp.classList.contains('on')&&!fp._t){fp._t=setTimeout(()=>{fp._t=0},400)}},{passive:true});
const RMOT=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
/* toque em qualquer santo: pulinho, auréola acesa e faíscas (o desenho novo traz as faíscas escondidas) */
function natFaisca(sv){if(!(natalOn()||advOn()))return;const r=sv.getBoundingClientRect();if(!r.width)return;for(let i=0;i<6;i++){const s=document.createElement('span');s.className='nfx';s.setAttribute('aria-hidden','true');s.textContent='✦';s.style.left=(r.left+r.width*(.2+.6*Math.random()))+'px';s.style.top=(r.top+r.height*.25)+'px';s.style.setProperty('--dx',(Math.random()*60-30)+'px');s.style.animationDelay=(i*70)+'ms';document.body.appendChild(s);setTimeout(()=>s.remove(),1500)}}
function tocaSanto(sv){if(!sv||RMOT())return;natFaisca(sv);sv.classList.remove('reage','jump');void sv.getBoundingClientRect();sv.classList.add('reage');clearTimeout(sv._tq);sv._tq=setTimeout(()=>sv.classList.remove('reage'),2200)}
document.addEventListener('click',e=>{const box=e.target.closest('.sc,.saintrow,.prof,.santinho,.obfala,.cv-palco,.cena-t,.feast,.rgvazio,.hero .who');if(box)tocaSanto(box.querySelector('svg.px2'))},true);
/* o brilho em cada toque saiu: decoração no gesto mais frequente */
let PXR=0;window.addEventListener('scroll',()=>{if(PXR||RMOT())return;PXR=requestAnimationFrame(()=>{PXR=0;const im=document.querySelector('.tabarte img');if(im)im.style.transform=`translateY(${Math.min(70,scrollY*.35).toFixed(1)}px) scale(1.06)`})},{passive:true});
let GPREV=null;
/* aparelho lento: se as trocas de tela engasgam, o Lumen fica "leve" (sem neve, sem luzes piscando e sem a passagem animada). Mede sozinho e guarda neste aparelho */
const LEVE={n:0,on(){document.documentElement.classList.add('leve');try{localStorage.setItem('lumen-leve','1')}catch(e){}noelLiga()},
 mede(){if(document.documentElement.classList.contains('leve')||document.hidden)return;let l=0,t0=0,r=0,k=0;const f=t=>{if(document.hidden)return;if(!t0)t0=t;else{const d=t-l;k++;if(d>50)r+=d}l=t;if(t-t0<900)requestAnimationFrame(f);else if(r>320&&++LEVE.n>=2)LEVE.on()};requestAnimationFrame(f)}};
try{if(localStorage.getItem('lumen-leve')==='1')document.documentElement.classList.add('leve')}catch(e){}
window.addEventListener('hashchange',()=>{closeSheet();menuFecha();fechaContempla();BR.on=false;clearTimeout(BR.t);const g=groupOf(cur()),gi=GROUPS.indexOf(g),pi=GPREV==null?gi:GPREV,muda=gi!==pi;GPREV=gi;
 const go=()=>{render(false);window.scrollTo(0,0)};
 LEVE.mede();if(muda&&document.startViewTransition&&!document.documentElement.classList.contains('leve')&&!matchMedia('(prefers-reduced-motion:reduce)').matches){document.documentElement.dataset.dir=gi>pi?'fwd':'back';try{document.startViewTransition(go)}catch(e){go()}}else go()});
window.addEventListener('pagehide',()=>{if(R)rProg(true)});

/* ---------- início ---------- */
window.LUMEN_CENA={SP,esc,RMOT,vitSvg};
render(true);
vitPreload();loadPre().then(()=>{if(PRE.length&&!R)render()});
/* versões anteriores mandavam para a nuvem o que a entrada promete deixar só no aparelho: tira da regra e do perfil na primeira abertura */
function limpaAparelho(){try{const r=S.regra;if(r&&Array.isArray(r.efs)){const n=r.efs.filter(e=>!/^(nota:primeira-confissao|trilha:conf:)/.test(e)&&!(e==='volta'&&r.fe!=='voltando'));if(n.length!==r.efs.length){r.efs=n;save('regra')}}
 const m=S.perfil.medals;if(Array.isArray(m)&&m.some(id=>MED_APARELHO.has(id))){S.con.medals=[...new Set([...(S.con.medals||[]),...m.filter(id=>MED_APARELHO.has(id))])];S.perfil.medals=m.filter(id=>!MED_APARELHO.has(id));save('con');save('perfil')}}catch(e){}}
const finishBoot=()=>{if(booted)return;booted=true;limpaAparelho();if(S.perfil.ok&&S.perfil.priv!==PRIV_V)setTimeout(()=>{if(!OB)privGate()},900);/* no dia da festa do santo de devoção, ele chega em cena, uma vez só */if(S.perfil.ok&&S.perfil.priv===PRIV_V&&RG().ev&&festaHoje()&&lsGet('cenafesta')!==today())depoisAbre(()=>{if(OB||SH||MENU!==null)return;lsSet('cenafesta',today());cenaSanto(mySaint(),{linha:'Hoje a Igreja celebra a festa do seu santo'})},1100);lsSet('onbsempre',false);if(!OB&&!S.perfil.ok)openOnb();else if(!OB&&!RG().ev&&!RG().evAdiado)depoisAbre(()=>{if(!OB&&S.perfil.ok&&!RG().ev&&!RG().evAdiado)openOnb2()},1800);sendPerfil();checkMedals()};
(async()=>{
 if(!(window.claude&&typeof window.claude.use==='function')){status('Modo local: os dados ficam só neste aparelho');libReady=true;syncLib();finishBoot();return}
 status('Conectando à sua conta…');
 const to=setTimeout(()=>{status('A nuvem ainda não respondeu; usando este aparelho');finishBoot()},10000);
 try{const [d,u]=await Promise.all([claude.use('db'),claude.use('user')]);const id=u?await u.id():null;
  if(!d||!id){status('Entre na sua conta para salvar na nuvem')}
  else{const keys=Object.keys(DEF),snaps=await Promise.all(keys.map(k=>d.collection('data/users/'+id).doc(k).get().then(s=>[k,s])));let any=false;
   for(const [k,s] of snaps)if(s.exists){any=true;if(!dirty.has(k)){S[k]=Object.assign(clone(DEF[k]),clone(s.data()));lsSet(k,S[k])}}
   migrate();
   db=d;uid=id;
   const conNuvem=snaps.find(([k,s])=>k==='con'&&s.exists);if(conNuvem){try{const r=d.collection('data/users/'+id).doc('con');if(r.del)r.del()}catch(e){}}
   const push=(any?[...dirty]:keys.filter(k=>lsGet(k))).filter(k=>k!=='con');dirty.clear();push.forEach(k=>save(k));
   status('Salvo na sua conta')}}
 catch(e){status('Nuvem indisponível; usando este aparelho')}
 clearTimeout(to);
 try{assets=await claude.use('assets')}catch(e){assets=null}
 try{sample=await claude.use('sample')}catch(e){sample=null}
 libReady=true;if(PRE)syncLib();else await loadPre();
 render();finishBoot();
})();
window.LUMEN_APP={render:()=>render(),toast:t=>toast(t),lang:()=>D.LANG||'pt'};
}
