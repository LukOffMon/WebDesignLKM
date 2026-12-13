# Análisis de Rojo 87 y sus 6 luces nuevas

Fecha: 13 dic. 2026. Revisado contra el código de los dos repos (LKMLPR: `rojo87/`; WebDesignLKM: los 6 sitios, `clabeo/` y `desarrollo-web/`), no contra lo que dicen los sitios.

## Resumen

**Lo que estaba mal de fondo:** se vendía más de lo que existía. Rojo 87 ofrecía comanda con pantalla de cocina, mapa del salón, agenda con recordatorio automático y panel de la noche, y su demo decía «Todo es real». En el código solo existían las cuentas, las licencias y la lealtad. Las 6 luces nuevas eran sitios de venta con demos simuladas, sin herramienta detrás.

**Lo que se hizo:**
1. Cada servicio tiene un **estado real** (disponible, asistido o en desarrollo) en `desarrollo-web/herramientas.js`. El diagnóstico, la ficha, los sitios y la Suite lo muestran. Lo que está en desarrollo no se ofrece: pasa a «conviene después».
2. Se construyó lo que sí se puede entregar sin servidor:
   - Rojo 87 fase 0 (`LKMLPR/rojo87/mesa/`): carta por mesa, pedido, Luz Roja y reservas, todo al WhatsApp del local.
   - Voztrella (`voztrella/resena/`): reseña por voz y placa con QR.
   - Veraspei (`veraspei/verificar/`): verificador asistido con registro para el corte de caja.
3. Los textos ya no prometen lo que no existe: el sitio de Rojo 87 en 4 idiomas, los 6 sitios y la Suite.

## Estado por producto

| Producto | Estado | Se entrega hoy | Falta |
|---|---|---|---|
| Rojo 87 · Carta | Disponible | `mesa/` con carta real, español e inglés, pedidos a WhatsApp y QR por mesa | Que el dueño edite carta y agotados solo |
| Rojo 87 · Servicio | Asistido | Pedidos de mesa y Luz Roja al WhatsApp de barra o cocina | Pantalla de cocina y mapa en tiempo real, panel |
| Rojo 87 · Completo | Asistido | Lo anterior + reservas por link + respuestas rápidas + lealtad con Google Wallet | Recordatorio automático, Concierge con IA, Apple Wallet |
| Clabeo | Disponible | Tarjeta, QR, PNG y placa | Precio público |
| Voztrella | Disponible | Página de reseña por negocio y placa 10 × 15 cm | Respuesta sugerida y marcador (manuales) |
| Veraspei | Asistido | Verificador: CLABE, banco, revisión del comprobante, datos para el CEP, registro y CSV | Consulta automática del CEP (Banxico no la permite desde otra página) |
| Sillaviva | En desarrollo | Reserva por WhatsApp + anticipo con Clabeo | Agenda en línea, lista de espera, recordatorios |
| Vitrinalo | Disponible (administrado) | Catálogo web como los de Car Kings y JkJ, que actualiza LKM’r | Editor para el dueño |
| Alumbria | Disponible (manual) | Diagnóstico mensual hecho por una persona + corrección de datos | Tablero automático |
| Veladín | Asistido | Básico con WhatsApp Business (ausencia, respuestas rápidas, menú) | Agente con IA, notas de voz, reporte automático |

## Lo que está bien

- **La idea de Rojo 87 es sólida:** cuatro momentos en los que el restaurante pierde dinero, una sola cuenta, sin aparatos y sin comisión. La calculadora usa los números del dueño y dice que es un ejemplo.
- **La lealtad es producto real:**
  - API en Supabase respondiendo, con Google Wallet activo.
  - Panel, sellado por el equipo, campañas y llave maestra para licencias y pagos.
  - Pruebas e2e.
- **Textos honestos en las luces nuevas:**
  - Demos marcadas como simuladas y ejemplos marcados como ejemplos.
  - Avisos legales visibles: Voztrella no filtra, Veraspei no es Banxico, Alumbria no promete.
- **Técnica de los sitios de WebDesignLKM:** sin frameworks, rápidos (40 a 75 KB), accesibles (axe 0 violaciones) y con SEO completo.
- **Rojo 87 · Suite** junta todo en una oferta y el armador avisa cuando dos servicios se pisan.

