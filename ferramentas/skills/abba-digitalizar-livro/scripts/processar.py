#!/usr/bin/env python3
"""Um comando só: PDF → livro pronto para a pasta livros/ do Abba.

Uso:
  python3 -I processar.py LIVRO.pdf SAIDA_DIR [--titulo T] [--autor A] [--id ID] [--tema T]
          [--fonte "Tradução de ..."] [--cor vinho|verde|azul|roxo|marrom|preto]
          [--ortografia nova|manter] [--ocr auto|sim|nao] [--capa desenho|pdf]

O que faz:
  1. Descobre se o PDF tem texto ou é escaneado.
  2. Com texto: preparar_livro.py (títulos, capítulos, itálico, notas de rodapé tocáveis, páginas).
     Escaneado: digitalizar.py com OCR em português, depois a mesma revisão.
  3. Revisão: erros de digitalização + grafia nova (pode desligar com --ortografia manter).
     Toda mudança vai para a lista de revisão que o Abba mostra na ficha do livro.
  4. Capa desenhada no padrão de missal (capa.py). Com --capa pdf usa a 1ª página do PDF.
  5. Atualiza SAIDA_DIR/index.json (junta com o que já estiver lá).
  6. Imprime um relatório em JSON para conferir antes de publicar (não é publicado).

Sem --titulo, tenta o título e o autor dos metadados do PDF; se não achar, para com
código 3 e mostra o começo da 1ª página para você decidir.
"""
import argparse, collections, datetime, importlib.util, json, os, re, subprocess, sys, unicodedata

HERE = os.path.dirname(os.path.abspath(__file__))


def mod(name):
    spec = importlib.util.spec_from_file_location(name, os.path.join(HERE, name + '.py'))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


def run(cmd, **kw):
    return subprocess.run(cmd, capture_output=True, text=True, **kw)


def slug(s):
    s = unicodedata.normalize('NFD', s).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-')[:50] or 'livro'


def pdf_info(path):
    info = {}
    for line in run(['pdfinfo', path]).stdout.splitlines():
        if ':' in line:
            k, v = line.split(':', 1)
            info[k.strip()] = v.strip()
    return info


def tem_texto(path, n):
    amostra = min(n, 20)
    t = run(['pdftotext', '-f', '1', '-l', str(amostra), path, '-']).stdout
    return len(re.sub(r'\s+', '', t)) >= amostra * 200


def ruim(s):
    """Metadado inútil (nome de arquivo, programa, vazio)."""
    return not s or len(s) < 3 or re.search(r'\.(pdf|docx?|indd)$|microsoft|untitled|sem t[ií]tulo|^\W+$', s, re.I)


