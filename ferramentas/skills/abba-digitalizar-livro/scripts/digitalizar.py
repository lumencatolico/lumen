#!/usr/bin/env python3
"""Digitaliza um PDF para o formato de livro do Abba.

Uso: python3 digitalizar.py LIVRO.pdf SAIDA_DIR [--titulo T] [--autor A] [--ocr auto|sim|nao]

Gera em SAIDA_DIR:
  <id>.md   texto em Markdown: '# Capítulo' nos títulos, parágrafos separados por linha em branco,
            marcadores de página ⟦N⟧ no ponto onde cada página começa
  <id>.jpg  capa (primeira página)
  index.json  lista de livros preparados (criada ou atualizada)
Imprime um resumo em JSON.
"""
import argparse, json, os, re, subprocess, sys, tempfile, unicodedata, datetime

def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True)

def slug(s):
    s = unicodedata.normalize('NFD', s).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-')[:50] or 'livro'

def pdf_info(path):
    info = {}
    for line in run(['pdfinfo', path]).stdout.splitlines():
        if ':' in line:
            k, v = line.split(':', 1); info[k.strip()] = v.strip()
    return info

def page_texts(path, n):
    out = []
    for p in range(1, n + 1):
        out.append(run(['pdftotext', '-layout', '-f', str(p), '-l', str(p), path, '-']).stdout)
    return out

def ocr_pages(path, n, lang):
    out = []
    with tempfile.TemporaryDirectory() as tmp:
        for p in range(1, n + 1):
            base = os.path.join(tmp, 'p')
            run(['pdftoppm', '-r', '200', '-gray', '-f', str(p), '-l', str(p), '-png', path, base])
            imgs = sorted(f for f in os.listdir(tmp) if f.endswith('.png'))
            if not imgs:
                out.append(''); continue
            img = os.path.join(tmp, imgs[-1])
            out.append(run(['tesseract', img, '-', '-l', lang, '--psm', '6']).stdout)
            for f in imgs: os.remove(os.path.join(tmp, f))
            print(json.dumps({'ocr_pagina': p, 'de': n}), file=sys.stderr)
    return out

HEAD = re.compile(r'^(cap[ií]tulo|livro|parte|pr[oó]logo|introdu[çc][ãa]o|pref[áa]cio|ep[ií]logo|chapter)\b', re.I)

def is_head(s):
    if len(s) > 70: return False
    if HEAD.match(s): return True
    letters = re.sub(r'[^A-Za-zÀ-ÿ]', '', s)
    return len(letters) >= 3 and s == s.upper() and not s.endswith('.')

def build(pages):
    norm = lambda s: re.sub(r'\d+', '#', s.strip().lower())
    edges = {}
    plines = []
    for t in pages:
        ls = [l.strip() for l in t.splitlines()]
        plines.append(ls)
        ne = [l for l in ls if l]
        for l in set([ne[0], ne[-1]] if ne else []):
            k = norm(l); edges[k] = edges.get(k, 0) + 1
    rep = {k for k, c in edges.items() if c >= max(3, len(pages) * 0.3) and len(k) < 55}
    out, para, pend = [], '', ''
    def flush():
        nonlocal para
        if para.strip(): out.append(para.strip())
        para = ''
    for i, ls in enumerate(plines):
        ne = [l for l in ls if l]
        first, last = (ne[0], ne[-1]) if ne else ('', '')
        mark = '⟦%d⟧' % (i + 1)
        hy = ''
        if para and para.endswith('-'): hy = mark  # palavra partida entre páginas: marca vai depois da palavra
        elif para: para += ' ' + mark
        else: pend = mark + ' '
        blank = False; seen = False
        for l in ls:
            if not l:
                if seen: blank = True
                continue
            if (l in (first, last) and norm(l) in rep) or re.fullmatch(r'\d{1,4}', l):
                continue
            first_line, seen = not seen, True
            if is_head(l) and (blank or not para):
                flush(); out.append('# ' + l); blank = False; continue
            if blank:
                flush(); blank = False
            if not para:
                para = pend + l; pend = ''
            elif para.endswith('-') and re.match(r'[a-zà-ÿ]', l):
                w, _, rest = l.partition(' ')
                para = para[:-1] + w + ((' ' + hy) if hy else '') + ((' ' + rest) if rest else ''); hy = ''
            else:
                if hy: para += ' ' + hy; hy = ''
                para += ' ' + l
        if hy: para += ' ' + hy
        if para and re.search(r'[.!?:»”"]$', para):
            flush()
    flush()
    md = []
    for x in out:
        if x.startswith('# ') and md and md[-1].startswith('# '):
            md[-1] += ': ' + x[2:]
        else:
            md.append(x)
    return '\n\n'.join(md)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('pdf'); ap.add_argument('saida')
    ap.add_argument('--titulo'); ap.add_argument('--autor', default='')
    ap.add_argument('--ocr', default='auto', choices=['auto', 'sim', 'nao'])
    ap.add_argument('--lang', default='por')
    a = ap.parse_args()
    os.makedirs(a.saida, exist_ok=True)
    info = pdf_info(a.pdf)
    n = int(info.get('Pages', '0') or 0)
    if not n: sys.exit('PDF sem páginas ou ilegível')
    titulo = a.titulo or info.get('Title') or os.path.splitext(os.path.basename(a.pdf))[0].replace('_', ' ')
    autor = a.autor or info.get('Author', '')
    texts = page_texts(a.pdf, n)
    chars = sum(len(t.strip()) for t in texts)
    origem = 'texto'
    if a.ocr == 'sim' or (a.ocr == 'auto' and chars < n * 40):
        texts = ocr_pages(a.pdf, n, a.lang); origem = 'ocr'
    md = build(texts)
    bid = slug(titulo)
    with open(os.path.join(a.saida, bid + '.md'), 'w', encoding='utf-8') as f: f.write(md)
    run(['pdftoppm', '-f', '1', '-l', '1', '-scale-to', '600', '-jpeg', '-singlefile', a.pdf, os.path.join(a.saida, bid)])
    capa = bid + '.jpg' if os.path.exists(os.path.join(a.saida, bid + '.jpg')) else None
    idx_path = os.path.join(a.saida, 'index.json')
    idx = json.load(open(idx_path, encoding='utf-8')) if os.path.exists(idx_path) else []
    idx = [x for x in idx if x.get('id') != bid]
    ent = {'id': bid, 'tit': titulo, 'aut': autor, 'arquivo': 'livros/' + bid + '.md', 'capa': ('livros/' + capa) if capa else None,
           'paginas': n, 'origem': origem, 'data': datetime.date.today().isoformat()}
    idx.append(ent)
    json.dump(idx, open(idx_path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    caps = md.count('\n# ') + (1 if md.startswith('# ') else 0)
    print(json.dumps({**ent, 'capitulos': caps, 'caracteres': len(md), 'marcas_de_pagina': md.count('⟦')}, ensure_ascii=False))

if __name__ == '__main__':
    main()
