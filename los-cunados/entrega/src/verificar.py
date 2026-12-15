import sys, cv2, pathlib
BASE = "https://lukoffmon.github.io/WebDesignLKM/los-cunados/?q="
ESP = {"mostrador": "mo", "bolsa": "bo", "sticker": "st", "instagram": "ig", "facebook": "fb"}
ok = True
for png in sorted(pathlib.Path(sys.argv[1]).glob("*.png")):
    txt, _, _ = cv2.QRCodeDetector().detectAndDecode(cv2.imread(str(png)))
    bien = txt == BASE + ESP[png.stem]; ok &= bien
    print(("OK   " if bien else "FALLA"), png.name, txt)
sys.exit(0 if ok else 1)
