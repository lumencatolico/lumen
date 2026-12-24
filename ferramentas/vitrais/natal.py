"""Lumen: o vitral da abertura de Natal (vitrais/natal.svg), desenhado aqui: a Sagrada Família sob a estrela.
Maria ajoelhada à esquerda, José com o cajado à direita, o Menino na manjedoura com a auréola mais clara do vitral,
a estrela de Belém no alto e o feixe dela descendo até o Menino. Céu e chão em pedaços de vidro (Voronoi),
borda de rubi e âmbar. Cada pedaço leva data-y (0 = embaixo, 999 = no alto) e data-k (a ordem especial:
estrela, feixe e auréola do Menino acendem por último). Uso: python3 -I ferramentas/vitrais/natal.py"""
import math, os, numpy as np
from scipy.spatial import Voronoi

W, H = 290.0, 470.0
R = 0.70*W
HS = math.sqrt(R*R-(R-W/2)**2)

def arco(w=W, h=H, ox=0.0, oy=0.0, n=40):
    r = 0.70*w; hs = math.sqrt(r*r-(r-w/2)**2); a0 = math.degrees(math.acos((w/2-r)/r))
    p = [(ox, oy+h), (ox, oy+hs)]
    for i in range(1, n+1):
        a = math.radians(180-(180-a0)*i/n); p.append((ox+r+r*math.cos(a), oy+hs-r*math.sin(a)))
    for i in range(1, n+1):
        a = math.radians((180-a0)-(180-a0)*i/n); p.append((ox+w-r+r*math.cos(a), oy+hs-r*math.sin(a)))
    return p+[(ox+w, oy+h)]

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

P = lambda pts: 'M'+'L'.join('%.1f %.1f' % q for q in pts)+'Z'
ESTRELA = (145.0, 78.0)

def estrela(cx, cy, raios, ri):
    pts = []
    for k, ro in enumerate(raios):
        a = -math.pi/2+k*math.pi/4
        pts.append((cx+ro*math.cos(a), cy+ro*math.sin(a)))
        a2 = a+math.pi/8; pts.append((cx+ri*math.cos(a2), cy+ri*math.sin(a2)))
    return pts

# figuras: (nome, caminho, cor, ordem especial ou None). Desenhadas por cima do céu, na ordem da lista.
FIG = [
 # o feixe da estrela até o Menino (três vidros)
 ('feixe1', 'M141 104L149 104L154 182L136 182Z', '#f6e7b2', 'feixe'),
 ('feixe2', 'M136 182L154 182L159 262L131 262Z', '#f2dfa0', 'feixe'),
 ('feixe3', 'M131 262L159 262L163 330L127 330Z', '#efd690', 'feixe'),
 # José, de pé, olhando para o Menino (à esquerda dele)
 ('jose_aureola', 'M206 214A21 21 0 1 1 205.9 214Z', '#e9c766', None),
 ('jose_cajado', 'M171 220L176 220L178 432L173 432Z', '#7a4f28', None),
 ('jose_tunica', 'M186 262C191 300 193 360 192 432L178 432C181 380 183 320 184 268Z', '#2f7d4e', None),
 ('jose_manto', 'M188 252C200 245 216 246 226 256C234 300 238 360 242 432L192 432C193 360 191 300 186 262Z', '#b8782e', None),
 ('jose_manto2', 'M214 262C222 300 228 360 230 432L242 432C238 360 234 300 226 256Z', '#93591f', None),
 ('jose_dobra', 'M201 262C206 300 210 360 212 432L222 432C220 360 216 300 210 258Z', '#a9692a', None),
 ('jose_braco', 'M186 284C181 290 178 296 180 303L191 303C190 297 191 291 194 287Z', '#a8692a', None),
 ('jose_mao', 'M176 296C180 293 186 294 188 299C188 304 184 307 180 306C177 305 175 300 176 296Z', '#efc9a2', None),
 ('jose_cabelo', 'M196 229C195 217 214 213 217 227C219 240 215 252 206 257C200 257 196 251 195 244Z', '#6b4a2b', None),
 ('jose_rosto', 'M193 236C193 230 197 226 202 227C206 229 207 236 205 242C203 246 198 247 195 244Z', '#f0cdaa', None),
 # Maria, ajoelhada, com as mãos juntas, olhando para o Menino (à direita dela)
 ('maria_aureola', 'M86 240A21 21 0 1 1 85.9 240Z', '#e9c766', None),
 ('maria_manto', 'M80 262C66 292 52 332 46 374C42 402 40 420 40 432L132 432C132 420 130 408 126 398C118 380 112 352 108 318C106 296 103 280 99 270Z', '#2457b8', None),
 ('maria_dobra', 'M95 288C99 322 103 356 109 386C113 402 119 418 122 432L96 432C95 400 92 352 89 304Z', '#3f74d1', None),
 ('maria_veste', 'M104 330C111 356 117 380 124 402C127 414 129 424 130 432L118 432C116 414 112 392 106 364Z', '#b8323a', None),
 ('maria_veu', 'M79 250C79 237 97 232 104 244C108 252 106 262 102 269L96 281C89 283 81 279 78 271C76 263 77 256 79 250Z', '#f3efe6', None),
 ('maria_rosto', 'M96 250C100 247 105 250 106 256C107 262 104 267 100 267C97 266 95 262 95 257Z', '#f0cdaa', None),
 ('maria_manga', 'M98 281C104 287 108 294 110 302L117 301C114 292 110 284 104 277Z', '#3f74d1', None),
 ('maria_maos', 'M107 299L115 280C117 276 122 277 122 281L117 302C115 305 109 304 107 299Z', '#efc9a2', None),
 # a manjedoura com o Menino
 ('perna1', 'M121 396L129 396L117 432L109 432Z', '#5e3b1d', None),
 ('perna2', 'M117 396L125 396L135 432L127 432Z', '#6e4522', None),
 ('perna3', 'M171 396L179 396L169 432L161 432Z', '#6e4522', None),
 ('perna4', 'M167 396L175 396L187 432L179 432Z', '#5e3b1d', None),
 ('cocho', 'M113 372L185 372L177 398L121 398Z', '#7a4f28', None),
 ('palha', 'M112 374L117 362L122 369L127 360L133 368L139 359L146 367L152 358L158 367L164 359L170 368L176 360L181 369L186 362L187 374Z', '#e2b54b', None),
 ('menino_aureola', 'M131 334A18 18 0 1 1 130.9 334Z', '#fff3c4', 'aureola'),
 ('menino_faixas', 'M137 346C151 339 168 341 175 351C177 358 171 364 159 365L141 363C136 359 134 352 137 346Z', '#f7f3ea', None),
 ('menino_faixa', 'M150 342L156 341L160 364L154 364Z', '#cfe0f0', None),
 ('menino_faixa2', 'M163 343L168 345L170 362L164 363Z', '#cfe0f0', None),
 ('menino_rosto', 'M131 345A7 7 0 1 1 130.9 345Z', '#f2cfae', None),
]

