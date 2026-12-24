"""Arma la tarjeta de Markos T. Macías Ponce: frente, reverso, QR, vCard y el frente dentro de index.html.
Todo el texto de las caras sale convertido a trazo: se ve e imprime igual en cualquier lado.
Uso: python3 mk-abogados/tarjeta/_tools/construir.py  (requiere fonttools, brotli, uharfbuzz, segno, pillow)
Medidas: 90 x 50 mm a 20 unidades por mm (1800 x 1000), con 3 mm de sangrado (60 unidades)."""
import base64, io, math, os, re
import segno, uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
import sello
AQUI = os.path.dirname(os.path.abspath(__file__)); R = os.path.dirname(AQUI)
URL = 'https://lukoffmon.github.io/WebDesignLKM/mk-abogados/tarjeta/'
SITIO = 'https://lukoffmon.github.io/WebDesignLKM/mk-abogados/'
HUESO, GRAFITO, TINTA = '#f1e8dc', '#262220', '#231f1d'
FIRMA = open(f'{AQUI}/firma.txt').read()
n1 = lambda v: ('%.1f' % v).rstrip('0').rstrip('.')

_f = {}
def fuente(p):
    if p not in _f:
        t = TTFont(f'{R}/fonts/besley-latin-{p}-normal.woff2'); t.flavor = None
        b = io.BytesIO(); t.save(b); _f[p] = (t, hb.Font(hb.Face(b.getvalue())))
    return _f[p]

def texto(s, x, y, tam, peso=400, esp=0, ancla='i'):
    t, h = fuente(peso); em = t['head'].unitsPerEm; k = tam / em; gs = t.getGlyphSet(); orden = t.getGlyphOrder()
    buf = hb.Buffer(); buf.add_str(s); buf.guess_segment_properties(); hb.shape(h, buf, {'kern': True, 'lnum': True})
    ancho = sum(p.x_advance for p in buf.glyph_positions) * k + esp * (len(buf.glyph_infos) - 1)
    x -= {'i': 0, 'm': ancho / 2, 'f': ancho}[ancla]; d = ''
    for i, p in zip(buf.glyph_infos, buf.glyph_positions):
        pen = SVGPathPen(gs, n1); gs[orden[i.codepoint]].draw(TransformPen(pen, (k, 0, 0, -k, x + p.x_offset * k, y))); d += pen.getCommands()
        x += p.x_advance * k + esp
    return d

def rayas_frente():
    """Las líneas finas de la esquina de su tarjeta, en las dos esquinas opuestas."""
    d = ''
    for i in range(26):
        y1 = 24 + i * 20                      # donde nace en la orilla izquierda
        ancho = 760 - 13 * abs(i - 14) ** 1.25 - i * 9  # el borde libre dibuja una curva, como en la original
        x2 = min((y1 + 60) / .62 - 60, ancho * (y1 + 60) / 560 + 40)
        d += f'M-60 {n1(y1)}L{n1(x2)} {n1(y1 - (x2 + 60) * .62)}'
    return d

def ondas(x0, x1, y0, y1, paso=21):
    """Guilloché del reverso: líneas inclinadas con una onda larga."""
    d = ''; c = y0 - 900
    while c < y1 + 900:
        pts = []
        for j in range(0, 13):
            x = x0 + (x1 - x0) * j / 12
            pts.append((x, c + x * .42 + 34 * math.sin(x / 330 + c / 210)))
        if any(y0 <= p[1] <= y1 for p in pts):
            d += f'M{n1(pts[0][0])} {n1(pts[0][1])}'
            for a, b in zip(pts, pts[1:]):  # suaviza con cuadráticas por punto medio
                d += f'Q{n1(a[0])} {n1(a[1])} {n1((a[0]+b[0])/2)} {n1((a[1]+b[1])/2)}'
        c += paso
    return d

def marca(x, y, r, color, m, animada=False, extra=''):
    return f'<g transform="translate({x} {y}) scale({r/570:.4f})" color="{color}" fill="{color}"{extra}>{sello.svg(animada, m)}</g>'

DEFS = f'''<linearGradient id="gf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#35302c"/><stop offset=".55" stop-color="{GRAFITO}"/><stop offset="1" stop-color="#1c1917"/></linearGradient>'''

