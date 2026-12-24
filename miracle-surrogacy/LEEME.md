# MIRACLE Surrogacy · propuesta

Agencia de gestación subrogada en México (Cancún, Ciudad de México y Mérida) con clientes de todo el mundo. Instagram: @miraclesurrogacy. Sitio actual: https://miraclesurrogacy.com/

Propuesta sin cerrar: `noindex`, crédito discreto en el pie y fuera de `sitemap.xml` y del portafolio. URL: https://lukoffmon.github.io/WebDesignLKM/miracle-surrogacy/

- Ficha de herramientas: [HERRAMIENTAS.md](HERRAMIENTAS.md) (de [entorno.json](entorno.json) con `desarrollo-web/diagnostico.mjs`).

## Idea de diseño: la mantita, la espera y el amanecer

Quien llega aquí no compra un servicio: lleva años esperando a alguien. El sitio lo dice con lo que MIRACLE ya tiene, sin ilustraciones: su mantita «Miracle Baby», que sale en casi todas sus fotos, luz y fotos reales.

- **La mantita** (`manta.js`). La portada abre tapada por la mantita, que respira. Se jala con el dedo o el ratón, o se quita con el botón, la rueda o el teclado, y debajo está un recién nacido envuelto en esa misma manta. Es tela simulada, así que cada vez cae distinto.
  - No sale si se llega a un ancla (`#plan`), desde otra página del sitio, con «reducir movimiento», sin WebGL2 o en pantallas muy bajitas. Si el equipo es muy lento o tarda más de 5 segundos, se entra directo.
  - Para compartir la portada sin ella: `?directo`.
- **La espera** (`#waiting`, `escenas.js`). Lo que se piensa y no se dice, encendido palabra por palabra al bajar. Las estrellas se juntan en un latido que se oye y vibra mientras se mantiene el botón (el sonido es recreado y así lo dice), y se vuelven «Hola» en cinco idiomas.

Es una decisión enorme para quien la toma: el sitio emociona, pero no mete prisa, no promete fechas ni resultados y enseña los costos completos.

Lo demás sale de la misma historia, contada de la noche al amanecer. El índigo y el magenta del logotipo son colores de amanecer, y los nueve meses se cuentan así. Todo sale de esa idea:

- **Portada, ya sin la mantita.** Una familia a pantalla completa; al bajar, la foto se aleja y queda entre otras ocho. La «o» del título es un sol que sale, y con ratón las letras engruesan al acercarse.
- **Fundadores.** La frase se entinta al leerla; debajo corren las tres ciudades.
- **Recorrido.** El cielo cambia con cada pago: noche con estrellas, luego magenta y, el día del nacimiento, amanece. La foto es el sol y a su alrededor flotan saludos en siete idiomas.
- **El amanecer que esperas** (`#sunrise`). Con las respuestas de la portada calcula el mes en que podría nacer el bebé y dice a qué hora sale el sol ese mes en Cancún, Ciudad de México o Mérida. La hora es real (posición del sol, sin consultar a nadie): contra la librería `astral` difiere 1.4 minutos como máximo en 72 fechas, y por eso el texto dice «cerca de las». Cada ciudad tiene su cielo, calculado al momento: el mar en Cancún, los volcanes en Ciudad de México y la selva llana en Mérida. Se guarda como imagen de 1080 × 1920, dibujada en el dispositivo. La fecha del bebé nunca se promete.
- **Encabezado y pie.** Un sol pequeño recorre el encabezado conforme se lee; el pie cierra con «Hogar» / «Home», con el sol en la «o».
- **Páginas interiores.** El mismo sol con una foto real.

La animación depende del scroll o ocurre una vez; solo se mueven solos la mantita, las estrellas, los saludos, el sol y el cielo. Con «reducir movimiento» activado, o sin JavaScript, el sitio se ve completo y quieto. En lectores de pantalla el título se lee entero, no letra por letra.

## Fluidez

- La mantita y las escenas usan WebGL2 directo, sin librerías. Solo trabajan mientras se ven y bajan su resolución si el equipo va lento. Si ni así alcanza, queda la versión quieta.
- CSS y JS llevan `?v=` con la huella del archivo (la pone `construir.mjs`), así un cambio se ve sin esperar la copia del navegador. **Corre `construir.mjs` después de editar cualquier CSS o JS.**
- Lo que se mueve con el scroll son animaciones de CSS (`animation-timeline: view()`), que el navegador corre aparte del JavaScript. Donde no existen, `app.js` hace lo mismo. Solo se animan `transform` y `opacity`, y lo que está fuera de pantalla se pausa.
- El álbum espera a que cargue la foto de portada (clase `listo`), así la portada aparece antes.
- Las estrellas fijas van pintadas en el cielo; solo unas cuantas titilan, y nunca detrás del texto.
- Las fuentes van recortadas a los caracteres y pesos que se usan (62 KB entre las dos). **Si agregas un carácter raro o un peso nuevo, hay que volver a recortarlas.**

## Un solo sitio, dos idiomas

