/* Lumen: os vitrais da formação (aba Estudo).
   Cada janela tem 4 leituras; cada leitura acende uma faixa do vitral, de baixo para cima.
   Só entram leituras livres de direitos: livros preparados para o leitor do Lumen ou livros da Bíblia
   marcados por capítulo em Escrituras. "breve" = ainda em preparo para a biblioteca.
   Os vitrais são gerados por ferramentas/vitrais/gerar.py a partir das obras de js/arte.js. */
window.AB=window.AB||{};
window.AB.vitrais=[
 {id:'fund',n:'I',nome:'Os fundamentos',sub:'O que a Igreja crê, a partir do Evangelho',arte:'l4',santo:'tomas',momento:'estudo',
  fim:'A luz chegou ao rosto de Cristo.',
  leit:[
   {id:'mc',t:'Evangelho segundo São Marcos',d:'O Evangelho mais curto. Um capítulo por dia leva pouco mais de duas semanas.',bib:['Mc',1,16]},
   {id:'pio',t:'Catecismo Maior de São Pio X',d:'Perguntas e respostas sobre o Credo, a oração, os mandamentos e os sacramentos.',pre:'catecismo-maior-de-sao-pio-x'},
   {id:'at',t:'Atos dos Apóstolos',d:'Como a Igreja nasceu em Pentecostes e chegou até Roma.',bib:['At',1,28]},
   {id:'jo',t:'Evangelho segundo São João',d:'O último Evangelho escrito: o Verbo que se fez carne. É ele que acende o rosto de Cristo.',bib:['Jo',1,21]}
  ]},
 {id:'ora',n:'II',nome:'A oração',sub:'Aprender a rezar com Jesus e com a Igreja',arte:'d1',santo:'teresa',momento:'oracao',
  fim:'A janela da oração acendeu.',
  leit:[
   {id:'lc',t:'Evangelho segundo São Lucas',d:'O Evangelho que mais mostra Jesus rezando.',bib:['Lc',1,24]},
   {id:'sl1',t:'Salmos 1 a 41',d:'O primeiro dos cinco livros dos Salmos, a oração de Jesus e da Igreja.',bib:['Sl',1,41]},
   {id:'mt',t:'Evangelho segundo São Mateus',d:'O Sermão da Montanha e o Pai-Nosso estão nos capítulos 5 a 7.',bib:['Mt',1,28]},
   {id:'imit',t:'Imitação de Cristo',d:'Tomás de Kempis. Em preparo para a biblioteca.',breve:true}
  ]},
 {id:'pad',n:'III',nome:'Os Padres da Igreja',sub:'Como os primeiros cristãos viviam e pensavam a fé',arte:'x_jeronimo',santo:'agostinho',momento:'leitura',
  fim:'A janela dos Padres acendeu.',
  leit:[
   {id:'didaque',t:'Didaqué',d:'Um dos escritos cristãos mais antigos fora da Bíblia. Em preparo.',breve:true},
   {id:'inacio',t:'Cartas de Santo Inácio de Antioquia',d:'Sete cartas escritas a caminho do martírio. Em preparo.',breve:true},
   {id:'diogneto',t:'Carta a Diogneto',d:'Como os cristãos viviam no meio do mundo. Em preparo.',breve:true},
   {id:'conf',t:'Confissões',d:'Santo Agostinho. Em preparo numa tradução livre de direitos.',breve:true}
  ]}
];
