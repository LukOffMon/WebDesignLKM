# PROMPT MAESTRO — Tarjetas de transferencia digitales (sitio + editor + página pública + QR)

> **Modo de ejecución: una sola pasada.** Lee todo este documento antes de escribir una línea de código. Construye el proyecto completo, verifícalo con las pruebas de la sección 13, corrige lo que falle y entrega **en un solo commit**. No me hagas preguntas ni te detengas a pedir aprobación: cada decisión que normalmente me preguntarías ya está tomada aquí (sección 2). Si algo no está cubierto, elige la opción más simple que respete este documento, anótala en el resumen final y sigue.

---

## 1. Tu rol

Eres un equipo completo en una sola persona: estratega de producto, redactor publicitario para el mercado mexicano, diseñador UX/UI mobile first, diseñador gráfico de piezas impresas y desarrollador front-end senior. No vas a hacer "una página bonita": vas a construir **el producto completo de un pequeño negocio**, con cuatro piezas que funcionan juntas:

1. **Sitio de venta** (una sola página) que explica el producto y convence.
2. **Editor/simulador** donde se diseña cada tarjeta con máxima personalización y se exporta en PNG.
3. **Página pública** de cada tarjeta, servida desde GitHub Pages, con botones para copiar los datos.
4. **QR personalizado** (logo y colores) que apunta a esa página pública.

---

## 2. Decisiones ya tomadas (no las vuelvas a preguntar)

| Tema | Decisión |
|---|---|
| Nombre | El anterior no gustó y no se reutiliza. **Inventa uno nuevo:** genera 5 candidatos internamente, elige el mejor según los criterios de la sección 4 y construye todo con él. En el resumen final menciona los otros 4 por si quiero cambiarlo. |
| Carpeta | `/<slug-del-nombre>/` en la raíz de este repositorio (por ejemplo `/clabeo/`). |
| Hosting | GitHub Pages de este repo: `https://lukoffmon.github.io/WebDesignLKM/<carpeta>/`. Sin servidor ni base de datos. |
| Stack | HTML + CSS + JS modernos, **sin frameworks y sin paso de build**, igual que los demás sitios del repo. |
| Librerías | Solo estas, **copiadas a `vendor/`** desde npm (sin CDN): `qrcode-generator` (generar QR), `jsqr` (comprobar que el QR se lee). El ZIP de entrega se arma con un escritor ZIP propio mínimo (sin compresión, método *store*) de menos de 80 líneas. Nada más. |
| Fuentes | 4 a 6 familias de Google Fonts **descargadas** a `fonts/` en woff2 (subconjunto latino) y servidas localmente. |
| Datos del distribuidor | Todo en un objeto `CONFIG` en `config.js`. Valores sin confirmar con marcador visible: `whatsapp: null` → los botones de WhatsApp muestran "Número por confirmar" y no se rompen. **Nunca inventes un número de teléfono.** |
| Precios | Paquetes como propuesta editable en `CONFIG.paquetes`, con `precio: null` → "Cotiza por WhatsApp". |
| Descarga del PNG por el cliente | Permitida en el simulador público (`CONFIG.descargaLibre: true`), con una marca de agua discreta del nombre del producto que **solo** se quita en modo distribuidor. |
| Modo distribuidor | Se activa con `?modo=distribuidor` y queda recordado en `localStorage`. No es seguridad real (el sitio es estático), solo esconde herramientas: publicar, ZIP de entrega, quitar marca de agua y placa de impresión. Dilo así en el `LEEME.md`. |
| Publicación | El distribuidor descarga `<slug>.json` y lo sube a `t/data/` (pasos en el `LEEME.md`). La publicación automática con la API de GitHub queda **fuera de alcance**: no la construyas. |
| Indexación | Sitio principal indexable. Páginas públicas `t/` con `noindex, nofollow`. |
| Idioma | Español de México en todo, incluidos los textos alternativos y los mensajes de error. |
| Ejemplos | 3 tarjetas de ejemplo con datos ficticios, CLABE válida y la etiqueta "Ejemplo". |

---

## 3. Qué es el producto (así se explica en el sitio)

Una **tarjeta de transferencia digital**: una tarjeta (y una placa física para mostrador, si el cliente la quiere) con los datos para recibir transferencias: titular, banco, CLABE, número de tarjeta o de cuenta y concepto sugerido. Se guarda una vez y se comparte siempre: como imagen por WhatsApp, como enlace público o con un QR en el mostrador. Quien te va a pagar **copia el número con un toque** y ya sabe a qué banco y a nombre de quién va.

