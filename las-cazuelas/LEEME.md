# Las Cazuelas · Cenaduría El Buen Sabor · propuesta

Cenaduría en C. Aquiles Elorduy 1107, 20064 Aguascalientes (sucursal Bosques Sereno). Cocina 11:00 a 17:30, cenaduría 17:30 a 23:00. Es un regalo de LKM’r (sin costo).
Sitio: https://lukoffmon.github.io/WebDesignLKM/las-cazuelas/ (propuesta sin cerrar: `noindex` y franja «Vista previa»).

- Ficha de herramientas: [HERRAMIENTAS.md](HERRAMIENTAS.md) (de [entorno.json](entorno.json) con `desarrollo-web/diagnostico.mjs`).
- Propuesta para el dueño: [entrega/Las-Cazuelas-Propuesta.pdf](entrega/Las-Cazuelas-Propuesta.pdf) (portada con QR, funciones, ticket de ejemplo, cartel para imprimir y pendientes).

## Archivos

- `index.html` · secciones, símbolos SVG (logo, papel picado) y JSON-LD `Restaurant`.
- `menu.js` · carta del cartel impreso con precios reales. **Al cambiar precios, se edita solo aquí.**
- `config.js` · WhatsApp de pedidos, dirección, coordenadas (aproximadas, de OpenStreetMap), datos de transferencia, horarios, `avisos` del dueño con fechas, crédito de LKM’r y conexión del grupo en vivo.
- `horario.js` · abierto/cerrado con la hora de Ags. (`America/Mexico_City`).
- `ticket.js` · ticket ASCII de 28 columnas para WhatsApp (sin emojis).
- `app.js` · intro, menú con buscador y +/− por platillo, hoja de producto, pedido, pantalla «Pedido listo» con comprobante, pedido en grupo, ruleta, «¿Estoy cerca?», origen del QR (`?o=`), repetir pedido, ticket de contacto a LKM’r.
- `grupo.js` · pedido en grupo en vivo: cada quien entra con `?g=<código>`, guarda solo sus líneas y todos leen el grupo cada 3 s. Sin servidor cae al enlace `?pedido=` de antes.
- `supabase/grupo.sql` · tabla `lc_grupo` cerrada al público y funciones `lc_guardar`, `lc_leer`, `lc_salir` (proyecto `lvsbovozdpfskuwvjxnm`, organización DBGiggle). Los grupos se borran a las 24 h. La llave del sitio es la publicable; la secreta nunca va aquí.
- `styles.css` · mobile first; fuentes propias en `fonts/` (Fraunces, Figtree y Courier Prime de Fontsource, OFL).
- `sw.js` · sube `VERSION` al cambiar el sitio.
- `entrega/` · PDF y `qr/` (cartel, mesa, mostrador). Se regenera con `node las-cazuelas/entrega/src/entrega.mjs` (requiere `npm i --no-save qrcode` en `entrega/src/` y Edge o Chrome; borra `node_modules` después).

## Por confirmar

- Número de pedidos: el cartel dice 449-173-33-34 y el perfil de WhatsApp dice 449 261 0742 (el sitio usa este).
- Días de descanso, costo de envío, si tienen mesas, menú de la cocina de 11 a 5:30, fotos reales.

## Al cerrar trato

Quitar `noindex` y la franja, agregar la URL a `sitemap.xml`, quitar `badge: "Propuesta"` en `GROUPS` de `index.html` y pedir que pongan el enlace en su perfil de WhatsApp Business y en Google Maps.
