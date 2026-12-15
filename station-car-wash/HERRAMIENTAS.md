# Herramientas · Station Car Wash

Diagnóstico del 2026-12-15 con la caja de herramientas de LKM’r (versión 2026-12-13). Precios en MXN, sin impuestos.

## Entorno del lugar

- Giro: Servicio con cita (barbería, uñas, pestañas, spa, tatuajes)
- Sucursales: 1
- ¿Atiende clientes sentados en mesas?: No
- ¿Vende para llevar o a domicilio?: No
- ¿Trabaja con citas o reservas?: Sí
- Personas que atienden citas a la vez (sillas, camas, consultorios): Por confirmar
- ¿Atiende urgencias?: No
- Productos: No vende productos sueltos o vende comida
- ¿Tiene carta o lista de precios real (foto o PDF)?: No
- ¿Tiene fotos reales del lugar y de lo que vende?: Sí
- ¿Le pagan por transferencia?: Por confirmar
- ¿Le escriben por WhatsApp cuando no puede contestar (de noche o en pleno servicio)?: Por confirmar
- ¿Sus clientes lo buscan o comparan en Google o en una IA antes de ir?: Sí
- ¿Tiene pocas reseñas en Google para lo que vende?: No
- ¿Sus clientes regresan seguido?: Sí
- ¿Publica o quiere publicar en redes con constancia?: Por confirmar
- ¿Usa mostrador, bolsas, volantes, lonas o tarjetas?: Por confirmar
- ¿Tiene equipo (meseros, cocina, empleados) que usaría el celular para trabajar?: Sí
- Cómo se lleva con la tecnología: Por confirmar
- Cómo trabaja hoy: Todo por WhatsApp
- ¿Falla la señal o el internet en el lugar?: Por confirmar
- Lo que puede pagar al mes en servicios: Por confirmar

## Base (va en todo sitio)

- Sitio rápido, mobile first
- SEO local y para IA
- WhatsApp con mensaje armado
- Ficha de herramientas y propuesta

## Aplica (4)

| Herramienta | Tipo | Por qué | Costo | Hoy se entrega |
|---|---|---|---|---|
| Alumbria | Servicio | Sus clientes comparan antes de ir: medir y corregir lo que dicen las IA protege esas visitas. Mejor una vez publicado el sitio. | $1,500 de alta + $390 al mes | Disponible: Diagnóstico mensual hecho por LKM’r (preguntas a las IA) y corrección de datos: schema.org, llms.txt y perfil de Google. |
| Reserva o cita por WhatsApp | Del sitio | Toma reservas y aún no hay agenda en línea: el formulario llega armado a WhatsApp. | Incluido en el sitio | Se construye en el sitio |
| Calculadora del giro | Del sitio | La pregunta que repiten sus clientes: ¿cuánto tarda y cuánto cuesta mi servicio? | Incluido en el sitio | Se construye en el sitio |
| Instalable y sin señal | Del sitio | Lo abren seguido: se instala y abre al instante. | Incluido en el sitio | Se construye en el sitio |

## Conviene después (3)

| Herramienta | Tipo | Por qué | Costo | Hoy se entrega |
|---|---|---|---|---|
| Clabeo | Servicio | Falta saber si cobra por transferencia. | Por cotizar | Disponible: Tarjeta de transferencia publicada con QR, PNG para WhatsApp y placa de mostrador. |
| Sillaviva (1 silla) | Servicio | Trabaja por silla o consultorio: el apartado verificado y la lista de espera llenan las cancelaciones. Queda para después: está en desarrollo. Mientras tanto: reserva por WhatsApp desde el sitio y anticipo con Clabeo. | $290 al mes | En desarrollo: Mientras tanto: reserva por WhatsApp desde el sitio y anticipo con Clabeo. |
| PDF de imprenta | Del sitio | Útil si abre mostrador o hace volantes. | Incluido en el sitio | Se construye en el sitio |

## No aplica (17)

