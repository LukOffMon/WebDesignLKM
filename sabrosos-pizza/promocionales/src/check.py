"""Lee todos los QR del PDF de impresión y de las piezas del kit, y confirma a dónde llevan.

Uso: python3 sabrosos-pizza/promocionales/src/check.py   (requiere pdftoppm, pillow, zxing-cpp, opencv-python-headless)
Nada debe apuntar a claude.ai; todo debe ir al sitio público o al WhatsApp de la pizzería.
"""
import subprocess
import sys
import tempfile
from pathlib import Path

import cv2
import numpy as np
import zxingcpp
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
OK = ("https://lukoffmon.github.io/WebDesignLKM/sabrosos-pizza/", "https://wa.me/524499602200")
bad = 0


def report(label, texts, need):
    global bad
    good = [t for t in texts if t.startswith(OK)]
    wrong = [t for t in texts if not t.startswith(OK)]
    ok = len(good) >= need and not wrong
    bad += not ok
    print("OK   " if ok else "FALLA", label, f"{len(good)}/{need}", sorted(set(good)), wrong or "")


with tempfile.TemporaryDirectory() as d:
    subprocess.run(["pdftoppm", "-r", "150", "-png", str(ROOT / "promocionales" / "imprimir.pdf"), f"{d}/p"], check=True)
    need = {2: 2, 4: 1, 6: 2, 7: 9, 8: 4}  # página -> QR esperados
    for f in sorted(Path(d).glob("p-*.png")):
        n = int(f.stem.split("-")[1])
        im = Image.open(f).convert("RGB")
        texts = [r.text for r in zxingcpp.read_barcodes(im)]
        if n == 8:  # la cara de arriba de la tarjeta va de cabeza
            texts += [r.text for r in zxingcpp.read_barcodes(im.rotate(180))]
            texts = texts[:4] if len(texts) >= 4 else texts
        report(f"PDF página {n}", texts, need.get(n, 0))
    # lector de la cámara de Android/iPhone a distancia: QR chico (cv2)
    det = cv2.QRCodeDetector()
    for f in ("menu-sticker", "menu-mesa", "whatsapp"):
        img = cv2.imread(str(ROOT / "promocionales" / "qr" / f"{f}.png"))
        for px in (240, 140):
            val, _, _ = det.detectAndDecode(cv2.resize(img, (px, px), interpolation=cv2.INTER_AREA))
            report(f"qr/{f}.png a {px}px", [val] if val else [], 1)

for f in sorted((ROOT / "kit" / "assets").glob("*.png")):
    texts = [r.text for r in zxingcpp.read_barcodes(Image.open(f).convert("RGB"))]
    if texts:
        report(f"kit/{f.name}", texts, len(texts))
sys.exit(1 if bad else 0)
