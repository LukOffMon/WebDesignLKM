# Clabeo · Tarjetas de transferencia digitales

Sitio de venta, editor de tarjetas, página pública de cada tarjeta y QR personalizado. HTML, CSS y JS sin frameworks ni paso de build; todo autoalojado (cero CDN, cero analítica). Los datos bancarios no salen del navegador hasta que el distribuidor publica una tarjeta.

- Sitio: `https://lukoffmon.github.io/WebDesignLKM/clabeo/`
- Tarjeta de ejemplo: `https://lukoffmon.github.io/WebDesignLKM/clabeo/t/?id=taqueria-don-chuy-7k3q`

## Flujo del distribuidor: crear → publicar → entregar

1. Abre `clabeo/?modo=distribuidor` una vez. El modo queda recordado en ese navegador (para salir: botón "Salir" o `?modo=cliente`).
2. **Crear:** llena los datos del cliente (titular, CLABE, banco, logo), elige estructura, temática y QR. El editor valida la CLABE (dígito de control) y la tarjeta (Luhn), y detecta el banco con los primeros 3 dígitos.
3. **Publicar:** en *Exportar → Publicar (descargar JSON)* se descarga `<slug>.json`. Súbelo a `clabeo/t/data/` y haz commit. GitHub Pages lo publica en uno o dos minutos en `t/?id=<slug>`.
4. **Entregar:** *ZIP de entrega* incluye el JSON, los PNG sin marca de agua (historia, cuadrado, tarjeta y placas de 10 × 15 y 15 × 20 cm a 300 dpi), `qr.png` (300 dpi), `qr.svg` y un `LEEME.txt` con el enlace público.
5. **Imprimir (recomendado):** con el JSON ya en `t/data/`, corre `node clabeo/herramientas/entregar.cjs <slug> [cliente]` desde la raíz del repo. Deja en `clabeo/entregas/<cliente>/` las placas con y sin sangrado, las imágenes para redes, el QR suelto (PNG de 8 cm a 300 dpi y SVG) e `imprimir.pdf` con medidas reales, marcas de corte y la ficha para la imprenta. Se detiene si algún QR no lleva exactamente a la página pública o si las páginas del PDF no miden lo que deben.
6. Comprueba el enlace público y escanea la pieza impresa con dos teléfonos antes de entregar.

Para placas de mostrador usa la estructura **Estándar Clabeo (placa)**: es el estándar de la casa para todos los clientes. Sus reglas (colores, tamaños mínimos del QR, sangrado, materiales) están en [`ESTANDAR.md`](ESTANDAR.md). Clientes: Pasteko (`entregas/pasteko/`) Tamales El Abuelo (`entregas/tamales-el-abuelo/`, con la marca digital que les hicimos a partir de su lona) y Las Milpas (`entregas/las-milpas/`).

Para clientes VIP con menú está la estructura **Ticket (placa)** (`ticket-placa`). Es un ticket de papel sobre el color de la marca, con el QR y sus platillos más pedidos. Sus datos opcionales van en el JSON publicado:
- `datos.ticket`: lema, lugar, destacados, cierre y pie.
- `carta`: el menú digital completo, con secciones de bloques `etiquetas`, `llaves` y `lista` y fotos entre secciones. Se muestra como vista propia en `#menu`.
- `pagina.tema: "marca"`: la página toma los colores de la tarjeta.

Una cuenta puede ser solo `celular`: transferencia a celular por DiMo, cuando el cliente aún no da su CLABE.

Para cambiar una tarjeta ya publicada: ábrela en *Mis tarjetas* (mismo navegador), edítala y vuelve a descargar el JSON. El slug no cambia, así que el enlace y el QR impresos siguen sirviendo.

> El modo distribuidor **no es seguridad**: el sitio es estático y cualquiera que conozca `?modo=distribuidor` puede activarlo. Solo esconde herramientas. Lo que protege la publicación es que solo quien tiene acceso al repositorio puede subir JSON a `t/data/`.

## Tarjetas personales (para presentarse)

La contraparte de la tarjeta de cobro: frente, reverso, QR y página de contacto. El editor está en `clabeo/personal/` y comparte con el de cobro el modo distribuidor.

1. **Diseñar:** datos, 6 estructuras, 10 estilos, letra, colores, líneas de fondo y logo. También se puede enlazar una tarjeta de cobro ya publicada.
2. **Publicar:** en modo distribuidor se descarga `<slug>.json`. Súbelo a `clabeo/p/data/`; queda en `p/?id=<slug>`.
3. **Imprimir:** el frente y el reverso salen a 90 × 50 mm con 3 mm de sangrado. Mientras la tarjeta no esté publicada, su QR lleva el contacto completo (vCard) y sirve sin internet; ya publicada, abre su página.

Las que se hacen a la medida, como la de Markos Macías (`mk-abogados/tarjeta/`), viven en la carpeta del cliente.

## Archivos

