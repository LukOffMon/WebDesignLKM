# Clabeo · Tarjetas de transferencia digitales

Sitio de venta, editor de tarjetas, página pública de cada tarjeta y QR personalizado. HTML, CSS y JS sin frameworks ni paso de build; todo autoalojado (cero CDN, cero analítica). Los datos bancarios no salen del navegador hasta que el distribuidor publica una tarjeta.

- Sitio: `https://lukoffmon.github.io/WebDesignLKM/clabeo/`
- Tarjeta de ejemplo: `https://lukoffmon.github.io/WebDesignLKM/clabeo/t/?id=taqueria-don-chuy-7k3q`

## Flujo del distribuidor: crear → publicar → entregar

1. Abre `clabeo/?modo=distribuidor` una vez. El modo queda recordado en ese navegador (para salir: botón "Salir" o `?modo=cliente`).
2. **Crear:** llena los datos del cliente (titular, CLABE, banco, logo), elige estructura, temática y QR. El editor valida la CLABE (dígito de control) y la tarjeta (Luhn), y detecta el banco con los primeros 3 dígitos.
3. **Publicar:** en *Exportar → Publicar (descargar JSON)* se descarga `<slug>.json`. Súbelo a `clabeo/t/data/` y haz commit. GitHub Pages lo publica en uno o dos minutos en `t/?id=<slug>`.
4. **Entregar:** *ZIP de entrega* incluye el JSON, los PNG sin marca de agua (historia, cuadrado, tarjeta y placas de 10 × 15 y 15 × 20 cm a 300 dpi), `qr.png` (300 dpi), `qr.svg` y un `LEEME.txt` con el enlace público.
5. Comprueba el enlace público y escanea el QR antes de imprimir.

Para cambiar una tarjeta ya publicada: ábrela en *Mis tarjetas* (mismo navegador), edítala y vuelve a descargar el JSON. El slug no cambia, así que el enlace y el QR impresos siguen sirviendo.

> El modo distribuidor **no es seguridad**: el sitio es estático y cualquiera que conozca `?modo=distribuidor` puede activarlo. Solo esconde herramientas. Lo que protege la publicación es que solo quien tiene acceso al repositorio puede subir JSON a `t/data/`.

## Archivos

| Archivo | Qué hace |
|---|---|
| `config.js` | `CONFIG`: WhatsApp y nombre del distribuidor, ciudad, paquetes, placas, `baseURL`, `descargaLibre`. |
| `bancos.js` | Catálogo de claves SPEI, validación de CLABE y Luhn, formatos y avisos de datos sensibles. |
| `plantillas.js` | 10 estructuras, 12 temáticas, patrones, fuentes, estado inicial y utilidades de color y contraste. |
| `render.js` | Motor de canvas: única fuente de verdad para la vista previa, los PNG, los ejemplos y la página pública. |
| `qr.js` | QR personalizado (módulos, ojos, logo, marco), exportación SVG y verificación con jsQR. |
| `compartir.js` | Slugs, enlace público y enlace de vista previa comprimido en el `#hash`. |
| `zip.js` | Escritor ZIP mínimo (método *store*). |
| `ejemplos.js` | Tarjetas de ejemplo con datos ficticios y CLABE válida. |
| `editor.js`, `sitio.js` | Interfaz del editor y del sitio de venta. |
| `t/` | Página pública (`?id=<slug>` o `#<hash>`) y `t/data/*.json`. |
| `vendor/` | `qrcode-generator` 2.0.4 y `jsQR` 1.4.0 (MIT y Apache 2.0). |
| `fonts/` | Bricolage Grotesque, Inter, JetBrains Mono, Fraunces, Pacifico y Bebas Neue (OFL). |
| `tests/` | Pruebas (`verificar.cjs`) y generadores de ejemplos e imágenes. |

## Mantenimiento

- Al cambiar cualquier archivo del sitio, sube `VERSION` en `sw.js`; si no, los visitantes siguen viendo la versión en caché.
- Ejemplos publicados: `node clabeo/tests/generar-ejemplos.mjs` (desde la raíz del repo) regenera `t/data/` a partir de `ejemplos.js`.
- Imágenes: con el repo servido (`python3 -m http.server 8765`), `node clabeo/tests/generar-imagenes.cjs` rehace `img/og.png` y los íconos de la PWA.
- Pruebas: con el repo servido, `node clabeo/tests/verificar.cjs` (requiere Playwright con Chromium). Las capturas se guardan fuera del repo (variable `SALIDA`).

## Por confirmar

- WhatsApp y nombre del distribuidor, ciudad (`CONFIG.whatsapp`, `CONFIG.distribuidor`, `CONFIG.ciudad`). Mientras estén en `null`, los botones dicen "número por confirmar".
- Precios de los paquetes (`CONFIG.paquetes[].precio`). Sin precio se muestra "Cotiza por WhatsApp".
- Tamaños y materiales de las placas (`CONFIG.placas`). Propuesta: 10 × 15 y 15 × 20 cm en acrílico, PVC o sticker.
- Dominio propio (si lo habrá): cambiar `baseURL` en `config.js` y `canonical`/Open Graph en `index.html`. Ojo: los QR ya impresos apuntan a la `baseURL` anterior.
- Si se mantiene la descarga libre del PNG con marca de agua (`CONFIG.descargaLibre`).
- Las claves SPEI de `bancos.js` salen del catálogo de participantes de Banxico; conviene revisarlas contra la lista vigente (Klar, Stori, Albo y Ualá se eligen a mano porque no se confirmó su clave).
