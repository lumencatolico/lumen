/* Lumen: a abertura de Natal, um plano-sequência (23/12 a 10/01).
   Escuridão e a profecia (Is 9,1) · a estrela se acende · a câmera desce do céu, passa pelas nuvens, por Belém, pelos magos
   e pelos pastores · chega à gruta às escuras · a luz nasce do Menino e revela Maria e José.
   Tudo é desenhado aqui, sem imagem nem vídeo: figuras em pixel (as mesmas dos santos) com luz, névoa e profundidade.
   quadro(t) depende só do tempo, então dá para pular direto para o fim. */
(function(){
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));const x=c.getContext('2d');x.imageSmoothingEnabled=false;return [c,x]};
const semente=s=>()=>{s=(s*16807)%2147483647;return (s-1)/2147483646};
const lim=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),faixa=(t,a,b)=>lim((t-a)/(b-a));
const suave=x=>x*x*(3-2*x),sai=x=>1-Math.pow(1-x,3),entraSai=x=>{const a=x*x*(3-2*x);return .45*a+.55*x*x*x*(x*(x*6-15)+10)};
const T={estrela:1950,desce:2500,chega:7600,luz:7500,cheia:9100,fim:10600};
const D=640; /* quanto a câmera desce, em pontos do desenho */

function brilho(r,cor,p){const [c,x]=cv(r*2,r*2),g=x.createRadialGradient(r,r,0,r,r,r);(p||[[0,1],[.18,.55],[.45,.16],[1,0]]).forEach(([a,o])=>g.addColorStop(a,`rgba(${cor},${o})`));x.fillStyle=g;x.fillRect(0,0,r*2,r*2);return c}
function contorno(c,cor){const x=c.getContext('2d'),w=c.width,h=c.height,I=x.getImageData(0,0,w,h),d=I.data,O=[];const op=(a,b)=>a>=0&&b>=0&&a<w&&b<h&&d[(b*w+a)*4+3]>120;
 for(let y=0;y<h;y++)for(let i=0;i<w;i++)if(!op(i,y)&&(op(i-1,y)||op(i+1,y)||op(i,y-1)||op(i,y+1)))O.push([i,y]);x.fillStyle=cor;O.forEach(([a,b])=>x.fillRect(a,b,1,1))}
/* versão de noite: azul quase preto, com um fio de luz da estrela por cima das formas */
function noite(c,forca,fio){const [n,x]=cv(c.width,c.height);x.drawImage(c,0,0);x.globalCompositeOperation='source-atop';x.fillStyle=`rgba(5,9,30,${forca})`;x.fillRect(0,0,n.width,n.height);x.globalCompositeOperation='source-over';
 const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,w=c.width;x.fillStyle=fio;for(let y=1;y<c.height;y++)for(let i=0;i<w;i++)if(d[(y*w+i)*4+3]>120&&d[((y-1)*w+i)*4+3]<60)x.fillRect(i,y,1,1);return n}
const pinc=x=>({P:(a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(Math.round(a),Math.round(b),w,h)},
 E:(cx,cy,rx,ry,c)=>{x.fillStyle=c;for(let y=Math.floor(cy-ry);y<=cy+ry;y++){const q=1-((y-cy)/ry)**2;if(q<=0)continue;const m=rx*Math.sqrt(q);x.fillRect(Math.round(cx-m),y,Math.max(1,Math.round(m*2)),1)}}});
const figura=(p,olhos)=>new Promise(ok=>{try{let s=window.AbbaSprite(p,'px');s=s.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="40" height="60" ').replace(/(<svg[^>]*>)/,`$1<style>.${olhos?'ol':'fe'},.fx,.br,.so{display:none}</style>`);
 const i=new Image();i.onload=()=>{const [c,x]=cv(40,60);x.drawImage(i,0,0,40,60);ok(c)};i.onerror=()=>ok(cv(40,60)[0]);i.src='data:image/svg+xml,'+encodeURIComponent(s);setTimeout(()=>ok(cv(40,60)[0]),1500)}catch(e){ok(cv(40,60)[0])}});

