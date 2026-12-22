/* Lumen: filtro de nomes ofensivos (nome e nome de usuário). Português, espanhol e inglês.
   Normaliza acentos, números no lugar de letras (0→o, 1→i, 3→e, 4→a, 5→s, 7→t, @→a, $→s) e letras repetidas.
   LONGAS: bloqueadas em qualquer parte do nome. CURTAS: só como palavra inteira (evita barrar nomes comuns, como "Pau" ou "Vergara").
   Testes: node ferramentas/testes/filtro.test.js */
(function(G){
const LONGAS=`porra caralho carai buceta boceta xoxota xereca xavasca piroca pirocudo foda fodase foder fodido fudido fuder fudendo putaria puteiro putinha putona vadia vagabunda viado arrombado arrombada cuzao cuzinho merda cacete
corno otario otaria idiota imbecil retardado retardada mongoloide babaca escroto escrota desgraca desgracado desgracada filhodaputa filhadaputa punheta punheteiro siririca gozada gozando pornografia porno putao safada safado
nazista nazismo nazi hitler sapatao traveco boiola baitola pederasta pedofilo pedofila pedofilia estupro estuprador estupradora terrorista suicidio suicida
maconheiro cocaina
joder jodido jodida gilipollas gilipolla cabron cabrona hijoputa hijodeputa malparido malparida pendejo pendeja chingar chingada chingado culero culera mierda maricon mariconazo zorra putero follar follando puticlub mamada mamon ojete panocha tortillera sudaca subnormal capullo
fuck fucker fucking motherfucker shit bitch cunt pussy asshole bastard slut whore porn retard faggot dildo penis vagina boobs horny nigger nigga rapist
satanas satanista satan lucifer diabo demonio capeta belzebu anticristo antichrist
666`.split(/\s+/).filter(Boolean);
const CURTAS=`cu cus pica pau_ rola cona cono culo polla pollas verga vergas perra perro_ puto puta putas putos fdp pqp vsf vtnc tnc krl crl prr pnc tmnc
sexo sexy sex xxx anal cock dick fag rape nude nudes tits macaco bicha veado piranha inferno crack maconha drogas`.split(/\s+/).filter(w=>w&&!w.endsWith('_'));
/* nomes reservados: ninguém pode se passar pela equipe */
const RESERVADOS='lumen lumenapp lumencatolico admin administrador moderador moderacao suporte oficial equipe staff sistema root vaticano papa'.split(' ');
/* palavras comuns que contêm uma palavra bloqueada e não devem ser barradas */
const PERMITIDAS='computador computadora computacao computar computa deputado deputada deputa reputacao reputa disputa disputar imputar imputa amputar amputa therapist terapist scunthorpe'.split(' ');
/* curtas que também valem coladas no começo ou no fim ("joaoputa") */
const PONTAS='puta putas puto putos'.split(' ');
const LEET={'0':'o','1':'i','2':'z','3':'e','4':'a','5':'s','6':'g','7':'t','8':'b','9':'g','@':'a','$':'s','!':'i','|':'i','+':'t'};
const semAcento=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const colapsa=s=>s.replace(/(.)\1+/g,'$1');
const leet=s=>s.replace(/[0-9@$!|+]/g,c=>LEET[c]||c);
const LONG=LONGAS.map(w=>colapsa(semAcento(w))),SHORT=new Set(CURTAS.map(w=>colapsa(semAcento(w)))),RES=new Set(RESERVADOS),PERM=PERMITIDAS.map(colapsa);
function ofensivo(txt){
 const base=semAcento(txt);if(!base.trim())return false;
 const tokensRaw=base.split(/[^a-z0-9@$!|+]+/).filter(Boolean);
 const formas=new Set();
 for(const t of tokensRaw){formas.add(colapsa(t.replace(/[0-9]/g,'')));formas.add(colapsa(leet(t)).replace(/[^a-z]/g,''))}
 const juntoA=colapsa(leet(base).replace(/[^a-z]/g,'')),juntoB=colapsa(base.replace(/[^a-z]/g,''));
 if(juntoA==='666'||/666/.test(base.replace(/\D/g,'')))return true;
 for(const f of [juntoA,juntoB,...formas]){if(!f)continue;
  if(SHORT.has(f))return true;
  let g=f;for(const p of PERM)g=g.split(p).join('·');
  for(const w of LONG)if(w.length>=4&&g.includes(w))return true}
 /* palavra curta no começo ou no fim de um nome colado (ex.: "joaoputa", "putajoao") */
 for(const f of [juntoA,juntoB]){if(!f)continue;let g=f;for(const p of PERM)g=g.split(p).join('·');
  for(const w of PONTAS)if(g.startsWith(w)||g.endsWith(w))return true}
 return false}
function reservado(u){const b=semAcento(u),f=colapsa(leet(b).replace(/[^a-z]/g,'')),tk=b.split(/[^a-z0-9]+/).map(t=>colapsa(leet(t)));return RES.has(f)||tk.some(t=>RES.has(t))||[...RES].some(r=>r.length>=5&&f.startsWith(r))}
G.LUMEN_FILTRO={ofensivo,reservado};
if(typeof module!=='undefined')module.exports={ofensivo,reservado};
})(typeof window!=='undefined'?window:globalThis);