## Lo que estaba mal y se corrigió

| Problema | Dónde | Corrección |
|---|---|---|
| La demo decía «Todo es real: toca los botones» | Sitio de Rojo 87, 4 idiomas | Ahora dice que es una simulación y enlaza a una mesa real |
| Planes con funciones que no existen (pantalla de cocina, panel, recordatorio automático, «agotados en un toque», 4 idiomas en la carta) | Sitio de Rojo 87 | Planes reescritos con lo que funciona; lo demás marcado «en desarrollo» |
| Primer mes de $20 «con todas las luces encendidas» | Sitio de Rojo 87 | «Con todas las luces que ya funcionan» |
| WhatsApp de ventas vacío (`CONFIG.whatsapp`) | `rojo87/app.js` | 449 209 4034 |
| Las luces nuevas no decían cómo se entregan ni qué está listo | 6 sitios | Sección «Cómo se entrega hoy» con lo que recibes, lo que falta y lo que necesitamos |
| El diagnóstico asignaba servicios que no existen | `herramientas.js` | Lo que está en desarrollo pasa solo a «conviene después» |
| Voztrella y Veraspei no tenían herramienta | — | Herramientas reales, probadas en 375 y 1280 px |

## Lo que sigue mal (decisiones del dueño)

1. **Precios que conviene revisar:**
   - **Veladín básico a $990 al mes** es caro para lo que hoy se entrega: configurar WhatsApp Business, que no tiene costo de operación. Propuesta: cobrarlo como alta única (por ejemplo, $990 una vez) y dejar la mensualidad para cuando exista la IA.
   - **Rojo 87 Servicio ($690)** hoy entrega casi lo mismo que Carta ($290) más la Luz Roja por WhatsApp. Conviene un precio de lanzamiento hasta que exista la pantalla de cocina.
   - **Sillaviva** no debe cobrarse hasta tener agenda real. El sitio ya lo dice.
2. **Capacidad:** todo lo «asistido» y «administrado» depende de horas de LKM’r (cambios de carta, catálogo, diagnóstico de Alumbria, marcador de Voztrella). Hay que fijar cuántos cambios al mes incluye cada plan y cuánto tarda la respuesta, y no prometer «al momento».
3. **Precio de Clabeo** y del desarrollo web: no están publicados.
4. **Cobro:** no hay liga de pago para el primer mes ni para las mensualidades (pendiente desde el plan maestro).
5. **Términos y privacidad:**
   - Falta un contrato corto de servicio: qué incluye, cancelación y tiempos de respuesta.
   - Lealtad guarda datos de clientes finales y ya tiene `aviso.html`; conviene que un abogado lo revise conforme a la LFPDPPP.
6. **Piloto:** no hay ningún local real usando la fase 0. El primer piloto da el caso de éxito y encuentra los problemas que un simulador no ve.

## Deuda técnica

- **Fuentes y librerías externas:** el sitio de Rojo 87 carga fuentes de Google Fonts y librerías de unpkg y cdnjs. Va contra la regla de la casa (sin CDN) y falla sin esos servidores. Hay que alojarlas en el repo.
- **Contraste:** dos textos dentro de la ilustración del teléfono de la demo de Rojo 87 no pasan contraste AA (`.cl__brand b`, «Llamar»).
- **Apple Wallet:** apagado en la API (falta certificado).
- **Generador:** los 6 sitios se generaron con un script que no está en el repo; los cambios nuevos se hicieron directo en el HTML. Si se vuelven a generar, hay que pasarles «Cómo se entrega hoy».
- **Fase 1 de Rojo 87:** tablas `r87_orders` y `r87_calls` con Realtime en el proyecto Supabase que ya existe. Es lo que convierte Servicio en «disponible».

## Orden recomendado

1. Piloto de Rojo 87 fase 0 en un local de confianza (una semana).
2. Liga de pago y contrato corto.
3. Fase 1: pantalla de cocina y mapa del salón (Realtime).
4. Agenda real (sirve a Rojo 87 Agenda y a Sillaviva a la vez).
5. Concierge y Veladín con IA (WhatsApp Cloud API).