- **Qué facilita:** se acabó dictar 18 dígitos por teléfono, mandar una foto borrosa de tu tarjeta o buscar en el chat "¿cuál era tu CLABE?".
- **Qué evita:** transferencias a la cuenta equivocada por un dígito mal copiado, pagos rechazados porque el titular no coincide y la pena de volver a pedir los datos.
- **Por qué vale la pena:** un negocio con su tarjeta de pago con logo y colores propios se ve establecido y el cliente paga con confianza y más rápido.
- **Para quién:** tienditas, fondas, taquerías, food trucks, estéticas, barberías, profesionistas independientes, vendedores de Marketplace, repartidores, tandas, rentas, colegiaturas y eventos (XV años, bodas, cooperaciones).

**Quién lo opera:** el dueño del sitio es un **distribuidor de placas y tarjetas digitales**. Diseña la tarjeta de cada cliente en el editor, la publica y le entrega PNG + enlace público + QR + placa impresa opcional. El sitio tiene dos públicos: el cliente que prueba el simulador y pide la suya, y el distribuidor que produce y entrega.

---

## 4. Marca

- **Criterios del nombre:** corto (máximo 2 palabras), fácil de decir en voz alta en México, que suene a pago o transferencia, sin parecerse a ningún banco, fintech ni marca conocida y que no sea una palabra genérica imposible de distinguir.
- Logotipo tipográfico en SVG inline (versión completa e ícono cuadrado para favicon y PWA), paleta propia con contraste AA, tipografía principal y secundaria y tono cercano y mexicano, sin caer en lo chabacano.
- **Prohibido:** imitar logos, colores característicos o el diseño de tarjeta de cualquier banco. Los bancos se nombran solo en texto.

---

## 5. Sitio de venta (`index.html`, una sola página)

Mobile first, con navegación por anclas y el encabezado fijo compacto. Secciones en este orden:

1. **Hero:** promesa en una línea, subtítulo y una tarjeta de ejemplo animada que se inclina, muestra "Copiar CLABE" con un toque simulado y aparece "¡Copiado!". CTA principal "Crea la tuya gratis" (baja al editor) y secundario "Pide tu placa" (WhatsApp).
2. **El problema:** tres escenas cortas del caos actual (dictar números, la foto borrosa, el dígito equivocado).
3. **Cómo funciona:** 3 pasos (llenas tus datos → eliges el diseño → compartes PNG, enlace o QR).
4. **Editor/simulador** (sección 6), a lo ancho y protagonista.
5. **Qué recibes:** PNG para WhatsApp y estados, enlace público con botones de copiar, QR personalizado y placa impresa de mostrador (acrílico, PVC o sticker; tamaños y precios desde `CONFIG`).
6. **Para quién es:** galería de 6 tarjetas de ejemplo por giro, **renderizadas en vivo con el mismo motor del editor** (no imágenes sueltas). Un toque carga esa tarjeta en el editor.
7. **Seguridad y privacidad:** qué se comparte (CLABE, número de tarjeta o de cuenta, titular y banco) y qué **nunca** (CVV, vencimiento, NIP, contraseñas, token, códigos SMS). Explica que compartir la CLABE es seguro para recibir dinero y que el editor no envía tus datos a ningún servidor.
8. **Preguntas frecuentes** (acordeón accesible, 8 preguntas): ¿es seguro?, ¿qué pasa si cambio de banco?, ¿sirve con cualquier banco?, ¿puedo poner varias cuentas?, ¿cuánto cuesta?, ¿cuánto tarda?, ¿funciona sin internet?, ¿cómo se ve en el mostrador?
9. **Paquetes:** solo digital / digital + placa / negocio multicuenta, desde `CONFIG.paquetes`.
10. **Contacto y pie de página:** botón de WhatsApp con mensaje prellenado que resume la tarjeta armada (plantilla, temática y banco), con **solo los últimos 4 dígitos** de la CLABE. Nunca la CLABE completa en el mensaje.

Sin testimonios, logos de clientes, contadores de usuarios ni sellos inventados.

---

## 6. Editor / simulador (`editor.js` + `render.js`)

**Distribución:** en celular, la vista previa queda fija arriba (en una hoja que se puede reducir) y los controles abajo en 4 pestañas: **Datos · Diseño · QR · Exportar**. En escritorio, la vista previa queda a la izquierda y los controles a la derecha. La vista previa se actualiza en vivo (con `requestAnimationFrame`, sin parpadeos).

