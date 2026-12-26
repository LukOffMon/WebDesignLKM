# No se olvida

Línea del tiempo de los abusos de poder en México (68 casos, de 1900 a 2026) y en el mundo (20 casos). Cada caso dice lo que el gobierno contó, lo que pasó, cómo quedó y de dónde sale.

- En línea: https://lukoffmon.github.io/WebDesignLKM/no-se-olvida/ (cuando el cambio llegue a `gh-pages`)
- Prompt maestro: [`prompts/no-se-olvida.md`](../prompts/no-se-olvida.md)

No es un sitio de cliente, así que no lleva `entorno.json` ni `HERRAMIENTAS.md`.

## Cómo está hecho

El HTML está escrito completo en el repo; no hay build al publicar. Los datos viven aparte y un script los convierte en páginas:

| Archivo | Qué es |
| --- | --- |
| `_tools/datos/mexico.mjs` | Sexenios y casos de México |
| `_tools/datos/mundo.mjs` | Casos del mundo |
| `_tools/datos/secciones.mjs` | El manual, los que no se dejaron, qué hacer |
| `_tools/genera.mjs` | Escribe `index.html`, `mundo/` y `casos/*/` |
| `_tools/og.mjs` | Dibuja las imágenes para compartir (necesita Playwright) |
| `_tools/prueba.mjs` | Revisa enlaces, anclas, desbordes, consola y funciones |

No edites a mano `index.html`, `mundo/` ni `casos/`: se vuelven a escribir.

## Para agregar o corregir un caso

1. Edita `_tools/datos/mexico.mjs` o `mundo.mjs`.
2. `node no-se-olvida/_tools/genera.mjs` y `node no-se-olvida/_tools/og.mjs`.
3. `python3 -m http.server 8123` en la raíz y `node no-se-olvida/_tools/prueba.mjs`.
4. Copia al `sitemap.xml` de la raíz lo nuevo de `_tools/sitemap-fragmento.xml`.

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

Sin cookies, sin analítica y sin peticiones a otros sitios. Los casos marcados se guardan en `localStorage` del visitante. Las correcciones llegan por los issues de GitHub; el sitio no publica teléfono ni nombre de quien lo hace.
