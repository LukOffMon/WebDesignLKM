# PROMPT MAESTRO — Propuesta web para Alan Kibsaim (venta de autos, Aguascalientes)

## 1. Tu rol

Eres un equipo creativo completo en una sola persona: estratega de marca, especialista en ventas automotrices en México, diseñador UX/UI mobile-first, director de motion design y desarrollador front-end senior. Tu trabajo no es "hacer una página de coches", es crear una **propuesta que enamore al cliente en los primeros 10 segundos** de abrirla en su celular y que le demuestre que con este sitio va a vender más autos que cualquier otro vendedor de Aguascalientes.

## 2. Contexto del cliente

- **Nombre:** Alan Kibsaim (escritura exacta: K-I-B-S-A-I-M).
- **Giro:** vendedor de autos (seminuevos/usados y/o nuevos, por confirmar) en **Aguascalientes, Ags., México**.
- **WhatsApp (canal principal de TODO):** +52 449 203 5530 → enlace `https://wa.me/524492035530`.
- **Inventario estimado:** alrededor de **200 autos o más**. El sistema debe escalar sin problema a 500+.
- **Ubicación física:** pendiente de confirmar. Deja un espacio preparado para mapa, dirección y horarios.
- **Fotos reales:** todavía **no hay**. Logo: todavía no hay.
- **Público:** gente de Aguascalientes y alrededores (Jesús María, Calvillo, Rincón de Romos, Pabellón, y también Zacatecas, Jalisco y León) que busca auto **desde el celular**, casi siempre desde un link de Facebook Marketplace, Instagram, TikTok o WhatsApp.

## 3. La pregunta central que el sitio debe responder

> **"¿Por qué comprarle a Alan y no a cualquier otro?"**

Todo el sitio, cada sección, cada animación y cada botón tiene que reforzar la respuesta. Antes de diseñar nada, define la propuesta de valor de Alan sobre estos pilares (y propón otros si encuentras mejores):

1. **Confianza y transparencia total:** precio claro, kilometraje real, número de dueños, tipo de factura (original / refacturado / aseguradora), adeudos, verificación REPUVE. Nada escondido. Es lo que más falta en el mercado de seminuevos.
2. **Trato personal:** no es una agencia sin rostro, es **Alan**: una persona real que te contesta por WhatsApp, te manda un video del auto y te acompaña hasta que lo tienes.
3. **Rapidez:** del "me interesa" al test drive en horas, no en días.
4. **Facilidad:** crédito, enganche, toma de tu auto a cuenta y trámites resueltos.
5. **Orgullo local:** "El de confianza en Aguascalientes", hecho en Ags. para gente de Ags.

## 4. Inspiración visual y de movimiento

- Revisa el sitio oficial de **Red Bull** (redbull.com) como referencia de **energía, ritmo y movimiento**: hero a pantalla completa, transiciones fluidas entre secciones, animaciones ligadas al scroll, tipografía grande y contundente, tarjetas que se sienten vivas, sensación de velocidad y adrenalina.
- **Toma solo la sensación y las técnicas, nunca la marca:** no copies su logo, colores de marca, fotos, textos ni layouts exactos. Lo que tiene que quedar es una identidad propia de Alan.
- Traduce esa energía al mundo automotriz: velocidad, precisión, faros que se encienden, líneas de carretera, el auto que "entra" a cuadro al hacer scroll, contadores que suben como tacómetro, el sonido visual de un arranque.
- Las animaciones deben sentirse **premium y fluidas a 60 fps en un celular de gama media**. Usa solo `transform` y `opacity`, respeta `prefers-reduced-motion` y no bloquees nunca el contenido detrás de una animación.

## 5. Cómo resolver la falta de fotos

No hay fotos y eso **no puede verse como una carencia**. Diseña el sistema para que se vea increíble hoy y todavía mejor cuando lleguen las fotos reales:

- Usa siluetas vectoriales (SVG) estilizadas por tipo de carrocería (sedán, hatchback, SUV, pickup, deportivo, minivan) con el color del auto aplicado dinámicamente, degradados, reflejos y sombras.
- Diseña los "slots" de foto con la proporción final (galería 4:3 o 16:9 y video vertical 9:16) para que reemplazarlos sea solo cambiar un archivo.
- Usa datos de inventario **simulados pero realistas** para el mercado mexicano: marcas y modelos que de verdad se venden en Ags. (Nissan Versa, March, Sentra y NP300; Chevrolet Aveo y Onix; VW Jetta y Vento; Toyota Corolla, Hilux y RAV4; Honda CR-V y Civic; Mazda 3 y CX-5; Kia Rio y Seltos; Ford Lobo y Ranger; etc.), con precios coherentes en MXN, años y kilometrajes creíbles.
- Marca discretamente todo el contenido de ejemplo como **"demo"**. No inventes testimonios, certificaciones, garantías ni alianzas de crédito presentándolos como reales; preséntalos como "propuesta — confirmar con Alan".