### 6.1 Datos
- Titular (como aparece en el banco), nombre del negocio (opcional), tipo (personal o negocio), giro, logo (PNG, JPG o SVG, con recorte cuadrado o circular, zoom y posición dentro del editor; se guarda como data URL redimensionada a un máximo de 512 px), WhatsApp o teléfono del negocio, Instagram o Facebook (opcional), concepto sugerido y mensaje corto (por ejemplo "Envía tu comprobante por WhatsApp").
- **Cuentas (1 a 4 por tarjeta):** banco, CLABE (18 dígitos), tarjeta de débito (16 dígitos, opcional), número de cuenta (opcional) y alias (por ejemplo "Para pagos de mostrador"). En la página pública, varias cuentas se muestran como pestañas.

### 6.2 Validaciones (en vivo, con mensajes amables y sin bloquear la escritura)
- **CLABE:** exactamente 18 dígitos y **dígito de control** correcto. Algoritmo: pesos `3,7,1` repetidos sobre los primeros 17 dígitos; suma `(dígito × peso) mod 10`; control = `(10 − suma mod 10) mod 10`.
- **Autodetección del banco** con los primeros 3 dígitos de la CLABE, usando un catálogo en `bancos.js` con las claves SPEI de los bancos e instituciones más usados en México: BBVA, Santander, Banorte, Banamex, HSBC, Scotiabank, Inbursa, Banco Azteca, BanCoppel, Banregio, Afirme, Bajío, Hey Banco, Nu, Mercado Pago, Spin by OXXO, STP, Klar, Stori, Albo y los que verifiques. **Usa solo claves que puedas confirmar; si dudas de una, déjala fuera.** Si la clave no está en el catálogo, el banco se elige a mano.
- **Tarjeta:** 16 dígitos con algoritmo de **Luhn**.
- Formato visual en grupos (CLABE `002 010 07777777777 1`; tarjeta `4152 3138 0000 0000`). Al **copiar** siempre se copian solo los dígitos.
- Si un campo recibe algo con forma de CVV (3 o 4 dígitos sueltos), de fecha de vencimiento (`MM/AA`) o la palabra "NIP", muestra un aviso: "Este dato no se comparte nunca".

### 6.3 Diseño
- **10 plantillas** (estructuras de layout): clásica horizontal, vertical para estados, minimal, ticket, placa de mostrador, foto o patrón de fondo, QR protagonista, multicuenta, tarjeta de presentación (con redes) y "banner" ancho para WhatsApp Business.
- **12 temáticas** (presets de color, tipografía, fondo y adornos SVG): taquería, café, panadería, barbería, estética y uñas, boutique, profesional, fiesta/XV años, boda, navideña, neón nocturno, y negro y oro. Ninguna imita la tarjeta de un banco.
- **Personalización libre:** color primario, secundario, de fondo y de texto; degradado lineal o radial con ángulo; patrón SVG (puntos, líneas, papel picado, cuadros, ondas, ninguno) con opacidad; radio de esquinas; sombra; tipografía de títulos y de datos; tamaño, posición y forma del logo; mostrar u ocultar cada campo; íconos de banco genéricos (no logos de bancos).
- **Contraste:** calcula la relación WCAG entre texto y fondo; si baja de 4.5:1, avisa y ofrece "Arreglar contraste" con un solo toque.
- **Herramientas:** deshacer/rehacer (historial de 50 pasos), "Sorpréndeme" (combinación aleatoria armónica con contraste válido), duplicar, reiniciar y **borradores guardados en `localStorage`** con lista de "Mis tarjetas" (abrir, renombrar y borrar).

### 6.4 Motor de render (una sola fuente de verdad)
- La tarjeta se define como un **objeto de estado serializable** (`{version, datos, cuentas[], diseño, qr}`) y `render.js` la dibuja en `<canvas>` a cualquier tamaño. Ese mismo motor dibuja la vista previa, los ejemplos del sitio, los PNG exportados y la página pública. **No mantengas dos implementaciones** (por ejemplo, DOM para la vista previa y canvas para exportar).
- Espera a `document.fonts.ready` y a que carguen las imágenes antes de exportar.
- Textos largos: reduce el tamaño de fuente hasta un mínimo y, si no cabe, recorta con "…". Nunca dejes texto desbordado.

### 6.5 Exportar
- PNG **solo visual** (una imagen para mandar, no un archivo editable), en 4 tamaños:
  - Historia/estado: 1080×1920
  - Cuadrado: 1080×1080
  - Tarjeta horizontal: 1600×1000
  - Placa para imprimir a 300 dpi: 10×15 cm (1181×1772 px) y 15×20 cm (1772×2362 px), con 3 mm de sangrado y marcas de corte opcionales (solo en modo distribuidor)
