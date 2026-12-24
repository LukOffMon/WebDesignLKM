"""Dibuja el logo de Doña Chayo como trazos (sin depender de la fuente): img/logo.svg y logo-trazos.json.
Uso: python3 _tools/logo.py <sansita-latin-900-italic.woff2>   (pip install fonttools brotli)"""
import sys, json, pathlib
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
raiz = pathlib.Path(__file__).resolve().parent.parent
f = TTFont(sys.argv[1]); gs = f.getGlyphSet(); cm = f.getBestCmap()
def texto(t, x, y, s, tr=0):
    p = SVGPathPen(gs, ntos=lambda v: f"{v:.1f}".rstrip("0").rstrip(".")); pos = {}
    for i, c in enumerate(t):
        g = gs[cm[ord(c)]]; g.draw(TransformPen(p, (s, 0, 0, -s, x, y)))
        b = BoundsPen(gs); g.draw(b); pos[i] = (x + b.bounds[0]*s, x + b.bounds[2]*s, y - b.bounds[3]*s)
        x += g.width*s + tr
    return p.getCommands(), pos, x
k = 0.13
a, pa, xa = texto("Dona", 6, 124, k)          # la tilde es una flauta, se dibuja aparte
b, pb, xb = texto("Chayo", 36, 226, k)
x0, x1, y = pa[2]; cx = (x0+x1)/2 + 5
T = "M-42 6C-28-10-12-8 0 0S28 9 42-6"
fl = (f'<g transform="translate({cx:.1f} {y-26:.1f}) rotate(-6)" fill="none" stroke-linecap="round" stroke-linejoin="round">'
      f'<path d="{T}" stroke="#A8480A" stroke-width="23"/><path d="{T}" stroke="#FFB52E" stroke-width="16"/>'
      '<path d="M-36-2l8 8 5-14 8 14 6-13 8 15 6-11 8 13 6-13 7 11 7-15" stroke="#fff" stroke-width="3.6"/></g>')
w, h = round(max(xa, xb)+6), 264
json.dump({"w": w, "h": h, "letras": a+b, "flauta": fl}, open(raiz/"_tools/logo-trazos.json", "w"))
def svg(c): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" role="img" aria-label="Doña Chayo"><path fill="{c}" d="{a+b}"/>{fl}</svg>\n'
(raiz/"img/logo.svg").write_text(svg("#14283A")); (raiz/"img/logo-blanco.svg").write_text(svg("#fff"))
# Ícono: la ñ sobre el plato de melamina
n, pn, _ = texto("n", 0, 0, 0.125); x0, x1, y = pn[0]
def icono(r): return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><rect width="128" height="128" rx="{r}" fill="#0B7C92"/>'
  '<circle cx="64" cy="64" r="56" fill="#A9C828"/><circle cx="64" cy="64" r="54" fill="#C3DE45"/><circle cx="64" cy="64" r="43" fill="#D8EE6B"/>'
  f'<path fill="#14283A" transform="translate({64-(x0+x1)/2:.1f} 100)" d="{n}"/><g transform="translate(-{0} 0)">{fl.replace(fl[fl.index("translate("):fl.index(")")+1], "translate(65 34) scale(.86)")}</g></svg>\n')
(raiz/"img/icono.svg").write_text(icono(28)); (raiz/"img/icono-lleno.svg").write_text(icono(0))
print(w, h)
