/* Lumen — santos em pixel art, versão 2 (dez/2026). Substitui o desenho 20×30; a função pública continua AbbaSprite.
   Mesmos parâmetros da versão 1 (js/sprites.js), numa grade 40×60 com o dobro de detalhe:
   rosto (olhos, sobrancelhas, nariz, boca), cabelo com mechas, roupa com dobras e luz,
   atributos redesenhados e contorno na cor de cada peça.
   O desenho sai em grupos que podem se mexer: au (auréola), cab (cabeça, com olhos abertos .ol
   e fechados .fe), corpo, it (atributo e mãos que o seguram), fx (raios), br (brilho do toque). */
(function(){
const W=40,H=60;
const GOLD='#e3b33c',GOLDL='#f7d978',GOLDD='#b8862a',HALO='#f8e7ae',WHITE='#f4f0e8',EYE='#2b1d16',SILVER='#c9ced6',SILVERL='#eef0f4';
const SKIN={c:'#f3caa6',m:'#d9a37c',e:'#8b5838',o:'#c99068'};
const BLUSH={c:'#eba595',m:'#c98068',e:'#7a4630',o:'#b77356'};
const GREEN='#3f8a3a',GREENL='#62a852',GREEND='#2f6a2a',WOOD='#7a5a32';
function hx(h){h=h.replace('#','');return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16))}
function tohex(a){return '#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('')}
function tone(h,k){const c=hx(h);return tohex(k<0?c.map(v=>v*(1+k)):c.map(v=>v+(255-v)*k))}
function mix(a,b,t){const A=hx(a),B=hx(b);return tohex(A.map((v,i)=>v+(B[i]-v)*t))}
const ORD=['so','au','k','b','h','i','f','br'];
const HELD=['livro','crucifixo','menino','chaves','ostensorio','caixa','vaso','fita','calice','pao'];

function make(s){
  const L={};ORD.forEach(k=>L[k]=[...Array(H)].map(()=>Array(W).fill(null)));
  const keep=new Set(),eyesO=[],eyesC=[];
  let cur='b';
  const set=(x,y,c,k)=>{k=k||cur;if(c&&x>=0&&x<W&&y>=0&&y<H)L[k][y][x]=c};
  const K=(x,y,c,k)=>{set(x,y,c,k);keep.add((k||cur)+':'+x+','+y)};
  const row=(x0,x1,y,c,k)=>{for(let x=x0;x<=x1;x++)set(x,y,c,k)};
  const col=(x,y0,y1,c,k)=>{for(let y=y0;y<=y1;y++)set(x,y,c,k)};
  const rect=(x0,y0,x1,y1,c,k)=>{for(let y=y0;y<=y1;y++)row(x0,x1,y,c,k)};
  const pts=(a,c,k)=>{for(let i=0;i<a.length;i+=2)set(a[i],a[i+1],c,k)};
  const line=(x0,y0,x1,y1,c,k)=>{const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0));for(let i=0;i<=n;i++)set(Math.round(x0+(x1-x0)*i/n),Math.round(y0+(y1-y0)*i/n),c,k)};
  /* ajudantes na escala antiga (1 pixel antigo = 2×2) */
  const O=(x,y,c,k)=>{set(2*x,2*y,c,k);set(2*x+1,2*y,c,k);set(2*x,2*y+1,c,k);set(2*x+1,2*y+1,c,k)};
  const Orow=(x0,x1,y,c,k)=>{for(let x=x0;x<=x1;x++)O(x,y,c,k)};
  const Ocol=(x,y0,y1,c,k)=>{for(let y=y0;y<=y1;y++)O(x,y,c,k)};
  const Opts=(a,c,k)=>{for(let i=0;i<a.length;i+=2)O(a[i],a[i+1],c,k)};
  const star=(x,y,c,k)=>{set(x,y,GOLDL,k);set(x-1,y,c,k);set(x+1,y,c,k);set(x,y-1,c,k);set(x,y+1,c,k)};

  const it=new Set(s.items||[]);
  const skin=SKIN[s.skin||'c'],skinD=tone(skin,-.14),skinL=tone(skin,.25);
  const robe=s.robe||'#6b4a2f';
  const held=HELD.some(k=>it.has(k));
  const hand=(x,y,k)=>{rect(x,y,x+1,y+1,skin,k||'i');set(x+1,y+1,skinD,k||'i')};
  const hw=y=>{const r=y-22;return 8+Math.floor(r*4/35)+(s.tri?Math.floor(r/5):0)};

  /* sombra no chão */
  if(!s.tri)row(11,28,59,'#000000','so');

  /* auréola */
  if(s.halo!==false){cur='au';for(let y=0;y<29;y++)for(let x=0;x<W;x++){const d=Math.hypot(x+.5-20,y+.5-13.5);if(d<14.6)set(x,y,d>13.6?GOLDD:d>12.6?GOLD:HALO)}}
  /* aura de raios (Guadalupe) */
  if(it.has('aura')){cur='f';for(let y=8;y<=57;y++){if(y%3)continue;const h=hw(Math.max(22,y))+(y<22?-1:0)+2,l=(y%6?2:4);row(20-h-l,20-h-1,y,(y%6?GOLD:GOLDL));row(19+h+1,19+h+l,y,(y%6?GOLD:GOLDL))}}
  /* asas */
  if(it.has('asas')){cur='k';
    const wing=[[22,3],[23,4],[24,5],[25,6],[26,7],[27,7],[28,8],[29,8],[30,8],[31,8],[32,8],[33,8],[34,7],[35,7],[36,7],[37,6],[38,6],[39,6],[40,5],[41,5],[42,4],[43,4],[44,3]];
    wing.forEach(([y,w])=>{for(let k=0;k<w;k++){const c=(k===w-1)?WHITE:((y+k)%4===0?'#d8dde6':WHITE);set(11-k,y,c);set(28+k,y,c)}});
    for(const y of [30,34,38]){row(6,9,y,'#c3c9d4');row(30,33,y,'#c3c9d4')}}
  if(it.has('cruz_x')){cur='k';for(let k=0;k<=22;k++){const a=Math.round(k/2);rect(26+a,17+k,27+a,17+k,WOOD);rect(36-a,17+k,37-a,17+k,WOOD)}}

  /* corpo */
  cur='b';
  if(s.bare){ // São Sebastião
    for(let y=22;y<=39;y++)row(y<24?15:14,y<24?24:25,y,skin);
    pts([16,28,17,29,18,29,21,29,22,29,23,28],skinD);pts([19,33,20,33,19,36,20,36],skinD);
    rect(12,24,13,30,skin);rect(26,24,27,30,skin); // braços para trás
    rect(14,40,25,43,WHITE);row(15,24,44,WHITE);row(16,23,45,WHITE);pts([17,41,17,42,21,41,21,42,24,43],'#d8d2c4');
    for(let y=46;y<=57;y++){row(16,18,y,skin);row(21,23,y,skin)}
    pts([18,51,21,51],skinD);row(15,18,58,skinD);row(21,24,58,skinD);
  } else if(s.pants){ // roupa de hoje
    for(let y=22;y<=41;y++){const a=y===22?2:y===23?1:0;row(12+a,27-a,y,robe)}
    row(17,22,22,tone(robe,-.25));row(18,21,23,tone(robe,-.25)); // gola
    col(19,24,40,tone(robe,-.12));
    for(let y=42;y<=55;y++){row(14,19,y,s.pants);row(20,25,y,s.pants)}
    col(19,44,55,tone(s.pants,-.3));col(20,44,55,tone(s.pants,-.15));
    rect(13,56,19,57,WHITE);rect(20,56,26,57,WHITE);row(13,19,58,'#a8a8a8');row(20,26,58,'#a8a8a8');
  } else {
    for(let y=22;y<=57;y++){const h=hw(y),a=y===22?2:y===23?1:0;row(20-h+a,19+h-a,y,robe)}
    if(!s.tri){rect(14,58,17,59,'#5a3d2b');rect(22,58,25,59,'#5a3d2b');set(14,58,'#7a5a42');set(22,58,'#7a5a42')}
    /* dobras da túnica */
    const fd=tone(robe,-.16),fl=tone(robe,.08);
    for(let y=40;y<=56;y++){const sp=Math.floor((y-40)/8);set(16-sp,y,fd);set(17-sp,y,fl);set(23+sp,y,fd);set(24+sp,y,fl);if(y>46)set(20,y,fd)}
    row(20-hw(57),19+hw(57),57,tone(robe,-.2));
  }
  /* escapulário / faixa central */
  if(s.scap){for(let y=24;y<=57;y++)row(16,23,y,s.scap);col(19,26,56,tone(s.scap,-.14));row(16,23,57,tone(s.scap,-.22))}
  /* manto nas laterais e nos ombros */
  if(s.manto&&!s.bare){
    const md=tone(s.manto,-.16);
    for(let y=22;y<=57;y++){const h=hw(y),a=y===22?2:y===23?1:0;
      const w=s.tri?Math.max(4,Math.floor(h*.6)):(y<26?7:4+(y>36?2:0));
      row(20-h+a,20-h+w-1,y,s.manto);row(19+h-w+1,19+h-a,y,s.manto);
      if(!s.tri&&y>=26){set(20-h+w-2,y,md);set(19+h-w+2,y,md)}
      if(s.trim&&!s.tri&&y>=25){set(20-h+w,y,s.trim);set(19+h-w,y,s.trim)}}
    if(s.tri&&s.trim){row(20-hw(57),19+hw(57),57,s.trim);row(20-hw(56),19+hw(56),56,tone(s.trim,-.2))}
  }
  if(it.has('estrelas')&&s.manto){for(let y=27;y<=55;y+=6){const h=hw(y);star(20-h+2+(y%12?1:0),y,GOLD);star(19+h-2-(y%12?1:0),y,GOLD)}}
  /* cinto / cordão */
  if(s.belt&&!s.bare&&!s.pants){const h=hw(38);row(20-h,19+h,38,s.belt);row(20-h,19+h,39,tone(s.belt,-.18));
    if(s.cord){col(26,40,51,s.belt);col(27,40,51,tone(s.belt,-.15));rect(25,44,28,45,s.belt);rect(25,49,28,50,s.belt);row(26,27,52,tone(s.belt,-.25))}}
  /* capuz / gola */
  if(s.hood){row(12,27,21,tone(robe,-.22));row(11,28,22,tone(robe,-.18));row(12,27,23,tone(robe,-.1))}
  if(s.collar){row(17,22,22,s.collar);row(18,21,23,s.collar)}
  /* pescoço */
  if(!s.bare)rect(18,20,21,21,skinD);else rect(18,20,21,21,skin);
  /* braços: mangas que descem até as mãos */
  if(!s.bare&&!s.pants){const sl=tone(robe,-.12),sh=tone(robe,.1);
    for(let t=0;t<=9;t++){const y=24+t,xl=13+Math.floor(t*4/9),xr=26-Math.floor(t*4/9);
      row(xl,xl+2,y,sl);set(xl,y,sh);row(xr-2,xr,y,sl);set(xr,y,tone(robe,-.25))}}

  /* cabeça */
  cur='h';
  for(let y=8;y<=19;y++){const a=(y===8||y===19)?2:(y===9||y===18)?1:0;row(14+a,25-a,y,skin)}
  set(13,14,skin);set(13,15,skinD);set(26,14,skin);set(26,15,skinD); // orelhas
  const hc=s.hc||'#5a3a22',hl=tone(hc,.22),hs=tone(hc,-.22);
  const cap=()=>{row(16,23,6,hc);row(14,25,7,hc);row(13,26,8,hc);row(13,26,9,hc);row(13,26,10,hc);
    pts([13,11,14,11,25,11,26,11,15,11,16,11,18,11,19,11,21,11,23,11,24,11],hc);
    pts([13,12,14,12,25,12,26,12],hc);row(16,19,7,hl);row(15,17,8,hl);pts([22,9,23,9,24,10,17,10,20,10],hs)};
  switch(s.hair){
    case 'curto':cap();break;
    case 'calvo':rect(13,12,14,16,hc);rect(25,12,26,16,hc);set(13,12,hs);set(26,12,hs);K(17,9,skinL);K(18,9,skinL);K(16,10,skinL);break;
    case 'tonsura':pts([16,6,17,6,22,6,23,6,15,7,16,7,23,7,24,7],hc);rect(14,8,17,9,hc);rect(22,8,25,9,hc);rect(13,10,15,13,hc);rect(24,10,26,13,hc);
      row(18,21,6,skin);row(17,22,7,skin);K(18,7,skinL);K(19,7,skinL);pts([14,8,22,8],hl);break;
    case 'longo':cap();rect(12,10,13,26,hc);rect(26,10,27,26,hc);col(12,14,25,hl);col(27,12,26,hs);pts([13,27,26,27],hc);break;
    case 'coque':cap();rect(12,10,13,19,hc);rect(26,10,27,19,hc);rect(18,3,21,5,hc);row(19,20,3,hl);break;
  }
  /* véu (freiras) ou manto sobre a cabeça (Nossa Senhora) */
  const veil=s.veil||(s.mhead?s.manto:null);
  if(veil){const vd=tone(veil,-.18),vl=tone(veil,.14);
    row(16,23,4,veil);row(15,24,5,veil);row(14,25,6,veil);row(13,26,7,veil);row(12,27,8,veil);row(12,27,9,veil);
    for(let y=10;y<=25;y++){rect(12,y,13,y,veil);rect(26,y,27,y,veil)}
    for(let y=16;y<=25;y++){rect(10,y,11,y,veil);rect(28,y,29,y,veil)}
    col(12,10,25,vl);col(27,12,25,vd);col(10,18,25,vl);col(29,18,25,vd);row(16,20,5,vl);
    if(s.vtrim){row(14,25,9,s.vtrim);col(13,10,25,s.vtrim);col(26,10,25,s.vtrim)}
    if(s.mhead&&s.trim){col(12,10,25,s.trim);col(27,10,25,s.trim);row(14,25,7,s.trim);col(10,18,25,s.trim);col(29,18,25,s.trim)}
    if(s.wimple){const wc=(hx(veil).reduce((a,v)=>a+v,0)/765>.85)?'#e3e7ee':WHITE,coroa=s.head==='coroa';if(!coroa){row(14,25,9,wc);row(14,25,10,tone(wc,-.06))}row(15,24,20,tone(wc,-.14));row(13,26,21,wc);row(12,27,22,wc);row(12,27,23,wc);row(13,26,24,tone(wc,-.08));if(coroa)col(13,10,19,tone(veil,-.22))}
    if(s.mhead&&s.hc){rect(14,10,15,13,s.hc);rect(24,10,25,13,s.hc);set(15,10,tone(s.hc,.2))}
  }
  /* barba */
  if(s.beard){const b=s.beard,bs=tone(b,-.2),bh=tone(b,.15);
    rect(14,15,15,17,b);rect(24,15,25,17,b);row(14,25,18,b);row(15,24,19,b);row(16,23,20,b);
    pts([17,17,18,17,21,17,22,17],b);K(19,18,tone(b,-.45));K(20,18,tone(b,-.45));
    pts([14,16,15,18,24,17],bh);pts([25,16,24,19,23,20],bs);
    if(s.longBeard){row(16,23,21,b);row(17,22,22,b);row(17,22,23,b);row(18,21,24,b);row(18,21,25,b);row(19,20,26,b);pts([18,22,20,23,19,25],bh);pts([22,22,21,24],bs)}}
  /* rosto */
  const brow=s.hc&&s.hair&&s.hair!=='calvo'?tone(hc,-.1):tone(skin,-.42);
  if(!s.wimple){K(16,12,brow);K(17,12,brow);K(22,12,brow);K(23,12,brow)}
  eyesO.push([17,14],[17,15],[22,14],[22,15]);eyesC.push([16,15],[17,15],[22,15],[23,15]);
  K(20,16,skinD);
  if(!s.beard){K(16,16,BLUSH[s.skin||'c']);K(23,16,BLUSH[s.skin||'c']);K(19,18,tone(skin,-.32));K(20,18,tone(skin,-.32))}
  if(it.has('espinho')){K(20,10,'#b3262f');K(20,11,'#8a1f2c')}
  /* coroa, mitra, solidéu */
  if(s.head==='coroa'){rect(14,4,25,5,GOLD);row(14,25,4,GOLDL);rect(14,2,15,3,GOLD);rect(18,1,21,3,GOLD);rect(24,2,25,3,GOLD);row(19,20,0,GOLD);
    K(19,4,'#c4364a');K(20,4,'#c4364a');K(19,5,'#8a1f2c');K(20,5,'#8a1f2c');K(16,5,'#3d7bd1');K(23,5,'#3d7bd1')}
  if(s.head==='coroa_rosas'){for(let x=14;x<=25;x++){set(x,6,Math.floor(x/2)%2?'#c4364a':GREEN);set(x,7,Math.floor(x/2)%2?'#8a1f2c':GREEND)}rect(16,4,17,5,'#c4364a');rect(22,4,23,5,'#c4364a');set(16,4,'#e0606e');set(22,4,'#e0606e')}
  if(s.head==='mitra'){rect(14,4,25,5,WHITE);rect(16,2,23,3,WHITE);rect(18,0,21,1,WHITE);rect(14,6,25,7,GOLD);row(14,25,6,GOLDL);col(19,0,7,GOLD);col(20,0,7,GOLDD);pts([15,5,24,5],'#e4ded2')}
  if(s.head==='solideu'){row(16,23,6,s.cap||WHITE);row(15,24,7,s.cap||WHITE);row(15,24,8,tone(s.cap||WHITE,-.1))}
  if(s.head==='estrelas'){[[8,8],[10,2],[16,0],[23,0],[29,2],[31,8]].forEach(([x,y])=>star(x,Math.max(1,y),GOLD,'f'))}
  if(it.has('chama')){pts([20,0,19,1,20,1,21,1,19,2,20,2,21,2,18,3,19,3,20,3,21,3],'#f08a24','f');pts([20,2,20,3],'#ffd060','f')}

  /* mãos (quando não seguram nada) */
  cur='b';
  if(s.hands==='abertas'){rect(9,36,11,39,skin,'i');rect(28,36,30,39,skin,'i');pts([11,39,30,39],skinD,'i')}
  else if(!held&&!s.bare){row(19,20,31,skin,'i');rect(18,32,21,35,skin,'i');col(20,32,35,skinD,'i');rect(16,33,17,35,tone(robe,-.25),'i');rect(22,33,23,35,tone(robe,-.25),'i')}

  /* atributos */
  cur='i';
  if(it.has('livro')){const bc=s.bookc||'#9b2232';row(16,23,29,WHITE);row(15,24,30,'#e4ded2');rect(15,31,24,35,bc);col(15,31,35,tone(bc,.2));row(15,24,35,tone(bc,-.25));
    col(19,32,34,GOLD);row(18,20,33,GOLD);set(24,33,GOLD);hand(13,32);hand(25,32)}
  if(it.has('crucifixo')){const wd='#5a3a22';rect(19,25,20,38,wd);col(19,25,38,tone(wd,.2));rect(16,28,23,29,wd);row(16,23,28,tone(wd,.2));
    K(19,27,skinL);K(20,27,skinL);row(17,22,29,'#f0d8bf');rect(19,30,20,32,'#f0d8bf');K(19,33,WHITE);K(20,33,WHITE);col(20,30,32,'#d9b896');
    hand(18,36);hand(20,36)}
  if(it.has('menino')){
    for(let y=16;y<=27;y++)for(let x=20;x<=33;x++){const d=Math.hypot(x+.5-26.5,y+.5-22);if(d<6)set(x,y,d>5.1?GOLD:HALO,'au')}
    rect(23,20,29,25,SKIN.c);row(23,29,19,'#c9902a');row(23,29,20,'#c9902a');set(23,21,'#c9902a');set(29,21,'#c9902a');set(24,19,'#e0b050');
    K(24,23,EYE);K(28,23,EYE);K(23,24,BLUSH.c);K(29,24,BLUSH.c);K(26,25,tone(SKIN.c,-.3));
    const cc=s.childc||'#f6e7b4';rect(22,26,30,36,cc);col(26,28,36,tone(cc,-.12));row(22,30,36,tone(cc,-.2));rect(30,26,31,28,SKIN.c);
    hand(20,33);hand(29,31)}
  if(it.has('lirio')||it.has('lirio_e')){const lily=(x,m)=>{col(x,18,44,GREEN);pts([x+m,26,x+2*m,25,x+3*m,24,x-m,32,x-2*m,31],GREEN);set(x+2*m,24,GREENL);
      col(x,11,16,WHITE);pts([x-m,13,x-m,14,x-m,15,x-2*m,12,x+m,13,x+m,14,x+m,15,x+2*m,12],WHITE);pts([x-m,16,x+m,16],'#e4ded2');K(x,13,'#f2d36b');K(x-m,11,'#f2d36b');K(x+m,11,'#f2d36b');
      pts([x+m,19,x+2*m,19,x+m,20,x+2*m,20,x+m,21],WHITE);set(x+2*m,21,'#e4ded2')};
    if(it.has('lirio')){lily(30,1);hand(28,38)}
    if(it.has('lirio_e')){lily(9,-1);hand(10,38)}}
  if(it.has('cruz')){rect(30,14,31,49,'#6b4423');col(30,14,49,tone('#6b4423',.18));rect(26,20,35,21,'#6b4423');row(26,35,20,tone('#6b4423',.18));hand(28,33)}
  if(it.has('cruz_alta')){rect(30,6,31,55,WOOD);col(30,6,55,tone(WOOD,.18));rect(27,10,34,11,WOOD);row(27,34,10,tone(WOOD,.18));hand(28,33)}
  if(it.has('cruz_papal')){rect(30,4,31,55,GOLD);col(30,4,55,GOLDL);rect(27,9,34,10,GOLD);row(27,34,9,GOLDL);rect(28,5,33,6,GOLD);row(28,33,5,GOLDL);rect(30,2,31,3,GOLDD);hand(28,33)}
  if(it.has('cajado')){rect(32,10,33,55,GOLD);col(32,10,55,GOLDL);
    pts([32,9,32,8,32,7,33,6,33,5,34,4,35,4,36,4,37,5,37,6,37,7,36,8,35,8,35,7],GOLD);pts([33,5,34,3,35,3,36,3],GOLDL);pts([38,6,38,7,37,8],GOLDD);hand(30,33)}
  if(it.has('cajado_pastor')){rect(8,12,9,57,WOOD);col(8,12,57,tone(WOOD,.18));pts([9,11,10,10,11,10,12,11,13,12,13,13],WOOD);hand(10,33)}
  if(it.has('palma')){const st=y=>27+Math.floor((34-y)/5);for(let y=12;y<=34;y++)set(st(y),y,GREEND);
    for(let y=12;y<=30;y+=2){const x=st(y),n=y<16?1:y<22?2:3;for(let k=1;k<=n;k++){set(x-k,y+k,GREEN);set(x+k,y+k,GREEN)}set(x-n,y+n,GREENL);set(x+n,y+n,GREENL)}
    hand(25,34)}
  if(it.has('espada')){rect(30,8,31,35,SILVER);col(30,8,35,SILVERL);col(31,8,35,'#aab1bb');set(30,7,SILVERL);set(31,7,SILVER);set(30,6,SILVERL);
    rect(26,36,35,37,GOLD);row(26,35,36,GOLDL);rect(30,38,31,41,'#6b4423');rect(30,42,31,43,GOLD);hand(29,38)}
  if(it.has('chaves')){const key=(x0,y0,x1,y1,c,cl,cd)=>{line(x0,y0,x1,y1,c);
      for(let a=0;a<12;a++){const t=a/12*Math.PI*2;set(Math.round(x0+Math.cos(t)*2.2),Math.round(y0+Math.sin(t)*2.2),a<4?cl:c)}
      const dx=Math.sign(x1-x0);pts([x1,y1+1,x1+dx,y1+1,x1,y1-1,x1+dx,y1-1],cd)};
    key(15,26,24,38,GOLD,GOLDL,GOLDD);key(24,26,15,38,SILVER,SILVERL,'#8a909a');hand(17,31);hand(21,31)}
  if(it.has('coracao')){rect(16,26,18,26,'#c4243a');rect(21,26,23,26,'#c4243a');row(15,24,27,'#c4243a');row(15,24,28,'#c4243a');row(16,23,29,'#c4243a');row(17,22,30,'#c4243a');row(18,21,31,'#c4243a');row(19,20,32,'#c4243a');
    pts([17,26,16,27,16,28],'#e8566a');pts([23,28,22,30,21,31],'#8a1a2a')}
  if(it.has('chamas')){pts([19,20,20,21,18,22,19,22,20,22,21,22,18,23,19,23,20,23,21,23,22,23,17,24,18,24,19,24,20,24,21,24,22,24,18,25,19,25,20,25,21,25],'#f08a24','f');pts([19,23,20,23,19,24,20,24,20,22],'#ffd060','f')}
  if(it.has('espadas')){Opts([6,11,7,12,13,11,12,12,6,15,7,14,13,15,12,14],SILVER)}
  if(it.has('rosas')){[[16,38],[20,40],[24,38],[18,42],[22,42]].forEach(([x,y])=>{rect(x,y,x+1,y+1,'#c4364a');K(x,y,'#e0606e');K(x+1,y+1,'#8a1f2c')});
    pts([18,39,19,40,22,39,23,40,20,42,21,43,17,41,24,41],GREEN)}
  if(it.has('lanca')){line(33,6,30,56,WOOD);line(34,6,31,56,tone(WOOD,-.15));pts([33,1,33,2,34,2,32,3,33,3,34,3,35,3,33,4,34,4,33,5,34,5],SILVER);set(33,1,SILVERL);hand(29,33)}
  if(it.has('dragao')){Opts([13,27,14,27,15,27,16,27,17,26,18,26,18,25,14,26,15,26,16,26,17,27,12,28,13,28,14,28,15,28,16,28,17,28],'#3c8a4a');
    pts([28,53,30,53,32,53,34,53],'#5aa66a');K(36,50,'#c4364a');K(37,51,'#c4364a');K(35,51,'#f2d36b')}
  if(it.has('terco')){let rc=s.rosc||'#5a3a22';const lum=hx(rc).reduce((a,v)=>a+v,0)/765;if(lum>.6)rc=tone(rc,-.45);const rl=tone(rc,.35),rd=tone(rc,-.3);
    [[18,37],[17,39],[17,41],[18,43],[19,45],[21,37],[22,39],[22,41],[21,43],[20,45]].forEach(([x,y],i)=>set(x,y,i%3?rc:rl,'f'));
    pts([20,47,20,49],rc,'f');col(20,50,55,rd,'f');row(18,22,52,rd,'f');set(20,50,rl,'f')}
  if(it.has('raios')){cur='f';for(let k=0;k<12;k++){set(10-Math.floor(k/3),42+k,GOLD);set(29+Math.floor(k/3),42+k,GOLD);set(12-Math.floor(k/4),44+k,GOLDL);set(27+Math.floor(k/4),44+k,GOLDL)}cur='i'}
  if(it.has('torre')){rect(32,38,37,57,'#a19a92');col(32,38,57,'#c4bdb4');pts([32,36,34,36,36,36],'#a19a92');rect(34,44,35,45,'#3a3330');rect(34,50,35,51,'#3a3330');hand(30,34)}
  if(it.has('prato_olhos')){Orow(14,18,17,WHITE);Orow(15,17,18,WHITE);rect(30,32,31,33,'#3d7bd1');rect(34,32,35,33,'#3d7bd1');K(30,32,WHITE);K(34,32,WHITE);hand(26,34)}
  if(it.has('flechas')){const ar=(x0,y0,x1,y1)=>{line(x0,y0,x1,y1,WOOD);pts([x1,y1],SILVER);pts([x0,y0,x0-1,y0],'#e4ded2')};
    ar(10,26,18,30);ar(30,32,22,35);ar(10,42,17,45);ar(29,46,22,48)}
  if(it.has('balanca')){Ocol(3,13,18,GOLD);Orow(1,5,14,GOLD);Opts([1,15,1,16,5,15,5,16],GOLD);Orow(0,2,17,GOLD);Orow(4,6,17,GOLD);hand(8,26)}
  if(it.has('sol')){rect(18,26,21,29,GOLD);pts([18,26,19,26],GOLDL);pts([17,25,22,25,17,30,22,30,20,24,19,31,16,27,23,28],GOLDD)}
  if(it.has('ostensorio')){for(let y=20;y<=29;y++)for(let x=14;x<=25;x++){const d=Math.hypot(x+.5-20,y+.5-25);if(d<5.2&&d>3.2&&(x+y)%2===0)set(x,y,GOLD)}
    rect(18,23,21,27,GOLD);rect(19,24,20,26,WHITE);rect(19,30,20,35,GOLD);row(17,22,36,GOLD);row(16,23,37,GOLDD);hand(16,32);hand(22,32)}
  if(it.has('caixa')){rect(16,30,23,35,GREEN);row(16,23,30,GREENL);rect(19,31,20,34,WHITE);row(18,21,32,WHITE);hand(14,32);hand(24,32)}
  if(it.has('vaso')){Opts([9,14,10,14,8,15,9,15,10,15,11,15,8,16,9,16,10,16,11,16,9,17,10,17],GOLD);rect(18,26,21,27,GOLDD);pts([17,30,18,29],GOLDL);hand(14,32);hand(24,32)}
  if(it.has('fita')){for(let x=10;x<=29;x++)set(x,32+((x>>1)%2),WHITE);for(let x=10;x<=29;x++)if((x>>1)%2)set(x,34,'#e4ded2');hand(16,30);hand(22,30)}
  if(it.has('pena')){line(26,32,34,16,'#d8d2c4');for(let k=0;k<14;k++){const x=26+Math.round(k*8/16),y=31-k;set(x+1,y,WHITE);if(k>2)set(x+2,y,k%3?WHITE:'#e4ded2');if(k>4)set(x-1,y-1,'#e4ded2')}hand(25,32)}
  if(it.has('passaro')){rect(30,27,33,28,WHITE);rect(31,26,32,26,WHITE);set(34,27,'#e8b23a');K(32,26,EYE);rect(29,29,32,29,'#d8dde6');pts([28,30,29,30],'#d8dde6');hand(28,30)}
  if(it.has('cordeiro')){rect(28,50,35,55,WHITE);rect(36,49,38,52,WHITE);K(37,50,EYE);pts([29,50,31,50,33,50,30,52,32,52,34,52],'#e4ded2');pts([29,56,30,57,34,56,35,57],'#5a3a22');set(38,51,SKIN.c)}
  if(it.has('menino_ombro')){for(let y=6;y<=14;y++)for(let x=24;x<=34;x++){const d=Math.hypot(x+.5-29,y+.5-10);if(d<4.8)set(x,y,d>4?GOLD:HALO,'au')}
    rect(27,9,31,12,SKIN.c);row(27,31,8,'#c9902a');K(28,10,EYE);K(30,10,EYE);rect(26,13,32,20,WHITE);col(29,14,20,'#e4ded2')}
  if(it.has('medalhao')){rect(18,26,21,29,GOLD);pts([18,26,19,26],GOLDL);K(19,27,'#3d7bd1');K(20,28,'#3d7bd1')}
  if(it.has('lua')){cur='f';pts([12,56,13,57,14,58,15,58,16,59,17,59,18,59,19,59,20,59,21,59,22,59,23,59,24,58,25,58,26,57,27,56],SILVER);pts([14,57,25,57],SILVERL);cur='i'}
  if(it.has('escapulario')){rect(18,28,21,31,'#5a3a22');row(18,21,28,'#7a5a42');pts([17,24,22,24,17,26,22,26],'#5a3a22')}
  if(it.has('colmeia')){for(let y=30;y<=39;y++){const w=y<32?2:y<36?4:3;row(33-w,33+w,y,'#d9a03a')}for(const y of [32,35,38])row(30,36,y,'#b07a22');rect(32,37,33,38,'#5a3a10');hand(27,34)}
  if(it.has('harpa')){rect(30,24,31,43,GOLD);rect(30,42,37,43,GOLD);line(32,24,37,32,GOLD);col(37,32,42,GOLD);for(const x of [32,34,36])col(x,27+(x-32),41,'#f6e7b4');hand(28,34)}
  if(it.has('estandarte')){rect(32,4,33,55,WOOD);col(32,4,55,tone(WOOD,.18));rect(34,6,39,17,WHITE);pts([34,18,36,18,38,18,35,19,37,19],WHITE);rect(36,9,37,14,'#c4364a');row(35,38,11,'#c4364a');hand(30,34)}
  if(it.has('peixe')){row(28,35,37,'#8fa3b8');row(29,34,36,'#8fa3b8');row(29,34,38,'#8fa3b8');row(30,33,35,'#a9bccd');pts([26,35,26,39,27,36,27,38],'#8fa3b8');K(34,36,EYE);hand(26,36)}
  if(it.has('calice')){rect(16,27,23,30,GOLD);row(16,23,27,GOLDL);rect(17,31,22,31,GOLD);rect(19,32,20,35,GOLDD);rect(17,36,22,37,GOLD);K(19,26,WHITE);K(20,26,WHITE);hand(14,30);hand(24,30)}
  if(it.has('concha')){pts([18,26,19,26,20,26,21,26,17,27,18,27,19,27,20,27,21,27,22,27,17,28,18,28,19,28,20,28,21,28,22,28,18,29,19,29,20,29,21,29,19,30,20,30],'#f2e6c8');pts([18,27,20,27,22,28,19,29],'#d9c49a')}
  if(it.has('vassoura')){rect(30,16,31,44,WOOD);col(30,16,44,tone(WOOD,.18));for(let y=45;y<=55;y++)row(28-Math.floor((y-45)/4),33+Math.floor((y-45)/4),y,'#c9a24a');for(let y=46;y<=55;y+=3)row(29,32,y,'#a8822a');hand(28,32)}
  if(it.has('bolsa')){rect(16,31,19,35,GOLD);rect(21,31,24,35,GOLD);row(16,19,31,GOLDL);row(21,24,31,GOLDL);row(16,24,30,GOLDD);K(17,33,GOLDD);K(22,33,GOLDD)}
  if(it.has('pao')){rect(16,30,23,34,'#c48a3a');row(17,22,29,'#d9a35a');row(16,23,35,'#a06a2a');pts([18,31,21,31,19,32,22,33],'#e0b070');hand(14,31);hand(24,31)}
  if(it.has('roda')){for(let y=36;y<=50;y++)for(let x=26;x<=40;x++){const d=Math.hypot(x+.5-33,y+.5-43);if((d<7.2&&d>5.6)||(d<5.6&&(Math.abs(x-32.5)<1||Math.abs(y-42.5)<1)))set(x,y,WOOD)}
    rect(32,42,33,43,SILVER);for(const [x,y] of [[33,35],[40,43],[33,50],[25,43]])set(x,y,SILVER);hand(28,34)}
  if(it.has('grelha')){for(const y of [38,41,44,47,50])row(28,37,y,'#6a6a6a');col(28,38,50,'#6a6a6a');col(37,38,50,'#6a6a6a');col(32,51,54,'#6a6a6a');col(33,51,54,'#6a6a6a');row(28,37,38,'#8a8a8a');hand(28,34)}
  if(it.has('pedras')){[[15,32],[23,34],[8,54],[10,56],[30,56],[32,54]].forEach(([x,y])=>{rect(x,y,x+2,y+1,'#8e8a84');set(x,y,'#b0aca6')})}
  if(it.has('trevo')){for(const [x,y] of [[30,29],[32,27],[34,29]])rect(x,y,x+2,y+2,GREEN);set(30,29,GREENL);set(32,27,GREENL);col(32,32,38,GREEND);hand(30,37)}
  if(it.has('enxada')){rect(32,18,33,52,WOOD);col(32,18,52,tone(WOOD,.18));rect(28,51,35,53,'#8e8a84');row(28,35,51,'#b0aca6');hand(31,33)}
  if(it.has('velas')){for(const x of [16,23]){rect(x,30,x+1,38,'#efe6d2');col(x,30,38,WHITE);set(x,28,'#ff8a2a');set(x+1,28,'#ffd060');set(x,29,'#ffd060');set(x+1,29,'#ff8a2a')}hand(17,38);hand(22,38)}
  if(it.has('tilma')){for(let y=26;y<=49;y++)row(16,23,y,'#e8dcc0');rect(18,31,21,33,'#2d7f7a');rect(18,34,21,37,'#d9707a');col(16,30,40,GOLD);col(23,30,40,GOLD);row(16,23,26,'#d8ccb0')}

  /* brilho do toque (escondido até tocar) */
  [[5,9],[34,6],[3,30],[36,27],[8,46],[32,48]].forEach(([x,y],i)=>{set(x,y,i%2?GOLDL:'#ffffff','br');set(x-1,y,GOLD,'br');set(x+1,y,GOLD,'br');set(x,y-1,GOLD,'br');set(x,y+1,GOLD,'br')});

  /* luz e sombra (luz de cima, à esquerda) e contorno na cor de cada peça */
  const out={};
  for(const k of ['k','b','h','i']){const G=L[k],sh=G.map(r=>r.slice());
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=G[y][x];if(!c||keep.has(k+':'+x+','+y))continue;
      const l=x>0&&G[y][x-1],r=x<W-1&&G[y][x+1],u=y>0&&G[y-1][x],r2=x<W-2&&G[y][x+2],l2=x>1&&G[y][x-2];
      if(!l&&r)sh[y][x]=tone(c,.16);else if(!r&&l)sh[y][x]=tone(c,-.2);else if(l&&r&&!r2&&l2)sh[y][x]=tone(c,-.08);
      if(!u&&l&&r&&y>0)sh[y][x]=tone(sh[y][x],.08)}
    const ol=[...Array(H)].map(()=>Array(W).fill(null));
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(G[y][x])continue;
      for(const [a,b] of [[0,1],[1,0],[-1,0],[0,-1]]){const X=x+a,Y=y+b;if(X>=0&&X<W&&Y>=0&&Y<H&&G[Y][X]){ol[y][x]=mix(tone(G[Y][X],-.62),'#1d130e',.3);break}}}
    out[k]=[ol,sh]}
  return {L,out,eyesO,eyesC};
}

