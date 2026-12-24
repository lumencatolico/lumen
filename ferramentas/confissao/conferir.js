/* Confere js/confessa.js contra js/exame.js. Uso: node ferramentas/confissao/conferir.js */
global.window=global;require('../../js/exame.js');require('../../js/confessa.js');
const X=AB.ex2,C=AB.cf,ids=X.it.map(i=>i[0]),e=[];let n=0;const vistas={};
ids.forEach(i=>{if(!C.f[i])e.push('sem frase: '+i)});
Object.entries(C.f).forEach(([i,f])=>{if(!ids.includes(i))e.push('frase sem pecado: '+i);const l=[].concat(f);if(l.length>1&&!C.g[i])e.push('sem frase geral: '+i);if(l.length===1&&C.g[i])e.push('frase geral sobrando: '+i);
 l.concat(C.g[i]||[]).forEach(t=>{if(/ ou /.test(t))e.push('tem "ou": '+i+' '+t);if(!/^[A-ZÀ-Ú].*\.$/.test(t))e.push('forma: '+i);if(t.length>66)e.push('longa: '+i+' '+t.length)});
 l.forEach(t=>{n++;if(vistas[t])e.push('repetida: '+i+' e '+vistas[t]);vistas[t]=i})});
Object.keys(C.g).forEach(i=>{if(!C.f[i])e.push('geral sem pecado: '+i)});
Object.entries(C.comuns).forEach(([s,l])=>l.forEach(k=>{const [i,p]=k.split('.'),x=X.it.find(y=>y[0]===i);if(!x||x[1]!==s||![].concat(C.f[i])[+p||0])e.push('comum: '+k)}));
C.uma.forEach(i=>{if(!ids.includes(i))e.push('uma: '+i)});
console.log(ids.length+' pecados em '+n+' frases, '+e.length+' erro(s).');e.forEach(x=>console.log(' -',x));process.exit(e.length?1:0);
