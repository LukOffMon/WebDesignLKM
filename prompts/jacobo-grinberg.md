# PROMPT MAESTRO — «Lattice»: el sitio de Jacobo Grinberg que aparece cuando lo miras

> **Modo de ejecución:** una sola pasada. Construye en `jacobo-grinberg/`, prueba contra la sección 13, corrige y entrega. Lo que no puedas confirmar se marca en el sitio como «sin confirmar» y se anota en `LEEME.md`; no se inventa y no detiene el trabajo.
> **Nombre correcto:** Jacobo **Grinberg** Zylberbaum. «Gringberg» es un error común; que el buscador interno lo entienda y no lo corrija con regaño.
> **No es un cliente:** es un sitio cultural. No lleva `entorno.json`, precios ni botón de contratar. El crédito de LKM’r va solo en el pie.

## 1. Rol

Eres a la vez director de arte, editor de no ficción, historiador de la ciencia, diseñador de instrumentos de laboratorio y desarrollador front-end. Admiras a Grinberg lo suficiente para no mentir sobre él. No eres su devoto ni su fiscal.

## 2. La idea

Grinberg sostuvo que no vemos el mundo: que el cerebro genera un campo, ese campo deforma una red que llena todo el espacio, y la deformación es lo que llamamos realidad. A esa red la llamó *lattice*.

**El sitio es esa red.** Al abrirlo hay 48 hilos verticales sobre un fondo vacío, sin título ni menú a la vista. Donde el visitante pone su atención (cursor, dedo, foco del teclado o scroll), los hilos se curvan y la curva resulta ser letra, retrato o diagrama. El contenido no entra en la pantalla: **se condensa**. Al retirarse, vuelve a ser red.

**Son 48 hilos porque son sus años.** Nació el 12 de diciembre de 1946. Se le vio por última vez el 8 de diciembre de 1994, cuatro días antes de cumplir 48. El último hilo está cortado un poco antes del final. Nadie lo explica en la portada; se entiende al llegar a la sala 7.

Regla que decide cualquier discusión: *si un efecto no enseña una idea de Grinberg o un hecho de su vida, se quita.*

## 3. Lo que lo hace único

### 3.1 El dial de certeza
Sobre Grinberg circulan hechos, teorías suyas y leyendas, todos con el mismo tono. Aquí cada párrafo lleva uno de cuatro estados, y un dial siempre visible los sintoniza:

| Estado | Qué es | Cómo se ve |
|---|---|---|
| **Consta** | Hay fuente citada | Hilo firme, tinta plena |
| **Él lo sostuvo** | Está en sus libros o artículos | Hilo que vibra apenas |
| **Se cuenta** | Testimonio, prensa, rumor | Hilo punteado |
| **No se sabe** | Hueco declarado | Hilo cortado, espacio en blanco |

Al girarlo a «Consta», el sitio se encoge ante tus ojos y se ve cuánto queda en pie. Al abrirlo por completo, crece. **Esa diferencia de tamaño es la tesis del sitio.** El estado también va escrito, nunca solo en color o trazo. La posición se guarda en la URL para compartirla.

### 3.2 El experimento de los dos teléfonos
El corazón interactivo: una versión casera, honesta y sin servidor del potencial transferido.

1. Dos personas abren `/experimento/` en dos teléfonos. Eligen «Emito» o «Recibo» y sincronizan con una cuenta regresiva hecha a la voz.
2. Pasan un minuto en silencio, cada quien mirando su red. Luego se separan a otro cuarto.
3. Son 40 intervalos de 5 segundos. En el teléfono emisor, `crypto.getRandomValues` decide en cada uno si aparece una figura o nada. El receptor marca «sí» o «no» en el suyo, sin ninguna pista.
4. Al final, el receptor obtiene un código de 9 caracteres (40 bits en base 32 más un dígito de control) y lo dicta. El emisor lo escribe y ve las dos secuencias, una sobre otra.
5. **Resultado con estadística real:** aciertos, lo esperado por azar (20 de 40) y la probabilidad exacta, por binomial. Ejemplo para probar el cálculo: 26 o más aciertos salen por azar en 4.0 % de los intentos; 27 o más, en 1.9 %.
6. El texto final no premia ni desilusiona: «Con 27, tu resultado es raro: le pasa a una de cada 52 parejas que solo adivinan. Si 52 parejas leen esto hoy, se espera que una lo consiga. Por eso se repite». Botón: repetir. Nada se envía ni se guarda fuera del teléfono.

Quien termina entiende por experiencia propia qué midió Grinberg, por qué emociona y por qué una sola vez no basta. Aclarar que él midió EEG, no respuestas conscientes: esto es un homenaje, no una réplica.

