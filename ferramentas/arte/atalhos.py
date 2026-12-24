# Recorta as pinturas de arte/ para os cartões de atalho (arte/m/*.webp). Uso: python3 ferramentas/arte/atalhos.py
# (nome, pintura de origem, centro do recorte em % da largura e da altura, zoom)
from PIL import Image
import os
L=[('angelus','x_angelus',52,48,1.25),('emaus','x_emaus',50,42,1.15),('mar','x_tempestade',42,42,1.1),('prodigo','x_prodigo',36,40,1.35),('jeronimo','x_jeronimo',50,57,1.5),
('g','g1',70,50,1.12),('l','l3',63,30,1.2),('d','d4',45,24,1.05),('r','r5',50,42,1.05),('via','v7',55,62,1.05),('pentecostes','r3',50,33,1.0),('ceia','l5',50,40,1.15),('cruz','d5',50,28,1.0),('jose','g5',78,42,1.35),('visita','g2',55,40,1.0)]
W,H=720,480
b=os.path.join(os.path.dirname(__file__),'..','..','arte')
for n,o,cx,cy,z in L:
    i=Image.open(f'{b}/{o}.webp').convert('RGB');w,h=i.size;cw=min(w,h*W/H)/z;ch=cw*H/W
    x=min(max(w*cx/100-cw/2,0),w-cw);y=min(max(h*cy/100-ch/2,0),h-ch)
    i.crop((round(x),round(y),round(x+cw),round(y+ch))).resize((W,H),Image.LANCZOS).save(f'{b}/m/{n}.webp',quality=68,method=6)
