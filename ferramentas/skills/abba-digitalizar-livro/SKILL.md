---
name: abba-digitalizar-livro
description: "Use quando Pedro mandar um PDF para virar livro no app Lumen (antes Abba): extrai o texto (ou faz OCR se for escaneado), separa capítulos, numera páginas, cria a capa e publica em \"Preparados pelo Claude\"."
---

# Digitalizar livro para o Lumen (antes Abba)

Pedro só manda o PDF no chat. Todo o resto é com você, sem perguntas, até o livro aparecer no app. O Lumen (nome novo do Abba) é um artefato do Pedro (slug `25145023-47c3-4f1c-94aa-1e9b80e81fe9`); os livros ficam na pasta `livros/` dele e aparecem em Estudo › Biblioteca › Preparados pelo Claude.

## O que o processo entrega

- Texto em Markdown: `# Livro/Parte`, `## N. Capítulo`, parágrafos separados por linha em branco, `*itálico*`, `> ` para linhas centralizadas (epígrafes, sumários).
- `⟦N⟧` onde começa a página N do PDF (o leitor mostra o número na margem e permite "ir para a página").
- `⟨k⟩` onde há nota de rodapé, ligada a `<id>.notas.json` (`{k: {"n": número original, "t": texto}}`); no app a nota abre ao tocar no número.
- Revisão automática: erros de digitalização (espaço antes de pontuação, palavras partidas pela diagramação, ponto no lugar de vírgula, parágrafo quebrado no meio da frase, aspas soltas) e grafia nova do Acordo (idéia → ideia, freqüente → frequente, vêem → veem). Cada mudança vai para a lista `rev` do índice, que o app mostra na ficha do livro. Nunca se reescrevem as palavras do autor ou do tradutor.
- Capa desenhada no padrão de missal (pano, filete dourado, cruz, título em serifa antiga).

## Passos

1. **Copie o PDF** anexado para uma pasta de trabalho nova (`/tmp/livro-<algo>/`). Não mexa no original.
2. **Descubra título, autor, tradutor e tema** lendo o começo do PDF:
   `pdftotext -f 1 -l 3 LIVRO.pdf - | head -60`. Use o título da obra como está na capa (não o nome do arquivo). `--fonte` recebe a tradução/edição ("Tradução de …"). `--tema`: uma expressão curta (Espiritualidade, Teologia, Filosofia, Vida de santo, Mariologia, Liturgia…).
3. **Prepare a pasta de saída** vazia (`/tmp/livro-<algo>/saida`). Leia o `livros/index.json` atual do artefato (`list_files` e depois `read_file` desse caminho) e grave em `saida/index.json`, para o novo livro entrar junto com os anteriores. Se não existir, comece com `[]`.
4. **Rode um comando só**:
   ```bash
   python3 -I <pasta-da-skill>/scripts/processar.py LIVRO.pdf SAIDA --titulo "Título" --autor "Autor" \
     --fonte "Tradução de …" --tema "Espiritualidade" [--cor vinho|verde|azul|roxo|marrom|preto]
   ```
   - Detecta sozinho se o PDF tem texto ou é escaneado (OCR em português, ~1,5 s por página). Livro escaneado com mais de 300 páginas: rode em segundo plano e avise o Pedro que leva alguns minutos.
   - `--ortografia manter` só se o Pedro pedir a grafia original. `--capa pdf` usa a 1ª página do PDF como capa (só se ela for uma capa de verdade).
   - Código 3 = não achou título: o JSON traz o começo do PDF; decida e rode de novo.
   - Precisa de `pdfinfo`, `pdftotext`, `pdftoppm`, `pdfplumber`, `Pillow` e, para escaneados, `tesseract` com `por`. Se faltar algo, diga o quê e pare.
5. **Confira o relatório** (JSON impresso) antes de publicar:
   - `titulos`: a estrutura faz sentido (partes, livros, capítulos)? Títulos em caixa alta viram frase normal; nomes próprios ficam com maiúscula.
   - `paginas_sem_marca` vazio, `paragrafos_enormes` 0. Se não, abra o trecho no `.md` e veja o que houve.
   - `palavras_estranhas`: lixo de OCR (`p0r`, `rn` no lugar de `m`) ou símbolos. Corrija os evidentes no `.md` e acrescente à lista `rev` do índice (`{"tipo": "erro", "de": …, "para": …, "n": …}`).
   - `amostras`: leia; compare uma com a página do PDF (`pdftoppm -r 60 -f N -l N -png`) e veja se nada sumiu.
   - Olhe a capa `.jpg`.
   - Para conferir no leitor, sirva uma cópia do app com o novo `livros/` e teste com a skill abba-auditor.
6. **Publique** no artefato em modo patch: `list_files` para pegar a versão atual (`base_version`), depois `publish_files` com cada arquivo de `arquivos` do relatório como `livros/<nome>` (o `.md`, o `.notas.json` se houver, o `.jpg` e o `index.json`). Não envie nem apague mais nada.
7. **Avise o Pedro** em poucas linhas: onde está (Biblioteca › Preparados pelo Claude), quantas páginas e capítulos, quantas notas, quantas correções, e que a lista completa está na ficha do livro.

## Cuidados

- Fidelidade: nunca "melhore" o estilo, a pontuação intencional ou o vocabulário. Só erro de digitalização e grafia.
- Só digitalize livros que o Pedro tem o direito de ter; a área "Preparados" fica no artefato privado dele. Se ele quiser tornar o app público, lembre que livros com direitos autorais não podem ir junto.
- O canal Abaixo do Óbvio não entra no app.

## Scripts

- `scripts/processar.py`: o comando único (chama os outros).
- `scripts/preparar_livro.py`: PDF com texto (fontes, itálico, notas, títulos, revisão).
- `scripts/digitalizar.py`: PDF escaneado (OCR).
- `scripts/capa.py`: capa desenhada.
