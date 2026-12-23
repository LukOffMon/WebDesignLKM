"""Recorta las capturas de los modelos 3D (t-<id>.png, fondo transparente) y escribe img/m/<id>.webp y combo.webp.
Las capturas salen de _tools/prueba.html?alfa&p=<pizza> y _tools/comida.html?id=<antojo>. Uso: python _tools/miniaturas.py <carpeta>"""
import glob
import os
import sys
from PIL import Image

D, OUT = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "img", "m")


def abre(n):
    im = Image.open(os.path.join(D, f"t-{n}.png")).convert("RGBA")
    return im.crop(im.getbbox())


def guarda(im, n):
    im = im.crop(im.getbbox())
    m = max(im.size)
    q = Image.new("RGBA", (m, m))
    q.paste(im, ((m - im.width) // 2, (m - im.height) // 2))
    q.resize((176, 176), Image.LANCZOS).save(os.path.join(OUT, n + ".webp"), quality=78, method=6)


def alto(im, h):
    return im.resize((round(im.width * h / im.height), h), Image.LANCZOS)


for f in glob.glob(os.path.join(D, "t-*.png")):
    n = os.path.basename(f)[2:-4]
    if n != "coca":
        guarda(abre(n), n)
c = Image.new("RGBA", (400, 400))
c.alpha_composite(alto(abre("pepperoni"), 285), (0, 10))
c.alpha_composite(alto(abre("coca"), 340), (290, 30))
p = alto(abre("crujipapas"), 185)
c.alpha_composite(p, (10, 205))
guarda(c, "combo")
