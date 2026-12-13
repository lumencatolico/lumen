#!/usr/bin/env python3
"""Prepara um PDF com texto para a prateleira "Preparados pelo Claude" do Abba.

Lê as fontes do PDF (tamanho, itálico, sobrescrito) para achar:
  títulos (# capítulo, ## subcapítulo), parágrafos, itálicos,
  notas de rodapé (viram notas tocáveis), linhas centralizadas (citações, sumários),
  e marca o início de cada página com ⟦N⟧.
Depois revisa: corrige erros comuns de digitação e, com --ortografia nova,
atualiza a grafia para o Acordo Ortográfico (freqüente → frequente, idéia → ideia).
Cada mudança entra na lista de revisão que o Abba mostra na ficha do livro.

Uso:
  python3 -I preparar_livro.py LIVRO.pdf SAIDA_DIR --titulo T --autor A [--id ID]
         [--tema T] [--fonte "tradução..."] [--ortografia nova|manter] [--paginas 1-316] [--cor vinho]

Saída em SAIDA_DIR (a pasta livros/ do Abba):
  <id>.md          texto
  <id>.notas.json  notas de rodapé {chave: {"n": número original, "t": texto}}
  index.json       catálogo (criado ou atualizado), com a lista de revisão

Para PDF escaneado (sem texto), use digitalizar.py (faz OCR).
A capa é desenhada por capa.py (chamado sozinho se ainda não existir <id>.jpg).
"""
import argparse, collections, json, os, re, sys, unicodedata, datetime

import pdfplumber

SPLIT = re.compile(r'\s+')


def slug(s):
    s = unicodedata.normalize('NFD', s).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-')[:50] or 'livro'


def is_it(c):
    f = c['fontname'].lower()
    return 'italic' in f or 'oblique' in f


class Row:
    def __init__(self, page):
        self.chars, self.sup, self.page = [], [], page

    def fin(self):
        vis = [c for c in self.chars if c['text'].strip()]
        self.top = min(c['top'] for c in self.chars)
        self.bottom = max(c['bottom'] for c in self.chars)
        if vis:
            cnt = collections.Counter(round(c['size'], 1) for c in vis)
            self.size = cnt.most_common(1)[0][0]
            self.x0 = min(c['x0'] for c in vis)
            self.x1 = max(c['x1'] for c in vis)
        else:
            self.size, self.x0, self.x1 = 0, 0, 0
        return self

    def empty(self):
        return not any(c['text'].strip() for c in self.chars) and not self.sup


def cluster(chars, page, tol=2.6):
    rows = []
    for c in sorted(chars, key=lambda c: (round(c['bottom'], 1), c['x0'])):
        if rows and abs(c['bottom'] - rows[-1]._b) <= tol:
            rows[-1].chars.append(c)
        else:
            r = Row(page)
            r.chars.append(c)
            r._b = c['bottom']
            rows.append(r)
    return rows




def attach(small, rows):
    """Prende cada caractere pequeno à linha cujo corpo cobre o seu centro."""
    rest = []
    for c in small:
        cy = (c['top'] + c['bottom']) / 2
        best, bd = None, 9e9
        for r in rows:
            if r.top - 3 <= cy <= r.bottom + 1:
                d = abs(cy - (r.top + r.bottom) / 2)
                if d < bd:
                    best, bd = r, d
        if best is not None:
            best.sup.append(c)
        else:
            rest.append(c)
    return rest


def row_text(r, body, italics=True):
    """Texto da linha: sobrescritos viram ⟨n⟩ provisório, itálicos viram *…*."""
    items = [(c['x0'], 'c', c) for c in r.chars] + [(c['x0'], 's', c) for c in r.sup]
    items.sort(key=lambda t: t[0])
    out, prev, it_on, sup_buf = [], None, False, ''
    vis = [c for c in r.chars if c['text'].strip()]
    all_it = vis and all(is_it(c) for c in vis)

    def flush_sup():
        nonlocal sup_buf
        if sup_buf:
            d = re.sub(r'\D', '', sup_buf)
            if d:
                out.append('⟨?%s⟩' % d)
        sup_buf = ''

    for x, kind, c in items:
        if kind == 's':
            if c['text'].strip():
                sup_buf += c['text']
            prev = c
            continue
        flush_sup()
        t = c['text']
        if prev is not None and c['x0'] - prev['x1'] > 0.22 * c['size'] and t != ' ' and not (out and out[-1].endswith(' ')):
            out.append(' ')
        if italics and not all_it and t.strip():
            ci = is_it(c)
            if ci and not it_on:
                out.append('*'); it_on = True
            elif not ci and it_on:
                out.append('*'); it_on = False
        out.append(t)
        prev = c
    flush_sup()
    if it_on:
        out.append('*')
    s = ''.join(out)
    s = re.sub(r'\*(\s+)\*', r'\1', s)
    s = re.sub(r'\*\s*\*', '', s)
    s = re.sub(r'\*(\s+)', r'\1*', s)  # itálico não começa com espaço
    s = re.sub(r'(\s+)\*(?=\s|$)', r'*\1', s)
    s = SPLIT.sub(' ', s).strip()
    s = re.sub(r'\*\s*\*', '', s)
    return s, bool(all_it)


