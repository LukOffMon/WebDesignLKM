# Pepper's Pizza · «El hilo que no se rompe»

Propuesta de sitio en 3D. Ficha: [HERRAMIENTAS.md](HERRAMIENTAS.md) · Entorno: [entorno.json](entorno.json)

Jalas una rebanada y el hilo de queso te lleva, en una sola toma, por el menú, el armador, el combo, los antojos y el local. Se rompe al confirmar el pedido.

## Verlo en la computadora

Necesita un servidor local (no abre con doble clic). Desde esta carpeta: `python -m http.server 8080` y abre http://localhost:8080

## Archivos

| Archivo | Qué es |
|---|---|
| `data.js` | Datos del negocio, precios y menú. Es lo único que se edita para cambiar contenido. |
| `pedido.js` | Selectores, cuenta, ticket, horario y sonido. Funciona sin 3D. |
| `escena.js` | Cámara, luces, scroll y calidad automática. |
| `pizza.js` | Masa, ingredientes y hebras de queso. |
| `hilo.js` | El hilo que recorre todo el sitio. |
| `mundo.js` | Horno, sartén, local y caja. |
| `comida.js` | Coca-Cola, charolas, papas, pollo, donas, pan, hotdog, vasos y cono. |
| `luz.js` | Iluminación y carga de texturas. |
| `tex/` | Pizza: generadas con `_tools/texturas.py`. Comida (`c-*.webp`): tejidas de fotos libres con `_tools/comida.py`. |
| `img/m/` | Miniaturas de cada producto, sacadas de los modelos 3D del sitio (`_tools/miniaturas.py`). |
| `vendor/three.min.js` | Three.js 0.188 (MIT), solo las partes que se usan. |
| `_tools/generar.cjs` | Reescribe la carta en HTML y el JSON-LD desde `data.js`. |
| `_tools/prueba.cjs` | Compara los 24 precios con los de las fotos y prueba cuentas, ticket y horario. |

Para cambiar un precio: edita `data.js`, corre `node _tools/generar.cjs`, actualiza la lista de `_tools/prueba.cjs` y córrela. El horario también aparece escrito en `index.html` y en el texto «abre a las 11:00» de `pedido.js`.

## Diseño

- **Letras:** Sansita para los rótulos (se parece a «Arma tu combo» de su pantalla), Anton para nombres y precios (como su tablero), Barlow para leer y Caprasimo solo en el logo provisional.
- **Color:** horno negro, menú rojo, combo azul y antojos amarillo queso, como sus pantallas y su banner.
- **Íconos:** dibujados para este sitio, al inicio de `index.html`. Los productos no usan íconos: usan su miniatura.
- **Promociones en la nota:** solo sugiere el combo de $179 y el helado 2 por $30, que ya existen.

## Créditos de imágenes

Fotos CC0 usadas solo para fabricar texturas (ninguna se muestra como foto del negocio):
- Papas: [rawpixel 5923570](https://www.rawpixel.com/image/5923570/photo-image-public-domain-free-vegetables)
- Pollo en salsa: [Flickr, sarahstierch](https://www.flickr.com/photos/7633518@N08/55174306058)
- Donas con azúcar: [WordPress Photos, mdburnette](https://wordpress.org/photos/photo/596213e629/)

El logotipo de Coca-Cola viene de [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Coca-Cola_logo.svg). El dibujo es de dominio público, pero **la marca está registrada**: antes de publicar hay que confirmar con el dueño o su embotelladora que pueden usarla.

## Por confirmar con el dueño

- [ ] Si es encargo o propuesta, y permiso para usar el logo y la marca registrada.
- [ ] Permiso para mostrar la marca Coca-Cola, y si el «refresco grande» es la de 1.5 L (así sale en su pantalla).
- [ ] WhatsApp de pedidos (`NEGOCIO.whatsapp`) y que acepten pedidos para recoger.
- [ ] Dirección, mapa, número de sucursales y enlaces de redes. Al tenerlos hay que ponerlos también en la sección `#local` de `index.html`.
- [ ] Logo original: el del sitio está recreado a partir del letrero.
- [ ] Servicio a domicilio, formas de pago y precio de refrescos.
- [ ] Si la orilla de queso y el sartén se pueden pedir juntos (el sitio lo permite: +$65).
- [ ] Si el helado 2 por $30 permite sabores distintos (el sitio lo permite).

## Al publicar

Quitar `noindex`, agregar a `sitemap.xml` y a `GROUPS` de `index.html`, y publicar en `gh-pages`.
