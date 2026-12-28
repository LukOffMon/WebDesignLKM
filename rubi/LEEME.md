# Rubí · Distribuidora de Abarrotes · propuesta

Surte a tiendas, misceláneas y negocios de Aguascalientes. WhatsApp de pedidos: 449 510 5144. Propuesta sin cerrar: `noindex` y fuera de `sitemap.xml`. Ficha: [HERRAMIENTAS.md](HERRAMIENTAS.md), de [entorno.json](entorno.json).

| Página | Para qué |
|---|---|
| `rubi/` | La tienda que abre. Seis huecos para empezar el pedido, siete respuestas, cinco pasillos, reparto, calculadora, cuaderno y dudas. |
| `rubi/catalogo/` | Los productos con sus presentaciones. Se tocan, se buscan o se escriben de corrido («2 aceite 123»), y la lista sale por WhatsApp. |
| `rubi/tarjeta/` | Tarjeta de contacto empresarial: se voltea para mostrar el QR, guarda el contacto, se comparte y se baja como imagen. |
| `clabeo/t/?id=abarrotes-rubi-r7b1` | Tarjeta de transferencia **de muestra**: CLABE en ceros, que ningún banco acepta. |

## Cambiar algo

1. Productos, teléfono y dirección del sitio: `datos.js`. Textos de las páginas: `_tools/construir.mjs`. No edites los `index.html` a mano.
2. `node rubi/_tools/construir.mjs` y luego `node rubi/_tools/imagenes.cjs` si cambian dibujos, marca, teléfono o dirección del QR.
3. Sube `VERSION` en `sw.js`.
4. Pruebas: `node rubi/_tools/probar-lista.cjs` (lector de listas) y `node rubi/_tools/probar.cjs` (recorrido completo, con el mensaje de WhatsApp y los QR).

## La tienda que abre

Quien atiende la tienda está en el mostrador con el celular en una mano. Desde la primera pantalla puede ver el surtido, abrir el catálogo o pedir una cotización.

- **Identidad.** Rótulo pintado de tienda mexicana: rojo rubí, vino, crema y maíz, con el azul del logo. Títulos en Sansita, texto en Figtree. El personaje, **el Rubí**, es el logo con mandil, bigote y lápiz.
- **Personaje y escena.** Se generaron con IA (Codex) a partir del logo; son una propuesta, no fotos del negocio. Los originales están en `_tools/arte/maestro.webp` y `_tools/arte/escena.webp`. Se recortaron para quitar fruta, que Rubí no vende.
- **Productos.** El dibujo editable es `_tools/arte/anaquel.svg`. Para rehacer `img/`: `node rubi/_tools/arte/render.cjs CARPETA` y luego `python rubi/_tools/arte/pintar.py CARPETA` (pide Pillow y numpy). `_tools/arte.mjs` elige el dibujo de cada producto por nombre y grupo; la construcción se detiene si alguno queda sin dibujo. Las etiquetas son genéricas, sin marcas reales.
- **Peso.** La portada debe abrir con menos de 700 KB; `probar.cjs` lo revisa.
- **Cortina.** La secuencia y su final están en `estilos.css`. El script de cabecera comprueba `sessionStorage` con la clave `rubi-abierta` antes de pintar. Para volver a verla abre una sesión nueva. Se omite al entrar por ancla, con movimiento reducido y al tocar, teclear o desplazar. Sin JavaScript se abre sola en cada carga.
- **Huecos.** `faltan` usa nombres exactos del catálogo y la primera presentación del producto. `app.js` lee y escribe `rubi-lista` con el mismo formato que `catalogo.js`. Al quitar se retira la línea de esa presentación por pieza. Las demás presentaciones, unidades y los datos del negocio se conservan. «Ver y mandar» abre `catalogo/#lista`. Si el navegador bloquea el almacenamiento, ese enlace lleva los identificadores seleccionados en el fragmento. Sin JavaScript cada hueco enlaza a su familia.
- **Caras.** En escritorio se elige una faceta o una pregunta y se puede avanzar o retroceder con flechas. En teléfono y sin JavaScript las siete respuestas aparecen seguidas.
- **Pruebas.** `_tools/probar.cjs` usa Playwright y el lector local jsQR. Revisa apertura, selección, movimiento reducido, lectura sin JavaScript, mensaje, tarjeta, QR en pantalla y en PNG, peso y anchos con letra normal y doble. Para guardar capturas dentro del repo en PowerShell usa `$env:SALIDA="$pwd/rubi/_tools/.vista"`. Ejecuta también `node desarrollo-web/_tools/revisar.mjs rubi rubi/catalogo rubi/tarjeta`.

## Poner la cuenta oficial

En `clabeo/t/data/abarrotes-rubi-r7b1.json`: llena `cuentas[0].banco`, `cuentas[0].clabe` y `datos.titular`; cambia `datos.cta`, `datos.mensaje` y `qr.textoMarco`; borra `"ejemplo": true`. En `datos.js` pon `pagoMuestra: false` y vuelve a construir. El enlace no cambia.

## Decisiones

- **Cigarros:** vienen en su catálogo y no se publican. La ley mexicana de control del tabaco prohíbe anunciarlos y venderlos por internet.
- **Ketorolaco y Treda:** vienen en su catálogo y no se publican hasta confirmar si necesitan receta.
- **Marca:** el logo se volvió a trazar en vector a partir de la captura; el azul #132458 es el del catálogo. Letras: Sansita y Figtree (OFL).
- Sin fotos: no hay fotos reales del negocio. Todo lo que se ve es ilustración.

## Por confirmar con el dueño

- [ ] Que 449 510 5144 sea el WhatsApp que contesta pedidos.
- [ ] Banco, CLABE y titular de la cuenta.
- [ ] Días de reparto por zona y si entregan en otros municipios.
- [ ] Si venden a particulares y si dan crédito o aceptan efectivo, tarjeta o transferencia.
- [ ] Que el catálogo esté al día y qué productos no se venden por pieza.
- [ ] Logo original en buena calidad y fotos reales (camioneta, bodega, entregas).

## Al cerrar trato

Quitar `noindex` en `_tools/construir.mjs`, agregar las tres páginas a `sitemap.xml`, quitar `badge: "Propuesta"` en `GROUPS` y «Propuesta de sitio» en el pie.
