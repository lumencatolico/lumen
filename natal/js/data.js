/* Abba — dados fixos: santos, orações, mistérios, exame, versículos, planos, canais. */
window.AB={};
(function(D){
const BR='#6b4a2f',BLK='#2c2628',WH='#f1ece2',BLUE='#2f5fb0',LB='#86b9e3',RED='#b3262f',GRN='#4f7d48',GOLD='#e3b33c',CREAM='#efe6d2',PUR='#5b3a7a';
const fr={robe:BR,belt:WH,cord:1,hair:'tonsura',hood:1};          // franciscano
const nun={veil:BLK,wimple:1,hair:null};                           // freira
/* id, nome, descrição curta, festa (MM-DD), grupo, aparência, bio */
D.santos=[
 ['aparecida','Nossa Senhora Aparecida','Padroeira do Brasil','10-12','m',{skin:'e',robe:'#1f3f8a',manto:'#1f3f8a',mhead:1,trim:GOLD,tri:1,head:'coroa'},'Imagem encontrada por pescadores no rio Paraíba do Sul em 1717.'],
 ['fatima','Nossa Senhora de Fátima','Aparição em Fátima, Portugal','05-13','m',{robe:WH,manto:WH,mhead:1,trim:GOLD,head:'coroa',items:['terco'],rosc:'#f4f0e8'},'Apareceu a três pastorinhos em 1917 pedindo oração do terço e conversão.'],
 ['gracas','Nossa Senhora das Graças','Medalha Milagrosa','11-27','m',{robe:WH,manto:BLUE,mhead:1,hands:'abertas',items:['raios'],head:'estrelas'},'Revelou a Medalha Milagrosa a Santa Catarina Labouré em 1830.'],
 ['lourdes','Nossa Senhora de Lourdes','Aparição em Lourdes, França','02-11','m',{robe:WH,manto:WH,mhead:1,belt:LB,items:['terco']},'Apresentou-se a Santa Bernadete como a Imaculada Conceição, em 1858.'],
 ['guadalupe','Nossa Senhora de Guadalupe','Padroeira das Américas','12-12','m',{skin:'m',robe:'#d9707a',manto:'#2d7f7a',mhead:1,trim:GOLD,items:['aura','estrelas']},'Apareceu a São Juan Diego no México em 1531.'],
 ['dores','Nossa Senhora das Dores','Compaixão de Maria junto à cruz','09-15','m',{robe:'#7a1f2b',manto:'#2a2440',mhead:1,items:['coracao','espadas']},'Medita as sete dores de Maria ao lado do Filho.'],
 ['carmo','Nossa Senhora do Carmo','Mãe do escapulário','07-16','m',{robe:BR,manto:CREAM,mhead:1,head:'coroa',items:['menino','escapulario'],childc:BR},'Padroeira da Ordem do Carmo; ligada à devoção do escapulário.'],
 ['rosario','Nossa Senhora do Rosário','Rainha do Santo Rosário','10-07','m',{robe:'#c94b5c',manto:BLUE,mhead:1,trim:GOLD,head:'coroa',items:['menino','terco']},'Festa instituída em ação de graças pela vitória de Lepanto (1571).'],
 ['socorro','N. Sra. do Perpétuo Socorro','Mãe sempre pronta a ajudar','06-27','m',{robe:RED,manto:'#1d2a52',mhead:1,trim:GOLD,items:['menino']},'Ícone antigo confiado aos redentoristas em Roma.'],
 ['nos','N. Sra. Desatadora dos Nós','Maria que desata os nós da vida',null,'m',{robe:'#c84a54',manto:BLUE,mhead:1,head:'estrelas',items:['fita']},'Devoção nascida de uma pintura em Augsburgo, Alemanha.'],
 ['imaculada','Imaculada Conceição','Concebida sem pecado original','12-08','m',{robe:WH,manto:BLUE,mhead:1,head:'estrelas',items:['lua']},'Dogma proclamado por Pio IX em 1854.'],
 ['jose','São José','Padroeiro dos trabalhadores e das famílias','03-19','s',{hair:'curto',beard:'#5a3a22',robe:'#5c7a4e',manto:'#c48a3a',items:['menino','lirio_e']},'Esposo de Maria e pai adotivo de Jesus.'],
 ['antonio','Santo Antônio','Doutor da Igreja; dos achados e dos casamentos','06-13','s',{...fr,items:['menino','lirio_e']},'Franciscano português, grande pregador, morreu em Pádua em 1231.'],
 ['francisco','São Francisco de Assis','Pai dos franciscanos, padroeiro da ecologia','10-04','s',{...fr,beard:'#5a3a22',items:['crucifixo','passaro']},'Deixou tudo por Cristo pobre; recebeu os estigmas.'],
 ['clara','Santa Clara de Assis','Fundadora das clarissas','08-11','s',{...nun,robe:BR,belt:WH,items:['ostensorio']},'Seguiu São Francisco e fundou as Damas Pobres.'],
 ['pio','São Padre Pio','Estigmatizado de San Giovanni Rotondo','09-23','s',{hair:'calvo',hc:'#9a9a9a',beard:'#d8d8d8',robe:BR,belt:WH,cord:1,hood:1,items:['terco']},'Capuchinho italiano, confessor incansável e homem de oração.'],
 ['rita','Santa Rita de Cássia','Santa das causas impossíveis','05-22','s',{...nun,robe:BLK,items:['crucifixo','rosas','espinho']},'Esposa, mãe, viúva e religiosa agostiniana.'],
 ['teresinha','Santa Teresinha','Doutora da Igreja, padroeira das missões','10-01','s',{...nun,robe:BR,manto:CREAM,items:['crucifixo','rosas']},'Carmelita do "pequeno caminho" de confiança e amor.'],
 ['teresa','Santa Teresa d\'Ávila','Doutora da Igreja, mestra da oração','10-15','s',{...nun,robe:BR,manto:CREAM,items:['pena','livro'],bookc:'#7a1f2b'},'Reformadora do Carmelo e autora de O Castelo Interior.'],
 ['calcuta','Santa Teresa de Calcutá','Missionária da caridade','09-05','s',{veil:WH,vtrim:'#2f5fb0',skin:'m',robe:WH,items:['terco'],rosc:'#5a3a22'},'Serviu os mais pobres dos pobres na Índia.'],
 ['faustina','Santa Faustina Kowalska','Apóstola da Divina Misericórdia','10-05','s',{...nun,robe:BLK,items:['livro'],bookc:'#2f5fb0'},'Religiosa polonesa que difundiu a Divina Misericórdia.'],
 ['dulce','Santa Dulce dos Pobres','O anjo bom da Bahia','08-13','s',{veil:'#e8eef6',vtrim:'#2a3f6e',robe:'#e8eef6',items:['crucifixo']},'Freira baiana dedicada aos doentes e pobres de Salvador.'],
 ['paulina','Santa Paulina','Primeira santa do Brasil','07-09','s',{...nun,robe:BLK,items:['crucifixo']},'Fundadora das Irmãzinhas da Imaculada Conceição.'],
 ['luzia','Santa Luzia','Padroeira da visão','12-13','s',{hair:'longo',hc:'#6b3b1c',robe:GRN,manto:RED,items:['prato_olhos','palma']},'Virgem e mártir de Siracusa.'],
 ['barbara','Santa Bárbara','Padroeira contra as tempestades','12-04','s',{hair:'longo',hc:'#9a5a22',robe:RED,manto:BLUE,head:'coroa',items:['torre','palma']},'Mártir dos primeiros séculos, lembrada com a torre.'],
 ['catarina','Santa Catarina de Sena','Doutora da Igreja','04-29','s',{...nun,robe:WH,manto:BLK,items:['crucifixo','lirio']},'Terciária dominicana que aconselhou papas.'],
 ['monica','Santa Mônica','Padroeira das mães','08-27','s',{veil:BLK,robe:'#4a4548',items:['terco']},'Rezou anos pela conversão do filho, Santo Agostinho.'],
 ['madalena','Santa Maria Madalena','Apóstola dos apóstolos','07-22','s',{hair:'longo',hc:'#8a3a1a',robe:RED,manto:'#6b2a3a',items:['vaso']},'Primeira testemunha da Ressurreição.'],
 ['agostinho','Santo Agostinho','Doutor da Igreja, autor das Confissões','08-28','s',{head:'mitra',hair:'calvo',hc:'#8a8a8a',beard:'#bdbdbd',robe:BLK,manto:RED,trim:GOLD,items:['coracao','chamas','cajado']},'Bispo de Hipona; converteu-se depois de longa busca pela verdade.'],
 ['tomas','São Tomás de Aquino','Doutor Angélico','01-28','s',{hair:'tonsura',hc:'#2a2420',robe:WH,manto:BLK,items:['sol','livro']},'Dominicano, autor da Suma Teológica.'],
 ['afonso','Santo Afonso de Ligório','Doutor da Igreja, fundador dos redentoristas','08-01','s',{head:'mitra',hair:'calvo',hc:'#bbbbbb',robe:BLK,manto:PUR,trim:GOLD,items:['crucifixo']},'Bispo, moralista e grande escritor espiritual.'],
 ['inacio','Santo Inácio de Loyola','Fundador dos jesuítas','07-31','s',{hair:'calvo',hc:'#2a2420',beard:'#2a2420',robe:BLK,items:['livro'],bookc:GOLD},'Autor dos Exercícios Espirituais.'],
 ['xavier','São Francisco Xavier','Missionário das Índias','12-03','s',{hair:'curto',hc:'#2a2420',beard:'#2a2420',robe:BLK,items:['crucifixo']},'Jesuíta que levou o Evangelho à Ásia.'],
 ['bento','São Bento','Pai do monaquismo ocidental','07-11','s',{hair:'tonsura',hc:'#d0d0d0',beard:'#e8e8e8',longBeard:1,robe:BLK,hood:1,items:['livro','cajado']},'Autor da Regra; o lema "Ora et labora" resume o seu espírito, mas não está escrito nela.'],
 ['domingos','São Domingos de Gusmão','Fundador dos dominicanos','08-08','s',{hair:'tonsura',robe:WH,manto:BLK,items:['terco','lirio_e']},'Pregador da verdade e da devoção ao rosário.'],
 ['vicente','São Vicente de Paulo','Padroeiro da caridade','09-27','s',{hair:'calvo',hc:'#bdbdbd',beard:'#bdbdbd',robe:BLK,collar:WH,items:['menino']},'Apóstolo dos pobres na França do século XVII.'],
 ['bosco','São João Bosco','Padroeiro dos jovens','01-31','s',{hair:'curto',hc:'#2a2420',robe:BLK,collar:WH,items:['livro']},'Educador de jovens pobres em Turim; fundou os salesianos.'],
 ['vianney','São João Maria Vianney','Padroeiro dos párocos','08-04','s',{hair:'longo',hc:'#e0e0e0',robe:BLK,items:['terco']},'O Cura d\'Ars, que passava horas no confessionário.'],
 ['jpii','São João Paulo II','Papa','10-22','s',{head:'solideu',hair:'curto',hc:'#cfcfcf',robe:WH,items:['cruz_papal']},'Papa de 1978 a 2005, peregrino do mundo.'],
 ['acutis','São Carlo Acutis','Jovem santo da internet','10-12','s',{hair:'curto',hc:'#3a2616',robe:'#c8323c',pants:'#2f4f8a',items:['terco']},'Jovem italiano apaixonado pela Eucaristia; canonizado em 2025.'],
 ['kolbe','São Maximiliano Kolbe','Mártir da caridade','08-14','s',{...fr,items:['terco']},'Franciscano que deu a vida por um pai de família em Auschwitz.'],
 ['joaobatista','São João Batista','Precursor de Jesus','06-24','s',{hair:'longo',beard:'#5a3a22',robe:'#9a7a4a',manto:RED,items:['cruz_alta','cordeiro']},'Preparou o caminho do Senhor e o batizou no Jordão.'],
 ['pedro','São Pedro','Primeiro papa, príncipe dos apóstolos','06-29','s',{hair:'calvo',hc:'#d0d0d0',beard:'#e2e2e2',robe:BLUE,manto:'#d8a23a',items:['chaves']},'Pescador da Galileia escolhido como rocha da Igreja.'],
 ['paulo','São Paulo','Apóstolo dos gentios','06-29','s',{hair:'calvo',hc:'#3a2616',beard:'#2a2420',longBeard:1,robe:GRN,manto:RED,items:['espada','livro']},'De perseguidor a apóstolo; autor de muitas cartas.'],
 ['miguel','São Miguel Arcanjo','Príncipe da milícia celeste','09-29','s',{hair:'longo',hc:'#c9902a',robe:RED,belt:GOLD,items:['asas','espada','balanca']},'O arcanjo que combate o mal: "Quem como Deus?".'],
 ['jorge','São Jorge','Cavaleiro mártir','04-23','s',{hair:'curto',robe:'#9aa3ad',manto:RED,belt:GOLD,items:['lanca','dragao']},'Soldado romano martirizado; símbolo da fé que vence o mal.'],
 ['sebastiao','São Sebastião','Padroeiro do Rio de Janeiro','01-20','s',{bare:1,hair:'curto',items:['flechas']},'Soldado romano mártir, sobreviveu às flechas.'],
 ['expedito','Santo Expedito','Santo das causas urgentes','04-19','s',{hair:'curto',hc:'#2a2420',robe:'#9aa3ad',manto:RED,items:['cruz','palma']},'Soldado romano mártir; venerado nas causas urgentes.'],
 ['judas','São Judas Tadeu','Santo das causas difíceis','10-28','s',{hair:'longo',beard:'#5a3a22',robe:GRN,manto:WH,items:['medalhao','chama']},'Apóstolo e parente de Jesus.'],
 ['cosme','São Cosme e São Damião','Médicos mártires','09-26','s',{hair:'curto',robe:RED,manto:GRN,items:['caixa']},'Irmãos médicos que curavam sem cobrar.'],
 ['cristovao','São Cristóvão','Padroeiro dos viajantes','07-25','s',{hair:'curto',beard:'#5a3a22',robe:GRN,manto:'#c48a3a',items:['menino_ombro','cajado_pastor']},'Segundo a tradição, levou o Menino Jesus nos ombros.'],
 ['anchieta','São José de Anchieta','Apóstolo do Brasil','06-09','s',{hair:'curto',hc:'#2a2420',robe:BLK,items:['livro']},'Jesuíta missionário, um dos fundadores de São Paulo.'],
 ['galvao','Santo Frei Galvão','Primeiro santo nascido no Brasil','10-25','s',{...fr,items:['livro'],bookc:BR},'Franciscano paulista, conhecido pelas "pílulas" de oração.']
].map(([id,n,d,f,g,s,bio])=>({id,n,d,f,g,s,bio}));

D.festasExtras={'01-01':'Santa Maria, Mãe de Deus','03-25':'Anunciação do Senhor','08-06':'Transfiguração do Senhor','08-15':'Assunção de Nossa Senhora','09-14':'Exaltação da Santa Cruz','11-01':'Todos os Santos','11-02':'Fiéis Defuntos','12-25':'Natal do Senhor','02-02':'Apresentação do Senhor','01-25':'Conversão de São Paulo'};

D.oracoes=[
 ['Essenciais',[
  ['sinal','Sinal da cruz','Pelo sinal da Santa Cruz, livrai-nos, Deus, Nosso Senhor, dos nossos inimigos. Em nome do Pai, e do Filho, e do Espírito Santo. Amém.'],
  ['pai','Pai-Nosso','Pai nosso que estais nos céus, santificado seja o vosso nome; venha a nós o vosso reino; seja feita a vossa vontade, assim na terra como no céu. O pão nosso de cada dia nos dai hoje; perdoai-nos as nossas ofensas, assim como nós perdoamos a quem nos tem ofendido; e não nos deixeis cair em tentação, mas livrai-nos do mal. Amém.'],
  ['ave','Ave-Maria','Ave Maria, cheia de graça, o Senhor é convosco; bendita sois vós entre as mulheres, e bendito é o fruto do vosso ventre, Jesus. Santa Maria, Mãe de Deus, rogai por nós, pecadores, agora e na hora da nossa morte. Amém.'],
  ['gloria','Glória','Glória ao Pai, e ao Filho, e ao Espírito Santo. Como era no princípio, agora e sempre. Amém.'],
  ['credo','Credo','Creio em Deus Pai todo-poderoso, criador do céu e da terra; e em Jesus Cristo, seu único Filho, nosso Senhor; que foi concebido pelo poder do Espírito Santo; nasceu da Virgem Maria; padeceu sob Pôncio Pilatos, foi crucificado, morto e sepultado; desceu à mansão dos mortos; ressuscitou ao terceiro dia; subiu aos céus, está sentado à direita de Deus Pai todo-poderoso, donde há de vir a julgar os vivos e os mortos. Creio no Espírito Santo, na Santa Igreja Católica, na comunhão dos santos, na remissão dos pecados, na ressurreição da carne, na vida eterna. Amém.']]],
 ['Marianas',[
  ['salve','Salve-Rainha','Salve, Rainha, Mãe de misericórdia, vida, doçura e esperança nossa, salve! A vós bradamos, os degredados filhos de Eva; a vós suspiramos, gemendo e chorando neste vale de lágrimas. Eia, pois, advogada nossa, esses vossos olhos misericordiosos a nós volvei; e depois deste desterro, mostrai-nos Jesus, bendito fruto do vosso ventre, ó clemente, ó piedosa, ó doce sempre Virgem Maria. Rogai por nós, santa Mãe de Deus, para que sejamos dignos das promessas de Cristo. Amém.'],
  ['angelus','Angelus','V. O Anjo do Senhor anunciou a Maria. R. E ela concebeu do Espírito Santo. Ave Maria…\nV. Eis aqui a serva do Senhor. R. Faça-se em mim segundo a vossa palavra. Ave Maria…\nV. E o Verbo se fez carne. R. E habitou entre nós. Ave Maria…\nV. Rogai por nós, santa Mãe de Deus. R. Para que sejamos dignos das promessas de Cristo.\nOremos: Infundi, Senhor, nós vos pedimos, a vossa graça em nossas almas, para que nós, que pela anunciação do Anjo viemos ao conhecimento da encarnação de Jesus Cristo, vosso Filho, por sua paixão e morte sejamos conduzidos à glória da ressurreição. Pelo mesmo Cristo, Senhor nosso. Amém.'],
  ['regina','Regina Caeli','Rainha do céu, alegrai-vos, aleluia!\nPorque aquele que merecestes trazer em vosso seio, aleluia!\nRessuscitou como disse, aleluia!\nRogai a Deus por nós, aleluia!\nV. Exultai e alegrai-vos, ó Virgem Maria, aleluia!\nR. Porque o Senhor ressuscitou verdadeiramente, aleluia!\nOremos. Ó Deus, que vos dignastes alegrar o mundo com a ressurreição do vosso Filho, Nosso Senhor Jesus Cristo, concedei-nos, vos suplicamos, que, por sua Mãe, a Virgem Maria, alcancemos as alegrias da vida eterna. Pelo mesmo Cristo, Senhor nosso. Amém.'],
  ['lembrai','Lembrai-vos','Lembrai-vos, ó piíssima Virgem Maria, que nunca se ouviu dizer que algum daqueles que tenham recorrido à vossa proteção, implorado a vossa assistência e reclamado o vosso socorro, fosse por vós desamparado. Animado eu, pois, com igual confiança, a vós, ó Virgem entre todas singular, como a Mãe recorro, de vós me valho e, gemendo sob o peso dos meus pecados, me prostro a vossos pés. Não desprezeis as minhas súplicas, ó Mãe do Verbo de Deus humanado, mas dignai-vos de as ouvir propícia e de me alcançar o que vos rogo. Amém.'],
  ['subtuum','À vossa proteção','À vossa proteção recorremos, santa Mãe de Deus; não desprezeis as nossas súplicas em nossas necessidades, mas livrai-nos sempre de todos os perigos, ó Virgem gloriosa e bendita.']]],
 ['Ao longo do dia',[
  ['manha','Oração da manhã','Meu Deus, eu vos adoro e vos amo de todo o coração. Agradeço-vos por me terdes criado, feito cristão e conservado durante esta noite. Ofereço-vos as ações deste dia: fazei que sejam todas segundo a vossa santa vontade e para a vossa maior glória. Preservai-me do pecado e de todo mal. Amém.'],
  ['es','Vinde, Espírito Santo','Vinde, Espírito Santo, enchei os corações dos vossos fiéis e acendei neles o fogo do vosso amor. Enviai o vosso Espírito e tudo será criado, e renovareis a face da terra. Amém.'],
  ['anjo','Santo Anjo','Santo Anjo do Senhor, meu zeloso guardador, se a ti me confiou a piedade divina, sempre me rege, me guarda, me governa e me ilumina. Amém.'],
  ['jesus','Oração de Jesus','Senhor Jesus Cristo, Filho de Deus, tende piedade de mim, pecador.'],
  ['noite','Oração da noite','Meu Deus, eu vos agradeço todos os benefícios que hoje recebi da vossa bondade. Perdoai-me as faltas que cometi. Guardai-me durante esta noite, e a todos os que amo. Em vossas mãos entrego o meu espírito. Amém.']]],
 ['Proteção',[
  ['miguel','São Miguel Arcanjo','São Miguel Arcanjo, defendei-nos no combate; sede o nosso refúgio contra as maldades e ciladas do demônio. Ordene-lhe Deus, instantemente o pedimos; e vós, Príncipe da milícia celeste, pela virtude divina, precipitai no inferno a Satanás e aos outros espíritos malignos, que andam pelo mundo para perder as almas. Amém.']]],
 ['Fé, esperança e caridade',[
  ['fe','Ato de fé','Meu Deus, creio firmemente em todas as verdades que revelastes e que a Santa Igreja nos ensina, porque sois a própria verdade, que não pode enganar-se nem enganar-nos.'],
  ['esperanca','Ato de esperança','Meu Deus, espero da vossa bondade, pelos méritos de Jesus Cristo, o perdão dos meus pecados, a graça nesta vida e a glória eterna na outra, porque assim o prometestes e sois fiel às vossas promessas.'],
  ['caridade','Ato de caridade','Meu Deus, amo-vos de todo o meu coração e sobre todas as coisas, porque sois infinitamente bom e amável; e por amor de vós amo o meu próximo como a mim mesmo.']]],
 ['Arrependimento',[
  ['contr','Ato de contrição','Senhor meu Jesus Cristo, Deus e homem verdadeiro, Criador e Redentor meu, por serdes vós quem sois, sumamente bom e digno de ser amado sobre todas as coisas, e porque vos amo e estimo, pesa-me, Senhor, de todo o meu coração, de vos ter ofendido; e proponho firmemente, ajudado com os auxílios da vossa divina graça, emendar-me e nunca mais vos tornar a ofender; espero alcançar o perdão de minhas culpas pela vossa infinita misericórdia. Amém.'],
  ['contr2','Ato de contrição (breve)','Meu Deus, eu me arrependo de todo o coração de vos ter ofendido, porque sois tão bom e amável. Prometo, com a vossa graça, esforçar-me para ser bom. Meu Jesus, misericórdia!']]]
];
D.PR={omj:['Ó meu Jesus','Ó meu Jesus, perdoai-nos, livrai-nos do fogo do inferno, levai as almas todas para o céu e socorrei principalmente as que mais precisarem.']};
D.oracoes.forEach(([,l])=>l.forEach(([k,t,x])=>D.PR[k]=[t,x]));

D.mist={
 Gozosos:[['A Anunciação do Anjo a Maria','Lc 1,26-38','humildade'],['A Visitação de Maria a Isabel','Lc 1,39-56','caridade com o próximo'],['O Nascimento de Jesus em Belém','Lc 2,1-20','desapego e pobreza de espírito'],['A Apresentação de Jesus no Templo','Lc 2,22-38','obediência'],['A Perda e o Encontro de Jesus no Templo','Lc 2,41-52','buscar a Deus em tudo']],
 Dolorosos:[['A Agonia de Jesus no Horto','Lc 22,39-46','conformidade com a vontade de Deus'],['A Flagelação de Jesus','Jo 19,1','pureza e mortificação'],['A Coroação de espinhos','Mt 27,27-31','humildade e coragem'],['Jesus carrega a Cruz','Jo 19,17','paciência nas cruzes'],['A Crucifixão e Morte de Jesus','Lc 23,33-46','perseverança e salvação das almas']],
 Gloriosos:[['A Ressurreição de Jesus','Mt 28,1-10','fé'],['A Ascensão de Jesus ao Céu','At 1,6-11','esperança'],['A Vinda do Espírito Santo','At 2,1-4','amor e dons do Espírito'],['A Assunção de Maria','tradição da Igreja','graça de uma boa morte'],['A Coroação de Maria','Ap 12,1','confiança em Maria']],
 Luminosos:[['O Batismo de Jesus no Jordão','Mt 3,13-17','fidelidade ao batismo'],['As Bodas de Caná','Jo 2,1-12','confiança na intercessão de Maria'],['O Anúncio do Reino e o convite à conversão','Mc 1,14-15','conversão'],['A Transfiguração','Mt 17,1-8','desejo de santidade'],['A Instituição da Eucaristia','Lc 22,14-20','amor à Eucaristia']]
};
D.diaMist=['Gloriosos','Gozosos','Dolorosos','Gloriosos','Luminosos','Dolorosos','Gozosos'];

D.vers=[
 ['Sl 23,1','O Senhor é o meu pastor: nada me faltará.'],['Mt 11,28','Vinde a mim, todos os que estais cansados e sobrecarregados, e eu vos aliviarei.'],
 ['Jo 14,6','Eu sou o caminho, a verdade e a vida; ninguém vem ao Pai senão por mim.'],['Fl 4,13','Tudo posso naquele que me fortalece.'],
 ['Rm 8,28','Sabemos que, para os que amam a Deus, todas as coisas concorrem para o bem.'],['Is 41,10','Não temas, porque estou contigo; não te desvies, porque eu sou o teu Deus: eu te fortaleci.'],
 ['Sl 46,11','Parai e reconhecei que eu sou Deus.'],['Mt 6,33','Buscai primeiro o Reino de Deus e a sua justiça, e todas estas coisas vos serão acrescentadas.'],
 ['Jo 3,16','Deus amou tanto o mundo que deu o seu Filho unigênito, para que todo o que nele crê não pereça, mas tenha a vida eterna.'],['1Jo 1,9','Se confessarmos os nossos pecados, ele é fiel e justo para nos perdoar e nos purificar de toda iniquidade.'],
 ['Lc 15,7','Haverá mais alegria no céu por um só pecador que se converte do que por noventa e nove justos que não precisam de conversão.'],['Sl 51,12','Cria em mim, ó Deus, um coração puro, e renova no meu íntimo um espírito reto.'],
 ['Mt 5,8','Bem-aventurados os puros de coração, porque verão a Deus.'],['1Cor 13,4','A caridade é paciente, é benigna; a caridade não é invejosa, não se vangloria, não se ensoberbece.'],
 ['Jo 15,5','Quem permanece em mim, e eu nele, dá muito fruto, porque sem mim nada podeis fazer.'],['Lc 1,38','Eis aqui a serva do Senhor; faça-se em mim segundo a tua palavra.'],
 ['Mt 16,26','De que serve ao homem ganhar o mundo inteiro, se perder a sua alma?'],['Sl 119,105','A tua palavra é lâmpada para os meus pés e luz para o meu caminho.'],
 ['Pr 3,5','Confia no Senhor de todo o teu coração e não te apoies na tua própria prudência.'],['2Cor 12,9','Basta-te a minha graça, pois a força se aperfeiçoa na fraqueza.'],
 ['Mt 7,7','Pedi, e vos será dado; buscai, e achareis; batei, e vos será aberto.'],['Jo 8,32','Conhecereis a verdade, e a verdade vos libertará.'],
 ['Rm 12,21','Não te deixes vencer pelo mal, mas vence o mal com o bem.'],['Mt 18,20','Onde dois ou três estão reunidos em meu nome, aí estou eu no meio deles.'],
 ['Hb 11,1','A fé é o fundamento das coisas que se esperam e a prova das que não se veem.'],['Tg 4,8','Aproximai-vos de Deus, e ele se aproximará de vós.'],
 ['Mc 9,23','Tudo é possível a quem crê.'],['Jo 11,25','Eu sou a ressurreição e a vida; quem crê em mim, ainda que morra, viverá.'],
 ['Sl 27,1','O Senhor é minha luz e minha salvação: a quem temerei?'],['Mt 28,20','Eu estou convosco todos os dias, até o fim do mundo.'],
 ['1Ts 5,17-18','Orai sem cessar. Em tudo dai graças.']
];

D.exam=[
 ['1º mandamento','Amar a Deus sobre todas as coisas',[
  ['Deixei de rezar por muito tempo, ou rezo só por obrigação, sem atenção.','Negligência na oração','leve'],
  ['Duvidei de propósito de uma verdade da fé, ou neguei a fé diante dos outros.','Pecado contra a fé (dúvida voluntária ou negação)','grave'],
  ['Consultei horóscopo, cartomante, tarô, espiritismo, simpatias, ou usei amuletos.','Superstição / prática ocultista','grave'],
  ['Comunguei estando em pecado mortal.','Comunhão sacrílega','grave'],
  ['Escondi de propósito um pecado grave numa confissão.','Confissão sacrílega (pecado ocultado)','grave'],
  ['Desesperei da misericórdia de Deus, ou pequei contando com o perdão depois.','Desespero / presunção','grave'],
  ['Coloquei dinheiro, trabalho, prazer ou alguém acima de Deus.','Idolatria prática','depende']]],
 ['2º mandamento','Não tomar seu santo nome em vão',[
  ['Usei o nome de Deus, de Nossa Senhora ou dos santos sem respeito, por hábito ou raiva.','Uso do santo nome em vão','leve'],
  ['Disse palavras de ódio ou desprezo contra Deus, a Virgem ou os santos.','Blasfêmia','grave'],
  ['Jurei em falso, ou jurei algo que não pretendia cumprir.','Perjúrio / juramento falso','grave'],
  ['Não cumpri uma promessa ou voto feito a Deus.','Descumprimento de promessa a Deus','depende']]],
 ['3º mandamento','Guardar domingos e festas',[
  ['Faltei à Missa de domingo ou de dia santo de guarda sem motivo sério.','Falta à Missa de preceito','grave'],
  ['Cheguei atrasado por descuido ou fiquei distraído de propósito na Missa.','Falta de reverência na Missa','leve'],
  ['Trabalhei ou fiz outros trabalharem no domingo sem necessidade.','Profanação do dia do Senhor','depende']]],
 ['4º mandamento','Honrar pai e mãe',[
  ['Desobedeci ou faltei com respeito a meus pais.','Desobediência / desrespeito aos pais','depende'],
  ['Deixei de ajudar pais ou familiares em necessidade.','Abandono da família','depende'],
  ['Descuidei da educação e da fé dos meus filhos.','Negligência na educação dos filhos','depende'],
  ['Faltei com respeito a superiores ou autoridades legítimas.','Desrespeito à autoridade','leve']]],
 ['5º mandamento','Não matar',[
  ['Guardei ódio, desejei o mal ou a morte de alguém.','Ódio','grave'],
  ['Recusei-me a perdoar ou guardei rancor.','Rancor / recusa em perdoar','depende'],
  ['Agredi alguém fisicamente ou com palavras.','Agressão','depende'],
  ['Me deixei levar pela ira.','Ira','depende'],
  ['Me embriaguei ou usei drogas.','Embriaguez / uso de drogas','grave'],
  ['Arrisquei sem necessidade a minha vida ou a de outros (ex.: direção imprudente).','Imprudência que põe a vida em risco','depende'],
  ['Participei, incentivei ou ajudei num aborto.','Cooperação com o aborto','grave'],
  ['Levei alguém a pecar com meu exemplo, conselho ou incentivo.','Escândalo','depende'],
  ['Comi ou bebi em excesso.','Gula','leve']]],
 ['6º e 9º mandamentos','Castidade',[
  ['Vi pornografia.','Pornografia','grave'],
  ['Pratiquei a masturbação.','Masturbação','grave'],
  ['Tive relações sexuais fora do casamento.','Fornicação / adultério','grave'],
  ['Alimentei de propósito pensamentos ou desejos impuros.','Pensamentos impuros consentidos','grave'],
  ['Participei de conversas, piadas ou conteúdos impuros.','Conversas e conteúdos impuros','depende'],
  ['(Casados) Usei métodos contraceptivos.','Contracepção','grave']]],
 ['7º e 10º mandamentos','Não roubar, não cobiçar',[
  ['Furtei ou roubei algo.','Furto / roubo','depende'],
  ['Não devolvi o que não era meu, ou não paguei dívidas que podia pagar.','Retenção do alheio','depende'],
  ['Fraudei ou enganei no trabalho, nos impostos ou nos negócios.','Fraude','depende'],
  ['Danifiquei de propósito bens de outros.','Dano ao bem alheio','depende'],
  ['Invejei os bens ou o sucesso dos outros.','Inveja / cobiça','depende'],
  ['Fui avarento ou indiferente aos pobres.','Avareza','leve']]],
 ['8º mandamento','Não levantar falso testemunho',[
  ['Menti.','Mentira','leve'],
  ['Disse algo falso sobre alguém que prejudicou sua reputação.','Calúnia','grave'],
  ['Revelei defeitos ou pecados reais de outros sem necessidade.','Difamação / maledicência','depende'],
  ['Fiz fofoca ou julguei os outros sem fundamento.','Fofoca / juízo temerário','leve'],
  ['Revelei um segredo que me foi confiado.','Quebra de segredo','depende']]],
 ['Mandamentos da Igreja','Preceitos',[
  ['Tendo pecado grave, passei mais de um ano sem me confessar.','Descumprimento da confissão anual','grave'],
  ['Não comunguei no tempo da Páscoa.','Descumprimento do preceito pascal','grave'],
  ['Não guardei jejum e abstinência na Quarta-feira de Cinzas ou na Sexta-feira Santa.','Descumprimento do jejum de preceito','grave'],
  ['Podendo, não ajudei a Igreja em suas necessidades.','Omissão no sustento da Igreja','leve']]],
 ['Vícios capitais','E deveres do estado de vida',[
  ['Fui orgulhoso, vaidoso ou desprezei os outros.','Soberba / vaidade','depende'],
  ['Fui preguiçoso nos deveres ou na vida espiritual.','Preguiça / acídia','leve'],
  ['Perdi tempo de forma desordenada (telas, redes, jogos), deixando deveres de lado.','Negligência dos deveres','leve']]]
];

D.planos={
 ev:['Evangelhos',[['Mt',28,'Mateus'],['Mc',16,'Marcos'],['Lc',24,'Lucas'],['Jo',21,'João']]],
 nt:['Novo Testamento',[['Mt',28,'Mateus'],['Mc',16,'Marcos'],['Lc',24,'Lucas'],['Jo',21,'João'],['At',28,'Atos'],['Rm',16,'Romanos'],['1Cor',16,'1 Coríntios'],['2Cor',13,'2 Coríntios'],['Gl',6,'Gálatas'],['Ef',6,'Efésios'],['Fl',4,'Filipenses'],['Cl',4,'Colossenses'],['1Ts',5,'1 Tessalonicenses'],['2Ts',3,'2 Tessalonicenses'],['1Tm',6,'1 Timóteo'],['2Tm',4,'2 Timóteo'],['Tt',3,'Tito'],['Fm',1,'Filêmon'],['Hb',13,'Hebreus'],['Tg',5,'Tiago'],['1Pd',5,'1 Pedro'],['2Pd',3,'2 Pedro'],['1Jo',5,'1 João'],['2Jo',1,'2 João'],['3Jo',1,'3 João'],['Jd',1,'Judas'],['Ap',22,'Apocalipse']]],
 sl:['Salmos',[['Sl',150,'Salmos']]],
 sab:['Sabedoria',[['Pr',31,'Provérbios'],['Ecl',12,'Eclesiastes'],['Sb',19,'Sabedoria'],['Eclo',51,'Eclesiástico']]]
};

D.canais=[
 ['Fé e espiritualidade',[['Padre Paulo Ricardo','Formação doutrinária, sacramentos, vida dos santos.','PT'],['Frei Gilson','Terço e oração ao vivo de madrugada.','PT'],['Canção Nova','Missas, pregações e formação.','PT'],['Ascension Presents','Padre Mike Schmitz: vídeos curtos e diretos.','EN']]],
 ['Apologética',[['The Counsel of Trent','Trent Horn: defesa da fé e respostas a objeções.','EN'],['Catholic Answers','Perguntas difíceis sobre a fé.','EN'],['Pints With Aquinas','Matt Fradd: fé, filosofia e moral.','EN'],['Bishop Robert Barron','Fé, cultura e razão (Word on Fire).','EN']]],
 ['Filosofia',[['Thomistic Institute','Palestras sobre Santo Tomás e filosofia.','EN'],['Casa do Saber','Aulas de filosofia e humanidades.','PT'],['Clóvis de Barros Filho','Ética e filosofia acessíveis.','PT'],['Mario Sergio Cortella','Filosofia aplicada ao cotidiano.','PT']]],
 ['Outros temas',[['Ciência Todo Dia','Física, astronomia e grandes perguntas.','PT'],['Nerdologia','Ciência e história bem pesquisadas.','PT'],['Buenas Ideias','Eduardo Bueno e a história do Brasil.','PT'],['Kurzgesagt','Animações sobre ciência e existência.','EN']]]
];
D.grav={grave:'Matéria grave',depende:'Pode ser grave',leve:'Leve'};
})(window.AB);
(function(D){
D.PR.eterno=['Eterno Pai','Eterno Pai, eu vos ofereço o Corpo e Sangue, Alma e Divindade de vosso diletíssimo Filho, Nosso Senhor Jesus Cristo, em expiação dos nossos pecados e dos do mundo inteiro.'];
D.PR.paixao=['Pela sua dolorosa Paixão','Pela sua dolorosa Paixão, tende misericórdia de nós e do mundo inteiro.'];
D.PR.deussanto=['Deus Santo (3 vezes)','Deus Santo, Deus Forte, Deus Imortal, tende piedade de nós e do mundo inteiro.'];
D.PR.confio=['Jesus, eu confio em vós','Jesus, eu confio em vós.'];
D.PR.jose1=['Conta grande','Meu glorioso São José, nas vossas maiores aflições e tribulações, não vos valeu o anjo do Senhor? Valei-me, São José!'];
D.PR.jose2=['Contas pequenas','Valei-me, São José.'];
D.PR.josep=['Oração ao Patriarca','Glorioso Patriarca São José, cujo poder consegue tornar possíveis as coisas impossíveis, vinde em minha ajuda nestes momentos de angústia e dificuldade. Tomai sob a vossa proteção as situações tão graves e difíceis que Vos confio, para que obtenham uma solução feliz. Meu amado Pai, toda a minha confiança está colocada em Vós. Que não se diga que eu Vos invoquei em vão, e dado que tudo podeis junto de Jesus e Maria, mostrai-me que a vossa bondade é tão grande como o vosso poder. Amém.'];
D.PR.josesalve=['Salve, guardião do Redentor','Salve, guardião do Redentor e esposo da Virgem Maria! A vós, Deus confiou o seu Filho; em vós, Maria depositou a sua confiança; convosco, Cristo tornou-Se homem. Ó Bem-aventurado José, mostrai-vos pai também para nós e guiai-nos no caminho da vida. Alcançai-nos graça, misericórdia e coragem, e defendei-nos de todo o mal. Amém.'];
D.PR.adoramos=['Antes de cada estação','V. Nós vos adoramos, Santíssimo Senhor Jesus Cristo, e vos bendizemos.\nR. Porque pela vossa santa cruz remistes o mundo.'];
D.via=[
 ['Jesus é condenado à morte','O inocente aceita a sentença injusta. Onde eu julgo e condeno os outros com pressa?'],
 ['Jesus carrega a cruz','Ele abraça o peso que não era seu. Que cruz do meu dia posso carregar com amor?'],
 ['Jesus cai pela primeira vez','A fraqueza não o faz desistir. Levanto-me de novo depois das minhas quedas?'],
 ['Jesus encontra sua Mãe','Maria não foge da dor do Filho. Quem precisa da minha presença silenciosa?'],
 ['Simão Cireneu ajuda Jesus','Um desconhecido divide o peso. A quem posso ajudar hoje sem ser pedido?'],
 ['Verônica enxuga o rosto de Jesus','Um gesto pequeno de coragem e ternura. Que gesto simples posso oferecer?'],
 ['Jesus cai pela segunda vez','A queda se repete, e ele se levanta outra vez. Confio na misericórdia quando volto a cair?'],
 ['Jesus consola as mulheres de Jerusalém','Mesmo ferido, ele pensa nos outros. Minha dor me fecha ou me abre?'],
 ['Jesus cai pela terceira vez','No limite das forças, ele continua. Persevero quando ninguém vê?'],
 ['Jesus é despojado de suas vestes','Tiram-lhe tudo, menos o amor. Do que preciso me desapegar?'],
 ['Jesus é pregado na cruz','Ele perdoa enquanto o ferem. Quem eu ainda não perdoei?'],
 ['Jesus morre na cruz','“Está consumado.” Tudo foi entregue por mim. Fico em silêncio diante dele.'],
 ['Jesus é descido da cruz','Maria recebe o Filho nos braços. Entrego a ela as minhas perdas.'],
 ['Jesus é sepultado','O silêncio do sepulcro guarda a esperança da Páscoa. O que espero de Deus?']
];
D.lit={roxo:'#5b2a86',rosa:'#d27b9b',branco:'#e6d39a',verde:'#2f7a46',vermelho:'#b3262f'};
})(window.AB);
(function(D){
const BR='#6b4a2f',BLK='#2c2628',WH='#f1ece2',BLUE='#2f5fb0',LB='#86b9e3',RED='#b3262f',GRN='#4f7d48',GOLD='#e3b33c',CREAM='#efe6d2',PUR='#5b3a7a';
const fr={robe:BR,belt:WH,cord:1,hair:'tonsura',hood:1},nun={veil:BLK,wimple:1};
[
 ['goretti','Santa Maria Goretti','Virgem e mártir, padroeira dos jovens','07-06','s',{hair:'longo',hc:'#4a2c18',robe:WH,manto:LB,items:['lirio']},'Menina italiana que perdoou seu agressor antes de morrer, aos 11 anos.'],
 ['sales','São Francisco de Sales','Doutor da Igreja, padroeiro dos escritores','01-24','s',{head:'mitra',hair:'calvo',hc:'#5a3a22',beard:'#5a3a22',robe:PUR,manto:WH,trim:GOLD,items:['coracao','livro']},'Bispo de Genebra, autor de Filoteia, mestre da mansidão.'],
 ['jeronimo','São Jerônimo','Doutor da Igreja, tradutor da Bíblia','09-30','s',{hair:'calvo',hc:'#d0d0d0',beard:'#e2e2e2',longBeard:1,robe:RED,items:['livro','pena']},'Traduziu a Bíblia para o latim: a Vulgata.'],
 ['ambrosio','Santo Ambrósio','Doutor da Igreja, bispo de Milão','12-07','s',{head:'mitra',hair:'calvo',hc:'#8a6a4a',beard:'#8a6a4a',robe:WH,manto:RED,trim:GOLD,items:['colmeia','cajado']},'Pregador que batizou Santo Agostinho.'],
 ['bernardo','São Bernardo de Claraval','Doutor da Igreja, cantor de Maria','08-20','s',{hair:'tonsura',hc:'#c9a26a',robe:WH,hood:1,items:['livro','cajado']},'Monge cisterciense, chamado Doutor Melífluo pela doçura das palavras.'],
 ['joana','Santa Joana d\'Arc','Padroeira da França','05-30','s',{hair:'curto',hc:'#7a4a22',robe:'#9aa3ad',manto:BLUE,belt:GOLD,items:['estandarte','espada']},'Jovem camponesa que obedeceu ao chamado de Deus e morreu fiel.'],
 ['ines','Santa Inês','Virgem e mártir romana','01-21','s',{hair:'longo',hc:'#c9902a',robe:WH,manto:RED,items:['cordeiro','palma']},'Mártir adolescente de Roma; seu nome lembra o cordeiro.'],
 ['cecilia','Santa Cecília','Padroeira dos músicos','11-22','s',{hair:'longo',hc:'#6b3b1c',robe:'#c94b5c',manto:GOLD,head:'coroa_rosas',items:['harpa']},'Mártir romana; cantava a Deus em seu coração.'],
 ['ana','Sant\'Ana e São Joaquim','Avós de Jesus, padroeiros dos avós','07-26','s',{veil:'#c48a3a',robe:GRN,items:['menino'],childc:'#f2c2cf'},'Pais da Virgem Maria, modelo das famílias.'],
 ['lucas','São Lucas','Evangelista, padroeiro dos médicos','10-18','s',{hair:'curto',beard:'#5a3a22',robe:RED,manto:GRN,items:['livro','pena']},'Médico, escreveu o Evangelho e os Atos dos Apóstolos.'],
 ['marcos','São Marcos','Evangelista','04-25','s',{hair:'curto',hc:'#2a2420',beard:'#2a2420',robe:BLUE,manto:RED,items:['livro']},'Autor do Evangelho mais antigo, discípulo de Pedro.'],
 ['mateus','São Mateus','Apóstolo e evangelista','09-21','s',{hair:'calvo',hc:'#7a6a5a',beard:'#9a8a7a',robe:GRN,manto:GOLD,items:['livro','pena']},'Cobrador de impostos que deixou tudo para seguir Jesus.'],
 ['joaoev','São João Evangelista','Discípulo amado','12-27','s',{hair:'longo',hc:'#9a5a22',robe:GRN,manto:RED,items:['calice']},'Recebeu Maria como mãe aos pés da cruz.'],
 ['tiago','São Tiago Maior','Apóstolo, padroeiro dos peregrinos','07-25','s',{hair:'longo',beard:'#5a3a22',robe:'#9a7a4a',manto:BLUE,items:['concha','cajado_pastor']},'Primeiro apóstolo mártir; Santiago de Compostela guarda sua memória.'],
 ['andre','Santo André','Apóstolo, irmão de Pedro','11-30','s',{hair:'calvo',hc:'#d0d0d0',beard:'#e2e2e2',longBeard:1,robe:GRN,manto:'#c48a3a',items:['cruz_x']},'Pescador que levou o irmão Pedro até Jesus.'],
 ['rafael','São Rafael Arcanjo','Arcanjo da cura e do caminho','09-29','s',{hair:'curto',hc:'#c9902a',robe:GRN,belt:GOLD,items:['asas','peixe','cajado_pastor']},'Acompanhou e curou Tobias: "Deus cura".'],
 ['gabriel','São Gabriel Arcanjo','Arcanjo da Anunciação','09-29','s',{hair:'longo',hc:'#c9902a',robe:WH,manto:LB,items:['asas','lirio']},'Anunciou a Maria que seria a Mãe do Salvador.'],
 ['anjo','Santo Anjo da Guarda','Protetor de cada um de nós','10-02','s',{hair:'curto',hc:'#e0b050',robe:LB,belt:GOLD,items:['asas']},'Cada fiel tem um anjo que o guarda e guia.'],
 ['lourenco','São Lourenço','Diácono e mártir','08-10','s',{hair:'curto',robe:RED,manto:GOLD,items:['grelha','palma']},'Diácono de Roma que chamou os pobres de tesouros da Igreja.'],
 ['estevao','Santo Estêvão','Primeiro mártir','12-26','s',{hair:'curto',robe:RED,manto:WH,items:['pedras','palma']},'Diácono que morreu perdoando quem o apedrejava.'],
 ['martinho','São Martinho de Lima','Irmão dos pobres, da humildade','11-03','s',{...fr,skin:'e',hair:'curto',hc:'#1a1412',robe:WH,manto:BLK,items:['vassoura']},'Irmão dominicano mestiço do Peru, servo dos doentes.'],
 ['rosa','Santa Rosa de Lima','Padroeira da América Latina','08-23','s',{...nun,robe:WH,manto:BLK,head:'coroa_rosas',items:['menino']},'Primeira santa das Américas, mística de Lima.'],
 ['juandiego','São Juan Diego','Vidente de Guadalupe','12-09','s',{skin:'m',hair:'curto',hc:'#1a1412',robe:'#c9b48a',items:['tilma','rosas']},'Indígena mexicano a quem Nossa Senhora de Guadalupe apareceu.'],
 ['bernadete','Santa Bernadete','Vidente de Lourdes','04-16','s',{veil:'#2c2628',robe:'#5a4a3a',items:['terco']},'Menina pobre a quem a Imaculada apareceu em Lourdes.'],
 ['pastorinhos','Santos Francisco e Jacinta','Pastorinhos de Fátima','02-20','s',{hair:'curto',hc:'#3a2616',robe:'#c48a3a',items:['terco','cajado_pastor']},'Irmãos que viram Nossa Senhora em Fátima e ofereceram tudo por amor.'],
 ['gianna','Santa Gianna Beretta Molla','Médica, esposa e mãe','04-28','s',{hair:'coque',hc:'#3a2616',robe:'#4a7a9a',pants:null,items:['menino']},'Médica italiana que deu a vida pela filha.'],
 ['frassati','São Pier Giorgio Frassati','Jovem alpinista da caridade','07-04','s',{hair:'curto',hc:'#1a1412',robe:'#3a4a3a',pants:'#5a4a3a',items:['cajado_pastor']},'Jovem de Turim, apaixonado por Deus, pelos pobres e pelas montanhas; canonizado em 2025.'],
 ['edith','Santa Teresa Benedita da Cruz','Edith Stein, filósofa e mártir','08-09','s',{...nun,robe:BR,manto:CREAM,items:['livro','cruz']},'Filósofa judia convertida, carmelita morta em Auschwitz.'],
 ['josemaria','São Josemaria Escrivá','Santidade no trabalho comum','06-26','s',{hair:'curto',hc:'#2a2420',robe:BLK,collar:WH,items:['livro']},'Fundador do Opus Dei: santificar a vida comum.'],
 ['bakhita','Santa Josefina Bakhita','Padroeira das vítimas de tráfico','02-08','s',{skin:'e',...nun,robe:BLK,items:['crucifixo']},'Ex-escravizada sudanesa que se tornou religiosa canossiana.'],
 ['charbel','São Charbel','Monge eremita do Líbano','07-24','s',{hair:'calvo',hc:'#d0d0d0',beard:'#e8e8e8',longBeard:1,robe:BLK,hood:1,items:['crucifixo']},'Monge maronita de oração e silêncio.'],
 ['nicolau','São Nicolau','Bispo da caridade escondida','12-06','s',{head:'mitra',hair:'calvo',hc:'#e0e0e0',beard:'#f0f0f0',longBeard:1,robe:WH,manto:RED,trim:GOLD,items:['bolsa','cajado']},'Bispo de Mira que ajudava os pobres em segredo.'],
 ['benedito','São Benedito','Padroeiro dos cozinheiros','10-05','s',{...fr,skin:'e',hc:'#1a1412',items:['pao']},'Frade franciscano filho de africanos escravizados, cozinheiro e conselheiro.'],
 ['edwiges','Santa Edwiges','Padroeira dos endividados','10-16','s',{veil:WH,wimple:1,robe:'#6b2a3a',manto:GOLD,head:'coroa',items:['livro']},'Duquesa da Silésia que serviu os pobres e os presos.'],
 ['catalexandria','Santa Catarina de Alexandria','Padroeira dos filósofos e estudantes','11-25','s',{hair:'longo',hc:'#9a5a22',robe:RED,manto:BLUE,head:'coroa',items:['roda','palma']},'Jovem sábia que defendeu a fé diante dos filósofos.'],
 ['cupertino','São José de Cupertino','Padroeiro dos estudantes e dos exames','09-18','s',{...fr,levita:1,items:[]},'Frade de pouca instrução que confiava tudo a Deus.'],
 ['gonzaga','São Luís Gonzaga','Padroeiro da juventude','06-21','s',{hair:'curto',hc:'#3a2616',robe:BLK,manto:WH,items:['lirio','crucifixo']},'Jovem jesuíta que morreu servindo doentes da peste.'],
 ['joaocruz','São João da Cruz','Doutor místico, poeta da noite escura','12-14','s',{hair:'tonsura',hc:'#2a2420',robe:BR,manto:CREAM,hood:1,items:['cruz','livro']},'Frade carmelita espanhol que reformou o Carmelo com Santa Teresa.'],
 ['pilar','Nossa Senhora do Pilar','Padroeira da Espanha e da Hispanidade','10-12','m',{robe:WH,manto:'#4a7ac0',mhead:1,trim:GOLD,head:'coroa',items:['menino','torre']},'Segundo a tradição, apareceu ao apóstolo Tiago em Saragoça, sobre um pilar.'],
 ['isidro','Santo Isidro Lavrador','Padroeiro de Madri e dos agricultores','05-15','s',{hair:'curto',hc:'#3a2616',beard:'#3a2616',robe:'#7a6a4a',belt:BR,items:['enxada']},'Camponês madrilenho que rezava enquanto trabalhava a terra.'],
 ['isidoro','Santo Isidoro de Sevilha','Doutor da Igreja, padroeiro da internet','04-04','s',{head:'mitra',hair:'calvo',hc:'#d0d0d0',beard:'#e0e0e0',robe:WH,manto:'#6b2a3a',trim:GOLD,items:['livro','cajado']},'Bispo e sábio que reuniu o saber de seu tempo nas Etimologias.'],
 ['joaoavila','São João de Ávila','Doutor da Igreja, apóstolo da Andaluzia','05-10','s',{hair:'calvo',hc:'#2a2420',beard:'#3a2a22',robe:BLK,collar:WH,items:['livro','crucifixo']},'Sacerdote pregador e mestre de santos na Espanha do século XVI.'],
 ['camilo','São Camilo de Lélis','Padroeiro dos doentes e dos enfermeiros','07-14','s',{hair:'curto',hc:'#2a2420',beard:'#2a2420',robe:BLK,items:['cruz']},'Ex-soldado convertido que fundou uma ordem para cuidar dos doentes.'],
 ['filipeneri','São Filipe Néri','O santo da alegria','05-26','s',{hair:'calvo',hc:'#e0e0e0',beard:'#f0f0f0',robe:BLK,manto:RED,items:['lirio']},'Padre de Roma que conquistava os jovens com bom humor e oração.'],
 ['borromeu','São Carlos Borromeu','Padroeiro dos seminaristas e catequistas','11-04','s',{head:'mitra',hair:'calvo',hc:'#3a2a22',robe:RED,manto:RED,trim:GOLD,items:['cajado','crucifixo']},'Arcebispo de Milão que aplicou o Concílio de Trento e serviu na peste.'],
 ['claver','São Pedro Claver','Padroeiro dos escravizados e da Colômbia','09-09','s',{hair:'tonsura',hc:'#2a2420',robe:BLK,items:['crucifixo','pao']},'Jesuíta espanhol que serviu os africanos escravizados em Cartagena.'],
 ['damiao','São Damião de Molokai','Apóstolo dos leprosos','05-10','s',{hair:'curto',hc:'#2a2420',beard:'#2a2420',robe:BLK,items:['cruz']},'Padre belga que viveu e morreu com os doentes de lepra no Havaí.'],
 ['patricio','São Patrício','Padroeiro da Irlanda','03-17','s',{head:'mitra',hair:'calvo',hc:'#d0d0d0',beard:'#e0e0e0',longBeard:1,robe:GRN,manto:WH,trim:GOLD,items:['trevo','cajado']},'Ex-escravo que voltou à Irlanda como bispo e a evangelizou.'],
 ['isabelhung','Santa Isabel da Hungria','Padroeira das obras de caridade','11-17','s',{veil:WH,wimple:1,robe:'#6b4a8a',manto:GOLD,head:'coroa',items:['pao','rosas']},'Princesa que gastou a vida e a fortuna com os pobres e os doentes.'],
 ['isabelport','Santa Isabel de Portugal','A Rainha Santa, pacificadora','07-04','s',{veil:WH,wimple:1,robe:'#a33a4a',manto:'#1f3f8a',head:'coroa',items:['rosas']},'Rainha que reconciliou reis e famílias e cuidou dos pobres.'],
 ['bras','São Brás','Padroeiro dos males da garganta','02-03','s',{head:'mitra',hair:'calvo',hc:'#d0d0d0',beard:'#e8e8e8',longBeard:1,robe:WH,manto:RED,trim:GOLD,items:['velas','palma']},'Bispo e mártir da Armênia; no seu dia se faz a bênção da garganta.'],
 ['marta','Santa Marta','Padroeira dos que servem e acolhem','07-29','s',{veil:'#7a5a32',robe:'#c9a24a',manto:GRN,items:['chaves']},'Irmã de Maria e Lázaro, amiga de Jesus, que o recebia em casa em Betânia.'],
 ['piox','São Pio X','Papa da Eucaristia e do catecismo','08-21','s',{head:'solideu',hair:'curto',hc:'#e0e0e0',robe:WH,manto:RED,trim:GOLD,items:['cruz_papal','livro']},'Papa que aproximou as crianças da comunhão e deu o Catecismo Maior.'],
 ['joaoxxiii','São João XXIII','O Papa bom','10-11','s',{head:'solideu',hair:'calvo',hc:'#d0d0d0',skin:'c',robe:WH,manto:RED,trim:GOLD,items:['cruz_papal']},'Papa camponês e bondoso que convocou o Concílio Vaticano II.'],
 ['gregorio','São Gregório Magno','Doutor da Igreja, Papa','09-03','s',{head:'mitra',hair:'calvo',hc:'#3a2a22',robe:WH,manto:'#e3d6b0',trim:GOLD,items:['passaro','cruz_papal']},'Papa que reformou a liturgia, enviou missionários e cuidou dos pobres de Roma.'],
 ['crisostomo','São João Crisóstomo','Doutor da Igreja, "boca de ouro"','09-13','s',{hair:'calvo',hc:'#3a2a22',beard:'#3a2a22',longBeard:1,robe:WH,manto:BLK,trim:GOLD,items:['livro','colmeia']},'Pregador de Antioquia e bispo de Constantinopla, exilado por defender a verdade.'],
 ['cunhau','Santos Mártires de Cunhaú e Uruaçu','Protomártires do Brasil','10-03','s',{hair:'curto',hc:'#2a2420',robe:'#7a6a4a',items:['ostensorio','palma']},'Trinta fiéis do Rio Grande do Norte mortos em 1645 por não renunciarem à fé.'],
 ['anselmo','Santo Anselmo','Doutor da Igreja, pai da escolástica','04-21','s',{head:'mitra',hair:'calvo',hc:'#d0d0d0',robe:BLK,manto:WH,trim:GOLD,items:['livro','cajado']},'Monge beneditino e arcebispo de Cantuária que uniu fé e razão.'],
 ['boaventura','São Boaventura','Doutor seráfico','07-15','s',{...fr,manto:RED,items:['livro','cruz']},'Franciscano, teólogo e cardeal, que falava de Deus com o coração.'],
 ['belarmino','São Roberto Belarmino','Doutor da Igreja, mestre da catequese','09-17','s',{hair:'calvo',hc:'#3a2a22',beard:'#3a2a22',robe:RED,manto:RED,items:['livro']},'Jesuíta e cardeal que defendeu a fé com clareza e escreveu catecismos.'],
 ['hildegarda','Santa Hildegarda de Bingen','Doutora da Igreja, a sibila do Reno','09-17','s',{...nun,robe:BLK,manto:WH,items:['pena','livro']},'Abadessa beneditina, mística, compositora e estudiosa da natureza.'],
 ['savio','São Domingos Sávio','Padroeiro dos jovens e das grávidas','05-06','s',{hair:'curto',hc:'#3a2616',robe:'#3a4a6a',pants:'#3a3a3a',items:['lirio']},'Aluno de Dom Bosco que fez da vida comum um caminho de santidade, aos 14 anos.'],
 ['tarcisio','São Tarcísio','Padroeiro dos coroinhas','08-15','s',{hair:'curto',hc:'#3a2616',robe:WH,manto:RED,items:['ostensorio','palma']},'Menino de Roma morto por proteger a Eucaristia que levava aos presos.'],
 ['joselito','São José Sánchez del Río','Mártir adolescente do México','02-10','s',{skin:'m',hair:'curto',hc:'#1a1412',robe:'#c9b48a',pants:'#5a4a3a',items:['palma','cruz']},'Cristero de 14 anos que morreu gritando sua fé em Cristo Rei.'],
 ['moscati','São José Moscati','O médico santo','11-16','s',{hair:'curto',hc:'#2a2420',beard:'#2a2420',robe:BLK,collar:WH,items:['livro']},'Médico de Nápoles que tratava os pobres de graça e via Cristo nos doentes.'],
 ['martinhotours','São Martinho de Tours','Padroeiro dos soldados e dos pobres','11-11','s',{head:'mitra',hair:'calvo',hc:'#d0d0d0',robe:WH,manto:RED,trim:GOLD,items:['espada','cajado']},'Soldado que dividiu o manto com um pobre e depois foi bispo de Tours.'],
 ['margarida','Santa Margarida Maria Alacoque','Apóstola do Sagrado Coração','10-16','s',{...nun,robe:BLK,items:['coracao']},'Religiosa da Visitação a quem Jesus mostrou o seu Coração.']
].forEach(([id,n,d,f,g,s,bio])=>D.santos.push({id,n,d,f,g,s,bio}));
})(window.AB);
(function(D){
/* id: [grupos, padroeiro de, virtude, peça a intercessão para, fala, fonte] — grupos: m Maria, a anjos, ap apóstolos e evangelistas, d doutores, mt mártires, br Brasil, j jovens */
const X={
 joaocruz:['d','dos místicos e dos poetas','desapego','passar pelas noites escuras com fé','Ao entardecer desta vida, seremos julgados sobre o amor.','Ditos de luz e amor, citado no Catecismo, 1022'],
 pilar:['m','da Espanha e da Hispanidade','firmeza na fé','perseverar na fé e a unidade da família'],
 isidro:['','de Madri e dos agricultores','trabalho oferecido','o trabalho, a colheita e o pão de cada dia'],
 isidoro:['d','da internet e dos estudantes','sabedoria','os estudos e o bom uso da internet'],
 joaoavila:['d','do clero espanhol','zelo','os padres e as vocações'],
 camilo:['','dos doentes, dos hospitais e dos enfermeiros','misericórdia','os doentes e quem cuida deles'],
 filipeneri:['','dos educadores e dos humoristas','alegria','a alegria verdadeira e a humildade'],
 borromeu:['','dos seminaristas e dos catequistas','zelo pastoral','os seminaristas e os bispos'],
 claver:['','dos escravizados e da Colômbia','caridade','os que vivem em escravidão e os imigrantes','Pedro Claver, servo dos africanos para sempre.','assinatura da profissão solene, 1622 (tradução livre)'],
 damiao:['','dos leprosos e dos excluídos','entrega','os doentes abandonados e os que cuidam deles'],
 patricio:['','da Irlanda','coragem missionária','a fé dos que estão longe de Deus','Cristo comigo, Cristo diante de mim, Cristo atrás de mim.','Couraça de São Patrício (atribuída)'],
 isabelhung:['','das obras de caridade e dos padeiros','generosidade','os pobres e os famintos'],
 isabelport:['','de Coimbra e dos pacificadores','paz','a paz nas famílias e entre as pessoas'],
 bras:['mt','dos males da garganta','fortaleza','a saúde da garganta e dos que falam em público'],
 marta:['','das donas de casa e dos que servem','hospitalidade','acolher bem e servir sem perder a paz'],
 piox:['','dos catequistas e das primeiras comunhões','simplicidade','as crianças e a fé bem ensinada','Restaurar todas as coisas em Cristo.','lema pontifício, Ef 1,10'],
 joaoxxiii:['','dos delegados pontifícios e do Concílio','bondade','a paz e a unidade dos cristãos','Obediência e paz.','lema episcopal'],
 gregorio:['d','dos músicos e dos cantores','serviço','a Igreja e o Papa'],
 crisostomo:['d','dos pregadores','eloquência','falar de Deus com verdade e coragem'],
 cunhau:['mt br','do Rio Grande do Norte','fidelidade','firmeza na fé e amor à Eucaristia','Louvado seja o Santíssimo Sacramento.','São Mateus Moreira, no martírio (1645), segundo a tradição'],
 anselmo:['d','dos teólogos','busca da verdade','entender melhor o que se crê','Não procuro entender para crer, mas creio para entender.','Proslógio, 1 (tradução livre)'],
 boaventura:['d','dos teólogos franciscanos','amor a Deus','unir estudo e oração'],
 belarmino:['d','dos catequistas e dos canonistas','clareza','responder com caridade a quem duvida da fé'],
 hildegarda:['d','dos músicos e dos naturalistas','sabedoria','a criatividade posta a serviço de Deus'],
 savio:['j','dos jovens, dos coroinhas e das grávidas','pureza','os jovens e as mães que esperam um filho','Antes morrer que pecar.','propósitos da primeira comunhão, 1849 (tradução livre)'],
 tarcisio:['j mt','dos coroinhas','amor à Eucaristia','os coroinhas e o respeito à Eucaristia'],
 joselito:['j mt','dos jovens cristeros','coragem','os jovens perseguidos pela fé','Viva Cristo Rei!','no martírio, 1928'],
 moscati:['','dos médicos e dos anestesistas','caridade profissional','os médicos e os doentes'],
 martinhotours:['','dos soldados, dos pobres e da França','partilha','repartir o que se tem com quem precisa','Senhor, se ainda sou necessário ao teu povo, não recuso o trabalho.','relato de Sulpício Severo, Carta 3 (tradução livre)'],
 margarida:['','dos devotos do Sagrado Coração','reparação','amar o Coração de Jesus e consolá-lo'],
 aparecida:['m br','do Brasil','humildade','a família, o Brasil e as necessidades do dia a dia'],
 fatima:['m','de Portugal e dos que rezam o terço','penitência','a conversão dos pecadores e a paz','Rezem o terço todos os dias.','Fátima, 1917'],
 gracas:['m','dos que trazem a Medalha Milagrosa','confiança','graças difíceis e proteção','Ó Maria concebida sem pecado, rogai por nós que recorremos a vós.','inscrição da Medalha'],
 lourdes:['m','dos doentes','pureza','a cura dos doentes','Eu sou a Imaculada Conceição.','Lourdes, 1858'],
 guadalupe:['m','das Américas e dos nascituros','ternura','as mães, os bebês e a vida','Não estou eu aqui, que sou tua mãe?','Nican Mopohua'],
 dores:['m','dos que sofrem','fortaleza','consolo no luto e na dor'],
 carmo:['m','dos carmelitas e das almas do purgatório','oração','as almas e uma boa morte'],
 rosario:['m','do rosário','perseverança','a família rezar unida'],
 socorro:['m','das mães e dos aflitos','confiança','socorro em qualquer necessidade urgente'],
 nos:['m','dos problemas sem solução','paciência','desatar os nós da vida, do casamento e da família'],
 imaculada:['m','do Brasil e dos Estados Unidos','pureza','a pureza de coração','Faça-se em mim segundo a tua palavra.','Lc 1,38'],
 jose:['','da Igreja, das famílias e dos trabalhadores','obediência silenciosa','trabalho, casa própria e uma boa morte'],
 antonio:['d','dos pobres, dos casais e das coisas perdidas','pregação humilde','achar o que se perdeu e um bom casamento','Cessem as palavras, falem as obras.','Sermões (tradução livre)'],
 francisco:['','da ecologia e da Itália','pobreza','paz e amor à criação','Louvado sejas, meu Senhor, com todas as tuas criaturas.','Cântico das Criaturas (tradução livre)'],
 clara:['','da televisão e dos que têm problemas nos olhos','contemplação','uma vida de oração simples','Olha, considera, contempla.','Carta a Inês de Praga (tradução livre)'],
 pio:['','dos voluntários e dos que sofrem','paciência','aceitar as cruzes com fé','Reze, espere e não se preocupe.','conselho frequente'],
 rita:['','das causas impossíveis e dos casamentos difíceis','perdão','causas impossíveis e paz no lar'],
 teresinha:['d','das missões e dos missionários','pequeno caminho','confiança infantil em Deus','Minha vocação é o amor!','História de uma Alma (tradução livre)'],
 teresa:['d','dos escritores e dos que rezam','determinação','perseverar na oração','Nada te perturbe, nada te espante; tudo passa, Deus não muda. A paciência tudo alcança; quem a Deus tem nada lhe falta: só Deus basta.','poema (tradução livre)'],
 calcuta:['','dos missionários da caridade','caridade','servir os mais pobres','Não podemos fazer grandes coisas, apenas pequenas coisas com grande amor.','frase atribuída'],
 faustina:['','da Divina Misericórdia','confiança','misericórdia para si e para o mundo','Jesus, eu confio em vós.','Diário'],
 dulce:['br','dos pobres da Bahia','serviço','os doentes e os abandonados'],
 paulina:['br','dos diabéticos','humildade','os doentes e as obras de caridade'],
 luzia:['mt','da visão e dos oftalmologistas','pureza','problemas de visão'],
 barbara:['mt','contra raios e tempestades','coragem','proteção em tempestades e perigos'],
 catarina:['d','da Itália e da Europa','zelo','coragem para dizer a verdade','Se fordes o que deveis ser, poreis fogo em toda a Itália.','Carta 368, a Estêvão Maconi (tradução livre)'],
 monica:['','das mães e das esposas','perseverança','a conversão dos filhos','Enterrai este corpo em qualquer lugar; só vos peço que vos lembreis de mim no altar do Senhor.','Confissões, IX (tradução livre)'],
 madalena:['','dos convertidos','amor arrependido','uma conversão verdadeira','Vi o Senhor!','Jo 20,18'],
 agostinho:['d','dos teólogos e dos que buscam a verdade','busca da verdade','a conversão e a inteligência da fé','Fizeste-nos para ti, e inquieto está o nosso coração enquanto não repousa em ti.','Confissões, I, 1 (tradução livre)'],
 tomas:['d','dos estudantes, das escolas e dos filósofos','sabedoria','os estudos e a clareza de pensamento','Nada senão a ti, Senhor.','segundo Guilherme de Tocco, seu biógrafo (tradução livre)'],
 afonso:['d','dos confessores e dos moralistas','oração','perseverança na oração','Quem reza se salva; quem não reza se condena.','O grande meio da oração (tradução livre)'],
 inacio:['','dos retiros e dos soldados','discernimento','escolher bem os caminhos da vida','Tudo para a maior glória de Deus.','lema'],
 xavier:['','das missões','zelo apostólico','os missionários e os que estão longe'],
 bento:['','da Europa e contra o mal','equilíbrio','proteção contra o mal e ordem na vida','Ora e trabalha.','lema beneditino'],
 domingos:['','dos astrônomos e pregadores','pregação','firmeza na fé e devoção ao rosário'],
 vicente:['','das obras de caridade','caridade prática','servir os pobres','A caridade é inventiva até o infinito.','frase atribuída'],
 bosco:['j','dos jovens, estudantes e editores','alegria','a educação dos jovens','Basta que sejais jovens para que eu vos ame muito.','O jovem instruído (Il giovane provveduto), 1847, aos jovens (tradução livre)'],
 vianney:['','dos padres e dos párocos','paciência no confessionário','os padres e as vocações','O sacerdócio é o amor do Coração de Jesus.','Catecismo, 1589'],
 jpii:['j','das famílias e da Jornada Mundial da Juventude','coragem','as famílias e os jovens','Não tenhais medo! Abri, ou melhor, escancarai as portas a Cristo!','homilia, 1978'],
 acutis:['j','da internet e dos jovens','amor à Eucaristia','usar a internet para o bem','A Eucaristia é a minha autoestrada para o Céu.','dito de Carlo Acutis, guardado pela família (tradução livre)'],
 kolbe:['mt','dos jornalistas, presos e famílias','entrega total','coragem de dar a vida pelos outros','Só o amor é criativo.','a um companheiro de prisão em Auschwitz, 1941, segundo testemunhas (tradução livre)'],
 joaobatista:['mt','dos batizados','humildade','preparar o coração para Cristo','É preciso que ele cresça e eu diminua.','Jo 3,30'],
 pedro:['ap','dos papas e dos pescadores','fé','firmeza na fé','Senhor, a quem iremos? Tu tens palavras de vida eterna.','Jo 6,68'],
 paulo:['ap mt','dos missionários e dos escritores','zelo','coragem para anunciar o Evangelho','Já não sou eu que vivo, é Cristo que vive em mim.','Gl 2,20'],
 miguel:['a','dos policiais, soldados e da Igreja','fidelidade','proteção contra o mal','Quem como Deus?','significado do nome'],
 jorge:['mt','dos soldados e do Rio de Janeiro','coragem','vencer os medos e os inimigos'],
 sebastiao:['mt','do Rio de Janeiro e contra epidemias','firmeza','proteção contra doenças e epidemias'],
 expedito:['mt','das causas urgentes','prontidão','causas urgentes e não adiar a conversão'],
 judas:['ap','das causas difíceis e desesperadas','perseverança','causas difíceis e desespero','Senhor, por que razão te hás de manifestar a nós e não ao mundo?','Jo 14,22'],
 cosme:['mt','dos médicos e das crianças','generosidade','a saúde e as crianças'],
 cristovao:['','dos viajantes e motoristas','serviço forte','proteção nas viagens'],
 anchieta:['br','do Brasil e dos catequistas','evangelização','os catequistas e professores'],
 galvao:['br','dos que pedem cura e boa gravidez','obediência','partos difíceis e saúde'],
 goretti:['j mt','dos jovens e das vítimas de violência','perdão','a pureza e a força de perdoar','Eu o perdoo e quero que ele esteja comigo no céu.','antes de morrer (tradução livre)'],
 sales:['d','dos escritores e jornalistas','mansidão','paciência e doçura no trato','Nada por força, tudo por amor.','frase atribuída'],
 jeronimo:['d','dos tradutores e estudiosos da Bíblia','estudo','amar e entender as Escrituras','Ignorar as Escrituras é ignorar Cristo.','Comentário a Isaías (tradução livre)'],
 ambrosio:['d','dos apicultores e de Milão','firmeza pastoral','os bispos e a pregação','Onde está Pedro, aí está a Igreja.','Comentário ao Salmo 40 (tradução livre)'],
 bernardo:['d','dos apicultores e cistercienses','devoção a Maria','confiança em Maria nas tentações','Olha para a estrela, invoca Maria.','Homilia sobre o Missus est (tradução livre)'],
 joana:['j mt','da França e dos soldados','coragem','coragem para cumprir a vontade de Deus'],
 ines:['j mt','das jovens e dos noivos','pureza','a castidade e a fidelidade'],
 cecilia:['mt','dos músicos e cantores','louvor','os músicos e o canto na liturgia'],
 ana:['','dos avós e das mães','fidelidade familiar','os avós e a família'],
 lucas:['ap','dos médicos e dos artistas','compaixão','os médicos e os doentes'],
 marcos:['ap','de Veneza','fidelidade','perseverança na missão'],
 mateus:['ap','dos contadores e bancários','desapego','largar o apego ao dinheiro'],
 joaoev:['ap','dos escritores e da amizade','amor','amar como Jesus amou','Deus é amor.','1Jo 4,8'],
 tiago:['ap mt','dos peregrinos e da Espanha','zelo','os peregrinos e viajantes'],
 andre:['ap mt','da Escócia e dos pescadores','apostolado','levar os outros a Jesus','Encontramos o Messias.','Jo 1,41'],
 rafael:['a','dos médicos, viajantes e noivos','cura','cura e um bom casamento','Eu sou Rafael, um dos sete anjos que estão diante do Senhor.','Tb 12,15'],
 gabriel:['a','dos comunicadores e mensageiros','anúncio','boas notícias e acolher a vontade de Deus','Ave, cheia de graça, o Senhor é contigo.','Lc 1,28'],
 anjo:['a','de cada um de nós','vigilância','proteção diária e bons conselhos'],
 lourenco:['mt','dos cozinheiros e dos pobres','alegria no martírio','servir os pobres com alegria'],
 estevao:['mt','dos diáconos','perdão','perdoar quem nos fere','Senhor, não lhes imputes este pecado.','At 7,60'],
 martinho:['','da justiça social e dos mestiços','humildade','os doentes e a reconciliação entre raças'],
 rosa:['','da América Latina e do Peru','penitência','a América Latina'],
 juandiego:['','dos indígenas','simplicidade','os indígenas e os humildes'],
 bernadete:['j','dos doentes e dos pobres','simplicidade','os doentes e a humildade'],
 pastorinhos:['j','das crianças','oferecimento','as crianças e a conversão dos pecadores'],
 gianna:['','das mães, médicos e nascituros','amor materno','gestações difíceis e as mães'],
 frassati:['j','dos jovens e dos esportistas','alegria','jovens que buscam um ideal','Para o alto!','lema'],
 edith:['mt','da Europa e dos filósofos','busca da verdade','os que buscam a verdade','Quem busca a verdade busca a Deus, saiba ou não.','carta a Adelgundis Jaegerschmid, 23 de março de 1938 (tradução livre)'],
 josemaria:['','dos que trabalham','santificação do trabalho','fazer bem o trabalho de cada dia','Santificar o trabalho, santificar-se no trabalho, santificar os outros com o trabalho.','Entrevistas com Mons. Escrivá, 55 (tradução livre)'],
 bakhita:['','das vítimas de tráfico humano e do Sudão','perdão','a libertação dos escravizados'],
 charbel:['','do Líbano','silêncio','paz interior e cura'],
 nicolau:['','das crianças e dos marinheiros','generosidade escondida','dar sem aparecer'],
 benedito:['br','dos cozinheiros e dos negros','humildade','o trabalho na cozinha e o sustento'],
 edwiges:['','dos endividados e dos pobres','desprendimento','sair das dívidas'],
 catalexandria:['d mt','dos filósofos, estudantes e advogados','sabedoria','os estudos e os debates'],
 cupertino:['j','dos estudantes e dos que fazem provas','confiança','provas e exames'],
 gonzaga:['j','da juventude cristã','pureza','os jovens e a pureza']
};
D.santos.forEach(s=>{const x=X[s.id]||['','','','',''];s.tags=(s.g==='m'&&!x[0].includes('m')?'m '+x[0]:x[0]).split(' ').filter(Boolean);s.pat=x[1];s.vir=x[2];s.ped=x[3];if(x[4]){s.fala=x[4];s.fonte=x[5]}});
D.grupos=[['todos','Todos'],['m','Nossa Senhora'],['a','Anjos'],['ap','Apóstolos'],['d','Doutores'],['mt','Mártires'],['br','Do Brasil'],['j','Jovens']];
})(window.AB);
