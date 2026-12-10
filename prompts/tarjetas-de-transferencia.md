# PROMPT MAESTRO — Tarjetas de transferencia digitales (sitio + editor + página pública + QR)

> Petición única. Léela completa antes de escribir código. Al final hay una lista de verificación: no entregues nada sin cumplirla.

## 1. Tu rol

Eres un equipo completo en una sola persona: estratega de producto, redactor publicitario para el mercado mexicano, diseñador UX/UI mobile first, diseñador gráfico de piezas impresas y desarrollador front-end senior. No vas a hacer "una página bonita". Vas a construir **el producto completo de un pequeño negocio**: un sitio que vende el servicio, un editor donde se diseña cada tarjeta, la página pública de cada tarjeta y su QR personalizado.

## 2. Qué es el producto (explícalo así en el sitio)

Una **tarjeta de transferencia digital**: una tarjeta (y una placa física para mostrador, si el cliente la quiere) con los datos para recibir transferencias: titular, banco, CLABE, número de tarjeta o de cuenta y concepto sugerido. Se guarda una vez y se comparte siempre: por WhatsApp como imagen, como enlace público o con un QR en el mostrador. Quien te va a pagar **copia el número con un toque** y ya sabe a qué banco y a nombre de quién va.

Lo que resuelve, con ejemplos concretos y no genéricos:
- **Facilita:** se acabó dictar 18 dígitos por teléfono, mandar la foto borrosa de tu tarjeta o buscar en el chat "¿cuál era tu CLABE?".
- **Evita:** transferencias a la cuenta equivocada por un dígito mal copiado, pagos rechazados por nombre de titular distinto y la pena de pedir los datos otra vez.
- **Da confianza:** un negocio con su tarjeta de pago con logo y colores propios se ve establecido. El cliente sabe que el dinero llega al negocio correcto.
- **Para quién:** tienditas, fondas, food trucks, estéticas, barberías, profesionistas independientes, vendedores de Marketplace, repartidores, cobradores de tandas, rentas, escuelas y colegiaturas, eventos (XV años, bodas, cooperaciones).

## 3. Quién lo opera (importante para el diseño)

El dueño del sitio es **un distribuidor de placas y tarjetas digitales**: él diseña la tarjeta de cada cliente en el editor, la publica y se la entrega (PNG + enlace público + QR + placa impresa opcional). El sitio tiene dos públicos:

1. **El cliente final (negocio o persona):** llega, entiende el producto en 10 segundos, prueba el simulador con sus datos, se enamora del resultado y pide la suya por WhatsApp (o la descarga si el modelo de negocio lo permite; deja esa decisión configurable).
2. **El distribuidor:** usa el mismo editor en "modo distribuidor" para producir tarjetas de clientes rápido, publicar su página y descargar todos los archivos de entrega.

## 4. Nombre y marca

El nombre anterior no gustó y no se debe reutilizar. **Inventa uno nuevo.** Propón 5 opciones (cortas, fáciles de decir en voz alta en México, que suenen a pago o transferencia, sin parecerse a ningún banco, fintech ni marca existente, con dominio `.mx` o `.com` probablemente libre), explica en una línea por qué funciona cada una y **elige una** para construir todo. Ejemplos solo de la dirección esperada, no obligatorios: "Clabeo", "Pásale", "Transfi", "PagoAquí", "Placa Pago".

Crea una identidad propia: logotipo tipográfico en SVG, paleta, tipografía (de sistema o autoalojada, nada de CDN), tono de voz cercano y mexicano sin caer en lo chabacano.

## 5. El sitio (one page)

Una sola página, mobile first, rápida, con navegación por anclas. Secciones en este orden (ajusta si encuentras uno mejor y justifícalo):

