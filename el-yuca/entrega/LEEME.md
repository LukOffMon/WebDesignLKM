# El Yuca · cocina yucateca — kit de venta y entrega

Sitio: https://lukoffmon.github.io/WebDesignLKM/el-yuca/
Sucursales (cliente): Centro · Larreategui 449 916 50 15 · Norte · Cuatro Hojas 449 438 02 80 · IG @elyuca_ags
Contacto LKM'r en la propuesta: 449 209 4034.

## Archivos

| Archivo | Para qué |
|---|---|
| `propuesta.pdf` | Propuesta de 4 páginas (qué reciben, kit QR, siguientes pasos y QR para probar). Sin precio: el precio se platica aparte. |
| `imprimibles.pdf` | Carta: 2 tarjetas de mesa 4 × 6 in (Centro y Norte), póster de mostrador con las promos, 9 stickers de 2.3 in y 8 tarjetas para la bolsa 3.5 × 2 in. |
| `tarjeta-mesa-centro.png` / `tarjeta-mesa-norte.png` | Tarjetas de mesa solas a 300 dpi (1200 × 1800 px) para la imprenta. |
| `poster-mostrador.png` | Póster de la caja a 300 dpi. |
| `historia-instagram.png` | Historia 1080 × 1920 para anunciar el sitio (link en la bio). |
| `qr/*.svg` / `qr/*.png` | Los 6 QR con su logo. El SVG es para imprenta. |

## Los QR (todos verificados con dos lectores, hasta 180 px)

| QR | Abre | Qué hace el sitio |
|---|---|---|
| `mesa-centro` | `?t=mc` | Bienvenida “arma tu orden y enséñasela al mesero”, baja a la carta y deja elegida la sucursal Centro. |
| `mesa-norte` | `?t=mn` | Lo mismo con Norte (Cuatro Hojas). |
| `mostrador` | `?t=mo` | Abre en la promo del día. |
| `llevar` | `?t=ll` | “¿Se te antojó otra vez?” y baja a la calculadora de cochinita por kilo. |
| `sticker` | `?t=st` | Bienvenida y carta. |
| `ig` | `?t=ig` | Para la bio de Instagram y la historia. |

Los códigos son cortos a propósito: así el QR queda en versión 6 y el logo no tapa el patrón de alineación.

## Mensaje para enviar

Hola, buen día. ¿Hablo con El Yuca? 🐷

Les escribo de LKM'r: hacemos páginas y menús digitales para restaurantes de Aguascalientes. Les preparé un sitio para El Yuca, ya con su carta completa, sus precios, sus colores y los íconos de sus cuadros:
https://lukoffmon.github.io/WebDesignLKM/el-yuca/

Lo que tiene:
• La promo de hoy aparece sola (martes de panuchos, miércoles 3x2 de Yuca-Kekas, jueves de yuca-quiles, viernes de cervezas).
• Un reloj que avisa cuánto falta para que se acaben los yuca-quiles de la 1:00 pm.
• El cliente arma su orden con extras y se la enseña al mesero con el total.
• Calculadora de cochinita por kilo para fiestas.
• Sus dos sucursales con llamar, cómo llegar, Uber Eats e Instagram.

Además les dejo listo el kit de QR: tarjetas de mesa para Centro y Norte, póster para la caja, stickers, tarjetas para la bolsa y una historia de Instagram. Cada QR saluda distinto según dónde lo escanean.

Les mando la propuesta en PDF. Solo necesito que me confirmen horario, direcciones y un par de precios para dejarlo al 100 %.

¿Con quién lo puedo platicar?

## Si preguntan…

- **¿Hay que descargar algo?** No. Se abre con la cámara del celular. Si quieren, se instala como app.
- **¿Y si cambian precios o promos?** Se actualiza la página y los QR impresos siguen sirviendo.
- **¿Reciben pedidos por WhatsApp?** Hoy el botón llama a la sucursal (la carta trae teléfonos fijos). Si tienen WhatsApp de pedidos, se cambia en un minuto y la orden llega escrita con total.
- **¿Sale en Google?** Está marcado `noindex` mientras es propuesta. Al cerrar trato se quita y queda listo para Google (ya trae los datos de restaurante y sucursales).

## Antes de entregar

- [ ] Quitar `<meta name="robots" content="noindex">` de `el-yuca/index.html`.
- [ ] Horario de cada sucursal y dirección exacta (hoy “Cómo llegar” abre una búsqueda de Google Maps).
- [ ] Precio del pay de queso con zarzamora (la foto tiene reflejo; parece $54) y del agua de pitaya-piña (escrita a mano, parece $35).
- [ ] La cerveza tapada junto a “Corona” ($42) — ¿Victoria? Hoy solo dice Corona.
- [ ] Liga de su página de Facebook y de su tienda en Uber Eats (hoy son búsquedas).
- [ ] ¿WhatsApp para pedidos? (ver arriba).
- [ ] Fotos de los platillos: hoy el sitio usa las 3 fotos reales del local; con fotos de comida se suman a la carta.
- [ ] Imprimir una tarjeta de prueba y escanearla con iPhone y Android.

## Volver a generar los archivos

Desde la raíz del repo (requiere `pip install qrcode opencv-python-headless zxing-cpp pillow` y Playwright):

```
python3 -m http.server 8765 &
python3 el-yuca/entrega/src/qr.py      # QR (si cambia la dirección)
node el-yuca/entrega/src/render.js     # capturas, PDFs y PNG
python3 el-yuca/entrega/src/check.py   # lee cada QR y confirma su dirección
```

Textos en `src/propuesta.html`, `src/imprimibles.html` y `src/story.html`. Si cambia una promo, cámbiala en `el-yuca/data.js` (`promos`) y en el póster (`imprimibles.html`, lista `P`).