def relatorio(md, notas, bid, pags):
    limpo = lambda s: re.sub(r'⟦\d+⟧\s?|⟨\d+⟩|\*', '', s)
    paras = [p for p in md.split('\n\n') if p.strip() and not p.startswith('#')]
    caps = [l[2:] for l in md.splitlines() if l.startswith('# ')]
    subs = sum(1 for l in md.splitlines() if l.startswith('## '))
    corpo = limpo(md)
    palavras = re.findall(r'\S+', corpo)
    estranhas = collections.Counter(w for w in palavras if w not in ('#', '##', '>') and re.search(r'[A-Za-zÀ-ÿ]\d|\d[A-Za-zÀ-ÿ]{2}|[^\w\s.,;:!?()\[\]«»“”"\'—–\-…/ºª°§*%&+=]', w))
    marcas = re.findall(r'⟦(\d+)⟧', md)
    faltam = sorted(set(range(1, pags + 1)) - set(map(int, marcas)))
    longos = sum(1 for p in paras if len(p) > 6000)
    meio = len(paras) // 2
    return {
        'id': bid, 'paginas_pdf': pags, 'caracteres': len(md), 'paragrafos': len(paras),
        'capitulos': len(caps), 'subcapitulos': subs, 'notas': len(notas),
        'titulos': caps[:40],
        'paginas_sem_marca': faltam[:30] + (['…'] if len(faltam) > 30 else []),
        'paragrafos_enormes': longos,
        'palavras_estranhas': estranhas.most_common(25),
        'amostras': [limpo(p)[:420] for p in (paras[:2] + paras[meio:meio + 1] + paras[-1:])],
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('pdf'); ap.add_argument('saida')
    ap.add_argument('--titulo', default=''); ap.add_argument('--autor', default='')
    ap.add_argument('--id', default=''); ap.add_argument('--tema', default=''); ap.add_argument('--fonte', default='')
    ap.add_argument('--cor', default='')
    ap.add_argument('--ortografia', default='nova', choices=['nova', 'manter'])
    ap.add_argument('--ocr', default='auto', choices=['auto', 'sim', 'nao'])
    ap.add_argument('--capa', default='desenho', choices=['desenho', 'pdf'])
    ap.add_argument('--lang', default='por')
    a = ap.parse_args()

    info = pdf_info(a.pdf)
    n = int(info.get('Pages', '0') or 0)
    if not n:
        print(json.dumps({'erro': 'PDF sem páginas ou ilegível (talvez protegido por senha)'}, ensure_ascii=False)); sys.exit(2)
    titulo = a.titulo or ('' if ruim(info.get('Title', '')) else info['Title'])
    autor = a.autor or ('' if ruim(info.get('Author', '')) else info['Author'])
    if not titulo:
        p1 = run(['pdftotext', '-f', '1', '-l', '3', a.pdf, '-']).stdout
        print(json.dumps({'erro': 'sem título: rode de novo com --titulo e --autor',
                          'comeco_do_pdf': re.sub(r'\s+', ' ', p1)[:900]}, ensure_ascii=False)); sys.exit(3)
    bid = a.id or slug(titulo)
    os.makedirs(a.saida, exist_ok=True)
    texto = a.ocr == 'nao' or (a.ocr == 'auto' and tem_texto(a.pdf, n))
    jpg = os.path.join(a.saida, bid + '.jpg')
    if a.capa == 'pdf':
        run(['pdftoppm', '-f', '1', '-l', '1', '-scale-to', '900', '-jpeg', '-jpegopt', 'quality=85', '-singlefile',
             a.pdf, os.path.join(a.saida, bid)])
    elif os.path.exists(jpg):
        os.remove(jpg)

    if texto:
        cmd = [sys.executable, '-I', os.path.join(HERE, 'preparar_livro.py'), a.pdf, a.saida, '--titulo', titulo,
               '--autor', autor, '--id', bid, '--tema', a.tema, '--fonte', a.fonte, '--ortografia', a.ortografia]
        if a.cor:
            cmd += ['--cor', a.cor]
        r = run(cmd)
        if r.returncode == 2 and a.ocr == 'auto':
            texto = False  # tem pouco texto de verdade: cai para OCR
        elif r.returncode != 0:
            print(json.dumps({'erro': 'preparar_livro falhou', 'detalhe': r.stderr[-1500:]}, ensure_ascii=False)); sys.exit(1)

    if not texto:
        if not run(['which', 'tesseract']).stdout.strip():
            print(json.dumps({'erro': 'PDF escaneado e o tesseract não está instalado'}, ensure_ascii=False)); sys.exit(4)
        tmp = os.path.join(a.saida, '.ocr')
        os.makedirs(tmp, exist_ok=True)
        r = run([sys.executable, '-I', os.path.join(HERE, 'digitalizar.py'), a.pdf, tmp, '--titulo', titulo,
                 '--autor', autor, '--ocr', 'sim', '--lang', a.lang])
        if r.returncode != 0:
            print(json.dumps({'erro': 'OCR falhou', 'detalhe': r.stderr[-1500:]}, ensure_ascii=False)); sys.exit(1)
        P = mod('preparar_livro')
        md = open(os.path.join(tmp, slug(titulo) + '.md'), encoding='utf-8').read()
        cw = collections.Counter(re.findall(r'\b[A-ZÀ-Ý][a-zà-ÿ]{2,}\b', md))
        lw = collections.Counter(re.findall(r'\b[a-zà-ÿ]{3,}\b', md))
        caps = {w.lower() for w, c in cw.items() if c >= 2 and c > 3 * lw.get(w.lower(), 0)} | {'deus', 'senhor', 'cristo'}
        md = re.sub(r'(?m)^(#{1,2} )(.+)$', lambda m: m.group(1) + P.sentence_case(m.group(2), caps), md)
        voc = P.vocabulario(md)
        md, rev = P.revisar(md, a.ortografia == 'nova', voc)
        open(os.path.join(a.saida, bid + '.md'), 'w', encoding='utf-8').write(md)
        for f in os.listdir(tmp):
            os.remove(os.path.join(tmp, f))
        os.rmdir(tmp)
        if not os.path.exists(jpg):
            cmd = [sys.executable, '-I', os.path.join(HERE, 'capa.py'), jpg, '--titulo', titulo, '--autor', autor]
            if a.cor:
                cmd += ['--cor', a.cor]
            run(cmd)
        idx_path = os.path.join(a.saida, 'index.json')
        idx = json.load(open(idx_path, encoding='utf-8')) if os.path.exists(idx_path) else []
        idx = [x for x in idx if x.get('id') != bid]
        idx.insert(0, {'id': bid, 'tit': titulo, 'aut': autor, 'tema': a.tema, 'fonte': a.fonte,
                       'arquivo': 'livros/' + bid + '.md', 'notas': None,
                       'capa': 'livros/' + bid + '.jpg' if os.path.exists(jpg) else None,
                       'paginas': n, 'origem': 'ocr', 'data': datetime.date.today().isoformat(),
                       'ortografia': a.ortografia, 'rev': rev[:600]})
        json.dump(idx, open(idx_path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

    md = open(os.path.join(a.saida, bid + '.md'), encoding='utf-8').read()
    np = os.path.join(a.saida, bid + '.notas.json')
    notas = json.load(open(np, encoding='utf-8')) if os.path.exists(np) else {}
    rel = relatorio(md, notas, bid, n)
    rel['origem'] = 'texto' if texto else 'ocr'
    rel['titulo'], rel['autor'] = titulo, autor
    rel['arquivos'] = sorted(f for f in os.listdir(a.saida) if f.startswith(bid + '.') or f == 'index.json')
    ent = next((x for x in json.load(open(os.path.join(a.saida, 'index.json'), encoding='utf-8')) if x['id'] == bid), {})
    rel['revisao_total'] = sum(x.get('n', 1) for x in ent.get('rev', []))
    print(json.dumps(rel, ensure_ascii=False, indent=1))


if __name__ == '__main__':
    main()