1. **Hero:** promesa en una línea + una tarjeta de ejemplo animada (se "voltea", se copia la CLABE con un toque y aparece "¡Copiado!") + CTA "Crea la tuya" que baja al simulador.
2. **El problema:** el caos actual de pedir y mandar datos bancarios, contado en 3 escenas cortas.
3. **Cómo funciona:** 3 pasos (llenas tus datos → eliges diseño → compartes PNG, enlace o QR).
4. **Simulador / editor** (sección 6). Es el corazón: debe verse grande y estar a la mano.
5. **Qué recibes:** PNG para WhatsApp y estados, página pública con botones de copiar, QR personalizado y placa impresa para mostrador (acrílico, PVC o sticker; tamaños y precios por confirmar).
6. **Para quién es:** galería de tarjetas de ejemplo por giro (fonda, barbería, tienda, profesionista, evento), todas hechas con el mismo editor.
7. **Seguridad y privacidad:** qué datos sí se comparten (CLABE, número de tarjeta o de cuenta, titular, banco) y cuáles **nunca** (CVV, fecha de vencimiento, NIP, contraseñas, token, códigos SMS). Que quede claro que compartir una CLABE es seguro para recibir dinero.
8. **Preguntas frecuentes:** 6 a 8 reales (¿es seguro?, ¿qué pasa si cambio de banco?, ¿sirve con cualquier banco?, ¿cuánto cuesta?, ¿cuánto tarda?, ¿puedo tener varias cuentas en una tarjeta?).
9. **Precios / cómo pedirla:** paquetes como **propuesta editable** (solo digital, digital + placa, negocio con varias cuentas). Sin precios reales confirmados, muestra "Cotiza por WhatsApp".
10. **Contacto:** botón de WhatsApp con mensaje prellenado que incluya el resumen de la tarjeta que el usuario armó en el simulador (diseño, colores, banco; **nunca** la CLABE completa en el mensaje, solo los últimos 4 dígitos).

Nada de testimonios, logos de clientes, cifras de usuarios ni certificaciones inventadas. Si un elemento necesita datos reales que no existen, déjalo marcado como "por confirmar".

## 6. Simulador / editor (máxima personalización)

Panel de controles + vista previa en vivo. En celular: vista previa fija arriba (o en hoja deslizable) y controles abajo en pasos; en escritorio, lado a lado.

### Datos
- Nombre del titular (como aparece en el banco), nombre del negocio (opcional), tipo de cuenta (personal / negocio), banco, CLABE interbancaria (18 dígitos), número de tarjeta de débito (16 dígitos, opcional), número de cuenta (opcional), concepto sugerido, mensaje corto ("Envía tu comprobante por WhatsApp"), WhatsApp o teléfono del negocio, redes (opcional) y logo (subir imagen: PNG, JPG o SVG; recorte y ajuste dentro del editor).
- **Varias cuentas en una tarjeta** (por ejemplo BBVA + Mercado Pago), con un selector o pestañas en la página pública.

### Validaciones (en vivo, con mensajes amables)
- **CLABE:** 18 dígitos y **dígito de control** válido (algoritmo oficial con pesos 3, 7, 1). Los primeros 3 dígitos identifican al banco: **autodetecta el banco** y sugiérelo con una tabla de claves de bancos mexicanos incluida localmente (BBVA, Santander, Banorte, Banamex, HSBC, Scotiabank, Inbursa, Banco Azteca, BanCoppel, Banregio, Afirme, Hey Banco, Nu, Mercado Pago, Spin by OXXO, STP y los que encuentres, verificados contra el catálogo de Banxico/SPEI).
- **Tarjeta:** 16 dígitos con **algoritmo de Luhn**.
- Formato visual en grupos (CLABE `012 180 01234567890 1`, tarjeta `4152 3138 0000 0000`), pero al **copiar** siempre se copian solo los dígitos.
- Si el usuario escribe algo que parezca CVV, fecha de vencimiento o NIP, avísale que **no** debe compartirlo.

