# CV · Brian Alexis Guardado Meléndez

Currículum en línea con botón de descarga del PDF.

- Enlace: https://lukoffmon.github.io/WebDesignLKM/brian-guardado/
- `index.html`: versión web (mobile first). Incluye los botones Descargar CV, WhatsApp, Llamar, Correo y Compartir, y una barra fija en el celular.
- `CV-Brian-Guardado-Melendez.pdf`: CV de una hoja A4 para descargar.
- `img/og.png`: miniatura de 1200×630 que se ve al compartir el enlace por WhatsApp o en redes. `img/cv-mini.png` es la vista previa de la hoja.
- `_src/`: fuentes del PDF (`cv-pdf.html`) y de la miniatura (`og.html`).

## Cómo cambiar el CV

1. Edita el texto en `index.html` **y** en `_src/cv-pdf.html` para que la web y el PDF digan lo mismo.
2. Corre `node brian-guardado/_src/render.cjs` (requiere Playwright). Regenera el PDF, `img/cv-mini.png` y `img/og.png`.
3. WhatsApp guarda la miniatura en caché. Si la cambias, comparte el enlace con `?v=2` para que se actualice.

## Notas

- Está en `noindex` y fuera de `sitemap.xml` y del portafolio porque trae teléfono y correo personales. Se comparte solo por enlace.
- Datos dados por Brian (dic. 2026). La preparatoria no tiene nombre de institución; si lo da, agrégalo en ambos archivos.
