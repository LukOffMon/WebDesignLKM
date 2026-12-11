# Las Milpas · placa «Ticket» con menú digital (cliente VIP)

Su página pública es https://lukoffmon.github.io/WebDesignLKM/clabeo/t/?id=las-milpas-x4c5. El menú digital está en https://lukoffmon.github.io/WebDesignLKM/clabeo/t/?id=las-milpas-x4c5#menu. Los dos funcionan cuando este cambio llegue a la rama `gh-pages`.

La placa usa la estructura **Ticket (placa)** (`ticket-placa`). Es un ticket de papel con dientes, sobre el naranja de su marca:
- Arriba: su insignia.
- Después: el celular para transferir, el titular y el concepto.
- Abajo: el QR («Paga y ve el menú»), sus 5 platillos más pedidos con precio y «¡Buen provecho!».

El QR abre la página de pago. Desde ahí, el botón «Ver menú digital» baja al menú completo.

## Para imprimir

| Archivo | Uso |
|---|---|
| `imprimir.pdf` | **Para la imprenta.** Pág. 1: placa 10×15. Pág. 2: placa 15×20. Pág. 3: calcomanía del QR de 7 cm. Pág. 4: ficha técnica. Imprimir al 100 %. |
| `placa-10x15-corte.png`, `placa-15x20-corte.png` | Las placas con 3 mm de sangrado, sin marcas. |
| `placa-10x15.png` | Para imprimir como foto 10×15 en cualquier laboratorio. |
| `placa-15x20.png` | Tamaño final, sin sangrado. Es la recomendada para las mesas y la caja. |
| `qr.png`, `qr.svg` | El QR solo, con marco. |
| `historia.png`, `cuadrado.png`, `horizontal.png` | Para estados de WhatsApp y redes. |

Los QR de todas las piezas se verificaron a 5 escalas y llevan a la página pública. Escanea la pieza impresa con dos teléfonos antes de entregarla.

## Marca (`marca/`)

La sacamos de su sitio oficial (lasmilpas.com.mx).
- `insignia.svg` / `insignia.png`: su insignia redibujada en vector. Es un círculo naranja con «LAS MILPAS», el elote y «SINCE 2017».
- `elote.png`: su icono del elote, tomado del sitio.
- `icono-qr.png`: el elote sobre blanco, para el centro del QR.
- Colores: naranja #EF6C00, verde #4CAF50, crema #FFF3E0 y tinta #1A0A02.
- Letras: Montserrat 900 en la insignia, Oswald en los títulos y JetBrains Mono en los renglones del ticket. Las tres son libres (OFL).

## Menú digital

Se reconstruyó completo a partir de lasmilpas.com.mx, en diciembre de 2026, y está en `t/data/las-milpas-x4c5.json` → `carta`. Tiene 7 secciones:
- Los Clásicos, con las 8 carnes.
- Arrachera.
- Birria y Menudo.
- Gorditas y Quesadillas, con los 13 guisados.
- Bebidas.
- Vasos preparados.
- Postres.

También incluye domicilio, eventos, formas de pago, la dirección con enlace a mapas y el botón «Pedir por WhatsApp».

La página toma los colores de la tarjeta (`pagina.tema: "marca"`). Para cambiar un precio, edita el JSON y vuelve a publicar. El enlace y el QR impresos no cambian.

## Datos

- Transferencia a celular: 449 265 7985. El cliente dijo que «sirve para transferir por ahora».
- Titular: Sergio.
- Pedidos y domicilio por WhatsApp: 449 265 7985. Teléfono del local: 449 110 3141 (dato de su sitio).

## Por confirmar

- **Banco del celular.** Para recibir transferencias con un número de celular, ese número tiene que estar dado de alta en DiMo (Dinero Móvil) en la app de su banco. Confirmar que lo está y en qué banco. Así se puede poner el banco en la placa en lugar de «Transferencia a celular».
- La CLABE de 18 dígitos. Es lo más universal; si la pasan, se agrega como segunda línea o se reemplaza el celular.
- El nombre completo de Sergio, tal como sale en su banco. Quien paga lo compara antes de transferir.
- Que los precios sigan vigentes, porque salen de su sitio, y el material de la placa. Para mesas conviene acrílico o PVC con laminado mate.