def frente(animada=False):
    r = rayas_frente()
    lineas = f'<g fill="none" stroke="{HUESO}" stroke-width="2" opacity=".26"><path d="{r}"/><path d="{r}" transform="translate(1800 1000) rotate(180)"/></g>'
    firma = f'<g{" class=%sfirma%s" % (chr(34), chr(34)) if animada else ""} transform="translate(430 742) scale(.783)" fill="{HUESO}"><path d="{FIRMA}"/></g>'
    return f'<defs>{DEFS}</defs><rect x="-60" y="-60" width="1920" height="1120" fill="url(#gf)"/>{lineas}{marca(900, 384, 262, HUESO, "mf", animada)}{firma}'

def qr(x, y, lado, tinta=TINTA):
    m = [list(f) for f in segno.make(URL, error='h', boost_error=False).matrix]; n = len(m); u = lado / n
    ojos = [(0, 0), (n - 7, 0), (0, n - 7)]; h = 11; c0 = (n - h) // 2
    ok = lambda a, b: 0 <= a < n and 0 <= b < n and m[b][a] and not any(p <= a < p + 7 and q <= b < q + 7 for p, q in ojos) and not (c0 <= a < c0 + h and c0 <= b < c0 + h)
    d = ''
    for b in range(n):
        a = 0
        while a < n:  # tramos horizontales: menos trazos y sin rendijas al imprimir
            if ok(a, b):
                e = a
                while ok(e, b): e += 1
                d += f'M{n1(x+a*u)} {n1(y+b*u)}h{(e-a)*u:.2f}v{u:.2f}h{-(e-a)*u:.2f}z'
                a = e
            else: a += 1
    for p, q in ojos:
        X, Y = x + p * u, y + q * u
        d += f'M{X:.2f} {Y:.2f}h{7*u:.2f}v{7*u:.2f}h{-7*u:.2f}zM{X+u:.2f} {Y+u:.2f}v{5*u:.2f}h{5*u:.2f}v{-5*u:.2f}zM{X+2*u:.2f} {Y+2*u:.2f}h{3*u:.2f}v{3*u:.2f}h{-3*u:.2f}z'
    c = x + lado / 2, y + lado / 2
    # al centro va solo la MK con su balanza: el sello completo no se leería a este tamaño
    k = (h * u / 2 - u * .9) / 312
    return f'<path fill="{tinta}" d="{d}"/><g transform="translate({c[0]} {c[1]}) scale({k:.4f})" fill="{tinta}" color="{tinta}">{sello.svg(False, "mq", solo_mk=True)}</g>', n

def reverso():
    t = lambda *a, **k: f'<path d="{texto(*a, **k)}"/>'
    X = 110
    datos = [('Celular', '449 415 9466'), ('Oficina', '449 536 1752'), ('Correo', 'mk.firmadeabogados@hotmail.com')]
    s = f'<defs>{DEFS}<clipPath id="cr"><path d="M1860-60V1060H1330C1180 760 1150 330 1262-60z"/></clipPath></defs><rect x="-60" y="-60" width="1920" height="1120" fill="{HUESO}"/>'
    s += f'<path fill="none" stroke="#8d7f70" stroke-width="1.6" opacity=".3" d="{ondas(-60, 1400, -60, 1060)}"/>'
    s += marca(640, 560, 400, '#b9aa98', 'mw', extra=' opacity=".2"')
    s += f'<g clip-path="url(#cr)"><rect x="1100" y="-60" width="760" height="1120" fill="url(#gf)"/></g>'
    s += f'<g fill="{TINTA}">' + t('C. Dr.', X, 158, 36, 500) + t('Markos T. Macías Ponce', X, 236, 78, 700, -.6) + t('Director · MK Firma de Abogados', X, 298, 34, 400)
    s += f'<rect x="{X}" y="352" width="96" height="5"/>'
    y = 446
    for a, b in datos:
        s += t(a, X, y, 32, 400) + t(b, X + 180, y, 38 if a != 'Correo' else 36, 700 if a != 'Correo' else 500); y += 68
    s += t('Despacho', X, y, 32, 400)
    for l in ('Ricardo Flores Magón 76, Col. El Calvario', 'Arroyo Hondo, C.P. 20920', 'Jesús María, Aguascalientes'):
        s += t(l, X + 180, y, 34, 500); y += 50
    s += t('Céd. Prof. 4104522', X, 900, 36, 700) + '</g>'
    q, _ = qr(1332, 288, 348)
    s += f'<rect x="1290" y="246" width="432" height="432" rx="26" fill="{HUESO}"/>' + q
    s += f'<g fill="{HUESO}">' + t('Escanee para guardar', 1506, 752, 32, 500, 0, 'm') + t('el contacto y ver el sitio', 1506, 796, 32, 500, 0, 'm') + '</g>'
    return s

