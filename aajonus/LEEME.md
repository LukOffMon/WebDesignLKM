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

Receta nueva: una línea `Nombre|minutos|ingrediente; ingrediente|Preparación sin punto final`. El manejo seguro, los filtros y los enlaces a salsas salen solos de los ingredientes. Si un ingrediente nombra una salsa que no existe, la construcción se detiene.

## Decisiones

- **Lo que él decía va junto a lo que se sabe.** Hacía afirmaciones de salud sin pruebas (cáncer, desintoxicación). Se cuentan, no se recomiendan.
- **Solo diez recetas son suyas**, con fuente. Las otras 331 son nuestras: su recetario tiene derechos de autor.
- **Sin instrucciones de «high meat»** (carne fermentada en frasco), por riesgo de botulismo. Tampoco hay aves, cerdo, venado, ostión ni camarón crudos.
- **Sin fotos de él.** Las texturas son dibujos hechos con ruido.
- **Sin nombres de personas arrestadas o acusadas** en el caso Rawesome.

## Por comprobar

- [ ] Las diez fórmulas contra los libros impresos. La red de la sesión no dejó abrir aajonus.net, primalmeetup.com, cdc.gov ni fda.gov; se trabajó con lo que mostró el buscador (marcado en `fuentes/`).
- [ ] Probar las recetas en cocina. No todas se han hecho.
- [ ] Que un profesional de nutrición o medicina lea `riesgos/` y `ensenanzas/`.
