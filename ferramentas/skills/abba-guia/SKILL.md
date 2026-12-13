---
name: "abba-guia"
description: "Use antes de criar, alterar, depurar ou publicar o app Abba de Pedro: mapa do projeto, dados, padrão visual de missal e como publicar no mesmo link."
---

# Guia do Abba

O Abba é o app pessoal de oração, confissão e estudos de Pedro, publicado como artefato.

- Slug: `25145023-47c3-4f1c-94aa-1e9b80e81fe9`
- Link: https://claude.ai/artifact/5aZoRg92Ms3untRQDRoLQQ
- Sempre publique no MESMO artefato (os dados do Pedro ficam nele). Nunca crie outro.
- O canal Abaixo do Óbvio NÃO entra no Abba: nada de ideias de vídeo, roteiros ou referências a ele no app.

## Arquivos

| Arquivo | O que tem |
|---|---|
| `index.html` | casca, CSS (tokens do missal, componentes, animações), ordem dos scripts |
| `js/data.js` | santos (90) e fichas, orações, mistérios, exame de consciência, versículos, planos de leitura, canais, Via-Sacra, cores litúrgicas |
| `js/sprites.js` | motor de pixel art dos santos (`window.AbbaSprite(params, classe)`), grade 20×30 |
| `js/app.js` | estado e nuvem, liturgia (cálculo da Páscoa), rotas, telas (`V.*`), ações (`A.*`), leitor, conversão de PDF |
| `lib/pdf.js`, `lib/pdf.worker.js` | pdf.js legado (Apache 2.0), servido pelo próprio artefato |
| `livros/` (futuro) | livros preparados pelo Claude + `index.json` (ver skill abba-digitalizar-livro) |

Se a cópia local sumir, reconstrua a partir do artefato (`list_files` e leitura dos arquivos) antes de editar.

## Dados

- Capacidades declaradas: `db` (regras: raiz escrita só pelo dono; `data/users/{self}` escrita por interact), `user`, `assets`, `sample`. Ao adicionar capacidade: `declare_capabilities` ANTES de publicar o código que a usa.
- Cada pessoa grava em `data/users/<id>/<chave>`, privado até do dono. Chaves: perfil, rot, ter, ora, dia, nov, con, med, esc, liv, can (+ novas). Cada documento ≤ 256 KB: `save()` já protege; mantenha listas que crescem em chaves próprias.
- `localStorage` só espelha (prefixo `abba-`). Mudanças antes da nuvem responder ficam em `dirty` e sobem depois.
- Arquivos do usuário: `assets.upload` → guardar só o `id`; servir em `/_blob/<id>`.
- IA: `sample` / `sample.json`, sempre num clique, com erro tratado (`rate_limited`, `not_granted`).

## Padrão visual: missal impresso

- Papel `#fff`, tinta `#1c1614`, rubrica `#9b1b30`, ouro `#a67c22`; escuro em `prefers-color-scheme` e `data-theme`. Não use `light-dark()` (quebra iPhones antigos).
- EB Garamond (sagrado, títulos, leitor) + Source Sans 3 (interface).
- Divisões por filetes, não sombras; santinhos com topo em arco e filete dourado; fita na cor do tempo litúrgico.
- Animação: um momento orquestrado (santo descendo em Hoje) e respostas a toques; respeitar `prefers-reduced-motion`.
- Sem emoji, sem rótulos em caixa alta, sem "·" ligando metadados; textos em português do Brasil, verbos claros.
- Toques ≥ 44 px, entradas 16 px, foco visível, `aria-label` em botões só com ícone.

## Como trabalhar

1. Copie a pasta para um backup antes de mexer.
2. Edite; rode `node --check` em cada .js.
3. Rode a skill abba-auditor (testes com nuvem simulada + visualizador real).
4. Publique: `list_files` → `publish_files` modo `patch` com `base_version` atual, só os arquivos alterados. Confira que as capacidades continuam declaradas.
5. Conte ao Pedro o que mudou em poucas linhas, sem recapitular passos.

Frases de santos e dados de santos: siga a skill abba-curador-santos.