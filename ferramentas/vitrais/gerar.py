"""Lumen: gera os vitrais (SVG) a partir das obras de arte sacra do app.
Cada vitral tem pedaços (células de Voronoi) com a cor média da obra, agrupados
em 4 faixas (uma por leitura, de baixo para cima) e numerados na ordem em que acendem.
Uso: python3 -I gerar.py  (rodar na pasta do app)"""
import math, colorsys, json, os
import numpy as np
from PIL import Image, ImageDraw
from scipy.spatial import Voronoi

W, H = 200.0, 440.0
HS = W*math.sqrt(3)/2
GLASS = [(0.10,0.22,0.62),(0.70,0.08,0.12),(0.92,0.70,0.18),(0.12,0.45,0.28),(0.38,0.16,0.52),(0.93,0.90,0.80),(0.10,0.42,0.70)]
JANELAS = [  # id, obra, foco x, foco y, nº de pedaços, semente
    ('fund', 'l4', 0.50, 0.30, 330, 11),
    ('ora',  'd1', 0.40, 0.45, 300, 23),
    ('pad',  'x_jeronimo', 0.50, 0.55, 300, 37),
]

def janela(n=24):
    p = []
    for i in range(n+1):
        a = math.radians(180-60*i/n); p.append((W+W*math.cos(a), HS-W*math.sin(a)))
    for i in range(1, n+1):
        a = math.radians(60-60*i/n); p.append((W*math.cos(a), HS-W*math.sin(a)))
    return p + [(W, H), (0, H)]

def recorta(sub, clip):
    ar = sum(clip[i][0]*clip[(i+1)%len(clip)][1]-clip[(i+1)%len(clip)][0]*clip[i][1] for i in range(len(clip)))
    s = 1 if ar > 0 else -1
    dentro = lambda p,a,b: s*((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])) >= 0
    def corte(p,q,a,b):
        x1,y1=p; x2,y2=q; x3,y3=a; x4,y4=b
        d=(x1-x2)*(y3-y4)-(y1-y2)*(x3-x4)
        if abs(d)<1e-12: return q
        t=((x1-x3)*(y3-y4)-(y1-y3)*(x3-x4))/d
        return (x1+t*(x2-x1), y1+t*(y2-y1))
    out = sub
    for i in range(len(clip)):
        a, b = clip[i], clip[(i+1)%len(clip)]
        inp, out = out, []
        if not inp: break
        prev = inp[-1]
        for cur in inp:
            if dentro(cur,a,b):
                if not dentro(prev,a,b): out.append(corte(prev,cur,a,b))
                out.append(cur)
            elif dentro(prev,a,b): out.append(corte(prev,cur,a,b))
            prev = cur
    return out

