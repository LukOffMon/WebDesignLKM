# No se olvida

Línea del tiempo de los abusos de poder en México (68 casos, de 1900 a 2026) y en el mundo (20 casos). Cada caso dice lo que el gobierno contó, lo que pasó, cómo quedó y de dónde sale.

- En línea: https://lukoffmon.github.io/WebDesignLKM/no-se-olvida/ 
- Prompt maestro: [`prompts/no-se-olvida.md`](../prompts/no-se-olvida.md)
- Las 40 mejoras: [`prompts/no-se-olvida-500.md`](../prompts/no-se-olvida-500.md)
- Respuestas listas para el correo: [`CORREO.md`](CORREO.md)

No es un sitio de cliente, así que no lleva `entorno.json` ni `HERRAMIENTAS.md`.

## Cómo está hecho

El HTML está escrito completo en el repo; no hay build al publicar. Los datos viven aparte y un script los convierte en páginas:

| Archivo | Qué es |
| --- | --- |
| `_tools/datos/mexico.mjs` | Sexenios y casos de México |
| `_tools/datos/mundo.mjs` | Casos del mundo |
| `_tools/datos/secciones.mjs` | El manual, los que no se dejaron, qué hacer |
| `_tools/datos/extras.mjs` | Mapa, aniversarios, rutas, juego, glosario, preguntas, bitácora, clase |
| `_tools/genera.mjs` | Escribe todas las páginas, `datos/`, `js/datos.js`, `canal.xml`, `sw.js`, `manifest.webmanifest` y `llms.txt` |
| `js/correo.js` | El correo de contacto y el formato ASCII del mensaje. Se cambia aquí y en `CORREO`, en `extras.mjs` |
| `_tools/documental/` | Guion, voces, música, dibujo y montaje del documental (ver abajo) |
| `js/documental.js` | Capítulos, seguir donde te quedaste y compartir el minuto |
| `_tools/iconos.mjs` | Dibuja los íconos PNG |
| `_tools/og.mjs` | Dibuja las imágenes para compartir (necesita Playwright) |
| `_tools/prueba.mjs` | Revisa enlaces, anclas, desbordes, consola y funciones |

No edites a mano nada de lo que escribe `genera.mjs`: se vuelve a escribir.

## Para agregar o corregir un caso

1. Edita `_tools/datos/mexico.mjs` o `mundo.mjs`. Si es de México, agrega su estado en `DONDE` y su fecha en `DIA`, en `extras.mjs`, y anota el cambio en `BITACORA`.
2. `node no-se-olvida/_tools/genera.mjs` y `node no-se-olvida/_tools/og.mjs`.
3. `python3 -m http.server 8123` en la raíz y `node no-se-olvida/_tools/prueba.mjs`.
4. Copia al `sitemap.xml` de la raíz lo nuevo de `_tools/sitemap-fragmento.xml`.

## El documental

`documental/no-se-olvida.mp4` dura 60:00 y se hace completo con código, desde `_tools/documental/`:

| Archivo | Qué hace |
| --- | --- |
| `guion.mjs` | Lo que se dice, quién lo dice y qué se ve |
| `voces.py` | Voces sintéticas (Supertonic) con pronunciación mexicana |
| `linea.mjs` | Junta guion y voces en una línea de tiempo de 3,600 segundos |
| `trazo.mjs`, `ilus.mjs`, `escenas.mjs` | Papel recortado, 82 ilustraciones y tipos de escena |
| `cuadros.mjs` | Dibuja los cuadros (`--hoja` saca una hoja de contacto) |
| `musica.py`, `sonido.py` | Música, efectos y mezcla |
| `tiempos.mjs`, `cartel.mjs` | Subtítulos, capítulos, `tiempos.json` para la página, y portadas |

`hazlo.sh` tiene los pasos en orden y lo que hay que instalar. Si cambia un hecho de un caso, revisa si el guion lo dice y corrige las dos cosas. GitHub no acepta archivos de más de 100 MiB (104,857,600 bytes) y este pesa 96.3: no hay mucho margen. Cada versión nueva del video se queda para siempre en el historial del repo, así que conviene juntar correcciones.

## Reglas de contenido

- Sin fuente no se publica.
- «Condenado» solo con sentencia. Si no: acusado, en proceso, lo niega.
- Las cifras en disputa llevan rango y dueño.
- La misma vara para todos los partidos y todas las ideologías.
- Entre comillas, solo palabras textuales.
- Sin fotos de víctimas ni imágenes de violencia.

## Lo que hay que mantener al día

Son casos abiertos y cambian: Ayotzinapa, Odebrecht, Segalmex, La Barredora, huachicol fiscal, Carlos Manzo, Rocha Moya, el proceso ante la ONU, Gaza y Venezuela. También el total de personas desaparecidas: el número está en `TOTAL` y `ESTE`, en `_tools/genera.mjs`, y en los casos `censo-desaparecidos` y `onu-desapariciones`.

## Privacidad

Sin cookies, sin analítica y sin peticiones a otros sitios. Los casos marcados y leídos, la lista de las primeras horas y los ajustes de letra se guardan en `localStorage` del visitante y se pueden borrar. El sitio solo se guarda sin conexión si la persona lo pide. La voz usa únicamente las que viven en el aparato. El correo se abre en la app de cada quien: la página no envía nada. No se publica teléfono ni nombre de quien lo hace.