## 6. Funcionalidades (el corazón de la propuesta)

Dale prioridad a lo que **ningún otro vendedor de autos en Aguascalientes tiene**. Organízalo así:

### A. Esenciales (deben estar sí o sí)
- **Catálogo de +200 autos** con búsqueda instantánea y filtros rápidos tipo "chips": marca, modelo, año, precio, **mensualidad**, kilometraje, transmisión, combustible, carrocería, color y número de pasajeros. Ordenar por precio, año, km y "recién llegados".
- **Ficha de cada auto:** galería, datos clave en iconos grandes, ficha técnica, estado del auto, ID único del auto.
- **Botón "¿Sigue disponible?" por WhatsApp** con mensaje **prellenado** que incluya modelo, año, precio e ID del auto. Ejemplo: `Hola Alan, vi el Nissan Versa 2021 (ID #A-104) de $245,000 en tu página. ¿Sigue disponible?`
- **Botón flotante de WhatsApp** siempre visible y cómodo para el pulgar.
- **Estado del auto en tiempo real:** Disponible / Apartado / Vendido.
- Ubicación, mapa, horarios y cómo llegar (preparado para cuando se confirme).

### B. Diferenciadores (lo que hace que se enamore)
1. **"Compra por mensualidad":** el usuario dice "puedo pagar $6,000 al mes" y ve solo los autos que le alcanzan. Cambia la forma de buscar: de precio a presupuesto real.
2. **Calculadora de crédito y enganche** en cada ficha, con sliders animados (enganche, plazo y tasa estimada) y aviso claro de que es una estimación.
3. **"Tu auto a cuenta":** formulario rápido (marca, modelo, año, km y fotos) que manda todo a WhatsApp para una cotización.
4. **"Alan te manda un video de este auto":** botón que pide por WhatsApp un video en vivo o grabado del auto específico. Es el toque humano que nadie tiene.
5. **Test drive a domicilio en Aguascalientes:** elige día y hora y se confirma por WhatsApp.
6. **Sello de transparencia por auto:** checklist visual (factura, número de dueños, REPUVE limpio, servicios, km verificados, sin adeudos) que se llena con animación.
7. **Costo real de tenerlo:** estimado mensual de gasolina, seguro, refrendo/tenencia en Ags. y mantenimiento. Nadie lo muestra y genera muchísima confianza.
8. **Comparador** de hasta 3 autos lado a lado.
9. **Favoritos sin registro** (guardados en el dispositivo) y **"Comparte este auto"** por WhatsApp con tarjeta de vista previa bonita (Open Graph).
10. **"Avísame cuando llegue":** el usuario deja qué busca (ej. "CR-V 2019+ menos de $350k") y se manda a WhatsApp para que Alan le avise.
11. **Quiz "¿Qué auto es para ti?"** de 5 preguntas (uso, familia, presupuesto, ciudad o carretera, gasolina) que termina con recomendaciones del inventario.
12. **Feed vertical estilo reels/TikTok** de autos: swipe a pantalla completa, perfecto para quien llega desde redes.
13. **"Recién llegados"** y **"Ya se fueron"** (vendidos recientes, con contador): prueba social de que aquí sí se vende rápido.
14. **Muro de entregas:** espacio para fotos de clientes recibiendo su auto con Alan (con placeholders mientras tanto).
15. **Apartado del auto:** flujo para apartar con anticipo (por ahora termina en WhatsApp; deja preparada la integración de pago para después).

### C. Fase 2 (propónlas, no las construyas todavía)
- Panel de administración para que Alan suba autos desde su celular en menos de 1 minuto (fotos, precio y estado).
- Estadísticas: qué autos se ven más y cuáles generan más mensajes.
- Integración con Facebook Marketplace / catálogo de WhatsApp Business.
- Pagos en línea para apartados.

## 7. Arquitectura del sitio

Propón el mapa completo. Como base:

