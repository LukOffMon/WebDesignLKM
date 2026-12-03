"""QR personalizados de El Yuca: uno por uso, cada uno abre el sitio con su bienvenida.

Uso: python3 el-yuca/entrega/src/qr.py      (requiere: pip install qrcode)
Escribe entrega/qr/<nombre>.svg. Los PNG para imprenta salen de render.js.
"""
from pathlib import Path
import qrcode

BASE = "https://lukoffmon.github.io/WebDesignLKM/el-yuca/"
QRS = {  # códigos cortos: la URL cabe en un QR versión 6, sin patrón de alineación bajo el logo
    "mesa-centro": "?t=mc",   # tarjeta de mesa, sucursal Centro
    "mesa-norte": "?t=mn",    # tarjeta de mesa, sucursal Norte
    "mostrador": "?t=mo",     # póster de la caja: promo del día
    "llevar": "?t=ll",        # tarjeta en la bolsa: pedir otra vez / por kilo
    "sticker": "?t=st",       # stickers sueltos
    "ig": "?t=ig",            # enlace de la bio de Instagram
}
INK, EYE, DOT = "#9e0f47", "#c8175d", "#f6c445"
OUT = Path(__file__).resolve().parent.parent / "qr"


def svg_for(url):
    q = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_H, border=0)
    q.add_data(url); q.make(fit=True)
    assert q.version <= 6, (url, q.version)
    m = q.get_matrix(); n = len(m); pad = 4; W = n + pad * 2
    c = n / 2; hole = round(n * 0.2) | 1  # espacio para el logo (H tolera 30 %)
    lo, hi = c - hole / 2, c + hole / 2
    def finder(x, y): return (x < 7 and y < 7) or (x >= n - 7 and y < 7) or (x < 7 and y >= n - 7)
    parts = []  # tramos horizontales que se enciman un poco: sin rendijas al rasterizar
    def skip(x, y): return (lo - .5 <= x + .5 <= hi + .5 and lo - .5 <= y + .5 <= hi + .5)
    for y, row in enumerate(m):
        x = 0
        while x < n:
            if row[x] and not skip(x, y):
                x0 = x
                while x < n and row[x] and not skip(x, y):
                    x += 1
                parts.append(f'M{x0+pad-.03:.2f} {y+pad-.03:.2f}h{x-x0+.06:.2f}v1.06h-{x-x0+.06:.2f}z')
            else:
                x += 1
    eyes = ""
    for fx, fy in ((0, 0), (n - 7, 0), (0, n - 7)):
        X, Y = fx + pad, fy + pad
        eyes += f'<rect x="{X+2}" y="{Y+2}" width="3" height="3" fill="{EYE}"/>'  # ojos estándar, centro en rosa
    L = hi - lo + 1; lx = lo + pad - .5; s = L / 120
    logo = (f'<g transform="translate({lx} {lx}) scale({s})"><rect width="120" height="120" rx="22" fill="{EYE}"/>'
            f'<g fill="#fff" font-family="Lilita One,Arial Black,Arial,sans-serif" font-weight="900" font-size="46" text-anchor="middle">'
            f'<text x="60" y="56">YU</text><text x="60" y="100">CA</text></g></g>')
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {W}">'
            f'<rect width="{W}" height="{W}" rx="{W*.06:.2f}" fill="#fff"/><path fill="{INK}" d="{"".join(parts)}"/>{eyes}{logo}</svg>')


if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    for name, qs in QRS.items():
        (OUT / f"{name}.svg").write_text(svg_for(BASE + qs), encoding="utf-8")
        print(name, BASE + qs)
