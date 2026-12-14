// Cifra os livros (AES-GCM 256). Uso: node cifrar.js <chave.txt> <arquivos...>  -> grava <arquivo>.enc ao lado
const fs=require('fs'),{webcrypto}=require('crypto');
(async()=>{const [kf,...files]=process.argv.slice(2);let kb;
 if(fs.existsSync(kf))kb=Buffer.from(fs.readFileSync(kf,'utf8').trim(),'base64');else{kb=Buffer.from(webcrypto.getRandomValues(new Uint8Array(32)));fs.writeFileSync(kf,kb.toString('base64'))}
 const key=await webcrypto.subtle.importKey('raw',kb,'AES-GCM',false,['encrypt']);
 for(const f of files){const iv=webcrypto.getRandomValues(new Uint8Array(12));const ct=Buffer.from(await webcrypto.subtle.encrypt({name:'AES-GCM',iv},key,fs.readFileSync(f)));
  fs.writeFileSync(f.replace(/^.*\//,process.env.OUT+'/')+'.enc',Buffer.concat([Buffer.from(iv),ct]));console.log(f,'->',ct.length)}})();
