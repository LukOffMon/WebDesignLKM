# Lonchería Doña Chayo · propuesta

Ignacio López Rayón 204, Centro, Jesús María, Ags. WhatsApp de pedidos: 449 963 9198. Propuesta sin cerrar: `noindex` y fuera de `sitemap.xml`.

| Enlace | Para quién |
|---|---|
| [`/dona-chayo/`](https://lukoffmon.github.io/WebDesignLKM/dona-chayo/) | Quien está en su casa o en otro lado: menú, domicilio, recoger, distancia. Hule turquesa. |
| [`/dona-chayo/aqui/`](https://lukoffmon.github.io/WebDesignLKM/dona-chayo/aqui/) | Quien ya está en la lonchería: pide a su mesa, por rondas, y paga al final. Hule amarillo. |

Ficha de herramientas: [HERRAMIENTAS.md](HERRAMIENTAS.md), de [entorno.json](entorno.json).

## Cómo se sabe que el cliente está ahí

1. El celular da su ubicación; cuenta como «aquí» a 60 m del pin (`radio` en `data.js`), más el margen de error del GPS (hasta 60 m). Se vuelve a revisar si pasaron más de 10 minutos desde la última vez.
2. Si está lejos, no puede pedir a la mesa: se le ofrece domicilio con el mismo pedido.
3. Si el GPS no sirve bajo techo o no dio permiso, entra con la **clave** del cartel de la mesa (el QR ya la trae). El mensaje lo dice: «Entré con la clave, sin GPS. Confírmenme a la vista».

El mensaje de WhatsApp empieza distinto según el caso: 🟡 estoy en la lonchería, 🔵 domicilio, 🟢 recoger, 🧾 la cuenta. El sitio no tiene servidor: es una ayuda para que no se confundan, no un candado. Quien sepa falsear su GPS puede hacerlo; por eso la mesa se confirma a la vista.

La cuenta vive en el celular del cliente (se borra sola a las 6 horas sin moverse) y suma solo lo que confirmó haber mandado. La cuenta final la da la lonchería.

## Refrescos «si tienen»

Se piden preguntando, y el cliente dice qué hacer si no hay. El pedido lleva dos totales: si hay todo y si no hay lo que preguntó. En la mesa marca «sí había» o «no había» y su cuenta se ajusta.

## Archivos

| Archivo | Qué es |
|---|---|
| `data.js` | Negocio, menú, precios, clave y radio. Lo único que se edita para cambiar contenido. |
| `app.js` | Motor de las dos páginas. |
| `estilos.css` | Se incrusta en el HTML al generar. |
| `_tools/generar.mjs` | Escribe las dos páginas y el JSON-LD. **Después de cualquier cambio:** `node _tools/generar.mjs` y sube `VERSION` en `sw.js`. No edites los `index.html` a mano. |
| `_tools/platos.mjs`, `_tools/logo.py` | Dibujos de los platos y logo (la tilde de la ñ es una flauta). |
| `entrega/src/` | `img.cjs` (miniaturas e íconos), `qr.py` (QR), `imprimibles.cjs` (PDF). |

Los precios vienen de la foto del menú de pared recibida el 24 dic. 2026.

## Por confirmar con el dueño

- [ ] Horario (hoy no se publica ninguno). Se escribe en `horario`.
- [ ] Que en «Tortas y Sandwiches» el primer precio sea torta y el segundo sándwich.
- [ ] Precio de los licuados (en el menú no aparece) y del agua natural.
- [ ] Qué son los «Chncos» de fresa, chocolate y vainilla ($35); se puso «Chocos».
- [ ] Qué lleva la orden mixta y de qué puede ser la orden y media.
- [ ] Qué refrescos manejan y si todos cuestan $30 (600 ml).
- [ ] Cuántas mesas hay y si están numeradas (los carteles van de la 1 a la 8, más uno sin número).
- [ ] Costo y zona del envío; si aceptan tarjeta o transferencia.
- [ ] Quién contesta el WhatsApp en horas de comida: de eso depende que pedir desde la mesa funcione.
- [ ] Los otros números de la lona (449 263 5305 y 449 489 7358): hoy no se publican.
- [ ] Si aceptan el logo nuevo y si tienen fotos reales. Las de la lona son muy chicas; hoy todo está ilustrado y el pie lo dice.

## Al cerrar trato

Quitar `noindex` (en `_tools/generar.mjs`), agregar las dos URL a `sitemap.xml`, quitar `badge: "Propuesta"` en `GROUPS`, cambiar «Propuesta de sitio» en el pie y poner el enlace en su WhatsApp Business y Google Maps.
