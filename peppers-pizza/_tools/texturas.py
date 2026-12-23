"""Genera las texturas de la pizza (tex/*.webp) con ruido procedural. Uso: python _tools/texturas.py
Requiere numpy, scipy y Pillow. No usa fotos ni imágenes de terceros."""
import os
import numpy as np
from scipy.ndimage import gaussian_filter, map_coordinates
from PIL import Image

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tex")
N = 1024
rng = np.random.default_rng(11)


def ruido(n, sigma, seed):
    r = np.random.default_rng(seed).standard_normal((n, n))
    g = gaussian_filter(r, sigma, mode="wrap")
    return (g - g.mean()) / g.std()


def fbm(n, base, octavas, seed):
    s = sum(ruido(n, base / 2**i, seed + i) * 0.55**i for i in range(octavas))
    return (s - s.mean()) / s.std()


def paso(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def mezcla(a, b, t):
    return a * (1 - t[..., None]) + b * t[..., None]


def c(h):
    return np.array([int(h[i : i + 2], 16) for i in (0, 2, 4)], float) / 255


def normal(h, fuerza):
    gy, gx = np.gradient(h)
    n = np.dstack([-gx * fuerza, gy * fuerza, np.ones_like(h)])
    return n / np.linalg.norm(n, axis=2, keepdims=True) * 0.5 + 0.5


def guarda(a, nombre, q=86):
    im = Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8))
    im.save(os.path.join(OUT, nombre), quality=q, method=6)


y, x = np.mgrid[0:N, 0:N]
u, v = (x + 0.5) / N * 2 - 1, 1 - (y + 0.5) / N * 2
r0, th = np.hypot(u, v), np.arctan2(v, u)
r = r0 + 0.010 * fbm(N, 60, 3, 1)

# ---- queso: charcos de mozzarella fundida sobre salsa ----
n1, n2, n3, n4 = fbm(N, 26, 4, 10), fbm(N, 11, 3, 20), fbm(N, 4, 3, 30), fbm(N, 46, 3, 40)
charco = paso(-1.75, -0.45, n1 + 0.35 * n2 - 1.6 * paso(0.80, 0.90, r))
queso = mezcla(np.broadcast_to(c("f3c35a"), (N, N, 3)), c("ffe9ae"), paso(-0.9, 1.3, n1 + 0.5 * n2))
queso = mezcla(queso, c("e8902c"), 0.55 * paso(0.5, 1.9, -n2 + 0.4 * n4))      # grasa anaranjada
salsa = mezcla(np.broadcast_to(c("a92a0c"), (N, N, 3)), c("d9531a"), paso(-1, 1.4, n3))
alb = mezcla(salsa, queso, 0.22 + 0.78 * charco)
dorado = paso(0.75, 1.9, n1 * 0.6 + n2 * 0.75) * charco                             # puntos tostados
alb = mezcla(alb, c("c9731f"), 0.62 * dorado)
quem = paso(1.55, 2.4, n1 * 0.6 + n2 * 0.75 + 0.25 * n3) * charco
alb = mezcla(alb, c("6e2f0c"), 0.75 * quem)
hq = 0.55 * charco + 0.10 * n2 + 0.035 * n3 + 0.12 * dorado
rq = 0.30 + 0.10 * paso(-1, 1, n3) + 0.25 * quem - 0.10 * paso(0.3, 1.6, -n2)