/* ---------- a gruta: 240 × 176, chão em y=146, centro em x=120 ---------- */
async function gruta(){const [c,x]=cv(240,176),{P,E}=pinc(x),r=semente(77),teto=i=>30+Math.abs(i-120)*.44;
 for(let i=54;i<186;i+=9){const t=['#6b4a30','#5e402a','#74523a','#664730'][Math.floor(r()*4)],y=94+Math.floor(r()*4);P(i,y,8,146-y,t);P(i,y,1,146-y,'#8a6444');P(i+7,y,1,146-y,'#3f2a1b');for(let k=0;k<4;k++)P(i+1+Math.floor(r()*5),y+4+Math.floor(r()*44),1+Math.floor(r()*3),1,'#4a3222');P(i+3,y+3,1,1,'#2c1d12')}
 P(50,104,140,4,'#7d5a3c');P(50,104,140,1,'#a37a52');P(50,107,140,1,'#3f2a1b');P(50,132,140,4,'#7d5a3c');P(50,132,140,1,'#a37a52');P(50,135,140,1,'#3f2a1b');
 /* boi e burro, atrás */
 E(66,126,17,11,'#7b5133');E(66,120,13,4,'#936544');P(52,134,4,12,'#5f3d27');P(74,134,4,12,'#5f3d27');E(80,112,8,8.5,'#7b5133');E(83,117,6,4,'#dcc4a6');P(81,117,1,1,'#3b2619');P(85,117,1,1,'#3b2619');P(78,110,2,2,'#1d120c');P(84,110,2,2,'#1d120c');P(78,110,1,1,'#fff');P(84,110,1,1,'#fff');P(72,101,2,5,'#efe4cc');P(87,101,2,5,'#efe4cc');P(73,105,2,2,'#efe4cc');P(86,105,2,2,'#efe4cc');E(71,109,3,1.6,'#5f3d27');E(89,109,3,1.6,'#5f3d27');P(79,105,4,2,'#5f3d27');
 E(176,126,14,10,'#7d7a80');E(176,121,11,4,'#96939a');P(166,134,3,12,'#5f5c63');P(184,134,3,12,'#5f5c63');E(163,113,7,8,'#7d7a80');E(159,118,5.5,4,'#c9c5c6');P(157,118,1,1,'#3a383d');P(161,118,1,1,'#3a383d');P(159,111,2,2,'#17161a');P(165,111,2,2,'#17161a');P(159,111,1,1,'#fff');P(165,111,1,1,'#fff');P(159,95,3,11,'#7d7a80');P(166,95,3,11,'#7d7a80');P(160,97,1,8,'#c79a94');P(167,97,1,8,'#c79a94');P(162,103,4,4,'#46434a');
 /* esteios, trave e telhado de palha */
 for(const i of [46,186]){P(i,teto(i)+6,9,146-teto(i)-6,'#6e4c31');P(i,teto(i)+6,2,146-teto(i)-6,'#a07750');P(i+7,teto(i)+6,2,146-teto(i)-6,'#3a2618');for(let k=0;k<9;k++)P(i+2+Math.floor(r()*4),74+Math.floor(r()*70),1,3,'#523622')}
 P(46,73,149,5,'#6e4c31');P(46,73,149,1,'#a07750');P(46,77,149,1,'#3a2618');
 for(let i=0;i<34;i++){P(60+i,86-i*.4,3,2,'#5e402a');P(180-i,86-i*.4,3,2,'#5e402a')}
 for(let i=22;i<=218;i++){const y=teto(i);P(i,y+5,1,5,'#5c3f29');P(i,y+5,1,1,'#8a6444');for(let k=0;k<11;k++)P(i,y-6+k,1,1,['#c79a4b','#b3863d','#d9b060','#a07632','#e6c376'][Math.floor(r()*5)]);if(r()>.35)P(i,y+5,1,1+Math.floor(r()*5),['#b3863d','#8f6829','#d9b060'][Math.floor(r()*3)]);if(r()>.7)P(i,y-7-Math.floor(r()*2),1,2,'#d9b060')}
 /* lanterna */
 P(149,78,1,7,'#2a1c12');P(146,85,7,10,'#3a2618');P(147,86,5,8,'#ffce6b');P(148,87,3,5,'#fff2c4');P(146,84,7,1,'#6e4c31');P(146,95,7,1,'#6e4c31');
 /* palha no chão */
 E(120,147,64,4,'#a8803a');for(let i=0;i<260;i++){const a=r()*6.283,q=Math.sqrt(r()),px=120+Math.cos(a)*q*72,py=147+Math.sin(a)*q*6;P(px,py,1+Math.floor(r()*4),1,['#e2bd6a','#c79a4b','#8f6829','#f0d48c'][Math.floor(r()*4)])}
 const [ma,jo]=await Promise.all([figura({robe:'#e9e1d2',manto:'#2f5fb0',mhead:1,trim:'#c9a54e',items:[]},true),figura({hair:'curto',beard:'#5a3a22',robe:'#5c7a4e',manto:'#c48a3a',items:['cajado']},true)]);
 x.drawImage(ma,63,88);x.drawImage(jo,136,87);
 /* manjedoura e o Menino */
 const [m,mx]=cv(60,44),q=pinc(mx);for(let i=0;i<13;i++){q.P(13+i,27+i,3,1,'#6b4a30');q.P(44-i,27+i,3,1,'#6b4a30');q.P(13+i,27+i,1,1,'#a07750');q.P(44-i,27+i,1,1,'#a07750')}
 q.P(8,21,44,7,'#7d5a3c');q.P(8,21,44,1,'#b58a5e');q.P(8,27,44,1,'#3f2a1b');q.P(8,24,44,1,'#694a30');for(let i=6;i<54;i++){const a=2+Math.floor(r()*4);q.P(i,21-a,1,a+(r()>.7?2:0),['#e2bd6a','#c79a4b','#f0d48c'][Math.floor(r()*3)])}
 q.E(20,12,8.5,8.5,'#f3cf6c');q.E(20,12,7,7,'#fdf0bd');q.E(33,15.5,13,4.6,'#fffaf0');q.E(34,18,11,2,'#dbe0ee');[26,31,36,41].forEach(i=>{for(let y=0;y<8;y++)q.P(i+(y>4?1:0),12+y,1,1,'#c4cee6')});q.E(20.5,12.5,4.8,5,'#f6cfab');q.P(17,7,7,2,'#7a4f30');q.P(16,9,1,2,'#7a4f30');q.P(24,9,1,2,'#7a4f30');q.P(18,13,2,1,'#5b3a28');q.P(22,13,2,1,'#5b3a28');q.P(20,16,2,1,'#cf7f6c');q.P(17,15,1,1,'#f0a994');q.P(24,15,1,1,'#f0a994');contorno(m,'#3c2618');x.drawImage(m,90,107);
 /* ovelha e cordeiro na frente */
 const ov=(a,b,k,v)=>{const [o,ox]=cv(40,30),w=pinc(ox),X=i=>v?36-i:i;w.E(X(15),13,11*k,7*k,'#efeae0');[[8,8],[15,6],[21,9],[10,14],[19,15]].forEach(([i,j])=>w.E(X(i),j,3*k,2.3*k,'#ffffff'));[[9,18],[16,19],[21,17]].forEach(([i,j])=>w.E(X(i),j,2.5,1.2,'#cfc6b4'));w.E(X(27),11,4*k,5*k,'#4a3d36');w.E(X(26),6,3.5*k,2*k,'#efeae0');w.P(X(28),10,1,1,'#fff');w.P(X(9),19,3,6,'#4a3d36');w.P(X(20),19,3,6,'#4a3d36');contorno(o,'#6d6358');x.drawImage(o,a,b)};ov(38,137,1,false);ov(170,141,.8,true);
 return [c,noite(c,.86,'rgba(130,165,245,.55)'),m]}