def envolver(c, sangrado=False):
    v = '-60 -60 1920 1120' if sangrado else '0 0 1800 1000'
    w, h = (96, 56) if sangrado else (90, 50)
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{v}" width="{w}mm" height="{h}mm">{c}</svg>\n'

def guardar(p, s): open(f'{R}/{p}', 'w', newline='').write(s); print(p, len(s))

if __name__ == '__main__':
    os.makedirs(f'{R}/entrega', exist_ok=True)
    guardar('img/frente.svg', envolver(frente())); guardar('img/reverso.svg', envolver(reverso()))
    guardar('entrega/frente-sangrado.svg', envolver(frente(), True)); guardar('entrega/reverso-sangrado.svg', envolver(reverso(), True))
    q, n = qr(40, 40, 920)
    guardar('img/qr.svg', f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-60 -60 1120 1120" width="1120" height="1120"><rect x="-60" y="-60" width="1120" height="1120" fill="#fff"/>{q}</svg>\n'); print('QR', n, 'módulos')
    p = f'{R}/index.html'
    if os.path.exists(p):
        h = open(p).read()
        h = re.sub(r'<!--frente-->.*?<!--/frente-->', lambda _: f'<!--frente--><svg class="arte" viewBox="0 0 1800 1000" aria-hidden="true">{frente(True)}</svg><!--/frente-->', h, flags=re.S)
        ex, ey = sello.EJE
        carga = (f'<g id="cAros"><g>{sello.P["aros"]}{sello.P["barras"]}{sello.P["texto"]}</g></g>'
                 f'<defs><clipPath id="cMk"><rect id="cMkR" x="-36" y="-400" width="72" height="800"/></clipPath><clipPath id="cCol"><rect id="cColR" x="-140" y="-400" width="280" height="800"/></clipPath></defs>'
                 f'<g id="cFiel">{sello.P["escudo"]}</g><g clip-path="url(#cCol)"><path d="M-36-267H36V222C40 236 60 240 118 247Q130 249 130 258V270H-130V258Q-130 249-118 247C-60 240-40 236-36 222z"/></g>'
                 f'<g id="cBrazo"><path d="M-222-212Q0-236 222-212V-203Q0-222-222-203z"/></g>'
                 + ''.join(f'<g id="cP{i}"><path id="cH{i}" fill="none" stroke="currentColor" stroke-width="5"/><g>{sello.P["platillo"]}</g></g>' for i in (0, 1))
                 + f'<g clip-path="url(#cMk)">{sello.P["mk"]}</g><g id="cNudo">{sello.P["nudo"]}</g>')
        h = re.sub(r'<!--carga-->.*?<!--/carga-->', lambda _: f'<!--carga--><svg id="cSello" viewBox="-572 -572 1144 1144" aria-hidden="true">{carga}</svg><!--/carga-->', h, flags=re.S)
        open(p, 'w').write(h)
    v = ['BEGIN:VCARD', 'VERSION:3.0', 'N;CHARSET=UTF-8:Macías Ponce;Markos;Tiberio;C. Dr.;', 'FN;CHARSET=UTF-8:Markos Tiberio Macías Ponce',
         'ORG;CHARSET=UTF-8:MK Firma de Abogados', 'TITLE;CHARSET=UTF-8:Abogado · Director', 'TEL;TYPE=CELL,VOICE,PREF:+524494159466', 'TEL;TYPE=WORK,VOICE:+524495361752',
         'EMAIL;TYPE=WORK,INTERNET:mk.firmadeabogados@hotmail.com',
         'ADR;TYPE=WORK;CHARSET=UTF-8:;;Ricardo Flores Magón 76\\, Col. El Calvario\\, Arroyo Hondo;Jesús María;Aguascalientes;20920;México',
         f'URL;TYPE=WORK:{SITIO}', f'URL:{URL}', 'NOTE;CHARSET=UTF-8:Céd. Prof. 4104522']
    foto = f'{R}/img/icono-512.png'
    if os.path.exists(foto):
        from PIL import Image
        b = io.BytesIO(); Image.open(foto).convert('RGB').resize((320, 320), Image.LANCZOS).save(b, 'JPEG', quality=86)
        f = 'PHOTO;ENCODING=b;TYPE=JPEG:' + base64.b64encode(b.getvalue()).decode()
        v.append('\r\n '.join([f[:75]] + [f[i:i + 74] for i in range(75, len(f), 74)]))
    guardar('markos-macias.vcf', '\r\n'.join(v + ['END:VCARD', '']))
