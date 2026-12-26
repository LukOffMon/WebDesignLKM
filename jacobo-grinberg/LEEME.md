# Jacobo Grinberg, 48 hilos

Sitio cultural independiente sobre Jacobo Grinberg Zylberbaum. HTML, CSS y JS estáticos: sin frameworks, sin CDN, sin cookies ni analítica.

- Sitio: https://lukoffmon.github.io/WebDesignLKM/jacobo-grinberg/
- Encargo completo: [`../prompts/jacobo-grinberg.md`](../prompts/jacobo-grinberg.md)
- Híper prompt de la segunda versión: [`../prompts/jacobo-grinberg-500.md`](../prompts/jacobo-grinberg-500.md)
- No es un cliente: no lleva `entorno.json` ni `HERRAMIENTAS.md`.

## Cambiar algo

El contenido está en `_tools/`: `datos.mjs` (salas, libros, fuentes), `textos.mjs` (piezas de la segunda versión y bitácora), `ingles.mjs` y `papel.mjs`. **No edites a mano los `index.html`, `sw.js`, `manifest.webmanifest` `js/indice.json`, `js/fuentes.json` ni `guiones.md`: se regeneran.**

```
node jacobo-grinberg/_tools/construir.mjs     # páginas, buscador y sw.js (su VERSION cambia sola con el contenido)
python3 -m http.server 8765                   # en otra terminal, desde la raíz del repo
node jacobo-grinberg/_tools/imagenes.cjs      # imágenes para compartir e íconos
node jacobo-grinberg/_tools/probar.cjs        # pruebas de todas las páginas
node jacobo-grinberg/_tools/probar-piezas.cjs # pruebas de cada pieza; puede correr a la vez que la anterior
```

Si cambian los íconos, corre otra vez `construir.mjs`.

Cada afirmación es `c(estado, texto, ...fuentes)`: 1 Consta, 2 Él lo sostuvo, 3 Se cuenta, 4 No se sabe. Sin fuente, las tres primeras detienen la construcción. Las opiniones del sitio van con `nota()`.

`experimento/?rapido` corre el experimento 60 veces más rápido, para probar.

## Correo de contacto

`contacto/` arma el mensaje y lo abre en el correo de quien escribe; el sitio no envía ni guarda nada. Los tipos de carta están en `CARTAS` y el dibujo en `js/contacto.js`. Enlaces directos: `contacto/?tipo=familia&sala=ausencia`.

El asunto lleva un folio: el de la afirmación (`LAB-7KQ`) o tipo y sala (`FAM-AUS`). El folio sale del texto: si cambia el texto, cambia el folio. Respuestas listas para copiar en [`respuestas.md`](respuestas.md).

## Decisiones

- **Sin WhatsApp ni teléfono.** El contacto es el correo, también sin JavaScript. Por eso `revisar.mjs` da ese aviso.
- **Sin nombres de sospechosos.** La prensa acusa a personas concretas. No encontramos condenas, así que no se repiten.
- **Sin fotos de él.** No tenemos permiso ni comprobamos que exista una con licencia libre.
- **Sin fecha de muerte** en el texto ni en los datos estructurados.

## Por comprobar

- [ ] Leer el artículo de *Physics Essays* (1994), May (2001) y Sabell (2001). Hoy se citan por medio de Ambach (2008), Thaheld (2005) y la Psi Encyclopedia.
- [ ] Doctorado: Nueva York, UNAM 1987 o ambos.
- [ ] Años y editoriales de los 44 libros contra la Biblioteca Nacional. La lista viene sobre todo de Wikipedia; páginas e ISBN, de Open Library.
- [ ] Leer completos los artículos que hoy se citan por su resumen o su ficha. Cada fuente dice qué se leyó.
- [ ] Alguien de una comunidad con curanderos que escriba o revise el texto de Chamanes.
- [ ] Alguien que grabe y firme los guiones de `guiones.md`.
- [ ] Que una persona que no participó traduciendo lea la versión en inglés.
- [ ] Probar con TalkBack o VoiceOver y en un teléfono de gama media. Hasta ahora todo se probó en Chromium de escritorio, imitando teléfonos.
- [ ] Quién vio a Grinberg el 8 de diciembre de 1994.
- [ ] Que alguien lea tacosdonjorgeavenida112@gmail.com, el correo público del sitio (`CORREO` en `datos.mjs`). Los mensajes de familia llegan con «PRIORIDAD» en el asunto.
- [ ] Escribir a la familia y a Penguin Random House para avisarles del sitio y pedir una foto autorizada.

## Las 40 ideas