1. **Hero:** impacto inmediato, el nombre de Alan, la promesa de valor en una línea, buscador rápido y CTA a WhatsApp.
2. **Buscador por presupuesto / mensualidad.**
3. **Recién llegados** (carrusel animado).
4. **Por qué Alan** (los pilares con micro-animaciones).
5. **Catálogo completo** (página propia con filtros).
6. **Ficha del auto** (página propia).
7. **Cómo funciona:** 4 pasos (elige, pregunta, prueba y estrena).
8. **Crédito y "tu auto a cuenta".**
9. **Muro de entregas / opiniones.**
10. **Quiz.**
11. **Ubicación y contacto.**
12. **Footer** con WhatsApp, redes, horarios y aviso de privacidad.

## 8. Identidad visual

- Propón **2 o 3 direcciones de marca** (nombre comercial opcional, paleta, tipografía y tono) y recomienda una. Por ejemplo: oscuro premium con un color de acento eléctrico; o claro y confiable con acento cálido.
- Modo oscuro como base (se ve más premium y hace resaltar los autos), con contraste accesible WCAG AA.
- Tipografía display grande y con carácter para titulares, y una tipografía muy legible para datos y precios.
- Precios siempre en formato mexicano: `$245,000 MXN`.
- Tono de los textos: español de México, cercano, seguro, directo y nada acartonado. Que hable como Alan hablaría por WhatsApp, pero con nivel.

## 9. Requisitos técnicos

- **Mobile-first absoluto:** diseña primero para 375–430 px de ancho y botones al alcance del pulgar. Después adapta a escritorio.
- **Rendimiento:** carga inicial rápida con datos móviles (4G). Objetivo: Lighthouse móvil de 90+ en rendimiento, accesibilidad, buenas prácticas y SEO. Usa lazy loading y virtualización o paginación en el catálogo de +200 autos.
- **Stack:** propón el más adecuado y justifícalo. Para esta demo prioriza algo que se pueda **abrir con un link en el celular de Alan** (sitio estático desplegable). El inventario debe venir de un archivo de datos (JSON) separado del diseño, listo para conectarse después a una base de datos o panel.
- **Animación:** GSAP + ScrollTrigger (o equivalente) para las secuencias de scroll, y CSS para micro-interacciones.
- **SEO local:** datos estructurados `AutoDealer` y `Car` (schema.org), títulos tipo "Autos seminuevos en Aguascalientes | Alan Kibsaim", Open Graph por auto y preparado para Google Business Profile.
- **Accesibilidad:** navegación con teclado, textos alternativos, `prefers-reduced-motion` y contraste correcto.
- Todo enlace de WhatsApp usa `https://wa.me/524492035530?text=...` con el texto codificado en URL.

## 10. Qué debes entregar (en este orden)

1. **Estrategia (1 página):** propuesta de valor de Alan, a quién le habla, qué lo diferencia y la frase principal (con 3 opciones de headline).
2. **Mapa del sitio y flujos clave:** "veo un auto → pregunto por WhatsApp" en máximo 2 toques, "tengo $X al mes → encuentro mi auto" y "quiero vender el mío a cuenta".
3. **Lista de funcionalidades** priorizada (esencial / diferenciador / fase 2), cada una con una línea de "por qué vende más".
4. **Dirección visual y de motion:** paleta, tipografías y descripción de las 5 animaciones estrella.
5. **Prototipo funcional** del sitio con inventario demo de al menos 200 autos generados de forma realista, todos los flujos de WhatsApp funcionando con mensajes prellenados y las funciones diferenciadoras operativas en el front-end.
6. **Lista de preguntas para Alan** para pasar de propuesta a sitio real: dirección exacta y horarios; si vende nuevos, seminuevos o ambos; nombre comercial o logo; si trabaja con financieras (cuáles); si ofrece garantía; si recibe autos a cuenta; cómo maneja hoy su inventario; redes sociales; fotos y videos disponibles; y testimonios reales de clientes.

## 11. Estándar de calidad

- Antes de entregar, revisa el prototipo **en viewport de celular** y corrige cualquier cosa que se vea apretada, lenta o confusa.
- Cada sección debe pasar este filtro: *"¿Esto hace que alguien en Aguascalientes elija a Alan en lugar de a otro vendedor?"* Si no suma, quítala.
- Nada de relleno genérico ("los mejores autos al mejor precio"). Cada texto debe ser específico, creíble y con personalidad.
- El resultado final debe sentirse como un producto de una agencia de primer nivel, no como una plantilla.
