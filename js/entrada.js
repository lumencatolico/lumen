/* Lumen 2.0: a entrada que conhece a pessoa.
   Uma fonte só para as perguntas: a entrada, o "Refazer minha regra" e a conversa de 30 dias usam esta lista.
   Cada opção diz o que muda no app (efeitos). O conferidor (ferramentas/entrada/conferir.js) checa tudo antes de ir para o app.
   Falas: sem aspas = voz do Lumen no jeito do santo. Entre aspas, só frase real com fonte (aqui não há nenhuma).
   Humor (h:1) só onde é permitido: nunca na confissão, no sofrimento nem na voz das mães. */
window.AB=window.AB||{};
window.AB.entrada={
 versao:1,
 capitulos:[['voce','Você'],['fe','Sua fé'],['ritmo','Seu ritmo']],

 /* os 8 tipos de voz */
 tipos:{
  convertido:{n:'O convertido',jeito:'Fala de quem voltou: franco, sem julgamento, ri dos próprios tropeços.'},
  estudioso:{n:'O estudioso',jeito:'Claro e preciso, gosta de razões; humor seco.'},
  guerreiro:{n:'O guerreiro',jeito:'Curto, firme e protetor; fala de luta e de posto.'},
  simples:{n:'O simples',jeito:'Doce e direto, valoriza o pequeno; humor terno.'},
  pastor:{n:'O pastor',jeito:'Acolhedor e prático, jeito de padre de paróquia.'},
  mae:{n:'A mãe',jeito:'Maternal e calma, frases curtas; sem humor.',semHumor:true},
  missionario:{n:'O missionário',jeito:'Animado, fala de estrada e de partir.'},
  martir:{n:'O mártir',jeito:'Coragem tranquila, vai ao essencial; humor raro.'}
 },

 /* cada santo do Lumen fala com um tipo de voz */
 santoTipo:{
  aparecida:'mae',fatima:'mae',gracas:'mae',lourdes:'mae',guadalupe:'mae',dores:'mae',carmo:'mae',rosario:'mae',socorro:'mae',nos:'mae',imaculada:'mae',pilar:'mae',
  monica:'mae',ana:'mae',gianna:'mae',rita:'mae',edwiges:'mae',isabelport:'mae',
  agostinho:'convertido',paulo:'convertido',madalena:'convertido',inacio:'convertido',camilo:'convertido',bakhita:'convertido',mateus:'convertido',martinhotours:'convertido',expedito:'convertido',
  tomas:'estudioso',jeronimo:'estudioso',ambrosio:'estudioso',bernardo:'estudioso',sales:'estudioso',isidoro:'estudioso',anselmo:'estudioso',boaventura:'estudioso',belarmino:'estudioso',
  hildegarda:'estudioso',gregorio:'estudioso',crisostomo:'estudioso',edith:'estudioso',joaoavila:'estudioso',catarina:'estudioso',teresa:'estudioso',afonso:'estudioso',lucas:'estudioso',marcos:'estudioso',
  miguel:'guerreiro',gabriel:'guerreiro',rafael:'guerreiro',anjo:'guerreiro',jorge:'guerreiro',joana:'guerreiro',sebastiao:'guerreiro',cristovao:'guerreiro',
  teresinha:'simples',francisco:'simples',clara:'simples',bernadete:'simples',charbel:'simples',joaocruz:'simples',faustina:'simples',juandiego:'simples',benedito:'simples',
  isidro:'simples',martinho:'simples',galvao:'simples',jose:'simples',cupertino:'simples',pastorinhos:'simples',rosa:'simples',margarida:'simples',joaoev:'simples',gonzaga:'simples',marta:'simples',
  vianney:'pastor',bosco:'pastor',pio:'pastor',filipeneri:'pastor',borromeu:'pastor',nicolau:'pastor',bras:'pastor',jpii:'pastor',joaoxxiii:'pastor',piox:'pastor',pedro:'pastor',
  domingos:'pastor',bento:'pastor',josemaria:'pastor',antonio:'pastor',savio:'simples',
  xavier:'missionario',anchieta:'missionario',calcuta:'missionario',dulce:'missionario',paulina:'missionario',claver:'missionario',damiao:'missionario',patricio:'missionario',
  frassati:'missionario',acutis:'missionario',vicente:'missionario',isabelhung:'missionario',moscati:'missionario',
  estevao:'martir',lourenco:'martir',kolbe:'martir',cecilia:'martir',ines:'martir',luzia:'martir',barbara:'martir',catalexandria:'martir',goretti:'martir',tarcisio:'martir',
  joselito:'martir',cunhau:'martir',joaobatista:'martir',tiago:'martir',andre:'martir',judas:'martir',cosme:'martir'
 },

 /* perguntas. tipo: um | varios. campo: onde a resposta fica (uma pergunta por campo).
    aparelho:true = a resposta fica só no celular. sabe: o app pula a pergunta se já tiver a resposta.
    tema: humor proibido em 'confissao' e 'sofrimento'.
    ADAPTAÇÃO (tudo declarado aqui, o app e o conferidor usam a mesma conta):
    cond:{se:{id:[valores]},nao:{...}} = a pergunta só aparece se as respostas anteriores baterem.
      Além das respostas, valem: menor:[true|false] e prox:['batismo'|'comunhao'|'crisma'] (o próximo sacramento que falta).
    ops:[id,rótulo,{se,nao,rot:[{se,t}]}] = a opção só aparece se bater, e o rótulo muda conforme as respostas.
    titulos:[{se,t}] = o título muda conforme as respostas. pontes:[{se,fala}] = a fala do santo lembra uma resposta anterior. */
 perguntas:[
  {id:'estado',cap:'fe',campo:'perfil.estado',tipo:'um',tema:'vida',
   titulo:'Qual é o seu estado de vida?',sub:'O exame de consciência e as orações passam a falar da sua vida real.',
   ops:[['solteiro','Solteiro(a)'],['namoro','Namorando ou noivo(a)'],['casado','Casado(a)'],['viuvo','Viúvo(a)'],['separado','Separado(a) ou divorciado(a)'],['consagrado','Padre, religioso(a) ou consagrado(a)'],['seminario','Seminarista ou em discernimento'],['naodizer','Prefiro não dizer']],
   menor:['solteiro','namoro','seminario','naodizer'],
   efeitos:{solteiro:['intencao:vocacao'],namoro:['exame:namoro','intencao:namoro'],casado:['exame:casado','intencao:familia'],viuvo:['intencao:viuvez','santo:rita'],
    separado:['intencao:familia','nota:separado'],consagrado:['nota:regra-comunidade'],seminario:['intencao:vocacao','santo:vianney'],naodizer:['nenhum']},
   fala:{convertido:'Já fui de tudo um pouco antes de acertar o rumo. E você, hoje, está em que estado de vida?',
    estudioso:'Para te ajudar direito, preciso de um dado: qual é o seu estado de vida?',
    guerreiro:'Cada um luta no seu posto. Qual é o seu?',
    simples:'Me conta um pouco de você: qual é o seu estado de vida?',
    pastor:'Na paróquia, a primeira coisa que eu pergunto é esta: qual é o seu estado de vida?',
    mae:'Quero saber da sua vida. Qual é o seu estado de vida?',
    missionario:'Antes de partir, quero saber de onde você sai: qual é o seu estado de vida?',
    martir:'Deus chama cada um onde está. Onde você está hoje?'}},

  {id:'tambem',cap:'fe',campo:'perfil.tambem',tipo:'varios',tema:'vida',mesmaTela:'estado',
   titulo:'E no dia a dia, você também…',sub:'Escolha o que vale para você.',
   ops:[['pais','É pai ou mãe',{nao:{estado:['seminario']}}],['estudo','Estuda'],['trabalho','Trabalha'],['chefe','Tem pessoas sob a sua responsabilidade'],['nada','Nada disso agora']],
   unico:['nada'],menor:['estudo','trabalho','nada'],
   efeitos:{pais:['exame:pais','intencao:filhos'],estudo:['exame:estudo','intencao:estudos'],trabalho:['exame:trabalho','intencao:trabalho'],chefe:['exame:chefe'],nada:['nenhum']}},

  {id:'fe',cap:'fe',campo:'regra.vida',tipo:'um',tema:'fe',
   titulo:'Como está a sua vida com Deus hoje?',sub:'A sua regra começa do tamanho certo para você.',
   ops:[['conhecendo','Estou conhecendo a fé agora'],['voltando','Estou voltando depois de um tempo longe'],['vezes','Rezo de vez em quando'],['dia','Rezo um pouco todo dia'],['firme','Tenho uma vida de oração firme']],
   efeitos:{conhecendo:['grau:0','foco+:entender'],voltando:['grau:0','volta'],vezes:['grau:1'],dia:['grau:2'],firme:['grau:3']},
   fala:{convertido:'Sem maquiagem, combinado? Como está a sua vida com Deus hoje?',
    estudioso:'Resposta honesta vale mais que resposta bonita. Como está a sua vida com Deus?',
    guerreiro:'Relatório de campo, sem enfeite: como está a sua vida com Deus?',
    simples:'Não precisa ser bonito, só verdadeiro. Como você está com Deus?',
    pastor:'Aqui ninguém leva bronca. Como está a sua vida com Deus hoje?',
    mae:'Pode dizer como está, sem medo. Como está a sua vida com Deus?',
    missionario:'Em que ponto da estrada você está com Deus hoje?',
    martir:'O que importa é a verdade. Como está a sua vida com Deus?'},
   reacao:{
    voltando:{convertido:'Voltar tarde é comigo mesmo. Demorei anos, e Deus não desistiu de mim. Bora.',
     estudioso:'Voltar é a decisão mais inteligente que alguém pode tomar. Vamos com calma.',
     guerreiro:'Todo soldado que volta ao posto é recebido. Que bom ter você de volta.',
     simples:'Que alegria. Deus gosta de recomeços pequenos. Começamos devagar.',
     pastor:'Quem volta, eu recebo com festa. Pode chegar sem vergonha.',
     mae:'Que bom ter você de volta. Vamos com calma.',
     missionario:'Voltar também é partir. A estrada recomeça hoje.',
     martir:'Recomeçar exige coragem. Você já deu o primeiro passo.'},
    conhecendo:{todos:'Que bom que você chegou. Vamos começar pelo começo, sem pressa.'},
    firme:{todos:'Que bom. Então vamos cuidar para essa chama crescer, não só se manter.'}}},

  {id:'missa',cap:'fe',campo:'regra.missa',tipo:'um',tema:'missa',
   titulo:'Com que frequência você vai à Missa?',sub:'Para os avisos de domingo e de dia santo.',
   ops:[['semana','Mais de uma vez por semana'],['sempre','Todo domingo'],['vezes','Às vezes'],['nunca','Quase nunca',{rot:[{se:{fe:['conhecendo']},t:'Ainda não vou'}]}]],
   efeitos:{semana:['regra:missa-semana'],sempre:['regra:missa-domingo'],vezes:['regra:missa-domingo','nota:missa'],nunca:['regra:missa-domingo','nota:missa']},
   fala:{convertido:'Missa eu já perdi muita. Hoje não troco por nada. E você, vai com que frequência?',
    estudioso:'Pergunta objetiva: com que frequência você vai à Missa?',
    guerreiro:'O domingo é o ponto de encontro da tropa. Com que frequência você vai à Missa?',
    simples:'A Missa é o coração de tudo. Com que frequência você vai?',
    pastor:'De padre para você: com que frequência você vai à Missa?',
    mae:'Jesus espera você na Missa. Com que frequência você vai?',
    missionario:'Já vi a Missa celebrada em cada canto do mundo. Com que frequência você vai?',
    martir:'Muitos deram a vida pela Missa. Com que frequência você vai?'},
   pontes:[
    {se:{fe:['voltando']},fala:{convertido:'Quem volta, volta pela Missa. Eu sei bem. Com que frequência você tem ido?',
     estudioso:'Na volta, a Missa é o primeiro ponto de apoio. Com que frequência você tem ido?',
     guerreiro:'Soldado que volta se apresenta no quartel. Com que frequência você tem ido à Missa?',
     simples:'A Missa é a porta de casa. Com que frequência você tem ido?',
     pastor:'Na volta, a Missa é onde a gente se reencontra. Com que frequência você tem ido?',
     mae:'A Missa é a casa para onde você volta. Com que frequência você tem ido?',
     missionario:'Toda volta para casa passa pela Missa. Com que frequência você tem ido?',
     martir:'Voltar começa no altar. Com que frequência você tem ido à Missa?'}},
    {se:{fe:['conhecendo']},fala:{convertido:'Você está conhecendo a fé, então sem pressão: você costuma ir à Missa?',
     estudioso:'Para quem está conhecendo a fé, a Missa é o centro de tudo. Você costuma ir?',
     guerreiro:'Todo recruta começa pelo básico. Você costuma ir à Missa?',
     simples:'Pergunta simples, para quem está chegando: você costuma ir à Missa?',
     pastor:'Para quem está chegando, eu sempre pergunto isto primeiro: você costuma ir à Missa?',
     mae:'Você está chegando agora. Costuma ir à Missa?',
     missionario:'Toda estrada nova passa pela Missa. Você costuma ir?',
     martir:'Comece pelo essencial: você costuma ir à Missa?'}}],
   reacao:{nunca:{todos:'Sem drama. O primeiro passo da sua regra vai ser a Missa de domingo, que é o que a Igreja pede a todos os católicos.'},
    vezes:{todos:'Vamos firmar o domingo primeiro. O resto vem depois.'}}},

  {id:'sacramentos',cap:'fe',campo:'perfil.sac',tipo:'varios',tema:'sacramentos',
   titulo:'Quais sacramentos você já recebeu?',sub:'Para o Lumen não sugerir o que ainda não faz sentido para você.',
   ops:[['batismo','Batismo'],['comunhao','Primeira Comunhão'],['crisma','Crisma'],['matrimonio','Matrimônio'],['ordem','Ordem (padre ou diácono)'],['nenhum','Ainda não fui batizado(a)']],
   unico:['nenhum'],menor:['batismo','comunhao','crisma','nenhum'],
   requer:{comunhao:'batismo',crisma:'batismo',matrimonio:'batismo',ordem:'batismo'},
   efeitos:{batismo:['sac:batismo'],comunhao:['sac:comunhao'],crisma:['sac:crisma'],matrimonio:['sac:matrimonio'],ordem:['sac:ordem'],nenhum:['nota:catecumeno','pula:confissao']},
   falta:{comunhao:'nota:primeira-comunhao',crisma:'nota:crisma'},
   fala:{convertido:'Cada um chega por um caminho. Quais sacramentos você já recebeu?',
    estudioso:'Para eu não sugerir o que não faz sentido: quais sacramentos você já recebeu?',
    guerreiro:'Os sacramentos são a força de quem luta. Quais você já recebeu?',
    simples:'Deus vai dando os presentes aos poucos. Quais sacramentos você já recebeu?',
    pastor:'Pergunta de secretaria paroquial, prometo que é rápida: quais sacramentos você já recebeu?',
    mae:'Quais sacramentos você já recebeu?',
    missionario:'Já vi muita gente receber os sacramentos pelo caminho. E você, quais já recebeu?',
    martir:'Os sacramentos sustentam nas horas difíceis. Quais você já recebeu?'},
   h:{pastor:1},
   pontes:[{se:{fe:['conhecendo']},fala:{convertido:'Ninguém nasce pronto. Quais sacramentos você já recebeu? Pode ser nenhum.',
     estudioso:'Para eu acertar os próximos passos: quais sacramentos você já recebeu? Nenhum também é resposta.',
     guerreiro:'Sem vergonha nenhuma: quais sacramentos você já recebeu? Pode ser nenhum.',
     simples:'Quais sacramentos você já recebeu? Se for nenhum, tudo bem: estamos no começo.',
     pastor:'Na secretaria eu ouço de tudo. Quais sacramentos você já recebeu? Pode ser nenhum.',
     mae:'Quais sacramentos você já recebeu? Se for nenhum, está tudo bem.',
     missionario:'Cada um começa a estrada de um ponto. Quais sacramentos você já recebeu? Pode ser nenhum.',
     martir:'Quais sacramentos você já recebeu? Se for nenhum, é por aí que vamos começar.'}}],
   reacao:{nenhum:{todos:'Que bom que você chegou até aqui. O Batismo se pede na paróquia, e o Lumen te mostra os passos.'}}},

  {id:'prep',cap:'fe',campo:'regra.trilhas',tipo:'um',tema:'sacramentos',cond:{se:{prox:['batismo','comunhao','crisma']}},
   titulo:'E o próximo sacramento, em que pé está?',
   titulos:[{se:{prox:['batismo']},t:'E o Batismo, em que pé está?'},{se:{prox:['comunhao']},t:'E a Primeira Comunhão, em que pé está?'},{se:{prox:['crisma']},t:'E a Crisma, em que pé está?'}],
   sub:'O Lumen acompanha os passos com você, até o dia.',
   ops:[['pensando','Ainda estou pensando'],['quero','Quero começar'],['preparando','Já estou me preparando'],['data','Já tenho data marcada']],
   efeitos:{pensando:['nenhum'],quero:['trilha:prox:1'],preparando:['trilha:prox:2'],data:['trilha:prox:3']},
   fala:{convertido:'Cada sacramento chega no seu tempo. Comigo também foi assim. Em que pé você está?',
    estudioso:'Para eu acompanhar direito, me diga em que ponto está a sua preparação.',
    guerreiro:'Todo passo conta. Em que ponto está a sua preparação?',
    simples:'Sem pressa: em que pé está a sua preparação?',
    pastor:'Isso a paróquia prepara, e eu te acompanho. Em que pé você está?',
    mae:'Em que pé está a sua preparação? Eu caminho com você.',
    missionario:'Toda estrada tem etapas. Em qual você está?',
    martir:'O importante é dar o próximo passo. Em que ponto você está?'},
   reacao:{
    quero:{convertido:'Bora! O primeiro passo é procurar a paróquia. O Lumen vai te lembrando dos próximos.',
     estudioso:'Ótima decisão. O primeiro passo é procurar a secretaria da paróquia; eu te mostro os demais.',
     guerreiro:'Decisão tomada. Primeira missão: procurar a paróquia.',
     simples:'Que alegria! Comece procurando a paróquia. Um passo de cada vez.',
     pastor:'Que notícia boa! Procure a secretaria da paróquia; eles vão te orientar.',
     mae:'Que alegria. Comece procurando a paróquia. Eu caminho com você.',
     missionario:'Partiu! A primeira parada é a paróquia.',
     martir:'Bom. O primeiro passo é procurar a paróquia.'},
    preparando:{todos:'Que bom! O Lumen vai acompanhar a sua preparação até o grande dia.'},
    data:{todos:'Que alegria! Vamos rezar juntos até esse dia chegar.'},
    pensando:{todos:'Tudo bem. Quando quiser começar, o Lumen te mostra os passos.'}}},

  {id:'confissao',cap:'fe',campo:'con.ultima',tipo:'um',tema:'confissao',aparelho:true,cond:{se:{sacramentos:['batismo']}},
   titulo:'Quando foi a sua última confissão?',sub:'Essa resposta fica só no seu celular.',
   ops:[['mes','Neste mês'],['ano','Neste ano'],['longe','Há mais de um ano'],['naolembro','Não lembro'],['nunca','Nunca me confessei']],
   efeitos:{mes:['nenhum'],ano:['nenhum'],longe:['volta'],naolembro:['volta'],nunca:['nota:primeira-confissao']},
   fala:{convertido:'Sobre a confissão, sem julgamento nenhum: quando foi a última?',
    estudioso:'Só para eu saber como ajudar: quando foi a sua última confissão?',
    guerreiro:'Sem medo. Quando foi a sua última confissão?',
    simples:'Quando foi a sua última confissão? Pode responder com calma.',
    pastor:'Passei a vida no confessionário, então pode falar: quando foi a sua última confissão?',
    mae:'Quando foi a sua última confissão? Só você vai saber a resposta.',
    missionario:'Quando foi a sua última confissão? Sem pressa.',
    martir:'Quando foi a sua última confissão? Responda sem medo.'},
   pontes:[{se:{fe:['voltando']},fala:{convertido:'Você disse que está voltando. A confissão foi o meu abraço de volta. Quando foi a sua última?',
     estudioso:'Você está voltando, e a confissão é o caminho mais direto. Quando foi a última?',
     guerreiro:'Na volta, a confissão é o primeiro passo. Quando foi a sua última?',
     simples:'Para quem volta, a confissão é um abraço. Quando foi a sua última?',
     pastor:'Quem volta, eu espero no confessionário com festa. Quando foi a sua última confissão?',
     mae:'Você está voltando. Quando foi a sua última confissão? Só você vai saber.',
     missionario:'Toda volta tem um abraço no fim: a confissão. Quando foi a sua última?',
     martir:'Voltar pede coragem, e a confissão também. Quando foi a sua última?'}}],
   reacao:{
    longe:{convertido:'Faz tempo? Comigo foi muito mais. A volta é mais simples do que parece.',
     estudioso:'Tempo não é obstáculo para a misericórdia. Vou te mostrar o caminho, passo a passo.',
     guerreiro:'Nenhum tempo longe é grande demais para voltar. Vamos preparar juntos.',
     simples:'Deus não conta os anos; conta a volta. Eu te ajudo.',
     pastor:'Faz anos? Acontece. O que importa é voltar, e eu te ajudo a preparar.',
     mae:'Não tenha medo. Vamos preparar com calma.',
     missionario:'A volta é a viagem mais bonita. O caminho está pronto.',
     martir:'Voltar é coragem. E você já está voltando.'},
    naolembro:{mesmo:'longe'},
    nunca:{todos:'A primeira confissão é um presente. Converse com o padre da sua paróquia; o Lumen te ajuda a preparar.'},
    mes:{todos:'Ótimo. O exame do dia vai te ajudar a manter.'}}},

  {id:'ajuda',cap:'fe',campo:'con.trilha',tipo:'um',tema:'confissao',aparelho:true,cond:{se:{confissao:['longe','naolembro','nunca']}},
   titulo:'Quer ajuda para se confessar?',
   titulos:[{se:{confissao:['nunca']},t:'Quer ajuda para a sua primeira confissão?'},{se:{confissao:['longe','naolembro']},t:'Quer ajuda para voltar a se confessar?'}],
   sub:'Essa resposta também fica só no seu celular.',
   ops:[['sim','Sim, quero me preparar'],['marcado','Já sei quando vou'],['depois','Agora não']],
   efeitos:{sim:['trilha:conf:1'],marcado:['trilha:conf:2'],depois:['nenhum']},
   fala:{convertido:'Ninguém precisa se preparar sozinho. Eu também precisei de ajuda.',
    estudioso:'Preparar bem tira o medo. O Lumen tem um caminho curto para isso.',
    guerreiro:'Ninguém vai para essa luta sozinho. Posso te ajudar a preparar?',
    simples:'Posso te ajudar a preparar? É mais simples do que parece.',
    pastor:'Eu ajudo muita gente a preparar a confissão. Posso te ajudar também?',
    mae:'Posso te ajudar a preparar? Com calma, sem medo.',
    missionario:'Posso te acompanhar nesse caminho? É curto e bonito.',
    martir:'Coragem. Posso te ajudar a preparar?'},
   reacao:{
    sim:{convertido:'Combinado. Na aba Confissão tem o caminho, passo a passo. Vou te lembrando.',
     estudioso:'Ótimo. O exame guiado na aba Confissão organiza tudo para você.',
     guerreiro:'Combinado. O plano está na aba Confissão, passo a passo.',
     simples:'Que bom. Vamos devagar, um passo de cada vez, na aba Confissão.',
     pastor:'Combinado. Prepare o exame na aba Confissão e procure o padre. Ele te espera.',
     mae:'Que bom. Vamos juntos, com calma, na aba Confissão.',
     missionario:'Partiu. O caminho está na aba Confissão.',
     martir:'Bom. O caminho está na aba Confissão. Um passo de cada vez.'},
    marcado:{todos:'Que bom. O exame guiado da aba Confissão te ajuda a chegar preparado.'},
    depois:{todos:'Tudo bem. Quando quiser, o caminho está na aba Confissão.'}}},

  {id:'foco',cap:'ritmo',campo:'perfil.foco',tipo:'varios',max:3,tema:'foco',
   titulo:'O que você quer viver primeiro?',sub:'Escolha até 3. Muda o que aparece no Hoje, na meditação e nas frases.',
   ops:[['sacramento','Me preparar para um sacramento',{se:{prox:['batismo','comunhao','crisma']},rot:[{se:{prox:['batismo']},t:'Me preparar para o Batismo'},{se:{prox:['comunhao']},t:'Me preparar para a Primeira Comunhão'},{se:{prox:['crisma']},t:'Me preparar para a Crisma'}]}],
    ['rezar','Rezar melhor'],['entender','Entender a fé'],['biblia','Ler a Bíblia'],['vicio','Vencer um vício ou pecado'],
    ['familia','Família e casamento',{rot:[{se:{estado:['namoro']},t:'Namoro e casamento'},{se:{estado:['consagrado','seminario']},t:'Família e comunidade'},{se:{estado:['solteiro','viuvo','separado','naodizer']},t:'Minha família'}]}],
    ['sofrimento','Atravessar um sofrimento'],['vocacao','Discernir a vocação',{nao:{estado:['casado','consagrado']}}],['constancia','Ter constância']],
   menorRotulo:{familia:'Família'},
   efeitos:{sacramento:['hoje:sacramento','trilha:prox:1'],rezar:['hoje:oracao','meditacao:oracao'],entender:['hoje:vitrais','frases:fe'],biblia:['hoje:evangelho','vitrais:marcos'],vicio:['exame:luta','hoje:exame','novena:miguel'],
    familia:['intencao:familia','meditacao:familia'],sofrimento:['hoje:consolo','meditacao:consolo','sem-humor'],vocacao:['intencao:vocacao','hoje:discernir'],constancia:['hoje:lampada','lembretes']},
   fala:{convertido:'Ninguém muda tudo de uma vez. Eu tentei. Escolha até 3 coisas para começar.',
    estudioso:'Prioridade clara dá resultado. O que você quer viver primeiro? Até 3.',
    guerreiro:'Uma batalha de cada vez. Escolha até 3 frentes.',
    simples:'Comece pelo que mais aperta o coração. Escolha até 3.',
    pastor:'Me diga por onde começar, e eu organizo o resto. Escolha até 3.',
    mae:'O que o seu coração mais precisa agora? Escolha até 3.',
    missionario:'Toda viagem começa por um destino. Escolha até 3.',
    martir:'O essencial primeiro. Escolha até 3.'},
   h:{convertido:1},
   pontes:[
    {se:{estado:['viuvo','separado']},fala:{convertido:'Depois de tudo o que você viveu, o que o seu coração mais precisa agora? Escolha até 3.',
     estudioso:'Depois do que você viveu, vale começar pelo que mais pesa. Escolha até 3.',
     guerreiro:'Depois de uma batalha dessas, a gente recomeça com cuidado. Escolha até 3.',
     simples:'Depois de tudo o que você passou, comece pelo que mais aperta o coração. Até 3.',
     pastor:'Já acompanhei muita gente nessa fase. O que você mais precisa agora? Escolha até 3.',
     mae:'Depois de tudo o que você viveu, o que mais precisa de cuidado? Escolha até 3.',
     missionario:'Depois de um trecho difícil da estrada, por onde recomeçar? Escolha até 3.',
     martir:'Depois da dor, o essencial. Escolha até 3.'}},
    {se:{fe:['firme']},fala:{convertido:'Você já reza firme. Que bom! Onde você quer crescer agora? Escolha até 3.',
     estudioso:'Com a base firme, dá para escolher onde aprofundar. Escolha até 3.',
     guerreiro:'Base firme, então vamos avançar. Escolha até 3 frentes.',
     simples:'Você já reza firme. Onde o seu coração quer crescer? Escolha até 3.',
     pastor:'Com quem já reza firme, eu pergunto onde quer crescer. Escolha até 3.',
     mae:'Você já reza firme. Onde quer crescer agora? Escolha até 3.',
     missionario:'A base está firme. Para onde a estrada vai agora? Escolha até 3.',
     martir:'Firmeza é para ir mais fundo. Escolha até 3.'}}],
   reacao:{
    vicio:{convertido:'Sei bem como é. O primeiro passo é não lutar sem ajuda.',
     estudioso:'Todo vício tem um padrão. O exame do dia vai te ajudar a enxergar o seu.',
     guerreiro:'Briga feia é comigo. Mas vamos com estratégia, não com raiva.',
     simples:'Coragem. A gente cai, levanta e recomeça. Deus não cansa.',
     pastor:'Vamos com calma e com estratégia. E sem vergonha de pedir ajuda.',
     mae:'Você não precisa lutar sem ajuda. Vamos juntos.',
     missionario:'Toda estrada tem buraco. A gente cai, levanta e segue.',
     martir:'A liberdade custa, mas vale. Um dia de cada vez.'},
    sofrimento:{todos:'Sinto muito pelo que você está passando. O Lumen vai trazer orações de consolo e salmos para esses dias.'},
    vocacao:{todos:'Discernir é escutar. Vamos rezar por isso todos os dias.'},
    sacramento:{todos:'Vamos juntos até esse dia. O Lumen acompanha cada passo.'}},
   hr:{vicio:{guerreiro:1}}},

  {id:'tempo',cap:'ritmo',campo:'regra.tempo',tipo:'um',tema:'ritmo',sabe:'regra.tempo',
   titulo:'Quanto tempo por dia você consegue dar a Deus, de verdade?',sub:'Melhor pouco todo dia do que muito de vez em quando.',
   ops:[['5','Uns 5 minutos'],['15','Uns 15 minutos'],['30','Uns 30 minutos'],['60','Cerca de 1 hora']],
   efeitos:{'5':['tempo:0'],'15':['tempo:1'],'30':['tempo:2'],'60':['tempo:3']},
   fala:{convertido:'Promessa grande eu já fiz e não cumpri. Quanto tempo por dia você consegue, de verdade?',
    estudioso:'Melhor um número real do que um ideal. Quanto tempo por dia você consegue dar a Deus?',
    guerreiro:'Disciplina começa no realista. Quanto tempo por dia você consegue?',
    simples:'Pouco e todo dia vale mais que muito de vez em quando. Quanto tempo você consegue?',
    pastor:'Sem chute alto, hein? Quanto tempo por dia você consegue dar a Deus?',
    mae:'Quanto tempo por dia você consegue dar a Deus? Pode ser pouco.',
    missionario:'Quanto de estrada por dia? Escolha o que dá para manter.',
    martir:'Fidelidade se mede no dia a dia. Quanto tempo você consegue?'},
   h:{convertido:1,pastor:1},
   pontes:[{se:{tambem:['pais']},fala:{convertido:'Com filhos em casa, tempo vira ouro. Quanto você consegue dar a Deus por dia, de verdade?',
     estudioso:'Com filhos, o tempo é curto e vale muito. Quanto você consegue dar a Deus por dia?',
     guerreiro:'Quem cuida de filho está sempre de plantão. Quanto tempo por dia você consegue?',
     simples:'Com filhos, até cinco minutos são um tesouro. Quanto você consegue por dia?',
     pastor:'Pai e mãe vivem correndo, eu sei. Quanto tempo por dia você consegue dar a Deus?',
     mae:'Com filhos, o tempo é pouco. Quanto você consegue dar a Deus por dia?',
     missionario:'Com filhos, a estrada é cheia. Quanto tempo por dia dá para manter?',
     martir:'Cuidar dos filhos também é oferta. Quanto tempo por dia você consegue dar a Deus?'}}],
   serio:{convertido:'Quanto tempo por dia você consegue dar a Deus, de verdade? Pode ser pouco.',pastor:'Quanto tempo por dia você consegue dar a Deus? Sem pressão.'},
   reacao:{
    '5':{convertido:'Cinco minutos? Eu comecei com menos. E olha onde fui parar.',
     estudioso:'Cinco minutos bem rezados valem mais que uma hora no automático. Pode confiar: eu fiz as contas.',
     guerreiro:'Cinco minutos, todo dia, sem falhar. Isso é disciplina de verdade.',
     simples:'Cinco minutos com amor já são um tesouro. Começamos por aí.',
     pastor:'Cinco minutos firmes valem mais que uma hora só no plano. Fechado.',
     mae:'Cinco minutos já é muito. Vamos começar.',
     missionario:'Cinco minutos por dia dão mais de 30 horas no ano. Bora.',
     martir:'Pouco, mas fiel. É assim que se começa.'},
    '60':{todos:'Uma hora por dia? Então vamos montar uma regra bonita e firme.'}},
   hr:{'5':{convertido:1,estudioso:1,missionario:1}},
   serioR:{'5':{convertido:'Cinco minutos todo dia já mudam muita coisa.',estudioso:'Cinco minutos bem rezados valem muito. Começamos por aí.',missionario:'Cinco minutos por dia já são um caminho. Vamos juntos.'}}},

  {id:'calma',cap:'ritmo',campo:'regra.calma',tipo:'um',tema:'ritmo',sabe:'regra.calma',
   titulo:'Em que hora do dia você tem mais calma?',sub:'As orações mais longas da sua regra vão para esse horário. A oração da manhã e o exame da noite continuam no começo e no fim do dia.',
   ops:[['manha','De manhã cedo'],['meio','No meio do dia'],['noite','À noite']],
   efeitos:{manha:['hora:manha'],meio:['hora:meio'],noite:['hora:noite']},
   fala:{convertido:'Eu rezava melhor quando a casa já dormia. E você, em que hora tem mais calma?',
    estudioso:'Para a regra caber no seu dia: em que hora você tem mais calma?',
    guerreiro:'Todo plano precisa de horário. Em que hora você tem mais calma?',
    simples:'Em que hora do dia o seu coração fica mais quieto?',
    pastor:'Vou montar os seus horários. Em que hora você tem mais calma?',
    mae:'Em que hora do dia você tem mais calma?',
    missionario:'Toda viagem tem hora de partir. Em que hora do dia você tem mais calma?',
    martir:'Em que hora do dia você tem mais calma?'}},

  {id:'leituras',cap:'ritmo',campo:'cam.vit',tipo:'varios',tema:'leitura',fonte:'vitrais',
   titulo:'Sua primeira janela',sub:'Já leu alguma destas? Toque para acender.',
   ops:[['mc','Evangelho segundo São Marcos'],['pio','Catecismo Maior de São Pio X'],['at','Atos dos Apóstolos'],['jo','Evangelho segundo São João']],
   opcional:true,
   efeitos:{mc:['vitral:acende'],pio:['vitral:acende'],at:['vitral:acende'],jo:['vitral:acende']},
   fala:{convertido:'Cada leitura acende um pedaço deste vitral. Já leu alguma destas?',
    estudioso:'Cada leitura acende um pedaço deste vitral. Já leu alguma destas?',
    guerreiro:'Cada leitura acende um pedaço deste vitral. Já leu alguma destas?',
    simples:'Cada leitura acende um pedaço deste vitral. Já leu alguma destas?',
    pastor:'Cada leitura acende um pedaço deste vitral. Já leu alguma destas?',
    mae:'Cada leitura acende um pedaço deste vitral. Já leu alguma destas?',
    missionario:'Cada leitura acende um pedaço deste vitral. Já leu alguma destas?',
    martir:'Cada leitura acende um pedaço deste vitral. Já leu alguma destas?'},
   pontes:[{se:{foco:['entender','biblia']},fala:{convertido:'Você quer entender a fé. Eu também quis, e comecei lendo. Já leu alguma destas?',
     estudioso:'Você quer entender a fé: este vitral é o melhor começo. Já leu alguma destas?',
     guerreiro:'Para entender a fé, comece por estas. Já leu alguma?',
     simples:'Você quer entender a fé. Comece por estas leituras. Já leu alguma?',
     pastor:'Para quem quer entender a fé, eu indico estas. Já leu alguma?',
     mae:'Para entender a fé, comece por estas. Já leu alguma?',
     missionario:'Você quer entender a fé: estas leituras são o mapa. Já leu alguma?',
     martir:'Para entender a fé, o essencial está aqui. Já leu alguma destas?'}}]}
 ],

 /* a última tela: "Seu caminho no Lumen" */
 final:{
  titulo:'Seu caminho no Lumen',
  fala:{convertido:'Pronto. Sem pressa e sem desistir: foi assim que Deus me alcançou.',
   estudioso:'Plano feito. Agora vem a parte de que eu mais gosto: começar.',
   guerreiro:'Missão definida. Ninguém fica santo em 7 dias. Com constância, aí sim.',
   simples:'Prontinho. Um passo por dia.',
   pastor:'Está montado. Daqui a 30 dias eu passo para saber como você está.',
   mae:'Está tudo pronto. Comece com calma, um dia de cada vez.',
   missionario:'Mochila pronta. A estrada começa hoje.',
   martir:'O caminho está traçado. Agora é ser fiel no pouco.'},
  h:{guerreiro:1,missionario:1},
  serio:{guerreiro:'Missão definida. Um passo por dia, com constância.',missionario:'Tudo pronto. A estrada começa hoje, no seu ritmo.'}
 },

 /* o que cada nota diz no "Seu caminho" */
 notas:{
  missa:'Primeiro passo: a Missa de domingo. É o que a Igreja pede a todos os católicos e vem antes de qualquer devoção.',
  volta:'Também: o caminho de volta à confissão, em 5 passos curtos. Está na aba Confissão.',
  'primeira-confissao':'A primeira confissão: converse com o padre da sua paróquia. O Lumen te ajuda a preparar.',
  catecumeno:'O Batismo se pede na paróquia. Procure a secretaria ou o padre e pergunte pela preparação de adultos (catecumenato).',
  'primeira-comunhao':'A Primeira Comunhão: a paróquia tem a preparação. Até lá, na Missa, você pode fazer a comunhão espiritual.',
  crisma:'A Crisma completa o Batismo. Pergunte na sua paróquia quando começa a próxima preparação.',
  'regra-comunidade':'A regra da sua comunidade vem primeiro. O Lumen acompanha, sem substituir.',
  separado:'A Igreja acompanha quem viveu uma separação. Se quiser conversar, procure o padre da sua paróquia.'
 },

 horarios:{
  manha:{manha:'07:00',evangelho:'07:15',medita:'07:30',dezena:'07:45',terco:'07:45',jacul:'10:00',angelus:'12:00',leitura:'19:00',exame:'22:30'},
  meio:{manha:'07:00',evangelho:'07:15',jacul:'10:00',angelus:'12:00',medita:'13:00',dezena:'13:20',terco:'13:20',leitura:'19:00',exame:'22:30'},
  noite:{manha:'07:00',evangelho:'07:15',jacul:'10:00',angelus:'12:00',leitura:'20:00',medita:'21:00',dezena:'21:15',terco:'21:15',exame:'22:30'}
 },

 /* conversa de 30 dias: duas perguntas rápidas, das mesmas da entrada */
 trinta:['fe','tempo']
};

