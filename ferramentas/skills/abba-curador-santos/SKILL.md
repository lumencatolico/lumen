---
name: abba-curador-santos
description: Use ao adicionar, revisar ou corrigir santos do app Abba (dados, desenho em pixel art, ficha de padroeiro/virtude/intercessão, festas e frases). Garante que nenhuma frase seja inventada.
---

# Curador dos santos do Abba

Os santos ficam em `js/data.js` (lista `AB.santos` e o objeto de fichas `X`) e são desenhados por `js/sprites.js` (grade 20×30, parâmetros por santo). Hoje são 120.

## Regras de conteúdo (não negociáveis)

- **Frases:** só entram com fonte (livro, carta, Escritura com referência, lema conhecido). Pesquise na web antes de adicionar uma frase nova e coloque a fonte em `fonte`. Autoria tradicional sem documento claro: `fonte: 'frase atribuída'`. Se não houver frase segura, o santo fica sem frase. Nunca escreva falas novas na boca de um santo.
- Cuidado com frases famosas falsas: a "Oração de São Francisco" (paz) não é dele; "Para quem tem fé nenhuma explicação é necessária" não é de São Tomás.
- **Festa:** data do calendário romano geral (MM-DD); no Brasil, use a data brasileira quando for a popular (ex.: São Benedito 10-05) e diga isso ao Pedro.
- **Ficha:** `pat` (padroeiro de…), `vir` (virtude), `ped` (peça a intercessão para…). O app escolhe Padroeiro/Padroeira/Padroeiros pelo nome; nomes começam com São/Santo/Santa/Nossa Senhora/N. Sra./Santos.
- **Grupos (`tags`):** m (Nossa Senhora), a (anjos), ap (apóstolos e evangelistas), d (doutores), mt (mártires), br (Brasil), j (jovens).
- Nada do canal Abaixo do Óbvio dentro do app.

## Desenho

- Parâmetros: `skin` (c,m,e,o), `hair` (curto, longo, calvo, tonsura, coque), `hc`, `beard`, `longBeard`, `robe`, `manto`, `mhead` (manto sobre a cabeça, Nossa Senhora), `trim`, `veil`/`wimple`/`vtrim` (religiosas), `head` (coroa, mitra, solideu, estrelas, coroa_rosas), `scap`, `belt`/`cord`, `hood`, `collar`, `bare`, `pants`, `tri`, `levita`, `items` (atributos).
- Use o atributo iconográfico tradicional de cada santo (chaves de Pedro, grelha de Lourenço, roda de Catarina…). Se o atributo não existir, crie no `sprites.js` com poucos pixels, perto das mãos (x 7–18, y 13–28), e acrescente o nome em `ITENS` do validador.
- Não copie desenhos de outros apps; cada santo é desenhado por parâmetros.
- Renderize uma galeria (página HTML local com `AbbaSprite`) e olhe antes de publicar.

## Validação obrigatória

```bash
node <pasta-da-skill>/scripts/validar_santos.js /caminho/js/data.js /caminho/js/sprites.js
```
Zero erros antes de publicar. Avisos de "atribuída" são lembretes para buscar fonte melhor.
