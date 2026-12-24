"""Redibuja en vector el sello de MK (medido sobre la foto de su tarjeta impresa).
Las letras quedan convertidas a trazo, así el sello no depende de ninguna fuente.
Uso: python3 mk-abogados/tarjeta/_tools/sello.py   (requiere fonttools)
Escribe img/sello.svg; construir.py usa sus piezas para armar las caras y animar la balanza."""
import math, os
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
AQUI = os.path.dirname(os.path.abspath(__file__))
F = '/usr/share/fonts/truetype/liberation/LiberationSerif-%s.ttf'
fuentes = {k: TTFont(F % k) for k in ('Regular', 'Bold')}
n1 = lambda v: ('%.1f' % v).rstrip('0').rstrip('.')

def glifos(texto, peso):
    f = fuentes[peso]; gs = f.getGlyphSet(); cm = f.getBestCmap()
    return [(gs[cm[ord(c)]], gs[cm[ord(c)]].width / f['head'].unitsPerEm) for c in texto], gs, f['head'].unitsPerEm

def arco(texto, radio, tam, angulo, abajo=False, peso='Regular'):
    """Reparte el texto en `angulo` grados, centrado arriba (o abajo, leyendo de izquierda a derecha)."""
    g, gs, em = glifos(texto, peso)
    total = math.radians(angulo) * radio
    esp = (total - sum(w for _, w in g) * tam) / (len(g) - 1)
    s, d = -total / 2, ''
    for gl, w in g:
        a = (s + w * tam / 2) / radio
        k = tam / em
        if abajo: x, y, r = math.sin(a) * radio, math.cos(a) * radio, -a
        else: x, y, r = math.sin(a) * radio, -math.cos(a) * radio, a
        c, q = math.cos(r), math.sin(r)
        ox, oy = x - c * w * tam / 2, y - q * w * tam / 2
        p = SVGPathPen(gs, n1)
        gl.draw(TransformPen(p, (c * k, q * k, q * k, -c * k, ox, oy)))
        d += p.getCommands()
        s += w * tam + esp
    return d

def recta(texto, cx, base, tam, esp=0, peso='Bold'):
    g, gs, em = glifos(texto, peso); k = tam / em
    x = cx - (sum(w for _, w in g) * tam + esp * (len(g) - 1)) / 2; d = ''
    for gl, w in g:
        p = SVGPathPen(gs, n1); gl.draw(TransformPen(p, (k, 0, 0, -k, x, base))); d += p.getCommands(); x += w * tam + esp
    return d

a72 = lambda r, y: math.sqrt(r * r - y * y)
def aro(r, y):  # aro interior partido por las barras de EST. y 2002
    x = a72(r, y)
    return f'M{-x:.1f} {-y}A{r} {r} 0 0 1 {x:.1f} {-y}M{-x:.1f} {y}A{r} {r} 0 0 0 {x:.1f} {y}'

P = {
    'aros': f'<circle r="556" fill="none" stroke="currentColor" stroke-width="28"/><path fill="none" stroke="currentColor" stroke-width="27" d="{aro(400, 72)}"/>',
    'barras': '<path d="M-548-86H-321V-59H-548zM548-86H321V-59H548zM-548 58H-321V82L-384 128-404 82H-548zM548 58H321V82L384 128 404 82H548z"/>',
    'texto': f'<path d="{arco("INTELIGENCIA JURÍDICA", 450, 84, 133)}{arco("ESTRATEGIA JURÍDICA", 506, 84, 119, True)}{recta("EST.", -432, 27, 80, 3)}{recta("2002", 432, 27, 80, 3)}"/>',
    'escudo': '<path fill="none" stroke="currentColor" stroke-width="17" stroke-linejoin="miter" d="M0-354C-10-345-22-341-35-343-37-314-22-292 0-280 22-292 37-314 35-343 22-341 10-345 0-354z"/>',
    'mk': '<path d="M-243-284L-50-134V-54L-180-150V139H-243zM36-141L239-290V4L175-46V-151L93-91 239 24V139H175V75L36-35V222C40 236 60 240 118 247Q130 249 130 258V270H-130V258Q-130 249-118 247C-60 240-40 236-36 222V-267H36z"/>',
    'nudo': '<path fill="none" stroke="currentColor" stroke-width="13" d="M-36 288-7 323-37 357M-3 288 36 325-5 358M37 288-7 323 31 358"/>',
}
# Cada platillo cuelga de su propio eje; la pata de la letra lo tapa con una máscara para dejar el hueco original
EJE = (209, -46)
P['platillo'] = '<path d="M-102 200H102C102 256 58 292 0 292S-102 256-102 200z"/><path fill="none" stroke="currentColor" stroke-width="15" d="M-20 40-93 188M20 40 93 188"/>'

def svg(balanza_id=False, m='mkm', solo_mk=False):
    ex, ey = EJE
    plat = ''.join(f'<g transform="translate({s*ex} {ey})">{"<g class=%splatillo%s>" % (chr(34), chr(34)) if balanza_id else "<g>"}{P["platillo"]}</g></g>' for s in (-1, 1))
    mask = f'<mask id="{m}" maskUnits="userSpaceOnUse" x="-400" y="-400" width="800" height="800"><rect x="-400" y="-400" width="800" height="800" fill="#fff"/><path fill="#000" d="M-259-60H-164V152H-259zM159-60H255V152H159z"/></mask>'
    if solo_mk: return mask + P['escudo'] + f'<g mask="url(#{m})">{plat}</g>' + P['mk']
    return mask + P['aros'] + P['barras'] + P['texto'] + P['escudo'] + f'<g mask="url(#{m})">{plat}</g>' + P['mk'] + P['nudo']

if __name__ == '__main__':
    open(f'{AQUI}/../img/sello.svg', 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-572 -572 1144 1144" width="1144" height="1144" color="#f1e8dc" fill="currentColor">{svg()}</svg>\n')
    print('sello.svg', os.path.getsize(f'{AQUI}/../img/sello.svg'))
