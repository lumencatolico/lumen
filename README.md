# Lumen

Aplicativo católico pessoal de Pedro: terço, Via-Sacra, novenas, orações, confissão com exame de consciência, meditação, Escrituras, santos e uma biblioteca com leitor de livros. Em português e espanhol.

Endereço: https://lumencatolico.github.io/lumen/

Funciona como app instalável (PWA): abre-se o link no celular e usa-se "Adicionar à tela inicial". Login com Google pelo Firebase: qualquer pessoa entra; a biblioteca só abre para quem o moderador aprovar.

## Para o Claude (conta nova ou outra conversa)

Leia isto antes de mexer no projeto.

- **Dono:** Pedro (mora na Espanha). Ele decide antes de trabalho grande e se preocupa com o uso semanal do Claude: mostre o plano e o custo antes de começar.
- **Regras fixas:**
  - O canal "Abaixo do Óbvio" nunca entra no app.
  - Nunca inventar frases de santos. Frase só com fonte conferida; "tradução livre" quando for o caso.
  - Avisos da Igreja seguem as regras da Espanha (dias de preceito, abstinência).
  - Livros com direitos autorais nunca vão para este repositório público: o texto fica no Firestore, atrás do login.
- **Histórico:** o app nasceu como artefato do Claude ("Abba", depois "Lumen"), em https://claude.ai/artifact/5aZoRg92Ms3untRQDRoLQQ. Esta versão independente saiu dele em dezembro de 2026.
- **Skills do projeto** estão em `ferramentas/skills/` (guia, auditor, digitalizar livro, curador de santos, gestor de melhorias). Elas falam do artefato antigo; o código e as regras continuam valendo, mas a publicação agora é por este repositório (veja abaixo).

## Estrutura

| Caminho | O que é |
|---|---|
| `index.html` | Página única: estilos, telas e a ordem dos scripts |
| `js/app.js` | O app inteiro (telas, ações, leitor). Pede `window.claude.use('db'|'user'|'assets')` |
| `js/cloud.js` | Camada própria: login Google, Firestore, acesso por convite, moderador, importar e exportar. Responde ao `window.claude.use` no lugar do Claude |
| `js/config.js` | Configuração pública do Firebase |
| `js/data.js`, `js/exame.js`, `js/selo.js`, `js/sprites.js` | Dados: santos, orações, mistérios, exame de consciência, Selo dourado, desenhos |
| `js/confessa.js` | As frases simples dos 134 pecados, os mais comuns de cada mandamento e as opções de "Qual foi?". Conferir: `node ferramentas/confissao/conferir.js` |
| `js/es.js` | Espanhol. **Gerado**: edite `ferramentas/i18n/*.tsv` ou `es_*.js` e rode `python3 ferramentas/i18n/build.py` |
| `livros/index.json`, `livros/*.jpg` | Lista e capas dos livros (públicas) |
| `livros/*.md.enc`, `livros/*.notas.json.enc` | Texto dos livros, cifrado (AES-GCM). A chave fica só no Firestore (`livros/_chave`), legível por quem tem acesso |
| `sw.js`, `manifest.webmanifest`, `icons/` | Instalação e funcionamento sem internet |
| `firestore.rules` | Regras de segurança. O painel do moderador copia já com o e-mail do dono; cole no console do Firebase |
| `ferramentas/aviso.gs` | Avisos por e-mail (Apps Script no Gmail do moderador). O painel copia já preenchido |
| `ferramentas/livros/` | Scripts que transformam PDF em livro (`processar.py`) |
| `js/falas.js` | As falas do Lumen por aba e momento (hora, tempo litúrgico, sequência, volta, aniversário, festa do santo, espera, entrada). Sem aspas = fala do Lumen; entre aspas = texto real com fonte |
| `js/examedia.js` | Exame do dia em 5 passos: ~150 perguntas sobre o "hoje", um tema por dia da semana, rodízio sem repetir, propósito e luta particular. Tudo em `S.con.ex` (só no aparelho) |
| `js/arte.js`, `arte/*.webp` | Arte sacra em domínio público (Wikimedia Commons): 20 mistérios do terço e 14 estações da Via-Sacra, com autor, obra, data e museu |
| `js/natal.js` | Antífonas "Ó" (17 a 23/12) e o tempo do Natal dia a dia até o Batismo do Senhor. O visual de Natal liga sozinho de 25/12 ao Batismo (classe `natal` no `<html>`); prévia no Moderador |
| `js/quaresma.js` | Caminho da Quaresma: um passo por dia da Quarta-feira de Cinzas à Páscoa (47 dias) |
| `js/vitrais.js` + `vitrais/*.svg` | Vitrais da formação (Estudo › Vitrais): 3 janelas de 4 leituras livres de direitos; cada leitura acende uma faixa do vitral conforme o progresso (leitor do Lumen, capítulos marcados em Escrituras ou "Já li"). Os SVG saem de `ferramentas/vitrais/gerar.py` a partir de `arte/` |
| Lâmpada (em `js/app.js`) | Constância pela parábola das virgens (Mt 25): oração, leitura, exame, terço, meditação ou novena põem azeite; um dia sem azeite só diminui a chama, dois seguidos apagam |
| Assinatura e ajuda (em `js/app.js`/`js/cloud.js`) | Aviso "grátis até 08/01" no Hoje; seção Assinatura e Ajuda em Você. As mensagens de ajuda vão para `uso/{uid}.ajuda` e aparecem no painel do moderador (só o @usuário e o contato que a pessoa escrever). Livros com direitos: `fora`/`ate` + `link` em `livros/index.json` |
| `js/entrada.js` | Entrada 2.0: as perguntas (estado de vida, fé, Missa, sacramentos, preparação, confissão, ajuda para se confessar, foco, tempo, hora, leituras), as falas das 8 vozes dos santos, os horários da regra e a conta comum da adaptação (`AB.entradaCtx`, `entradaSe`, `entradaOps`, `entradaFala`, `entradaLimpa`, `entradaPlano`): perguntas que só aparecem para quem precisa, opções e títulos que mudam com as respostas anteriores e falas que lembram a resposta. A última confissão e a ajuda para se confessar ficam só no aparelho. Conferir sempre com `node ferramentas/entrada/conferir.js` antes de publicar (percorre 8 000 caminhos de respostas). |
| `js/progresso.js` | Progresso de cada pessoa: trilhas dos sacramentos (Batismo, Primeira Comunhão, Crisma; a da confissão só no aparelho), falas da Conversa do mês (o santo comenta a regra dos últimos 30 dias; mês difícil pergunta o que atrapalhou) e dos marcos (três semanas firmes, lâmpada 7 e 30 dias, passo, sacramento, confissão). A tela é Caminho › Seu progresso. Carregar depois de `js/data.js`. |
| Regra de vida (em `js/app.js`, bloco "Caminho") | Aba Caminho: perguntas do santo, degraus Semente/Raiz/Tronco/Fruto, "Com a Igreja", ano da Igreja, dias com Deus, lembretes por arquivo de calendário (.ics). Estado em `S.regra`; as práticas viram hábitos `rg-*` em `S.rot` |
| `js/filtro.js` | Filtro de nomes ofensivos e reservados (nome e @usuário). Teste: `node ferramentas/testes/filtro.test.js` (quase 2 mil variações ofensivas e 534 nomes comuns) |

