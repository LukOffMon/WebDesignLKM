# Jacobo Grinberg, 48 hilos

Sitio cultural independiente sobre Jacobo Grinberg Zylberbaum. HTML, CSS y JS estáticos: sin frameworks, sin CDN, sin cookies ni analítica.

- Sitio: https://lukoffmon.github.io/WebDesignLKM/jacobo-grinberg/
- Encargo completo: [`../prompts/jacobo-grinberg.md`](../prompts/jacobo-grinberg.md)
- No es un cliente: no lleva `entorno.json` ni `HERRAMIENTAS.md`.

## Cambiar algo

Todo el contenido está en `_tools/datos.mjs`. **No edites a mano los `index.html`, `sw.js`, `manifest.webmanifest` ni `js/indice.json`: se regeneran.**

```
node jacobo-grinberg/_tools/construir.mjs     # páginas, buscador y sw.js (su VERSION cambia sola con el contenido)
python3 -m http.server 8765                   # en otra terminal, desde la raíz del repo
node jacobo-grinberg/_tools/imagenes.cjs      # imágenes para compartir e íconos
node jacobo-grinberg/_tools/probar.cjs        # pruebas
```

Si cambian los íconos, corre otra vez `construir.mjs`.

Cada afirmación es `c(estado, texto, ...fuentes)`: 1 Consta, 2 Él lo sostuvo, 3 Se cuenta, 4 No se sabe. Sin fuente, las tres primeras detienen la construcción. Las opiniones del sitio van con `nota()`.

`experimento/?rapido` corre el experimento 60 veces más rápido, para probar.

## Decisiones

- **Sin nombres de sospechosos.** La prensa acusa a personas concretas. No encontramos condenas, así que no se repiten.
- **Sin fotos de él.** No tenemos permiso ni comprobamos que exista una con licencia libre.
- **Sin fecha de muerte** en el texto ni en los datos estructurados.

## Por comprobar

- [ ] Leer el artículo de *Physics Essays* (1994), May (2001) y Sabell (2001). Hoy se citan por medio de Ambach (2008), Thaheld (2005) y la Psi Encyclopedia.
- [ ] Doctorado: Nueva York, UNAM 1987 o ambos.
- [ ] Años y editoriales de los 44 libros contra la Biblioteca Nacional. La lista viene sobre todo de Wikipedia.
- [ ] Quién vio a Grinberg el 8 de diciembre de 1994.
- [ ] Que las correcciones deban llegar al WhatsApp de LKM’r (449 209 4034), que es el que aparece en Fuentes.
- [ ] Escribir a la familia y a Penguin Random House para avisarles del sitio y pedir una foto autorizada.
