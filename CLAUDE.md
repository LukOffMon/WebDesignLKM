# WebDesignLKM

Sitios web de LKM’r Company (Aguascalientes, México). Publica GitHub Pages desde la rama `gh-pages`, no desde `main`: un cambio no está en línea hasta que llega a `gh-pages`.

## Siempre que se toque un sitio

Antes de diseñar, construir, rediseñar o mejorar cualquier página de este repo, carga la skill `sitio-maestro` (`.claude/skills/sitio-maestro/SKILL.md`), sin esperar a que la pidan. Antes de entregar, `node desarrollo-web/_tools/revisar.mjs <carpeta>` debe salir sin errores.

## Al construir o proponer un sitio para un cliente

Sigue `desarrollo-web/METODO.md`. En corto:

1. Escribe `<carpeta>/entorno.json` con lo que se sabe del lugar (claves en `desarrollo-web/herramientas.js`, `PREGUNTAS`). Lo que no sepas va como `""`; no lo inventes.
2. Corre `node desarrollo-web/diagnostico.mjs <carpeta>/entorno.json > <carpeta>/HERRAMIENTAS.md`.
3. Construye el sitio con todas las herramientas que **aplican**; menciona en la propuesta las de **conviene después**; no pongas las que **no aplican**. Si cambias un estado a mano, explica por qué en la ficha.
4. Al terminar, llena «Cómo quedó en el sitio» en `HERRAMIENTAS.md` y enlázala desde el `LEEME.md` del cliente.

## Reglas de la casa

- Solo fotos reales del negocio. Sin carta o lista real no se publican precios («precio en barra / en sucursal»).
- Sin testimonios, clientes ni cifras inventadas; lo que es ejemplo dice que es ejemplo.
- HTML, CSS y JS sin frameworks ni build step; fuentes propias; sin CDN, cookies ni analítica.
- `lang="es-MX"`, canonical absoluto, Open Graph, JSON-LD y mobile first. Al cambiar un sitio con service worker, sube su `VERSION`.
- Sitios públicos: entrada en `sitemap.xml` y en `GROUPS` de `index.html` (portafolio). Propuestas sin cerrar: `noindex`.
- Contacto de LKM’r: WhatsApp 449 209 4034.
