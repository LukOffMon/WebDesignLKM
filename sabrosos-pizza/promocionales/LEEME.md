# Sabrosos Pizza · promocionales

- **Sitio público:** https://lukoffmon.github.io/WebDesignLKM/sabrosos-pizza/
- **Kit (21 piezas, posts, historias, textos):** https://lukoffmon.github.io/WebDesignLKM/sabrosos-pizza/kit/
- **PDF para imprimir:** `imprimir.pdf` (carta, 8 páginas)

| Página | Pieza | Dónde va |
|---|---|---|
| 1 | Índice y consejos de impresión | — |
| 2 | Cartel de mostrador (QR WhatsApp + QR menú) | Caja y entrada |
| 3–4 | Menú impreso | Pared o enmicado en el mostrador |
| 5–6 | Volantes media carta, frente y reverso (2 por hoja) | En cada pedido a domicilio |
| 7 | 9 stickers QR (menú y WhatsApp) | Puerta, caja, cajas de pizza, bolsas |
| 8 | 2 tarjetas de mesa para doblar | Mesas |

Imprime al 100 % (tamaño real). Volantes: doble cara, volteo por el lado largo.

## Códigos de los QR

Todos abren el mismo sitio; el código le dice de dónde llegó el cliente (sale en su mensaje de WhatsApp y ajusta el saludo):

| Código | Pieza | Modo de pedido que preselecciona |
|---|---|---|
| `?q=c` | Cartel de mostrador | Estoy en la pizzería |
| `?q=m` | Menú impreso | Estoy en la pizzería |
| `?q=t` | Tarjeta de mesa | Estoy en la pizzería |
| `?q=s` | Stickers | — |
| `?q=ig` | Historia de Instagram | A domicilio |
| `?q=v` | Volantes | A domicilio |

## Volver a generar

Desde la raíz del repo, con `python3 -m http.server 8765` corriendo:

```
python3 sabrosos-pizza/promocionales/src/qr.py          # QR nuevos y los pone en cartel, menú pág. 2 e historia
node sabrosos-pizza/promocionales/src/render-web.js     # íconos, imagen para compartir y vistas previas del kit
node sabrosos-pizza/promocionales/src/render-pdf.js     # imprimir.pdf
python3 sabrosos-pizza/promocionales/src/check.py       # lee todos los QR y confirma a dónde llevan
```
