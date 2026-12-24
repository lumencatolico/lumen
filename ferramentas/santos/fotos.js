#!/usr/bin/env node
/* Junta a foto de todos os santos num arquivo só (arte/santos.webp, 12 por linha, 40×60 cada), para a lista rolar leve no celular.
   Refazer sempre que mudar, tirar ou acrescentar um santo: node ferramentas/santos/fotos.js (precisa do ImageMagick)
   Só conferir: node ferramentas/santos/fotos.js --conferir */
const fs=require('fs'),vm=require('vm'),path=require('path'),cp=require('child_process'),R=path.join(__dirname,'../..');
const c={window:{},console};vm.createContext(c);for(const f of ['data','sprites'])vm.runInContext(fs.readFileSync(R+'/js/'+f+'.js','utf8'),c);
const S=c.window.AB.santos,W=480,H=60*Math.ceil(S.length/12),b=Buffer.alloc(W*H*4);
S.forEach((s,n)=>{const ox=n%12*40,oy=Math.floor(n/12)*60,x={globalAlpha:1,fillStyle:'',clearRect(){},fillRect(i,y){const h=x.fillStyle.replace('#',''),q=((oy+y)*W+ox+i)*4,a=x.globalAlpha;for(let k=0;k<3;k++){const v=parseInt(h.slice(k*2,k*2+2),16);b[q+k]=a<1&&!b[q+3]?v:Math.round(b[q+k]*(1-a)+v*a)}b[q+3]=Math.max(b[q+3],Math.round(a*255))}};
 c.window.LumenFoto(s.s,{getContext:()=>x})});
const sha=require('crypto').createHash('sha1').update(b).digest('hex'),marca=__dirname+'/fotos.sha1',n=+/FOTO_N=(\d+)/.exec(fs.readFileSync(R+'/js/app.js','utf8'))[1];
if(process.argv[2]==='--conferir'){const ok=fs.existsSync(marca)&&fs.readFileSync(marca,'utf8').trim()===sha&&n===S.length;console.log(ok?'fotos em dia: '+S.length+' santos':'ERRO: as fotos estão velhas; rode node ferramentas/santos/fotos.js');process.exit(ok?0:1)}
cp.execFileSync('convert',['-size',W+'x'+H,'-depth','8','rgba:-','-define','webp:lossless=true',R+'/arte/santos.webp'],{input:b});fs.writeFileSync(marca,sha+'\n');
console.log(S.length+' santos, '+fs.statSync(R+'/arte/santos.webp').size+' bytes'+(n!==S.length?'. ATENÇÃO: mude FOTO_N em js/app.js para '+S.length:''));
