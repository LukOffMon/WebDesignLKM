# Car Kings · promocionales

- **Sitio público:** https://lukoffmon.github.io/WebDesignLKM/alan-kibsaim/
- **Tarjeta digital de Alan:** https://lukoffmon.github.io/WebDesignLKM/alan-kibsaim/tarjeta/
- **Propuesta:** https://lukoffmon.github.io/WebDesignLKM/alan-kibsaim/propuesta/
- **PDF para imprimir:** `imprimir.pdf` (carta, 9 páginas)

| Página | Pieza | Dónde va |
|---|---|---|
| 1 | Índice y cómo imprimir | — |
| 2 | Cartel “¿Buscas auto? Escanéame” | Entrada del lote, oficina, negocios aliados |
| 3 | Cartel “¿Quieres vender tu auto?” (te lo compramos, a cuenta, detallado) | Junto al anterior, talleres |
| 4 | 2 tarjetas de parabrisas “Se vende” con espacio para año, km, precio, papeles y número de auto (CK-__) | Dentro del parabrisas de cada auto |
| 5–6 | Volantes media carta, frente y reverso (2 por hoja) | Lote, semáforos, negocios |
| 7 | 9 stickers QR | Ventanas, mostrador, puerta |
| 8–9 | 10 tarjetas de presentación 3.5 × 2 in, frente y reverso | Para Alan |

Imprime al 100 % (tamaño real). Volantes y tarjetas: doble cara, volteo por el lado largo.

## Códigos de los QR

| QR | Lleva a | Código |
|---|---|---|
| Cartel de compra | Sitio | `?o=p` |
| Volante | Sitio | `?o=v` |
| Sticker | Sitio | `?o=s` |
| Parabrisas | Sitio, con el buscador abierto para teclear el número de auto (CK-07) | `?o=pb` |
| Tarjeta de presentación | Tarjeta digital | `tarjeta/?o=t` |
| Cartel de venta | WhatsApp de Alan con mensaje de vender o dejar a cuenta | — |

Con el código, los mensajes de WhatsApp que manda el sitio terminan con “(Te encontré por el cartel / un volante / …)”, así Alan sabe qué pieza funciona.

## Regenerar

Desde la raíz del repo (requiere `pip install qrcode pillow zxing-cpp` y Playwright):

```
python3 alan-kibsaim/promocionales/src/qr.py          # QR en qr/*.svg (cada uno se lee y se comprueba)
python3 -m http.server 8765 &
node alan-kibsaim/promocionales/src/render-pdf.js     # imprimir.pdf y img/og.png
```
