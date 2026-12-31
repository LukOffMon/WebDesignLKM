# Herramientas · STAY fit Gym

Diagnóstico del 2026-12-31 con la caja de herramientas de LKM’r (versión 2026-12-13). Precios en MXN, sin impuestos.

## Entorno del lugar

- Giro: Otro
- Sucursales: 1
- ¿Atiende clientes sentados en mesas?: No
- ¿Vende para llevar o a domicilio?: No
- ¿Trabaja con citas o reservas?: Por confirmar
- ¿Atiende urgencias?: No
- Productos: No vende productos sueltos o vende comida
- ¿Tiene carta o lista de precios real (foto o PDF)?: Sí
- ¿Tiene fotos reales del lugar y de lo que vende?: No
- ¿Le pagan por transferencia?: Por confirmar
- ¿Le escriben por WhatsApp cuando no puede contestar (de noche o en pleno servicio)?: Por confirmar
- ¿Sus clientes lo buscan o comparan en Google o en una IA antes de ir?: Por confirmar
- ¿Tiene pocas reseñas en Google para lo que vende?: Por confirmar
- ¿Sus clientes regresan seguido?: Sí
- ¿Publica o quiere publicar en redes con constancia?: Por confirmar
- ¿Usa mostrador, bolsas, volantes, lonas o tarjetas?: Por confirmar
- ¿Tiene equipo (meseros, cocina, empleados) que usaría el celular para trabajar?: Por confirmar
- Cómo se lleva con la tecnología: Lo justo: WhatsApp y llamadas
- Cómo trabaja hoy: Por confirmar
- ¿Falla la señal o el internet en el lugar?: Por confirmar
- Lo que puede pagar al mes en servicios: Por confirmar

## Base (va en todo sitio)

- Sitio rápido, mobile first
- SEO local y para IA
- WhatsApp con mensaje armado
- Ficha de herramientas y propuesta

## Aplica (2)

| Herramienta | Tipo | Por qué | Costo | Hoy se entrega |
|---|---|---|---|---|
| Carta o lista de precios | Del sitio | Tiene lista de precios real: se publica completa. | Incluido en el sitio | Se construye en el sitio |
| Instalable y sin señal | Del sitio | Lo abren seguido: se instala y abre al instante. | Incluido en el sitio | Se construye en el sitio |

## Conviene después (3)

| Herramienta | Tipo | Por qué | Costo | Hoy se entrega |
|---|---|---|---|---|
| Clabeo | Servicio | Falta saber si cobra por transferencia. | Por cotizar | Disponible: Tarjeta de transferencia publicada con QR, PNG para WhatsApp y placa de mostrador. |
| Calculadora del giro | Del sitio | Primero ubicar qué pregunta de números repiten sus clientes. | Incluido en el sitio | Se construye en el sitio |
| PDF de imprenta | Del sitio | Útil si abre mostrador o hace volantes. | Incluido en el sitio | Se construye en el sitio |

## No aplica (19)

| Herramienta | Tipo | Por qué |
|---|---|---|
| Rojo 87 | Servicio | Rojo 87 es para restaurantes, bares, cafés y antros. |
| Veraspei | Servicio | No recibe transferencias (o falta confirmarlo). |
| Voztrella | Servicio | Falta revisar cuántas reseñas tiene en Google. |
| Sillaviva | Servicio | No trabaja con citas. |
| Vitrinalo | Servicio | No vende inventario suelto. |
| Alumbria | Servicio | Falta saber si sus clientes lo comparan en Google o en IA. |
| Veladín | Servicio | No pierde mensajes fuera de horario (o falta confirmarlo). |
| Carrito con ticket de WhatsApp | Del sitio | No vende para llevar ni por pedido. |
| Pedido en grupo por enlace | Del sitio | Solo sirve en comida para llevar. |
| «Mi orden» y cuenta dividida | Del sitio | No hay servicio en mesa. |
| Promo de cada día | Del sitio | Precios fijos: no hay promo diaria. |
| Reserva o cita por WhatsApp | Del sitio | No toma reservas ni citas. |
| Catálogo con ficha, filtros y comparador | Del sitio | No vende productos sueltos. |
| Ruleta, quiz o diccionario | Del sitio | En este giro se vería poco serio. |
| Selector de sucursal | Del sitio | Una sola sucursal. |
| Botón de urgencias | Del sitio | No atiende urgencias. |
| Tarjeta digital del dueño | Del sitio | El cliente no trata directo con el dueño. |
| Kit de QR con código de origen | Del sitio | No tiene lugar físico donde poner QR. |
| Kit para redes | Del sitio | Nadie va a publicar con constancia (o falta confirmarlo). |

## Totales de servicios

- Mensual: $0
- Altas, una sola vez: $0
- El desarrollo del sitio se cotiza aparte.

## Por confirmar con el dueño

- [ ] ¿Trabaja con citas o reservas?
- [ ] ¿Le pagan por transferencia?
- [ ] ¿Le escriben por WhatsApp cuando no puede contestar (de noche o en pleno servicio)?
- [ ] ¿Sus clientes lo buscan o comparan en Google o en una IA antes de ir?
- [ ] ¿Tiene pocas reseñas en Google para lo que vende?
- [ ] ¿Publica o quiere publicar en redes con constancia?
- [ ] ¿Usa mostrador, bolsas, volantes, lonas o tarjetas?
- [ ] ¿Tiene equipo (meseros, cocina, empleados) que usaría el celular para trabajar?
- [ ] ¿Falla la señal o el internet en el lugar?
- [ ] Fotos reales del lugar (no se usan fotos de banco)

## Cómo quedó en el sitio

- [x] Lista de precios: «Planes y precios» en `stay-fit/`. Sale de Supabase y la cambia el dueño en `stay-fit/panel/`.
- [x] Instalable y sin señal: `stay-fit/sw.js`. Conserva el último precio y horario conocidos.
- [x] Calculadora del giro: la ficha decía «conviene después»; se hizo porque la pregunta es clara con sus propios precios (¿visita, semana o mes?). «Arma tu semana» y «¿Qué discos le pongo?».
- [x] WhatsApp con mensaje armado: listo, pero oculto hasta que el dueño escriba su número en el panel. Mientras, todo va a llamada.
- [x] Panel del dueño: no está en la caja de herramientas; se construyó porque lo pidió el cliente.
- [ ] Clabeo y PDF de imprenta: se ofrecen después.

## Notas

Gimnasio en El Barreno, Jesús María. Precios, horario y servicios tomados de su sitio anterior (stayfitgym.jmaguascalientes.com) el 30 dic. 2026. El dueño cambia precios, horarios y días especiales desde stay-fit/panel/ (Supabase).
