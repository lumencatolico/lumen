/* Confere js/confessa.js contra js/exame.js. Uso: node ferramentas/confissao/conferir.js */
global.window=global;require('../../js/exame.js');require('../../js/confessa.js');
const X=AB.ex2,C=AB.cf,ids=X.it.map(i=>i[0]),e=[];
ids.forEach(i=>{if(!C.f[i])e.push('sem frase: '+i)});
Object.keys(C.f).forEach(i=>{if(!ids.includes(i))e.push('frase sem pecado: '+i);const l=[].concat(C.f[i]);if(l.length===2)e.push('opção única: '+i);l.forEach(t=>{if(!/\.$/.test(t))e.push('falta ponto: '+i);if(t.length>78)e.push('longa: '+i)})});
Object.entries(C.comuns).forEach(([s,l])=>l.forEach(i=>{const x=X.it.find(y=>y[0]===i);if(!x||x[1]!==s)e.push('comum fora do mandamento: '+i)}));
C.uma.forEach(i=>{if(!ids.includes(i))e.push('uma: '+i)});
console.log(ids.length+' pecados, '+e.length+' erro(s).');e.forEach(x=>console.log(' -',x));process.exit(e.length?1:0);