| Herramienta | Tipo | Por qué |
|---|---|---|
| Rojo 87 | Servicio | Rojo 87 es para restaurantes, bares, cafés y antros. |
| Veraspei | Servicio | No recibe transferencias (o falta confirmarlo). |
| Voztrella | Servicio | Ya tiene buenas reseñas en Google. |
| Vitrinalo | Servicio | No vende inventario suelto. |
| Veladín | Servicio | No pierde mensajes fuera de horario (o falta confirmarlo). |
| Carta o lista de precios | Del sitio | No vende con lista de precios fija. |
| Carrito con ticket de WhatsApp | Del sitio | No vende para llevar ni por pedido. |
| Pedido en grupo por enlace | Del sitio | Solo sirve en comida para llevar. |
| «Mi orden» y cuenta dividida | Del sitio | No hay servicio en mesa. |
| Promo de cada día | Del sitio | Precios fijos: no hay promo diaria. |
| Catálogo con ficha, filtros y comparador | Del sitio | No vende productos sueltos. |
| Ruleta, quiz o diccionario | Del sitio | En este giro se vería poco serio. |
| Selector de sucursal | Del sitio | Una sola sucursal. |
| Botón de urgencias | Del sitio | No atiende urgencias. |
| Tarjeta digital del dueño | Del sitio | El cliente no trata directo con el dueño. |
| Kit de QR con código de origen | Del sitio | No tiene lugar físico donde poner QR. |
| Kit para redes | Del sitio | Nadie va a publicar con constancia (o falta confirmarlo). |

## Totales de servicios

- Mensual: $390
- Altas, una sola vez: $1,500
- El desarrollo del sitio se cotiza aparte.

## Por confirmar con el dueño

- [ ] ¿Le pagan por transferencia?
- [ ] ¿Le escriben por WhatsApp cuando no puede contestar (de noche o en pleno servicio)?
- [ ] ¿Publica o quiere publicar en redes con constancia?
- [ ] ¿Usa mostrador, bolsas, volantes, lonas o tarjetas?
- [ ] ¿Falla la señal o el internet en el lugar?

## Cómo quedó en el sitio

- [x] **Reserva o cita por WhatsApp**: sección «¿Hay lugar?» (`#reservar`, `app.js` → `Booking`). Vehículo, servicio, extras, día y hora dentro del horario real (America/Mexico_City), «lo espero / lo dejo y me avisan» y nombre. Arma el mensaje y abre `wa.me/5214493668187`. Botón fijo «Reservar · WhatsApp · Cómo llegar» abajo. Es la respuesta a la queja de la espera.
- [x] **Calculadora del giro**: el mismo formulario funciona como cotizador, pero **sin precios**: no hay lista real, así que pide precio y hora por WhatsApp. Cuando Zetina pase su tabla por tamaño de vehículo, se suma el precio «desde» al formulario.
- [x] **Instalable y sin señal**: `manifest.webmanifest`, `sw.js` (red primero, caché sin señal, `VERSION`), íconos desde el logo y botón «Instalar como app» en el pie.
- [ ] **Alumbria**: no se construye en el sitio. Se ofrece al publicar (ver `MENSAJE.md`). Lo que ya ayuda: JSON-LD `AutoWash` con dirección, coordenadas y horario.

### Cambios a mano

- **Juego (aplica, la regla dice «no aplica»)**: «Lávalo tú» (`#lavalo`, `app.js` → `Scrub`). El usuario pidió mucha interactividad, y en un autolavado el juego no es adorno: muestra el servicio (jabón y agua, auto de agencia al final) y termina en «¿hay lugar?» con el auto elegido. Incluye «Lavado automático» para teclado o lector de pantalla. Si se repite con otros autolavados, conviene una regla de giro «lavado/estética automotriz» en `herramientas.js`.
- **Tarjeta de lealtad (demo «Próximamente»)**: Rojo 87 no aplica, pero los clientes regresan seguido; se muestra la idea de sellos (`#stamps`, guardada solo en el celular) marcada «Próximamente · demo» hasta que Zetina defina recompensa. No es Rojo 87 ni se cobra.
- **Fotos**: hay 72 fotos reales de clientes en Google, pero sin permiso todavía; el sitio usa ilustración propia en pixel art (autos genéricos, sin marcas) y enlaza a las fotos de Google.
- **Mapa**: no se incrusta al cargar (cookies de Google); se carga al tocar «Ver mapa interactivo».

Pendientes del sitio: precios y qué incluye cada nivel, extras, recompensa de lealtad, formas de pago y fotos con permiso (lista en `MENSAJE.md`).

## Notas

Autolavado en Prol. Gral. Ignacio Zaragoza 720, Valle de las Trojes, Ags. Dueño: Zetina (WhatsApp 52 1 449 366 8187). Google Maps 14 dic. 2026: 4.4★ con 109 reseñas, 72 fotos de clientes, horario L–V 8–19, sáb 9–19, dom 9–15, sin sitio web. Queja que se repite: la espera por la demanda (hasta 2½ h). El dueño dice que el lavado se graba en video. Sin precios publicados. 'citas' = turnos de lavado; 'sillas' = bahías de lavado, por confirmar.
