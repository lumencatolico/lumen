# Lumen

Aplicativo católico pessoal de Pedro: terço, Via-Sacra, novenas, orações, confissão com exame de consciência, meditação, Escrituras, santos e uma biblioteca com leitor de livros. Em português e espanhol.

Endereço: https://lumencatolico.github.io/lumen/

Funciona como app instalável (PWA): abre-se o link no celular e usa-se "Adicionar à tela inicial". Login com Google pelo Firebase; só entra quem o dono autorizar.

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
| `js/es.js` | Espanhol. **Gerado**: edite `ferramentas/i18n/*.tsv` ou `es_*.js` e rode `python3 ferramentas/i18n/build.py` |
| `livros/index.json`, `livros/*.jpg` | Lista e capas dos livros preparados (públicas). O texto (`*.md`, `*.notas.json`) fica no Firestore |
| `sw.js`, `manifest.webmanifest`, `icons/` | Instalação e funcionamento sem internet |
| `firestore.rules` | Regras de segurança (troque `SEU_EMAIL`) e cole no console do Firebase |
| `ferramentas/livros/` | Scripts que transformam PDF em livro (`processar.py`) |

## Firestore

- `acesso/{email}`: quem pode entrar. O dono tem `mod: true` (criado sozinho no primeiro login dele).
- `users/{uid}/data/{seção}`: dados de cada pessoa (`{j: JSON}`), seções `perfil, rot, ter, ora, dia, nov, con, med, esc, liv, can, cam`.
- `users/{uid}/arquivos/{id}` (+ `/p/{n}`): textos de livros enviados pela pessoa. PDFs originais ficam só no aparelho (IndexedDB).
- `livros/{arquivo}` (+ `/p/{n}`): texto dos livros preparados, em partes de 250 mil caracteres.

Plano gratuito (Spark), sem Cloud Storage.

## Como publicar uma mudança

Faça o commit na branch `main`. O GitHub Pages publica sozinho em 1 ou 2 minutos. Se mudar arquivos do app, troque a versão em `sw.js` (`const V='lumen-vN'`) para os aparelhos buscarem a versão nova.

## Como adicionar um livro preparado

1. Rode `ferramentas/livros/processar.py` no PDF (veja `ferramentas/skills/abba-digitalizar-livro/SKILL.md`).
2. Coloque a capa `.jpg` em `livros/` e acrescente o livro em `livros/index.json` (commit).
3. Monte um arquivo de importação `{"tipo":"lumen-dados","v":1,"dados":{},"livros":{"nome.md":"...","nome.notas.json":"..."}}` e mande ao Pedro.
4. Pedro abre Você > Conta > Importar dados. Como moderador, os livros entram na biblioteca de todos.