### Diseño
- **Plantillas/estructuras:** al menos 8 layouts distintos (clásica horizontal, vertical para estados, minimal, ticket, placa de mostrador, con foto de fondo, con QR grande, multicuenta).
- **Temáticas** (presets completos de color, tipografía, fondo y adornos): taquería, café, barbería, estética, boutique, profesional, fiesta/XV años, navideña, neón, elegante negro y oro, y más. Que no imiten la tarjeta física de ningún banco.
- **Personalización libre:** color primario, secundario y de texto (con **revisión de contraste** que avise si no se lee), degradados, texturas o patrones SVG, esquinas, sombra, tipografía (4 a 6 opciones autoalojadas), posición y tamaño del logo, mostrar u ocultar cada campo e íconos.
- Deshacer/rehacer, "sorpréndeme" (combinación aleatoria armónica), duplicar tarjeta y guardar borradores en `localStorage`.

### Exportación PNG
- PNG **solo visual** (es una imagen para mandar, no un archivo editable). Renderiza tú mismo con `<canvas>` o SVG → canvas, sin servicios externos; espera a que carguen las fuentes antes de dibujar.
- Tamaños: estado/historia 1080×1920, cuadrado 1080×1080, tarjeta horizontal 1600×1000 e **impresión de placa** a 300 dpi (tamaño por confirmar; propone 10×15 cm y 15×20 cm con margen de corte).
- Nombre de archivo limpio: `tarjeta-<negocio>-<banco>.png`.
- En celular, usa la hoja de compartir nativa (Web Share API con archivo) si existe; si no, descarga.

## 7. Página pública de cada tarjeta + QR

Al terminar una tarjeta, el distribuidor la **publica** y obtiene un enlace público para el cliente, con un QR que apunta a ese enlace.

### Restricción técnica: GitHub Pages
El sitio vive en **GitHub Pages** (este repositorio, `lukoffmon.github.io/WebDesignLKM/<carpeta>/`): es **estático, sin servidor ni base de datos**. Resuélvelo así:

1. **Página visor única:** `t/index.html` lee `?id=<slug>` y carga `t/data/<slug>.json`. El slug es corto y difícil de adivinar (por ejemplo `fonda-lupita-7k3q`).
2. **Publicar = generar el JSON.** En modo distribuidor, el botón "Publicar" descarga `<slug>.json` (y un `.zip` de entrega con PNG, QR en PNG y SVG y el JSON) e indica en pantalla los pasos exactos para subirlo a `t/data/` y hacer commit. Si te parece viable sin exponer credenciales, propone como fase 2 publicar directo con la API de GitHub usando un token que el distribuidor pega y que se queda solo en su navegador. **No lo construyas en esta entrega.**
3. **Vista previa inmediata sin publicar:** el editor genera un enlace con los datos codificados en el `#hash` (comprimidos) para que el cliente vea su tarjeta antes de publicarla. Aclara en pantalla que ese enlace es largo y que el definitivo es el corto.

### La página pública
- Muestra la tarjeta con su diseño y **botones grandes "Copiar CLABE", "Copiar tarjeta", "Copiar titular" y "Copiar todo"** (Clipboard API con respaldo para navegadores viejos), con confirmación háptica/visual.
- Botones "Enviar comprobante por WhatsApp", "Descargar imagen" y "Guardar en mi teléfono" (instalable como PWA, sin conexión).
- `noindex, nofollow` y sin aparecer en el sitemap: son datos personales.
- Si el slug no existe: mensaje amable y enlace al sitio principal.

### QR personalizado
- Generado en el navegador con una librería **incluida en el repo** (sin CDN), con **corrección de errores nivel H** para soportar el logo al centro.
- Personalizable: colores de la temática, forma de módulos (cuadrados, redondeados, puntos), ojos personalizados, logo al centro, marco con texto ("Escanea para pagarme") y zona silenciosa correcta.
- **Revisión automática de legibilidad:** contraste suficiente y módulos oscuros sobre fondo claro (avisa si el usuario los invierte). Verifica decodificándolo de vuelta en el navegador (por ejemplo con jsQR incluido localmente); si no se lee, avisa y sugiere ajustes.
- Exporta en PNG (1024 px y para impresión) y SVG.
- Debe poder **integrarse en la placa imprimible** y en las plantillas "con QR".

## 8. Requisitos técnicos

