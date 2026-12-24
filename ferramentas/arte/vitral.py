# Recorte aceso do vitral dos fundamentos para o cartão de atalho (arte/m/vitral.webp). Uso: python3 ferramentas/arte/vitral.py
import asyncio,os
from playwright.async_api import async_playwright
from PIL import Image
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..')
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome');g=await b.new_page(viewport={'width':900,'height':2000})
    await g.set_content('<style>body{margin:0;background:#0b0908}.vbg{fill:#0b0908}.vc path{fill:var(--c);stroke:#120e0b;stroke-width:1.6;stroke-linejoin:round}.vsh{mix-blend-mode:soft-light}.vfr{fill:none;stroke:#2b241d;stroke-width:9}.vfr2{fill:none;stroke:#c9a85a;stroke-width:1.2;stroke-opacity:.7}</style>'+open(R+'/vitrais/fund.svg').read());await g.wait_for_timeout(400);await g.screenshot(path='/tmp/vitral.png');await b.close()
  i=Image.open('/tmp/vitral.png').convert('RGB');i.crop((50,900,850,1433)).resize((720,480),Image.LANCZOS).save(R+'/arte/m/vitral.webp',quality=70,method=6)
asyncio.run(m())