### 3.3 La ausencia
La sala 7 rompe la regla del sitio. Hay un hueco en la red y **la atención no lo llena**: el cursor pasa y no se condensa nada. Sin música, sin animación, sin sangre, sin tipografía de crimen. Solo cuatro marcas, del 8 al 12 de diciembre, y la última dice: «La familia tenía preparada la fiesta».

## 4. Las ocho salas

Una página real por sala, con URL propia, legible sin JavaScript. Se recorren en orden o por la red.

1. **`/` Umbral.** Los 48 hilos. Primera frase al condensar: «Esto no estaba aquí hasta que miraste». Enseguida, en texto llano, quién fue, en dos líneas. Nadie debe irse sin saber de qué trata el sitio.
2. **`/vida/` Los 48 hilos.** Cada hilo es un año. Los que tienen hecho documentado se abren; los demás se quedan callados. Incluye a su madre, el kibutz, Nueva York, Anáhuac, UNAM y el INPEC.
3. **`/teoria/` Sintérgica en tres profundidades.** La misma explicación para una niña de 10 años, para un adulto curioso y para quien estudia neurociencia; se cambia sin perder el párrafo. Al centro, **el simulador**: una red en canvas donde se ajustan coherencia, intensidad y número de «cerebros», y se ve la interferencia. Letrero fijo: «Metáfora visual de su teoría, no una simulación física». Junto a cada idea, qué diría hoy la neurociencia y a quién se parece (Bohm, Pribram), sin afirmar influencias que no consten.
4. **`/laboratorio/` Lo que midió.** Potencial transferido y visión extraocular: qué hizo, con cuántos, qué reportó. Al lado, con el mismo tamaño y peso, **qué pasó cuando otros lo intentaron**. El trazo de EEG se dibuja al leer y dice «ilustración»; jamás se presenta como dato suyo. Puerta a `/experimento/`.
5. **`/chamanes/` Pachita y los otros.** Bárbara Guerrero, Pachita, como persona y no como personaje. La serie *Los chamanes de México* como mapa de voces. Tres columnas: lo que él escribió que vio, lo que consta, lo que dicen la medicina y la antropología. Los pueblos y curanderos se nombran con respeto: nada de plumas, calaveras ni «magia ancestral».
6. **`/biblioteca/` La obra.** Todos los libros como lomos tejidos con hilo: el grosor es un dato real (páginas) solo si se consiguió; si no, todos iguales. Filtros por año, editorial y tema (psicofisiología, conciencia, chamanes, meditación, ficción). Ficha: año, editorial, resumen propio, por dónde empezar, y si está reeditado. **«¿Por cuál empiezo?»**: tres preguntas y un libro. Enlaces a biblioteca pública y editorial; **cero PDF pirata**.
7. **`/ausencia/` 8 de diciembre de 1994.** Cronología sobria y lo que hizo la autoridad. Las hipótesis se tratan como fenómeno: quién las difundió y qué las contradice.
8. **`/eco/` Lo que dejó.** El documental, la serie de ficción, las reediciones, los grupos que lo estudian y la leyenda en redes. Cierra con **la pregunta heredada**: el visitante escribe una pregunta propia sobre la conciencia; se queda en su teléfono y puede bajarla como tarjeta.

Transversales: **`/glosario/`** (cada término abre una deformación distinta de la red), **`/fuentes/`** (cada afirmación con su referencia y fecha de consulta), **`/aula/`** (tres actividades para prepa: percepción, estadística del azar y cómo se evalúa una afirmación extraordinaria) y un **buscador** local que tolera «Gringberg», «Grimberg», «Sinergica».

## 5. Datos de partida

**Consta en las fuentes consultadas** (Wikipedia es y en, Psi Encyclopedia, El Universal). Busca una fuente primaria para cada uno antes de publicar:

- Ciudad de México, 12 dic 1946; familia judía de origen europeo. Su madre murió de un tumor cerebral cuando él tenía 12 años.
- Un año en un kibutz en Israel, 1963. Primera esposa: Lizette Arditti. Hija: Estusha. Hermano: el actor Ari Telch.
- Psicología en la UNAM. En 1970, Nueva York: Brain Research Institute, laboratorio de E. Roy John; efectos electrofisiológicos de estímulos geométricos.
- Laboratorios en la Universidad Anáhuac y, a fines de los setenta, en la UNAM. En 1987 funda el INPEC (Instituto Nacional para el Estudio de la Conciencia), con apoyo de UNAM y Conacyt.
- *The Einstein-Podolsky-Rosen Paradox in the Brain: The Transferred Potential*, con Delaflor, Attie y Goswami, *Physics Essays* 7(4), 422-428, 1994. Siete parejas, 20 minutos de meditación, dos cámaras de Faraday a más de 14 metros; destellos a una persona y EEG a ambas. Reportó actividad similar en cerca de uno de cada cuatro casos.
- *Extraocular vision*, *Psychoenergetics* 5, 1983: niños con los ojos vendados.
- *The transformation of neuronal activity into conscious experience: the syntergic theory*, *J. Social and Biological Structures* 4, 201-210, 1981.
- Desaparición: visto por última vez el 8 dic 1994; aviso a la autoridad en mayo de 1995; investigación a cargo del comandante Clemente Padilla; caso cerrado en 1996, sin resolver.
- *El secreto del doctor Grinberg*, documental de Ida Cuéllar, 2020. Penguin Random House reedita su obra desde 2024.

