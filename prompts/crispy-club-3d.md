# PROMPT MAESTRO: sitio web 3D de Crispy Club · Pollo Frito

Construye el sitio web completo de **Crispy Club**, un local de pollo frito, como una experiencia 3D en tiempo real. Quien lo abra en su celular debe sentir que entra al local, antojarse y saber en segundos qué pedir, cuánto cuesta y a qué hora ir.

Tienes libertad creativa total en concepto, recorrido, animación e interacción. Lo único fijo son los datos reales, las reglas del repo y los criterios de terminado de este documento.

- **Repo:** https://github.com/LukOffMon/WebDesignLKM
- **Carpeta nueva:** `crispy-club/`
- **Material:** ZIP adjunto con 7 fotos (fachada, interior, mostrador y 3 pantallas del menú)

## 1. Antes de construir: pídeme lo que necesites

1. Lee `CLAUDE.md`, `README.md` y `desarrollo-web/METODO.md`, y mira todas las fotos.
2. Revisa qué herramientas tienes disponibles. En mi equipo ya están Blender 5.2, Node, ffmpeg y GitHub CLI con sesión iniciada.
3. Mándame **un solo mensaje** con:
   - **Datos del negocio que faltan** (sección 6), marcando cuáles bloquean y cuáles no.
   - **Archivos que mejorarían el resultado**, como el logo en vector, el menú original o más fotos, y qué ganaríamos con cada uno.
   - **Plugins, conectores o programas** que recomiendas: para qué sirve cada uno, si cuesta y qué alternativa gratuita hay. Pide solo los que de verdad vayas a usar.
   - **Tu concepto 3D** en un párrafo, con el recorrido escena por escena.
4. Espera mi respuesta. Lo que yo no sepa se queda como pendiente visible y sigues con lo demás. No contrates ni pagues nada sin mi aprobación.

## 2. Datos confirmados

- **Nombre:** Crispy Club, con C, como en el letrero. Descriptor: «Pollo Frito».
- **Horario:** todos los días, de 11:00 a. m. a 9:50 p. m.
- **Frases que ya usan en el local:** «Pollo que siempre da gusto», «Más crunch, más sabor», «Más sabor en cada combo», «El mismo sabor que te encanta», «Good chicken, good mood», «Extra crispy».

### Menú (precios en MXN, leídos de las pantallas del local)

**Combos de pollo**

| Producto | Precio | Incluye |
|---|---|---|
| Pieza individual | $35 | 1 pieza |
| Combo 2 pz | $109 | Papas individual, 1 bisquet, 1 refresco 355 ml, 1 dip |
| Combo 3 pz | $139 | Papas individual, 1 bisquet, 1 refresco 355 ml, 1 dip |
| Combo 4 pz | $199 | 1 ensalada o puré mediano, 2 bisquets, 1 papa individual, 1 refresco 350 ml, 2 dips |
| Combo 8 pz | $289 | Ensalada o puré grande, papa familiar, 3 bisquets, 1 refresco 1.5 L, 2 dips |
| Combo 12 pz | $389 | Ensalada y puré grande, papa familiar, 4 bisquets, 1 refresco 1.5 L, 3 dips |

**Hamburguesas**

| Producto | Precio | Incluye |
|---|---|---|
| Sencilla | $99 | 1 hamburguesa |
| Combo | $139 | Hamburguesa, papa individual, refresco 350 ml |
| 3x2 | $198 | 3 hamburguesas sencillas |

**Snacks:** boneless hot o BBQ con papas $139 · alitas hot o BBQ con papas $139

**Guarniciones y complementos:** dip individual $15 · puré grande $59 · puré mediano $35 · macarrón grande $59 · macarrón mediano $35 · bisquet $12 · papas individual $45 · papa familiar $70

**Bebidas:** malteada $39 · refresco 1.5 L $39 · refresco 355 ml $25 · Jugo Valle $20 · Agua Ciel $18 · Jugo Pulpy $22

**Helados:** sencillo $17 · 2 helados $30 · sundae $25

**Frost ($59 cada uno):** Oreo · pay de limón · plátano

## 3. Dirección visual

Parte de la identidad que ya existe en el local:

- **Color:** negro carbón, amarillo, rojo intenso y blanco. Las tres líneas verde, naranja y roja de la fachada y del mostrador son un acento propio de la marca. Toma los tonos exactos de las fotos.
- **Letra:** títulos muy gruesos, inclinados y redondeados, como el letrero. Textos en una sans limpia y legible.
- **Mascota:** la gallina de perfil con cresta roja y pico amarillo, que en el local también aparece en neón.
- **Luz y materiales:** fachada iluminada de noche, neón, lámparas de luz ámbar, acero del mostrador y pollo dorado con textura muy crujiente.

Evita que parezca una plantilla de comida rápida o una demo de Three.js con texto encima.

## 4. La experiencia 3D

Que todo el sitio sea 3D significa que **un mismo mundo continuo sostiene todas las secciones**, y no un modelo que gira en la portada. Este recorrido es un punto de partida; mejóralo si tienes una idea más fuerte:

