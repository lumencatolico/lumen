/* Lumen 2.0 · a reação própria de cada santo ao toque (e o gesto que ele repete sozinho).
   Formato: 'movimento do atributo · movimento do corpo · efeito · cor do efeito'.
   Atributo (m): ergue brande balanca abre bate oferece aperta acena treme eleva reza escreve
   Corpo (c): inclina olhaceu ajoelha salta levita balanco asas abraco curva firme
   Efeito (x): petalas rosas lirios folhas graca gotas moedas paes (caem) · chamas notas coracoes brasas letras cruzes fumaca trevos (sobem)
               estrelas faiscas estrela1 raios luz lagrimas pomba passaro abelhas peixes
   Desenho e movimento em js/sprites.js e no CSS (index.html, "Santos vivos"). Nenhum texto: só imagem, sem som. */
window.AB=window.AB||{};
window.AB.reacoes={
 aparecida:'reza inclina peixes #9cc8e8',      /* achada no rio pelos pescadores */
 fatima:'balanca olhaceu raios #fff0bf',       /* o terço e o milagre do sol */
 gracas:'oferece inclina graca #ffffff',       /* as graças que caem das mãos */
 lourdes:'balanca olhaceu gotas #a8d8f5',      /* a fonte */
 guadalupe:'reza inclina estrelas #fff6dc',    /* o manto de estrelas */
 dores:'aperta curva lagrimas #cfe6ff',
 carmo:'oferece olhaceu estrela1 #fff3cf',     /* Estrela do Mar */
 rosario:'balanca inclina rosas #f6f1e6',
 socorro:'aperta inclina coracoes #f2a3b1',
 nos:'acena balanco faiscas #ffffff',          /* a fita se solta */
 imaculada:'reza olhaceu estrelas #e8f0ff',
 pilar:'oferece firme luz #ffe6b8',
 jose:'aperta inclina lirios #fffbea',
 antonio:'oferece olhaceu paes #d9a35a',       /* o pão de Santo Antônio */
 francisco:'acena balanco passaro #8a6a4a',    /* o passarinho pousa */
 clara:'eleva firme raios #ffffff',            /* ergue o ostensório */
 pio:'balanca ajoelha fumaca #ecdcef',         /* o perfume */
 rita:'aperta inclina rosas #c4364a',          /* a rosa no inverno */
 teresinha:'aperta olhaceu petalas #f5a9bb',   /* chuva de rosas */
 teresa:'escreve curva letras #efe4cf',
 calcuta:'balanca curva coracoes #8fc3ee',
 faustina:'abre olhaceu raios #ffb4b4',        /* os raios da Misericórdia */
 dulce:'oferece balanco coracoes #ffd2dc',
 paulina:'aperta ajoelha cruzes #f3e9d6',
 luzia:'eleva olhaceu faiscas #e8f4ff',        /* os olhos brilham */
 barbara:'ergue firme raios #d6e6ff',          /* o relâmpago */
 catarina:'eleva olhaceu coracoes #e98a8a',
 monica:'balanca curva lagrimas #d6ecff',      /* as lágrimas pelo filho */
 madalena:'oferece ajoelha fumaca #f3e2c4',    /* o perfume aos pés de Jesus */
 agostinho:'aperta olhaceu chamas #ff8a3a',    /* o coração em chamas */
tomas:'abre firme raios #fff2b0',             /* o sol no peito */
 afonso:'eleva curva notas #f4ecd8',           /* compôs cantos de Natal */
 inacio:'abre firme chamas #ff9a40',
 xavier:'eleva salta gotas #9fd2f2',           /* batizou multidões */
 bento:'bate firme cruzes #e8e8e8',
 domingos:'balanca olhaceu estrelas #fff4d0',  /* a estrela na fronte */
 vicente:'aperta inclina paes #e0b070',
 bosco:'acena salta estrelas #ffe9a8',         /* a alegria com os jovens */
 vianney:'balanca curva chamas #ffb070',
 jpii:'acena firme pomba #ffffff',
 acutis:'balanca salta faiscas #8fe3ff',
 kolbe:'balanca firme coracoes #d84a4a',
 joaobatista:'eleva olhaceu gotas #8ccff2',    /* o batismo */
 pedro:'balanca firme faiscas #f6e7a8',        /* as chaves */
 paulo:'brande firme letras #efe4cf',          /* as cartas */
 miguel:'brande asas raios #f6f8ff',           /* a espada e as asas */
 jorge:'brande firme brasas #ff7a3a',          /* a lança contra o dragão */
 sebastiao:'treme olhaceu graca #fff6e6',
 expedito:'ergue firme passaro #6a6a72',       /* o corvo do "amanhã" vai embora */
 judas:'oferece firme chamas #ffc06a',         /* a chama de Pentecostes */
 cosme:'oferece salta cruzes #9fe0b0',         /* médicos */
 cristovao:'bate balanco gotas #7fbfe8',       /* atravessou o rio */
 anchieta:'abre balanco folhas #6fbf73',
 galvao:'oferece curva graca #ffffff',         /* as pílulas */
 goretti:'aperta olhaceu lirios #ffffff',
 sales:'abre inclina coracoes #f4b0c0',
 jeronimo:'escreve firme letras #e6d6b0',
 ambrosio:'bate firme abelhas #f2c23a',        /* a colmeia */
 bernardo:'abre inclina abelhas #f2c23a',      /* o Doutor melífluo */
 joana:'acena firme raios #fff2c8',            /* o estandarte */
 ines:'aperta balanco lirios #ffffff',
 cecilia:'treme olhaceu notas #f6e3ef',        /* a harpa vibra (sem som) */
 ana:'aperta curva folhas #a8d08a',
 lucas:'escreve balanco graca #fbe7c6',
 marcos:'abre firme luz #fff0d0',
 mateus:'escreve curva moedas #e8c45a',        /* o cobrador de impostos */
 joaoev:'eleva inclina coracoes #f2b8c0',      /* o discípulo amado */
 tiago:'bate balanco estrelas #fff3d0',        /* o campo de estrelas */
 andre:'reza balanco peixes #b0d4ee',          /* pescador */
 rafael:'ergue asas graca #d9f2ff',            /* o arcanjo que cura */
 gabriel:'oferece asas lirios #ffffff',        /* a Anunciação */
 anjo:'reza abraco faiscas #ffffff',           /* abraça com as asas */
 lourenco:'ergue salta brasas #ff8040',
 estevao:'reza olhaceu luz #fff7e0',           /* viu os céus abertos */
 martinho:'acena balanco fumaca #cfc6b8',      /* a vassoura */
 rosa:'aperta olhaceu rosas #e86a8a',
 juandiego:'abre firme rosas #d9434f',         /* as rosas na tilma */
 bernadete:'balanca ajoelha gotas #bfe4fb',
 pastorinhos:'balanca salta estrelas #fff1c0',
 gianna:'aperta balanco coracoes #f5b5c5',
 frassati:'bate olhaceu folhas #8fd08f',       /* as montanhas */
 edith:'abre curva cruzes #d9d0c0',
 josemaria:'abre salta graca #ffffff',
 bakhita:'aperta salta coracoes #f0c0a0',
 charbel:'aperta curva luz #fff3d6',
 nicolau:'oferece firme moedas #e8c45a',       /* os saquinhos de moedas */
 benedito:'oferece balanco paes #d9a35a',      /* o cozinheiro */
 edwiges:'abre ajoelha moedas #e8c45a',
 catalexandria:'ergue firme estrelas #ffffff',
 cupertino:'reza levita graca #ffffff',        /* o santo que se elevava rezando */
 gonzaga:'aperta curva lirios #ffffff',
 joaocruz:'ergue curva estrela1 #f0f4ff',      /* a noite escura */
 isidro:'bate firme folhas #8fcf6f',           /* lavrador */
 isidoro:'abre firme faiscas #9fe0ff',
 joaoavila:'abre olhaceu chamas #ffa050',
 camilo:'ergue firme cruzes #e05050',          /* a cruz vermelha */
 filipeneri:'ergue salta notas #ffe6f0',       /* a alegria e a música do Oratório */
 borromeu:'eleva ajoelha cruzes #e8e0d0',
 claver:'oferece curva paes #c89050',
 damiao:'ergue balanco coracoes #f0b0b0',
 patricio:'bate firme trevos #5fbf5f',         /* o trevo */
 isabelhung:'oferece inclina rosas #e86a7a',   /* os pães que viraram rosas */
 isabelport:'oferece balanco petalas #f4b4c0',
 bras:'eleva curva chamas #ffd070',            /* as velas */
 marta:'balanca firme paes #d8a060',
 piox:'abre olhaceu pomba #ffffff',
 joaoxxiii:'acena balanco coracoes #f6c0c0',   /* o papa bom */
 gregorio:'eleva olhaceu notas #f0ecff',       /* o canto gregoriano */
 crisostomo:'abre balanco estrelas #fff0c0',
 cunhau:'eleva ajoelha luz #fff2d0',
 anselmo:'abre olhaceu estrelas #f0f0ff',
 boaventura:'abre curva petalas #f3dfb0',
 belarmino:'abre firme letras #efe4cf',
 hildegarda:'escreve olhaceu notas #e8d8ff',   /* compositora */
 savio:'aperta salta lirios #ffffff',
 tarcisio:'aperta firme luz #fff3d8',          /* protegeu a Eucaristia */
 joselito:'ergue olhaceu estrela1 #fff6d0',
 moscati:'abre balanco cruzes #a8e0b8',        /* médico */
 martinhotours:'brande balanco graca #f4f8ff', /* o manto dividido no inverno */
 margarida:'oferece olhaceu chamas #ff6a5a'    /* o Sagrado Coração */
};
(function(){const R=window.AB.reacoes;(window.AB.santos||[]).forEach(x=>{const r=R[x.id];if(r&&x.s){const [m,c,e,k]=r.split(' ');x.s.r={m,c,x:e,k}}})})();