def gera(jid, obra, fx, fy, n, semente, pasta_arte, saida):
    rng = np.random.default_rng(semente)
    win = janela(); sc = 2
    m = Image.new('L', (int(W*sc), int(H*sc)), 0)
    ImageDraw.Draw(m).polygon([(x*sc, y*sc) for x, y in win], fill=1)
    mask = np.array(m, bool)
    ys, xs = np.nonzero(mask)
    idx = rng.choice(len(xs), n, replace=False)
    P = np.stack([xs[idx]/sc, ys[idx]/sc], 1).astype(float)
    pix = np.stack([xs/sc, ys/sc], 1)
    for _ in range(5):  # Lloyd: pedaços de tamanho parecido
        lab = np.empty(len(pix), int)
        for s in range(0, len(pix), 20000):
            d = ((pix[s:s+20000, None, :]-P[None, :, :])**2).sum(-1); lab[s:s+20000] = d.argmin(1)
        c = np.bincount(lab, minlength=n); ok = c > 0
        P[ok, 0] = np.bincount(lab, pix[:, 0], n)[ok]/c[ok]; P[ok, 1] = np.bincount(lab, pix[:, 1], n)[ok]/c[ok]
    im = Image.open(os.path.join(pasta_arte, obra+'.webp')).convert('RGB')
    iw, ih = im.size; tw, th = int(W*sc), int(H*sc)
    k = max(tw/iw, th/ih); nw, nh = int(iw*k+1), int(ih*k+1)
    im = im.resize((nw, nh), Image.LANCZOS)
    ox = int(min(max(fx*nw-tw/2, 0), nw-tw)); oy = int(min(max(fy*nh-th/2, 0), nh-th))
    A = np.array(im.crop((ox, oy, ox+tw, oy+th)), float)[ys, xs]
    cnt = np.bincount(lab, minlength=n).astype(float); cnt[cnt == 0] = 1
    media = np.stack([np.bincount(lab, A[:, i], n)/cnt for i in range(3)], 1)
    V = Voronoi(np.concatenate([P, np.c_[-P[:, 0], P[:, 1]], np.c_[2*W-P[:, 0], P[:, 1]], np.c_[P[:, 0], -P[:, 1]], np.c_[P[:, 0], 2*H-P[:, 1]]]))
    cel = []
    for i in range(n):
        reg = V.regions[V.point_region[i]]
        if -1 in reg or not reg: continue
        poly = recorta([tuple(V.vertices[v]) for v in reg], win)
        if len(poly) < 3: continue
        r, g, b = media[i]/255
        h, l, s = colorsys.rgb_to_hls(r, g, b)
        viz = min(GLASS, key=lambda q: (colorsys.rgb_to_hls(*q)[0]-h)**2*4+(colorsys.rgb_to_hls(*q)[1]-l)**2+(0 if s > 0.12 else (0.9-colorsys.rgb_to_hls(*q)[1])**2))
        r2, g2, b2 = [0.84*a+0.16*q for a, q in zip((r, g, b), viz)]
        h2, l2, s2 = colorsys.rgb_to_hls(r2, g2, b2)
        s2 = min(1, s2*1.45+0.08); l2 = min(0.82, max(0.22, l2*1.12+0.06))
        cor = '#%02x%02x%02x' % tuple(int(v*255) for v in colorsys.hls_to_rgb(h2, l2, s2))
        cel.append([poly, cor, float(P[i, 1]), float(rng.random())])
    yq = np.quantile([c[2] for c in cel], [0.25, 0.5, 0.75])
    grupos = [[], [], [], []]
    for c in cel:
        g = 3-int(np.searchsorted(yq, c[2]))  # 0 = faixa de baixo
        grupos[g].append(c)
    d = lambda poly: 'M'+'L'.join('%d %d' % (round(x), round(y)) for x, y in poly)+'Z'
    out = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-8 -8 216 456" class="vsvg" aria-hidden="true">',
           f'<defs><radialGradient id="vsh-{jid}" cx="50%" cy="36%" r="72%"><stop offset="0" stop-color="#fff" stop-opacity=".26"/><stop offset=".55" stop-color="#fff" stop-opacity=".04"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></radialGradient></defs>',
           f'<path class="vbg" d="{d(win)}"/><g class="vc">']
    for gi, gl in enumerate(grupos):
        gl.sort(key=lambda c: -c[2]+c[3]*26)  # de baixo para cima, com um pouco de acaso
        for o, c in enumerate(gl):
            out.append(f'<path d="{d(c[0])}" style="--c:{c[1]}" data-g="{gi}" data-o="{o}"/>')
    out.append(f'</g><path class="vsh" d="{d(win)}" fill="url(#vsh-{jid})"/><path class="vfr" d="{d(win)}"/><path class="vfr2" d="{d(win)}"/></svg>')
    open(os.path.join(saida, jid+'.svg'), 'w').write(''.join(out))
    return {g: len(gl) for g, gl in enumerate(grupos)}

if __name__ == '__main__':
    info = {}
    for jid, obra, fx, fy, n, sem in JANELAS:
        info[jid] = gera(jid, obra, fx, fy, n, sem, 'arte', 'vitrais')
        print(jid, info[jid], os.path.getsize(os.path.join('vitrais', jid+'.svg'))//1024, 'KB')
