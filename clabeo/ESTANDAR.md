# Estándar Clabeo · placa con QR

La estructura **Estándar Clabeo (placa)** (`plantilla: 'estandar'`) es la base para cada cliente. Cambian el logo, los colores y los textos; las reglas no cambian.

## Composición (de arriba a abajo)

1. **Banda** con el logo completo (`logoForma: 'libre'`), en `colores.banda` (si falta, `colores.texto`), con festón abajo.
2. **Llamado** (`datos.cta`, por defecto «Paga con transferencia») en el color principal si contrasta 3:1 con el fondo; si no, en el color de texto.
3. **QR con marco** en el color principal (o `qr.marcoColor`) y texto del marco (`qr.textoMarco`).
4. **Tres pasos** (Escanea · Copia el número · Transfiere), o bien un **menú** si la tarjeta trae `datos.menu`: una fila de etiquetas bajo el título «Hay de». Si en una fila casi caben, se achican para no gastar una segunda fila, que le quitaría tamaño al QR.
5. **Tarjeta de datos** blanca: banco, número(s) en mono, titular y concepto.
6. **Pie** con sitio o redes (`datos.red`) y «Hecho con clabeo».

En 15×20 (3:4) los pasos van a un lado del QR. En los formatos apaisados y cuadrados, los datos van a la izquierda y el QR a la derecha.

### Variante VIP: Ticket (placa)

`plantilla: 'ticket-placa'` sigue las mismas reglas del QR, el mismo sangrado y las mismas medidas, con otra composición:
- Un ticket de papel con dientes sobre rayas del color principal.
- La insignia (`datos.logo`) montada en el borde superior.
- Renglones con puntos guía en mono: banco o envío, número, titular y concepto.
- Abajo, el QR con marco y, a su lado, «Lo más pedido» (`datos.ticket.destacados`).

Si falta espacio, se quitan primero las piezas de menor prioridad (el pie con código de barras, la línea del menú). Nunca se encoge el QR por debajo del 42 % del ancho útil. Sin números de cuenta, la placa lleva el sello «Vista previa · faltan datos bancarios».


- Módulos oscuros sobre blanco, con un contraste de 7:1 o más. Nunca módulos claros sobre fondo oscuro.
- Corrección de errores H. El ícono al centro ocupa 20 % o menos del lado y va sobre blanco. Si hay `datos.logoQR` se usa ese ícono cuadrado; si no, el logo.
- Zona de silencio de 4 módulos, que el marco no invade.
- El QR lleva siempre a `t/?id=<slug>`, que no cambia. Si los datos cambian, se republica el JSON y lo ya impreso sigue sirviendo.
- El número también va impreso como texto, por si alguien no puede escanear.
- Nada en la placa puede parecerse a las esquinas del QR (un anillo oscuro con un centro oscuro). Los ojos de las mascotas, por ejemplo, se dibujan sin contorno oscuro, y el ícono del centro va sin caras. Así se hizo en Tamales El Abuelo.

## Medidas

| Pieza | Corte | Lado del QR | Se lee hasta |
|---|---|---|---|
| Placa 10×15 | 100×150 mm (+3 mm de sangrado) | ≈ 4.3 cm | ~40 cm |
| Placa 15×20 | 150×200 mm (+3 mm de sangrado) | ≈ 5.9 cm | ~60 cm |
| Calcomanía | 70 mm de ancho | 6.5 cm | ~65 cm |

- Los archivos son de 300 dpi. El sangrado de 3 mm lo cubren el fondo, la banda y el pie. Las marcas de corte quedan fuera del sangrado (en el PDF).
- Material: couché de 300 g con laminado **mate** (el brillo estorba al escanear), foamboard de 5 mm o acrílico. Para exterior, vinil con laminado UV.

## Cómo se produce

1. Diseñar en `?modo=distribuidor` con la estructura Estándar y publicar el JSON en `t/data/`.
2. Correr `node clabeo/herramientas/entregar.cjs <slug> [cliente]`, que deja todo en `entregas/<cliente>/`. Se detiene si algún QR no lleva a la página pública o si el PDF no mide lo que debe.
3. Escanear la pieza impresa con un iPhone y un Android antes de entregarla.

La verificación lee cada imagen a 5 escalas (100, 90, 75, 50 y 35 %), como un teléfono a distintas distancias, y exige que decodifique en al menos 3.

Pruebas: `tests/verificar.cjs` comprueba que las placas Estándar se leen a tamaño completo y reducidas al 35 %.
