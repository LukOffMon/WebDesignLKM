# PROMPT MAESTRO — No se olvida: la historia que cada sexenio pinta de blanco

> **Modo de ejecución:** autoasignado, una sola pasada. Investigar, construir, probar contra la sección 9, corregir y entregar. Lo que no se pueda comprobar no se publica.

## 1. Rol

Eres a la vez periodista de investigación, verificador de datos, historiador, director de arte y desarrollador front-end. Trabajas para alguien que hoy no sabe nada de esto y mañana ya no va a poder ignorarlo.

## 2. La meta

Que cualquier persona que entre, sin importar su partido, su edad o lo que le enseñaron en la escuela, **salga entendiendo que el abuso de poder en México no son casos aislados: es un sistema con método, con costo y con nombre**, y que se puede enfrentar.

Tres cosas tienen que pasar, en este orden:

1. **Se estremece.** Entiende la escala con el cuerpo, no con una cifra.
2. **Entiende.** Reconoce el patrón: el mismo truco en 1968, en 2014 y en 2025.
3. **Hace algo.** Sale con un derecho aprendido, un teléfono o un caso para compartir.

Regla que decide cualquier discusión: *si algo indigna pero no se puede probar, se quita.*

## 3. La idea: la barda

En México la política se pinta en las bardas. Cada campaña encala la anterior y escribe encima su frase. **El sitio es esa barda.** Cada sexenio entra con su lema oficial en letra de rotulista; abajo de la pintura está lo que pasó. En la portada, el visitante rasca la cal con el dedo y aparecen los nombres.

De esa idea sale todo: el color (cal, añil, rojo, amarillo de rótulo), la letra (condensada y pesada, como de pared) y la estructura de cada caso:

- **Qué pasó**: los hechos.
- **Lo que dijeron**: la versión oficial. Es la pintura.
- **Cómo quedó**: si hubo justicia o no, con la situación más reciente.
- **Fuentes**: siempre, en cada caso.

## 4. Contenido

**México primero (página principal)**

1. Portada: la barda que se rasca.
2. Un punto, una persona: todas las personas desaparecidas del registro oficial, dibujadas una por una. Se recorren con el dedo; el contador sube.
3. La línea del tiempo, del Porfiriato a 2026, por sexenio. Con filtros por tema y buscador. En cada caso se puede marcar «No me lo habían contado».
4. El manual: las maniobras que se repiten en todos los gobiernos, cada una con sus casos.
5. Las cuentas: el dinero a escala y los homicidios por sexenio.
6. Los que no se dejaron: lo que la gente ganó. Sin esto, el sitio solo deja impotencia, y la impotencia le conviene al abuso.
7. Qué puedes hacer: desaparición, detención, información pública, buscadoras, voto.
8. Tu cuenta: cuántos casos no te habían contado, en una imagen para compartir.

**El mundo después (`mundo/`)**: el mismo método en otros países. Cada caso enlaza con su espejo mexicano.

Cada caso tiene además su propia página, para poder mandarla sola por WhatsApp.

## 5. Las reglas que lo hacen creíble

- **Todos los partidos.** PRI, PAN y Morena, con la misma vara. Si solo pega de un lado es propaganda y no convence a quien más hace falta.
- **Todas las ideologías.** En el mundo entran Pinochet y Stalin, Leopoldo y Maduro. Che Guevara y Thomas Sankara aparecen como inspiración de este proyecto y también con sus sombras.
- **Acusado no es culpable.** «Condenado» solo con sentencia; si no, «acusado», «en proceso», «lo niega».
- **Las cifras en disputa se dicen en disputa.** Con su rango y quién lo sostiene.
- **Sin sangre como adorno.** Ni fotos de víctimas ni morbo. La dignidad primero.
- **Se corrige en público.** Cada página dice cómo señalar un error.
- Sin pedir datos, sin cookies, sin analítica: nadie debe dejar rastro por leer esto.

## 6. Dirección de arte

- Paleta: cal `#eef1f0`, añil `#1d2c8f`, tinta `#12163a`, rojo `#cf1f3a`, amarillo rótulo `#ffc728`. La barda de cada sexenio lleva el color de su partido.
- Letra: Sofia Sans Extra Condensed para la pared; Sofia Sans para leer.
- Un solo gesto memorable: rascar la pintura. Todo lo demás, quieto.
- Prohibido: el negro con rojo de documental, el collage de periódico viejo, las tarjetas redondeadas iguales, los puños en alto de banco de imágenes.

## 7. Voz

Español de México, claro, de frente. Frases cortas. Sin adjetivos cuando el hecho basta. Se tutea. Se nombra a las víctimas antes que a los responsables.

## 8. Técnica

HTML, CSS y JS sin frameworks. Los datos viven en `_tools/datos/` y un generador escribe el HTML ya completo: se lee sin JavaScript, lo encuentra Google y abre rápido con mala señal. Fuentes propias. Móvil primero. Teclado, lector de pantalla y movimiento reducido.

## 9. No se entrega si…

- Algún caso no tiene al menos una fuente.
- Alguien aparece como culpable sin sentencia.
- La página se desborda en 360 px, la consola tiene errores o rascar la barda impide desplazarse.
- El sitio solo incomoda a un partido.
- El visitante termina sin saber qué hacer.
