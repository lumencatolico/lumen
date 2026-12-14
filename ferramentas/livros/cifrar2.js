// Cifra livros com a chave PÚBLICA do repositório (livros/chave-publica.json). Não precisa de segredo nenhum.
// Formato .enc v2: "LMN2" + chave AES do livro embrulhada com RSA-OAEP (256 bytes) + iv (12) + texto cifrado (AES-GCM).
// Só quem tem a chave privada (no Firestore, livros/_chave campo p) abre.
// Uso: OUT=livros node ferramentas/livros/cifrar2.js arquivo.md [arquivo.notas.json ...]
const fs = require('fs'), path = require('path'), { webcrypto } = require('crypto');
(async () => {
  const pubPath = path.join(__dirname, '..', '..', 'livros', 'chave-publica.json');
  const jwk = JSON.parse(fs.readFileSync(pubPath, 'utf8'));
  const pub = await webcrypto.subtle.importKey('jwk', jwk, { name: 'RSA-OAEP', hash: 'SHA-256' }, false, ['wrapKey']);
  for (const f of process.argv.slice(2)) {
    const aes = await webcrypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt']);
    const wrapped = Buffer.from(await webcrypto.subtle.wrapKey('raw', aes, pub, { name: 'RSA-OAEP' }));
    const iv = webcrypto.getRandomValues(new Uint8Array(12));
    const ct = Buffer.from(await webcrypto.subtle.encrypt({ name: 'AES-GCM', iv }, aes, fs.readFileSync(f)));
    const out = (process.env.OUT ? process.env.OUT + '/' + path.basename(f) : f) + '.enc';
    fs.writeFileSync(out, Buffer.concat([Buffer.from('LMN2'), wrapped, Buffer.from(iv), ct]));
    console.log(f, '->', out, ct.length);
  }
})();
