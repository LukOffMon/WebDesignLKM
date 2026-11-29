# Nozomi Sushi · Plaza Cuatro Hojas: kit de entrega

Carta: https://lukoffmon.github.io/WebDesignLKM/nozomi-sushi/

## Archivos

| Archivo | Para qué |
|---|---|
| `imprimibles.pdf` | 4 hojas carta: 2 tarjetas de mesa de 4 × 6 in, póster para entrada o mostrador, póster "Jueves 2x1" y hoja de 12 stickers redondos de 2.25 in. |
| `tarjeta-mesa.png` | La tarjeta de mesa sola a 300 dpi (1200 × 1800 px), por si la imprenta pide imagen. |
| `qr.svg` / `qr.png` | QR de la carta. El SVG es para imprenta: no pierde calidad a ningún tamaño. |
| `vista-1.jpg` … `vista-4.jpg` | Vista previa de cada hoja, para mandarla por WhatsApp. |

Para regenerarlos, desde la raíz del repo: `python3 nozomi-sushi/entrega/src/qr.py` (solo si cambia la URL) y después `node nozomi-sushi/entrega/src/render.js`. Requiere `pip install qrcode pillow` y Playwright.

Impresión sugerida: las tarjetas en cartulina o couché de 300 g para portamenú de acrílico de 4 × 6 in; los pósters en carta o tabloide; los stickers en papel adhesivo de vinil. Todos los QR se probaron con un lector y abren la carta.

## Mensaje para el gerente o dueño

Buen día. Les escribo de LKM'r: hacemos páginas y menús digitales para restaurantes.

Les preparé la carta digital de Nozomi Sushi, ya publicada y lista para usarse:
https://lukoffmon.github.io/WebDesignLKM/nozomi-sushi/

• Tiene toda su carta, con precios y fotos: más de 250 platillos y bebidas.
• El cliente busca, elige orden o media orden, arma su pedido y se lo muestra al mesero.
• El 2x1 de los jueves aparece solo ese día.
• Se abre desde la cámara del celular, sin descargar nada, y carga rápido aun con poca señal.

Les adjunto una propuesta de QR para imprimir: tarjetas para las mesas, un póster para la entrada o la caja, un póster del jueves 2x1 y stickers para la barra y los pedidos para llevar.

Solo necesito que me confirmen su teléfono, su horario y algunos detalles de la carta para dejarla al 100 %. ¿Con quién lo puedo platicar?

Saludos,
LKM'r
