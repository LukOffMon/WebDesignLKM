# Piezas compartidas de los regalos

Lo que usan `mama/` y `papa/`. Al cambiar algo aquí, sube `VERSION` en `mama/sw.js` y `papa/sw.js`.

| Archivo | Qué hace |
|---|---|
| `cuestionario.js`, `base.css` | Pantallas, guardado automático, preguntas, revisar y crear el código |
| `dictado.js` | Botón «Dictar» (solo aparece si el navegador lo permite; el audio lo procesa el servicio de voz del navegador) |
| `musico.js` | Reproduce la partitura de cada regalo |
| `codec.js`, `tarjeta.js` | Compresión, QR y tarjeta. **El diccionario de `codec.js` no se toca**: los códigos ya creados dependen de él |
| `lector.js`, `lector.css` | Lector y libro de respuestas (se imprime o se guarda en PDF) |
| `ejemplo.js` | Respuestas inventadas de `?prueba` |
| `borrar/` | Borra de un navegador todo lo que guardaron los dos regalos. **Solo para tus pruebas**: https://lukoffmon.github.io/WebDesignLKM/regalos/borrar/ |
| `_tools/prueba-codec.mjs` | `node regalos/_tools/prueba-codec.mjs` |

## Cómo llegan las respuestas

Se guardan solo en el celular de quien contesta. Al crear el código se comprimen y se dividen en los QR necesarios, hasta 4 por tarjeta PNG.

1. Te manda la tarjeta y la abres en el lector con «Abrir la tarjeta que me mandó».
2. En persona: toca «Mostrar el código en grande» y tú usas «Escanear con la cámara». Los códigos van pasando solos.
3. Con la cámara normal: cada QR es un enlace al lector, que va juntando las partes.

Los datos van después del `#` del enlace, que el navegador nunca envía al servidor. No están cifrados: quien tenga la tarjeta puede leerla. El código distingue de quién es (`1` mamá, `2` papá).

## Cuidados

- Hay que abrir siempre el enlace en el mismo celular y navegador, y no en modo privado. Safari puede borrar lo guardado tras una semana sin entrar: conviene mandar el código de vez en cuando como respaldo.
- Si se pierde algo o cambian de celular, abre el último código en el lector desde el celular nuevo y toca «Pasar estas respuestas a este celular para seguir contestando».