- Cada página es una sola dirección con el inglés y el español dentro. El botón EN / ES cambia al instante, sin recargar, y conserva lo que la persona ya eligió o escribió.
- Qué idioma abre: primero `?lang=es` o `?lang=en`; si no, el último que eligió; si no, español cuando el navegador está en español; si no, inglés.
- La ubicación sale de la **zona horaria del equipo** (`zonas.js`), sin GPS, sin pedir permiso y sin consultar a ningún servicio. Con ella se recomienda el idioma, se elige el país en las herramientas y se muestra el horario telefónico en la hora local. Puede fallar con VPN o con el reloj mal puesto: por eso se recomienda y no se impone.
- Las direcciones viejas `es/…` redirigen a la misma página con `?lang=es`.
- Costo de la decisión: un buscador ve primero el inglés; el español se comparte con `?lang=es`. Si al cerrar trato quieren posicionar en español, conviene volver a publicar páginas `es/` completas.

## Avisos emergentes

Salen de uno en uno, sin tapar la página, y se cierran con el botón (o con Escape si el foco está en el aviso). Se configuran al final de `app.js`.

| Aviso | Cuándo | Si se cierra |
|---|---|---|
| Recomendación de idioma | Navegador en otro idioma y zona horaria de un país de habla hispana, o español puesto automáticamente | 30 días |
| «Tu estimado sigue aquí» | Vuelve en otra visita con un estimado guardado | 1 día |
| Llamada gratis | Tras 25 segundos y media página | 7 días |
| Confirmaciones | Al copiar un enlace, cambiar idioma o guardar contacto | Se quitan solas |

Esperan mientras la mantita tapa la portada, y se ocultan cuando la espera o el amanecer llenan la pantalla.

Se guarda solo en el dispositivo (`localStorage.miracle`): idioma, ciudad, último estimado y avisos cerrados. El pie tiene «Olvidarlos».

## Archivos

- `_tools/construir.mjs` · **aquí se editan los textos**, cada uno en inglés y español (`t('en', 'es')`). Genera las 6 páginas y las redirecciones con `node miracle-surrogacy/_tools/construir.mjs`. No edites a mano los `index.html`: se sobrescriben. Lo publicado es HTML plano.
- `app.js` · idioma, avisos, frase de la portada, calculadora (cifras en `P`), recorrido, amanecer, regreso a casa, buscador, correo y tarjeta. **Si cambia un precio, cámbialo en `P` y también en `construir.mjs`, `llms.txt` y `entrega/src/imagenes.html`.**
- `manta.js` · la mantita de la entrada. `escenas.js` · la espera y el cielo del amanecer. Solo se cargan en la portada; sus textos están en `construir.mjs`.
- `_tools/tela.py` · dibuja el estampado `img/cloth.webp` a partir del logotipo.
- `zonas.js` · zona horaria → país.
- `styles.css` · mobile first. Fuentes propias en `fonts/`: Newsreader (títulos) y Figtree (texto), ambas OFL.
- `card/` · tarjeta digital: se voltea, muestra el QR a pantalla completa, guarda el contacto con logotipo (`miracle.vcf`) y se comparte. `miracle-qr.png` es el QR descargable.
- `_tools/qr.py` · dibuja el QR y mete el logotipo al contacto. **Si cambia la URL, cámbiala ahí y vuelve a generar todo.** Se probó con ZXing y OpenCV; las tres esquinas van rectas porque redondeadas algunos lectores no las reconocen.
- `entrega/tarjeta-impresa.pdf` · tarjeta de 90 × 55 mm con 3 mm de rebase, dos caras (RGB, sin marcas de corte).
- `entrega/redes/` · 3 publicaciones y 1 historia. Redes, miniaturas, QR en PNG y PDF se regeneran con `node miracle-surrogacy/entrega/src/render.cjs`.

## De dónde salen los datos

Textos, precios, equipo, citas y fotos: miraclesurrogacy.com, consultado el 24 de diciembre de 2026. Instagram pide iniciar sesión, así que no se tomó nada de ahí.

## Por confirmar con el cliente

- [ ] **Precio con embriones propios.** Su sitio dice $55,800, $58,000 y $58,800 en distintas páginas. Aquí va $58,800.
- [ ] **Tamaño del equipo** (dice 50, 70 y 75) y **nacimientos al año** (200 y 250). Aquí van 75 y 250.
- [ ] **Permiso de las personas en las fotos** para este sitio y para redes: familias, bebés, gestantes y equipo.
- [ ] **Revisión legal y médica** de `journey/`, `questions/` y la calculadora, incluido lo que dice de la Suprema Corte (2021 y 2026).
- [ ] Autorización para usar el logotipo, la marca y el sello de Growing Families.
- [ ] Vigencia de las citas de clientes. Están resumidas, y en español traducidas.
- [ ] Teléfono, horario y correo. No publican los días: el «en horario ahora» supone lunes a viernes. El correo sale de su aviso de privacidad.
- [ ] Originales de las fotos de Instagram, si quieren sumarlas.
- [ ] Direcciones de Ciudad de México y Mérida, y WhatsApp si tienen uno para clientes.
- [ ] **Estampado de la mantita.** Se redibujó con su logotipo a partir de las fotos. Que lo validen o manden el original.
- [ ] Fechas de la portada: suman los tiempos promedio que publica MIRACLE más 38 semanas de embarazo. Que las valide su equipo; de ahí sale también el mes del amanecer.

Se dejaron fuera por no poder comprobarlas: «100 % legal», «la única agencia» y «más que todas las demás juntas».

## Al cerrar trato

Quitar `noindex` y el crédito de propuesta (en `construir.mjs`), cambiar la URL base por su dominio (también en `_tools/qr.py`), regenerar el QR y agregar la URL a `sitemap.xml` y a `GROUPS` del portafolio.
