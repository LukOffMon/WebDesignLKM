# Para ti, Mamá

Regalo de Navidad: un ramo 3D que nace en pantalla, cien preguntas y un código QR con todas las respuestas. Página personal: `noindex`, fuera del portafolio y de `sitemap.xml`.

- **El regalo (para ella):** https://lukoffmon.github.io/WebDesignLKM/mama/
- **El lector (para ti):** https://lukoffmon.github.io/WebDesignLKM/mama/leer/
- **Prueba con todo contestado:** https://lukoffmon.github.io/WebDesignLKM/mama/prueba/ (respuestas de ejemplo; no guarda nada). No se la mandes a ella.

## Antes de regalarlo

1. Edita `regalo.js`: tu firma y la carta. El repositorio es público, así que no pongas ahí nada privado.
2. Lee `preguntas.js` y cambia las que no vayan con su historia. **Una vez entregado, no cambies el orden ni quites preguntas**: las respuestas se guardan por posición.
3. Si cambias algo, sube `VERSION` en `sw.js` y publícalo en `gh-pages`.

## Cómo llegan las respuestas

Las respuestas se guardan solo en el celular de ella. Al crear el código se comprimen y se dividen en los QR que hagan falta. Un QR guarda 3 KB como máximo, así que cien respuestas suelen ocupar de 2 a 8, en una o dos tarjetas PNG (hasta 6 por tarjeta).

Tres maneras de leerlas:

1. Ella manda la tarjeta por WhatsApp y tú la abres en el lector con «Abrir la tarjeta que me mandó».
2. En persona: ella toca «Mostrar el código en grande» y tú usas «Escanear con la cámara» en el lector. Los códigos van pasando solos.
3. Con la cámara normal del teléfono: cada QR es un enlace al lector, que va juntando las partes.

Los datos van después del `#` del enlace, que el navegador nunca envía al servidor. No están cifrados: quien tenga la tarjeta puede leerla.

## Cuidados

- Que ella abra siempre el enlace en el mismo celular y navegador, y no en modo privado. Safari puede borrar lo guardado si pasa una semana sin entrar; ayuda «Agregar a pantalla de inicio» desde el principio, y crear un código de vez en cuando como respaldo.
- El diccionario de `codec.js` no se toca: los códigos ya creados dependen de él.

## Archivos

| Archivo | Qué hace |
|---|---|
| `ramo-datos.js` | Fórmulas de cada flor, papel, moño, mariposa y árbol (nube de puntos, en un worker) |
| `ramo.js` | Motor WebGL: nacimiento, giro, acercamiento y retratos de cada flor |
| `piano.js`, `piano-notas.js` | Partitura original y síntesis del piano, sin archivos de audio |
| `codec.js`, `tarjeta.js` | Compresión, QR y tarjeta |
| `leer/` | Lector y libro de respuestas (se imprime o se guarda en PDF) |
| `_tools/prueba-codec.mjs` | `node mama/_tools/prueba-codec.mjs` |
