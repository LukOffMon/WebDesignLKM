# Cantina Real

Sitio público de la cantina en Jesús María, Ags. Lo abre casi siempre alguien con el celular que quiere saber qué hay hoy, cuánto cuesta y cómo apartar.

La idea del sitio es el reloj: la cantina abre 17 horas seguidas y la portada dibujada cambia de luz y de antojo según la hora de Aguascalientes, o la que el visitante elija. El resto va en fondo claro para que se lea fácil.

| Archivo | Qué tiene |
|---|---|
| `index.html` | Estructura, textos y el aviso del inicio (sección `#aviso`) |
| `data.js` | Carta, precios, promos, pósters y contacto |
| `temporada.js` | Fechas: Navidad, Año Nuevo y fin del aviso |
| `fiesta.js` | Piñata, cuenta regresiva del aviso y brindis |
| `app.js` | Reloj, promos, carta, comanda, reservas y compartir |
| `art.js` | Dibujos: íconos (también los usa `_tools/studio.html`), portavasos y mesa |
| `aviso/` | Invitación original y archivo de calendario |

## Fechas (hora de Aguascalientes, no la del teléfono)

- **Aviso** «Entrega de Reconocimientos 2027 y rifa de Arcones»: desde que se publica hasta el 2 de enero de 2027 a las 2 AM; luego se quita solo.
- **Navidad:** del 1 de diciembre al 6 de enero, cada año.
- **Año Nuevo:** del 1 al 15 de enero, cada año; el número del año cambia solo. El brindis sale una vez por visita, se puede saltar y repetir con «Ver el brindis». Con «reducir movimiento» no sale solo.
- Fuera de esas fechas no queda guirnalda, nochebuenas, piñata ni cohetes. Los colores del sitio no cambian.
- Vista previa de cualquier fecha: `?fecha=2027-01-01T20:00`.

## Al publicar cambios

Sube el número `?v=` de los archivos en `index.html`, para que nadie vea la versión guardada en su teléfono.

## Poner otro aviso

1. Cambia el texto y los enlaces de `#aviso` en `index.html`, y el bloque `Event` del JSON-LD.
2. Cambia `AVISO.inicio` y `AVISO.fin` en `temporada.js`.
3. Pon en `aviso/` la invitación y el `.ics` nuevos.

## Cambiar lo que se antoja a cada hora

En `app.js`, lista `MOMENTOS`: hora de inicio, textos y tres productos por nombre. El nombre debe ser igual al de `data.js`; de ahí sale el precio. Los dibujos de la barra están en `index.html` (`class="antojo"`).

## Por confirmar con el dueño

- La invitación dice «Evento exclusivo»: ¿es entrada libre o con invitación? El botón «Quiero ir» solo pide informes por WhatsApp.
- Dice «Ambiente familiar»: ¿entran menores? El sitio pregunta la mayoría de edad porque promueve alcohol.
- ¿Cómo se participa en la rifa? No se publicó nada porque la invitación no lo dice.
- Si el 1 de enero aplican la promo del viernes y el horario normal.
- Promos de la semana (propuesta de LKM'r), botella de Centenario Azul y Matusalem Platino, «Agua mineral $100» y el horario de Facebook (dice 9:00 a 23:00).
- Horario de cocina: después de las 8 pm el reloj solo sugiere bebidas. Los tres antojos de cada momento los eligió LKM’r.
- La ilustración de la portada es una interpretación, no un retrato del local.
- Fotos: las cinco de `assets/` son de baja resolución; por eso van chicas; conviene una sesión.