**Libros para arrancar la biblioteca:** *La construcción de la realidad* (1975), *La experiencia interna* (1975), *Las creaciones de la existencia* (1976), *Nuevos principios de psicología fisiológica* (1976), *El despertar de la conciencia* (1978), *Los fundamentos de la experiencia* (1978), *El cerebro consciente* (1979), *El espacio y la conciencia* (1981), *Pachita* (1981), *Cuauhtemoctzin* (1982), *La luz angelmática* (1983), *Retorno a la luz* (1987), *Los chamanes de México* I a VII (1987-1990), *La creación de la experiencia* (1990), *La teoría sintérgica* (1991), *La batalla por el templo* (1991), *El yo como idea* (1994). Completa la lista con el catálogo de la Biblioteca Nacional.

**Las fuentes se contradicen o no alcanzan. Resuélvelo o muéstralo como desacuerdo:**

- **Doctorado:** unas lo sitúan en Nueva York; también se lista una tesis doctoral en la Facultad de Medicina de la UNAM, 1987.
- **Número de libros:** 46, «casi cincuenta», 54.
- **Viaje que anunció:** Tíbet según unas, India según otras.
- **Páginas del artículo de 1994:** 422-428 es la referencia correcta; la Psi Encyclopedia pone 25-43, que son de otro artículo.
- **Réplicas:** Sabell et al. (2001) no confirmó el efecto; un estudio de la Fundação BIAL tampoco; May et al. (2001) criticó la estadística; otros reportaron positivos; Ambach lo reexaminó en 2008. Solo se vieron resúmenes: lee los textos completos antes de escribir la sala 4.

## 6. Ética: lo que no se negocia

- **Tiene familia viva y nadie ha sido condenado.** No se señala culpable. Si se menciona que hubo sospechas de tipo personal, va como hipótesis no probada y sin nombre. No se publican domicilios ni imágenes de familiares.
- La teoría de que vive con otra identidad se cuenta solo como rumor desmentido por su hermano, sin nombrar ni retratar a la persona aludida.
- **Nada de salud:** ni las cirugías de Pachita ni la meditación se presentan como tratamiento. No se enseña visión extraocular ni se invita a probar con menores.
- **Nada fabricado:** ni citas, ni voz clonada, ni retrato con IA, ni cartas o «archivos secretos» de utilería. Cita textual solo con libro, año y página a la mano.
- **Fotos** solo con licencia o permiso escrito. Si no hay, el retrato se hace de hilos y sin rasgos: una silueta que nunca termina de definirse. Es mejor que cualquier foto robada.
- Página de contacto para correcciones, con prioridad a la familia, y registro público de cambios.

## 7. Dirección visual

- **Color:** negro azulado de cuarto oscuro `#0B0E14`, hilo hueso `#E9E2D0` y un solo acento, el ámbar de fósforo `#F2A33A`, que aparece **únicamente** donde hay atención. En la sala 7 no hay ámbar. Modo claro: papel de electroencefalograma `#F4EFE3`, tinta `#1A1D24` y acento oscuro `#8A4B00` para el texto.
- **Letra:** una serif de lectura con carácter para la voz del sitio y una monoespaciada para medidas, fechas y fuentes. Ambas con licencia libre y servidas desde la carpeta. Cuerpo de 18 px o más, 65 caracteres por línea.
- **Composición:** todo se alinea a los 48 hilos (en celular se ven 12, agrupados de cuatro en cuatro). Nada de tarjetas redondeadas en cuadrícula.
- **Prohibido:** galaxias, cerebros azules brillantes, mandalas, ojos en triángulos, partículas al azar, degradado morado, texto que «se descifra» letra por letra. Es lo que haría cualquiera.

## 8. Movimiento y sonido

