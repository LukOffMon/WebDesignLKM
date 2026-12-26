---
name: sitio-maestro
description: Modo de trabajo de LKM'r para diseñar, construir, rediseñar, mejorar o entregar cualquier sitio web, menú, landing, tarjeta digital, propuesta o página de este repo, sea cual sea el giro o tema. Úsala siempre antes de escribir o cambiar HTML, CSS o JS de un sitio, aunque el usuario no la mencione.
---

# Sitio maestro

Un sitio de LKM'r se reconoce por dos cosas: solo podría ser de ese negocio, y sigue sirviendo cuando algo falla. Las reglas de la casa están en `CLAUDE.md` y el método en `desarrollo-web/METODO.md`; aquí va cómo llegar a ese nivel.

## 1. Entender antes de diseñar

- Sitio nuevo: `entorno.json` y `HERRAMIENTAS.md` como pide `METODO.md`. Sitio existente: lee su `LEEME.md` y su nota en `README.md`; ahí están los datos por confirmar y lo que ya se decidió.
- Escribe en una frase quién abre la página, dónde está parado y qué quiere resolver. Eso decide qué va en la primera pantalla.
- Tema desconocido, delicado o técnico (salud, legal, dinero, historia, ciencia): investiga en fuentes primarias, guarda la fuente y separa lo verificado de lo que falta confirmar. Lo que no se pudo verificar no se publica.
- Si falta un dato, sigue con lo demás y anótalo en «Por confirmar». Pregunta solo si cambia el rumbo del sitio.

## 2. Diseñar

- Saca la dirección visual del lugar real: su letrero, sus materiales, su carta, su oficio, cómo habla. Antes de escribir código define paleta, dos familias tipográficas como máximo y **una** idea central que solo tenga sentido ahí (la pizza que se arma, la balanza, el reloj de las 48 horas).
- Prueba de cambio de nombre: si el diseño sirve igual para otro negocio al cambiarle el logo, todavía no está. Revisa también que no repita la composición de otro sitio del repo.
- Sin fotos reales se dibuja con HTML, CSS y SVG. No se usan fotos de banco ni imágenes generadas que parezcan del negocio.
- La acción principal (pedir, llamar, llegar, apartar) se alcanza con el pulgar en la primera pantalla de un teléfono.
- Movimiento solo si explica algo o da carácter, con `transform` y `opacity`, y siempre con su versión para `prefers-reduced-motion`.
- Textos en español de México, concretos y con la voz del negocio.

## 3. Construir para cuando algo falla

| Si pasa esto | El sitio |
|---|---|
| Sin señal o señal mala | Lo esencial llega en el HTML. Si el diagnóstico pide PWA, `sw.js` con `VERSION` y todos sus archivos |
| Falla o no carga el JavaScript | Se leen oferta, horario, dirección y contacto, con enlaces normales de WhatsApp y teléfono |
| Almacenamiento bloqueado (navegación privada, navegador de Instagram) | Todo `localStorage` y `sessionStorage`, lectura **y** escritura, va en `try/catch` |
| Teléfono viejo o chico | Funciona desde 320 px y sin arrastrar de lado; pesa menos de 2.5 MB al abrir |
| Letra grande, lector de pantalla o teclado | Medidas en `rem`, foco visible, contraste AA, botones de 44 px, etiquetas |
| Abren fuera de horario o es otro huso | Abierto o cerrado según la hora de Aguascalientes (`America/Mexico_City`), nunca la del teléfono |
| Datos vacíos, nombres larguísimos, cero resultados, pedido enorme | Cada estado está diseñado y dice qué hacer |
| No se abre WhatsApp | El teléfono está a la vista y el pedido se puede copiar |
| Escriben código en un campo o enlace | El texto de usuarios y de la URL entra con `textContent` o escapado |
| Cambia un precio u horario | Vive en un solo archivo de datos, no regado por el HTML |
| Imprimen un QR | Se verifica leyéndolo con `zxing-cpp` antes de entregar |

## 4. Revisar y corregir

```
node desarrollo-web/_tools/revisar.mjs <carpeta> [<carpeta>/subpagina]
```

1. Corrige todos los **ERROR**. Cada **AVISO** se corrige o se explica en el `LEEME.md`.
2. Mira las capturas de 320, 390, 768 y 1440 px. El revisor no juzga si se ve bien: eso te toca a ti. Quita lo que sobre y afina espacios, jerarquía y alineación.
3. Prueba en el navegador el recorrido principal completo (elegir, sumar, enviar) y lee el mensaje de WhatsApp que sale.
4. Si el sitio tiene sus propias pruebas o generadores (`_tools/`, `tests/`), córrelos.

Al cambiar algo en un sitio existente, arregla los errores que tocan a tu cambio y reporta los demás; no los corrijas sin avisar.

## 5. Entregar

Sube `VERSION` si hay service worker; actualiza `HERRAMIENTAS.md`, `LEEME.md` y `README.md`; portafolio y `sitemap.xml` solo si es público. Di qué se probó, qué falta confirmar con el dueño y si ya está en `gh-pages` o todavía no.

## Herramientas

El entorno de nube «WebDesignLKM» las trae instaladas; si falta alguna, instálala y sigue.

- Imágenes: `cwebp`, `avifenc`, `jpegoptim`, `optipng`, `svgo`, `rsvg-convert`, `exiftool` (quita la ubicación de las fotos del cliente), `ffmpeg`, Pillow, OpenCV.
- Fuentes propias: `pyftsubset fuente.ttf --unicodes=U+0020-007E,U+00A0-00FF,U+2013-2014,U+2018-201D,U+2026,U+20AC --flavor=woff2`.
- QR: `qrcode` y `segno` para crear, `zxing-cpp` para leer.
- Auditoría: `revisar.mjs`, `html-validate`, `lighthouse` (con `CHROME_PATH=/opt/pw-browsers/chromium` y `--chrome-flags="--headless --no-sandbox"`), Playwright.
- MiCarpintero (Next.js) es la excepción sin frameworks: `cd micarpintero && npm ci` antes de tocarlo.
