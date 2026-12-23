# Crispy Club · Pollo Frito

**Propuesta para prospecto** (`noindex`, fuera de `sitemap.xml` y del portafolio). Centro de Jesús María, Aguascalientes. Todos los días de 11:00 a. m. a 9:50 p. m.

Sitio: `crispy-club/` · Propuesta para el dueño: `crispy-club/propuesta/` · Ficha: [HERRAMIENTAS.md](HERRAMIENTAS.md) · Entorno: [entorno.json](entorno.json) · Encargo: `prompts/crispy-club-3d.md`

## Qué tiene

- Un solo mundo 3D que se recorre con el scroll: fachada, entrada, combos que se arman con lo que incluyen, hamburguesa que se separa en capas, snacks que cambian de salsa, refrigerador y postres. La comida se gira arrastrando de lado.
- Menú completo con los 31 productos y precios de las pantallas del local, siempre a un toque.
- Cada producto lleva su dibujo, sacado del mismo modelo 3D, y botones − y + ahí mismo. Lo que se agrega vuela a la orden.
- «Mi orden» sugiere solo lo que falta (bebida, papas, postre) y divide la cuenta, para enseñar en el mostrador, «¿Cuánto pollo pedimos?» y «Elige por mí».
- Versión sin 3D con lo mismo. Entra sola sin WebGL 2, con movimiento reducido o si el equipo va lento; también se elige al pie de la página.
- Instalable y con caché para abrir sin señal.

## Archivos

| Archivo | Qué es |
|---|---|
| `data.js` | Negocio y menú. Es el único lugar donde se cambian precios. |
| `_tools/generar.cjs` | Escribe en `index.html` la carta, las opciones y el JSON-LD desde `data.js`. |
| `app.js`, `estilos.css` | Menú, orden, horario y arranque del 3D. |
| `mundo/` | `mundo.js` (cámara, luz y calidad automática), `local.js` (el local), `comida.js` (platos), `base.js` (formas y texturas), `letras.js` (contornos del letrero). |
| `modelos/` | Comida en GLB comprimido, hecha para este sitio. La costra y las papas salen de fotos de dominio público. |
| `fuentes3d/` | `preparar.py` saca relieve y color de las fotos, `comida.py` (Blender 5.2) modela y hornea, `letras.py` hace el letrero. Fotos, autores y licencias en `fotos.json`. `_tools/modelos.sh` une y comprime. |
| `vendor/three.js` | Three.js 0.188 (MIT) con GLTFLoader y meshopt, empaquetado una vez con esbuild. |
| `img/menu/` | Dibujo de cada producto. Se rehacen con `_tools/miniaturas.py`. |
| `img/escenas/` | Imágenes de la versión sin 3D, una por opción. |
| `entrega/` | `qr/` (mesa, mostrador, bolsa, sticker, Instagram) e `imprimibles.pdf` (tamaño carta: póster, 4 tarjetas de mesa y 12 stickers). |

**Cambiar un precio:** edita `data.js`, corre `node crispy-club/_tools/generar.cjs` y sube `VERSION` en `sw.js`. Los precios de los combos también se ven en la lona de `img/escenas/fachada-*.webp`, `img/escenas/final.webp` e `img/og.jpg`: si cambian, hay que volver a capturar esas imágenes.

**Probar:** `python3 -m http.server` en la raíz del repo. `?ahora=21:30` simula la hora; `?3d=0` y `?3d=1` fuerzan la versión.

## Pruebas (22 dic. 2026)

Hechas en Google Chrome con una tarjeta RTX 5050; el celular es emulado. **Falta probarlo en un celular real de gama media.**

- Contenido principal en 1.3 s con red de 9 Mbps y CPU 4 veces más lenta; primer cuadro 3D a los 4.5 s. Primera escena: 1.1 MB. Todo el recorrido: 5.2 MB, y termina de cargar a los 12 s mientras ya se usa el sitio.
- Recorrido completo a unos 80 cuadros por segundo con la CPU 4 veces más lenta. Eso no frena la tarjeta gráfica, así que no equivale a un celular.
- Sin errores WCAG A/AA en la revisión automática (axe) del 3D, la versión sin 3D, la orden y la propuesta. Sin desborde a 360 px.
- Si falla un modelo, entra la versión sin 3D. Sin JavaScript se lee todo el menú.
- Las 18 opciones de combos, bebidas y postres responden con y sin 3D; girar la comida no bloquea el scroll.
- Los 5 QR se leyeron y apuntan a la dirección correcta, que **no abre hasta publicar en `gh-pages`**.

## Por confirmar con el dueño

- [ ] Dirección exacta y enlace de Google Maps (`negocio.direccion`, `negocio.maps`).
- [ ] WhatsApp de pedidos (`negocio.whatsapp`; al ponerlo aparece el envío por WhatsApp), teléfono y redes.
- [ ] Autorización para usar logo y fotos, y el logo original (el del sitio está redibujado a partir de las fotos).
- [ ] Promociones de cada día: el ventanal solo deja leer el 3x2 en hamburguesas.
- [ ] Si vende para llevar o a domicilio.
- [ ] Si la ensalada de los combos es la de macarrón (así está en el 3D).
- [ ] Refresco chico: sus pantallas dicen 350 ml en unos lugares y 355 ml en otros; se copió tal cual.
- [ ] Capas de la hamburguesa (pan, pollo, aderezo y verdura): salen de la foto del menú.
- [ ] Sabores de malteada y de helado.

La foto donde aparece una persona no se usó; la del mostrador está recortada.