/* ---------- a conta da adaptação: o app e o conferidor usam estas mesmas funções ---------- */
/* o que não é resposta mas vale como condição: menor de idade e o próximo sacramento que falta */
window.AB.entradaCtx=function(r,o){o=o||{};const s=(r&&r.sacramentos)||[];let prox='';
 if(s.includes('nenhum'))prox='batismo';
 else if(s.includes('batismo')&&!s.includes('ordem')){if(!s.includes('comunhao'))prox='comunhao';else if(!s.includes('crisma'))prox='crisma'}
 return {menor:o.idade!=null&&o.idade<18,prox}};
/* {se:{id:[valores]},nao:{...}}: todas as chaves de se precisam bater; nenhuma de nao pode bater */
window.AB.entradaSe=function(c,r,x){if(!c)return true;r=r||{};x=x||{};
 const tem=(k,vals)=>{const a=(k in x)?x[k]:r[k];const l=Array.isArray(a)?a:(a===undefined||a===null||a==='')?[]:[a];return vals.some(v=>l.includes(v))};
 if(c.se&&!Object.keys(c.se).every(k=>tem(k,c.se[k])))return false;
 if(c.nao&&Object.keys(c.nao).some(k=>tem(k,c.nao[k])))return false;return true};
window.AB.entradaVisivel=function(q,r,x){return window.AB.entradaSe(q.cond,r,x)};
window.AB.entradaOps=function(q,r,x){x=x||{};const SE=window.AB.entradaSe;
 return q.ops.filter(o=>(!x.menor||!q.menor||q.menor.includes(o[0]))&&SE(o[2],r,x)).map(o=>{let t=o[1];
  const m=o[2]&&o[2].rot&&o[2].rot.find(v=>SE(v,r,x));if(m)t=m.t;if(x.menor&&q.menorRotulo&&q.menorRotulo[o[0]])t=q.menorRotulo[o[0]];return [o[0],t]})};
