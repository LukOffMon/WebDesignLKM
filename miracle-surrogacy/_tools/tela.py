# Dibuja el estampado de la mantita (img/cloth.webp) desde el logotipo. Mosaico que se repite sin costura.
# Uso: python3 miracle-surrogacy/_tools/tela.py   (pide Pillow, fonttools y brotli)
import os, io, math
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
B = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..') + os.sep
T, K = 1024, 3  # lado final y sobremuestreo
f = instancer.instantiateVariableFont(TTFont(B + 'fonts/figtree.woff2'), {'wght': 650}); f.flavor = None
b = io.BytesIO(); f.save(b)
# Solo el símbolo: ampliado, y con el borde rehecho a partir de la transparencia
l = Image.open(B + 'img/logo.webp').convert('RGBA').crop((0, 0, 133, 106)); h = 175 * K; w = round(133 * h / 106)
a = l.getchannel('A').resize((w, h), Image.BICUBIC).filter(ImageFilter.GaussianBlur(2.2 * K)).point(lambda v: max(0, min(255, int((v - 105) * 5))))
fondo = l.convert('RGB'); m = l.getchannel('A').point(lambda v: 255 if v > 200 else 0); x = Image.new('RGB', l.size); x.paste(fondo, (0, 0), m)
for _ in range(6):  # el color llega hasta el borde
    g = x.filter(ImageFilter.MaxFilter(3)); g.paste(x, (0, 0), m); x = g; m = m.filter(ImageFilter.MaxFilter(3))
x = x.resize((w, h), Image.BICUBIC); marca = Image.merge('RGBA', (*x.split(), a))
def motivo(giro):
    q = 380 * K; o = Image.new('RGBA', (q, q)); o.alpha_composite(marca, ((q - w) // 2, 38 * K))
    ft = ImageFont.truetype(io.BytesIO(b.getvalue()), 47 * K); t = 'Miracle Baby'; an = ft.getlength(t); R = 620 * K; cx, cy = q / 2, 262 * K + R; p = -an / 2
    for i, c in enumerate(t):  # texto en arco suave
        cw = ft.getlength(t[:i + 1]) - ft.getlength(t[:i]); ang = (p + cw / 2) / R; p += cw; n = 90 * K; e = Image.new('RGBA', (n, n)); ImageDraw.Draw(e).text((n / 2, n * .7), c, font=ft, fill=(36, 34, 128, 255), anchor='ms')
        e = e.rotate(-math.degrees(ang), Image.BICUBIC, center=(n / 2, n * .7)); o.alpha_composite(e, (round(cx + R * math.sin(ang) - n / 2), round(cy - R * math.cos(ang) - n * .7)))
    return o.rotate(giro, Image.BICUBIC)
S = T * K; tela = Image.new('RGBA', (S, S))
for (u, v, g) in [(.17, .17, 13), (.67, .13, -17), (.42, .5, 9), (.92, .47, -12), (.18, .84, -15), (.68, .82, 16)]:
    q = motivo(g); X, Y = round(u * S - q.width / 2), round(v * S - q.height / 2)
    for dx in (-S, 0, S):
        for dy in (-S, 0, S):
            if -q.width < X + dx < S and -q.height < Y + dy < S:
                c = Image.new('RGBA', (S, S)); c.paste(q, (X + dx, Y + dy)); tela = Image.alpha_composite(tela, c)
tela.resize((T, T), Image.LANCZOS).save(B + 'img/cloth.webp', quality=86, alpha_quality=88, method=6)
print('cloth.webp', os.path.getsize(B + 'img/cloth.webp') // 1024, 'KB')
