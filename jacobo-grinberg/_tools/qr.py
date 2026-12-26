# python3 _tools/qr.py: QR del fanzine. Se comprueba leyéndolo.
import segno, zxingcpp, io, os
from PIL import Image
U = 'https://lukoffmon.github.io/WebDesignLKM/jacobo-grinberg/'
q = segno.make(U, error='m', micro=False)
d = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'img', 'qr.svg')
q.save(d, scale=4, border=4, dark='#000', light='#fff', xmldecl=False, svgns=True)
b = io.BytesIO(); q.save(b, kind='png', scale=8, border=4); b.seek(0)
r = zxingcpp.read_barcodes(Image.open(b).convert('RGB')); assert r and r[0].text == U; print('QR bien:', r[0].text)