window.AB.entradaTitulo=function(q,r,x){const m=(q.titulos||[]).find(v=>window.AB.entradaSe(v,r,x));return m?m.t:q.titulo};
window.AB.entradaPonte=function(q,r,x){return (q.pontes||[]).find(v=>window.AB.entradaSe(v,r,x))||null};
window.AB.entradaFala=function(q,r,x,tipo,semHumor){const src=window.AB.entradaPonte(q,r,x)||q,f=src.fala||{};if(f.todos!==undefined)return f.todos;
 if(semHumor&&src.h&&src.h[tipo]&&src.serio&&src.serio[tipo])return src.serio[tipo];return f[tipo]||''};
/* tira as respostas que deixaram de valer (pergunta que sumiu ou opção que sumiu porque a pessoa voltou e mudou algo) */
window.AB.entradaLimpa=function(r,o){const E=window.AB.entrada,out={};r=r||{};
 E.perguntas.forEach(q=>{const x=window.AB.entradaCtx(out,o);if(!window.AB.entradaVisivel(q,out,x))return;const a=r[q.id];if(a===undefined||a===null||a==='')return;
  const ok=new Set(window.AB.entradaOps(q,out,x).map(v=>v[0]));if(Array.isArray(a)){const l=a.filter(v=>ok.has(v));if(l.length)out[q.id]=l}else if(ok.has(a))out[q.id]=a});return out};