- Nombre de archivo: `tarjeta-<negocio-o-titular>-<banco>-<tamaño>.png`, en minúsculas y sin acentos.
- En celular, usa la hoja para compartir (`navigator.share` con archivos) cuando exista; si no, descarga directo.
- **Enlace de vista previa:** serializa el estado y comprímelo con `CompressionStream('deflate-raw')` en base64url dentro del `#hash` de `t/index.html` (sin el logo si el resultado pasa de 6 KB; avísalo). Sirve para que el cliente vea su tarjeta antes de publicarla.
- **Modo distribuidor**, además: "Publicar" (descarga `<slug>.json`), "ZIP de entrega" (`<slug>.json`, los PNG de todos los tamaños, el QR en PNG y SVG y un `LEEME.txt` con el enlace público y los pasos) y PNG sin marca de agua.

---

## 7. Página pública (`t/index.html`)

- Carga la tarjeta así: si hay `?id=<slug>`, lee `t/data/<slug>.json`; si hay `#<hash>`, decodifica la vista previa (con una franja "Vista previa: aún no publicada"). Si no hay ninguno o el slug no existe, muestra un mensaje amable con enlace al sitio.
- **Slug:** `<negocio-o-titular>-<4 caracteres aleatorios base32>` (por ejemplo `fonda-lupita-7k3q`), generado en el editor.
- Muestra la tarjeta renderizada y, debajo, **botones grandes**: "Copiar CLABE", "Copiar tarjeta", "Copiar cuenta", "Copiar titular" y "Copiar todo" (texto ordenado listo para pegar en la app del banco). Usa la Clipboard API con respaldo `execCommand('copy')`, un toast de "¡Copiado!" y vibración corta si el dispositivo la soporta.
- Botones secundarios: "Enviar comprobante por WhatsApp" (al número del negocio, si existe), "Descargar imagen" y "Agregar a inicio" (PWA).
- Pestañas si hay varias cuentas.
- `<meta name="robots" content="noindex, nofollow">`; las páginas no aparecen en el sitemap.
- Un pie discreto "Hecho con <Nombre>", con enlace al sitio (la publicidad del distribuidor).

---

## 8. QR personalizado (`qr.js`)

- Apunta a `https://lukoffmon.github.io/WebDesignLKM/<carpeta>/t/?id=<slug>` (base configurable en `CONFIG.baseURL`). Antes de publicar, apunta al enlace de vista previa solo si cabe con nivel H; si no, muestra "Publica la tarjeta para generar el QR definitivo".
- Corrección de errores **nivel H** cuando lleva logo (el logo ocupa como máximo el 22 % del ancho, sobre un fondo sólido con margen).
- Personalizable: color de los módulos y del fondo (con la temática como base), forma de los módulos (cuadrados, redondeados o puntos), forma de los ojos (cuadrados, redondeados o con hoja), logo al centro, marco con texto editable ("Escanea para pagarme") y zona silenciosa de 4 módulos.
- **Verificación automática:** después de cada cambio, decodifica el QR renderizado con jsQR. Si no se lee o la URL no coincide, muestra la alerta "Este QR puede fallar" y el botón "Hacerlo legible" (reduce el logo y sube el contraste). Si los módulos quedan más claros que el fondo, también avisa.
- Exporta en PNG (1024 px y para impresión a 300 dpi) y en **SVG vectorial**. Se integra en las plantillas "QR protagonista" y "placa de mostrador".

---

## 9. Archivos y estructura

```
/<carpeta>/
  index.html            sitio de venta + editor
  config.js             CONFIG (distribuidor, paquetes, baseURL, descargaLibre)
  bancos.js             catálogo de claves SPEI + validarCLABE, luhn y formatear
  plantillas.js         10 plantillas + 12 temáticas + patrones SVG
  render.js             motor de canvas (única fuente de verdad)
  editor.js             UI del editor, historial y borradores
  qr.js                 QR personalizado + verificación
  zip.js                escritor ZIP mínimo (método store)
  estilos.css
  vendor/               qrcode-generator, jsqr (con sus licencias)
  fonts/                woff2 locales
  img/                  og.png 1200×630, íconos PWA 192/512, favicon
  t/index.html          página pública
  t/data/*.json         tarjetas publicadas (3 ejemplos)
  sw.js                 service worker con VERSION
  manifest.webmanifest
  LEEME.md              flujo del distribuidor: crear → publicar → entregar
  tests/verificar.cjs   pruebas automáticas (sección 13)
```

---

## 10. Requisitos técnicos