| Archivo | Qué hace |
|---|---|
| `ESTANDAR.md` | El estándar de la placa con QR: reglas para cualquier cliente futuro. |
| `herramientas/` | `entregar.cjs` (arma la entrega impresa de una tarjeta publicada) y `renderizar.html`, la página que usa para dibujar. |
| `entregas/<cliente>/` | Lo que se manda a imprimir y se le da a cada cliente, con su `LEEME.md`. |
| `config.js` | `CONFIG`: WhatsApp y nombre del distribuidor, ciudad, paquetes, placas, `baseURL`, `descargaLibre`. |
| `bancos.js` | Catálogo de claves SPEI, validación de CLABE y Luhn, formatos y avisos de datos sensibles. |
| `plantillas.js` | 11 estructuras (la primera es el Estándar), 12 temáticas, patrones, fuentes, estado inicial y utilidades de color y contraste. |
| `render.js` | Motor de canvas: única fuente de verdad para la vista previa, los PNG, los ejemplos y la página pública. |
| `qr.js` | QR personalizado (módulos, ojos, logo, marco), exportación SVG y verificación con jsQR. |
| `compartir.js` | Slugs, enlace público y enlace de vista previa comprimido en el `#hash`. |
| `zip.js` | Escritor ZIP mínimo (método *store*). |
| `ejemplos.js` | Tarjetas de ejemplo con datos ficticios y CLABE válida. |
| `editor.js`, `sitio.js` | Interfaz del editor y del sitio de venta. |
| `t/` | Página pública (`?id=<slug>` o `#<hash>`) y `t/data/*.json`. |
| `personales.js` | Modelo, estructuras, estilos, dibujo, vCard y ejemplos (ficticios) de las tarjetas personales. |
| `personal/`, `p/` | Editor de tarjetas personales y página pública (`p/data/*.json`). |
| `vendor/` | `qrcode-generator` 2.0.4 y `jsQR` 1.4.0 (MIT y Apache 2.0). |
| `fonts/` | Bricolage Grotesque, Inter, JetBrains Mono, Fraunces, Pacifico, Bebas Neue, League Spartan y Besley (OFL). |
| `tests/` | Pruebas (`verificar.cjs`) y generadores de ejemplos e imágenes. |

## Mantenimiento

- Al cambiar cualquier archivo del sitio, sube `VERSION` en `sw.js`; si no, los visitantes siguen viendo la versión en caché.
- Ejemplos publicados: `node clabeo/tests/generar-ejemplos.mjs` (desde la raíz del repo) regenera `t/data/` a partir de `ejemplos.js`.
- Imágenes: con el repo servido (`python3 -m http.server 8765`), `node clabeo/tests/generar-imagenes.cjs` rehace `img/og.png` y los íconos de la PWA.
- Imagen para compartir del editor personal: `node clabeo/tests/og-personal.cjs`.
- Pruebas: con el repo servido, `node clabeo/tests/personales.cjs` y `node clabeo/tests/verificar.cjs` (requiere Playwright con Chromium). Las capturas se guardan fuera del repo (variable `SALIDA`).

## Por confirmar

- Ciudad (`CONFIG.ciudad`). El dueño de Clabeo es LKM’r Company, WhatsApp 449 209 4034 (`CONFIG.distribuidor`, `CONFIG.whatsapp`).
- Precios de los paquetes (`CONFIG.paquetes[].precio`). Sin precio se muestra "Cotiza por WhatsApp".
- Tamaños y materiales de las placas (`CONFIG.placas`). Propuesta: 10 × 15 y 15 × 20 cm en acrílico, PVC o sticker.
- Pasteko: nombre del titular de la tarjeta (no se puso para no inventarlo) y si quieren agregar su CLABE de 18 dígitos (sirve para transferir desde cualquier banco con SPEI; la tarjeta sola también funciona en la mayoría de las apps). Ver `entregas/pasteko/LEEME.md`.
- Las Milpas (Mercado Pago): probar que el 449 265 7985 recibe transferencias de otros bancos, el nombre completo de Sergio y, si se puede, su CLABE de Mercado Pago. Ver `entregas/las-milpas/LEEME.md`.
- Tamales El Abuelo: que el 449 287 6424 tenga WhatsApp (el botón «Enviar comprobante» de su página abre WhatsApp) y que la tarjeta Azteca esté a nombre de Luis Jonathan Pérez Luna, como dice su letrero.
- Dominio propio (si lo habrá): cambiar `baseURL` en `config.js` y `canonical`/Open Graph en `index.html`. Ojo: los QR ya impresos apuntan a la `baseURL` anterior.
- Si se mantiene la descarga libre del PNG con marca de agua (`CONFIG.descargaLibre`).
- Las claves SPEI de `bancos.js` salen del catálogo de participantes de Banxico; conviene revisarlas contra la lista vigente (Klar, Stori, Albo y Ualá se eligen a mano porque no se confirmó su clave).