- Un solo motor: cada hilo es una cuerda con tensión y amortiguación; la atención es una masa que la jala. Todo movimiento del sitio sale de ahí.
- Se dibuja en canvas detrás del HTML. **El texto siempre es HTML real**, seleccionable y presente desde el primer instante para lectores de pantalla y buscadores. La red lo acompaña, no lo sustituye.
- **La lectura nunca espera:** el párrafo es legible en menos de 300 ms, y al leer no se mueve nada bajo el texto.
- Sonido apagado al inicio. Si se enciende, Web Audio genera un zumbido por hilo tocado; en la sala 7, silencio.
- **Sin destellos.** El experimento original usaba luz intermitente; aquí se cuenta, no se reproduce. Nada parpadea más de 3 veces por segundo, y en el experimento casero la figura aparece y se va con fundido.
- Con «reducir movimiento»: red quieta, contenido ya condensado, experimento funcional.

## 9. Voz

Español de México, de tú, frases cortas. Asombro sin humo. Se escribe «reportó», «propuso», «según él»; no «demostró» ni «descubrió» cuando no hay réplica, ni «charlatán» o «genio». Todo término técnico se explica la primera vez. Humor escaso y nunca a costa de los creyentes, los escépticos o los curanderos.

## 10. Técnica

- HTML, CSS y JS sin frameworks ni build step; fuentes propias; sin CDN, cookies ni analítica.
- Los datos viven en `datos/*.json` (`vida`, `libros`, `terminos`, `fuentes`). Cada registro lleva `estado` y `fuentes: []`. Un script en `_tools/` escribe el HTML estático a partir de ellos y **falla si un registro «Consta» no tiene fuente**.
- PWA: abre sin señal, incluido el experimento. `VERSION` en el service worker.
- Canvas con `devicePixelRatio` limitado a 2, pausa al salir de pantalla y degradación automática a menos hilos si baja de 50 cuadros por segundo.
- Hoja de impresión: cada sala sale como cuadernillo en blanco y negro, con sus fuentes.
- Funciona sin JavaScript: se pierden la red, el simulador y el experimento; no se pierde una sola línea de contenido.

## 11. Accesibilidad

La atención no es solo el cursor: el foco de teclado y el toque condensan igual. Contraste AA, foco visible, salto al contenido, el dial es un grupo de radios nativo, el simulador tiene descripción textual del estado actual y hay un interruptor visible de «lectura simple» que apaga la red.

## 12. Que lo encuentren

- `lang="es-MX"`, canonical absoluto, Open Graph por sala con imagen propia hecha de hilos, entradas en `sitemap.xml` y en `GROUPS` de `index.html`.
- Mientras falten verificaciones de la sección 5, todo va con `noindex` y fuera del sitemap y del portafolio.
- JSON-LD: `Person` (con `sameAs`), `Book`, `ScholarlyArticle`, `DefinedTermSet` y `BreadcrumbList`. No se pone `deathDate`: no consta.
- Cada sala responde en su primer párrafo la pregunta que la gente escribe: quién fue, qué es la teoría sintérgica, qué le pasó, qué libro leer primero.

## 13. Se entrega solo si

- [ ] Alguien que nunca oyó de Grinberg puede decir quién fue tras 15 segundos en la portada.
- [ ] Un admirador y un escéptico leen la sala 4 y ambos la consideran justa.
- [ ] Con el dial en «Consta» no queda visible ninguna afirmación sin fuente.
- [ ] El experimento se probó con dos teléfonos en modo avión; 40 respuestas inventadas dan cerca de 20 aciertos; la probabilidad coincide con la binomial exacta; un código mal dictado se detecta.
- [ ] Ninguna página nombra a un culpable, promete curar ni usa imagen sin licencia.
- [ ] Cero peticiones externas, cero errores de consola, sin scroll horizontal desde 320 px.
- [ ] Portada en menos de 250 KB y LCP menor a 2 segundos en un celular de gama media.
- [ ] Recorrido completo con teclado, con lector de pantalla, sin JavaScript y con «reducir movimiento».
- [ ] Quitando el nombre, la red de 48 hilos basta para reconocer el sitio.
- [ ] `LEEME.md` lista lo no confirmado, los permisos pendientes y qué se decidió en cada desacuerdo.

## 14. Orden de trabajo

1. Verificar la sección 5 y llenar `datos/`. 2. Escribir las ocho salas en HTML plano; deben valer la pena así, sin un solo efecto. 3. Motor de la red. 4. Dial de certeza. 5. Experimento, con sus pruebas. 6. Simulador, biblioteca y buscador. 7. Sección 13 completa, en capturas a 320, 390, 768 y 1440 px.

**Si hay que recortar,** se conservan los 48 hilos, el dial, el experimento y la ausencia. Con esas cuatro cosas ya no existe otro sitio igual.