/* ---------- o mundo em camadas ---------- */
async function mundo(VW,VH){const M=Math.ceil(VW)+80,r=semente(2024),m={M};
 { const h=VH+D*.24,[c,x]=cv(1,h),g=x.createLinearGradient(0,0,0,h);[[0,'#01020a'],[.22,'#050a20'],[.5,'#0b163c'],[.66,'#1a2758'],[.77,'#3b3a6e'],[.84,'#7a4f6b'],[.875,'#b5745a'],[.89,'#3a2c4c'],[1,'#0a0c20']].forEach(([a,k])=>g.addColorStop(a,k));x.fillStyle=g;x.fillRect(0,0,1,h);m.ceu=c}
 { const h=VH+D*.24,[c,x]=cv(M,h),[f,fx]=cv(M/3,h/3);fx.globalCompositeOperation='lighter';fx.scale(1/3,1/3);for(let i=0;i<150;i++){const k=r(),px=k*M,py=h*(.62-k*.55)+(r()-.5)*70,R=14+r()*46,g=fx.createRadialGradient(px,py,0,px,py,R),co=r()>.6?'120,115,190':r()>.4?'70,105,190':'165,165,205';g.addColorStop(0,`rgba(${co},${.026+r()*.024})`);g.addColorStop(1,`rgba(${co},0)`);fx.fillStyle=g;fx.fillRect(px-R,py-R,R*2,R*2)}m.via=f;m.viaH=h;
  for(let i=0;i<M*2.6;i++){const y=Math.pow(r(),1.25)*h*.8,b=r();x.fillStyle=`rgba(${b>.8?'255,236,205':b>.5?'210,224,255':'255,255,255'},${.12+r()*.55})`;x.fillRect(Math.floor(r()*M),Math.floor(y),1,1)}m.nebula=c}
 m.pisca=Array.from({length:64},()=>({x:r()*M,y:Math.pow(r(),1.2)*(VH+D*.2)*.72,f:r()*6.283,v:.0011+r()*.0024,g:r()>.78}));
 const serra=(a,b,cor,cor2,h,amp)=>{const [c,x]=cv(M,h),q=pinc(x);for(let i=0;i<M;i++){const y=Math.round(amp*(1+.55*Math.sin(i/a)+.35*Math.sin(i/b+1.7)+.1*Math.sin(i/3.1)));q.P(i,y,1,h-y,cor);q.P(i,y,1,1,cor2)}return c};
 m.serra1=serra(31,13,'#232a56','#4b4a7c',150,16);m.serra2=serra(24,9,'#161d42','#33407a',150,13);
 { const [c,x]=cv(M,170),q=pinc(x),cx=M/2-VW*.27;m.jan=[];for(let i=0;i<M;i++){const y=Math.round(62-34*Math.exp(-(((i-cx)/64)**2))+3*Math.sin(i/17));q.P(i,y,1,170-y,'#0f1636');q.P(i,y,1,1,'#2a3870')}
  const casa=(dx,w,h,cup)=>{const px=Math.round(cx+dx),y=Math.round(62-34*Math.exp(-((dx/64)**2)))-h+3;q.P(px,y,w,h+6,'#1a2350');q.P(px,y,w,1,'#4a5a9c');q.P(px,y,1,h+4,'#2c3870');q.P(px+w-1,y,1,h+4,'#0c1230');if(cup){q.E(px+w/2,y,w/2-2,4,'#1f2a5c');q.P(px+w/2-1,y-6,1,2,'#4a5a9c')}for(let k=0;k<w-5;k+=5)for(let j=4;j<h-2;j+=6)if(r()>.42){q.P(px+2+k,y+j,2,2,'#ffc65c');q.P(px+2+k,y+j,1,1,'#fff0b8');m.jan.push([px+3+k,y+j+1])}};
  [[-70,16,11],[-52,14,14,1],[-37,18,12],[-20,14,20],[-7,18,15,1],[12,13,22],[24,17,13],[42,14,15,1],[57,18,10],[76,14,9]].forEach(a=>casa(...a));m.vila=c;m.vilaX=cx}
 { const [c,x]=cv(M,150),q=pinc(x);for(let i=0;i<M;i++){const y=Math.round(20+7*Math.sin(i/41+.6)+2*Math.sin(i/13));q.P(i,y,1,150-y,'#0b1130');q.P(i,y,1,1,'#2b3a74')}m.crista=c;m.cristaY=i=>Math.round(20+7*Math.sin(i/41+.6)+2*Math.sin(i/13))}
 m.camelo=[0,1,2,3].map(f=>{const [c,x]=cv(44,44),q=pinc(x),K='#070b22',s=[0,1,0,-1][f],s2=[1,0,-1,0][f];q.E(20,22,11,5,K);q.E(19,16.5,4.5,4,K);[[11,s],[14,-s],[26,s2],[29,-s2]].forEach(([a,d])=>{q.P(a,25,2,7,K);q.P(a+d,32,2,7,K)});q.P(30,14,3,9,K);q.P(31,10,3,6,K);q.E(35,10,4,2.2,K);q.P(32,7,1,2,K);q.P(8,20,1,7,K);q.E(18,8,4,6,'#0b1030');q.P(16,-1+3,5,4,K);q.E(18,3,2.6,2.6,'#0b1030');q.P(16,0,1,1,'#d9b45a');q.P(18,0,1,1,'#ffe08a');q.P(20,0,1,1,'#d9b45a');q.P(15,1,7,1,'#c79a3f');return noite(c,0,'rgba(140,170,240,.75)')});
 { const [c,x]=cv(M,150),q=pinc(x),o=Math.round(M/2+VW*.3);for(let i=0;i<M;i++){const y=Math.round(26-12*Math.exp(-(((i-o)/50)**2))+3*Math.sin(i/23));q.P(i,y,1,150-y,'#090e28');q.P(i,y,1,1,'#26346c')}
  const y0=14;[[-34,0],[-22,-2],[14,-1],[25,1]].forEach(([d,e])=>{q.E(o+d,y0-3+e+Math.abs(d)*.12,5,3,'#39457c');q.E(o+d,y0-5+e+Math.abs(d)*.12,4,1.6,'#5c6aa8');q.E(o+d+5,y0-4+e+Math.abs(d)*.12,1.8,1.8,'#0a0f2a')});
  q.P(o-6,y0-15,6,16,'#111a42');q.E(o-3,y0-17,2.6,3,'#111a42');q.P(o+2,y0-22,1,23,'#33407a');q.P(o+3,y0-23,2,1,'#33407a');q.P(o+5,y0-22,1,2,'#33407a');m.pastor=c;m.fogo=[o-15,y0-2]}
 [m.luz,m.escuro,m.berco]=await gruta();
 { const [c,x]=cv(M,VH),q=pinc(x);for(let i=0;i<M;i++){const y=Math.round(4+1.5*Math.sin(i/19)+Math.sin(i/7));q.P(i,y,1,VH-y,'#0c0f22');q.P(i,y,1,1,'#2a3258')}for(let i=0;i<M*5;i++){const y=5+Math.pow(r(),1.7)*150;q.P(r()*M,y,1+Math.floor(r()*4),1,r()>.5?'#141a36':'#070914')}for(let i=0;i<M/3;i++){const a=r()*M,h=2+r()*4;q.P(a,5-h+r()*3,1,h+2,'#172044')}m.chao=c;
  const [l,y]=cv(M,VH);y.drawImage(c,0,0);y.globalCompositeOperation='source-atop';const g=y.createRadialGradient(M/2,0,0,M/2,0,130);g.addColorStop(0,'rgba(214,150,72,.95)');g.addColorStop(.35,'rgba(150,92,44,.75)');g.addColorStop(1,'rgba(60,40,40,0)');y.fillStyle=g;y.fillRect(0,0,M,VH);m.chaoL=l}
 /* nuvens macias e ramos fora de foco, bem perto da câmera */
 const nuvem=(w,h,co,o,n)=>{const [c,x]=cv(w,h);for(let i=0;i<n;i++){const a=r(),R=h*(.18+r()*.26),px=R+a*(w-2*R),py=h*.5+(r()+r()+r()-1.5)*(h-2*R)*.62*(.35+.65*Math.abs(Math.sin(a*7.3+h))),g=x.createRadialGradient(px,py,0,px,py,R);g.addColorStop(0,`rgba(${co},${o})`);g.addColorStop(1,`rgba(${co},0)`);x.fillStyle=g;x.fillRect(px-R,py-R,R*2,R*2)}return c};
 m.nv1=nuvem(260,64,'120,140,205',.075,60);m.nv2=nuvem(330,90,'160,175,230',.07,70);m.nv3=nuvem(460,250,'150,168,225',.05,95);
 { const [c,x]=cv(150,180);x.strokeStyle='#02040d';x.lineCap='round';for(let b=0;b<7;b++){const a=-.5+b*.33,L=120-Math.abs(b-3)*9;for(let p=0;p<=1;p+=.018){const px=6+Math.cos(a)*p*L,py=26+Math.sin(a)*p*L*.9+p*p*46,f=Math.sin(Math.min(1,p*1.25+.12)*3.1416);x.lineWidth=2.4*(1-p)+.6;x.beginPath();x.moveTo(px,py);x.lineTo(px+6+4*p,py+26*f);x.stroke();x.beginPath();x.moveTo(px,py);x.lineTo(px+15*f,py-13*f);x.stroke()}}
  const [s,y]=cv(170,200);y.imageSmoothingEnabled=true;y.globalAlpha=.11;for(let k=0;k<26;k++){const a=k*2.399,q=5.2*Math.sqrt(k/26);y.drawImage(c,10+Math.cos(a)*q,10+Math.sin(a)*q)}m.ramo=s}
 /* o raio da estrela: macio nas bordas */
 { const w=96,h=160,[c,x]=cv(w,h),I=x.createImageData(w,h);for(let y=0;y<h;y++){const q=1.2+(y/h)*17;for(let i=0;i<w;i++){const d=(i-w/2)/q,o=Math.exp(-d*d)*(.95-.6*y/h)*Math.min(1,y/10),k=(y*w+i)*4;I.data[k]=214+36*y/h;I.data[k+1]=226;I.data[k+2]=255-85*y/h;I.data[k+3]=o*255}}x.putImageData(I,0,0);m.raio=c}
 m.halo=brilho(128,'255,226,160');m.haloB=brilho(128,'190,212,255');m.haloW=brilho(96,'255,255,255',[[0,1],[.08,.9],[.2,.35],[.5,.08],[1,0]]);m.fog=brilho(40,'255,150,70');
 { const R=170,[c,x]=cv(R*2,R*2);x.translate(R,R);const q=semente(9);for(let i=0;i<22;i++){const a=i/22*6.283+q()*.16,w=.025+q()*.06,l=R*(.55+q()*.45),g=x.createRadialGradient(0,0,10,0,0,l);g.addColorStop(0,'rgba(255,232,176,.34)');g.addColorStop(1,'rgba(255,220,150,0)');x.fillStyle=g;for(let k=0;k<4;k++){x.globalAlpha=.4;const v=w*(1+k*.55);x.beginPath();x.moveTo(0,0);x.lineTo(Math.cos(a-v)*l,Math.sin(a-v)*l);x.lineTo(Math.cos(a+v)*l,Math.sin(a+v)*l);x.fill()}}m.raios=c}
 m.po=Array.from({length:46},()=>({x:(r()-.5)*150,y:r()*120,v:5+r()*11,f:r()*6.283,t:r()>.8?2:1}));
 const [mk,mx]=cv(240,176);m.mk=mk;m.mx=mx;return m}

