"""QR de Station Car Wash: uno por lugar; el mensaje de WhatsApp anota de cuál llegó (?q=).
Uso: python3 station-car-wash/entrega/src/qr.py   (requiere: pip install qrcode)
Escribe entrega/qr/<nombre>.svg. Los PNG y el PDF salen de render.cjs."""
from pathlib import Path
import qrcode

BASE = "https://lukoffmon.github.io/WebDesignLKM/station-car-wash/"
# mesa: abre «Ya estoy aquí» (pide ubicación, Wi-Fi y paquete); caja: precios; espejo: reservar la próxima vez
QRS = {"mesa": "?q=me#aqui", "caja": "?q=ca#precios", "espejo": "?q=es#reservar"}
INK = "#0a1630"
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
