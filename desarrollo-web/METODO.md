# Método de desarrollo web LKM’r

Cada sitio nuevo pasa por cuatro pasos y siempre en este orden: entender el lugar, asignar herramientas, construir y entregar con ficha. La página pública es `desarrollo-web/index.html`; las reglas viven en `desarrollo-web/herramientas.js`, que es la fuente única.

## 1. Entender el lugar (`entorno.json`)

En la carpeta del cliente se escribe `entorno.json` con lo que se sabe del negocio. Las claves son las de `PREGUNTAS` en `herramientas.js`:

| Clave | Valores | Qué decide |
|---|---|---|
| `negocio` | texto | Título de la ficha |
| `giro` | `restaurante`, `comida-llevar`, `tienda`, `autos`, `citas`, `salud`, `profesional`, `oficio`, `otro` | Casi todo |
| `sucursales` | número | Selector de sucursal, Rojo 87 Cadena (3 o más) |
| `mesas`, `para_llevar`, `citas`, `urgencias` | `"si"`, `"no"`, `""` (no sé) | Cómo atiende |
| `sillas` | número | Precio de Sillaviva |
| `catalogo` | `ninguno`, `fijo`, `cambia` | Catálogo del sitio o Vitrinalo |
| `carta_con_precios`, `fotos_reales` | sí/no/no sé | Si se publican precios; pendientes |
| `transferencias` | sí/no/no sé | Clabeo y Veraspei |
| `whatsapp_fuera_horario`, `lo_buscan`, `resenas_pocas`, `clientes_regresan`, `redes`, `impresos` | sí/no/no sé | Veladín, Alumbria, Voztrella, PWA, kit para redes, QR, impresos |
| `equipo`, `senal_mala` | sí/no/no sé | Plan de Rojo 87, PWA |
| `tecnologia` | `bajo`, `medio`, `alto` | Que no se meta lo que nadie va a operar |
| `marco` | `whatsapp`, `papel`, `sistema`, `celular` | Si ya usa un sistema, no se duplica |
| `presupuesto` | `"0"`, `"500"`, `"1500"`, `"3000"` o `""` (sin tope) | Lo que no cabe queda en «conviene después» |
| `notas` | texto | Se copia al final de la ficha |

Lo que no se sabe va como `""`: la ficha lo pone en «Por confirmar con el dueño». No se inventa. La página también genera este archivo (botón «Descargar entorno.json»). Hay cuatro ejemplos en `desarrollo-web/ejemplos/`.

## 2. Asignar herramientas (`HERRAMIENTAS.md`)

```
node desarrollo-web/diagnostico.mjs <carpeta>/entorno.json > <carpeta>/HERRAMIENTAS.md
```

Cada herramienta queda en **aplica**, **conviene después** o **no aplica**, con su razón. Los servicios se evalúan primero y en orden de impacto (Rojo 87, Clabeo, Veraspei, Sillaviva, Vitrinalo, Veladín, Voztrella, Alumbria), y el presupuesto se reparte en ese orden. Los componentes del sitio dependen de lo que ya decidieron los servicios: si Rojo 87 Completo aplica, no se pone «Mi orden» ni reserva por WhatsApp, y Veladín no aplica porque lo cubre el Concierge.

La ficha es un punto de partida, no una orden: si hay una razón del lugar que las reglas no ven, se cambia el estado a mano y se explica en la ficha. Si la razón se va a repetir con otros clientes, se agrega la regla a `herramientas.js`.

## 3. Construir

- Se integran todas las que **aplican**, desde el inicio y con datos reales del negocio.
- Las de **conviene después** se mencionan en la propuesta, pero no se construyen.
- Las de **no aplica** no se ponen, aunque se vean bien.
- Reglas de la casa (README): solo fotos reales, sin precios sin carta real, sin testimonios ni cifras inventadas, HTML/CSS/JS sin frameworks, fuentes propias, sin cookies ni analítica, `lang="es-MX"`, canonical, Open Graph, JSON-LD, mobile first.
- Los servicios se enlazan a su sitio (`../voztrella/`, etc.) y sus precios se toman de `herramientas.js`.

## 4. Entregar con ficha

Antes de entregar se corre `node desarrollo-web/_tools/revisar.mjs <carpeta>`: revisa las reglas de la casa y las adversidades (sin señal, sin JavaScript, almacenamiento bloqueado, 320 a 1440 px, letra al 200 %, accesibilidad). Los errores se corrigen; los avisos se corrigen o se explican en el `LEEME.md`.

Al terminar se llena la sección «Cómo quedó en el sitio» de `HERRAMIENTAS.md`: dónde vive cada herramienta (sección, archivo, QR) y qué se decidió. La propuesta del cliente (si la hay) resume aplica / después / no aplica con sus costos, y el `LEEME.md` de la carpeta enlaza la ficha.

## Mantener la caja de herramientas

- Herramienta nueva: súmala a `HERRAMIENTAS` y su regla a `reglas()` y a `ORDEN` en `herramientas.js`.
- Después de cualquier cambio en `herramientas.js`: `node desarrollo-web/_tools/catalogo.mjs` (reescribe la caja de herramientas en `index.html`) y vuelve a correr los ejemplos.
- Cambio de precio: en `herramientas.js` y en el sitio del producto.