def roman_or_num(s):
    return re.fullmatch(r'[0-9lIO]{1,3}', s.strip()) is not None


def fix_num(s):
    s = s.strip()
    if re.fullmatch(r'[IVXLC]+', s):
        return s
    return s.replace('l', '1').replace('O', '0').replace('I', '1')


def extract(path, first, last):
    pdf = pdfplumber.open(path)
    n = len(pdf.pages)
    last = min(last or n, n)
    # tamanho do corpo
    cnt = collections.Counter()
    for i in range(first - 1, last, max(1, (last - first) // 25 or 1)):
        for c in pdf.pages[i].chars:
            if c['text'].strip():
                cnt[round(c['size'], 1)] += 1
    body = cnt.most_common(1)[0][0]
    small_lim = 0.9 * body
    pages = []
    for i in range(first - 1, last):
        pg = pdf.pages[i]
        chars = [c for c in pg.chars]
        big = [c for c in chars if c['size'] >= small_lim]
        small = [c for c in chars if c['size'] < small_lim]
        brows = [r.fin() for r in cluster(big, i + 1)]
        bvis = [r for r in brows if not r.empty() and r.size >= small_lim]
        body_bottom = max((r.bottom for r in bvis), default=0)
        # zona de notas: pequenos abaixo do fim do corpo
        fz = [c for c in small if c['top'] > body_bottom - 0.5]
        sz = [c for c in small if c['top'] <= body_bottom - 0.5]
        attach([c for c in sz if c['text'].strip()], bvis)
        # notas: linhas de texto de nota (tamanho maior dentro da zona) + números minúsculos
        fmain = [c for c in fz if c['size'] >= 0.55 * body]
        ftiny = [c for c in fz if c['size'] < 0.55 * body]
        frows = [r.fin() for r in cluster(fmain, i + 1, tol=2.0)]
        frows = [r for r in frows if any(c['text'].strip() for c in r.chars)]
        rest = attach([c for c in ftiny if c['text'].strip()], frows)
        for c in rest:  # número sozinho numa linha: cria a linha
            r = Row(i + 1); r.sup.append(c); r.chars = []
            r.top, r.bottom, r.size, r.x0, r.x1 = c['top'], c['bottom'], c['size'], c['x0'], c['x1']
            frows.append(r)
        frows.sort(key=lambda r: r.top)
        notes, cur = [], None
        for r in frows:
            sup_left = sorted(r.sup, key=lambda c: c['x0'])
            first_vis = min((c['x0'] for c in r.chars if c['text'].strip()), default=9e9)
            numtxt = ''.join(c['text'] for c in sup_left if c['x0'] < first_vis + 1 and c['text'].strip().isdigit())
            r.sup = [c for c in sup_left if not (c['x0'] < first_vis + 1 and c['text'].strip().isdigit())]
            txt, _ = row_text(r, body, italics=False)
            txt = re.sub(r'⟨\?\d+⟩', '', txt).strip()
            m = re.match(r'^(\d{1,4})\s+(.*)$', txt) if not numtxt else None
            if numtxt:
                cur = {'n': int(numtxt), 't': txt}
                notes.append(cur)
            elif m and r.x0 < 80 and (not cur or int(m.group(1)) == cur['n'] + 1):
                cur = {'n': int(m.group(1)), 't': m.group(2)}
                notes.append(cur)
            elif cur is not None:
                cur['t'] = (cur['t'] + ' ' + txt).strip()
            else:
                notes.append({'n': None, 't': txt})  # continua da página anterior
                cur = notes[-1]
        pages.append({'p': i + 1, 'rows': bvis, 'notes': notes, 'w': pg.width})
    return pages, body


BROKEN = [0]


def build(pages, body):
    # margem esquerda do corpo
    xs = collections.Counter(round(r.x0) for p in pages for r in p['rows'] if abs(r.size - body) < 0.6)
    margin = min(x for x, c in xs.most_common(6))
    right = collections.Counter(round(r.x1) for p in pages for r in p['rows'] if abs(r.size - body) < 0.6).most_common(1)[0][0]
    width = right - margin
    blocks = []  # (tipo, texto, página)
    para = None
    allnotes, last_note = {}, None
    sup_seq = []
    for p in pages:
        pn = p['p']
        mark = '⟦%d⟧' % pn
        marked = False
        # notas da página
        pnotes = {}
        for nt in p['notes']:
            if nt['n'] is None:
                if last_note is not None:
                    last_note['t'] = (last_note['t'] + ' ' + nt['t']).strip()
                continue
            pnotes[nt['n']] = nt
            last_note = nt
        p['pn'] = pnotes
        for r in p['rows']:
            txt, all_it = row_text(r, body)
            if not txt:
                continue
            lvl = 1 if r.size >= 1.5 * body else 2 if r.size >= 1.15 * body else 0
            if lvl:
                if para is not None:
                    blocks.append(['p', para, pn]); para = None
                blocks.append(['h%d' % lvl, txt, pn, mark if not marked else ''])
                marked = True
                continue
            ind = r.x0 - margin
            short = (r.x1 - r.x0) < 0.82 * width
            centered = ind > 60 and short
            if centered:
                if para is not None:
                    blocks.append(['p', para, pn]); para = None
                blocks.append(['c', ('' if marked else mark + ' ') + txt, pn])
                marked = True
                continue
            new = ind > 12
            if new and para is not None and not re.search(r'[.!?:;…»"”)\]*]\s*(⟨\?\d+⟩)?\s*$', para) and re.match(r'[A-ZÀ-Ý"“]', txt) is None and False:
                new = False
            if new and para is not None and not re.search(r'[.!?:;…»"”)\]*]\s*(⟨\?\d+⟩)?\s*$', para) and not re.match(r'\d+\.', txt):
                new = False
                BROKEN[0] += 1
            if new or para is None:
                if para is not None:
                    blocks.append(['p', para, pn])
                para = ('' if marked else mark + ' ') + txt
                if all_it:
                    para = '*' + para + '*' if not para.startswith('⟦') else para.split(' ', 1)[0] + ' *' + para.split(' ', 1)[1] + '*'
            else:
                if not marked:
                    para += ' ' + mark
                joiner = '' if para.endswith('-') else ' '
                seg = ('*' + txt + '*') if all_it else txt
                para += joiner + seg
                para = re.sub(r'\*\s+\*', ' ', para)
            marked = True
        # refs ⟨?n⟩ da página → chaves únicas
        p['done'] = True
        if para is not None:
            para_pn = pn
        # resolve refs desta página ao fechar blocos depois
        blocks.append(['pg', pn, pnotes])
    if para is not None:
        blocks.append(['p', para, pages[-1]['p']])
    return blocks, margin


def resolve_notes(blocks):
    """Troca ⟨?n⟩ por ⟨k⟩ único, ligando à nota n da mesma página (ou da seguinte)."""
    pg_notes = {}
    order = []
    for b in blocks:
        if b[0] == 'pg':
            pg_notes[b[1]] = b[2]
            order.append(b[1])
    notes_out, used = {}, set()
    key = [0]

    def find(n, pn):
        for q in (pn, pn + 1, pn - 1, pn + 2):
            nt = pg_notes.get(q, {}).get(n)
            if nt is not None and id(nt) not in used:
                return nt
        return None

    out = []
    for b in blocks:
        if b[0] == 'pg':
            continue
        t, pn = b[1], b[2]
        # página real de cada trecho: acompanha os marcadores ⟦N⟧
        res, cur = [], pn
        for part in re.split(r'(⟦\d+⟧|⟨\?\d+⟩)', t):
            m1 = re.fullmatch(r'⟦(\d+)⟧', part)
            m2 = re.fullmatch(r'⟨\?(\d+)⟩', part)
            if m1:
                cur = int(m1.group(1)); res.append(part)
            elif m2:
                n = int(m2.group(1))
                nt = find(n, cur)
                if nt is None and b[0] != 'p':
                    nt = find(n, cur)
                if nt is None:
                    continue
                used.add(id(nt))
                key[0] += 1
                notes_out[str(key[0])] = {'n': n, 't': nt['t'].strip()}
                res.append('⟨%d⟩' % key[0])
            else:
                res.append(part)
        nb = list(b)
        nb[1] = ''.join(res)
        out.append(nb)
    orphan = sum(1 for q in pg_notes.values() for nt in q.values() if id(nt) not in used and nt['t'].strip())
    return out, notes_out, orphan


# ---------- revisão ----------
ORTO = [
    (r'ü', 'u'), (r'Ü', 'U'),
    (r'é(?=i[ao]s?\b)', 'e'), (r'ó(?=i[ao]s?\b)', 'o'),
    (r'ó(?=ic[ao]s?\b)', 'o'), (r'é(?=ic[ao]s?\b)', 'é'),
    (r'ôo', 'oo'), (r'êem\b', 'eem'),
    (r'\bpára\b', 'para'), (r'\bPára\b', 'Para'),
    (r'\bpêlo\b', 'pelo'), (r'\bpólo\b', 'polo'),
    (r'(?<=[aeiou][iu])ú(?=[a-z])', 'u'),
]
WORD = re.compile(r'[A-Za-zÀ-ÿ]+(?:-[A-Za-zÀ-ÿ]+)*')


CLITICOS = set('se me te lhe lhes o a os as lo la los las no na nos vos mo ma mos mas to ta tos tas lho lha lhos lhas '
               'ei ás á emos eis ão ia ias íamos íeis iam hei'.split())


PREFIXOS = set('recém bem mal sem além aquém pós pré pró vice ex sub super sobre anti auto contra extra infra inter '
               'intra semi ultra não quase meio todo grão'.split())


def vocabulario(text):
    """Palavras do livro (sem hífen) e formas com hífen que se repetem."""
    ws = collections.Counter(w.lower() for w in re.findall(r'[A-Za-zÀ-ÿ]+', re.sub(r'[A-Za-zÀ-ÿ]+-[A-Za-zÀ-ÿ]+', ' ', text)))
    hy = collections.Counter(m.lower() for m in re.findall(r'[A-Za-zÀ-ÿ]+-[A-Za-zÀ-ÿ]+', text))
    return ws, hy


def revisar(text, orto=True, voc=None):
    rev = collections.Counter()

    def track(tipo, pat, rep, s, flags=0):
        def f(m):
            old = m.group(0)
            new = m.expand(rep) if isinstance(rep, str) else rep(m)
            if old != new:
                rev[(tipo, old.strip(), new.strip())] += 1
            return new
        return re.sub(pat, f, s, flags=flags)

    # erros de digitação e diagramação
    n0 = len(re.findall(r'(?<=\w) +[!?;:]', text))
    text = re.sub(r'(?<=\w) +([!?;:])', r'\1', text)
    if n0:
        rev[('erro', 'espaço antes de ! ? ; :', 'pontuação junta à palavra')] += n0
    q = re.compile(r'(⟨\d+⟩) "(?=[\s.,;:?!])|(\w) "(?=\s*\*?\s*[(.,;:?!])')
    n1 = len(q.findall(text))
    if n1:
        text = q.sub(lambda m: (m.group(1) or m.group(2)) + '"', text)
        rev[('erro', 'aspas de fecho separadas da palavra', 'aspas juntas')] += n1
    ABREV = set('n nº cf com j trad lib etc pág pag págs cap caps liv séc sec ed vol op cit fl art sr sra dr dra sto sta s p v vv ss pe fr'.split())
    MIUDAS = set('o a os as de da do das dos em no na nos nas um uma por para'.split())
    cont = collections.Counter()
    out, last = [], 0
    for m in re.finditer(r'(?<![\wÀ-ÿ.])([A-Za-zÀ-ÿ]+)\. (?=[a-zà-ÿ])', text):
        w = m.group(1); lw = w.lower()
        if lw in ABREV or (re.fullmatch(r'[ivxlcdmIVXLCDM]+', w) and lw not in ('a', 'o', 'e')) or (len(w) < 2 and lw not in ('e', 'a', 'o', 'é', 'à')):
            continue
        out.append(text[last:m.start()])
        if lw in MIUDAS:
            out.append(w + ' '); cont['solto'] += 1
        else:
            out.append(w + ', '); cont['virgula'] += 1
        last = m.end()
    out.append(text[last:]); text = ''.join(out)
    if cont['virgula']:
        rev[('erro', 'ponto no lugar de vírgula', 'vírgula')] += cont['virgula']
    if cont['solto']:
        rev[('erro', 'ponto solto no meio da frase', 'ponto retirado')] += cont['solto']
    text = track('erro', r'(\w) \. (\w)', r'\1 \2', text)
    text = track('erro', r'(?<=\b[A-Z])\.\.(?=\s)', '.', text)
    text = track('erro', r"\bde' ", 'de ', text)
    text = track('erro', r'\bdoT\.', 'do T.', text)
    text = track('erro', r'\b([A-Za-zÀ-ÿ]{3,})-mente\b', r'\1mente', text)
    if voc:
        ws, hy = voc

        def junta(m):
            l, r = m.group(1), m.group(2)
            if r.lower() in CLITICOS or r[:1].isupper():
                return m.group(0)
            if (l + r).lower() in ws:
                return l + r
            if hy[(l + '-' + r).lower()] >= 2:
                return m.group(0)
            if l.lower() in PREFIXOS or len(l) < 3:
                return m.group(0)
            if r.lower() not in ws and (l.lower() not in ws or len(r) <= 3):
                return l + r
            return m.group(0)
        text = track('erro', r'(?<![A-Za-zÀ-ÿ-])([A-Za-zÀ-ÿ]+)-([A-Za-zÀ-ÿ]+)', junta, text)
    text = track('erro', r'\(N\. do T\.\)\s*\(N\. do T\.\)', '(N. do T.)', text)
    if orto:
        def word_fix(m):
            w = m.group(0)
            nw = w
            for pat, rp in ORTO:
                nw = re.sub(pat, rp, nw)
            if nw != w:
                rev[('orto', w, nw)] += 1
            return nw
        text = WORD.sub(word_fix, text)
    lst = [{'tipo': t, 'de': a, 'para': b, 'n': n} for (t, a, b), n in rev.most_common()]
    return text, lst


def sentence_case(h, caps_words):
    if h != h.upper() or not re.search(r'[A-ZÀ-Ý]{3}', h):
        return h
    out = []
    for i, w in enumerate(re.split(r'(\s+)', h)):
        if not w.strip():
            out.append(w); continue
        core = re.sub(r'[^\wÀ-ÿ]', '', w)
        if re.fullmatch(r'[IVXLC]+', core):
            out.append(w); continue
        lw = w.lower()
        if core.lower() in caps_words or not out or (out and re.search(r'[:.—]\s*$', ''.join(out))):
            lw = lw[:1].upper() + lw[1:] if core.lower() in caps_words or not ''.join(out).strip() or re.search(r'[:.—]\s*$', ''.join(out)) else lw
        out.append(lw)
    return ''.join(out)


def to_md(blocks, text_for_caps):
    # palavras que no corpo aparecem sempre com maiúscula (nomes próprios)
    caps = collections.Counter(); low = collections.Counter()
    for w in re.findall(r'(?<=[a-zà-ÿ,;] )([A-Za-zÀ-ÿ]{3,})', text_for_caps):
        (caps if w[0].isupper() else low)[w.lower()] += 1
    caps_words = {w for w, c in caps.items() if c >= 2 and c > 3 * low.get(w, 0)} | {'deus', 'senhor', 'cristo'}
    md, i = [], 0
    while i < len(blocks):
        b = blocks[i]
        if b[0] in ('h1', 'h2'):
            lvl = b[0]
            parts, mark = [], b[3] if len(b) > 3 else ''
            num = None
            while i < len(blocks) and blocks[i][0] == lvl:
                t = blocks[i][1].strip()
                if lvl == 'h2' and roman_or_num(t) and num is None:
                    num = fix_num(t)
                else:
                    parts.append(sentence_case(t, caps_words))
                if len(blocks[i]) > 3 and blocks[i][3]:
                    mark = mark or blocks[i][3]
                i += 1
            parts = [re.sub(r'^[\'"“](?=[^\'"”]*$)', '', x) for x in parts]
            title = (': ' if lvl == 'h1' else ' ').join(parts)
            if num:
                title = num + '. ' + title if title else num
            if lvl == 'h1':
                md.append('# ' + title)
            else:
                md.append('## ' + title)
            if mark:
                # marca de página vai para o parágrafo seguinte
                if i < len(blocks) and blocks[i][0] in ('p', 'c') and not blocks[i][1].startswith('⟦'):
                    blocks[i][1] = mark + ' ' + blocks[i][1]
            continue
        if b[0] == 'c':
            md.append('> ' + b[1])
        else:
            md.append(b[1])
        i += 1
    return '\n\n'.join(md)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('pdf'); ap.add_argument('saida')
    ap.add_argument('--titulo', required=True); ap.add_argument('--autor', default='')
    ap.add_argument('--id'); ap.add_argument('--tema', default=''); ap.add_argument('--fonte', default='')
    ap.add_argument('--ortografia', default='nova', choices=['nova', 'manter'])
    ap.add_argument('--paginas', default='')
    ap.add_argument('--cor', default='', help='cor da capa: vinho, verde, azul, roxo, marrom, preto')
    a = ap.parse_args()
    first, last = 1, 0
    if a.paginas:
        f, _, l = a.paginas.partition('-'); first, last = int(f), int(l or f)
    pages, body = extract(a.pdf, first, last)
    if sum(len(p['rows']) for p in pages) < len(pages) * 3:
        print(json.dumps({'erro': 'pouco texto: use digitalizar.py (OCR)'})); sys.exit(2)
    blocks, _ = build(pages, body)
    blocks, notes, orphan = resolve_notes(blocks)
    raw = '\n'.join(b[1] for b in blocks)
    md = to_md(blocks, raw)
    voc = vocabulario(md)
    md, rev = revisar(md, a.ortografia == 'nova', voc)
    if BROKEN[0]:
        rev.append({'tipo': 'erro', 'de': 'parágrafo partido no meio da frase', 'para': 'parágrafo unido', 'n': BROKEN[0]})
    for k, v in notes.items():
        v['t'], r2 = revisar(v['t'], a.ortografia == 'nova', voc)
        for r in r2:
            for x in rev:
                if (x['tipo'], x['de'], x['para']) == (r['tipo'], r['de'], r['para']):
                    x['n'] += r['n']; break
            else:
                rev.append(r)
    rev.sort(key=lambda x: (x['tipo'] != 'erro', -x['n']))
    bid = a.id or slug(a.titulo)
    os.makedirs(a.saida, exist_ok=True)
    open(os.path.join(a.saida, bid + '.md'), 'w').write(md)
    json.dump(notes, open(os.path.join(a.saida, bid + '.notas.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    idx_path = os.path.join(a.saida, 'index.json')
    idx = json.load(open(idx_path)) if os.path.exists(idx_path) else []
    idx = [x for x in idx if x.get('id') != bid]
    jpg = os.path.join(a.saida, bid + '.jpg')
    if not os.path.exists(jpg):
        import subprocess
        cmd = [sys.executable, '-I', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'capa.py'), jpg,
               '--titulo', a.titulo, '--autor', a.autor] + (['--cor', a.cor] if a.cor else [])
        subprocess.run(cmd, check=False, stdout=subprocess.DEVNULL)
    capa = 'livros/' + bid + '.jpg' if os.path.exists(jpg) else None
    ent = {'id': bid, 'tit': a.titulo, 'aut': a.autor, 'tema': a.tema, 'fonte': a.fonte,
           'arquivo': 'livros/' + bid + '.md', 'notas': 'livros/' + bid + '.notas.json' if notes else None,
           'capa': capa, 'paginas': len(pages), 'data': datetime.date.today().isoformat(),
           'ortografia': a.ortografia, 'rev': rev[:600]}
    idx.insert(0, ent)
    json.dump(idx, open(idx_path, 'w'), ensure_ascii=False, indent=1)
    print(json.dumps({'id': bid, 'paginas': len(pages), 'caracteres': len(md),
                      'capitulos': md.count('\n# ') + md.startswith('# '), 'subcapitulos': md.count('\n## '),
                      'notas': len(notes), 'notas_sem_ligacao': orphan,
                      'revisao_tipos': len(rev), 'revisao_total': sum(x['n'] for x in rev)}, ensure_ascii=False))


if __name__ == '__main__':
    main()
