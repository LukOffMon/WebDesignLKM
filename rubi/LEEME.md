# Rubí · Distribuidora de Abarrotes · propuesta

Surte a tiendas, misceláneas y negocios de Aguascalientes. WhatsApp de pedidos: 449 510 5144. Propuesta sin cerrar: `noindex` y fuera de `sitemap.xml`. Ficha: [HERRAMIENTAS.md](HERRAMIENTAS.md), de [entorno.json](entorno.json).

| Página | Para qué |
|---|---|
| `rubi/` | Qué es, qué hace y qué no. El logo tiene siete piezas y cada una contesta una duda; se encienden al bajar. Calculadora de dinero dormido, cuaderno y lista de sí y no. |
| `rubi/catalogo/` | Los productos con sus presentaciones. Se tocan, se buscan o se escriben de corrido («2 aceite 123»), y la lista sale por WhatsApp. |
| `rubi/tarjeta/` | Tarjeta de contacto empresarial: se voltea para mostrar el QR, guarda el contacto, se comparte y se baja como imagen. |
| `clabeo/t/?id=abarrotes-rubi-r7b1` | Tarjeta de transferencia **de muestra**: CLABE en ceros, que ningún banco acepta. |

## Cambiar algo

1. Productos, teléfono y dirección del sitio: `datos.js`. Textos de las páginas: `_tools/construir.mjs`. No edites los `index.html` a mano.
2. `node rubi/_tools/construir.mjs`, y `node rubi/_tools/imagenes.cjs` si cambió el teléfono o la marca.
3. Sube `VERSION` en `sw.js`.
4. Pruebas: `node rubi/_tools/probar-lista.cjs` (lector de listas) y `node rubi/_tools/probar.cjs` (recorrido completo, con el mensaje de WhatsApp y los QR).

## Poner la cuenta oficial

En `clabeo/t/data/abarrotes-rubi-r7b1.json`: llena `cuentas[0].banco`, `cuentas[0].clabe` y `datos.titular`; cambia `datos.cta`, `datos.mensaje` y `qr.textoMarco`; borra `"ejemplo": true`. En `datos.js` pon `pagoMuestra: false` y vuelve a construir. El enlace no cambia.

## Decisiones

- **Cigarros:** vienen en su catálogo y no se publican. La ley mexicana de control del tabaco prohíbe anunciarlos y venderlos por internet.
- **Ketorolaco y Treda:** vienen en su catálogo y no se publican hasta confirmar si necesitan receta.
- **Marca:** el logo se volvió a trazar en vector a partir de la captura; colores del mismo catálogo (#132458 y #C22E2A). Letras: Besley y Figtree (OFL).
- Sin fotos: no hay fotos reales del negocio.

## Por confirmar con el dueño

- [ ] Que 449 510 5144 sea el WhatsApp que contesta pedidos.
- [ ] Banco, CLABE y titular de la cuenta.
- [ ] Días de reparto por zona y si entregan en otros municipios.
- [ ] Si venden a particulares y si dan crédito o aceptan efectivo, tarjeta o transferencia.
- [ ] Que el catálogo esté al día y qué productos no se venden por pieza.
- [ ] Logo original en buena calidad y fotos reales (camioneta, bodega, entregas).

## Al cerrar trato

Quitar `noindex` en `_tools/construir.mjs`, agregar las tres páginas a `sitemap.xml`, quitar `badge: "Propuesta"` en `GROUPS` y «Propuesta de sitio» en el pie.
