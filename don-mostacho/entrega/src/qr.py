"""QR de Don Mostacho: uno por uso; el mensaje de WhatsApp dice de cuál llegó (?q=).
Uso: python3 don-mostacho/entrega/src/qr.py   (requiere: pip install qrcode)
Escribe entrega/qr/<nombre>.svg. Los PNG y el PDF salen de render.cjs."""
from pathlib import Path
import qrcode

BASE = "https://lukoffmon.github.io/WebDesignLKM/don-mostacho/"
QRS = {
    "tarjeta": "tarjeta/?q=qr",   # reverso de la tarjeta de presentación: abre la tarjeta digital
    "espejo": "?q=es#agenda",     # póster junto al espejo: «agenda tu siguiente corte»
    "sticker": "?q=st",           # sticker para la puerta o la caja
    "instagram": "?q=ig",         # enlace de la bio
}
INK = "#151a2c"
OUT = Path(__file__).resolve().parent.parent / "qr"

def svg(url):
    q = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_Q, border=4)
    q.add_data(url); q.make(fit=True)
    m = q.get_matrix(); n = len(m)
    d = "".join(f"M{x} {y}h1v1h-1z" for y, row in enumerate(m) for x, v in enumerate(row) if v)
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {n} {n}" shape-rendering="crispEdges"><rect width="{n}" height="{n}" fill="#fff"/><path fill="{INK}" d="{d}"/></svg>\n'

OUT.mkdir(exist_ok=True)
for name, q in QRS.items():
    (OUT / f"{name}.svg").write_text(svg(BASE + q)); print(name, BASE + q)
