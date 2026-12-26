# Texturas dibujadas con ruido (no son fotos). python3 aajonus/_tools/materias.py
import numpy as np, os
from PIL import Image, ImageFilter
AQUI = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'img')
W, H = 1200, 800
def capa(rng, nx, ny, w=W, h=H):
    im = Image.fromarray(rng.random((ny + 3, nx + 3)).astype('float32'))
    a = np.asarray(im.resize((int(w * (nx + 3) / nx), int(h * (ny + 3) / ny)), Image.BICUBIC))
    return a[:h, :w]
def fbm(rng, nx, ny, oct=5, w=W, h=H):
    t = sum(capa(rng, nx * 2**i, ny * 2**i, w, h) / 2**i for i in range(oct))
    return (t - t.min()) / (t.max() - t.min())
def tomar(a, dx, dy):
    y, x = np.mgrid[0:a.shape[0], 0:a.shape[1]]
    return a[np.clip(y + dy, 0, a.shape[0]-1).astype(int), np.clip(x + dx, 0, a.shape[1]-1).astype(int)]
def rampa(t, cols):
    c = np.array([[int(h[i:i+2], 16) for i in (0, 2, 4)] for h in cols], float)
    p = np.linspace(0, 1, len(c)); t = np.clip(t, 0, 1)
    return np.stack([np.interp(t, p, c[:, k]) for k in range(3)], -1)
def suave(t, a, b): t = np.clip((t - a) / (b - a), 0, 1); return t*t*(3-2*t)
def vetas(rng, nx, ny, fino, fuerza=160, w=W, h=H):
    # se dibuja con margen y se recorta: la deformación deja rayas en las orillas
    m = 240; W2, H2 = w + 2*m, h + 2*m
    n = tomar(fbm(rng, nx, ny, 4, W2, H2), (fbm(rng, 4, 3, 4, W2, H2)-.5)*fuerza*2, (fbm(rng, 4, 3, 4, W2, H2)-.5)*fuerza)
    g = np.hypot(*np.gradient(n))
    d = np.abs(n - .5) / np.sqrt(g * g.mean() + 1e-9)   # entre distancia y valor: la veta engorda donde la fibra se abre
    return (1 - suave(d, fino * .45, fino))[m:m+h, m:m+w]
def guarda(rgb, n, q=62, rng=np.random.default_rng(1)):
    rgb = rgb + rng.normal(0, 3, rgb.shape[:2])[..., None]
    Image.fromarray(np.clip(rgb, 0, 255).astype('uint8')).save(os.path.join(AQUI, n), quality=q, method=6)
def carne(sem, base, grasa, n, denso=1, w=W, h=H, q=62):
    r = np.random.default_rng(sem)
    f = fbm(r, 5, 14, 5, w, h); b = rampa(f, base); f1 = fbm(r, 4, 3, 3, w, h)
    v = np.zeros((h, w))
    for nx, ny, g in ((3, 5, 11), (5, 8, 7), (8, 12, 5), (13, 20, 3.4))[:3 + denso]: v = np.maximum(v, vetas(r, nx, ny, g, 190, w, h) * suave(fbm(r, 5, 4, 3, w, h), .3, .55))
    gr = rampa(f1, grasa)
    v = np.asarray(Image.fromarray((v * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.8)), float)[..., None] / 255 * .9
    guarda(b * (1 - v) + gr * v, n, q)
if __name__ == '__main__':
    carne(7, ['5E0716', '8E0E24', 'B01C33', 'C4344A'], ['EFC3BA', 'F8E3DC'], 'portada.webp', 1, 1800, 1100, 58)
    carne(3, ['6E0A1B', '9C1229', 'BC2A40'], ['F0C8BF', 'FAE8E2'], 'm-res.webp')
    carne(12, ['8E3340', 'B5505A', 'CC7476'], ['F2D6CC', 'FBEDE7'], 'm-cordero.webp', 0)
    r = np.random.default_rng(5); y, x = np.mgrid[0:H, 0:W]
    d = fbm(r, 3, 2, 4) * 130
    s = np.sin((x * .75 + np.abs(y - H/2) * .9 + d) / 17)
    guarda(rampa(fbm(r, 6, 5), ['E2623A', 'F07F52', 'F79B72']) * (1 - suave(s, .72, .98)[..., None] * .75) + np.array([253, 226, 210]) * suave(s, .72, .98)[..., None] * .75, 'm-pescado.webp')
    def liquido(sem, cols, n, nx=2, ny=2, f=300, k=5):
        r = np.random.default_rng(sem); a = tomar(fbm(r, nx, ny, 3), (fbm(r, 2, 2, 3)-.5)*f*2, (fbm(r, 2, 2, 3)-.5)*f)
        gy, gx = np.gradient(a); luz = np.clip((gx + gy) * k * 100, -1, 1)[..., None]
        guarda(rampa(a, cols) + luz * 20, n, 55)
    liquido(21, ['DDE6E6', 'EEF3F2', 'F9FBFA'], 'm-leche.webp')
    liquido(22, ['B9C99A', 'D3DDB6', 'E9EFD6'], 'm-suero.webp')
    liquido(23, ['E5B83E', 'F2CE62', 'FAE296'], 'm-mantequilla.webp', 1, 5, 200, 7)
    liquido(24, ['A9590A', 'DB8B12', 'F3B533', 'FBD36A'], 'm-miel.webp')
    liquido(25, ['EE8A12', 'F9A826', 'FDC552'], 'm-huevo.webp')
    liquido(26, ['D9A79A', 'E9C2B5', 'F5DCD2'], 'm-ave.webp', 2, 5, 220, 6)
    liquido(27, ['EBD9A4', 'F4E8C4', 'FAF3DE'], 'm-queso.webp', 4, 3, 160, 6)
    liquido(28, ['5B3315', '87552A', 'B07F4B'], 'm-nuez.webp', 4, 9, 260, 5)
    liquido(29, ['A62310', 'CF3B1C', 'E8633A'], 'm-jitomate.webp', 3, 3, 260, 5)
    liquido(30, ['143F20', '1F6A33', '3F8E3F', '78B355'], 'm-verde.webp', 3, 3, 260, 4)
