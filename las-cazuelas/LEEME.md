# Las Cazuelas · Cocina Económica y Cenaduría · propuesta

C. Aquiles Elorduy 1107, 20064 Aguascalientes (sucursal Bosques Sereno). Dos negocios en el mismo lugar: **Cocina Económica** de 11:00 a 17:30 (el menú cambia cada día) y **Cenaduría** de 17:30 a 23:00 (carta fija). Es un regalo de LKM’r (sin costo). Propuesta sin cerrar: `noindex` y franja «Vista previa».

| Enlace | Qué es |
| --- | --- |
| [`/las-cazuelas/`](https://lukoffmon.github.io/WebDesignLKM/las-cazuelas/) | Lo que abre el QR: pregunta cocina o cenaduría y recomienda según la hora. Reenvía enlaces viejos `?g=` y `?pedido=` a la cenaduría. |
| `cocina/` | Menú del día (comida corrida con sopa y guisado a elegir + guisados + «siempre hay»). `?ejemplo` muestra un menú de muestra rotulado y no deja enviar. |
| `cenaduria/` | Carta de la noche. |
| `admin/` | Panel privado del dueño (clave en Supabase, nunca en el repo). |
| `oscar/` | Presentación para el dueño con el QR, los enlaces y las preguntas pendientes. |

- Ficha de herramientas: [HERRAMIENTAS.md](HERRAMIENTAS.md) (de [entorno.json](entorno.json) con `desarrollo-web/diagnostico.mjs`).
- PDF de propuesta: [entrega/Las-Cazuelas-Propuesta.pdf](entrega/Las-Cazuelas-Propuesta.pdf). Los QR de `entrega/qr/` apuntan a la raíz (`?o=cartel`, `mesa`, `mostrador`).

## Archivos

- `comun/` · lo compartido por los dos sitios:
  - `app.js` motor (`iniciar(S)`): menú con buscador, hoja de platillo con opciones, agotados, pedido y ticket, pedido en grupo en vivo (listo, enviado), panel de compartir (copiar o mandar por WhatsApp, Telegram, Messenger, SMS, correo o el menú del teléfono), ruleta, «¿Estoy cerca?», barra del día y recarga del menú cada minuto.
  - `plantillas.js` hojas y diálogos que se insertan en cada sitio. `negocio.js` datos fijos y horarios de respaldo. `horario.js` abierto/cerrado con la hora de Ags. `nube.js` llamadas a Supabase. `carta.js` limpia cualquier carta antes de pintarla. `ticket.js` ticket ASCII de 28 columnas (sin emojis). `base.css`, `fonts/`, `img/`.
- `cenaduria/` · `index.html`, `sitio.js` (usa la carta del panel si existe; si no, `menu.js` con los precios del cartel).
- `cocina/` · `index.html` (tema azul talavera), `sitio.js` (arma la carta del día), `ejemplo.js`.
- `admin/` · `index.html`, `admin.js`, `admin.css`. Menú del día por fecha (hoy, mañana y la semana; copiar de otro día; platillos frecuentes con un toque; «Se acabó» se guarda al instante), horarios, «hoy no abrimos», avisos con fecha, cartas y precios de los dos locales, cambiar clave.
- `elige.js` · página del QR. `sw.js` · sube `VERSION` al cambiar el sitio (nunca guarda `admin/`).
- `supabase/` · `grupo.sql` (pedido en grupo v1) y `cazuelas.sql` (ajustes, menús, sesiones del panel, grupo v2). Las tablas están cerradas; solo hay funciones `security definer`. Los menús de más de 90 días y los grupos de más de 24 h se borran solos. La clave del panel se pone aparte con una línea que no se guarda aquí.

## Por confirmar

- Número de pedidos: el cartel dice 449-173-33-34 y el perfil de WhatsApp dice 449 261 0742 (el sitio usa este).
- Días de descanso, precio de la comida corrida, costo de envío, fotos reales.

## Al cerrar trato

Quitar `noindex` y la franja, agregar las URL a `sitemap.xml`, quitar `badge: "Propuesta"` en `GROUPS` de `index.html` y pedir que pongan el enlace en su perfil de WhatsApp Business y en Google Maps.