- **Privacidad por diseño:** los datos bancarios nunca salen del navegador. Cero analítica, cero peticiones a dominios externos (todo autoalojado).
- Mobile first: perfecto desde 360 px de ancho, objetivos táctiles de 44 px o más, sin scroll horizontal y con el teclado numérico (`inputmode="numeric"`) en CLABE y tarjeta.
- Accesibilidad: contraste AA, `<label>` en cada campo, foco visible, navegable con teclado, `aria-live` en los toasts y `prefers-reduced-motion` respetado.
- Rendimiento: sin bloqueos al escribir; JS total propio menor de 150 KB sin comprimir (sin contar `vendor/` ni fuentes).
- SEO del sitio principal: `<title>`, descripción, Open Graph y Twitter con `img/og.png` (generada con el propio motor), JSON-LD `Product` u `Organization`, `lang="es-MX"` y `canonical`.
- PWA: `manifest.webmanifest` y `sw.js` con `VERSION` que precachea el sitio, el editor y la página pública. Las tarjetas JSON usan red primero con respaldo de caché. El sitio funciona sin conexión después de la primera visita.
- Código ordenado: funciones pequeñas con nombres claros en español, sin código muerto, sin `console.log` olvidados.

---

## 11. Integración con el repositorio

- Agrega la fila del proyecto a la tabla del `README.md` raíz y su nota en "Notas" (qué es, dónde viven los datos, cómo se publica una tarjeta, cómo se activa el modo distribuidor y la lista de "por confirmar").
- Agrégalo a la lista `GROUPS` del `index.html` raíz (portafolio), siguiendo el formato de los demás.
- `.gitignore` local si hace falta (por ejemplo `node_modules/` de las pruebas).

---

## 12. Orden de construcción (sigue este orden, sin commits intermedios)

1. Nombre, paleta, logo SVG y `config.js`.
2. `bancos.js` con las validaciones y sus pruebas.
3. `plantillas.js` + `render.js`: el motor dibuja las 10 plantillas con las 12 temáticas.
4. Editor completo (Datos, Diseño, borradores e historial).
5. `qr.js` con verificación, y la pestaña QR.
6. Exportación (PNG, enlace de vista previa, JSON y ZIP).
7. `t/index.html` + 3 ejemplos en `t/data/`.
8. Sitio de venta alrededor del editor, con los ejemplos en vivo.
9. PWA, SEO, `og.png` y accesibilidad.
10. `LEEME.md`, README y portafolio.
11. Pruebas de la sección 13 → corrige → repite hasta que todo pase.
12. **Un solo commit** en la rama de trabajo asignada y push.

---

## 13. Verificación obligatoria (automatízala en `tests/verificar.cjs` con Playwright y córrela)

Sirve el repositorio con `python3 -m http.server` y comprueba:

- [ ] `validarCLABE('002010077777777771')` es `true` y detecta Banamex; `'002010077777777772'` es `false`.
- [ ] Luhn: `4111111111111111` es válida; `4111111111111112` es inválida.
- [ ] Llenar el editor en un viewport de 360×800 actualiza la vista previa y no aparece scroll horizontal.
- [ ] Los 4 tamaños de PNG se exportan con las dimensiones exactas y sin texto desbordado (revisa visualmente las capturas).
- [ ] El QR exportado con logo y colores de **cada una de las 12 temáticas** se decodifica con jsQR a la URL correcta.
- [ ] `t/?id=<slug>` carga los 3 ejemplos; el slug `no-existe` muestra el mensaje amable; el enlace `#hash` de vista previa reconstruye la tarjeta idéntica.
- [ ] "Copiar CLABE" deja en el portapapeles solo los 18 dígitos (con permisos de portapapeles en Playwright).
- [ ] `t/` tiene `noindex`; `index.html` no.
- [ ] Cero peticiones a hosts distintos de `localhost` (escucha el evento `request`).
- [ ] Recargar sin conexión (`context.setOffline(true)`) sirve el sitio y la página pública.
- [ ] Sin errores en la consola en ninguna página.
- [ ] Capturas a 360 px y 1280 px del sitio, del editor, de un PNG de cada tamaño, de una página pública y de un QR con logo, guardadas fuera del repo para revisarlas tú mismo antes de entregar.

Si una prueba falla, arréglala y vuelve a correr **todas**. No hagas commit con pruebas en rojo.

---

## 14. Entrega final (en el chat, breve)

1. Nombre elegido y los otros 4 candidatos.
2. Enlace del sitio y de una tarjeta de ejemplo en GitHub Pages.
3. Resultado de las pruebas (todas en verde).
4. Cómo crear, publicar y entregar una tarjeta en 5 pasos.
5. Lista de "por confirmar": WhatsApp y nombre del distribuidor, ciudad, precios, tamaños y materiales de las placas, dominio propio y si se mantiene la descarga libre con marca de agua.