# ---- orilla de pan ----
o1, o2, o3 = fbm(N, 44, 3, 50), fbm(N, 18, 2, 60), fbm(N, 2.2, 2, 70)
k = paso(0.86, 0.985, r)
pan = mezcla(np.broadcast_to(c("d98f3a"), (N, N, 3)), c("f0c47c"), paso(-1.2, 1.2, o1))
pan = mezcla(pan, c("a9571a"), 0.8 * paso(0.15, 1.5, o2 * 0.6 + o1 * 0.5 + 1.1 * (k - 0.45)))
pan = mezcla(pan, c("4a1f0a"), 0.7 * paso(1.9, 2.9, o2 + 0.5 * o1))
pan = mezcla(pan, c("fff1d6"), 0.18 * paso(1.0, 2.2, o3 + 0.3 * o1))               # harina
pan *= (1 + 0.035 * o3)[..., None]
hp = 0.5 + 0.10 * o1 + 0.07 * o2 + 0.02 * o3
b = paso(0.845, 0.885, r + 0.012 * n2)
alb, h, rug = mezcla(alb, pan, b), hq * (1 - b) + hp * b, rq * (1 - b) + 0.78 * b
borde = np.exp(-(((r - 0.862) / 0.014) ** 2))
alb = mezcla(alb, c("8a3a10"), 0.6 * borde)

# ---- cortes entre rebanadas (cada 45 grados) ----
d = np.abs(np.sin(4 * (th + 0.012 * n4))) / 4 * r0
corte = np.exp(-((d / 0.0052) ** 2)) * paso(0.02, 0.08, r0)
alb = mezcla(alb, c("7a3410"), 0.72 * corte)
h -= 0.55 * corte
h = gaussian_filter(h, 1.0)

guarda(alb, "pizza-color.webp", 84)
guarda(normal(h, 5.0), "pizza-normal.webp", 80)
guarda(np.dstack([np.ones((N, N)), np.clip(rug, 0.12, 1), np.zeros((N, N))]), "pizza-rugosidad.webp", 70)

# ---- cara del corte: u = radio, v = altura ----
W, H = 512, 128
yy, xx = np.mgrid[0:H, 0:W]
vv, uu = 1 - yy / H, xx / W
m1 = map_coordinates(fbm(512, 5, 3, 80), [yy * 2.0, xx * 1.0], mode="wrap")
m2 = map_coordinates(fbm(512, 14, 3, 90), [yy * 1.0, xx * 1.0], mode="wrap")
miga = mezcla(np.broadcast_to(c("f2d9a4"), (H, W, 3)), c("d9a85a"), paso(0.2, 1.6, m1))
miga = mezcla(miga, c("b3742c"), 0.9 * paso(0.16, 0.0, vv + 0.02 * m2))
sal = paso(0.50, 0.56, vv + 0.03 * m2) * (1 - paso(0.86, 0.90, uu))
que = paso(0.62, 0.70, vv + 0.05 * m2) * (1 - paso(0.86, 0.90, uu))
cara = mezcla(mezcla(miga, c("b5330f"), sal), c("ffdf8e"), que)
guarda(cara, "corte.webp", 84)
rell = paso(1.0, 0.72, np.hypot((uu - 0.93) / 0.050, (vv - 0.55) / 0.30) + 0.05 * m2)
guarda(mezcla(cara, c("ffe49a"), rell), "corte-orilla.webp", 84)

# ---- grano genérico para carnes y pan (gris, repetible) ----
g = fbm(256, 7, 4, 100)
guarda(normal(g, 1.1), "grano-normal.webp", 80)

# ---- pepperoni ----
M = 256
yy, xx = np.mgrid[0:M, 0:M]
pu, pv = (xx + 0.5) / M * 2 - 1, (yy + 0.5) / M * 2 - 1
pr = np.hypot(pu, pv)
a, bb, cc = fbm(M, 6, 3, 110), fbm(M, 2.4, 2, 120), fbm(M, 18, 2, 130)
pep = mezcla(np.broadcast_to(c("a81f12"), (M, M, 3)), c("c93a1e"), paso(-1, 1.2, cc))
pep = mezcla(pep, c("ef9a6a"), 0.75 * paso(1.05, 1.7, a))
pep = mezcla(pep, c("5c0d08"), 0.6 * paso(0.9, 2, bb))
pep = mezcla(pep, c("4b0f08"), 0.85 * paso(0.80, 1.0, pr + 0.03 * cc))
guarda(pep, "pepperoni.webp", 86)
for f in sorted(os.listdir(OUT)):
    print(f, os.path.getsize(os.path.join(OUT, f)) // 1024, "KB")
