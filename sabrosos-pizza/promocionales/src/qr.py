"""Genera los QR del kit y los pone en los impresos (cartel, menú pág. 2, historia).

Uso: python3 sabrosos-pizza/promocionales/src/qr.py   (requiere: pip install qrcode pillow zxing-cpp)
Cada QR lleva un código corto (?q=...) para que el sitio sepa de dónde llegó el cliente.
"""
from pathlib import Path

import qrcode
import zxingcpp
from PIL import Image

BASE = "https://lukoffmon.github.io/WebDesignLKM/sabrosos-pizza/"
WA = "https://wa.me/524499602200?text=Hola%20Sabrosos%20Pizza%2C%20quiero%20hacer%20un%20pedido"
ROOT = Path(__file__).resolve().parents[2]
INK = (30, 16, 12)
# pieza -> código corto. c = cartel de mostrador, m = menú impreso, ig = historia, s = stickers, t = tarjeta de mesa
PIECES = {"cartel-mostrador-carta": "c", "menu-impreso-carta-pagina-2": "m", "historia-arma-tu-pizza": "ig"}
OLD = "https://claude.ai/artifact/"


def matrix(data):
    q = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M, border=0)
    q.add_data(data)
    q.make(fit=True)
    return q.get_matrix()


def png(data, path, px=1200, border=4):
    m = matrix(data)
    n = len(m) + 2 * border
    im = Image.new("RGB", (n, n), "white")
    for y, row in enumerate(m):
        for x, v in enumerate(row):
            if v:
                im.putpixel((x + border, y + border), INK)
    im.resize((px, px), Image.NEAREST).save(path)


def patch(name, data):
    """Reemplaza el QR viejo (claude.ai) por uno nuevo del mismo tamaño y en el mismo lugar."""
    p = ROOT / "kit" / "assets" / f"{name}.png"
    im = Image.open(p).convert("RGB")
    hits = [r for r in zxingcpp.read_barcodes(im) if r.text.startswith(OLD) or r.text.startswith(BASE)]
    if not hits:
        return print("sin QR que cambiar:", name)
    pos = hits[0].position
    xs = [pos.top_left.x, pos.top_right.x, pos.bottom_left.x, pos.bottom_right.x]
    ys = [pos.top_left.y, pos.top_right.y, pos.bottom_left.y, pos.bottom_right.y]
    x0, y0, size = min(xs), min(ys), max(max(xs) - min(xs), max(ys) - min(ys)) + 1
    m = matrix(data)
    q = Image.new("RGB", (len(m), len(m)), "white")
    for y, row in enumerate(m):
        for x, v in enumerate(row):
            if v:
                q.putpixel((x, y), INK)
    im.paste(Image.new("RGB", (size, size), "white"), (x0, y0))
    im.paste(q.resize((size, size), Image.NEAREST), (x0, y0))
    im.save(p, optimize=True)
    print("QR nuevo en", name, "->", data, f"({len(m)} módulos)")


if __name__ == "__main__":
    out = ROOT / "promocionales" / "qr"
    out.mkdir(parents=True, exist_ok=True)
    for name, code in PIECES.items():
        patch(name, f"{BASE}?q={code}")
    png(f"{BASE}?q=s", out / "menu-sticker.png")
    png(f"{BASE}?q=t", out / "menu-mesa.png")
    png(f"{BASE}?q=c", out / "menu-mostrador.png")
    png(WA, out / "whatsapp.png")
