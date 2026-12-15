# Don Mostacho Barber Shop · propuesta

Barbería en Aguascalientes. WhatsApp 449 311 29 91 (de su tarjeta). Dirección por confirmar: Prol. Gral. Ignacio Zaragoza 324, Valle de las Trojes (ficha de Fresha, mismo teléfono; LKM’r la ubicaba por Colosio).

- Sitio: https://lukoffmon.github.io/WebDesignLKM/don-mostacho/ (propuesta sin cerrar: `noindex` y franja «Vista previa»)
- Tarjeta digital: https://lukoffmon.github.io/WebDesignLKM/don-mostacho/tarjeta/
- Propuesta para el dueño: https://lukoffmon.github.io/WebDesignLKM/don-mostacho/propuesta/
- Ficha de herramientas: [HERRAMIENTAS.md](HERRAMIENTAS.md) (de [entorno.json](entorno.json) con `desarrollo-web/diagnostico.mjs`; tres estados cambiados a mano, con su razón)
- Mensajes para el dueño y datos por confirmar: [MENSAJE.md](MENSAJE.md)

## Qué tiene

- **Agenda por WhatsApp** (`#agenda`): servicio, día, hora, nombre y cupón → boleto en vivo → WhatsApp del dueño con el mensaje armado. La cita queda cuando el dueño contesta; el sitio no promete disponibilidad.
- **¿Hay lugar ahorita?** para quien llega sin cita, y **¿Cuándo te toca el siguiente corte?** con recordatorio `.ics`.
- Servicios de la tarjeta (sin precios: no hay lista), el cupón de mascarilla gratis, ubicación con Maps y Waze, horario y preguntas frecuentes.
- Animaciones del poste de barbería y del bigote: pantalla de carga, portada, boleto, barra de avance que gira al bajar.
- Instalable y sin señal (`sw.js`).
- **Tarjeta digital** (`tarjeta/`): igual a su tarjeta impresa, se voltea al QR; WhatsApp, agendar, cómo llegar, llamar, guardar contacto y compartir.
- **Kit para imprimir** (`entrega/imprimibles.pdf`): póster del espejo, tarjetas 9 × 5 cm con QR al reverso y stickers.

## Archivos

| Archivo | Qué es |
|---|---|
| `data.js` | Todo el contenido: `NEGOCIO` (WhatsApp, dirección, horario, cupón, Instagram), `SERVICIOS` y `EXTRAS`. Lo usan el sitio y la tarjeta. |
| `app.js` | Agenda, boleto, mensajes de WhatsApp con origen (`?q=`), siguiente corte, `.ics`, poste de avance y pantalla de carga. |
| `styles.css` | Mobile first. Fuentes en `fonts/` (Bricolage Grotesque y Rye, OFL). |
| `sw.js` | Sube `VERSION` al cambiar el sitio. |
| `entrega/src/qr.py` | Genera los QR (`tarjeta` → `tarjeta/?q=qr`, `espejo` → `?q=es#agenda`, `sticker`, `instagram`). |
| `entrega/src/render.cjs` | PDF de imprenta, PNG de los QR, `img/og.jpg`, íconos y verificación de cada QR. |

## Al confirmar el horario

En `data.js`: cambia `horario` (índice 0 = domingo, `null` = cerrado) y pon `horarioConfirmado: true` (quita los avisos de «horario de ejemplo»). Agrega `openingHoursSpecification` al JSON-LD de `index.html` y sube `VERSION` en `sw.js`.

## Al cerrar trato

1. Quitar `noindex` en `index.html`, `tarjeta/` y la franja «Vista previa».
2. Agregar la URL a `sitemap.xml` y quitar la insignia «Propuesta» en el portafolio (`../index.html`).
3. Pedirle que ponga el enlace en su ficha de Google Maps y en la bio de Instagram (`?q=ig`).
