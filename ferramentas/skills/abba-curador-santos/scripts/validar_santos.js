#!/usr/bin/env node
// Valida os santos do Abba. Uso: node validar_santos.js CAMINHO/js/data.js [CAMINHO/js/sprites.js]
const fs=require('fs'),vm=require('vm');
const [,,dataPath,spritePath]=process.argv;
if(!dataPath){console.error('Uso: node validar_santos.js js/data.js [js/sprites.js]');process.exit(2)}
const ctx={window:{}};vm.createContext(ctx);vm.runInContext(fs.readFileSync(dataPath,'utf8'),ctx);
const D=ctx.window.AB,S=D.santos||[],err=[],warn=[];
const ITENS=new Set(['livro','crucifixo','menino','chaves','ostensorio','caixa','vaso','fita','aura','asas','estrelas','espinho','chama','lirio','lirio_e','cruz','cruz_alta','cruz_papal','cajado','palma','espada','lanca','dragao','rosas','coracao','espadas','chamas','terco','raios','torre','prato_olhos','flechas','balanca','sol','pena','passaro','cordeiro','menino_ombro','cajado_pastor','medalhao','lua','escapulario','colmeia','harpa','estandarte','peixe','calice','concha','cruz_x','vassoura','bolsa','pao','roda','grelha','pedras','tilma','trevo','enxada','velas']);
const GR=new Set((D.grupos||[]).map(g=>g[0]).filter(g=>g!=='todos'));
const ids=new Set();
S.forEach(s=>{
 const w=m=>err.push(s.id+': '+m),v=m=>warn.push(s.id+': '+m);
 if(ids.has(s.id))w('id repetido');ids.add(s.id);
 ['n','d','bio','pat','vir','ped'].forEach(k=>{if(!s[k])w('falta '+k)});
 if(s.f!==null&&s.f!==undefined){const m=/^(\d\d)-(\d\d)$/.exec(s.f);if(!m)w('festa fora do formato MM-DD: '+s.f);else{const d=new Date(2024,+m[1]-1,+m[2]);if(d.getMonth()!==+m[1]-1||d.getDate()!==+m[2])w('festa inválida: '+s.f)}}
 (s.tags||[]).forEach(t=>{if(!GR.has(t))w('grupo desconhecido: '+t)});
 (s.s&&s.s.items||[]).forEach(i=>{if(!ITENS.has(i))w('atributo de desenho desconhecido: '+i)});
 if(s.fala&&!s.fonte)w('fala sem fonte');
 if(s.fonte&&/atribu/i.test(s.fonte))v('fala marcada como atribuída: confirme se há fonte melhor');
 if(s.bio&&s.bio.length>160)v('bio longa ('+s.bio.length+' caracteres)');
});
const fem=S.filter(s=>/^(Santa|Nossa|N\. Sra\.|Imaculada)/.test(s.n)).length,plural=S.filter(s=>/^(Santos|Sant'Ana e|São Cosme e)/.test(s.n)).length;
if(spritePath){const sp=fs.readFileSync(spritePath,'utf8');ITENS.forEach(i=>{if(!sp.includes("'"+i+"'"))warn.push('desenho: atributo '+i+' não encontrado em sprites.js')})}
const feasts={};S.forEach(s=>{if(s.f)(feasts[s.f]=feasts[s.f]||[]).push(s.id)});
const dup=Object.entries(feasts).filter(([,l])=>l.length>1).map(([f,l])=>f+' '+l.join('+'));
console.log(JSON.stringify({santos:S.length,com_fala:S.filter(s=>s.fala).length,femininos:fem,plurais:plural,festas_compartilhadas:dup,erros:err,avisos:warn},null,1));
process.exit(err.length?1:0);
