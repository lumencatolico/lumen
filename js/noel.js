/* Lumen: o app inteiro vira Natal, de 24/12 a 10/01, para todos. Depois, cada um volta sozinho para a sua cor.
   Tudo aqui é cenário e fica ATRÁS do texto: céu com estrelas, neve leve e Belém no horizonte; e a guirlanda no alto da página.
   As cores ficam no index.html (html.noel). A Confissão é sóbria: só a noite e as estrelas, sem neve, sem vila e sem guirlanda.
   Com movimento reduzido não há neve nem piscar. O desenho é em pixel, como os santos. */
(function(){
const PX=(w,h,un,cel)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w*un}" height="${h*un}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges">${cel}</svg>`;
const uri=s=>`url("data:image/svg+xml,${encodeURIComponent(s)}")`;
const r=(x,y,w,h,f)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`;
/* número "sorteado" que não muda: o mesmo desenho em todo aparelho */
const acaso=n=>{const v=Math.sin(n*127.1)*43758.5453;return v-Math.floor(v)};
function guirlanda(){const W=72,H=17,V=['#1d4a33','#2a6241','#3b7d52','#153726'];let g='',l1='',l2='';
 const y0=x=>2+Math.round(8*Math.sin(Math.PI*(x+.5)/W));
 for(let x=0;x<W;x++){const y=y0(x),b=acaso(x),c=acaso(x+300);g+=r(x,y,1,3,V[1])+r(x,y-1-(b>.5?1:0),1,2,V[b>.72?2:0]);g+=r(x,y+3,1,1+(c>.45?1:0)+(c>.82?1:0),V[c>.6?3:0]);if(x%5===2)g+=r(x,y+1,1,1,V[2])}
 [[9,'#c5303c'],[36,'#c5303c'],[63,'#c5303c']].forEach(([x,f])=>{const y=y0(x)+2;g+=r(x,y,2,2,f)+r(x+2,y+1,1,1,'#8e1c27')+r(x-1,y+1,1,1,f)+r(x,y,1,1,'#f08a8f')});
 const luz=(x,f)=>{const y=y0(x)+4;return r(x,y-1,1,1,'#0c1a12')+r(x-1,y,3,3,f+'')+r(x,y,1,1,'#fffbe8')};
 [18,50].forEach(x=>l1+=luz(x,'#ffd36b'));[27,44].forEach(x=>l2+=luz(x,x===27?'#ffe9b0':'#ff9d5c'));
 return [PX(W,H,2,g),PX(W,H,2,l1),PX(W,H,2,l2)]}
function belem(){const W=220,H=62,C='#101b40',D='#0c1534',J='#b98a45';let h='';
 for(let x=0;x<W;x++){const y=30+Math.round(5*Math.sin(x/19)+3*Math.sin(x/7+2));h+=r(x,y,1,H-y,D)}
 const casa=(x,y,w,a,cup)=>{h+=r(x,y,w,H-y,C);h+=r(x,y,w,1,'#182655');if(cup){h+=r(x+2,y-1,w-4,1,C)+r(x+3,y-2,w-6,1,C)+r(x+4,y-3,w-8,1,C)}
  for(let i=0;i<a;i++){const jx=x+2+((i*5)%Math.max(1,w-4)),jy=y+3+Math.floor(i/2)*6;h+=r(jx,jy,1,2,J)}};
 casa(8,30,14,2);casa(20,25,12,2,1);casa(31,33,17,3);casa(54,28,13,2);casa(66,34,15,2,1);casa(97,31,16,3);casa(112,24,11,2,1);casa(122,33,18,2);casa(150,29,14,2);casa(163,34,16,3,1);casa(190,30,13,2);casa(202,35,15,2);
 const palma=x=>{h+=r(x,25,1,14,D)+r(x-3,24,7,1,D)+r(x-4,25,2,1,D)+r(x+4,25,2,1,D)+r(x-2,23,2,1,D)+r(x+2,23,2,1,D)+r(x-5,26,1,2,D)+r(x+6,26,1,2,D)};palma(49);palma(89);palma(146);palma(184);
 h+=r(0,45,W,H-45,'#0b132f');return PX(W,H,2,h)}
function neveBeira(){const W=80;let g='';for(let x=0;x<W;x++){const t=2+Math.round(1.1+1.1*Math.sin(x*Math.PI/20-1)+.7*Math.sin(x*Math.PI/8)),p=x%80,e=[[6,3],[7,4],[8,2],[21,2],[22,3],[34,2],[35,5],[36,3],[52,2],[53,3],[54,2],[66,4],[67,2]].find(q=>q[0]===p),d=1+(e?e[1]:0);g+=r(x,5-t,1,t+d,'#fbfdff')+r(x,4+d,1,1,'#c3d2f3')+(t>3?r(x,5-t,1,1,'#ffffff'):'')}return PX(W,11,2,g)}
let feito=false;
function monta(){if(feito)return;feito=true;const [g,l1,l2]=guirlanda(),de=document.documentElement.style;
 de.setProperty('--noel-g',uri(g));de.setProperty('--noel-l1',uri(l1));de.setProperty('--noel-l2',uri(l2));de.setProperty('--noel-b',uri(belem()));de.setProperty('--noel-n',uri(neveBeira()))}
/* neve: poucos flocos, devagar, 30 quadros por segundo, parada quando o app não está à vista */
let cv=null,cx=null,F=[],raf=0,ult=0,L=0,A=0;
const parado=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
function mede(){const d=1; /* os flocos são quadradinhos: não precisa de mais resolução */L=innerWidth;A=innerHeight;cv.width=L*d;cv.height=A*d;cx.setTransform(d,0,0,d,0,0);
 const n=Math.round(Math.min(26,L*A/14000));F=Array.from({length:n},(_,i)=>{const p=Math.random();return {x:Math.random()*L,y:Math.random()*A,t:p<.72?2:3,v:9+p*17,b:Math.random()*6.28,o:.16+p*.24}})}
let rola=0;addEventListener('scroll',()=>{rola=performance.now()+130},{passive:true}); /* rolando a tela, a neve espera: a rolagem vem primeiro */
function pinta(t){raf=requestAnimationFrame(pinta);if(t<rola){ult=t;return}if(t-ult<32)return;const dt=Math.min(.08,(t-ult)/1000);ult=t;cx.clearRect(0,0,L,A);cx.fillStyle='#eaf1ff';
 for(const f of F){f.y+=f.v*dt;f.b+=dt*.7;const x=f.x+Math.sin(f.b)*9;if(f.y>A+5){f.y=-6;f.x=Math.random()*L}cx.globalAlpha=f.o;cx.fillRect(Math.round(x),Math.round(f.y),f.t,f.t)}}
function neve(liga){if(!cv)return;liga=liga&&!parado()&&!document.hidden&&!document.documentElement.classList.contains('leve');if(liga&&!raf){if(!F.length)mede();ult=performance.now();raf=requestAnimationFrame(pinta)}else if(!liga&&raf){cancelAnimationFrame(raf);raf=0;cx.clearRect(0,0,L,A)}}
let querNeve=false;
document.addEventListener('visibilitychange',()=>neve(querNeve));
addEventListener('resize',()=>{if(cv){mede()}});
/* chamado a cada tela: liga ou desliga o cenário; "sobria" é a Confissão */
window.LUMEN_CEU=function(liga,sobria){let e=document.getElementById('noel');if(!liga){if(e){neve(false);querNeve=false;e.remove();cv=null;F=[]}return}
 monta();if(!e){document.body.insertAdjacentHTML('afterbegin','<div id="noel" aria-hidden="true"><i class="ns a"></i><i class="ns b"></i><i class="nb"></i><canvas></canvas></div>');e=document.getElementById('noel');cv=e.querySelector('canvas');cx=cv.getContext('2d');mede()}
 e.classList.toggle('sob',!!sobria);querNeve=!sobria;neve(querNeve)};
})();
