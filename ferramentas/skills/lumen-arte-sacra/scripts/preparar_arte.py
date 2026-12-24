#!/usr/bin/env python3
"""Prepara uma pintura em domínio público para o Lumen: redimensiona, salva em webp em arte/<CHAVE>.webp,
registra o crédito em js/arte.js e a fonte/licença em ferramentas/arte/fontes.json.
Uso:
  python3 -I preparar_arte.py IMAGEM CHAVE --autor "Caravaggio" --obra "A ceia em Emaús" --data "1601" \
     --local "National Gallery, Londres" --url "https://commons.wikimedia.org/wiki/File:..." --licenca "PD-Art (PD-old-100)" \
     [--foco "50% 40%"] [--larga] [--app /caminho/lumen-app]
--larga: imagem de cabeçalho (até 1400 px de largura). Sem ela: até 900 de largura e 1100 de altura, como os mistérios.
"""
import argparse, json, os, re, sys, datetime
from PIL import Image

def ler_arte(p):
    s = open(p, encoding='utf-8').read()
    i = s.index('window.AB.arte=') + len('window.AB.arte=')
    j = s.rindex('}') + 1
    return s[:i], json.loads(s[i:j]), s[j:]

def main():
    a = argparse.ArgumentParser()
    a.add_argument('imagem'); a.add_argument('chave')
    for k in ['autor', 'obra', 'data', 'local', 'url', 'licenca']: a.add_argument('--' + k, required=True)
    a.add_argument('--foco', default=''); a.add_argument('--larga', action='store_true')
    a.add_argument('--app', default=os.getcwd())
    o = a.parse_args()
    if not re.fullmatch(r'[a-z0-9_]+', o.chave): sys.exit('A chave só pode ter letras minúsculas, números e _ (ex.: g1, v12, x_magos).')
    if o.foco and not re.fullmatch(r'\d{1,3}% \d{1,3}%', o.foco): sys.exit('O foco é "X% Y%" (ex.: "50% 40%").')
    if not re.match(r'https://', o.url): sys.exit('Informe a URL da página da obra (de preferência no Wikimedia Commons).')
    arte_js = os.path.join(o.app, 'js', 'arte.js')
    if not os.path.exists(arte_js): sys.exit('Não achei js/arte.js em ' + o.app + ' (use --app com a pasta do Lumen).')
    im = Image.open(o.imagem); im = im.convert('RGB')
    W0, H0 = im.size
    aviso = []
    if max(W0, H0) < 700: aviso.append(f'Imagem pequena ({W0}×{H0}); procure um arquivo maior.')
    mw, mh = (1400, 1400) if o.larga else (900, 1100)
    k = min(1, mw / W0, mh / H0)
    im = im.resize((round(W0 * k), round(H0 * k)), Image.LANCZOS) if k < 1 else im
    w, h = im.size
    dest = os.path.join(o.app, 'arte', o.chave + '.webp')
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    for q in (80, 76, 72, 68):
        im.save(dest, 'WEBP', quality=q, method=6)
        if os.path.getsize(dest) <= 250_000: break
    kb = round(os.path.getsize(dest) / 1024)
    if kb > 250: aviso.append(f'O arquivo ficou com {kb} KB; ideal até 250 KB.')
    ini, dados, fim = ler_arte(arte_js)
    novo = o.chave not in dados
    dados[o.chave] = [o.autor, o.obra, o.data, o.local, w, h] + ([o.foco] if o.foco else [])
    open(arte_js, 'w', encoding='utf-8').write(ini + json.dumps(dados, ensure_ascii=False) + fim)
    fp = os.path.join(o.app, 'ferramentas', 'arte', 'fontes.json')
    os.makedirs(os.path.dirname(fp), exist_ok=True)
    fontes = json.load(open(fp, encoding='utf-8')) if os.path.exists(fp) else {}
    fontes[o.chave] = {'obra': o.obra, 'autor': o.autor, 'url': o.url, 'licenca': o.licenca, 'adicionado': datetime.date.today().isoformat()}
    json.dump(fontes, open(fp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(json.dumps({'arquivo': dest, 'tamanho': [w, h], 'kb': kb, 'nova': novo, 'avisos': aviso}, ensure_ascii=False, indent=1))

if __name__ == '__main__':
    main()