| # | Idea | Dónde quedó |
|---|---|---|
| 1 | Hilo continuo | La figura de la sala anterior se destuerce al llegar a la siguiente (`js/red.js`). |
| 2 | Pulso propio | Cada hilo es un resorte unido a sus vecinos. Se jala con el dedo o el ratón. |
| 3 | Tejido por lectura | Orillo a la izquierda y muestra al final de cada sala (`js/tejido.js`). |
| 4 | Tu tapiz | `tapiz/`, con descarga en PNG y SVG. |
| 5 | Hilo por hora | Cambia el tinte de los hilos, no el fondo, para no bajar el contraste del texto. `?hora=3` para verlo. |
| 6 | Nudos | `glosario/`: los 45 pares tienen relación, directa o pasando por otras palabras. |
| 7 | La red que recuerda | Se afloja donde miraste. «Destejer todo» la borra. |
| 8 | Modo telar | Botón en `tapiz/`, o `tapiz/?telar`. |
| 9 | Tres lecturas | `en-corto/`. Son de 2, 5 y unos 17 minutos calculados por palabras, no de 3 y 15: se dejó el largo que pedía el texto. |
| 10 | Careo | Laboratorio. Son resúmenes nuestros y lo dice; no son citas. |
| 11 | La oración desarmada | Teoría. |
| 12 | Notas al margen vivas | Botón «Revisar» en cada dato. Reúne las ideas 12 y 39 y la corrección. |
| 13 | ¿Qué cambió? | Bitácora en `fuentes/`. |
| 14 | Mapa del desacuerdo | `fuentes/`: qué dato cuelga de una sola fuente y quién se apoya en quién. |
| 15 | La certeza baja contigo | El conteo del dial es un fleco que se suelta. En teléfono queda solo el número, por espacio. |
| 16 | Arma tu Faraday | `pruebas/` 1. |
| 17 | Encuentra el error | `pruebas/` 2. |
| 18 | La muestra tramposa | `pruebas/` 3. Es una versión simple del error, y lo dice. |
| 19 | Mil laboratorios | `pruebas/` 4. |
| 20 | Diario de la pareja | `experimento/`. Guarda las sesiones de quien recibe y las de «contra el azar», por separado. No deja borrar una sola. |
| 21 | Predice primero | `experimento/`, antes de empezar. |
| 22 | Tu punto ciego | `pruebas/` 5. |
| 23 | Lee un trazo | `pruebas/` 6. Son dibujos, no registros. |
| 24 | Genealogía de una idea | Biblioteca. **Cambió:** solo títulos y fechas comprobadas. No tenemos los libros, así que no hay citas con página. |
| 25 | Lomos con peso | Biblioteca, con páginas de Open Library. Los que no tienen dato van sin teñir. |
| 26 | Dónde encontrarlo | Ficha de cada libro, con fecha. **Parcial:** no se pudo consultar el catálogo de la UNAM ni la Biblioteca Nacional. |
| 27 | Ruta de tres libros | Biblioteca. |
| 28 | Conversaciones | Teoría. Huxley y advaita quedan en «No se sabe»: no hallamos documento. |
| 29 | Voces de los pueblos | Chamanes. **Falta la persona:** el hueco está a la vista, con invitación. |
| 30 | Mapa de sus lugares | Vida. |
| 31 | La silla de la fiesta | Portada, cada 12 de diciembre. `?fecha=2026-12-12` para verla. |
| 32 | Los días contados | Ausencia, con enlace oficial para reportar. |
| 33 | Carta a la familia | `familia/`. |
| 34 | Versión en inglés | `en/`: las ocho salas en una página, con `hreflang`. Las piezas interactivas siguen en español y lo dice. |
| 35 | Audio de cada sala | **Falta la voz:** guiones listos en `guiones.md`. Una persona los graba y firma. |
| 36 | La red al tacto | Descripción de cada figura, y vibración al encender el sonido, si el teléfono la permite. |
| 37 | Fanzine | `imprimir/`, una hoja carta. El QR se verificó leyéndolo. |
| 38 | Carteles de aula | `imprimir/`. |
| 39 | Tarjetas que citan | Dentro de «Revisar». |
| 40 | El hilo 49 | `tapiz/`, al completar las ocho salas. |

## Los cinco saltos

| Salto | Antes | Ahora | ¿Se logró? |
|---|---|---|---|
| Profundidad | 10 fuentes | 37, de ellas 28 de primera mano. La mayoría se leyó en resumen o ficha, no completa | Sí en número; falta leerlas completas |
| Participación | 3 piezas grandes: simulador, experimento y guía de lectura | 12: se suman tapiz, nudos, seis del banco de pruebas y papel para doblar | Sí |
| Regreso | Nada cambiaba con la visita | 7 razones: tela, diario, red que recuerda, hilo 49, luz por hora, 12 de diciembre y bitácora | Sí |
| Alcance | Teclado, sin JavaScript, sin señal | Se suman inglés, papel, descripción de cada figura y vibración | Falta probar con lector de pantalla real |
| Ligereza | La página más pesada, Teoría, bajaba 207 KB | La más pesada, Biblioteca, baja 230 KB sin comprimir. Con el procesador a un cuarto, la red calcula cada cuadro en 2.7 ms. En pantalla de alta densidad imitada dio 27 cuadros por segundo, igual que antes (26) e igual con la red quieta: es el límite de un navegador sin tarjeta gráfica, no un dato de teléfono | En peso sí (límite 250 KB), aunque subió. Los 50 cuadros por segundo **no están comprobados** |
