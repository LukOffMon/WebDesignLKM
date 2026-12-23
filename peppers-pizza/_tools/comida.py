"""Texturas de comida (tex/c-*.webp) sintetizadas a partir de fotos CC0. Uso: python _tools/comida.py <carpeta con las fotos>
Fotos y autores: ver LEEME.md, sección Créditos. Requiere numpy, scipy y Pillow."""
import os
import sys
import numpy as np
from scipy.ndimage import gaussian_filter
from PIL import Image

F, OUT = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tex")


def lee(nombre, x0, y0, x1, y1, esc=1.0):
    im = Image.open(os.path.join(F, nombre)).convert("RGB").crop((x0, y0, x1, y1))
    im = im.resize((int(im.width * esc), int(im.height * esc)), Image.LANCZOS)
    a = np.asarray(im, float) / 255
    baja = gaussian_filter(a, (28, 28, 0), mode="nearest")          # quita la luz de la foto, deja el detalle
    return np.clip(a - 0.75 * (baja - baja.mean((0, 1))), 0, 1)


def corte(e):
    """camino de menor error, de arriba abajo"""
    c = e.copy()
    for i in range(1, len(c)):
        p = np.pad(c[i - 1], 1, constant_values=9e9)
        c[i] += np.minimum(np.minimum(p[:-2], p[1:-1]), p[2:])
    j = int(c[-1].argmin())
    r = [j]
    for i in range(len(c) - 2, -1, -1):
        a = max(0, j - 1)
        j = a + int(c[i, a : j + 2].argmin())
        r.append(j)
    return r[::-1]


def teje(muestras, n=384, b=72, s=22, sem=3):
    """image quilting; sale más grande y se cierra en bucle con un cruce suave"""
    rng, m = np.random.default_rng(sem), n + 64
    paso, sal = b - s, np.zeros((m + b, m + b, 3))
    for y in range(0, m, paso):
        for x in range(0, m, paso):
            opc = []
            for _ in range(60):
                q = muestras[rng.integers(len(muestras))]
                i, j = rng.integers(q.shape[0] - b + 1), rng.integers(q.shape[1] - b + 1)
                p = q[i : i + b, j : j + b]
                d = ((p - sal[y : y + b, x : x + b]) ** 2).sum(2)
                e = (d[:, :s].sum() if x else 0) + (d[:s].sum() if y else 0)
                opc.append((e, id(p), p, d))
            _, _, p, d = sorted(opc, key=lambda o: o[:2])[rng.integers(4)]      # al azar entre los mejores, para no repetir
            w = np.ones((b, b))
            if x:
                for i, k in enumerate(corte(d[:, :s])):
                    w[i, :k] = 0
            if y:
                for i, k in enumerate(corte(d[:s].T)):
                    w[:k, i] = 0
            w = gaussian_filter(w, 1.2) * (w > 0) if (x or y) else w
            z = sal[y : y + b, x : x + b]
            sal[y : y + b, x : x + b] = z * (1 - w[..., None]) + p * w[..., None]
    a, t = sal[:m, :m], np.linspace(0, 1, 64)[:, None, None]
    a = np.concatenate([a[n:] * (1 - t) + a[:64] * t, a[64:n]])
    t = t.transpose(1, 0, 2)
    return np.concatenate([a[:, n:] * (1 - t) + a[:, :64] * t, a[:, 64:n]], 1)


def normal(a, f, s=0.8):
    h = a.mean(2)
    h = gaussian_filter(h - gaussian_filter(h, 14, mode="wrap"), s, mode="wrap")
    gy, gx = np.roll(h, -1, 0) - np.roll(h, 1, 0), np.roll(h, -1, 1) - np.roll(h, 1, 1)
    v = np.dstack([-gx * f, gy * f, np.ones_like(h)])
    return v / np.linalg.norm(v, axis=2, keepdims=True) * 0.5 + 0.5


def g(a, n, q=80):
    Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8)).save(os.path.join(OUT, n), quality=q, method=6)


def ruido(n, s, sem):
    r = gaussian_filter(np.random.default_rng(sem).standard_normal((n, n)), s, mode="wrap")
    return r / r.std()


def paso(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


# papa: mitad izquierda pulpa dorada, mitad derecha cáscara
pulpa = teje([lee("0-4.jpg", 815, 130, 985, 440), lee("0-4.jpg", 640, 150, 745, 380), lee("0-4.jpg", 465, 140, 555, 420), lee("0-4.jpg", 15, 130, 130, 400)], 256, 60, 18)
cascara = teje([lee("0-4.jpg", 215, 545, 400, 720), lee("0-4.jpg", 5, 590, 130, 735), lee("0-4.jpg", 70, 400, 190, 520), lee("0-4.jpg", 340, 625, 460, 760)], 256, 58, 18)
papa = np.concatenate([pulpa, cascara], 1)
g(papa, "c-papa.webp")
# pollo empanizado en salsa
pollo = teje([lee("2-3.jpg", 290, 340, 470, 540), lee("2-3.jpg", 140, 320, 230, 530), lee("2-3.jpg", 270, 160, 440, 240), lee("2-3.jpg", 600, 320, 760, 430)], 384, 60, 20)
pollo = np.clip(pollo / pollo.mean((0, 1)) * [0.80, 0.70, 0.62], 0, 1)                      # neutro: el color de la salsa lo pone el sitio
g(pollo, "c-pollo.webp")
g(normal(pollo, 9), "c-pollo-n.webp", 84)
# dona azucarada
azucar = teje([lee("4-7.jpg", 400, 1310, 850, 1500, 0.7), lee("4-7.jpg", 1040, 1290, 1400, 1430, 0.7), lee("4-7.jpg", 960, 1010, 1380, 1130, 0.7), lee("4-7.jpg", 420, 1110, 800, 1230, 0.7)], 256, 60, 18)
g(azucar, "c-azucar.webp")
g(normal(azucar, 7), "c-azucar-n.webp", 80)
# queso gratinado del cheese bread (ruido, como en el sitio)
n = 512
a, b, d = ruido(n, 20, 1), ruido(n, 7, 2), ruido(n, 2.2, 3)
base = np.array([0.97, 0.90, 0.74]) * (0.93 + 0.03 * b + 0.015 * d)[..., None]
t = paso(0.8, 2.0, a * 0.55 + b * 0.85 + d * 0.22)[..., None]
q = base * (1 - t) + np.array([0.70, 0.36, 0.11]) * t
t2 = paso(1.75, 2.6, a * 0.55 + b * 0.85 + d * 0.3)[..., None]
q = q * (1 - t2) + np.array([0.27, 0.11, 0.04]) * t2
g(q, "c-gratin.webp", 84)
gh = np.dstack([a * 0.02 + b * 0.022 + d * 0.004] * 3)
g(normal(gh, 26, 0.6), "c-gratin-n.webp", 82)
hoja = Image.new("RGB", (1560, 400))
x = 0
for f in ("c-papa", "c-pollo", "c-azucar", "c-gratin"):
    i = Image.open(os.path.join(OUT, f + ".webp"))
    i.thumbnail((512, 384))
    hoja.paste(i, (x, 0))
    x += i.width + 6
hoja.save(os.path.join(F, "..", "tejido.png"))
