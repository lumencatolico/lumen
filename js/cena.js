/* Lumen 2.0 · a chegada do santo: cena de cinema usada na entrada (quem vai caminhar com você), na troca de santo,
   na festa do santo e no fim de uma caminhada.
   Roteiro: a tela escurece e fecha em formato de cinema; o vitral acende de baixo para cima, atrás; o santo aparece em
   silhueta e a luz o revela; ele faz o próprio gesto (js/reacoes.js) e a chuva é a dele (pétalas, chamas, estrelas…);
   o nome sobe letra por letra. Toque em qualquer lugar fecha. Com movimento reduzido, a cena não aparece. */
(function(){
const CAI=['petalas','rosas','lirios','folhas','graca','gotas','moedas','paes','lagrimas'],SOBE=['chamas','notas','coracoes','brasas','letras','cruzes','fumaca','trevos'];
const FORMA={petalas:'pet',rosas:'pet',lirios:'pet',folhas:'fol',graca:'luz',gotas:'got',lagrimas:'got',moedas:'moe',paes:'moe',chamas:'got',brasas:'luz',coracoes:'cor',cruzes:'cru',fumaca:'luz'};
const PIX={
 pet:'<path d="M2 0h3v1h1v3H5v1H4v1H2V5H1V4H0V2h1V1h1z"/>',fol:'<path d="M4 0h2v3H5v1H4v1H2v1H0V4h1V3h1V1h2z"/>',got:'<path d="M3 0h1v2h1v2H4v1H2V4H1V2h1V1h1z"/>',
 moe:'<path d="M2 0h3v1h1v3H5v1H2V4H1V1h1z"/>',luz:'<path d="M2 1h2v1h1v2H4v1H2V4H1V2h1z"/>',cor:'<path d="M1 0h2v1h1V0h2v1h1v2H6v1H5v1H4v1H3V5H2V4H1V3H0V1h1z"/>',
 cru:'<path d="M3 0h1v2h2v1H4v4H3V3H1V2h2z"/>',est:'<path d="M3 0h1v2h1v1h2v1H5v1H4v2H3V5H2V4H0V3h2V2h1z"/>'};
const rnd=(a,b)=>a+Math.random()*(b-a);
function chuva(fx,cor){const cai=CAI.includes(fx),sobe=SOBE.includes(fx),f=PIX[FORMA[fx]||'est'];let h='';
 for(let i=0;i<26;i++){const perto=i%6===0,t=perto?rnd(22,30):i%3?rnd(9,13):rnd(13,18);
  h+=`<svg viewBox="0 0 7 7" shape-rendering="crispEdges" class="cq ${cai?'cai':sobe?'sobe':'pisca'}${perto?' perto':''}" style="--x:${rnd(0,100).toFixed(1)}%;--y:${rnd(8,72).toFixed(1)}%;--v:${rnd(-14,14).toFixed(0)}vw;--g:${rnd(-260,260).toFixed(0)}deg;--t:${(cai||sobe?rnd(3.6,6.4):rnd(1.4,2.6)).toFixed(2)}s;--e:${(1.9+(i%13)*.14).toFixed(2)}s;width:${t.toFixed(0)}px;fill:${cai||sobe?cor:`color-mix(in srgb,${cor} 45%,#fff)`}">${f}</svg>`}
 return h}
function acende(jan){const P=[...jan.querySelectorAll('.vc path')];if(!P.length)return;
 const v=P.map(p=>{const m=/M\s*(-?[\d.]+)[ ,]+(-?[\d.]+)/.exec(p.getAttribute('d'))||[0,0,0];return [+m[2]+Math.random()*46,p]}).sort((a,b)=>b[0]-a[0]);
 const t0=performance.now()+350,D=1700;let n=0;
 (function q(t){if(!jan.isConnected)return;const x=Math.max(0,Math.min(1,(t-t0)/D)),k=Math.round((1-Math.pow(1-x,2))*v.length);while(n<k)v[n++][1].classList.add('on');if(n<v.length)requestAnimationFrame(q)})(performance.now())}
/* o = {linha, ok, vitral}; devolve uma promessa que termina quando a cena fecha */
window.cenaSanto=async function(s,o){o=o||{};const {SP,esc,RMOT,vitSvg}=window.LUMEN_CENA||{};if(!s||!SP||RMOT())return; /* o js/app.js empresta o desenho e o vitral */
 let svg='';try{svg=await Promise.race([vitSvg(o.vitral||'fund'),new Promise(r=>setTimeout(()=>r(''),500))])}catch(e){}
 const [, ,fx,cor]=((window.AB.reacoes||{})[s.id]||'reza inclina luz #ffffff').split(' ');
 const letras=[...s.n];let li=0;const nome=s.n.split(' ').map(w=>`<span class="cw">${[...w].map(c=>`<i style="--l:${li++}">${esc(c)}</i>`).join('')}</span>`).join(' ');
 return new Promise(fim=>{document.querySelectorAll('.cns').forEach(x=>x.remove());
  document.body.insertAdjacentHTML('beforeend',`<div class="cns ${o.vitral==='natal'?'presepio-c':''} ${s.n.length>23?'longo':''}" role="dialog" aria-modal="true" aria-label="${esc(s.n)} ${esc(o.linha||'')}" tabindex="-1" style="--cor:${esc(cor)};--dn:${(2.35+Math.min(.9,letras.length*.035)).toFixed(2)}s">
  <div class="cns-cam" aria-hidden="true"><div class="cns-jan">${svg.replace(/vsh-fund/g,'cns-vsh')}</div><div class="cns-luzes"><div class="cns-feixe"></div><div class="cns-feixe b"></div></div><div class="cns-chao"></div>
   <div class="cns-s"><span class="cns-halo"></span>${SP(s,'')}</div></div>
  <div class="cns-chuva" aria-hidden="true">${chuva(fx,cor)}</div><div class="cns-vin" aria-hidden="true"></div>
  <div class="cns-txt"><h2 aria-label="${esc(s.n)}"><span aria-hidden="true">${nome}</span></h2><p>${esc(o.linha||'vai caminhar com você')}</p><button class="cns-ok">${esc(o.ok||'Continuar')}</button></div>
  <span class="cns-b" aria-hidden="true"></span><span class="cns-b b" aria-hidden="true"></span></div>`);
  const el=document.querySelector('.cns'),sv=el.querySelector('.cns-s svg');let foi=false;const t0=performance.now();
  const fecha=()=>{if(foi)return;foi=true;document.removeEventListener('keydown',tec,true);el.classList.add('sai');setTimeout(()=>el.remove(),520);setTimeout(fim,260)};
  const tec=e=>{if(e.key==='Escape'||e.key==='Enter'){e.preventDefault();e.stopPropagation();fecha()}};
  document.addEventListener('keydown',tec,true);
  el.addEventListener('click',e=>{e.stopPropagation();if(performance.now()-t0>900)fecha()});
  try{el.focus({preventScroll:true})}catch(e){}
  acende(el.querySelector('.cns-jan'));
  setTimeout(()=>{if(sv)sv.classList.add('fim','reage')},2420);setTimeout(()=>{if(sv)sv.classList.remove('reage')},4200);
  if(navigator.vibrate)setTimeout(()=>{try{navigator.vibrate(18)}catch(e){}},1500)})};
})();