## Firestore

- `acesso/{email}`: quem tem a biblioteca liberada. O dono tem `mod: true` (criado sozinho no primeiro login dele).
- A **confissão** (`con`) fica só no aparelho de cada pessoa: nunca vai para o Firestore.
- `pedidos/{email}`: pedidos de acesso à Biblioteca e à Confissão (`status: pendente | recusado`; aprovado = apagado e linha criada em `acesso`).
- `uso/{uid}`: quando e por quanto tempo cada pessoa usa o app (`seg`, `dias.{AAAA-MM-DD}`, `ultimo`, `ativo`, `desde`, `aparelho`). Só o dono lê todos. Nada sobre o que a pessoa reza ou confessa.
- `nomes/{usuario}`: dono de cada @nome de usuário (`uid`), para não haver repetidos.
- `config/geral`: `aviso` = endereço do Apps Script que manda os e-mails (pedido → e-mail ao dono com botão Aprovar, que abre `#aprovar=email`; aprovação → e-mail à pessoa).
- `users/{uid}/data/{seção}`: dados de cada pessoa (`{j: JSON}`), seções `perfil, rot, ter, ora, dia, nov, con, med, esc, liv, can, cam`.
- `users/{uid}/arquivos/{id}` (+ `/p/{n}`): textos de livros enviados pela pessoa. PDFs originais ficam só no aparelho (IndexedDB).
- `livros/{arquivo}` (+ `/p/{n}`): texto dos livros preparados, em partes de 250 mil caracteres.

Plano gratuito (Spark), sem Cloud Storage.

## Visual

Desde dezembro de 2026: C · Claustro. Letras Newsreader (títulos e frases) e Figtree (interface); EB Garamond só no leitor. Claro: pedra #f6f4ef, tinta #22201c, vinho #7f1d2d. Escuro: verde-noite #101614 com azul mariano #86aaf2. Logo: arco de claustro com cruz de luz (ícones em `icons/`). Abertura de ~2,5 s em `js/cloud.js`. Sem efeitos sonoros.

## Como publicar uma mudança

Faça o commit na branch `main`. O GitHub Pages publica sozinho em 1 ou 2 minutos. Se mudar arquivos do app, troque a versão em `sw.js` (`const V='lumen-vN'`) para os aparelhos buscarem a versão nova.

## Como adicionar um livro

Tudo automático, sem segredo nenhum: o Pedro manda o PDF no chat e o Claude faz o resto.

1. Rode `ferramentas/livros/processar.py` no PDF (veja `ferramentas/skills/abba-digitalizar-livro/SKILL.md`) e confira o relatório (estrutura, páginas, correções).
2. Tranque o texto com a chave pública do repositório: `OUT=livros node ferramentas/livros/cifrar2.js arquivo.md [arquivo.notas.json]`. Deixe o `.md` aberto **fora** do repositório: nunca faça commit do texto aberto.
3. Coloque a capa `.jpg` e os `.enc` em `livros/`, acrescente o livro em `livros/index.json` (o `processar.py` já faz isso se receber o `index.json` atual na pasta de saída), troque a versão em `sw.js` e faça o commit. O livro aparece para todos sozinho.

### Como funciona o cadeado

- `livros/chave-publica.json` (RSA-OAEP) só tranca. Fica no repositório de propósito.
- A chave privada que abre fica só no Firestore (`livros/_chave`, campo `p`), legível por quem tem a biblioteca liberada. O Pedro a importou uma vez (Você › Conta › Importar dados, arquivo com `"chavePrivada"`).
- Formato `.enc` v2: `LMN2` + chave AES do livro embrulhada com RSA (256 bytes) + iv (12) + texto AES-GCM.
- Os livros antigos (Confissões, Spe salvi) ainda usam o formato antigo, com a chave AES do campo `k`. Os dois formatos funcionam juntos. `cifrar.js` é o script antigo: não use mais.
