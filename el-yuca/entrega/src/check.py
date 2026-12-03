"""Lee cada QR del kit (PNG y dentro de las tarjetas) y confirma que abre la dirección correcta.

Uso: python3 el-yuca/entrega/src/check.py      (requiere: pip install opencv-python-headless zxing-cpp pillow)
"""
from pathlib import Path
import sys

import cv2
import zxingcpp  # el mismo motor que usan muchos lectores de Android
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
from qr import BASE, QRS  # noqa: E402

E = Path(__file__).resolve().parent.parent
det = cv2.QRCodeDetector()
bad = 0
for name, qs in QRS.items():
    img = cv2.imread(str(E / "qr" / f"{name}.png"))
    for scale in (0.4, 0.2, 0.12):  # 600, 300 y 180 px (de cerca, normal y sticker visto de lejos)
        im = cv2.resize(img, None, fx=scale, fy=scale, interpolation=cv2.INTER_AREA)
        val, _, _ = det.detectAndDecode(im)
        zx = zxingcpp.read_barcodes(Image.open(E / "qr" / f"{name}.png").convert("RGB").resize((int(1500*scale),) * 2, Image.LANCZOS))
        ok = val == BASE + qs and bool(zx) and zx[0].text == BASE + qs
        bad += not ok
        print(("OK " if ok else "FALLA"), name, f"{int(1500*scale)}px", val)
for f in ("tarjeta-mesa-centro.png", "tarjeta-mesa-norte.png", "poster-mostrador.png", "historia-instagram.png"):
    im = cv2.imread(str(E / f))
    im = cv2.resize(im, None, fx=900 / im.shape[1], fy=900 / im.shape[1], interpolation=cv2.INTER_AREA)
    val, _, _ = det.detectAndDecode(im)
    ok = val.startswith(BASE)
    bad += not ok
    print(("OK " if ok else "FALLA"), f, val)
sys.exit(1 if bad else 0)
