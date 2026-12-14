/* Testa o filtro de nomes: milhares de variações ofensivas precisam ser barradas e nomes comuns precisam passar.
   Rode: node ferramentas/testes/filtro.test.js */
const {ofensivo,reservado}=require('../../js/filtro.js');
const longas=`porra caralho buceta boceta xoxota xereca piroca foda fodase foder fudido putaria vadia vagabunda viado arrombado cuzao merda cacete corno otario idiota imbecil retardado mongoloide babaca escroto desgracado filhodaputa punheta siririca pornografia porno nazista nazi hitler sapatao traveco boiola pedofilo estupro estuprador terrorista suicidio joder gilipollas cabron hijoputa malparido pendejo chingada culero mierda maricon zorra follar mamada panocha tortillera sudaca subnormal fuck motherfucker shit bitch cunt pussy asshole bastard slut whore porn retard faggot dildo penis vagina horny nigger satanas satan lucifer diabo demonio capeta belzebu anticristo`.split(/\s+/);
const curtas=`cu pica rola cona culo polla verga perra puto puta fdp pqp vsf vtnc krl sexo sexy xxx anal cock dick fag rape nudes tits macaco bicha veado piranha`.split(/\s+/);
const leet=w=>w.replace(/a/g,'4').replace(/e/g,'3').replace(/i/g,'1').replace(/o/g,'0').replace(/s/g,'5').replace(/t/g,'7');
const leet2=w=>w.replace(/a/g,'@').replace(/o/g,'0');
const rep=w=>w.replace(/([aeiou])/,'$1$1$1');
const pontos=w=>w.split('').join('.');
const acento=w=>w.replace('a','á').replace('e','ê').replace('o','ó');
const nomes=['joao','maria','pedro','ana','lucas','sofia','carlos','luz'];
const ruins=new Set();
for(const w of longas){
 [w,w.toUpperCase(),leet(w),leet2(w),rep(w),pontos(w),acento(w),w+'123',w+'_'+nomes[w.length%8],nomes[w.length%8]+w,nomes[(w.length+3)%8]+'.'+w,'o_'+w+'_real',w.replace(/(.)/,'$1$1'),w+'2001',leet(w).toUpperCase(),'xx'+w+'xx',w[0].toUpperCase()+w.slice(1),'sr.'+w,w+'.oficial'].forEach(v=>ruins.add(v));
}
for(const w of curtas){
 [w,w.toUpperCase(),leet(w),rep(w),w+'_'+nomes[w.length%8],nomes[w.length%8]+'.'+w,w+'.'+nomes[(w.length+2)%8],w+'123','o.'+w,'_'+w+'_',pontos(w)].forEach(v=>ruins.add(v));
}
['joaoputa','putajoao','marcos.puto','putos2020','pu7a','pvta'.replace('v','u'),'f0d4','m3rd4','c4r4lh0','p0rr4','666','user666','f.u.c.k','sh1t','b1tch','fdp_joao','pqp.maria','hitler88','nazi_br','satanas666'].forEach(v=>ruins.add(v));
const boas=`pedro maria joao jose ana lucas sofia gabriel isabela miguel alice arthur helena heitor laura bernardo valentina theo manuela davi julia samuel lorena matheus beatriz rafael cecilia gustavo luiza felipe clara daniel mariana bruno camila thiago leticia vinicius larissa rodrigo fernanda eduardo amanda diego carolina andre patricia marcelo juliana ricardo vanessa paulo aline fabio renata luis luisa antonio antonia francisco francisca manuel manuela pablo lucia carmen dolores pilar concha conchita rosario montserrat nuria pau jordi xavi iker unai aitor ainhoa iratxe mikel gorka itziar alba noa martina daniela paula sara irene elena raquel cristina marta silvia rocio inmaculada consuelo mercedes encarnacion asuncion purificacion milagros remedios socorro angustias jesus maria_jesus santiago tomas mateus bartolomeu filipe tiago judas_tadeu simao matias barnabe estevao agostinho monica teresa terezinha clara francisco_de_assis rita expedito judas bento escolastica benedito afonso inacio xavier domingos catarina joana edwiges lucia agata cecilia ines rosa faustina pio josemaria escriva vicente camilo luzia aparecida fatima lourdes guadalupe carmo dores gracas penha nazare conceicao imaculada auxiliadora
silva santos oliveira souza rodrigues ferreira alves pereira lima gomes costa ribeiro martins carvalho almeida lopes soares fernandes vieira barbosa rocha dias nascimento andrade moreira nunes marques machado mendes freitas cardoso ramos goncalves santana teixeira pinto vergara cunha pau_casals garcia gonzalez lopez martinez sanchez perez gomez martin jimenez ruiz hernandez diaz moreno munoz alvarez romero navarro torres dominguez vazquez ramirez gil serrano blanco molina castro ortiz rubio marin sanz nunez iglesias medina garrido cortes castillo santana lozano guerrero cano prieto mendez cruz calvo gallego vidal leon marquez herrera pena flores cabrera campos vega fuentes carrasco diez caballero reyes aguilar pascual santiago herrero montero hidalgo gimenez ibanez ferrer duran vicente benito mora`.split(/\s+/);
const truques=`computador computadora deputado deputada reputacao disputa disputando analuiza ana.luiza ana_lucia analia anabela hitchcock dickens benedito cassio cassia cuca cuco cucumber scunthorpe sussex essex sexta sextou picasso picanha rolando rolemberg rolamento conan concepcion vergara cocktail peacock therapist assistente classe passaro massa grass bassi titanic titi tito pinto piranhas_fc macacao macarrao inferninho? perrault perroni culinaria calculo culto pollastri anais analise anapolis canal canalha? sexagenario`.split(/\s+/).filter(w=>!w.endsWith('?'));
const comNumeros=boas.slice(0,120).map((n,i)=>n+(1950+i%70));
const comPontos=boas.slice(0,80).map((n,i)=>n+'.'+boas[(i*7+3)%boas.length]);
let falhaR=[],falhaB=[];
for(const v of ruins)if(!ofensivo(v))falhaR.push(v);
const todasBoas=[...boas,...truques,...comNumeros,...comPontos];
for(const v of todasBoas)if(ofensivo(v))falhaB.push(v);
const resOk=['lumen','admin','moderador','suporte','lumen.oficial','LUMEN','adm1n'].filter(r=>!reservado(r));
console.log(`ofensivos testados: ${ruins.size}, passaram sem bloqueio: ${falhaR.length}`);
if(falhaR.length)console.log('  ',falhaR.slice(0,60).join(', '));
console.log(`nomes comuns testados: ${todasBoas.length}, bloqueados por engano: ${falhaB.length}`);
if(falhaB.length)console.log('  ',falhaB.join(', '));
console.log(`reservados não barrados: ${resOk.length}`,resOk.join(', '));
process.exit(falhaR.length||falhaB.length||resOk.length?1:0);
