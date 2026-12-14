/* Lumen: sons digitais suaves, gerados pelo navegador (sem arquivos). Ligados por padrão; desligar em Você › Aparência.
   Silêncio sempre na Confissão e na Meditação. */
(function(){
let ctx=null;
const ligado=()=>{try{return localStorage.getItem('lumen-sons')!=='0'}catch(e){return true}};
const silencio=()=>/^#(confissao|meditacao)\b/.test(location.hash);
function nota(f,ini,dur,vol,tipo){const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+ini;
 o.type=tipo||'sine';o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.006);
 g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+dur+.02)}
function folha(){const n=Math.floor(ctx.sampleRate*.14),b=ctx.createBuffer(1,n,ctx.sampleRate),d=b.getChannelData(0);
 for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/n);
 const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=b;f.type='bandpass';f.frequency.value=2400;f.Q.value=.8;g.gain.value=.05;
 s.connect(f).connect(g).connect(ctx.destination);s.start()}
const SONS={
 toque:()=>nota(1500,0,.045,.035,'triangle'),
 conta:()=>nota(880,0,.09,.05),
 dezena:()=>{nota(660,0,.5,.05);nota(990,.08,.6,.04)},
 pagina:folha,
 feito:()=>{[523,659,784].forEach((f,i)=>nota(f,i*.07,.55,.045))}
};
window.SOM=k=>{if(!ligado()||silencio()||!SONS[k])return;
 try{ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();if(ctx.state==='suspended')ctx.resume();SONS[k]()}catch(e){}};
// toque leve em botões, abas e links internos (ações com som próprio ficam de fora)
const PROPRIO=new Set(['ternext','rch']);
document.addEventListener('click',e=>{const el=e.target.closest('button,a[href^="#"],[data-a]');
 if(!el||el.disabled||PROPRIO.has(el.dataset&&el.dataset.a))return;window.SOM('toque')},true);
})();