def gera(saida='vitrais', ncel=96, semente=12):
    rng = np.random.default_rng(semente)
    fora = arco(); dentro = arco(W-20, H-10, 10, 10)
    pecas = []  # (d, cor, cy, k)
    # borda: rubi e âmbar entre o arco de fora e o de dentro
    m = len(fora); cortes = list(range(1, m-2, 3))
    for i in range(len(cortes)-1):
        a, b = cortes[i], cortes[i+1]
        poly = fora[a:b+1]+dentro[a:b+1][::-1]
        cor = '#a3202e' if i % 2 == 0 else '#d9a441'
        pecas.append((P(poly), cor, sum(p[1] for p in poly)/len(poly), None))
    # céu e chão: pedaços de Voronoi dentro do arco de dentro
    xs = rng.uniform(12, W-12, ncel*3); ys = rng.uniform(12, H-12, ncel*3)
    pts = [(x, y) for x, y in zip(xs, ys)][:ncel]
    Pn = np.array(pts)
    V = Voronoi(np.concatenate([Pn, np.c_[-Pn[:, 0], Pn[:, 1]], np.c_[2*W-Pn[:, 0], Pn[:, 1]], np.c_[Pn[:, 0], -Pn[:, 1]], np.c_[Pn[:, 0], 2*H-Pn[:, 1]]]))
    AZUIS = ['#17389a', '#1f47b0', '#24398a', '#2c2f86', '#1a5aa8', '#122d75', '#203f9e']
    CLAROS = ['#3a6fd0', '#5a8ee0', '#4a7fd8']
    CHAO = ['#2d6b3c', '#3c7f45', '#4f6b2a', '#6b4a2a', '#35703f']
    for i in range(len(pts)):
        reg = V.regions[V.point_region[i]]
        if -1 in reg or not reg: continue
        poly = recorta([tuple(V.vertices[v]) for v in reg], dentro)
        if len(poly) < 3: continue
        cx = sum(p[0] for p in poly)/len(poly); cy = sum(p[1] for p in poly)/len(poly)
        dist = math.hypot(cx-ESTRELA[0], cy-ESTRELA[1])
        if cy > 418: cor = CHAO[rng.integers(len(CHAO))]
        elif dist < 62: cor = CLAROS[rng.integers(len(CLAROS))]
        else: cor = AZUIS[rng.integers(len(AZUIS))]
        pecas.append((P(poly), cor, cy, None))
    # estrelinhas
    for (x, y, r) in [(58,150,5),(236,140,5),(88,96,4),(206,92,4),(40,215,4),(252,205,4),(120,182,3.5),(176,178,3.5),(70,62,3),(226,60,3)]:
        pecas.append((P(estrela(x, y, [r*2.0, r*1.1, r*2.0, r*1.1, r*2.0, r*1.1, r*2.0, r*1.1], r*0.45)), '#f4f1e6', y, 'fino'))
    # figuras
    for nome, d, cor, k in FIG:
        import re
        mc = re.match(r'M([\d.]+) ([\d.]+)A([\d.]+)', d)   # círculo: M topo A raio
        cy = float(mc.group(2))+float(mc.group(3)) if mc else float(np.mean([float(v) for v in re.findall(r'[-\d.]+', d)[1::2]]))
        pecas.append((d, cor, cy, k))
    # a estrela de Belém por último (no alto)
    pecas.append((P(estrela(*ESTRELA, [34, 20, 30, 20, 50, 20, 30, 20], 7.5)), '#fbf2cf', ESTRELA[1], 'estrela'))
    pecas.append(('M145 72.5A5.5 5.5 0 1 1 144.9 72.5Z', '#ffffff', ESTRELA[1], 'estrela'))
    out = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-8 -8 {W+16:.0f} {H+16:.0f}" class="nvsvg" aria-hidden="true">',
           f'<path class="vbg" d="{P(fora)}"/><g class="vc">']
    for d, cor, cy, k in pecas:
        y = int(999*(1-min(max(cy, 0), H)/H))
        out.append(f'<path d="{d}" style="--c:{cor}" data-y="{y}"'+(f' data-k="{k}"' if k else '')+'/>')
    out.append(f'</g><path class="vfr" d="{P(fora)}"/><path class="vfr2" d="{P(fora)}"/></svg>')
    os.makedirs(saida, exist_ok=True); p = os.path.join(saida, 'natal.svg')
    open(p, 'w').write(''.join(out))
    return len(pecas), os.path.getsize(p)

if __name__ == '__main__':
    print(gera())
