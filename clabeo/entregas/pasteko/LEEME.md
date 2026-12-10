# Pasteko · placa de pago con transferencia

Primer cliente de Clabeo. Página pública: https://lukoffmon.github.io/WebDesignLKM/clabeo/t/?id=pasteko-rjqa (empieza a funcionar cuando este cambio llegue a `main`).

## Para imprimir

| Archivo | Uso |
|---|---|
| `imprimir.pdf` | **Mandar a la imprenta.** Pág. 1: placa 10×15. Pág. 2: placa 15×20. Pág. 3: calcomanía del QR de 7 cm. Pág. 4: ficha técnica. Imprimir al 100 %. |
| `placa-10x15-corte.png`, `placa-15x20-corte.png` | Las mismas placas con 3 mm de sangrado, sin marcas, por si la imprenta las pide sueltas. |
| `placa-10x15.png` | Para imprimir como foto 10×15 en cualquier laboratorio, sin recorte. |
| `placa-15x20.png` | Tamaño final, sin sangrado. |
| `qr.png`, `qr.svg` | El QR solo, con marco (8 cm a 300 dpi y vectorial). |
| `historia.png`, `cuadrado.png`, `horizontal.png` | Para estados de WhatsApp, Instagram y la pantalla de caja. |
| `marca/` | Logo e ícono usados (de pasteko.com). |

Todos los QR se verificaron con jsQR y abren la página pública. Escanea la pieza impresa con dos teléfonos antes de entregarla.

## Datos

- Tarjeta de débito BBVA 4152 3145 6167 2877. Pasa la validación Luhn y el BIN 415231 es de BBVA.
- Colores de su marca: café #53230C, naranja #EA5731, amarillo #FAB427. Letra: League Spartan (libre), en lugar de su Kabel (comercial).

## Por confirmar con Pasteko

- **Que la tarjeta sea de Pasteko** y el **nombre del titular** tal como sale en el banco. Hoy no aparece para no inventarlo; se agrega en el JSON y se vuelve a correr `entregar.cjs`.
- **CLABE** (18 dígitos, opcional): para transferir desde cualquier banco por SPEI.
- Material y cantidad de placas por sucursal.
