#!/usr/bin/env python3
"""Desenha a capa de um livro do Abba no padrão de missal: pano encadernado,
filete duplo dourado, cruz no alto, título e autor em serifa antiga.

Uso:
  python3 -I capa.py SAIDA.jpg --titulo "Confissões" --autor "Santo Agostinho" [--cor vinho]

Cores: vinho, verde, azul, roxo, marrom, preto. Sem --cor, escolhe pelo título
(sempre a mesma cor para o mesmo livro).
"""
import argparse, hashlib, random

from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H = 600, 900
FONTS = '/usr/share/fonts/truetype/google-fonts/ofl/cardo/'
CORES = {
    'vinho': (94, 16, 32), 'verde': (28, 56, 42), 'azul': (24, 36, 64),
    'roxo': (58, 30, 78), 'marrom': (72, 44, 26), 'preto': (30, 26, 28),
}
OURO = (214, 178, 96)
OURO_CLARO = (236, 214, 160)


def pano(cor, seed):
    rnd = random.Random(seed)
    img = Image.new('RGB', (W, H), cor)
    px = img.load()
    for y in range(H):
        for x in range(W):
            n = rnd.randint(-9, 9) + (5 if (x + y) % 4 == 0 else 0) - (4 if (x - y) % 5 == 0 else 0)
            r, g, b = cor
            px[x, y] = (max(0, min(255, r + n)), max(0, min(255, g + n)), max(0, min(255, b + n)))
    img = img.filter(ImageFilter.GaussianBlur(0.6))
    # luz suave no alto e sombra na lombada
    sombra = Image.new('L', (W, H), 0)
    d = ImageDraw.Draw(sombra)
    for i in range(46):
        d.line([(i, 0), (i, H)], fill=int(120 * (1 - i / 46)))
    escuro = Image.new('RGB', (W, H), (0, 0, 0))
    img = Image.composite(escuro, img, sombra.point(lambda v: v // 2))
    return img


def fonte(nome, tam):
    reserva = {'Cardo-Regular.ttf': ['DejaVuSerif.ttf', 'LiberationSerif-Regular.ttf'],
               'Cardo-Italic.ttf': ['DejaVuSerif-Italic.ttf', 'LiberationSerif-Italic.ttf']}
    for f in [FONTS + nome] + reserva.get(nome, []):
        try:
            return ImageFont.truetype(f, tam)
        except OSError:
            pass
    return ImageFont.load_default(tam)


def quebra(draw, texto, f, largura):
    linhas, atual = [], ''
    for p in texto.split():
        t = (atual + ' ' + p).strip()
        if draw.textlength(t, font=f) <= largura or not atual:
            atual = t
        else:
            linhas.append(atual); atual = p
    if atual:
        linhas.append(atual)
    return linhas


def centro(draw, y, texto, f, cor):
    w = draw.textlength(texto, font=f)
    draw.text(((W + 10 - w) / 2, y), texto, font=f, fill=cor)


def cruz(draw, cx, cy, s, cor):
    draw.line([(cx, cy - s), (cx, cy + s * 1.5)], fill=cor, width=3)
    draw.line([(cx - s * .8, cy - s * .15), (cx + s * .8, cy - s * .15)], fill=cor, width=3)
    for x, y in [(cx, cy - s), (cx, cy + s * 1.5), (cx - s * .8, cy - s * .15), (cx + s * .8, cy - s * .15)]:
        draw.ellipse([x - 4, y - 4, x + 4, y + 4], fill=cor)


def losango(draw, cx, cy, s, cor):
    draw.polygon([(cx, cy - s), (cx + s, cy), (cx, cy + s), (cx - s, cy)], fill=cor)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('saida'); ap.add_argument('--titulo', required=True); ap.add_argument('--autor', default='')
    ap.add_argument('--cor', choices=list(CORES))
    a = ap.parse_args()
    h = int(hashlib.md5(a.titulo.encode()).hexdigest(), 16)
    cor = CORES[a.cor] if a.cor else list(CORES.values())[h % len(CORES)]
    img = pano(cor, h)
    d = ImageDraw.Draw(img)
    # filete duplo
    for m, w in [(30, 3), (40, 1)]:
        d.rectangle([m + 10, m, W - m, H - m], outline=OURO, width=w)
    # cantos
    for x, y in [(50, 50), (W - 50, 50), (50, H - 50), (W - 50, H - 50)]:
        losango(d, x + (6 if x < W / 2 else -6) + 4, y, 7, OURO)
    cruz(d, W / 2 + 5, 150, 26, OURO)
    # título
    largura = W - 150
    tam = 92
    while True:
        ft = fonte('Cardo-Regular.ttf', tam)
        linhas = quebra(d, a.titulo, ft, largura)
        if (len(linhas) <= 3 and all(d.textlength(l, font=ft) <= largura for l in linhas)) or tam <= 40:
            break
        tam -= 4
    alt = int(tam * 1.12)
    y = 330 - (len(linhas) - 1) * alt / 2
    for l in linhas:
        centro(d, y, l, ft, OURO_CLARO)
        y += alt
    # divisor
    y += 34
    d.line([(W / 2 - 80 + 5, y), (W / 2 - 14 + 5, y)], fill=OURO, width=1)
    d.line([(W / 2 + 14 + 5, y), (W / 2 + 80 + 5, y)], fill=OURO, width=1)
    losango(d, W / 2 + 5, y, 6, OURO)
    # autor
    if a.autor:
        fa = fonte('Cardo-Italic.ttf', 38)
        y += 34
        for l in quebra(d, a.autor, fa, largura):
            centro(d, y, l, fa, OURO)
            y += 46
    img.save(a.saida, 'JPEG', quality=86, optimize=True, progressive=True)
    print(a.saida)


if __name__ == '__main__':
    main()