/* piso(): altura, em px da tela, onde começa o texto; o presépio inteiro fica acima dela */
window.LUMEN_FILME=function(host,direto,piso){const parado=matchMedia('(prefers-reduced-motion:reduce)').matches;let m=null,K=1,VW=0,VH=0,base=0,c,x,t0=0,vivo=true,ini=false,lento=0,n=0,ant=0,passo=0;
 c=document.createElement('canvas');c.className='nfilme';c.setAttribute('aria-hidden','true');host.appendChild(c);x=c.getContext('2d',{alpha:false});
 function mede(){const W=host.clientWidth||innerWidth,H=host.clientHeight||innerHeight,d=Math.min(2,devicePixelRatio||1);c.width=Math.round(W*d);c.height=Math.round(H*d);K=Math.max(1,Math.round(Math.min(c.height/422,c.width/176)));const P=(piso&&piso()||H*.66)*c.height/H;while(K>1&&P/K<194)K--;VW=c.width/K;VH=c.height/K;
  /* o desenho é em pixel: 2 pontos por quadradinho bastam (o celular pinta 4 vezes menos e a imagem fica igual) */
  const y=Math.round(P/K);if(K>2){c.width=Math.round(VW*2);c.height=Math.round(VH*2);K=2;VW=c.width/K;VH=c.height/K}base=y-18;x.imageSmoothingEnabled=false}
 const leve=()=>{K=1;c.width=Math.round(VW);c.height=Math.round(VH);fundo=null;x.imageSmoothingEnabled=false};
 const img=(i,a,b,w,h)=>x.drawImage(i,Math.round(a*K),Math.round(b*K),Math.round((w||i.width)*K),Math.round((h||i.height)*K));
 const luz=(i,cx,cy,r,o)=>{if(o<=.003)return;x.globalAlpha=lim(o);x.drawImage(i,(cx-r)*K,(cy-r)*K,r*2*K,r*2*K)};
 /* cena final: o que não se mexe vira uma imagem só; por cima ficam as estrelas, o pó de luz e o brilho do Menino */
 let fundo=null;
 function final(t){const cx=VW/2,q=T.fim+1500,bal=Math.sin(q/2100)*1.6,topo=base-158;
  if(!fundo){const pi=m.pisca,po=m.po;m.pisca=pi.filter(e=>e.y-D*.2>=topo);m.po=[];quadro(q);m.pisca=pi;m.po=po;fundo=cv(c.width,c.height)[0];fundo.getContext('2d').drawImage(c,0,0)}
  x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.globalAlpha=1;x.imageSmoothingEnabled=false;x.drawImage(fundo,0,0);x.globalCompositeOperation='lighter';
  const X=(VW-m.M)/2+bal*.3,mx0=cx+bal-8,my=base-146+121;for(const e of m.pisca){const y=e.y-D*.2;if(y<-3||y>=topo)continue;x.globalAlpha=.25+.75*Math.pow(.5+.5*Math.sin(t*e.v+e.f),2);x.fillStyle='#fff';const a=Math.round((e.x+X)*K),b=Math.round(y*K);x.fillRect(a,b,K,K);if(e.g){x.globalAlpha*=.4;x.fillRect(a-K,b,K*3,K);x.fillRect(a,b-K,K,K*3)}}
  x.imageSmoothingEnabled=true;luz(m.halo,mx0,my,60,.07+.07*Math.sin(t/190)*Math.sin(t/71+1));poeira(t,mx0,my,1);x.globalCompositeOperation='source-over';x.globalAlpha=1}
 const poeira=(t,mx0,my,N)=>{x.fillStyle='#ffe6a8';for(const p of m.po){const y=(p.y+t/1000*p.v)%120,o=Math.sin(y/120*3.1416)*(.5+.5*Math.sin(t/400+p.f));x.globalAlpha=lim(N*o*.8);x.fillRect(Math.round((mx0+p.x+Math.sin(t/1300+p.f)*7)*K),Math.round((my+22-y)*K),p.t*Math.max(1,K/2),p.t*Math.max(1,K/2))}};
 function quadro(t){const M=m.M,cx=VW/2,ac=t<T.desce?0:entraSai(faixa(t,T.desce,T.chega)),q=1-ac,bal=Math.sin(t/2100)*1.6,Y=(f,p)=>f+q*D*p,X=p=>(VW-M)/2+bal*p;
  const ig=t<T.estrela?0:sai(faixa(t,T.estrela,T.estrela+420)),pulso=1+.05*Math.sin(t/330)+.03*Math.sin(t/127),clarao=t<T.estrela?0:Math.pow(1-faixa(t,T.estrela,T.estrela+1500),2);
  const nasce=faixa(t,T.luz,T.cheia),N=sai(nasce)*(1+.018*Math.sin(t/190)+.012*Math.sin(t/71));
  x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.globalAlpha=1;x.imageSmoothingEnabled=true;
  x.drawImage(m.ceu,0,Math.round((-D*.24*ac)*K),c.width,m.ceu.height*K);
  const acorda=faixa(t,500,2600);x.globalCompositeOperation='lighter';x.globalAlpha=.25+.75*acorda;img(m.via,X(.26),-D*.18*ac,M,m.viaH);x.imageSmoothingEnabled=false;img(m.nebula,X(.3),-D*.2*ac);
  for(const e of m.pisca){const y=e.y-D*.2*ac;if(y<-3||y>VH)continue;x.globalAlpha=(.25+.75*Math.pow(.5+.5*Math.sin(t*e.v+e.f),2))*(.3+.7*acorda);x.fillStyle='#fff';const a=Math.round((e.x+X(.3))*K),b=Math.round(y*K);x.fillRect(a,b,K,K);if(e.g){x.globalAlpha*=.4;x.fillRect(a-K,b,K*3,K);x.fillRect(a,b-K,K,K*3)}}
  /* a estrela */
  const ex=cx+bal*.2,ey=Math.min(VH*.115,(base-146)*.52)+q*D*.125;x.imageSmoothingEnabled=true;if(ig>0){const I=ig*pulso;luz(m.haloB,ex,ey,VW*.62*(1+clarao*1.4),I*.42+clarao*.6);luz(m.halo,ex,ey,54*(1+clarao*2),I*.75);luz(m.haloW,ex,ey,14*(1+clarao*1.9),I);
   const risco=(w,h,o)=>{x.globalAlpha=lim(o);x.drawImage(m.haloW,(ex-w)*K,(ey-h)*K,w*2*K,h*2*K)};risco(46+VW*.9*clarao,1.5+2.5*clarao,I*.95);risco(1.5,40+90*clarao,I*.95);risco(1.5,110+30*Math.sin(t/900),I*.3);
   x.save();x.translate(ex*K,ey*K);x.rotate(.7854);x.globalAlpha=I*.6;x.drawImage(m.haloW,-22*K,-1.3*K,44*K,2.6*K);x.drawImage(m.haloW,-1.3*K,-22*K,2.6*K,44*K);x.restore()}
  /* nuvens que a câmera atravessa */
  x.globalCompositeOperation='source-over';const passa=(i,f,p,vx,o)=>{const y=Y(f,p);if(y>VH||y<-i.height)return;x.globalAlpha=o;img(i,cx-i.width/2+vx+t/260*p,y)};
  passa(m.nv1,-100,.42,-60,.9);passa(m.nv1,-90,.5,70,.8);passa(m.nv2,-190,.62,-20,.95);passa(m.nv1,VH*.2,.3,-40,.5);
  x.imageSmoothingEnabled=false;x.globalAlpha=1;
  img(m.serra1,X(.4),Y(base-86,.4));img(m.serra2,X(.5),Y(base-66,.5));
  /* Belém */
  const vy=Y(base-94,.6);if(vy<VH){img(m.vila,X(.6),vy);x.globalCompositeOperation='lighter';x.imageSmoothingEnabled=true;luz(m.fog,m.vilaX+X(.6),vy+38,78,.34);m.jan.forEach(([a,b],i)=>luz(m.fog,a+X(.6),vy+b,6,.42+.16*Math.sin(t/300+i*1.7)));x.imageSmoothingEnabled=false;x.globalCompositeOperation='source-over'}
  /* os magos a caminho */
  const cy=Y(base-50,.74);if(cy<VH){x.globalCompositeOperation='lighter';x.imageSmoothingEnabled=true;luz(m.haloB,cx,cy+16,VW*.75,.2);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.imageSmoothingEnabled=false;img(m.crista,X(.74),cy);x.globalAlpha=1-faixa(t,T.chega-1800,T.chega-1050);if(x.globalAlpha>0)for(let i=0;i<3;i++){const px=cx+i*37-40+(t-5600)/62,g=Math.round(px-X(.74));if(g<0||g>=M)continue;img(m.camelo[Math.floor(t/210+i)%4],px-20,cy+m.cristaY(lim(g,0,M-1))-38)}}
  x.globalAlpha=1;
  /* os pastores */
  const py=Y(base-34,.95);if(py<VH){x.globalCompositeOperation='lighter';x.imageSmoothingEnabled=true;luz(m.haloB,cx,py+14,VW*.7,.13);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.imageSmoothingEnabled=false;img(m.pastor,X(.87),py);x.globalCompositeOperation='lighter';x.imageSmoothingEnabled=true;const f=1+.13*Math.sin(t/83)+.09*Math.sin(t/47);luz(m.fog,m.fogo[0]+X(.87),py+m.fogo[1],26*f,.62);luz(m.haloW,m.fogo[0]+X(.87),py+m.fogo[1],4*f,.7);x.globalCompositeOperation='source-over';x.imageSmoothingEnabled=false}
  /* a luz da estrela desce até a gruta */
  const gx=cx-120+bal,gy=Y(base-146,1.55),mx0=cx+bal-8,my=gy+121,fx=faixa(t,T.chega-900,T.luz+500);
  img(m.chao,X(1),Y(base-4,1.55));if(N>0){x.globalAlpha=lim(N);img(m.chaoL,X(1),Y(base-4,1.55));x.globalAlpha=1}
  if(gy<VH){img(m.escuro,gx,gy);
   if(N>0){const k=m.mx;k.globalCompositeOperation='source-over';k.clearRect(0,0,240,176);const R=14+N*176,g=k.createRadialGradient(112,121,0,112,121,R);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.55,`rgba(255,255,255,${.55+.42*N})`);g.addColorStop(1,'rgba(255,255,255,0)');k.fillStyle=g;k.fillRect(0,0,240,176);k.globalCompositeOperation='source-in';k.drawImage(m.luz,0,0);img(m.mk,gx,gy)}}
  x.globalCompositeOperation='lighter';x.imageSmoothingEnabled=true;
  if(fx>0){x.globalAlpha=suave(fx)*(.52-.2*N)*pulso;x.drawImage(m.raio,((ex+mx0)/2-62)*K,ey*K,124*K,(my+4-ey)*K)}
  if(N>0){const jorro=Math.pow(1-faixa(t,T.luz+300,T.cheia+900),2)*faixa(t,T.luz,T.luz+300);x.save();x.translate(mx0*K,my*K);x.rotate(t/19000);x.globalAlpha=lim(N*.2+jorro*.6);const R=(150+jorro*150)*K;x.drawImage(m.raios,-R,-R,R*2,R*2);x.rotate(-t/8500);x.globalAlpha=lim(N*.12);x.drawImage(m.raios,-R*.8,-R*.8,R*1.6,R*1.6);x.restore();
   luz(m.halo,mx0,my,134,N*.3+jorro*.45);luz(m.halo,mx0,my,52,N*.26+jorro*.4);luz(m.haloW,mx0,my,24+jorro*40,N*.16+jorro*.6);luz(m.haloW,mx0,my,VW*jorro*1.15,jorro*.6);
   x.globalCompositeOperation='source-over';x.imageSmoothingEnabled=false;x.globalAlpha=lim((N-.35)*1.5)*(1-jorro*.75);img(m.berco,gx+90,gy+107);x.globalCompositeOperation='lighter';x.imageSmoothingEnabled=true;
   poeira(t,mx0,my,N)}
  /* bem perto da lente, fora de foco: nuvem e ramos de palmeira */
  x.globalCompositeOperation='source-over';passa(m.nv3,-470,1.25,0,.95);passa(m.nv3,-620,1.7,-60,.85);
  const ry=Y(-VH*.06,2.3);if(ry<VH){x.imageSmoothingEnabled=true;x.globalAlpha=.96;x.drawImage(m.ramo,(-62+bal*2.5)*K,ry*K,132*K,155*K);x.save();x.translate((VW+66+bal*2.5)*K,(ry+16)*K);x.scale(-1,1);x.drawImage(m.ramo,0,0,126*K,148*K);x.restore()}
  /* chão escurece para o texto, vinheta e clarão */
  x.globalAlpha=1;let g=x.createLinearGradient(0,(base+13)*K,0,c.height);g.addColorStop(0,'rgba(3,5,16,0)');g.addColorStop(.3,'rgba(3,5,16,.72)');g.addColorStop(1,'rgba(3,5,16,.94)');x.globalAlpha=suave(faixa(ac,.82,1));x.fillStyle=g;x.fillRect(0,(base+13)*K,c.width,c.height);
  x.globalAlpha=1;g=x.createRadialGradient(cx*K,VH*.45*K,VH*.3*K,cx*K,VH*.45*K,VH*.78*K);g.addColorStop(0,'rgba(2,3,12,0)');g.addColorStop(1,'rgba(2,3,12,.72)');x.fillStyle=g;x.fillRect(0,0,c.width,c.height);
  const preto=1-faixa(t,150,1500);if(preto>0){x.globalAlpha=preto;x.fillStyle='#010208';x.fillRect(0,0,c.width,c.height)}
  if(clarao>.02){x.globalCompositeOperation='lighter';x.globalAlpha=clarao*.34;x.fillStyle='#cfdcff';x.fillRect(0,0,c.width,c.height)}
  x.globalCompositeOperation='source-over';x.globalAlpha=1}
 const agora=()=>performance.now();
 function laco(){if(!vivo)return;if(!c.isConnected){vivo=false;return}const a=agora(),t=a-t0;
  /* passo constante: aparelho lento e cena final ficam em 30 quadros por segundo, sem engasgar */
  if((passo||t>T.fim+1500)&&a-ant<30){requestAnimationFrame(laco);return}
  if(t>T.fim+1500)final(t);else quadro(t);
  /* aparelho lento: metade do tamanho (o mesmo enquadramento, sem refazer nada); se ainda engasgar, 30 quadros por segundo */
  if(n++>4&&t<T.fim){lento=Math.max(0,lento+(a-ant>30?1:-.5));if(lento>6&&K>1){leve();lento=0}else if(lento>12)passo=1}ant=a;requestAnimationFrame(laco)}
 const pronto=(async()=>{mede();try{if(K>1&&localStorage.getItem('lumen-leve')==='1')leve()}catch(e){}m=await mundo(VW,VH);if(!c.isConnected)return;t0=agora()-(direto||parado?60000:0);quadro(direto||parado?60000:0);ini=true;c.classList.add('ok');if(!parado)requestAnimationFrame(laco)})();
 let rz=0;addEventListener('resize',()=>{if(!vivo||!ini)return;clearTimeout(rz);rz=setTimeout(async()=>{const k1=K===1;mede();if(k1&&K>1)leve();fundo=null;m=await mundo(VW,VH);quadro(agora()-t0)},160)});
 return {pronto,tempos:T,de(ms){if(ini&&!parado)t0=agora()-ms},pula(){if(ini)t0=Math.min(t0,agora()-T.fim)},quadro:t=>m&&quadro(t),para(){vivo=false}}};
})();
