# Taquería Los Cuñados

Sitio público: https://lukoffmon.github.io/WebDesignLKM/los-cunados/ · Ficha de herramientas: [HERRAMIENTAS.md](HERRAMIENTAS.md) · Entorno: [entorno.json](entorno.json)

Reemplaza al menú de QueResto (`queresto.com/LosCunadosFNSM2025`), que era el del puesto de la Feria de San Marcos 2025.

## Qué tiene

- Carta completa con los precios de la carta de pared (fotos del 15 dic. 2026): tacos, tortas sin y con queso, quesadillas, sincronizadas, burritos, platos, postres y bebidas.
- «Mi orden»: + en cada platillo, total, ticket a pantalla completa para enseñar en el mostrador y pedido en grupo por enlace (cada quien con su nombre).
- ¿Cuántos tacos pido? y «Elige por mí».
- Sucursales Constitución y Zaragoza con enlace de búsqueda en Google Maps.
- Sin fotos (así lo pidió LKM’r): el tablero del inicio y la imagen para compartir están dibujados con HTML y CSS.
- Sin frameworks, fuentes propias (`fonts/`, OFL), sin cookies ni analítica. La orden se guarda solo en el celular del cliente (localStorage).

## Archivos

| Archivo | Qué es |
|---|---|
| `data.js` | Todo el contenido: `NEGOCIO` (WhatsApp, sucursales, fecha de precios) y `CARTA`. `price: null` = «Precio en barra». |
| `app.js` | Carta, orden, pedido en grupo, calculadora y «Elige por mí». |
| `_tools/jsonld.cjs` | Reescribe el JSON-LD de `index.html` desde `data.js`. Córrelo al cambiar precios. |
| `entrega/qr/` | QR con código de origen: mostrador `?q=mo`, bolsa `bo`, sticker `st`, Instagram `ig`, Facebook `fb`. |
| `entrega/imprimibles.pdf` | Tamaño carta: póster de mostrador, 8 tarjetas para bolsa y 12 stickers. |
| `entrega/src/` | `qr.py` (SVG), `render.cjs` (PDF, PNG y verificación de cada QR), `og.html` (imagen para compartir). |

Para cambiar precios: edita `data.js`, corre `node los-cunados/_tools/jsonld.cjs` y cambia `NEGOCIO.actualizado`.

## Por confirmar con el dueño

- [ ] WhatsApp de pedidos (al ponerlo en `NEGOCIO.whatsapp` aparece «Enviar por WhatsApp»).
- [ ] Dirección exacta, pin de Maps y horario de cada sucursal (Constitución y Zaragoza vienen de Uber Eats y directorios).
- [ ] Precio del plato grande (en la foto no se lee: ¿$108?) y del agua Hao Tea (el letrero está en blanco); qué lleva cada plato.
- [ ] Que «G. Asada» y «G. Tripa» sean gringa de asada y gringa de tripa.
- [ ] Qué postres hay ($38).
- [ ] Promociones reales, si tiene (hoy no se publica ninguna).
- [ ] Instagram y Facebook del negocio, para los QR `ig` y `fb`.
- [ ] Las demás preguntas de la ficha (transferencias, mesas, reseñas, redes).
