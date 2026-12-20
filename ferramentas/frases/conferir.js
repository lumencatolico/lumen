/* Confere js/frases.js (as falas do santo nos vitrais, na lâmpada e na meditação).
   Uso: node ferramentas/frases/conferir.js  (na pasta do app). Sai com código 1 se houver erro. */
const fs=require('fs'),path=require('path'),raiz=path.join(__dirname,'..','..');
global.window={};
for(const f of ['js/entrada.js','js/frases.js'])new Function(fs.readFileSync(path.join(raiz,f),'utf8'))();
const E=window.AB.entrada,F=window.AB.frasesSanto,TIPOS=Object.keys(E.tipos);
const LUGARES={vitrais:['comeca','fe','acende','falta1','acesa'],lampada:['acesa','firme','hoje','fraca','apagada'],meditacao:['primeira','antes','consolo','familia','fim']};
const PROIB=['caralho','porra','merda','pqp','foda','mano','véi','vei','cacete','putz','bosta'],ASPAS=/["“”«»]/,EFS=['frases:','meditacao:'];
const erros=[],vistas=new Map();let nFalas=0,nHumor=0;
const err=t=>erros.push(t);
function linha(ctx,tipo,t,vars){
 if(typeof t!=='string'||!t.trim()){err(`${ctx} (${tipo}): fala vazia`);return}
 if(ASPAS.test(t))err(`${ctx} (${tipo}): fala com aspas. Aspas só para frase real com fonte.`);
 const marc=t.match(/\{[^}]*\}/g)||[];marc.forEach(m=>{if(!vars.includes(m))err(`${ctx} (${tipo}): marcador ${m} não vale aqui`)});
 const t2=t.split('{n}').join('100');if(t2.length>150)err(`${ctx} (${tipo}): fala longa demais (${t2.length}; máximo 150)`);
 const low=' '+t.toLowerCase().replace(/[.,!?;:]/g,' ')+' ';PROIB.forEach(w=>{if(low.includes(' '+w+' '))err(`${ctx} (${tipo}): palavra proibida "${w}"`)});
 if(!/[.!?]$/.test(t.trim()))err(`${ctx} (${tipo}): termina sem ponto`);
 const k=t.trim().toLowerCase();if(vistas.has(k))err(`${ctx} (${tipo}): repete a fala de ${vistas.get(k)}`);else vistas.set(k,`${ctx} (${tipo})`)}
for(const [lugar,moms] of Object.entries(LUGARES)){
 const L=F[lugar];if(!L){err(`falta o lugar ${lugar}`);continue}
 Object.keys(L).forEach(m=>{if(!moms.includes(m))err(`${lugar}: momento desconhecido ${m}`)});
 for(const m of moms){const src=L[m],ctx=`${lugar}/${m}`;if(!src){err(`${ctx}: falta`);continue}
  if(!src.quando)err(`${ctx}: falta "quando"`);
  if(src.ef&&!EFS.some(p=>src.ef.startsWith(p)))err(`${ctx}: efeito desconhecido ${src.ef}`);
  const vars=lugar==='lampada'&&m==='firme'?['{n}']:[];
  TIPOS.forEach(tp=>{if(!src.fala||src.fala[tp]===undefined)err(`${ctx}: falta a voz "${E.tipos[tp].n}"`);else{linha(ctx,tp,src.fala[tp],vars);nFalas++}});
  Object.keys(src.fala||{}).forEach(tp=>{if(!E.tipos[tp])err(`${ctx}: voz desconhecida ${tp}`)});
  Object.keys(src.h||{}).forEach(tp=>{nHumor++;
   if(src.semHumor)err(`${ctx} (${tp}): humor num momento sem humor`);
   if(E.tipos[tp]&&E.tipos[tp].semHumor)err(`${ctx} (${tp}): humor na voz ${E.tipos[tp].n}`);
   if(!src.serio||!src.serio[tp])err(`${ctx} (${tp}): fala com humor sem versão séria`)});
  Object.entries(src.serio||{}).forEach(([tp,t])=>{if(!(src.h||{})[tp])err(`${ctx} (${tp}): versão séria sem fala com humor`);linha(ctx+'/séria',tp,t,vars)})}}
console.log(`${nFalas} falas, ${nHumor} com humor (cada uma com versão séria), ${erros.length} erro(s).`);
erros.slice(0,60).forEach(e=>console.log(' - '+e));process.exit(erros.length?1:0);
