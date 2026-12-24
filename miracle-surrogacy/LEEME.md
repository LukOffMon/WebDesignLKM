# MIRACLE Surrogacy · propuesta

Agencia de gestación subrogada en México (Cancún, Ciudad de México y Mérida) con clientes de todo el mundo. Instagram: @miraclesurrogacy. Sitio actual: https://miraclesurrogacy.com/

Propuesta sin cerrar: `noindex`, franja de aviso arriba y fuera de `sitemap.xml` y del portafolio. URL cuando llegue a `gh-pages`: https://lukoffmon.github.io/WebDesignLKM/miracle-surrogacy/

- Ficha de herramientas: [HERRAMIENTAS.md](HERRAMIENTAS.md) (de [entorno.json](entorno.json) con `desarrollo-web/diagnostico.mjs`).

## Archivos

- `_tools/construir.mjs` · **aquí se editan los textos**, cada uno en inglés y español (`t('en', 'es')`). Genera las 10 páginas con `node miracle-surrogacy/_tools/construir.mjs`. No edites a mano los `index.html` que genera: se sobrescriben. Lo publicado es HTML plano.
- `index.html`, `costs/`, `journey/`, `about/`, `questions/` y lo mismo en `es/` · páginas generadas.
- `app.js` · calculadora (cifras en `P`), tiempos para volar a casa, buscador de preguntas, pestañas, menú y formulario que arma el correo. **Si cambia un precio, cámbialo en `P` y también en `construir.mjs`, `llms.txt` y `entrega/src/imagenes.html`.**
- `styles.css` · mobile first. Fuentes propias en `fonts/`: Familjen Grotesk y Source Serif 4 (OFL).
- `card/` · tarjeta de contacto con `miracle.vcf` y QR (`img/qr-card.svg`). Se escribe a mano.
- `entrega/redes/` · 3 publicaciones y 1 historia. Se regeneran junto con las miniaturas `img/og*.jpg` con `node miracle-surrogacy/entrega/src/render.cjs`.

## De dónde salen los datos

Textos, precios, equipo, citas y fotos: miraclesurrogacy.com, consultado el 24 de diciembre de 2026. Instagram pide iniciar sesión, así que no se tomó nada de ahí.

## Por confirmar con el cliente

- [ ] **Precio con embriones propios.** Su sitio dice $55,800, $58,000 y $58,800 en distintas páginas. Aquí va $58,800.
- [ ] **Tamaño del equipo** (dice 50, 70 y 75) y **nacimientos al año** (200 y 250). Aquí van 75 y 250.
- [ ] **Permiso de las personas en las fotos** para este sitio y para redes: familias, bebés, gestantes y equipo.
- [ ] **Revisión legal y médica** de `journey/`, `questions/` y la calculadora, incluido lo que dice de la Suprema Corte (2021 y 2026).
- [ ] Autorización para usar el logotipo, la marca y el sello de Growing Families.
- [ ] Vigencia de las citas de clientes. Están resumidas, y en español traducidas.
- [ ] Teléfono, horario y correo. El correo sale de su aviso de privacidad.
- [ ] Originales de las fotos de Instagram, si quieren sumarlas.
- [ ] Direcciones de Ciudad de México y Mérida, y WhatsApp si tienen uno para clientes.

Se dejaron fuera por no poder comprobarlas: «100 % legal», «la única agencia» y «más que todas las demás juntas».

## Al cerrar trato

Quitar `noindex` y la franja (en `construir.mjs` y `card/index.html`), cambiar la URL base por su dominio, regenerar el QR y agregar la URL a `sitemap.xml` y a `GROUPS` del portafolio.
