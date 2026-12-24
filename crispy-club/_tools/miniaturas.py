# Guarda img/menu/<id>.webp de cada producto. Uso: python crispy-club/_tools/miniaturas.py <http://servidor/crispy-club/> [parte 0-2]
# Necesita playwright, Pillow y Chrome; el sitio no lo usa.
import sys, io, os, base64
from PIL import Image
from playwright.sync_api import sync_playwright
U = sys.argv[1]; O = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'img', 'menu'); os.makedirs(O, exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', args=['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist']); g = b.new_page(); g.on('pageerror', lambda e: print('ERROR', e)); g.goto(U + '_tools/miniaturas.html'); g.wait_for_function('window.listo'); g.add_script_tag(url=U + 'data.js')
    ids = g.evaluate('Object.keys(CRISPY.item)') + ['boneless-BBQ', 'alitas-Hot']; ids = ids[int(sys.argv[2])::3] if len(sys.argv) > 2 else ids
    for i in ids:
        im = Image.open(io.BytesIO(base64.b64decode(g.evaluate('(i)=>dibuja(i)', i).split(',')[1]))).resize((240, 240), Image.LANCZOS); k = {'purem': .8, 'macm': .8, 'papai': .82, 'ref355': .8, 'ciel': .9, 'pulpy': .84, 'valle': .84}.get(i, 1); f = Image.new('RGBA', (240, 240)); q = im.resize((round(240 * k),) * 2, Image.LANCZOS); f.paste(q, ((240 - q.width) // 2, 240 - q.height - round((1 - k) * 30))); im = f  # el chico se ve más chico
        im.save(os.path.join(O, i + '.webp'), quality=80, alpha_quality=85)
    b.close()