/* o plano que sai das respostas: usado pela entrada do app e pelo conferidor (a mesma conta nos dois) */
window.AB.entradaPlano=function(r0,o){
 const E=window.AB.entrada,efs=[],efsNuvem=[];o=o||{};const r=window.AB.entradaLimpa(r0,o),x=window.AB.entradaCtx(r,o);
 E.perguntas.forEach(q=>{const a=r[q.id];if(a===undefined)return;const arr=Array.isArray(a)?a:[a];
  arr.forEach(v=>{const l=(q.efeitos||{})[v]||[];efs.push(...l);if(!q.aparelho)efsNuvem.push(...l)}); /* efeitos de perguntas 'aparelho' (confissão) não vão para a regra da nuvem */
  if(q.falta&&arr.length&&!arr.includes('nenhum'))Object.entries(q.falta).forEach(([v,t])=>{if(!arr.includes(v)){efs.push(t);if(!q.aparelho)efsNuvem.push(t)}});
 });
 const num=p=>{const t=efs.find(e=>e.startsWith(p));return t?+t.slice(p.length):0};
 const g=Math.min(num('grau:'),num('tempo:')),calma=(efs.find(e=>e.startsWith('hora:'))||'hora:manha').slice(5);
 const ids=((o.base||[])[g]||[]).slice(),H=E.horarios[calma]||{},horas={};ids.forEach(k=>{if(H[k])horas[k]=H[k]});
 const uniq=(pre,fora)=>[...new Set(efs.filter(e=>e.startsWith(pre)).map(e=>e.slice(pre.length)).filter(e=>!(fora||[]).includes(e)))];
 let notas=uniq('nota:');if(efs.includes('volta'))notas.push('volta');
 /* quem já está se preparando (ou tem data) não recebe a nota de procurar a preparação na paróquia */
 if(['preparando','data'].includes(r.prep)){const nx={comunhao:'primeira-comunhao',crisma:'crisma'}[x.prox];if(nx)notas=notas.filter(n=>n!==nx)}
 const trilhas={};efs.filter(e=>e.startsWith('trilha:prox:')).forEach(e=>{if(x.prox)trilhas[x.prox]=Math.max(trilhas[x.prox]||0,+e.slice(12))});
 let conf=null;efs.filter(e=>e.startsWith('trilha:conf:')).forEach(e=>{conf={k:r.confissao==='nunca'?'primeira':'volta',p:Math.max(conf?conf.p:0,+e.slice(12))}});
 return {grau:g,ids,horas,calma,missa:efs.includes('regra:missa-semana')?'semana':'domingo',notas,
  exame:uniq('exame:',['luta']),luta:efs.includes('exame:luta'),hoje:uniq('hoje:'),intencoes:uniq('intencao:'),santos:uniq('santo:'),
  semHumor:efs.includes('sem-humor'),volta:efs.includes('volta'),trilhas,conf,prox:x.prox,r,efs,efsNuvem};
};