function paths(grid,extra){const byC={};grid.forEach((r,y)=>r.forEach((c,x)=>{if(c)(byC[c]=byC[c]||[]).push('M'+x+' '+y+'h1v1h-1z')}));
  return Object.entries(byC).map(([c,d])=>'<path'+(extra?extra(c):'')+' fill="'+c+'" d="'+d.join('')+'"/>').join('')}
function merge(a,b){return a.map((r,y)=>r.map((c,x)=>b[y][x]||c))}
/* reação ao toque e partículas (camada .rx, escondida até tocar) */
const RXT={petalas:'cai',rosas:'cai',lirios:'cai',folhas:'cai',graca:'cai',gotas:'cai',moedas:'cai',paes:'cai',
 chamas:'sobe',notas:'sobe',coracoes:'sobe',brasas:'sobe',letras:'sobe',cruzes:'sobe',fumaca:'sobe',trevos:'sobe',
 estrelas:'pisca',faiscas:'pisca',estrela1:'pisca1',raios:'raio',luz:'luz',lagrimas:'lagrima',pomba:'desce',passaro:'pousa',abelhas:'voa',peixes:'pula'};
const FORMA={petalas:[[0,0,1],[1,0],[0,1]],rosas:[[1,0],[0,1],[1,1,-1],[2,1],[1,2]],lirios:[[1,0,1],[0,1],[1,1,'#f2d36b'],[2,1]],folhas:[[0,0,1],[1,0],[1,1],[2,1,-1]],
 graca:[[1,0],[0,1],[1,1,1],[2,1],[1,2]],gotas:[[1,0,1],[0,1],[1,1],[0,2,-1],[1,2]],moedas:[[0,0,1],[1,0],[0,1],[1,1,-1]],paes:[[0,0,1],[1,0,1],[2,0],[0,1],[1,1],[2,1,-1]],
 chamas:[[1,0,'#ffe08a'],[0,1],[1,1,'#ffd060'],[2,1],[0,2,-1],[1,2],[2,2,-1]],notas:[[2,0],[3,0],[2,1],[2,2],[1,3],[2,3,-1]],coracoes:[[0,0,1],[2,0],[0,1],[1,1],[2,1,-1],[1,2,-1]],
 brasas:[[0,0,1],[1,0]],letras:[[0,0],[2,0],[1,1],[0,2],[2,2]],cruzes:[[1,0],[0,1],[1,1,1],[2,1],[1,2],[1,3]],fumaca:[[1,0],[0,1],[1,1],[2,1],[1,2]],
 trevos:[[0,0],[2,0],[1,1,-1],[0,1],[2,1],[1,2,-1]],estrelas:[[1,0],[0,1],[1,1,'#ffffff'],[2,1],[1,2]],faiscas:[[0,0,'#ffffff'],[1,1]],
 estrela1:[[2,0],[2,1],[0,2],[1,2],[2,2,'#ffffff'],[3,2],[4,2],[2,3],[2,4],[1,1,-1],[3,1,-1],[1,3,-1],[3,3,-1]],lagrimas:[[0,0,1],[0,1]],
 pomba:[[0,1],[1,0],[1,1],[2,1],[3,1],[4,1],[3,2,-1],[4,0],[5,0,-1]],passaro:[[0,0],[1,1],[2,1],[3,1],[2,2,-1],[4,0],[5,0,'#e8b23a']],
 abelhas:[[0,0,'#f2c23a'],[1,0,'#2b1d16'],[2,0,'#f2c23a'],[1,-1,'#ffffff']],peixes:[[1,0],[2,0],[0,1],[1,1,1],[2,1],[3,1],[1,2,-1],[2,2,-1],[4,0],[4,2]]};
