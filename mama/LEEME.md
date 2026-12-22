# Para ti, Mamá

Regalo de Navidad: un ramo 3D que nace en pantalla, cien preguntas y un código QR con todas las respuestas. Página personal: `noindex`, fuera del portafolio y de `sitemap.xml`.

- **El regalo (para ella):** https://lukoffmon.github.io/WebDesignLKM/mama/
- **El lector (para ti):** https://lukoffmon.github.io/WebDesignLKM/mama/leer/
- **Prueba con todo contestado:** https://lukoffmon.github.io/WebDesignLKM/mama/?prueba (respuestas de ejemplo; no guarda nada). No se la mandes a ella.

## Antes de regalarlo

1. Edita `regalo.js`: tu firma y la carta. El repositorio es público, así que no pongas ahí nada privado.
2. Lee `preguntas.js` y cambia las que no vayan con su historia. **Una vez entregado, no cambies el orden ni quites preguntas**: las respuestas se guardan por posición.
3. Si cambias algo, sube `VERSION` en `sw.js` y publícalo en `gh-pages`.

Cómo llegan las respuestas, los cuidados y las piezas compartidas con el regalo de papá: `../regalos/LEEME.md`.

## Archivos propios

| Archivo | Qué hace |
|---|---|
| `ramo-datos.js`, `ramo.js` | Fórmulas de cada flor (nube de puntos, en un worker) y motor WebGL |
| `piano.js`, `piano-notas.js` | Partitura original y síntesis del piano, sin archivos de audio |
| `app.js`, `estilos.css` | Textos, colores y conexión de la escena con el cuestionario |
| `leer/` | Lector y libro de respuestas |
