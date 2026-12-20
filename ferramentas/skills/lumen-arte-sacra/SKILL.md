---
name: lumen-arte-sacra
description: Use para achar, conferir e preparar arte sacra em domínio público para o Lumen (mistérios, Via-Sacra, topo do Hoje, orações, novenas, meditação): licença, crédito, recorte e arquivo webp.
---

# Arte sacra livre de direitos para o Lumen

Toda pintura do Lumen precisa ser livre de direitos, ter o crédito certo e ser leve no celular. Esta skill diz onde buscar, como conferir a licença e como preparar o arquivo. Os scripts ficam em `scripts/` (Python 3 com Pillow).

## Regra de ouro: só domínio público

- **O artista morreu há mais de 70 anos.** É a regra do Brasil (Lei 9.610/98) e da Espanha e da União Europeia. Velhos mestres, ícones antigos e pinturas acadêmicas do século XIX costumam passar; arte do século XX quase nunca.
- **Foto de pintura (obra plana):** na União Europeia, a reprodução fiel de uma obra em domínio público também é livre (Diretiva 2019/790, art. 14). No Wikimedia Commons ela aparece com a marca **PD-Art**.
- **Escultura, vitral fotografado, igreja, objeto (3D):** a foto tem direito do fotógrafo. Use só se a própria foto for CC0, domínio público ou CC BY (com o crédito do fotógrafo).
- **Onde buscar:** Wikimedia Commons (a licença está na página do arquivo). Museus com acervo aberto: Metropolitan (Open Access, CC0), Rijksmuseum, National Gallery of Art de Washington, Art Institute of Chicago, Getty. O site do Museu do Prado restringe o reuso das imagens: use a cópia do Commons marcada PD-Art.
- **Nunca:** imagem gerada por IA, santinho moderno, ícone de pintor vivo, banco de imagens, Pinterest, foto sem licença clara. Na dúvida, não use e avise o Pedro.

## Conteúdo certo

- A obra mostra exatamente o mistério, a estação ou a festa (ex.: Anunciação para o 1º mistério gozoso; Simão de Cirene para a 5ª estação).
- Tradição católica e decoro de um app para famílias: evite nudez desnecessária e obras de tema profano.
- Título em português como nos museus brasileiros; data como "1601", "c. 1600" ou "1562–1563"; local atual da obra ("National Gallery, Londres").
- Não invente atribuições: se o Commons diz "atribuído a" ou "oficina de", escreva assim.

## Passo a passo

1. **Buscar.** `WebSearch` com "commons.wikimedia.org <tema> <artista>" ou pelo tema em inglês ("Annunciation Fra Angelico"). Prefira arquivos grandes (1500 px ou mais) e sem moldura.
2. **Conferir a página do arquivo** (`WebFetch` da página `commons.wikimedia.org/wiki/File:...`): autor, data, local, licença (PD-Art, PD-old-100, PD-old-70, CC0 ou Public domain). Guarde a URL.
3. **Pegar o arquivo.** Se o terminal tiver acesso à rede, baixe o original pelo link "Arquivo original" da página. Se não tiver, peça ao Pedro para mandar a imagem no chat (ele baixa pelo celular) e use o anexo.
4. **Preparar** (de dentro da pasta da skill):
   ```bash
   python3 -I scripts/preparar_arte.py IMAGEM CHAVE --autor "..." --obra "..." --data "..." --local "..." \
     --url "https://commons.wikimedia.org/wiki/File:..." --licenca "PD-Art (PD-old-100)" --foco "50% 40%" \
     [--larga] --app /caminho/lumen-app
   ```
   `--larga` é para cabeçalho de tela e topo do Hoje (até 1400 px). Sem ela: até 900×1100, como os mistérios. O script grava `arte/CHAVE.webp` (até 250 KB), o crédito em `js/arte.js` e a fonte com a licença em `ferramentas/arte/fontes.json`.
5. **Escolher o foco** (`object-position`, "X% Y%") olhando a imagem: o rosto ou a ação principal tem de aparecer no recorte horizontal do cabeçalho e no card.
6. **Conferir:** `python3 -I scripts/conferir_arte.py /caminho/lumen-app` → zero erros. Avisos de "sem fonte" mostram obras antigas que ainda não têm a URL e a licença registradas.
7. **Ligar no app:**
   - Chaves: `g1–g5` mistérios gozosos, `l1–l5` luminosos, `d1–d5` dolorosos, `r1–r5` gloriosos, `v1–v14` Via-Sacra, `x_*` extras.
   - `OBRAS[tempo]` em `js/app.js` define a obra do dia e o topo do Hoje (advento, natal, quaresma, pascoa, comum); `TOPO_FESTA` dá a obra das grandes festas; `TABARTE` define o cabeçalho de cada aba.
8. **Olhar no app** no Preto e no Branco (o topo do Hoje apaga e funde a pintura no fundo) e só publicar com o ok do Pedro.

## Cuidados

- O crédito aparece na tela ("obra · autor"); não tire.
- Uma obra por arquivo; não junte nem pinte por cima.
- O canal Abaixo do Óbvio não entra no app.