const ONDE={cai:[[4,-2],[14,3],[25,-5],[33,1],[8,10],[29,8],[19,-8]],sobe:[[12,33],[23,29],[17,39],[28,36],[7,42],[31,43],[19,24]],
 pisca:[[1,10],[35,6],[-1,29],[37,26],[3,45],[34,47],[18,-6]],pisca1:[[16,-12]],lagrima:[[16,17],[22,17]],desce:[[14,-13]],pousa:[[27,21]],
 voa:[[31,28],[35,23],[27,35]],pula:[[3,50],[30,53]]};
function particula(forma,x,y,k){const by={};forma.forEach(([dx,dy,c])=>{const cor=c===1?tone(k,.35):c===-1?tone(k,-.28):c||k;(by[cor]=by[cor]||[]).push('M'+(x+dx*2)+' '+(y+dy*2)+'h2v2h-2z')});
 return Object.entries(by).map(([c,d])=>'<path fill="'+c+'" d="'+d.join('')+'"/>').join('')}
function camadaRx(x,k){const t=RXT[x];if(!t)return '';let out='';
 if(t==='raio'){for(let a=0;a<12;a++){const g=a*Math.PI/6,d=[];for(let r=15;r<=19;r++)d.push('M'+Math.round(20+Math.cos(g)*r)+' '+Math.round(26+Math.sin(g)*r*1.15)+'h1v1h-1z');out+='<g class="p" style="--i:'+(a%3)+'"><path fill="'+k+'" d="'+d.join('')+'"/></g>'}return out}
 if(t==='luz'){return '<g class="p" style="--i:0"><path fill="'+k+'" fill-opacity=".55" d="M15 -10h10v68h-10z"/><path fill="'+k+'" fill-opacity=".35" d="M12 -10h3v68h-3zM25 -10h3v68h-3z"/></g>'}
 (ONDE[t]||ONDE.cai).forEach(([px,py],i)=>{out+='<g class="p" style="--i:'+i+'">'+particula(FORMA[x],px,py,k)+'</g>'});return out}
