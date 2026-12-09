"""Genera los QR (SVG) de AutosDeluxe y confirma que cada uno se lee y lleva a donde debe.

Uso: python3 alan-kibsaim/promocionales/src/qr.py   (requiere: pip install qrcode pillow zxing-cpp)
Cada QR del sitio lleva ?o=... para que el mensaje de WhatsApp diga de dónde llegó el cliente.
"""
from pathlib import Path
from urllib.parse import quote

import qrcode
import zxingcpp
from PIL import Image, ImageDraw

BASE = "https://lukoffmon.github.io/WebDesignLKM/alan-kibsaim/"
WA = "https://wa.me/524492035530?text=" + quote("Hola Alan, vi tu publicidad de AutosDeluxe y quiero información de un auto.")
WA_VENDE = "https://wa.me/524492035530?text=" + quote("Hola Alan, quiero vender o dejar a consignación mi auto. Te mando datos y fotos.")
QR = {
    "sitio-cartel": BASE + "?o=p",
    "sitio-volante": BASE + "?o=v",
    "sitio-sticker": BASE + "?o=s",
    "parabrisas": BASE + "?o=pb",
    "tarjeta": BASE + "tarjeta/?o=t",
    "whatsapp": WA,
    "whatsapp-vende": WA_VENDE,
}
OUT = Path(__file__).resolve().parents[1] / "qr"


def matrix(data):
    q = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M, border=0)
    q.add_data(data)
    q.make(fit=True)
    return q.get_matrix()


def svg(m, border=2, ink="#0b0c0e"):
    n = len(m) + 2 * border
    d = "".join(f"M{x + border},{y + border}h1v1h-1z" for y, row in enumerate(m) for x, v in enumerate(row) if v)
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {n} {n}" shape-rendering="crispEdges"><rect width="{n}" height="{n}" fill="#fff"/><path d="{d}" fill="{ink}"/></svg>\n'


def check(m, data):
    s, b = 10, 4
    n = len(m) + 2 * b
    img = Image.new("L", (n * s, n * s), 255)
    dr = ImageDraw.Draw(img)
    for y, row in enumerate(m):
        for x, v in enumerate(row):
            if v:
                dr.rectangle([(x + b) * s, (y + b) * s, (x + b + 1) * s - 1, (y + b + 1) * s - 1], fill=0)
    got = zxingcpp.read_barcodes(img)
    assert got and got[0].text == data, (data, got and got[0].text)


OUT.mkdir(exist_ok=True)
for name, data in QR.items():
    m = matrix(data)
    check(m, data)
    (OUT / f"{name}.svg").write_text(svg(m))
    print(f"ok  {name:15} {data}")
