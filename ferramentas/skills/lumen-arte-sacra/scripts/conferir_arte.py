#!/usr/bin/env python3
"""Confere a arte do Lumen: cada arte/*.webp tem crédito em js/arte.js (e o contrário), o tamanho registrado bate com o arquivo,
o arquivo não passa de 260 KB, o foco está no formato certo e a obra tem fonte e licença em ferramentas/arte/fontes.json.
Uso: python3 -I conferir_arte.py /caminho/lumen-app   (sai com código 1 se houver erro)"""
import json, os, re, sys
from PIL import Image

def main():
    app = sys.argv[1] if len(sys.argv) > 1 else os.getcwd()
    s = open(os.path.join(app, 'js', 'arte.js'), encoding='utf-8').read()
    i = s.index('window.AB.arte=') + len('window.AB.arte='); j = s.rindex('}') + 1
    dados = json.loads(s[i:j])
    fp = os.path.join(app, 'ferramentas', 'arte', 'fontes.json')
    fontes = json.load(open(fp, encoding='utf-8')) if os.path.exists(fp) else {}
    pasta = os.path.join(app, 'arte')
    arquivos = {f[:-5] for f in os.listdir(pasta) if f.endswith('.webp')}
    erros, avisos = [], []
    for k, v in dados.items():
        if len(v) < 6 or not all(str(x).strip() for x in v[:4]): erros.append(f'{k}: crédito incompleto (autor, obra, data, local, largura, altura)')
        if k not in arquivos: erros.append(f'{k}: está no js/arte.js mas falta arte/{k}.webp'); continue
        p = os.path.join(pasta, k + '.webp'); w, h = Image.open(p).size
        if len(v) >= 6 and (v[4], v[5]) != (w, h): erros.append(f'{k}: o tamanho registrado ({v[4]}×{v[5]}) não bate com o arquivo ({w}×{h})')
        kb = os.path.getsize(p) / 1024
        if kb > 260: avisos.append(f'{k}: {kb:.0f} KB, pesado para o celular')
        if len(v) > 6 and not re.fullmatch(r'\d{1,3}% \d{1,3}%', str(v[6])): erros.append(f'{k}: foco "{v[6]}" fora do formato "X% Y%"')
        f = fontes.get(k)
        if not f: avisos.append(f'{k}: sem fonte e licença registradas em ferramentas/arte/fontes.json')
        elif not f.get('url', '').startswith('https://') or not f.get('licenca'): erros.append(f'{k}: fonte ou licença incompleta')
    for k in sorted(arquivos - set(dados)): erros.append(f'arte/{k}.webp não tem crédito no js/arte.js')
    print(json.dumps({'obras': len(dados), 'com_fonte': sum(1 for k in dados if k in fontes), 'erros': erros, 'avisos': avisos}, ensure_ascii=False, indent=1))
    sys.exit(1 if erros else 0)

if __name__ == '__main__':
    main()