function svg(m,cls,gesto,s){
  const {L,out}=m,E=(a)=>a.map(([x,y])=>'M'+x+' '+y+'h1v1h-1z').join('');
  const g=(k,c,inner)=>'<g class="'+c+'">'+inner+'</g>';
  const r=s.r||{},it=s.items||[],x=r.x||'';
  const kk=[it.includes('terco')?'k-terco':'',it.includes('asas')?'k-asas':'',it.some(i=>i==='chama'||i==='chamas'||i==='velas')?'k-chama':''].filter(Boolean).join(' ');
  return '<svg class="'+(cls||'px')+' px2 g-'+gesto+' m-'+(r.m||'gesto')+' c-'+(r.c||'salta')+(x?' x-'+x+' t-'+RXT[x]:'')+(kk?' '+kk:'')+'" viewBox="0 0 40 60" shape-rendering="crispEdges" aria-hidden="true">'+
    g('so','so','<path fill="#000" fill-opacity=".18" d="'+L.so.flatMap((r,y)=>r.map((c,x)=>c?'M'+x+' '+y+'h1v1h-1z':'')).join('')+'"/>')+
    '<g class="fig">'+
    g('au','au',paths(L.au,c=>c===HALO?' class="ha"':''))+
    g('k','tras',paths(merge(out.k[0],out.k[1])))+
    g('b','corpo',paths(merge(out.b[0],out.b[1])))+
    g('h','cab',paths(merge(out.h[0],out.h[1]))+'<path class="ol" fill="'+EYE+'" d="'+E(m.eyesO)+'"/><path class="fe" opacity="0" fill="'+EYE+'" d="'+E(m.eyesC)+'"/>')+
    g('i','it',paths(merge(out.i[0],out.i[1])))+
    g('f','fx',paths(L.f))+
    '</g><g class="br" opacity="0">'+paths(L.br)+'</g>'+
    (x?'<g class="rx" opacity="0">'+camadaRx(x,r.k||'#ffffff')+'</g>':'')+'</svg>';
}
/* sem reação própria definida (desenhos avulsos): uma reação pelo gesto */
function reacaoPadrao(s){const g=window.LumenGesto(s);return g==='reza'?{m:'reza',c:'inclina',x:'estrelas',k:'#fff6dc'}:g==='abre'?{m:'oferece',c:'olhaceu',x:'graca',k:'#ffffff'}:{m:'ergue',c:'firme',x:'faiscas',k:'#ffffff'}}
const cache={};
window.LumenSprite=function(s,cls){const k=JSON.stringify(s)+(cls||'');if(!cache[k]){const ss=s.r?s:Object.assign({},s,{r:reacaoPadrao(s)});cache[k]=svg(make(s),cls,window.LumenGesto(s),ss)}return cache[k]};
window.AbbaSprite=window.LumenSprite;
/* a foto do santo: o mesmo desenho pintado de uma vez num canvas de 40×60 (para listas compridas) */
window.LumenFoto=function(s,c){const {L,out,eyesO}=make(s),x=c.getContext('2d'),p=(G,a)=>{for(let y=0;y<H;y++)for(let i=0;i<W;i++)if(G[y][i]){x.globalAlpha=a||1;x.fillStyle=G[y][i];x.fillRect(i,y,1,1)}};
 x.clearRect(0,0,W,H);p(L.so,.18);p(L.au);for(const k of ['k','b','h']){p(out[k][0]);p(out[k][1])}x.globalAlpha=1;x.fillStyle=EYE;eyesO.forEach(([a,b])=>x.fillRect(a,b,1,1));p(out.i[0]);p(out.i[1]);p(L.f)};
