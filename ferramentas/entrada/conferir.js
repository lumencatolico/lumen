/* Lumen: conferidor da entrada e do progresso.
   Uso (na pasta do app): node ferramentas/entrada/conferir.js
   Confere: estrutura, condições (o que se adapta a quê), efeitos, falas (8 vozes, sem aspas, tamanho, humor só onde pode),
   nada perguntado duas vezes, opções para menores, santos com voz, as falas do progresso (js/progresso.js);
   anda por milhares de caminhos de respostas e confere se nenhuma pergunta ou opção fica sem sentido;
   simula 7 pessoas e confere se a conta do app (AB.entradaPlano) dá o mesmo resultado que a conta própria do conferidor. */
const fs=require('fs'),path=require('path');
global.window=global;
['data','vitrais','entrada','progresso'].forEach(f=>eval(fs.readFileSync(`js/${f}.js`,'utf8')));
const E=window.AB.entrada,PG=window.AB.progresso,SANTOS=window.AB.santos,VIT=window.AB.vitrais;
const TIPOS=Object.keys(E.tipos);
const erros=[],avisos=[];const err=m=>{if(!erros.includes(m))erros.push(m)},av=m=>{if(!avisos.includes(m))avisos.push(m)};
const PREF=['intencao:','exame:','santo:','nota:','grau:','tempo:','hora:','foco+:','regra:missa-','pula:','hoje:','meditacao:','frases:','vitrais:','novena:','vitral:','trilha:prox:','trilha:conf:','sac:','modo:','jeito:','tom:'];
const SOLTOS=['volta','lembretes','sem-humor','alivia','nenhum'];
const PROIB=['caralho','porra','merda','pqp','foda','mano','véi','vei','cacete','putz','bosta'];
const ASPAS=/["“”«»]/;
const SEM_HUMOR=['confissao','sofrimento'];
const CTX={menor:[true,false],prox:['batismo','comunhao','crisma']};
const QI=Object.fromEntries(E.perguntas.map((q,i)=>[q.id,i]));
const Q=id=>E.perguntas[QI[id]];

/* 1. estrutura, efeitos e condições */
const ids=new Set(),campos=new Map();
function checaCond(c,dono,i){if(!c)return;if(typeof c!=='object'){err(`${dono}: condição inválida`);return}
 Object.keys(c).forEach(k=>{if(!['se','nao','t','fala','h','serio'].includes(k))err(`${dono}: chave desconhecida na condição: ${k}`)});
 ['se','nao'].forEach(tipo=>Object.entries(c[tipo]||{}).forEach(([k,vals])=>{
  if(!Array.isArray(vals)||!vals.length){err(`${dono}: ${tipo}.${k} precisa de uma lista de valores`);return}
  if(CTX[k]){vals.forEach(v=>{if(!CTX[k].includes(v))err(`${dono}: valor inválido para ${k}: ${v}`)});return}
  const q=Q(k);if(!q){err(`${dono}: depende de "${k}", que não é pergunta`);return}
  if(QI[k]>=i)err(`${dono}: depende de "${k}", que vem depois (ou é ela mesma)`);
  vals.forEach(v=>{if(!q.ops.some(o=>o[0]===v))err(`${dono}: "${k}" não tem a opção "${v}"`)})}))}
E.perguntas.forEach((q,i)=>{
 if(ids.has(q.id))err(`Pergunta repetida: ${q.id}`);ids.add(q.id);
 if(campos.has(q.campo))err(`Duas perguntas gravam o mesmo dado (${q.campo}): ${campos.get(q.campo)} e ${q.id}`);campos.set(q.campo,q.id);
 if(!E.capitulos.some(c=>c[0]===q.cap))err(`${q.id}: capítulo desconhecido ${q.cap}`);
 if(!q.titulo)err(`${q.id}: sem título`);
 if(q.se)err(`${q.id}: usa o formato antigo "se"; use cond:{se:{...}}`);
 checaCond(q.cond,q.id+'/cond',i);
 Object.entries(q.deduz||{}).forEach(([k,m])=>{checaCond({se:{[k]:Object.keys(m)}},q.id+'/deduz',i);Object.values(m).forEach(v=>{if(!(q.ops||[]).some(o=>o[0]===v))err(`${q.id}/deduz: não existe a opção "${v}"`)})});
 (q.titulos||[]).forEach((v,n)=>{checaCond(v,`${q.id}/título ${n+1}`,i);if(!v.t)err(`${q.id}/título ${n+1}: sem texto`)});
 (q.pontes||[]).forEach((v,n)=>checaCond({se:v.se,nao:v.nao},`${q.id}/ponte ${n+1}`,i));
 if(!q.ops||q.ops.length<2)err(`${q.id}: precisa de pelo menos 2 opções`);
 const oids=q.ops.map(o=>o[0]);if(new Set(oids).size!==oids.length)err(`${q.id}: opção repetida`);
 q.ops.forEach(([o,rot,c])=>{const ef=(q.efeitos||{})[o];
  if(c){Object.keys(c).forEach(k=>{if(!['se','nao','rot'].includes(k))err(`${q.id}/${o}: chave desconhecida ${k}`)});checaCond({se:c.se,nao:c.nao},`${q.id}/${o}`,i);
   (c.rot||[]).forEach((v,n)=>{checaCond({se:v.se,nao:v.nao},`${q.id}/${o}/rótulo ${n+1}`,i);if(!v.t)err(`${q.id}/${o}/rótulo ${n+1}: sem texto`)})}
  if(!ef||!ef.length){err(`${q.id}/${o}: a opção "${rot}" não muda nada no app`);return}
  ef.forEach(t=>{if(!(SOLTOS.includes(t)||PREF.some(p=>t.startsWith(p))))err(`${q.id}/${o}: efeito desconhecido ${t}`);
   if(t.startsWith('nota:')&&!E.notas[t.slice(5)])err(`${q.id}/${o}: nota sem texto: ${t}`)})});
 Object.keys(q.efeitos||{}).forEach(o=>{if(!oids.includes(o))err(`${q.id}: efeito para opção que não existe: ${o}`)});
 if(q.menor){q.menor.forEach(o=>{if(!oids.includes(o))err(`${q.id}: opção de menor inexistente ${o}`)});if(!q.menor.length)err(`${q.id}: menor sem opções`)}
 if(q.tipo==='varios'&&!q.opcional&&!q.unico&&!q.max)av(`${q.id}: escolha múltipla sem opção de saída ("nada disso")`);
 if(q.unico)q.unico.forEach(o=>{if(!oids.includes(o))err(`${q.id}: opção única inexistente ${o}`)});
 if(q.requer)Object.entries(q.requer).forEach(([a,b])=>{if(!oids.includes(a)||!oids.includes(b))err(`${q.id}: dependência inválida ${a}→${b}`)});
 if(q.falta)Object.values(q.falta).forEach(t=>{if(!E.notas[t.slice(5)])err(`${q.id}: nota de falta sem texto ${t}`)});
 if(q.mesmaTela&&!ids.has(q.mesmaTela))err(`${q.id}: mesmaTela aponta para pergunta inexistente ou posterior`);
});
/* quem produz trilha:prox precisa aparecer só para quem tem um próximo sacramento */
E.perguntas.forEach(q=>q.ops.forEach(([o,,c])=>{if(((q.efeitos||{})[o]||[]).some(t=>t.startsWith('trilha:prox:'))){const sePerg=q.cond&&q.cond.se&&q.cond.se.prox,seOp=c&&c.se&&c.se.prox;if(!sePerg&&!seOp)err(`${q.id}/${o}: começa a trilha do sacramento, mas aparece também para quem já recebeu todos`)}}));

/* 2. falas */
function linha(q,ctx,tipo,t,humor){
 if(typeof t!=='string'||!t.trim()){err(`${ctx}: fala vazia (${tipo})`);return}
 if(ASPAS.test(t))err(`${ctx} (${tipo}): fala com aspas. Aspas só para frase real com fonte.`);
 const t2=t.split('{nome}').join('Maria Eduarda').split('{santo}').join('Nossa Senhora do Perpétuo Socorro').split('{n}').join('30').split('{s}').join('a Primeira Comunhão');
 if(t2.length>150)err(`${ctx} (${tipo}): fala longa demais (${t2.length} caracteres; máximo 150)`);
 const low=' '+t.toLowerCase().replace(/[.,!?;:]/g,' ')+' ';PROIB.forEach(w=>{if(low.includes(' '+w+' '))err(`${ctx} (${tipo}): palavra proibida "${w}"`)});
 if(humor){if(SEM_HUMOR.includes(q.tema))err(`${ctx} (${tipo}): humor em tema proibido (${q.tema})`);if(E.tipos[tipo]&&E.tipos[tipo].semHumor)err(`${ctx} (${tipo}): humor na voz ${E.tipos[tipo].n}`)}}
let nFalas=0;
function bloco(q,ctx,obj,hmap,serio){if(!obj){err(`${ctx}: sem falas`);return}
 if(obj.todos!==undefined){linha(q,ctx,'todos',obj.todos,false);nFalas++;return}
 TIPOS.forEach(tp=>{if(obj[tp]===undefined)err(`${ctx}: falta a fala da voz "${E.tipos[tp].n}"`);else{linha(q,ctx,tp,obj[tp],!!(hmap&&hmap[tp]));nFalas++}});
 Object.keys(obj).forEach(k=>{if(!E.tipos[k])err(`${ctx}: voz desconhecida ${k}`)});
 Object.keys(hmap||{}).forEach(tp=>{if(serio===undefined)return;if(!serio||!serio[tp])err(`${ctx} (${tp}): fala com humor sem versão séria`)});
 Object.entries(serio||{}).forEach(([tp,t])=>linha(q,ctx+'/séria',tp,t,false))}
/* a fala é a pergunta: sem interrogação, a pessoa não sabe o que responder */
const pergunta=(ctx,obj)=>{if(obj)Object.entries(obj).forEach(([tp,t])=>{if(!String(t).includes('?'))err(`${ctx} (${tp}): a fala precisa ser uma pergunta`)})};
/* sem gênero para quem lê nem para quem fala (a mesma voz serve a santos e santas) */
const GENERO=/\b(bem-vind[oa]|obrigad[oa]|sozinh[oa]|cansad[oa]|quiet[oa]|perdid[oa])\b/i;
const semGenero=(ctx,obj)=>{if(obj)Object.entries(obj).forEach(([tp,t])=>{if(GENERO.test(t)&&!/seu coração fica mais quieto/.test(t))err(`${ctx} (${tp}): palavra com gênero: ${t}`)})};
E.perguntas.forEach(q=>{if(!q.mesmaTela){pergunta(q.id+'/abertura',q.fala);pergunta(q.id+'/séria',q.serio)}(q.pontes||[]).forEach((p,n)=>{pergunta(`${q.id}/ponte ${n+1}`,p.fala);semGenero(`${q.id}/ponte ${n+1}`,p.fala)});semGenero(q.id,q.fala);
 Object.entries(q.reacao||{}).forEach(([o,r])=>{if(!r.mesmo)semGenero(`${q.id}/reação ${o}`,r)});
 if(q.tipo==='um'&&!q.mesmaTela)q.ops.forEach(([o])=>{if(!(q.reacao||{})[o])err(`${q.id}/${o}: o santo não reage a esta resposta`)})});
['nome','conta'].forEach(k=>{const t=(E.telas||{})[k];if(!t){err('telas: falta '+k);return}bloco({tema:'tela'},'telas/'+k,t.fala);pergunta('telas/'+k,t.fala);semGenero('telas/'+k,t.fala);if(t.reacao){bloco({tema:'tela'},`telas/${k}/reação`,t.reacao);semGenero(`telas/${k}/reação`,t.reacao)}if(t.festa)bloco({tema:'tela'},`telas/${k}/festa`,t.festa)});
Q('queda').ops.forEach(([o])=>{if(o==='nada')return;const b=(E.falta||{})[o];if(!b)err('falta: sem falas para o tom '+o);else{bloco({tema:'falta'},'falta/'+o,b);semGenero('falta/'+o,b)}});
E.perguntas.forEach(q=>{
 if(!q.mesmaTela)bloco(q,`${q.id}/abertura`,q.fala,q.h);else if(q.fala)av(`${q.id}: fala ignorada (mesma tela de ${q.mesmaTela})`);
 (q.pontes||[]).forEach((p,n)=>bloco(q,`${q.id}/ponte ${n+1}`,p.fala,p.h,p.h?(p.serio||null):undefined));
 Object.entries(q.reacao||{}).forEach(([o,obj])=>{if(!q.ops.some(x=>x[0]===o))err(`${q.id}: reação para opção inexistente ${o}`);
  if(obj.mesmo){if(!q.reacao[obj.mesmo])err(`${q.id}/${o}: aponta para reação inexistente ${obj.mesmo}`);return}
  bloco(q,`${q.id}/reação ${o}`,obj,(q.hr||{})[o])})});
bloco({tema:'final'},'final',E.final.fala,E.final.h);
E.perguntas.forEach(q=>{Object.entries(q.serio||{}).forEach(([tp,t])=>linha(q,q.id+'/séria',tp,t,false));Object.entries(q.serioR||{}).forEach(([o,obj])=>Object.entries(obj).forEach(([tp,t])=>linha(q,q.id+'/séria '+o,tp,t,false)))});
Object.entries(E.final.serio||{}).forEach(([tp,t])=>linha({tema:'final'},'final/séria',tp,t,false));
const fq=Q('foco');if(fq&&fq.hr&&fq.hr.sofrimento)err('foco/sofrimento: marcado com humor');

/* 3. santos com voz */
SANTOS.forEach(s=>{if(!E.santoTipo[s.id])err(`Santo sem tipo de voz: ${s.id} (${s.n})`)});
Object.entries(E.santoTipo).forEach(([id,t])=>{if(!SANTOS.some(s=>s.id===id))err(`Tipo de voz para santo inexistente: ${id}`);if(!E.tipos[t])err(`Tipo inexistente para ${id}: ${t}`)});

/* 4. leituras = primeira janela dos vitrais */
const lq=Q('leituras');
if(lq){const v=VIT[0].leit.filter(l=>!l.breve).map(l=>l.id),o=lq.ops.map(x=>x[0]);if(v.join()!==o.join())err(`leituras: diferentes da primeira janela dos vitrais (${v.join()} x ${o.join()})`)}

/* 5. progresso (js/progresso.js) */
if(!PG)err('js/progresso.js não carregou');else{
 const TS=Object.entries(PG.trilhas);
 TS.forEach(([k,T])=>{const sac=k!=='conf';if(!T.n)err(`trilha ${k}: sem nome`);
  if(sac){if(!T.art)err(`trilha ${k}: sem artigo`);if(!Q('sacramentos').ops.some(o=>o[0]===k))err(`trilha ${k}: não é sacramento da entrada`);
   if((T.passos||[]).length!==5||(T.resp||[]).length!==5)err(`trilha ${k}: precisa de 5 passos e 5 respostas`)}
  else{if((T.passos||[]).length!==4)err('trilha conf: precisa de 4 passos');if(!T.aparelho)err('trilha conf: precisa ficar só no aparelho');
   ['volta','primeira'].forEach(t=>{if(!(T.tipos||{})[t])err(`trilha conf: sem nome para ${t}`)})}
  if((T.dica||[]).length!==T.passos.length)err(`trilha ${k}: dicas e passos com tamanhos diferentes`);
  (T.dica||[]).forEach(d=>{if(d&&ASPAS.test(d))err(`trilha ${k}: dica com aspas`)})});
 ['alto','medio','baixo'].forEach(f=>{const o=PG.numeros[f];if(!o){err(`números: falta a faixa ${f}`);return}
  const q={tema:f==='baixo'?'sofrimento':'numeros'};bloco(q,`números/${f}`,o.fala,o.h,o.h?(o.serio||null):undefined);
  TIPOS.forEach(tp=>{const t=(o.fala||{})[tp]||'';if(f!=='baixo'&&!t.includes('{n}'))err(`números/${f} (${tp}): o santo precisa citar o número {n}`);if(f==='baixo'&&t.includes('{n}'))err(`números/baixo (${tp}): sem número quando o mês foi difícil`)})});
 const pa=PG.perguntas.atrapalhou;bloco({tema:pa.tema},'conversa/atrapalhou',pa.fala,pa.h);
 pa.ops.forEach(([o])=>{if(!(pa.efeitos||{})[o])err(`conversa/atrapalhou/${o}: sem efeito`);if(!(pa.reacao||{})[o])err(`conversa/atrapalhou/${o}: sem reação`)});
 Object.entries(pa.reacao||{}).forEach(([o,obj])=>bloco({tema:pa.tema},`conversa/atrapalhou/reação ${o}`,obj));
 bloco({tema:'sacramentos'},'conversa/trilha',PG.perguntas.trilha.fala);if(!PG.perguntas.trilha.igual)err('conversa/trilha: sem a opção de quem não avançou');
 const pc=PG.perguntas.trilhaConf;if(!pc.aparelho)err('conversa/confissão: precisa ficar só no aparelho');bloco({tema:pc.tema},'conversa/confissão',pc.fala,pc.h);
 Object.entries(pc.reacao||{}).forEach(([o,obj])=>bloco({tema:pc.tema},`conversa/confissão/reação ${o}`,obj));
 ['sobe','mantem','desce'].forEach(k=>linha({},`resultado/${k}`,'todos',PG.resultado[k],false));
 bloco({},'fim da conversa',PG.fim);
 Object.entries(PG.marcos).forEach(([k,m])=>{if(!m.titulo)err(`marco ${k}: sem título`);bloco({tema:m.tema},`marco ${k}`,m.fala,m.h,m.h?(m.serio||null):undefined);
  if(['sacramento','passo'].includes(k)){const vals=m.fala.todos!==undefined?[m.fala.todos]:TIPOS.map(tp=>m.fala[tp]);if(vals.some(t=>!String(t).includes('{s}')))err(`marco ${k}: precisa citar o sacramento {s}`)}});
 if(!PG.marcos.confissao||PG.marcos.confissao.tema!=='confissao'||!PG.marcos.confissao.aparelho)err('marco confissao: precisa do tema confissao e ficar só no aparelho');
}

/* 6. caminhos: o conferidor tem a sua própria conta da adaptação e compara com a do app em cada passo */
function meuCtx(r,idade){const s=r.sacramentos||[];let prox='';if(s.includes('nenhum'))prox='batismo';else if(s.includes('batismo')&&!s.includes('ordem')){if(!s.includes('comunhao'))prox='comunhao';else if(!s.includes('crisma'))prox='crisma'}return {menor:idade<18,prox}}
function meuSe(c,r,x){if(!c)return true;const v=k=>{const a=(k in x)?x[k]:r[k];return Array.isArray(a)?a:(a===undefined||a===null||a==='')?[]:[a]};
 for(const k in (c.se||{}))if(!c.se[k].some(t=>v(k).includes(t)))return false;
 for(const k in (c.nao||{}))if(c.nao[k].some(t=>v(k).includes(t)))return false;return true}
const meuDeduz=(q,r)=>{for(const [k,m] of Object.entries(q.deduz||{}))if(r[k]!==undefined&&m[r[k]]!==undefined)return m[r[k]]};
function minhasOps(q,r,x){return q.ops.filter(o=>(!x.menor||!q.menor||q.menor.includes(o[0]))&&meuSe(o[2]&&{se:o[2].se,nao:o[2].nao},r,x)).map(o=>{let t=o[1];const m=o[2]&&(o[2].rot||[]).find(v=>meuSe(v,r,x));if(m)t=m.t;if(x.menor&&q.menorRotulo&&q.menorRotulo[o[0]])t=q.menorRotulo[o[0]];return [o[0],t]})}
const APP=fs.readFileSync('js/app.js','utf8');
const pega=re=>{const m=APP.match(re);if(!m){err('Não achei no app: '+re);return null}return eval('('+m[1]+')')};
const GRAU_BASE=pega(/const GRAU_BASE=(\[\[[^;]*?\]\]);/)||[[]];
const RGP0=pega(/const RGP=(\{[^;]*?\});/)||{};
const RGP=Object.fromEntries(Object.entries(RGP0).map(([k,v])=>[k,[v[0],v[2]]]));
/* a minha conta do plano (independente da do app) */
function meuPlano(r,idade){const efs=[];const x=meuCtx(r,idade);
 E.perguntas.forEach(q=>{const a=r[q.id];if(a===undefined)return;const arr=Array.isArray(a)?a:[a];arr.forEach(o=>efs.push(...(q.efeitos[o]||[])));
  if(q.falta&&!arr.includes('nenhum'))Object.entries(q.falta).forEach(([o,t])=>{if(!arr.includes(o))efs.push(t)})});
 const g00=Math.min(+((efs.find(t=>t.startsWith('grau:'))||'grau:0').slice(5)),+((efs.find(t=>t.startsWith('tempo:'))||'tempo:0').slice(6))),g=efs.includes('alivia')?Math.max(0,g00-1):g00;
 const calma=(efs.find(t=>t.startsWith('hora:'))||'hora:manha').slice(5),H=E.horarios[calma],ks=GRAU_BASE[g];
 let notas=[...new Set(efs.filter(t=>t.startsWith('nota:')).map(t=>t.slice(5)).concat(efs.includes('volta')?['volta']:[]))];
 if(g<g00)notas.push('alivia');
 if(r.prep==='preparando'||r.prep==='data'){if(x.prox==='comunhao')notas=notas.filter(t=>t!=='primeira-comunhao');if(x.prox==='crisma')notas=notas.filter(t=>t!=='crisma')}
 const exame=[...new Set(efs.filter(t=>t.startsWith('exame:')).map(t=>t.slice(6)).filter(t=>t!=='luta'))];
 let tp=0;efs.filter(t=>t.startsWith('trilha:prox:')).forEach(t=>{tp=Math.max(tp,+t.slice(12))});const trilhas=x.prox&&tp?{[x.prox]:tp}:{};
 let cp=0;efs.filter(t=>t.startsWith('trilha:conf:')).forEach(t=>{cp=Math.max(cp,+t.slice(12))});const conf=cp?{k:r.confissao==='nunca'?'primeira':'volta',p:cp}:null;
 return {g,calma,H,ks,notas,exame,trilhas,conf,efs,semHumor:efs.includes('sem-humor')}}
function comparaPlano(r,idade,ctxTxt){const M=meuPlano(r,idade),AP=window.AB.entradaPlano(r,{base:GRAU_BASE,idade});const p=[];
 if(AP.grau!==M.g)p.push(`degrau do app ${AP.grau+1}, do conferidor ${M.g+1}`);
 const hApp=AP.ids.map(k=>AP.horas[k]+' '+k).sort().join('|'),hMeu=M.ks.map(k=>M.H[k]+' '+k).sort().join('|');if(hApp!==hMeu)p.push('práticas diferentes: '+hApp+' x '+hMeu);
 if(AP.notas.slice().sort().join()!==M.notas.slice().sort().join())p.push('notas diferentes');
 if(AP.exame.slice().sort().join()!==M.exame.slice().sort().join())p.push('exame diferente');
 if(JSON.stringify(AP.trilhas)!==JSON.stringify(M.trilhas))p.push(`trilhas diferentes: ${JSON.stringify(AP.trilhas)} x ${JSON.stringify(M.trilhas)}`);
 if(JSON.stringify(AP.conf)!==JSON.stringify(M.conf))p.push(`confissão diferente: ${JSON.stringify(AP.conf)} x ${JSON.stringify(M.conf)}`);
 const um=pre=>(M.efs.find(t=>t.startsWith(pre))||'').slice(pre.length);if(AP.jeito!==um('jeito:')||AP.tom!==um('tom:'))p.push('jeito ou tom diferentes');
 if(AP.semHumor!==M.semHumor)p.push('humor tratado diferente');
 const hs=M.ks.map(k=>M.H[k]);M.ks.forEach(k=>{if(!M.H[k])p.push(`sem horário para ${k} (${M.calma})`)});if(new Set(hs).size!==hs.length)p.push(`duas práticas no mesmo horário: ${hs.join(' ')}`);
 return p.map(t=>`${ctxTxt}: ${t}`)}
/* o que nunca pode acontecer, escrito à parte das regras dos dados */
function nunca(r,x){const p=[],tem=(k,v)=>Array.isArray(r[k])?r[k].includes(v):r[k]===v;
 if(x.menor&&['casado','viuvo','separado','consagrado'].some(v=>tem('estado',v)))p.push('menor com estado de adulto');
 if(x.menor&&['matrimonio','ordem'].some(v=>tem('sacramentos',v)))p.push('menor com Matrimônio ou Ordem');
 if(x.menor&&['pais','chefe'].some(v=>tem('tambem',v)))p.push('menor como pai/mãe ou chefe');
 if(['casado','consagrado'].some(v=>tem('estado',v))&&tem('foco','vocacao'))p.push('casado ou consagrado com "Discernir a vocação"');
 if(tem('estado','seminario')&&tem('tambem','pais'))p.push('seminarista como pai ou mãe');
 if(!tem('sacramentos','batismo')&&(r.confissao||r.ajuda))p.push('pergunta de confissão para quem não é batizado');
 if(['mes','ano'].some(v=>tem('confissao',v))&&r.ajuda)p.push('ajuda para confissão a quem se confessou há pouco');
 if(!x.prox&&(r.prep||tem('foco','sacramento')))p.push('preparação de sacramento para quem já recebeu todos');
 if(tem('motivo','voltar')&&r.fe!==undefined&&!tem('fe','voltando'))p.push('disse que quer voltar e ficou com outra resposta de fé');
 if(tem('motivo','crescer')&&['conhecendo','voltando'].some(v=>tem('fe',v)))p.push('quem já reza aparece como iniciante');
 if((tem('motivo','dificil')||tem('foco','sofrimento'))&&tem('queda','leve'))p.push('leveza para quem está sofrendo');
 if(tem('sacramentos','ordem')&&r.prep)p.push('preparação de sacramento para padre');
 return p}
/* sorteio com semente fixa: o resultado é sempre o mesmo */
let seed=20261220;const rnd=()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const pick=l=>l[Math.floor(rnd()*l.length)];
const cobre={op:new Set(),ponte:new Set(),titulo:new Set(),rot:new Set()};
const NCAMINHOS=8000;let nTelas=0;
for(let n=0;n<NCAMINHOS;n++){
 const idade=pick([13,15,17,19,24,35,52,75]),tipo=pick(TIPOS),r={};let semHumor=false;
 for(const q of E.perguntas){
  const x=meuCtx(r,idade),dd=meuDeduz(q,r),visM=dd===undefined&&meuSe(q.cond,r,x),visA=window.AB.entradaVisivel(q,r,window.AB.entradaCtx(r,{idade}));
  if(visM!==visA){err(`app e conferidor discordam se "${q.id}" aparece (${JSON.stringify(r)})`);break}
  if(dd!==undefined){r[q.id]=dd;continue}
  if(!visM)continue;
  const ops=minhasOps(q,r,x),opsA=window.AB.entradaOps(q,r,window.AB.entradaCtx(r,{idade}));
  if(JSON.stringify(ops)!==JSON.stringify(opsA)){err(`app e conferidor discordam das opções de "${q.id}"`);break}
  if(!ops.length){err(`"${q.id}" ficou sem opções (${JSON.stringify(r)}, ${idade} anos)`);break}
  ops.forEach(([o,t])=>{cobre.op.add(q.id+'/'+o);cobre.rot.add(q.id+'/'+o+'/'+t)});
  (q.titulos||[]).forEach((v,i)=>{if(meuSe(v,r,x))cobre.titulo.add(q.id+'/'+i)});
  if(!q.mesmaTela){nTelas++;const pi=(q.pontes||[]).findIndex(v=>meuSe(v,r,x));if(pi>=0)cobre.ponte.add(q.id+'/'+pi);
   const src=pi>=0?q.pontes[pi]:q,f=window.AB.entradaFala(q,r,window.AB.entradaCtx(r,{idade}),tipo,semHumor);
   if(!f)err(`"${q.id}" sem fala para a voz ${tipo}${pi>=0?' (ponte '+(pi+1)+')':''}`);
   if(semHumor&&src.h&&src.h[tipo]&&!(src.serio&&src.serio[tipo]))err(`"${q.id}": fala com humor depois de "sofrimento" (${tipo})`)}
  const ids2=ops.map(o=>o[0]);let a;
  if(q.tipo==='um')a=pick(ids2);
  else{let l=ids2.filter(()=>rnd()<.35);const un=(q.unico||[]).filter(o=>ids2.includes(o));if(un.length&&(rnd()<.2||!l.length))l=[pick(un)];else l=l.filter(o=>!un.includes(o));
   if(q.max)l=l.slice(0,q.max);if(q.requer)l.slice().forEach(o=>{const b=q.requer[o];if(b&&!l.includes(b)&&ids2.includes(b))l.push(b)});if(q.max&&l.length>q.max)l=l.slice(0,q.max);
   if(!l.length&&!q.opcional)l=[pick(ids2.filter(o=>!(q.requer||{})[o])||ids2)];a=l}
  if(a!==undefined&&(!Array.isArray(a)||a.length||!q.opcional))r[q.id]=a;
  if(q.id==='foco'&&(a||[]).includes('sofrimento')||q.id==='motivo'&&a==='dificil')semHumor=true;
 }
 const x=meuCtx(r,idade),limpo=window.AB.entradaLimpa(r,{idade});
 if(JSON.stringify(Object.keys(limpo).sort())!==JSON.stringify(Object.keys(r).filter(k=>r[k]!==undefined&&!(Array.isArray(r[k])&&!r[k].length)).sort()))err(`a limpeza do app tirou respostas válidas (${JSON.stringify(r)})`);
 nunca(r,x).forEach(t=>err(`caminho impossível: ${t} (${JSON.stringify(r)})`));
 comparaPlano(r,idade,'caminho '+n).slice(0,1).forEach(err);
 if(erros.length>40)break;
}
/* cobertura: toda opção, ponte, título e rótulo precisa aparecer em algum caminho */
E.perguntas.forEach(q=>{q.ops.forEach(([o,,c])=>{if(!cobre.op.has(q.id+'/'+o))err(`opção que nunca aparece: ${q.id}/${o}`);(c&&c.rot||[]).forEach(v=>{if(!cobre.rot.has(q.id+'/'+o+'/'+v.t))err(`rótulo que nunca aparece: ${q.id}/${o} "${v.t}"`)})});
 (q.pontes||[]).forEach((_,i)=>{if(!cobre.ponte.has(q.id+'/'+i))err(`ponte que nunca aparece: ${q.id}/${i+1}`)});
 (q.titulos||[]).forEach((v,i)=>{if(!cobre.titulo.has(q.id+'/'+i))err(`título que nunca aparece: ${q.id} "${v.t}"`)})});
/* limpeza: quem volta e muda a resposta perde o que deixou de valer */
{const r={estado:'casado',tambem:['pais'],fe:'voltando',missa:'nunca',sacramentos:['batismo'],prep:'quero',confissao:'nunca',ajuda:'sim',foco:['sacramento','vocacao'],tempo:'5',calma:'noite'};
 const l1=window.AB.entradaLimpa(Object.assign({},r,{sacramentos:['nenhum']}),{idade:30});if(l1.confissao||l1.ajuda)err('limpeza: quem desmarca o Batismo ainda fica com a confissão');
 const l2=window.AB.entradaLimpa(r,{idade:30});if((l2.foco||[]).includes('vocacao'))err('limpeza: casado ficou com "Discernir a vocação"');
 const l3=window.AB.entradaLimpa(Object.assign({},r,{sacramentos:['batismo','comunhao','crisma']}),{idade:30});if(l3.prep||(l3.foco||[]).includes('sacramento'))err('limpeza: quem recebeu todos ainda tem preparação');
 const l5=window.AB.entradaLimpa(Object.assign({motivo:'conhecer'},r),{idade:30});if(l5.fe!=='conhecendo')err('limpeza: quem mudou o motivo ficou com a resposta de fé antiga');
 const l4=window.AB.entradaLimpa(Object.assign({},r,{confissao:'mes'}),{idade:30});if(l4.ajuda)err('limpeza: quem se confessou este mês ainda tem a pergunta de ajuda')}

/* 7. pessoas simuladas */
const GRAUS=['Semente','Raiz','Tronco','Fruto'];
const PESSOAS=[
 {n:'Lucas, 22 anos',d:'Jovem afastado',idade:22,santo:'agostinho',r:{motivo:'voltar',trava:'para',jeito:'prontas',queda:'firme',estado:'solteiro',tambem:['estudo','trabalho'],fe:'voltando',missa:'nunca',sacramentos:['batismo','comunhao','crisma'],confissao:'longe',ajuda:'sim',tempo:'5',calma:'noite',foco:['vicio','constancia']}},
 {n:'Ana, 38 anos',d:'Mãe casada, pratica',idade:38,santo:'aparecida',r:{motivo:'crescer',trava:'tempo',jeito:'ler',queda:'carinho',estado:'casado',tambem:['pais','trabalho'],fe:'firme',missa:'sempre',sacramentos:['batismo','comunhao','crisma','matrimonio'],confissao:'ano',tempo:'30',calma:'manha',foco:['familia','rezar','biblia']}},
 {n:'Gabriel, 24 anos',d:'Seminarista',idade:24,santo:'vianney',r:{motivo:'crescer',trava:'distracao',jeito:'silencio',queda:'leve',estado:'seminario',tambem:['estudo'],fe:'firme',missa:'semana',sacramentos:['batismo','comunhao','crisma'],confissao:'mes',tempo:'60',calma:'manha',foco:['vocacao','entender','rezar']}},
 {n:'José, 71 anos',d:'Viúvo',idade:71,santo:'jose',r:{motivo:'aprender',trava:'nada',jeito:'prontas',queda:'carinho',estado:'viuvo',tambem:['pais'],fe:'dia',missa:'sempre',sacramentos:['batismo','comunhao','crisma','matrimonio'],confissao:'ano',tempo:'30',calma:'manha',foco:['sofrimento','rezar']}},
 {n:'Camila, 29 anos',d:'Conhecendo a fé, sem Batismo',idade:29,santo:'miguel',r:{motivo:'conhecer',trava:'palavras',jeito:'naosei',queda:'nada',estado:'namoro',tambem:['trabalho'],fe:'conhecendo',missa:'nunca',sacramentos:['nenhum'],prep:'quero',tempo:'15',calma:'noite',foco:['sacramento','entender','biblia']}},
 {n:'Marta, 45 anos',d:'De luto, pouco tempo',idade:45,santo:'expedito',r:{motivo:'dificil',trava:'secura',jeito:'imagens',queda:'carinho',estado:'casado',tambem:['trabalho'],fe:'vezes',missa:'vezes',sacramentos:['batismo','comunhao','crisma','matrimonio'],confissao:'naolembro',ajuda:'depois',tempo:'5',calma:'meio',foco:['rezar']}},
 {n:'Davi, 15 anos',d:'Adolescente, vai fazer a Crisma',idade:15,santo:'acutis',r:{motivo:'aprender',trava:'distracao',jeito:'imagens',queda:'leve',estado:'solteiro',tambem:['estudo'],fe:'vezes',missa:'sempre',sacramentos:['batismo','comunhao'],prep:'preparando',confissao:'ano',tempo:'5',calma:'noite',foco:['sacramento','rezar','constancia']}}
];
const PVH=pega(/const PV_HOJE=(\{[\s\S]*?\});/)||{};const HOJE=Object.fromEntries(Object.entries(PVH).map(([k,v])=>[k,v[0]]));
const INT={vocacao:'pela sua vocação',namoro:'pelo seu namoro',familia:'pela sua família',viuvez:'por quem partiu e por você',filhos:'pelos seus filhos',estudos:'pelos seus estudos',trabalho:'pelo seu trabalho'};
const EXAME={casado:'casado',namoro:'namorando',pais:'pai ou mãe',estudo:'estudante',trabalho:'trabalho',chefe:'com pessoas sob a sua responsabilidade'};
function simula(P){const tipo=E.santoTipo[P.santo],santo=SANTOS.find(s=>s.id===P.santo),falas=[],telas=[],probl=[],r={},opsTelas={};let semHumor=false;
 E.perguntas.forEach(q=>{const x=meuCtx(r,P.idade),dd=meuDeduz(q,r);if(dd!==undefined){r[q.id]=dd;if(P.r[q.id]!==undefined&&P.r[q.id]!==dd)probl.push(`respondeu "${q.id}" diferente do que já tinha dito`);P.r[q.id]=dd;return}if(!meuSe(q.cond,r,x)){if(P.r[q.id]!==undefined)probl.push(`respondeu "${q.id}", que não aparece para essa pessoa`);return}
  const a=P.r[q.id];if(a===undefined){if(!q.opcional)probl.push(`sem resposta para ${q.id}`);return}
  const arr=Array.isArray(a)?a:[a],ops=minhasOps(q,r,x);opsTelas[q.id]=ops.map(o=>o[1]);
  arr.forEach(o=>{if(!ops.some(v=>v[0]===o))probl.push(`${q.id}: a opção "${o}" não aparece para essa pessoa`)});
  if(q.max&&arr.length>q.max)probl.push(`${q.id}: mais de ${q.max}`);
  if(q.unico&&arr.length>1&&arr.some(o=>q.unico.includes(o)))probl.push(`${q.id}: opção única junto com outras`);
  if(q.requer)arr.forEach(o=>{const b=q.requer[o];if(b&&!arr.includes(b))probl.push(`${q.id}: ${o} sem ${b}`)});
  if(!q.mesmaTela){const pi=(q.pontes||[]).findIndex(v=>meuSe(v,r,x));telas.push(window.AB.entradaTitulo(q,r,window.AB.entradaCtx(r,{idade:P.idade})));
   falas.push([q.id+(pi>=0?' (lembra a resposta)':''),window.AB.entradaFala(q,r,window.AB.entradaCtx(r,{idade:P.idade}),tipo,semHumor)])}
  r[q.id]=a;if(q.id==='foco'&&arr.includes('sofrimento')||q.id==='motivo'&&a==='dificil')semHumor=true;
  arr.forEach(o=>{let rc=(q.reacao||{})[o];if(rc&&rc.mesmo){o=rc.mesmo;rc=q.reacao[o]}if(rc){const hm=(q.hr||{})[o],se=(q.serioR||{})[o];const t=rc.todos!==undefined?rc.todos:(semHumor&&hm&&hm[tipo]&&se&&se[tipo])?se[tipo]:rc[tipo];falas.push([q.id+'→'+o,t])}})});
 falas.push(['final',semHumor&&E.final.h&&E.final.h[tipo]&&E.final.serio&&E.final.serio[tipo]?E.final.serio[tipo]:E.final.fala[tipo]]);
 nunca(P.r,meuCtx(P.r,P.idade)).forEach(t=>probl.push(t));
 comparaPlano(P.r,P.idade,'conta').forEach(t=>probl.push(t));
 const M=meuPlano(P.r,P.idade),AP=window.AB.entradaPlano(P.r,{base:GRAU_BASE,idade:P.idade});
 const praticas=M.ks.map(k=>[M.H[k],RGP[k][0]]).sort((a,b)=>a[0].localeCompare(b[0])).map(x=>x[0]+' '+x[1]);
 if(M.efs.includes('regra:missa-semana'))praticas.push('Com a Igreja: Missa no domingo e durante a semana');else if(M.efs.includes('regra:missa-domingo'))praticas.push('Com a Igreja: Missa de domingo');
 const T=PG.trilhas,trilhas=Object.entries(M.trilhas).map(([k,p])=>`${T[k].n}: ${T[k].passos[p]}`).concat(M.conf?[`${T.conf.tipos[M.conf.k]}: ${T.conf.passos[M.conf.p]} (só no celular)`]:[]);
 return {n:P.n,d:P.d,santo:santo?santo.n:P.santo,tipo:E.tipos[tipo].n,grau:`Degrau ${M.g+1}: ${GRAUS[M.g]}`,praticas,telas,
  exame:M.exame.filter(k=>EXAME[k]).map(k=>EXAME[k]).concat(M.exame.length?[]:['geral']),luta:M.efs.includes('exame:luta'),
  hoje:[...new Set(AP.hoje.map(k=>HOJE[k]).filter(Boolean))],intencoes:[...new Set(AP.intencoes.map(k=>INT[k]).filter(Boolean))],
  notas:M.notas.map(k=>E.notas[k]),jeito:AP.jeito,tom:AP.tom,trilhas,trilhasRaw:M.trilhas,confRaw:M.conf,opsTelas,falas,probl}}
const sim=PESSOAS.map(simula);
sim.forEach(s=>s.probl.forEach(p=>err(`${s.n}: ${p}`)));

/* relatório */
const nPerg=E.perguntas.filter(q=>!q.mesmaTela).length,nPontes=E.perguntas.reduce((a,q)=>a+(q.pontes||[]).length,0),nAdapt=E.perguntas.reduce((a,q)=>a+q.ops.filter(o=>o[2]).length,0);
console.log(`Conferidor da entrada: ${E.perguntas.length} perguntas em ${nPerg} telas (${E.perguntas.filter(q=>q.cond).length} só para quem precisa), ${nAdapt} opções que se adaptam, ${nPontes} falas que lembram a resposta, ${nFalas} falas no total, ${Object.keys(E.santoTipo).length} santos em ${TIPOS.length} vozes.`);
console.log(`${NCAMINHOS} caminhos de respostas percorridos (${nTelas} telas), app e conferidor de acordo em cada passo.`);
console.log(erros.length?`\n${erros.length} problema(s):\n- `+erros.slice(0,60).join('\n- '):'\nNenhum problema.');
if(avisos.length)console.log(`\nAvisos:\n- `+avisos.join('\n- '));
console.log('\nPessoas simuladas:');
sim.forEach(s=>{console.log(`\n${s.n} (${s.d}) · ${s.santo} · voz: ${s.tipo}\n  Telas: ${s.telas.join(' › ')}\n  ${s.grau}\n  Práticas: ${s.praticas.join(' | ')}\n  Exame: ${s.exame.join(', ')}${s.luta?' · luta em destaque':''}\n  Trilhas: ${s.trilhas.join(' | ')||'(nenhuma)'}\n  Hoje: ${s.hoje.join(' | ')||'(padrão)'}\n  Intenções: ${s.intencoes.join(', ')||'(nenhuma)'}\n  Notas: ${s.notas.length?s.notas.map(x=>x.split('.')[0]).join(' | '):'(nenhuma)'}\n  Reza melhor: ${s.jeito||'-'} · tom: ${s.tom||'-'}`);
 s.falas.forEach(([k,t])=>console.log(`   ${k}: ${t}`))});
fs.writeFileSync(path.join('ferramentas','entrada','relatorio.json'),JSON.stringify({erros,avisos,nFalas,pessoas:sim},null,1));
process.exit(erros.length?1:0);
