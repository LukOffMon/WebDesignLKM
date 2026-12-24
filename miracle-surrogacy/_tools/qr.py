"""Dibuja img/qr-card.svg (código de la tarjeta, con el símbolo al centro) y mete la foto en card/miracle.vcf.
Uso: python3 miracle-surrogacy/_tools/qr.py   (requiere segno y pillow)"""
import base64, io, os, re, segno
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
URL = 'https://lukoffmon.github.io/WebDesignLKM/miracle-surrogacy/card/'
m = [list(f) for f in segno.make(URL, error='q', boost_error=False).matrix]
n, q, u = len(m), 4, 10
T = (n + 2 * q) * u
# Las tres esquinas van rectas a propósito: redondeadas, algunos lectores no las reconocen
ojos = [(0, 0), (n - 7, 0), (0, n - 7)]
en_ojo = lambda x, y: any(a <= x < a + 7 and b <= y < b + 7 for a, b in ojos)
hueco = 7
c0 = (n - hueco) // 2
centro = lambda x, y: c0 <= x < c0 + hueco and c0 <= y < c0 + hueco
d = []
lleno = lambda x, y: 0 <= x < n and 0 <= y < n and m[y][x] and not en_ojo(x, y) and not centro(x, y)
for y in range(n):
    for x in range(n):  # módulos completos: solo se redondean las esquinas que quedan al aire, para que cualquier cámara lo lea
        if not lleno(x, y): continue
        a, b, c, e = lleno(x, y - 1), lleno(x + 1, y), lleno(x, y + 1), lleno(x - 1, y)
        r = [0 if a or e else 4, 0 if a or b else 4, 0 if c or b else 4, 0 if c or e else 4]
        X, Y = (x + q) * u, (y + q) * u
        k = lambda v, f: f if v else ''
        d.append(f'M{X+r[0]} {Y}H{X+10-r[1]}' + k(r[1], 'q4 0 4 4') + f'V{Y+10-r[2]}' + k(r[2], 'q0 4-4 4') + f'H{X+r[3]}' + k(r[3], 'q-4 0-4-4') + f'V{Y+r[0]}' + k(r[0], 'q0-4 4-4') + 'z')
s = Image.open(f'{R}/img/icon-180.png').convert('RGBA')
b = io.BytesIO(); s.save(b, 'WEBP', quality=90)
o = ''.join(f'<rect x="{(a+q)*u+5}" y="{(b_+q)*u+5}" width="60" height="60" fill="none" stroke="#1f1f9a" stroke-width="10"/><rect x="{(a+q)*u+20}" y="{(b_+q)*u+20}" width="30" height="30" fill="#a80059"/>' for a, b_ in ojos)
l = (c0 + q) * u + 3
open(f'{R}/img/qr-card.svg', 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {T} {T}" width="{T}" height="{T}"><rect width="{T}" height="{T}" rx="24" fill="#fff"/><path fill="#1f1f9a" d="{"".join(d)}"/>{o}<image x="{l}" y="{l}" width="{hueco*u-6}" height="{hueco*u-6}" href="data:image/webp;base64,{base64.b64encode(b.getvalue()).decode()}"/></svg>')
k = Image.new('RGB', (256, 256), 'white'); s2 = s.resize((230, 230), Image.LANCZOS); k.paste(s2, (13, 13), s2)
b = io.BytesIO(); k.save(b, 'JPEG', quality=85)
v = open(f'{R}/card/miracle.vcf', newline='').read()
v = re.sub(r'PHOTO.*?\r\n(?: .*?\r\n)*', '', v)
f = 'PHOTO;ENCODING=b;TYPE=JPEG:' + base64.b64encode(b.getvalue()).decode()
f = '\r\n '.join([f[:75]] + [f[i:i + 74] for i in range(75, len(f), 74)])
open(f'{R}/card/miracle.vcf', 'w', newline='').write(v.replace('END:VCARD', f + '\r\nEND:VCARD'))
print('QR', n, 'módulos')
