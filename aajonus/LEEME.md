# Aajonus en crudo

Sitio cultural independiente sobre Aajonus Vonderplanitz y la Primal Diet. HTML, CSS y JS estáticos: sin frameworks, CDN, cookies ni analítica.

- Sitio: https://lukoffmon.github.io/WebDesignLKM/aajonus/
- No es un cliente: no lleva `entorno.json` ni `HERRAMIENTAS.md`.

## Cambiar algo

El contenido está en `_tools/datos.mjs` y las recetas en `_tools/formulas.txt` y `_tools/recetas-*.txt`. **No edites a mano los `index.html`, `sw.js`, `manifest.webmanifest` ni `js/recetas.json`: se regeneran**, igual que las entradas de `aajonus/` en `sitemap.xml`.

```
node aajonus/_tools/construir.mjs     # páginas, datos y sw.js (VERSION cambia sola)
node aajonus/_tools/imagenes.cjs      # og.jpg e íconos; después, otra vez construir.mjs
python3 aajonus/_tools/materias.py    # texturas (numpy y Pillow)
```

Receta nueva: una línea `Nombre|minutos|ingrediente; ingrediente|Preparación sin punto final`. El manejo seguro, los filtros y los enlaces a salsas salen solos de los ingredientes. En `formulas.txt` se agrega `|rec:146` (fuente y página; las claves están en `FUENTES` de `datos.mjs`). En las demás, `|!motivo` la marca como adaptación. Si un ingrediente nombra una salsa que no existe, la construcción se detiene.

## Decisiones

- **Habla él.** Las enseñanzas, los planes y las respuestas se cuentan desde sus dos libros, sus artículos y sus charlas, leídos en AajonusNET, con página o fecha. No se le discute en cada renglón: el contraste vive en `riesgos/`, y solo hay una nota corta donde seguirlo puede matar o dañar.
- **Sus afirmaciones de salud son suyas.** Se cuentan con «decía» o «para él»; no se recomiendan.
- **Tres clases de receta.** «De su libro» (61, con página), «A su manera» (309, nuestras con sus reglas: crudas, sin sal, sin azúcar, con grasa, sin fruta dulce con carne roja) y «Adaptación» (22, dicen en qué se apartan). La clase se calcula en `construir.mjs`.
- **Derechos de autor.** Sus recetas van resumidas con palabras nuestras y son una parte; de las demás solo damos nombre y página.
- **Lo que no se publica:** cómo hacer «high meat», fórmulas crudas para bebés, métodos anticonceptivos o abortivos, remedios contra el cáncer, vacunas o hemorragias, y usos de orina o excremento. `ensenanzas/` lo dice al final.
- **Las aves de nuestras recetas van cocidas**; las suyas se muestran crudas, como las escribió, con la línea «Con menos riesgo».
- **Sin fotos de él.** Las texturas son dibujos hechos con ruido.
- **Sin nombres de personas arrestadas o acusadas** en el caso Rawesome.

## Por comprobar

- [ ] La numeración de páginas contra los libros impresos: se usó la de las transcripciones de AajonusNET.
- [ ] Probar las recetas en cocina. No todas se han hecho.
- [ ] Que un profesional de nutrición o medicina lea `riesgos/` y `ensenanzas/`.
