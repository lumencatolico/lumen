/* Abba — motor de ilustrações em pixel art (original, desenhado por código).
   Cada santo é descrito por parâmetros (pele, cabelo, hábito, manto, coroa, atributos)
   e vira um SVG de 20×30 "pixels". */
(function(){
const W=20,H=30;
const OUT='#2a1d17',GOLD='#e3b33c',GOLDD='#b8862a',HALO='#f8e7ae',WHITE='#f4f0e8',EYE='#2b1d16';
const SKIN={c:'#f3caa6',m:'#d9a37c',e:'#8b5838',o:'#c99068'};
function hx(h){h=h.replace('#','');return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16))}
function tohex(a){return '#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('')}
function tone(h,k){const c=hx(h);return tohex(k<0?c.map(v=>v*(1+k)):c.map(v=>v+(255-v)*k))}

function make(s){
  const g=[...Array(H)].map(()=>Array(W).fill(null));   // figura
  const bg=[...Array(H)].map(()=>Array(W).fill(null));  // auréola, asas
  const fx=[...Array(H)].map(()=>Array(W).fill(null));  // raios (sem contorno)
  const keep=new Set();                                  // pixels sem sombreado (olhos etc.)
  const set=(x,y,c,L)=>{L=L||g;if(x>=0&&x<W&&y>=0&&y<H&&c)L[y][x]=c};
  const row=(x0,x1,y,c,L)=>{for(let x=x0;x<=x1;x++)set(x,y,c,L)};
  const col=(x,y0,y1,c,L)=>{for(let y=y0;y<=y1;y++)set(x,y,c,L)};
  const pts=(a,c,L)=>{for(let i=0;i<a.length;i+=2)set(a[i],a[i+1],c,L)};
  const it=new Set(s.items||[]);
  const skin=SKIN[s.skin||'c'];
  const robe=s.robe||'#6b4a2f';
  const held=['livro','crucifixo','menino','chaves','ostensorio','caixa','vaso','fita'].some(k=>it.has(k));

  /* auréola */
  if(s.halo!==false){for(let y=0;y<16;y++)for(let x=0;x<W;x++){const d=Math.hypot(x+.5-10,y+.5-6.5);if(d<7.3)set(x,y,d>6.3?GOLDD:HALO,bg)}}
  /* aura de raios (Guadalupe) */
  if(it.has('aura')){for(let y=4;y<=28;y++){const hw=7+Math.floor((y-4)/8);if((y%2)===0){set(10-hw-1,y,GOLD,fx);set(9+hw+1,y,GOLD,fx)}}}
  /* asas */
  if(it.has('asas')){const wing=[[12,3],[13,3],[14,2],[15,2],[16,2],[17,2],[18,3],[19,3],[20,3],[21,4],[22,4]];
    wing.forEach(([y,w],i)=>{for(let k=0;k<w;k++){set(5-k,y,i%3===2?'#d8dde6':WHITE);set(14+k,y,i%3===2?'#d8dde6':WHITE)}})}

  /* corpo */
  if(s.bare){ // São Sebastião
    for(let y=11;y<=19;y++)row(7,12,y,skin);
    row(7,12,20,WHITE);row(7,12,21,WHITE);row(8,11,22,WHITE);
    for(let y=23;y<=28;y++){row(8,9,y,skin);row(10,11,y,skin)}
    pts([6,12,13,12,6,13,13,13],skin); // braços para trás
    set(8,29,'#5a3d2b');set(11,29,'#5a3d2b');
  } else if(s.pants){ // roupa moderna
    for(let y=11;y<=20;y++){const hw=4;row(10-hw,9+hw,y,robe)}
    for(let y=21;y<=28;y++){row(7,9,y,s.pants);row(10,12,y,s.pants)}
    set(10,24,tone(s.pants,-.25));set(9,24,tone(s.pants,-.25));
    row(6,9,29,WHITE);row(10,13,29,WHITE);
  } else {
    for(let y=11;y<=28;y++){const r=y-11;const hw=4+Math.floor(r*2/17)+(s.tri?Math.floor(r/5):0);row(10-hw,9+hw,y,robe)}
    if(!s.tri){set(7,29,'#5a3d2b');set(8,29,'#5a3d2b');set(11,29,'#5a3d2b');set(12,29,'#5a3d2b')}
  }
  if(!s.bare&&!s.pants){for(let y=21;y<=28;y++)for(const x of [8,11])if(g[y][x]===robe)g[y][x]=tone(robe,-.13)}
  /* escapulário / faixa central */
  if(s.scap){for(let y=12;y<=28;y++)row(8,11,y,s.scap)}
  /* manto nas laterais do corpo */
  if(s.manto&&!s.bare){
    for(let y=11;y<=28;y++){const r=y-11;const hw=4+Math.floor(r*2/17)+(s.tri?Math.floor(r/5):0);
      const w=s.tri?Math.max(2,Math.floor(hw*.6)):2+(y>18?1:0);
      row(10-hw,10-hw+w-1,y,s.manto);row(9+hw-w+1,9+hw,y,s.manto);
      if(s.trim&&!s.tri){set(10-hw+w,y,s.trim);set(9+hw-w,y,s.trim)}}
    if(s.tri&&s.trim){const hw=4+2+Math.floor(17/5);row(10-hw,9+hw,28,s.trim)}
  }
  if(it.has('estrelas')&&s.manto){for(let y=13;y<=27;y+=3){const r=y-11,hw=4+Math.floor(r*2/17)+(s.tri?Math.floor(r/5):0);set(10-hw+(y%2),y,GOLD);set(9+hw-(y%2),y,GOLD)}}
  /* cinto / cordão */
  if(s.belt&&!s.bare&&!s.pants){row(10-5,9+5,19,s.belt);if(s.cord){col(13,20,24,s.belt);set(13,25,s.belt);set(12,24,s.belt)}}
  /* gola / capuz */
  if(s.hood)row(6,13,11,tone(robe,-.2));
  if(s.collar)row(9,10,11,s.collar);

  /* cabeça */
  for(let y=4;y<=9;y++)row(7,12,y,skin);
  [[7,4],[12,4],[7,9],[12,9]].forEach(([x,y])=>g[y][x]=null);
  row(9,10,10,skin);
  /* cabelo */
  const hc=s.hc||'#5a3a22';
  switch(s.hair){
    case 'curto':row(8,11,3,hc);row(7,12,4,hc);set(7,5,hc);set(12,5,hc);break;
    case 'calvo':set(7,6,hc);set(12,6,hc);set(7,7,hc);set(12,7,hc);break;
    case 'tonsura':row(7,8,4,hc);row(11,12,4,hc);set(7,5,hc);set(12,5,hc);set(7,6,hc);set(12,6,hc);row(8,11,3,hc);row(9,10,3,skin);break;
    case 'longo':row(8,11,3,hc);row(7,12,4,hc);col(6,5,12,hc);col(13,5,12,hc);set(7,5,hc);set(12,5,hc);break;
    case 'coque':row(8,11,3,hc);row(7,12,4,hc);set(7,5,hc);set(12,5,hc);col(6,5,9,hc);col(13,5,9,hc);break;
  }
  /* véu (freiras) ou manto sobre a cabeça (Nossa Senhora) */
  const veil=s.veil||(s.mhead?s.manto:null);
  if(veil){
    row(8,11,2,veil);row(7,12,3,veil);row(6,13,4,veil);
    for(let y=5;y<=12;y++){set(6,y,veil);set(13,y,veil)}
    for(let y=8;y<=12;y++){set(5,y,veil);set(14,y,veil)}
    if(s.vtrim){row(7,12,4,s.vtrim);col(6,5,12,s.vtrim);col(13,5,12,s.vtrim)}
    if(s.mhead&&s.trim){col(6,5,11,s.trim);col(13,5,11,s.trim);row(7,12,3,s.trim)}
    if(s.wimple){row(7,12,4,WHITE);row(8,11,10,WHITE);row(7,12,11,WHITE)}
    if(s.mhead&&s.hc){set(7,5,s.hc);set(12,5,s.hc);set(7,6,s.hc);set(12,6,s.hc)}
  }
  /* barba */
  if(s.beard){const b=s.beard;set(7,8,b);set(12,8,b);row(7,12,9,b);row(8,11,10,b);if(s.longBeard){row(8,11,11,b);row(9,10,12,b)}set(9,9,tone(b,-.25));set(10,9,tone(b,-.25))}
  /* olhos */
  set(8,7,EYE);set(11,7,EYE);keep.add('8,7');keep.add('11,7');
  const BL={c:'#efb0a0',m:'#cc8a70',e:'#7a4630',o:'#bb7a5a'}[s.skin||'c'];if(!s.beard){set(8,8,BL);set(11,8,BL);keep.add('8,8');keep.add('11,8')}
  if(it.has('espinho'))set(10,5,'#b3262f');
  /* coroa, mitra, solidéu */
  if(s.head==='coroa'){row(7,12,2,GOLD);set(7,1,GOLD);set(9,1,GOLD);set(10,1,GOLD);set(12,1,GOLD);set(9,0,GOLD);set(10,0,GOLD);set(10,2,'#c4364a');set(8,2,'#3d7bd1');set(11,2,'#3d7bd1')}
  if(s.head==='coroa_rosas'){for(let x=7;x<=12;x++)set(x,3,x%2?'#c4364a':'#3f8a3a');set(8,2,'#c4364a');set(11,2,'#c4364a')}
  if(s.head==='mitra'){row(7,12,3,WHITE);row(7,12,2,WHITE);row(8,11,1,WHITE);row(9,10,0,WHITE);col(10,0,3,GOLD);row(7,12,3,GOLD)}
  if(s.head==='solideu'){row(8,11,3,s.cap||WHITE)}
  if(s.head==='estrelas'){[[4,4],[5,1],[8,0],[11,0],[14,1],[15,4]].forEach(([x,y])=>set(x,y,GOLD,fx))}
  if(it.has('chama'))pts([10,1,10,2,9,2,11,2,10,0],'#f08a24',fx);

  /* mãos */
  if(s.hands==='abertas'){pts([5,19,14,19,5,20,14,20],skin)}
  else if(!held&&!s.bare){pts([9,16,10,16,9,17,10,17],skin);set(8,16,tone(robe,-.2));set(11,16,tone(robe,-.2))}

  /* atributos */
  if(it.has('livro')){row(8,11,15,WHITE);row(8,11,16,s.bookc||'#9b2232');row(8,11,17,s.bookc||'#9b2232');set(7,16,skin);set(12,16,skin)}
  if(it.has('crucifixo')){col(10,13,18,'#5a3a22');row(9,11,14,'#5a3a22');set(10,15,skin);set(9,17,skin);set(11,17,skin)}
  if(it.has('menino')){row(10,14,10,GOLD,bg);row(10,14,11,HALO,bg);row(11,13,11,'#c9902a');pts([11,12,12,12,13,12,11,13,12,13,13,13],SKIN.c);set(11,12,EYE);set(13,12,EYE);for(let y=14;y<=18;y++)row(11,14,y,s.childc||'#f6e7b4');set(10,17,skin);set(15,16,skin);if(!s.bare)set(9,17,skin)}
  if(it.has('lirio')){col(15,10,21,'#3f8a3a');pts([15,6,14,7,15,7,16,7,14,8,15,8,16,8,15,9],WHITE);set(15,7,'#f2d36b');set(16,15,'#3f8a3a');set(14,17,'#3f8a3a');set(14,19,skin)}
  if(it.has('lirio_e')){col(4,10,21,'#3f8a3a');pts([4,6,3,7,4,7,5,7,3,8,4,8,5,8,4,9],WHITE);set(4,7,'#f2d36b');set(5,15,'#3f8a3a');set(5,19,skin)}
  if(it.has('cruz')){col(15,7,24,'#6b4423');row(13,17,10,'#6b4423');set(14,17,skin)}
  if(it.has('cruz_alta')){col(15,3,27,'#7a5a32');row(14,16,5,'#7a5a32');set(14,17,skin)}
  if(it.has('cruz_papal')){col(15,2,27,GOLD);row(14,16,4,GOLD);set(15,3,GOLDD);set(14,17,skin)}
  if(it.has('cajado')){col(16,4,27,GOLD);pts([16,3,17,2,18,2,18,3,18,4,17,5],GOLD);set(15,17,skin)}
  if(it.has('palma')){pts([16,6,15,7,16,8,15,9,14,10,15,11,14,12,14,13,13,14,13,15,17,7,17,9,13,11,16,11,12,13],'#3f8a3a');set(13,17,skin)}
  if(it.has('espada')){col(15,5,17,'#c9ced6');set(15,4,'#e6e9ee');row(13,17,18,GOLD);col(15,19,20,'#6b4423');set(14,19,skin)}
  if(it.has('lanca')){pts([17,1,17,2,16,3,16,4,15,5,15,6,14,7,14,8,13,9,13,10,12,11],'#9aa3ad');for(let y=12;y<=27;y++)set(y%2?16:15,y,'#7a5a32');set(13,17,skin)}
  if(it.has('dragao')){pts([13,27,14,27,15,27,16,27,17,26,18,26,18,25,14,26,15,26,16,26,17,27,12,28,13,28,14,28,15,28,16,28,17,28],'#3c8a4a');set(18,25,'#c4364a')}
  if(it.has('chaves')){pts([9,14,9,15,9,16,9,17,8,17,10,16,11,15,11,16,11,17,11,18,12,18,10,15],GOLD);set(8,15,skin);set(12,15,skin)}
  if(it.has('rosas')){pts([8,19,10,20,12,19,9,21,11,21],'#c4364a');pts([9,20,11,19,10,21],'#3f8a3a')}
  if(it.has('coracao')){pts([8,13,9,13,11,13,12,13,8,14,9,14,10,14,11,14,12,14,9,15,10,15,11,15,10,16],'#c4243a')}
  if(it.has('espadas')){pts([6,11,7,12,13,11,12,12,6,15,7,14,13,15,12,14],'#c9ced6')}
  if(it.has('chamas')){pts([10,12,9,11,11,11,10,10],'#f08a24')}
  if(it.has('terco')){pts([9,18,10,19,10,20,10,21,10,22,10,23,11,23,10,24],s.rosc||'#5a3a22');col(10,25,27,s.rosc||'#5a3a22');row(9,11,26,s.rosc||'#5a3a22')}
  if(it.has('raios')){for(let k=0;k<6;k++){set(5-Math.floor(k/2),21+k,GOLD,fx);set(14+Math.floor(k/2),21+k,GOLD,fx);set(6-Math.floor(k/3),22+k,GOLD,fx);set(13+Math.floor(k/3),22+k,GOLD,fx)}}
  if(it.has('torre')){for(let y=19;y<=28;y++)row(16,18,y,'#a19a92');pts([16,18,18,18],'#a19a92');set(17,22,'#3a3330');set(17,25,'#3a3330');set(15,17,skin)}
  if(it.has('prato_olhos')){row(14,18,17,WHITE);row(15,17,18,WHITE);set(15,16,'#3d7bd1');set(17,16,'#3d7bd1');set(13,17,skin)}
  if(it.has('flechas')){pts([5,13,6,13,7,14,8,14,14,16,13,16,12,17,11,17,5,21,6,21,7,21,8,22],'#7a5a32');pts([9,14,10,17,9,22],'#c9ced6')}
  if(it.has('balanca')){col(3,13,18,GOLD);row(1,5,14,GOLD);pts([1,15,1,16,5,15,5,16],GOLD);row(0,2,17,GOLD);row(4,6,17,GOLD);set(4,13,skin)}
  if(it.has('sol')){pts([9,13,10,13,9,14,10,14],GOLD);pts([8,12,11,12,8,15,11,15,10,11,9,16],GOLDD)}
  if(it.has('ostensorio')){pts([10,11,9,12,11,12,8,13,12,13,9,14,11,14,10,13],GOLD);set(10,13,WHITE);col(10,15,17,GOLD);row(9,11,18,GOLD);set(8,16,skin);set(12,16,skin)}
  if(it.has('caixa')){for(let y=15;y<=17;y++)row(8,11,y,'#3f8a3a');set(9,16,WHITE);set(10,16,WHITE);set(10,15,WHITE);set(7,16,skin);set(12,16,skin)}
  if(it.has('vaso')){pts([9,14,10,14,8,15,9,15,10,15,11,15,8,16,9,16,10,16,11,16,9,17,10,17],GOLD);set(9,13,GOLDD);set(10,13,GOLDD);set(7,16,skin);set(12,16,skin)}
  if(it.has('fita')){pts([5,16,6,17,7,16,8,17,9,16,10,17,11,16,12,17,13,16,14,17],WHITE);set(8,15,skin);set(11,15,skin)}
  if(it.has('pena')){pts([16,9,15,10,15,11,14,12,14,13,13,14,16,10,17,9],WHITE);set(13,15,skin)}
  if(it.has('passaro')){pts([15,14,16,14,16,13,17,14,15,15],WHITE);set(14,15,skin)}
  if(it.has('cordeiro')){for(let y=25;y<=27;y++)row(14,17,y,WHITE);pts([18,25,18,26],WHITE);set(18,25,SKIN.c);pts([14,28,16,28],'#5a3a22')}
  if(it.has('menino_ombro')){row(13,15,4,GOLDD,bg);pts([13,5,14,5,15,5,13,6,14,6,15,6],SKIN.c);for(let y=7;y<=10;y++)row(13,15,y,WHITE)}
  if(it.has('cajado_pastor')){col(4,6,28,'#7a5a32');set(5,17,skin)}
  if(it.has('medalhao')){pts([9,13,10,13,9,14,10,14],GOLD);set(9,13,GOLDD)}
  if(it.has('lua')){pts([6,28,7,29,8,29,9,29,10,29,11,29,12,29,13,28],'#c9ced6')}
  if(it.has('escapulario')){row(9,10,14,'#5a3a22');row(9,10,15,'#5a3a22')}

  if(it.has('colmeia')){pts([16,15,15,16,16,16,17,16,14,17,15,17,16,17,17,17,18,17,14,18,15,18,16,18,17,18,18,18,15,19,16,19,17,19],'#d9a03a');row(14,18,17,'#b07a22');set(16,19,'#5a3a10');set(13,17,skin)}
  if(it.has('harpa')){col(15,12,21,GOLD);row(15,18,21,GOLD);pts([16,12,17,13,18,14,18,15,18,16,18,17,18,18,18,19,18,20],GOLD);col(16,14,20,'#f6e7b4');col(17,15,20,'#f6e7b4');set(14,17,skin)}
  if(it.has('estandarte')){col(16,2,27,'#7a5a32');for(let y=3;y<=8;y++)row(17,19,y,WHITE);set(18,5,GOLD);set(18,4,GOLD);set(18,6,GOLD);set(15,17,skin)}
  if(it.has('peixe')){row(14,17,19,'#8fa3b8');row(15,16,18,'#8fa3b8');row(15,16,20,'#8fa3b8');pts([13,18,13,20],'#8fa3b8');set(17,19,'#2b1d16');set(13,19,skin)}
  if(it.has('calice')){row(8,11,14,GOLD);row(9,10,15,GOLD);row(9,10,16,GOLDD);row(8,11,17,GOLD);set(7,15,skin);set(12,15,skin)}
  if(it.has('concha')){pts([9,13,10,13,8,14,9,14,10,14,11,14,9,15,10,15],'#f2e6c8');set(9,14,'#d9c49a')}
  if(it.has('cruz_x')){for(let k=0;k<=10;k++){set(13+Math.round(k/2),9+k,'#7a5a32',bg);set(18-Math.round(k/2),9+k,'#7a5a32',bg)}}
  if(it.has('vassoura')){col(15,8,22,'#7a5a32');for(let y=23;y<=27;y++)row(14,16,y,'#c9a24a');set(14,16,skin)}
  if(it.has('bolsa')){pts([8,16,9,16,8,17,9,17,11,16,12,16,11,17,12,17],GOLD);pts([8,15,12,15],GOLDD)}
  if(it.has('pao')){row(8,11,16,'#c48a3a');row(9,10,15,'#d9a35a');row(8,11,17,'#a06a2a');set(7,16,skin);set(12,16,skin)}
  if(it.has('roda')){pts([15,20,16,20,17,20,14,21,18,21,14,22,18,22,14,23,18,23,15,24,16,24,17,24,16,21,16,23,15,22,17,22],'#7a5a32');set(16,22,'#c9ced6');set(14,18,skin)}
  if(it.has('grelha')){for(const y of [19,21,23,25])row(14,18,y,'#6a6a6a');col(14,19,25,'#6a6a6a');col(18,19,25,'#6a6a6a');col(16,26,27,'#6a6a6a');set(14,17,skin)}
  if(it.has('pedras')){pts([7,16,12,17],'#8e8a84');pts([4,27,5,28,15,28,16,27],'#8e8a84')}
  if(it.has('trevo')){pts([15,15,16,14,17,15,16,16,15,16,17,16],'#3f8a3a');col(16,17,19,'#2f6a2a');set(15,18,skin)}
  if(it.has('enxada')){col(16,9,26,'#7a5a32');row(14,17,26,'#8e8a84');row(14,15,27,'#8e8a84');set(16,16,skin)}
  if(it.has('velas')){pts([8,19,9,18,10,17,11,16,12,15,12,19,11,18,10,17,9,16,8,15],'#c9962a');set(8,14,'#ff8a2a');set(12,14,'#ff8a2a');set(10,20,skin)}
  if(it.has('tilma')){for(let y=13;y<=24;y++)row(8,11,y,'#e8dcc0');pts([9,16,10,16],'#2d7f7a');pts([9,17,10,17,9,18,10,18],'#d9707a');pts([8,16,11,16,8,18,11,18],GOLD)}
  /* contorno automático */
  const ol=[...Array(H)].map(()=>Array(W).fill(null));
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(g[y][x])continue;
    if([[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>{const X=x+a,Y=y+b;return X>=0&&X<W&&Y>=0&&Y<H&&g[Y][X]}))ol[y][x]=OUT}
  /* luz e sombra */
  const sh=g.map(r=>r.slice());
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=g[y][x];if(!c||keep.has(x+','+y))continue;
    const L=x>0?g[y][x-1]:null,R=x<W-1?g[y][x+1]:null;
    if(!L)sh[y][x]=tone(c,-.18);else if(!R)sh[y][x]=tone(c,.14)}
  return [bg,ol,sh,fx];
}
function svg(layers,cls){
  const byC={},F=[...Array(H)].map(()=>Array(W).fill(null));
  layers.forEach(L=>L.forEach((r,y)=>r.forEach((c,x)=>{if(c)F[y][x]=c})));
  F.forEach((r,y)=>r.forEach((c,x)=>{if(c)(byC[c]=byC[c]||[]).push('M'+x+' '+y+'h1v1h-1z')}));
  return '<svg class="'+(cls||'px')+'" viewBox="0 0 20 30" shape-rendering="crispEdges" aria-hidden="true">'+Object.entries(byC).map(([c,d])=>'<path'+(c===EYE?' class="ey"':c===HALO?' class="ha"':'')+' fill="'+c+'" d="'+d.join('')+'"/>').join('')+'</svg>';
}
const cache={};
window.AbbaSprite=function(s,cls){const k=JSON.stringify(s)+(cls||'');if(!cache[k])cache[k]=svg(make(s),cls);return cache[k]};
})();
