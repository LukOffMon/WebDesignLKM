# Cantina Real

Sitio público de la cantina en Jesús María, Ags. Lo abre casi siempre alguien con el celular que quiere saber qué hay hoy, cuánto cuesta y cómo apartar.

| Archivo | Qué tiene |
|---|---|
| `index.html` | Estructura, textos y el aviso del inicio (sección `#aviso`) |
| `data.js` | Carta, precios, promos, pósters y contacto |
| `temporada.js` | Fechas: Navidad, Año Nuevo y fin del aviso |
| `fiesta.js` | Luces, guirnalda, piñata, cohetes y brindis |
| `app.js` | Promos, carta, cuenta, reservas y compartir |
| `aviso/` | Invitación original y archivo de calendario |

## Fechas (hora de Aguascalientes, no la del teléfono)

- **Aviso** «Entrega de Reconocimientos 2027 y rifa de Arcones»: desde que se publica hasta el 2 de enero de 2027 a las 2 AM; luego se quita solo.
- **Navidad:** del 1 de diciembre al 6 de enero, cada año.
- **Año Nuevo:** del 1 al 15 de enero, cada año; el número del año cambia solo. El brindis sale una vez por visita, se puede saltar y repetir con «Ver el brindis». Con «reducir movimiento» no sale solo.
- El 16 de enero el sitio regresa a sus colores de siempre.
- Vista previa de cualquier fecha: `?fecha=2027-01-01T20:00`.

## Poner otro aviso

1. Cambia el texto y los enlaces de `#aviso` en `index.html`, y el bloque `Event` del JSON-LD.
2. Cambia `AVISO.inicio` y `AVISO.fin` en `temporada.js`. Si la hora no es 8 pm, cambia también «Es hoy a las 8 pm» en `fiesta.js`.
3. Pon en `aviso/` la invitación y el `.ics` nuevos.

## Por confirmar con el dueño

- La invitación dice «Evento exclusivo»: ¿es entrada libre o con invitación? El botón «Quiero ir» solo pide informes por WhatsApp.
- Dice «Ambiente familiar»: ¿entran menores? El sitio pregunta la mayoría de edad porque promueve alcohol.
- ¿Cómo se participa en la rifa? No se publicó nada porque la invitación no lo dice.
- Si el 1 de enero aplican la promo del viernes y el horario normal.
- Promos de la semana (propuesta de LKM'r), botella de Centenario Azul y Matusalem Platino, «Agua mineral $100» y el horario de Facebook (dice 9:00 a 23:00).
- Fotos: las cinco de `assets/` son de baja resolución; conviene una sesión.
