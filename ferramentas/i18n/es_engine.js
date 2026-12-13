/* Lumen: idioma. Português é a língua original do código; em espanhol, os dados são trocados
   na carga e a interface é traduzida no DOM por dicionário (frases exatas, padrões com números
   e nomes, e trechos longos). Gerado por i18n/build.py: não edite js/es.js à mão. */
(function(){
const AB=window.AB=window.AB||{};
let L='pt';try{const v=localStorage.getItem('abba-lang');if(v)L=JSON.parse(v)}catch(e){}
if(L!=='es')L='pt';
AB.LANG=L;AB.LOC=L==='es'?'es-ES':'pt-BR';AB.T=s=>s;
if(L!=='es')return;
document.documentElement.lang='es';
const ES={};
/*DATA*/
/* ---- dados ---- */
const nome={};(AB.santos||[]).forEach(s=>{s.npt=s.n;if(ES.nomes[s.id]){nome[s.n]=ES.nomes[s.id];s.n=ES.nomes[s.id]}});
if(ES.sant)(AB.santos||[]).forEach(s=>{const e=ES.sant[s.id];if(e)Object.assign(s,e)});
Object.keys(ES.PR).forEach(id=>{if(AB.PR&&AB.PR[id]){const o=AB.PR[id];AB.PR[id]=Array.isArray(o)?[ES.PR[id][0],ES.PR[id][1]].concat(o.slice(2)):ES.PR[id]}});
if(AB.oracoes)AB.oracoes=AB.oracoes.map((c,i)=>[ES.cats[i]||c[0],c[1].map(x=>{const p=AB.PR[x[0]];return p?[x[0],p[0],p[1]]:x})]);
if(AB.mist)Object.keys(ES.mist).forEach(k=>{AB.mist[k]=ES.mist[k]});
if(AB.via)AB.via=ES.via;if(AB.vers)AB.vers=ES.vers;if(AB.festasExtras)AB.festasExtras=ES.festasExtras;
if(AB.grupos)AB.grupos=AB.grupos.map(([k,v])=>[k,ES.grupos[k]||v]);
if(AB.grav)AB.grav=ES.grav;
if(AB.planos)Object.keys(AB.planos).forEach(k=>{const p=AB.planos[k];p[0]=ES.planos[k]||p[0];p[1].forEach(b=>{b[2]=ES.livros[b[2]]||b[2]})});
if(AB.selo)Object.values(AB.selo).forEach(P=>(P.passos||[]).forEach(x=>{if(x.url)x.url=x.url.replace('/pt/santo-do-dia/','/es/santos/')}));
const X=AB.ex2;if(X){X.sec=X.sec.map(s=>{const e=ES.ex2.sec[s[0]];return e?[s[0],e[0],e[1]].concat(s.slice(3)):s});
 X.est=X.est.map(s=>[s[0],ES.ex2.est[s[0]]||s[1]].concat(s.slice(2)));Object.assign(X.dia,ES.ex2.dia);
 X.it=X.it.map(i=>{const e=ES.ex2.it[i[0]];if(!e)return i;const r=i.slice();r[2]=e[0];r[3]=e[1];r[4]=e[2];return r})}
/* ---- interface ---- */
const D=ES.dict,PAT=[],SEG=[];
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const NAMES=[...new Set(Object.keys(nome).concat(Object.values(nome)))].sort((a,b)=>b.length-a.length).map(esc).join('|')||'\\uFFFF';
Object.keys(D).forEach(k=>{if(/\{[nst]\}/.test(k)){const re=new RegExp('^'+esc(k).replace(/\\\{n\\\}/g,'(\\d+)').replace(/\\\{s\\\}/g,'('+NAMES+')').replace(/\\\{t\\\}/g,'(.+)')+'$');PAT.push([re,D[k],k.replace(/\{[nst]\}/g,'').length])}
 else if(k.length>=14)SEG.push(k)});
PAT.sort((a,b)=>b[2]-a[2]);SEG.sort((a,b)=>b.length-a.length);
const nm=s=>nome[s]||s;
const PTL=/ção|ções|ões|[ãõ]|\b(você|não|do|da|dos|das|um|uma|seu|sua|é|em|no|na|com|ele|ela|hoje)\b/i;
function tr(core){
 let r=D[core];if(r!=null)return r;
 if(/\d|[A-ZÁ-Ú][a-zà-ú]/.test(core))for(const [re,out] of PAT){const m=core.match(re);if(m){let i=1;return out.replace(/\{[nst]\}/g,()=>nm(m[i++]))}}
 if(core.length>=14){let c=core,ch=false;for(const k of SEG){if(c.includes(k)){c=c.split(k).join(D[k]);ch=true}}if(ch&&!PTL.test(c))return c}
 return null}
function trText(v){const m=v.match(/^(\s*)([\s\S]*?)(\s*)$/),core=m[2].replace(/\s+/g,' ');if(!core||!/[A-Za-zÀ-ú]/.test(core))return v;const r=tr(core);return r==null||r===core?v:m[1]+r+m[3]}
AB.T=s=>{if(s==null)return s;const r=tr(String(s));return r==null?s:r};
const SKIP='article.page,script,style,textarea,[data-noi18n],[contenteditable]',ASKIP='article.page,[data-noi18n]';
const ATTR=['placeholder','aria-label','title','alt'];
function doEl(el){if(el.closest&&el.closest(ASKIP))return;
 for(const a of ATTR){const v=el.getAttribute&&el.getAttribute(a);if(v){const r=trText(v);if(r!==v)el.setAttribute(a,r)}}
 if(el.querySelectorAll)el.querySelectorAll('[placeholder],[aria-label],[title],[alt]').forEach(e=>{if(e.closest(ASKIP))return;for(const a of ATTR){const v=e.getAttribute(a);if(v){const r=trText(v);if(r!==v)e.setAttribute(a,r)}}});
 const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode())doText(n)}
function doText(n){const p=n.parentElement;if(!p||p.closest(SKIP))return;const v=n.nodeValue;if(!v||!/[A-Za-zÀ-ú]/.test(v))return;const r=trText(v);if(r!==v)n.nodeValue=r}
function start(){doEl(document.body);if(document.title)document.title=AB.T(document.title);
 new MutationObserver(ms=>{for(const m of ms){if(m.type==='childList')m.addedNodes.forEach(n=>{n.nodeType===3?doText(n):n.nodeType===1&&doEl(n)});
  else if(m.type==='characterData')doText(m.target);else if(m.type==='attributes'){const el=m.target,v=el.getAttribute(m.attributeName);if(v&&!el.closest(ASKIP)){const r=trText(v);if(r!==v)el.setAttribute(m.attributeName,r)}}}})
 .observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTR})}
if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
})();