- **Sin frameworks**, HTML + CSS + JS modernos, como los demás sitios del repo. Todo autoalojado: cero CDN, cero analítica de terceros.
- **Privacidad por diseño:** los datos bancarios nunca salen del navegador salvo cuando el distribuidor decide publicar el JSON. Nada de enviarlos a APIs.
- Mobile first: probado en 360 px de ancho, con objetivos táctiles de 44 px o más. Accesible: contraste AA, etiquetas en los formularios, navegable con teclado y `prefers-reduced-motion`.
- Rendimiento: Lighthouse móvil de 90 o más en rendimiento, accesibilidad, buenas prácticas y SEO para el sitio principal.
- SEO del sitio principal: títulos, descripción, Open Graph con imagen propia (`img/og.png`), datos estructurados y textos en español de México.
- PWA con `sw.js` versionado (`VERSION`), como en los otros sitios.
- Estructura sugerida en `/<slug-de-la-marca>/`: `index.html` (sitio), `editor.js`, `render.js` (canvas/PNG), `qr.js`, `bancos.js` (catálogo de bancos y validaciones), `plantillas.js` (layouts y temáticas), `t/index.html` + `t/data/` (páginas públicas), `vendor/` (librerías de QR), `img/`, `sw.js`, `manifest.webmanifest` y un `LEEME.md` con el flujo del distribuidor (crear → publicar → entregar).
- Incluye 3 tarjetas de ejemplo publicadas en `t/data/`, con datos **ficticios pero con CLABE válida** (que pase el dígito de control) y marcadas como "ejemplo".

## 9. Integración con el repositorio

- Carpeta propia en la raíz de `WebDesignLKM`, siguiendo el estilo de los otros proyectos.
- Agrega la fila del proyecto en la tabla del `README.md` y su nota en "Notas" (qué es, dónde viven los datos, cómo se publica una tarjeta y qué falta confirmar).
- Agrégalo a la lista `GROUPS` del `index.html` raíz (portafolio).
- Commits claros en la rama de trabajo asignada.

## 10. Datos que no tengo (déjalos configurables en un solo objeto `CONFIG`)

WhatsApp y nombre del distribuidor, ciudad, precios de los paquetes, tamaños y materiales de las placas, dominio propio (si lo habrá) y si el cliente puede descargar su PNG gratis desde el simulador o solo el distribuidor. Mientras no estén, usa marcadores visibles de "por confirmar" y nunca inventes un número de teléfono.

## 11. Qué debes entregar (en este orden)

1. Las 5 propuestas de nombre y la elegida, con su paleta y logotipo.
2. El sitio completo funcionando, con el simulador.
3. La página pública con 3 ejemplos y el QR personalizado.
4. `LEEME.md`, README y portafolio actualizados.
5. Capturas a 360 px y 1280 px del sitio, del editor, de un PNG exportado de cada tamaño, de una página pública y de un QR con logo.
6. Un resumen final: qué quedó, cómo publicar una tarjeta paso a paso y la lista de "por confirmar".

## 12. Verificación obligatoria antes de entregar

- [ ] La CLABE de prueba `002010077777777771` pasa la validación y detecta Banamex; con un dígito cambiado, falla.
- [ ] Un número de tarjeta que no cumple Luhn se marca como inválido.
- [ ] "Copiar" copia solo dígitos, sin espacios, en Chrome Android y Safari iOS (o en sus emulaciones).
- [ ] Los 4 tamaños de PNG se exportan nítidos, con las fuentes correctas y sin cortes.
- [ ] Cada QR exportado (con logo y colores) se decodifica de vuelta a la URL correcta.
- [ ] `t/?id=<slug>` carga las 3 tarjetas de ejemplo y un slug inexistente muestra el mensaje amable.
- [ ] La página pública tiene `noindex`; el sitio principal no.
- [ ] Sin peticiones a dominios externos (revísalo en la pestaña de red).
- [ ] Funciona sin conexión después de la primera visita.
- [ ] El contraste de cada temática pasa AA (o el editor avisa cuando el usuario lo rompe).
- [ ] Nada en el sitio imita la marca, el logo ni el diseño de tarjeta de ningún banco.