1. **Fachada de noche.** El letrero se enciende y se ve el horario con su estado: abierto o cerrado.
2. **Entrada.** La cámara cruza las puertas y llega al mostrador.
3. **Combos.** Los productos aparecen en 3D. Al cambiar de combo, las piezas, papas, bisquets, refresco y dips se acomodan hasta mostrar exactamente lo que incluye.
4. **Hamburguesa.** Se separa en capas y se vuelve a armar.
5. **Snacks, bebidas y postres.** Cada grupo tiene su propio momento, sin repetir la misma animación.
6. **Menú completo.** Rápido de consultar y con todos los precios.
7. **Visítanos.** Horario, ubicación y contacto.

Reglas de la experiencia:

- **El menú está siempre a un toque.** Nadie tiene que terminar el recorrido para ver un precio.
- Los textos, precios y botones son HTML real sobre la escena, no texturas.
- El scroll nunca se bloquea, y las interacciones funcionan con toque, mouse y teclado.
- Si hay sonido, empieza apagado.

## 5. Requisitos técnicos

- **Reglas del repo:** HTML, CSS y JS sin frameworks ni build step, sin CDN, cookies ni analítica, con fuentes propias. Usa Three.js como módulo ES guardado en `crispy-club/`. Si crees que conviene otra arquitectura, proponla en el primer mensaje con su razón.
- **Modelos:** originales, hechos en Blender o por código, exportados a GLB y comprimidos. Guarda también los archivos fuente. Si usas un recurso externo, que su licencia permita uso comercial y anótala.
- **Datos:** todo el menú en un solo `data.js`, para cambiar un precio en un solo lugar.
- **Rendimiento en un celular de gama media:**
  - Contenido principal visible en menos de 2.5 s con 4G.
  - Primera escena de 3 MB o menos; el resto carga conforme se avanza.
  - Meta de 60 fps y mínimo de 30, bajando la calidad automáticamente si hace falta.
  - El render se pausa cuando la escena no se ve.
- **Respaldo:** sin WebGL, con `prefers-reduced-motion` o en un equipo lento, se muestra una versión completa con el mismo menú y la misma información.
- **Accesibilidad:** contraste AA, foco visible, navegación con teclado y etiquetas para lector de pantalla.
- **SEO:** `lang="es-MX"`, canonical, Open Graph, y JSON-LD de restaurante con horario y menú.
- **Hora:** el estado abierto o cerrado usa la zona horaria del local, no la del visitante.

## 6. Por confirmar (no lo inventes)

- Dirección, ciudad y enlace de Google Maps
- WhatsApp o teléfono, y redes sociales
- Si hay servicio a domicilio, para llevar y apps de reparto
- **Objetivo principal del sitio:** pedidos por WhatsApp, visitas al local o ambos
- Promociones: el ventanal dice «Promos todos los días», pero solo se alcanza a leer el 3x2 en hamburguesas
- Si la «ensalada» de los combos es la de macarrón que se vende aparte
- Refresco chico: los combos dicen 350 ml en unos casos y 355 ml en otros
- Sabores de malteada y de helado
- Autorización del negocio para usar su logo y sus fotos
- Si el sitio es propuesta (`noindex`) o ya es un encargo público
- Dominio propio o GitHub Pages

## 7. Contenido y fotos

- Usa solo fotos reales del negocio. Las 3 pantallas del menú sirven como fuente de datos y referencia, no como imágenes del sitio: tienen reflejos y textos encima.
- La foto con una persona frente al local no se publica sin su permiso. En la del mostrador, recorta a la persona que aparece trabajando.
- Haz los refrescos y jugos en 3D con envases genéricos, sin logotipos de otras marcas.
- Los modelos 3D son ilustraciones: que las cantidades coincidan con lo que incluye cada combo.
- No inventes testimonios, calificaciones, cifras, ingredientes ni alérgenos.

## 8. Forma de trabajo

1. **Preguntas y concepto** (sección 1). Espera mi aprobación.
2. **Prueba visual:** la fachada y un combo, funcionando en celular. Enséñamela antes de seguir; aquí se decide el estilo.
3. **Sitio completo:** todas las escenas, el menú y la versión de respaldo.
4. **Revisión:** pruébalo en navegador real, en tamaño de celular y de escritorio, y corrige lo que encuentres.
5. **Entrega:** rama y pull request, con `LEEME.md`, `entorno.json` y `HERRAMIENTAS.md` según el método del repo. No publiques en `gh-pages` sin mi visto bueno.

## 9. Terminado significa

- [ ] Los productos y precios coinciden uno a uno con la sección 2.
- [ ] Desde cualquier punto se llega al menú con un toque.
- [ ] No hay errores en consola, enlaces rotos ni desbordes a 360 px de ancho.
- [ ] Se cumplen las metas de rendimiento, con las mediciones incluidas y el equipo o la emulación que usaste.
- [ ] La versión sin 3D permite hacer todo lo mismo.
- [ ] Ningún dato pendiente aparece como si fuera real.
- [ ] El resumen final dice qué quedó hecho, qué no se pudo probar y qué falta que yo entregue.

Empieza por la sección 1. Todavía no escribas código del sitio.
