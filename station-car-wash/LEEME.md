# Station Car Wash · propuesta

Autolavado en Prol. Gral. Ignacio Zaragoza 720, Valle de las Trojes, Aguascalientes. Dueño: Zetina.
Sitio: https://lukoffmon.github.io/WebDesignLKM/station-car-wash/ (propuesta sin cerrar: `noindex` y franja «Vista previa»).

- Ficha de herramientas: [HERRAMIENTAS.md](HERRAMIENTAS.md) (de [entorno.json](entorno.json) con `desarrollo-web/diagnostico.mjs`).
- Mensajes para el dueño y datos por confirmar: [MENSAJE.md](MENSAJE.md).

## Archivos

- `index.html` · secciones y JSON-LD `AutoWash` con paquetes y Wi‑Fi.
- `data.js` · precios reales de la «Lista de precios 2026» (5 tamaños), paquetes, servicios sueltos. **Al cambiar precios, se edita solo aquí** (y los rangos del JSON-LD).
- `pixelcars.js` · motor de autos en pixel art: 5 modelos genéricos (hatchback, sedán, camioneta de lujo, deportivo, pickup 4x4), 9 colores, rines que giran, reflejos y máscara de lodo.
- `app.js` · paquetes y precios, «Ya estoy aquí» (ubicación ≤120 m → Wi‑Fi y asesor de paquete; contraseña en `WIFI`), túnel animado (cielo según la hora de Ags.), juego «Lávalo tú», antes y después, «¿Hay lugar?» por WhatsApp, desfile, tarjeta de sellos demo, horario y «Abierto / Cerrado» en vivo, sonidos, app instalable.
- `styles.css` · mobile first; fuentes propias en `fonts/` (Anton y Silkscreen de Fontsource, OFL; Inter del repo).
- `sw.js` · sube `VERSION` al cambiar el sitio.
- `vendor/qrcode-generator.js` · QR del Wi‑Fi en pantalla (Kazuhiko Arase, MIT), se carga solo al abrirlo.
- `entrega/` · `imprimibles.pdf` (póster de caja, tarjetas de mesa, colgantes de espejo) y `qr/`. Se regenera con `python3 station-car-wash/entrega/src/qr.py` y `node station-car-wash/entrega/src/render.cjs` (verifica cada QR).

## Al cerrar trato

Quitar `noindex` y la franja, agregar la URL a `sitemap.xml` y pedir a Zetina que ponga el enlace en su ficha de Google Maps.
