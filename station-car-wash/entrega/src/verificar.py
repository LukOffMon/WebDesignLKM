"""Lee cada PNG de entrega/qr y confirma que abre la URL esperada. Uso: python3 -I verificar.py <carpeta qr>"""
import sys, cv2, pathlib
BASE = "https://lukoffmon.github.io/WebDesignLKM/station-car-wash/"
ESP = {"mesa": "?q=me#aqui", "caja": "?q=ca#precios", "espejo": "?q=es#reservar"}
ok = True
for png in sorted(pathlib.Path(sys.argv[1]).glob("*.png")):
    txt, _, _ = cv2.QRCodeDetector().detectAndDecode(cv2.imread(str(png)))
    bien = txt == BASE + ESP[png.stem]; ok &= bien
    print(("OK   " if bien else "FALLA"), png.name, txt)
sys.exit(0 if ok else 1)
