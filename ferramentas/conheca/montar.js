/* Monta a propaganda "Conheça o Lumen" (conheca.html): node ferramentas/conheca/montar.js
   A página não depende dos arquivos do app: tudo o que ela usa vai para conheca/lumen.js e conheca/lumen.css.
   Assim ela pode ir para o ar antes do 2.0. */
const fs=require('fs');global.window=global;
['js/reacoes.js','js/data.js','js/sprites.js','js/entrada.js'].forEach(f=>eval(fs.readFileSync(f,'utf8')));
const AB=window.AB,E=AB.entrada,IDS=['teresinha','miguel','aparecida','francisco','agostinho','acutis'];
const Q=E.perguntas.find(q=>q.id==='motivo');
const S=IDS.map(id=>{const s=AB.santos.find(x=>x.id===id);if(!s)throw id;const v=E.santoTipo[id];return {id,n:s.n,d:s.d,s:s.s,p:Q.fala[v].replace(', {nome}','').replace('{nome}, o','O').replace('{nome}, ',''),r:Object.fromEntries(Object.entries(Q.reacao).map(([k,o])=>[k,o.todos||o[v]]))}});
const V=Object.fromEntries(['ora','fund','pad'].map(k=>[k,fs.readFileSync('vitrais/'+k+'.svg','utf8').replace(/vsh-/g,'v'+k+'-')]));
const logo=/const LOGO='(<svg[\s\S]*?<\/svg>)'/.exec(fs.readFileSync('js/cloud.js','utf8'))[1];
fs.writeFileSync('conheca/lumen.js','/* gerado por ferramentas/conheca/montar.js */\nwindow.AB=window.AB||{};\n'+fs.readFileSync('js/sprites.js','utf8')+'\n'+fs.readFileSync('js/belem.js','utf8')+'\nwindow.CV='+JSON.stringify({S,V,logo,ops:Q.ops.map(o=>[o[0],o[1]])})+';\n');
const css=fs.readFileSync('index.html','utf8').split('\n'),a=css.findIndex(l=>l.startsWith('.px2{overflow')),b=css.findIndex((l,i)=>i>a&&l.includes('onde o santo entra com animação própria'));
fs.writeFileSync('conheca/lumen.css','/* gerado: os santos vivos do app */\n'+css.slice(a,b).join('\n')+'\n');
console.log(S.map(s=>[s.n,s.d,s.p].join(' | ')).join('\n'),/ m-/.test(window.AbbaSprite(S[0].s,'px')));
