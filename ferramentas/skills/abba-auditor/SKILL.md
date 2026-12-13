---
name: "abba-auditor"
description: "Use antes de publicar qualquer mudança no app Abba, ou quando Pedro relatar um bug: testes em navegador com nuvem simulada, acessibilidade, tema escuro e checagem no visualizador real."
---

# Auditor do Abba

Nada vai para o ar sem passar por aqui. "Funcionou" só se diz com evidência (screenshot e zero erros).

## 1. Bug relatado: depuração sistemática

1. Reproduza primeiro (passos exatos, tela, tema, tamanho de tela).
2. Ache a causa raiz lendo o código; não corrija o sintoma.
3. Escreva o passo de teste que falha, corrija, rode de novo e veja passar.
4. Procure o mesmo padrão de bug em outras telas.

## 2. Teste em navegador com nuvem simulada

Sirva a pasta do app (`python3 -m http.server 8765`) e rode Playwright com o Chrome do sistema (`/usr/bin/google-chrome`), viewport 390×844 e depois 1100×800. Injete este mock com `context.add_init_script` (substitui db, user, assets e sample):

```js
(()=>{
 window.__blobs={};window.__db={};let n=0;
 const of=window.fetch.bind(window);
 window.fetch=async(u,o)=>{const s=String(u);const m=s.match(/\/_blob\/([^?#]+)/);if(m){const b=window.__blobs[decodeURIComponent(m[1])];return b?new Response(b):new Response('nf',{status:404})}return of(u,o)};
 const doc=p=>({get:async()=>{const v=window.__db[p];return {exists:!!v,data:()=>v?JSON.parse(v):undefined}},set:async d=>{window.__db[p]=JSON.stringify(d)}});
 const db={collection:c=>({doc:k=>doc(c+'/'+k)}),doc:p=>doc(p)};
 const user={id:async()=>'u1',isOwner:async()=>true,canEdit:async()=>true};
 const assets={upload:async b=>{const id='a'+(++n);window.__blobs[id]=b;return {id,url:'/_blob/'+id,sizeBytes:b.size,contentType:b.type}},delete:async id=>{delete window.__blobs[id]},list:async()=>({assets:[],usage:{}})};
 const sample=async(input,opts)=>{const t='Resposta simulada do Claude.';if(opts&&opts.onText)opts.onText({text:t,delta:t});return {text:t,truncated:false}};
 sample.json=async input=>input.includes('correcoes')?{correcoes:[{de:'memoria',para:'memória',motivo:'acento'}]}:{itens:[{nome:'Calúnia',mandamento:'8º mandamento',gravidade:'grave',explicacao:'Teste.'}]};
 sample.limits=async()=>({images:true});
 window.claude={use:async k=>({db,user,assets,sample})[k]||null};
})();
```

Bloqueie `fonts.googleapis.com` na rota (sem rede aqui). Para testar PDFs, gere um com `page.pdf()` do próprio Chrome (com cabeçalho e número de página) e um escaneado (páginas em imagem com Pillow).

Roteiro mínimo (capture `pageerror` e `console.error`; exigir zero):
- boas-vindas completas (nome, santo) → Hoje (fita litúrgica, santo do dia, Agora, fala do dia, rotina)
- toque no santo do topo (balão), Santos (filtros, santinho que vira)
- Terço (rosário e misericórdia), Via-Sacra, Novena (criar e rezar um dia)
- Confissão (marcar item, IA, Rever, Depois)
- Biblioteca: enviar PDF → livro → leitor (marcador, página, resumo, citação) → Citações
- Meditação (cronômetro anda), Escrituras (capítulo marca a rotina sozinho)
- Você (estatísticas, conquistas), tema escuro em Hoje e Santos
- dados antigos: semeie localStorage com o formato anterior e confira a migração

## 3. Qualidade e acessibilidade

- Nada estoura a largura em 360 px; toques ≥ 44 px; foco visível; contraste legível nos dois temas.
- Textos: erro diz o que houve e o que fazer; vazio convida à ação.
- `prefers-reduced-motion` desliga as animações.

## 4. Visualizador real

Use a skill artifact-emulator na pasta do app (SOURCE = pasta com index.html, js/, lib/). Exija a marca `ready` e nenhum erro do artefato (falha de fontes da internet é do ambiente, não do app).

## 5. Relatório

Antes de publicar, liste: o que foi testado, bugs encontrados e corrigidos, o que não deu para testar (ex.: iPhone real, conta real). Só então publique.