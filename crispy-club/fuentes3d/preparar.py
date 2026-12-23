# Saca relieve y texturas de fotos de dominio público (ver fotos.json) para comida.py.
# Uso: python preparar.py <carpeta con set.jpg pierna.jpg papas.jpg> <carpeta de salida>     (requiere numpy y opencv)
import sys, cv2, numpy as np
E, S = sys.argv[1], sys.argv[2]
G = lambda im, s: cv2.GaussianBlur(im, (0, 0), s)

def mascara(im):
    """Todo lo que no es fondo blanco, por piezas."""
    s = cv2.cvtColor(im, cv2.COLOR_BGR2HSV); m = ((s[..., 1] > 45) | (s[..., 2] < 200)).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((7, 7), np.uint8))
    n, et, st, _ = cv2.connectedComponentsWithStats(m); r = []
    for i in range(1, n):
        if st[i, 4] > im.shape[0] * im.shape[1] * .01:
            q = (et == i).astype(np.uint8); c, _ = cv2.findContours(q, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); q[:] = 0; cv2.drawContours(q, c, -1, 1, -1); r.append((st[i], q))
    return r

def inflar(m, n=160):
    """Cuerpo redondeado a partir de la silueta (ecuación de Poisson)."""
    h, w = m.shape; k = n / max(h, w); q = cv2.resize(m, (round(w * k), round(h * k)), interpolation=cv2.INTER_AREA) > .5; q = np.pad(q, 1); u = np.zeros(q.shape)
    for _ in range(9000): u[1:-1, 1:-1] = (u[:-2, 1:-1] + u[2:, 1:-1] + u[1:-1, :-2] + u[1:-1, 2:] + 1) / 4; u *= q
    u = np.sqrt(u / u.max())[1:-1, 1:-1]; return cv2.resize(u.astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC).clip(0, 1) * m

def detalle(im, ancho):
    """Relieve fino: lo claro sale y lo oscuro se hunde."""
    g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255; d = (G(g, ancho * .002) - G(g, ancho * .014)) * 1.0 + (G(g, ancho * .008) - G(g, ancho * .05)) * 1.1
    return np.tanh(d * 5) * .5

def luz_pareja(im, ancho, k=.6):
    """Quita parte de la sombra grande de la foto; la luz la pone el sitio."""
    f = im.astype(np.float32) + 1; g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32) + 1; b = G(g, ancho * .09); return (f * ((b.mean() / b) ** k)[..., None]).clip(0, 255)

def pieza(nombre, im, m, lado=1024):
    ys, xs = np.where(m); p = 14; y0, y1, x0, x1 = max(0, ys.min() - p), ys.max() + p, max(0, xs.min() - p), xs.max() + p
    im, m = im[y0:y1, x0:x1], m[y0:y1, x0:x1]; k = lado / max(m.shape); im = cv2.resize(im, None, fx=k, fy=k, interpolation=cv2.INTER_AREA); m = (cv2.resize(m.astype(np.float32), (im.shape[1], im.shape[0]), interpolation=cv2.INTER_AREA) > .5).astype(np.uint8)
    dentro = cv2.erode(m, np.ones((9, 9), np.uint8)); c = im.copy(); c[m == 0] = im[dentro == 1].mean(0); c = luz_pareja(c, lado, .45).astype(np.uint8)
    # el borde toma color de adentro para que no asome el blanco
    w = dentro.astype(np.float32)[..., None]; a, b = c * w, w
    for s in (4, 10, 30, 90):
        r = G(a, s) / (G(w[..., 0], s)[..., None] + 1e-4); falta = (b[..., 0] < .5) & (G(w[..., 0], s) > .02); a[falta] = r[falta]; b[falta] = 1
    a[b[..., 0] < .5] = im[dentro == 1].mean(0); c = a.clip(0, 255).astype(np.uint8)
    cv2.imwrite(f'{S}/{nombre}.png', c); np.savez_compressed(f'{S}/{nombre}.npz', m=m, h=inflar(m.astype(np.float32)), d=detalle(c, lado)); print(nombre, m.shape, 'proporción', round(m.shape[1] / m.shape[0], 2))

def mosaico(nombre, im, n=1024, b=180):
    """Textura que se repite sin costura."""
    c = cv2.resize(im, (n + b, n + b), interpolation=cv2.INTER_AREA); c = luz_pareja(c, n, .9); u = np.linspace(0, 1, b, dtype=np.float32); u = u * u * (3 - 2 * u)
    c[:, :b] = c[:, :b] * u[None, :, None] + c[:, n:] * (1 - u[None, :, None]); c[:b] = c[:b] * u[:, None, None] + c[n:] * (1 - u[:, None, None]); c = c[:n, :n].clip(0, 255).astype(np.uint8)
    cv2.imwrite(f'{S}/{nombre}.png', c); t = np.tile(c, (3, 3, 1)); np.savez_compressed(f'{S}/{nombre}.npz', d=detalle(t, n)[n:2 * n, n:2 * n]); print(nombre)

st = cv2.imread(f'{E}/set.jpg'); P = sorted(mascara(st), key=lambda q: (q[0][1] > 1700, q[0][0])); print([list(q[0]) for q in P])
nom = ['pechuga', 'ala', 'pierna2', 'muslo']
for (q, m), n in zip(P, nom): pieza(n, st, m)
pi = cv2.imread(f'{E}/pierna.jpg'); pieza('pierna', pi, max(mascara(pi), key=lambda q: q[0][4])[1])
# costra continua para lo que no tiene foto propia: lados, filete, boneless
x, y, w, h = P[0][0][:4]; l = int(min(w, h) * .56); mosaico('costra', st[y + int(h * .24):y + int(h * .24) + l, x + int(w * .24):x + int(w * .24) + l])
# una papa
pa = cv2.imread(f'{E}/papas.jpg'); A, B = np.array([1090, 872.]), np.array([2190, 575.]); L = np.linalg.norm(B - A); t = np.degrees(np.arctan2(*(B - A)[::-1])); M = cv2.getRotationMatrix2D(tuple(A), t, 1); M[:, 2] += (0, 48) - A
cv2.imwrite(f'{S}/papa.png', cv2.resize(cv2.warpAffine(pa, M, (int(L), 96)), (512, 64)))