/* gesto de cada santo: ergue o atributo, inclina a cabeça para rezar ou abre as mãos */
window.LumenGesto=function(s){const it=new Set(s.items||[]);if(s.hands==='abertas')return 'abre';
  if(HELD.some(k=>it.has(k))||['cajado','cruz','cruz_alta','cruz_papal','espada','palma','lirio','lirio_e','cajado_pastor','pena','estandarte','enxada','vassoura','trevo','lanca','harpa','grelha','roda','torre','colmeia','peixe','passaro'].some(k=>it.has(k)))return 'ergue';
  return 'reza'};
/* só os santos que estão na tela se mexem (classe .viva): leve no celular mesmo com a lista dos 120 */
if(typeof document!=='undefined'&&typeof IntersectionObserver!=='undefined'&&typeof MutationObserver!=='undefined'){
  const vistos=new Set();
  const io=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('viva',e.isIntersecting)),{rootMargin:'60px'});
  let pend=0;
  const varre=()=>{pend=0;for(const el of vistos)if(!el.isConnected){io.unobserve(el);vistos.delete(el)}
    document.querySelectorAll('svg.px2').forEach(el=>{if(!vistos.has(el)){vistos.add(el);io.observe(el)}})};
  new MutationObserver(()=>{if(!pend){pend=1;requestAnimationFrame(varre)}}).observe(document.documentElement,{childList:true,subtree:true});
}
})();
