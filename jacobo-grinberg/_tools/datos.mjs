// Fuente única del contenido. Cada afirmación lleva un estado:
// 1 Consta · 2 Él lo sostuvo · 3 Se cuenta · 4 No se sabe
// construir.mjs falla si una afirmación 1, 2 o 3 no cita fuente.
import * as T from './textos.mjs';
export const BASE = 'https://lukoffmon.github.io/WebDesignLKM/jacobo-grinberg/';
export const FECHA = '2026-12-26';
export const ESTADOS = { 1: 'Consta', 2: 'Él lo sostuvo', 3: 'Se cuenta', 4: 'No se sabe' };

const c = (estado, texto, ...fuentes) => ({ estado, texto, fuentes });
const h = (titulo, ...items) => ({ titulo, items });
const nota = texto => ({ nota: texto });
const html = x => ({ html: x });

export const FUENTES = {
  psi: { t: 'Narváez, R. R. «Jacobo Grinberg-Zylberbaum», Psi Encyclopedia, Society for Psychical Research, 2023', u: 'https://psi-encyclopedia.spr.ac.uk/articles/jacobo-grinberg-zylberbaum/', n: 'Leída completa. La publica una sociedad dedicada a la investigación psíquica: buena para fechas y referencias, favorable en el tono.' },
  wes: { t: '«Jacobo Grinberg», Wikipedia en español', u: 'https://es.wikipedia.org/wiki/Jacobo_Grinberg', n: 'Leída completa. El propio artículo avisa que necesita más referencias. De ahí sale casi toda la lista de libros.' },
  wen: { t: '«Jacobo Grinberg», Wikipedia en inglés', u: 'https://en.wikipedia.org/wiki/Jacobo_Grinberg', n: 'Leída completa. Se apoya sobre todo en dos notas de Reforma de 1995.' },
  uni: { t: 'Adame, Á. G. «El caso Grinberg», El Universal, 28 de diciembre de 2024', u: 'https://www.eluniversal.com.mx/opinion/angel-gilberto-adame/el-caso-grinberg/', n: 'Leída completa. Columna de opinión.' },
  inf: { t: '«¿Qué pasó con Jacobo Grinberg? Familiares revelaron detalles de su desaparición», Infobae, 12 de junio de 2025', u: 'https://www.infobae.com/mexico/2025/06/12/que-paso-con-jacobo-grinberg-familiares-revelaron-detalles-de-su-desaparicion-en-entrevista-inedita/', n: 'Leída completa. Recoge una entrevista a su familia. Aquí se omiten las acusaciones contra personas concretas.' },
  jor: { t: 'Garcés, J. H. «La teoría sintérgica de Jacobo Grinberg Zylberbaum», La Jornada Veracruz, 2 de mayo de 2024', u: 'https://jornadaveracruz.com.mx/la-teoria-sintergica-de-jacobo-grinberg-zylberbaum/', n: 'Leída completa. Columna de opinión que resume la teoría.' },
  amb: { t: 'Ambach, W. «Correlations between the EEGs of two spatially separated subjects: a replication study», European Journal of Parapsychology 23(2), 2008', u: 'https://ejp.wyrdwise.com/EJP%20v23-2.pdf', n: 'Se leyeron el resumen, la introducción y la muestra. Es la réplica mejor documentada que consultamos.', p: 1 },
  tha: { t: 'Thaheld, F. H. «Biological nonlocality and the mind-brain interaction problem», arXiv q-bio/0510039, 2005', u: 'https://arxiv.org/abs/q-bio/0510039', n: 'Se leyó el repaso de los experimentos. El autor es favorable a la hipótesis.' },
  phy: { t: 'Grinberg-Zylberbaum, J., Delaflor, M., Attie, L. y Goswami, A. «The Einstein-Podolsky-Rosen Paradox in the Brain: The Transferred Potential», Physics Essays 7(4), 422-428, 1994', n: 'No se leyó el artículo original. Lo que se dice de él viene de quienes lo describen.', u: 'https://doi.org/10.4006/1.3029159', p: 1 },
  prh: { t: 'Penguin Random House, catálogo de Jacobo Grinberg-Zylberbaum', u: 'https://www.penguinrandomhouse.com/books/811737/la-teoria-sintergica--the-syntergic-theory-by-jacobo-grinberg-zylberbaum/', n: 'Consultado en resultados de búsqueda, para saber qué títulos se consiguen hoy.' },
  ...T.FUENTES2
};

export const SALAS = [
  {
    id: '', nombre: 'Umbral', figura: 'nombre',
    title: 'Jacobo Grinberg: vida, teoría sintérgica y desaparición',
    desc: 'Quién fue Jacobo Grinberg, qué propuso su teoría sintérgica, qué midió, qué libros dejó y qué se sabe de su desaparición en 1994. Cada dato dice qué tan seguro es.',
    h1: 'Jacobo Grinberg quiso medir cómo fabricamos la realidad',
    intro: 'Fue un neurofisiólogo mexicano. Estudió el cerebro con electrodos y a los chamanes con la misma seriedad. En diciembre de 1994, a cuatro días de cumplir 48 años, desapareció.'
  },
  {
    id: 'vida', nombre: 'Vida', figura: '48',
    title: 'Quién fue Jacobo Grinberg: su vida, año por año',
    desc: 'Biografía de Jacobo Grinberg Zylberbaum (Ciudad de México, 1946): la muerte de su madre, Israel, Nueva York, los laboratorios de la Anáhuac y la UNAM, y el INPEC.',
    h1: 'Una vida de 48 hilos, y el último cortado',
    intro: 'Jacobo Grinberg Zylberbaum nació en la Ciudad de México el 12 de diciembre de 1946. Fue psicólogo, doctor en psicofisiología, fundador de laboratorios y autor de unos cincuenta libros. Cada hilo es un año de su vida.',
    anios: [
      [1946, 'Nace en la Ciudad de México', c(1, 'Nace el 12 de diciembre, en una familia judía de origen europeo.', 'psi', 'wes')],
      [1958, 'Muere su madre', c(1, 'Un tumor cerebral mata a su madre cuando él tiene unos doce años. Decide estudiar la mente humana.', 'wes', 'inf')],
      [1963, 'Un año en Israel', c(1, 'Vive en un kibutz, conoce ahí a Lizette Arditti, que sería su primera esposa, y se acerca a la enseñanza cabalística en Safed. Más tarde estudia Psicología en la UNAM.', 'wes')],
      [1970, 'Nueva York', c(1, 'Viaja a estudiar psicofisiología al Brain Research Institute, en el laboratorio de E. Roy John. Investiga qué hace el cerebro ante figuras geométricas.', 'wen', 'wes')],
      [1975, 'Primeros libros', c(1, 'Trillas publica <cite>La construcción de la realidad</cite> y <cite>La experiencia interna</cite>. El título del primero ya es el tema de toda su vida.', 'wes', 'psi')],
      [1979, 'Dos laboratorios', c(1, 'De regreso en México había fundado un laboratorio de psicofisiología en la Universidad Anáhuac. A fines de los setenta instala otro en la UNAM. Ese año sale <cite>El cerebro consciente</cite>.', 'wes', 'psi')],
      [1981, 'La teoría, en una revista', c(1, 'Publica «The transformation of neuronal activity into conscious experience: the syntergic theory» en el <cite>Journal of Social and Biological Structures</cite>. También el primer libro sobre Pachita.', 'con', 'psi', 'wes')],
      [1987, 'Funda el INPEC', c(1, 'Inaugura el Instituto Nacional para el Estudio de la Conciencia, con apoyo de la UNAM y del Conacyt. Empieza la serie <cite>Los chamanes de México</cite>.', 'wes', 'psi')],
      [1991, 'La teoría sintérgica', c(1, 'El INPEC publica el libro que lleva el nombre de su teoría, junto con otros cinco títulos ese mismo año.', 'wes', 'psi')],
      [1994, 'El artículo y la ausencia', c(1, '<cite>Physics Essays</cite> publica su experimento más citado. El 8 de diciembre se le pierde el rastro.', 'phy', 'psi')]
    ],
    secciones: [
      h('Antes de la sintergia, el cerebro a secas',
        c(1, 'En 1973 y 1974 firma estudios sobre el núcleo caudado, una estructura profunda del cerebro: qué hace en el aprendizaje de un movimiento y al integrar lo que se percibe. Uno se hizo con gatos.', 'cau', 'cor', 'per'),
        c(1, 'En 1975 participa en un estudio con ratas. Al lesionar esa estructura, su fase de sueño paradójico se alargó cerca de 248 %.', 'sue'),
        c(1, 'En 1976 publica solo una teoría sobre cómo recuperamos lo aprendido. En 1981, con E. Roy John, un artículo sobre la respuesta del cerebro al formar conceptos.', 'ret', 'evo'),
        nota('De este Grinberg se habla poco. Conviene conocerlo: quien años después midió parejas en cuartos aislados sabía usar un laboratorio.')),
      html('<!--mapa-->'),
      h('Lo que las fuentes no logran acordar',
        c(4, '<strong>Dónde se doctoró.</strong> Casi todas dicen que en Nueva York. Pero su propia bibliografía incluye una tesis doctoral en la Facultad de Medicina de la UNAM, de 1987. Pudieron ser dos doctorados; no encontramos quién lo aclare.'),
        c(4, '<strong>Cuántos libros escribió.</strong> Se lee «casi cincuenta», «más de cincuenta» y «54». Nadie ha hecho una edición crítica de su obra.'),
        c(3, 'Su hermano, el actor Ari Telch, recuerda que dormía dos o tres horas y escribía sin parar, todo a mano.', 'inf'))
    ]
  },
  {
    id: 'teoria', nombre: 'Teoría', figura: 'ojo',
    title: 'Qué es la teoría sintérgica de Jacobo Grinberg, explicada fácil',
    desc: 'La teoría sintérgica explicada en tres niveles: lattice, campo neuronal y sintergia, con un simulador para mover la red y lo que diría hoy la neurociencia.',
    h1: 'No vemos el mundo: lo tejemos',
    intro: 'La teoría sintérgica propone que el espacio es una red llena de información, que el cerebro crea un campo capaz de deformarla y que esa deformación es lo que vivimos como realidad. «Sintergia» junta síntesis y energía.',
    niveles: [
      ['Para alguien de 10 años', [
        c(2, 'Imagina una red de pescar enorme y transparente que llena todo: tu cuarto, el cielo, tu cuerpo. En cada nudo está guardada la información de todo lo demás. Está quieta y no se ve.', 'jor'),
        c(2, 'Tu cerebro hace como una piedra que cae al agua: manda ondas a la red y la arruga. Lo que tú ves, una mesa, un perro, el color rojo, es la forma de esas arrugas.', 'psi')]],
      ['Para un adulto curioso', [
        c(2, 'El espacio no está vacío. Tiene una estructura básica, la <em>lattice</em>, y en cada punto de ella está la información del conjunto.', 'jor'),
        c(2, 'La actividad de las neuronas produce pequeñas distorsiones en esa estructura. Al sumarse forman una sola distorsión enorme y compleja: el <em>campo neuronal</em>.', 'psi'),
        c(2, 'La experiencia aparece donde el campo neuronal y la red se encuentran. No recibimos una foto del exterior: participamos en hacerla.', 'psi', 'jor')]],
      ['Para quien estudia el tema', [
        c(2, 'La percepción resulta del patrón de interferencia entre los componentes del campo neuronal y los del campo cuántico. Las formas y los colores «objetivos» son producto de ese patrón. La postura es idealista, contra el realismo ingenuo.', 'psi'),
        c(2, 'Dos cerebros preparados por la meditación podrían mantener correlaciones no locales del tipo Einstein-Podolsky-Rosen. A ese efecto lo llamó <em>potencial transferido</em>, y es la parte que intentó medir.', 'psi', 'phy'),
        c(1, 'La idea se parece al orden implicado del físico David Bohm, donde el espacio es un mar de posibilidades del que se despliega el universo.', 'psi')]]
    ],
    desarma: true, simulador: true,
    secciones: [
      h('Qué diría hoy un neurocientífico',
        nota('Le daría la razón en algo importante: la percepción se construye. El cerebro completa, predice y descarta; por eso existen las ilusiones ópticas. Eso no necesita una red en el espacio. <a href="../pruebas/#ciego">Compruébalo con tu punto ciego</a>.'),
        c(1, 'En 1999 Rao y Ballard describieron un modelo de la corteza visual en el que unas áreas envían predicciones y otras devuelven solo el error.', 'rao'),
        c(1, 'En 1991 Ramachandran y Gregory mostraron que rellenar un hueco de la visión es un proceso activo del cerebro.', 'ram'),
        nota('Lo detendría en el paso siguiente. Que el cerebro construya su <em>versión</em> del mundo no implica que deforme el espacio mismo. Los campos eléctricos del cerebro existen y se miden, pero son muy débiles a unos centímetros de la cabeza.'),
        nota('Y le haría la pregunta que falta: ¿qué resultado te haría abandonar la teoría? Palabras como «campo», «holograma» o «no local» tienen un significado preciso en física, y la teoría las usa sin las ecuaciones que permitirían comprobarla.')),
      h('Con quién conversa',
        c(1, '<strong>David Bohm.</strong> La Psi Encyclopedia relaciona sus ideas con el orden implicado. Es un parecido que señalan otros. No comprobamos que Bohm lo leyera.', 'psi', 'boh'),
        c(1, '<strong>Karl Pribram.</strong> La Jornada Veracruz lo pone junto a la teoría holográfica del cerebro. También es comparación de otro.', 'jor'),
        c(1, '<strong>Einstein, Podolsky y Rosen.</strong> Esta sí es suya: puso la paradoja EPR en el título de su artículo de 1994.', 'phy', 'epr'),
        c(4, '<strong>Aldous Huxley y la filosofía advaita.</strong> Sus lectores los mencionan seguido. No hallamos un documento que diga qué tomó de ellos.')),
      h('Lo que sigue abierto',
        c(4, 'Por qué hay experiencia, en vez de solo actividad eléctrica, sigue sin respuesta. Grinberg no la resolvió. Nadie más lo ha hecho.'))
    ]
  },
  {
    id: 'laboratorio', nombre: 'Laboratorio', figura: 'cabezas',
    title: 'El potencial transferido de Jacobo Grinberg y sus réplicas',
    desc: 'Qué hizo Jacobo Grinberg en el experimento del potencial transferido, qué reportó, qué encontraron quienes intentaron repetirlo y qué fue la visión extraocular.',
    h1: 'Dos cuartos aislados y una luz en uno solo',
    intro: 'En 1994 Grinberg reportó que, al estimular con destellos a una persona, el cerebro de otra, aislada a más de catorce metros, respondía en cerca de uno de cada cuatro casos. Otros laboratorios lo intentaron, con resultados opuestos.',
    secciones: [
      h('Lo que venía de antes',
        c(1, 'En 1965 <cite>Science</cite> publicó un reporte sobre gemelos idénticos: al provocar ritmos alfa en uno, aparecían en el otro. En 1974 <cite>Nature</cite> publicó otro sobre transmisión de información con los sentidos aislados.', 'dua', 'tar'),
        c(2, 'En 1987, con J. Ramos, reportó que los patrones de correlación entre los dos hemisferios de una persona se parecían más a los de otra durante sesiones de «comunicación directa», sin hablar, verse ni tocarse. Concluyó que apoyaba la teoría sintérgica.', 'com')),
      h('Qué hizo',
        c(1, 'Trabajó con siete parejas. Meditaban juntas veinte minutos y luego cada persona entraba a una cámara de Faraday, un cuarto que bloquea señales electromagnéticas. Las cámaras estaban a más de catorce metros una de otra.', 'psi', 'phy'),
        c(1, 'Una de las dos recibía destellos de luz en momentos al azar. A las dos se les registraba la actividad eléctrica del cerebro.', 'psi', 'phy')),
      html('<figure class="traza"><canvas id="traza" height="220" role="img" aria-label="Ilustración: dos trazos. El de arriba salta con cada destello. El de abajo a veces lo acompaña y a veces no."></canvas><figcaption>Arriba, quien recibe el destello. Abajo, la otra persona. Es una ilustración: no son datos suyos.</figcaption></figure>'),
      h('Qué reportó',
        c(2, 'En cerca de uno de cada cuatro casos, la persona sin destellos mostró una actividad parecida a la de su pareja. No la encontró en quienes no habían convivido antes ni cuando no había destello.', 'psi'),
        c(1, 'Nadie recibió una imagen ni un pensamiento. No hubo indicio de que se transfiriera la experiencia, aunque los participantes sentían que la interacción se había logrado.', 'tha')),
      h('Qué pasó cuando otros lo intentaron',
        c(1, '<strong>2001, May y colegas</strong> revisaron el análisis de 1994 y argumentaron que violaba supuestos de la prueba estadística y que eso infló el efecto.', 'amb'),
        c(1, '<strong>2001, Sabell y colegas</strong> no confirmaron el efecto.', 'amb'),
        c(1, '<strong>2003 y 2004, Wackermann y colegas</strong>, en cuartos blindados, sí vieron variaciones, pero cambiaban de dirección y de lugar entre un estudio y otro, y algunas aparecían también sin estímulo. Aclararon que no era una réplica del potencial transferido.', 'wac', 'amb', 'tha'),
        c(1, '<strong>2004, Standish y colegas</strong> probaron a 60 personas y 5 dieron positivo. Regresaron cuatro parejas y una lo repitió. En un estudio previo del grupo habían sido 9 de 20 parejas. Los cuartos no eran cámaras de Faraday.', 'sta', 'tha'),
        c(1, '<strong>2004, Radin</strong> midió 13 parejas y reportó una correlación pequeña; tres parejas la mostraban por separado. En 2017 volvió a analizar los mismos datos y la mantuvo.', 'rad', 'ra2'),
        c(1, '<strong>2005, Richards y colegas</strong> lo intentaron con resonancia magnética y reportaron cambios. Solo una persona los repitió.', 'ric'),
        c(1, '<strong>2008, Ambach</strong> repitió el diseño de Wackermann con 17 parejas en otro laboratorio. Descubrió que la forma usual de tomar las muestras exageraba los efectos. Al corregirla, no quedó nada distinto del azar.', 'amb'),
        c(1, '<strong>2015, Giroldini y colegas</strong> midieron 25 parejas. Con el análisis tradicional no vieron nada en quien no recibía el estímulo. Con un algoritmo nuevo, sí.', 'gir'),
        c(1, '<strong>2019, Bilucaglia y colegas</strong> pusieron a una computadora a distinguir, en esos datos, cuándo había estímulo. Acertó el 50.74 % de las veces.', 'bil')),
      html(T.CAREO),
      h('Entonces, ¿es cierto?',
        nota('Con lo que consultamos, el efecto no está demostrado. Los resultados favorables no coinciden entre sí y el estudio que corrigió el método no lo encontró. Tampoco es un experimento tonto: la pregunta estaba bien puesta, con cuartos aislados y parejas de control. Le faltó lo que le falta a todo hallazgo grande el primer día: que otros lo repitan.'),
        nota('Dos cosas ayudan a leer la lista. Los estudios sin resultado suelen quedarse en un cajón, y los campos con muestras chicas y muchas formas de analizar producen más hallazgos falsos. <a href="../pruebas/">Puedes ver las dos trampas en el banco de pruebas</a>.'),
        c(1, 'Esos dos problemas tienen nombre y estudios propios desde 1979 y 2005.', 'ros', 'ioa'),
        html('<p class="puerta"><a class="boton" href="../experimento/">Haz tu propia versión con dos teléfonos</a></p>')),
      h('Ver sin los ojos',
        c(2, 'En 1983 publicó «Extraocular vision». Niños con los ojos vendados, guiados en ejercicios de meditación, intentaban percibir imágenes impresas pasando los dedos sobre ellas. Escribió que algunos lo lograban con un detalle parecido al de la vista normal.', 'psi'),
        nota('Las pruebas con vendas tienen un problema conocido: es muy difícil impedir que se vea por la rendija junto a la nariz. Sin controles muy estrictos, no se puede descartar. Aquí no se enseña a hacerlo, y menos con niños.'),
        c(4, 'No encontramos una réplica independiente de estos ensayos.')),
      h('Para seguir leyendo',
        c(1, 'Dos trabajos revisan qué puede decir la imagen cerebral sobre este tipo de fenómenos: Moulton y Kosslyn (2008) y Acunzo, Evrard y Rabeyron (2013).', 'mou', 'acu'))
    ]
  },
  {
    id: 'chamanes', nombre: 'Chamanes', figura: 'mano',
    title: 'Jacobo Grinberg y Pachita: los chamanes de México',
    desc: 'Quién fue Bárbara Guerrero, Pachita, qué escribió Jacobo Grinberg sobre ella y sobre los chamanes de México, y qué puede afirmarse hoy.',
    h1: 'Un científico sentado junto a una curandera',
    intro: 'En los años ochenta Grinberg recorrió México para escuchar a chamanes y curanderos. La que más lo marcó fue Bárbara Guerrero, conocida como Pachita. A sus libros sobre ellos les debe buena parte de su fama y de su descrédito.',
    secciones: [
      h('Bárbara Guerrero, Pachita',
        c(1, 'Fue una curandera y médium mexicana que realizaba lo que se llama cirugía psíquica. Grinberg siguió su trabajo durante cerca de un año y le dedicó un libro.', 'wes'),
        c(3, 'Según relataba él, ella operaba invocando a Cuauhtémoc, el tlatoani mexica.', 'inf'),
        c(2, 'Concluyó que su capacidad de sanar venía de la relación entre el campo neuronal y la red del espacio. De esa experiencia, dicen sus lectores, nació la teoría sintérgica.', 'wes'),
        c(4, 'Qué ocurría en esas sesiones. Quedaron relatos, no registros clínicos que hayamos podido consultar.'),
        nota('Sus descripciones son testimonio, no prueba médica. Ninguna cirugía psíquica sustituye a un tratamiento. Si tienes un problema de salud, ve con un médico.')),
      h('Lo que buscaba en los demás',
        c(1, 'Viajó por el país para entrevistarlos. Quería recuperar una psicología propia de México, anterior a la universidad: el primer tomo de la serie se llama <cite>Psicología autóctona mexicana</cite>.', 'psi', 'wes'),
        c(2, 'Sostuvo que los chamanes tienen cerebros de alta «neurosintergia», capaces de activar experiencias en distintos lugares del espacio y de producir materializaciones.', 'psi')),
      h('La serie, tomo por tomo',
        html('<ol class="tomos"><li>Psicología autóctona mexicana</li><li>Misticismo indígena</li><li>Pachita</li><li>La cosmovisión de los chamanes</li><li>El cerebro y los chamanes</li><li>La voz del ver</li><li>El doble</li></ol>'),
        c(1, 'Los siete tomos de <cite>Los chamanes de México</cite> salieron entre 1987 y 1990.', 'wes')),
      h('Cómo leerlo hoy',
        nota('«Chamán» es una palabra de Siberia que se le pone encima a oficios muy distintos: cada pueblo tiene los suyos, con nombre y reglas propias. Grinberg los tomó en serio cuando casi nadie en un laboratorio lo hacía. También los tradujo a su teoría, que no era la de ellos. Las dos cosas son ciertas.')),
      html(T.VOCES)
    ]
  },
  {
    id: 'biblioteca', nombre: 'Biblioteca', figura: 'libro',
    title: 'Libros de Jacobo Grinberg: lista completa y por cuál empezar',
    desc: 'Los libros de Jacobo Grinberg ordenados por año y tema, de La construcción de la realidad (1975) a El yo como idea (1994), con una guía para elegir el primero.',
    h1: 'Escribió como quien sabe que hay prisa',
    intro: 'Aquí están los títulos de Jacobo Grinberg que pudimos localizar, de 1975 a 1994. Si no has leído ninguno, contesta tres preguntas y te decimos con cuál empezar.',
    biblioteca: true
  },
  {
    id: 'ausencia', nombre: 'Ausencia', figura: 'hueco',
    title: 'Qué le pasó a Jacobo Grinberg: lo que consta de su desaparición',
    desc: 'Cronología sobria de la desaparición de Jacobo Grinberg en diciembre de 1994: qué consta, qué se cuenta y qué no se sabe. Sin culpables inventados.',
    h1: '8 de diciembre de 1994',
    intro: 'No se sabe qué le pasó a Jacobo Grinberg. La investigación se cerró sin aclararlo. Esto es lo que consta, separado de lo que se cuenta.',
    dias: [['5', 'Va al teatro con su familia. Quedan de verse el lunes 12, en su cumpleaños.'], ['8', 'Se le pierde el rastro.'], ['12', 'Cumple 48 años. La familia tenía preparada la fiesta.']],
    secciones: [
      h('Lo que siguió',
        c(1, 'Solía viajar de improviso y pasar días sin contestar el teléfono, así que al principio nadie se alarmó.', 'wes', 'wen'),
        c(3, 'En su laboratorio dijeron que ya se había ido a la India. En enero, la familia encontró su departamento vacío y recién pintado.', 'inf'),
        c(1, 'En mayo de 1995 la familia dio aviso a las autoridades. El comandante Clemente Padilla llevó la investigación.', 'wes', 'inf'),
        c(1, 'Se averiguó que había anunciado un viaje a Asia, pero no se encontró que hubiera llegado.', 'wes'),
        c(3, 'Faltaban manuscritos, discos duros y tesis completas.', 'inf'),
        c(1, 'En 1996 las autoridades cerraron el caso.', 'wes')),
      h('Las fechas tampoco cierran',
        c(4, 'Se repite que «fue visto por última vez el 8 de diciembre». El último encuentro que su familia cuenta en detalle es del día 5. No encontramos quién lo vio el 8.'),
        c(4, 'Unas fuentes dicen que iba al Tíbet; otras, que a la India.')),
      h('Las teorías',
        c(3, 'La prensa ha contado de todo: un conflicto personal, un secuestro para apropiarse de su trabajo, una fuga planeada, otro plano de existencia. Ninguna se ha probado.', 'uni', 'inf'),
        c(3, 'En 2023 corrió en redes que vivía con otra identidad. Su hermano Ari Telch lo descartó sin rodeos.', 'wes', 'wen'),
        nota('Algunas versiones señalan a personas con nombre y apellido. No encontramos que nadie haya sido condenado, así que aquí no se repiten. Tampoco decimos «murió»: no consta.')),
      h('Lo único seguro',
        nota('Detrás del misterio hay una familia que lleva más de treinta años sin respuesta. En México es una historia que comparten muchísimas más.')),
      html('<!--contador-->'),
      h('Si buscas a alguien',
        c(1, 'El Registro Nacional de Personas Desaparecidas y No Localizadas publica sus cifras y recibe reportes.', 'rnp'),
        html('<p><a href="https://cnbreportadesaparecidos.segob.gob.mx/" rel="noopener">Reportar a una persona desaparecida</a>, portal de la Comisión Nacional de Búsqueda. Está disponible todo el día. No hay que esperar 72 horas.</p>'))
    ]
  },
  {
    id: 'eco', nombre: 'Eco', figura: 'ondas',
    title: 'El legado de Jacobo Grinberg: documental, reediciones y mito',
    desc: 'Qué quedó de Jacobo Grinberg: el documental El secreto del doctor Grinberg, las reediciones de 2024, los grupos que lo estudian y la leyenda en redes.',
    h1: 'La historia siguió sin él',
    intro: 'La academia casi no lo discutió. Lo mantienen presente sus lectores, un documental de 2020, las reediciones que empezaron en 2024 y una leyenda que crece sola en internet.',
    secciones: [
      h('En pantalla y en librerías',
        c(1, '<cite>El secreto del doctor Grinberg</cite> (2020), documental de Ida Cuéllar, reúne a familiares, colegas y al investigador del caso.', 'uni', 'inf'),
        c(1, 'Desde 2024 Penguin Random House reedita su obra. Libros que solo circulaban en copias volvieron a las librerías.', 'wes', 'prh'),
        c(1, 'La serie <cite>Undone</cite> usa una versión ficticia de su desaparición.', 'wen')),
      h('En la academia',
        c(1, 'Sus ideas recibieron poca atención académica, en México y fuera. No existe una edición crítica y anotada de sus libros principales.', 'psi'),
        c(1, 'El INPEC ya no existe. Exalumnos y colegas han buscado revivirlo, y otros grupos estudian su obra.', 'psi')),
      h('Por qué sigue importando',
        nota('Se puede no creer una palabra de la lattice y aun así deberle algo. Llevó una pregunta enorme a un laboratorio mexicano, le puso cables y publicó el resultado para que otros lo revisaran. Lo revisaron. Así se supone que funciona.')),
      html(`<section class="heredada" aria-labelledby="hq"><h2 id="hq">La pregunta heredada</h2><p>Él tenía doce años cuando encontró la suya. ¿Cuál es la tuya sobre la mente?</p><form id="pregunta"><label for="preg">Tu pregunta</label><textarea id="preg" maxlength="140" rows="3" placeholder="¿Por qué…?"></textarea><p class="ayuda" id="cuenta">Se queda en tu teléfono. Nadie más la ve.</p><button class="boton" type="submit">Tejer mi tarjeta</button></form><div id="tarjeta" hidden><canvas width="1080" height="1350" role="img" aria-label="Tarjeta con tu pregunta tejida sobre 48 hilos"></canvas><a class="boton" download="mi-pregunta.png">Bajar la imagen</a></div></section>`)
    ]
  }
];

export const EXTRAS = [
  {
    id: 'experimento', nombre: 'Experimento', figura: 'dos',
    title: 'Experimento de telepatía con dos teléfonos, con estadística real',
    desc: 'Una versión casera del potencial transferido de Jacobo Grinberg: dos personas, dos teléfonos, 40 intervalos y la probabilidad exacta de tu resultado. Sin registro.',
    h1: 'Dos personas, dos teléfonos, cuarenta oportunidades',
    intro: 'Una persona ve figuras que aparecen al azar. La otra, en otro cuarto, dice cuándo cree que hay una. Dura cinco minutos y medio. Al final sabrán cuántas acertaron y qué tan raro es.',
    experimento: true
  },
  {
    id: 'glosario', nombre: 'Glosario', figura: 'LATTICE',
    title: 'Glosario de la teoría sintérgica de Jacobo Grinberg',
    desc: 'Lattice, sintergia, campo neuronal, potencial transferido, cámara de Faraday y otros términos de Jacobo Grinberg, en palabras sencillas.',
    h1: 'Sus palabras, en las nuestras', intro: 'Grinberg inventó términos y tomó otros de la física. Aquí van en español llano.',
    glosario: true
  },
  {
    id: 'aula', nombre: 'Aula', figura: 'AULA',
    title: 'Jacobo Grinberg en clase: tres actividades para prepa',
    desc: 'Tres actividades de 50 minutos para preparatoria a partir de Jacobo Grinberg: percepción, azar y cómo evaluar una afirmación extraordinaria. Se imprimen.',
    h1: 'Tres clases con una historia que nadie se duerme', intro: 'Actividades de unos 50 minutos para preparatoria. No piden creer ni descreer: piden pensar. Esta página se imprime limpia.',
    secciones: [
      h('1. Lo que el ojo inventa',
        html('<p><strong>Necesitan:</strong> una hoja, un lápiz.</p><ol><li>Dibujen una cruz y, a unos siete centímetros a la derecha, un punto grueso.</li><li>Tapen el ojo izquierdo y miren la cruz con el derecho. Acerquen la hoja despacio.</li><li>En algún momento el punto desaparece: cayó en el punto ciego, donde el nervio óptico sale del ojo.</li><li>Pregunta: ¿por qué nunca ven un hueco? ¿Quién lo rellena?</li></ol><p><strong>Para discutir:</strong> eso muestra que la percepción se construye. ¿Alcanza para decir que la realidad también?</p>')),
      h('2. Veinte parejas que adivinan',
        html('<p><strong>Necesitan:</strong> una moneda por pareja.</p><ol><li>Una persona lanza 20 veces y anota. La otra, de espaldas, dice cara o cruz.</li><li>Cada pareja cuenta sus aciertos. Hagan la gráfica en el pizarrón.</li><li>Busquen a la mejor pareja. ¿Tiene un don?</li><li>Que esa pareja lo repita frente al grupo.</li></ol><p><strong>Para discutir:</strong> en un grupo siempre hay una mejor pareja. ¿Qué diferencia hay entre encontrar un buen resultado y predecirlo? Después abran <a href="../experimento/">el experimento</a>.</p>')),
      h('3. El juicio al potencial transferido',
        html('<p><strong>Necesitan:</strong> la sala <a href="../laboratorio/">Laboratorio</a>.</p><ol><li>Tres equipos: quienes defienden, quienes dudan y un jurado.</li><li>Solo se admite lo que esté marcado «Consta».</li><li>El jurado no vota si es verdad. Decide qué experimento haría falta para saberlo.</li></ol><p><strong>Para discutir:</strong> ¿qué resultado haría cambiar de opinión a cada equipo? Si la respuesta es «ninguno», ya no están discutiendo ciencia.</p>'))
    ]
  },
  {
    id: 'contacto', nombre: 'Contacto', figura: 'CARTA',
    title: 'Contacto: dudas y correcciones del sitio de Jacobo Grinberg',
    desc: 'Escribe al sitio sobre Jacobo Grinberg: dudas, correcciones, familia, escuelas y permisos de fotos. El correo se arma solo y tú lo envías.',
    h1: 'Escríbenos y el correo se teje solo', intro: 'Elige de qué se trata, llena lo que sepas y se abre tu correo con el mensaje listo. Nada se envía hasta que tú lo mandes.',
    contacto: true
  },
  {
    id: 'pruebas', nombre: 'Banco de pruebas', figura: 'PRUEBA', grupo: 'usa',
    title: 'Banco de pruebas: seis trampas de la ciencia para tocar',
    desc: 'Arma una jaula de Faraday, encuentra el error en cuatro experimentos, simula mil laboratorios y halla tu punto ciego. Seis pruebas a partir de Jacobo Grinberg.',
    h1: 'Aprende a engañarte, para que cueste más', intro: 'Seis piezas para tocar. Cada una enseña una forma en que un experimento honesto puede dar un resultado falso, o una forma en que tu cerebro inventa.',
    pruebas: true
  },
  {
    id: 'tapiz', nombre: 'Tu tapiz', figura: 'TAPIZ', grupo: 'usa',
    title: 'Tu tapiz: la tela que tejes al leer sobre Jacobo Grinberg',
    desc: 'Cada sala que lees sobre Jacobo Grinberg teje una muestra distinta según tu ritmo. Aquí se juntan las ocho. Se descarga y nunca sale de tu teléfono.',
    h1: 'Lo que tejiste mientras leías', intro: 'Cada sala deja una muestra. El dibujo depende de dónde te detuviste y qué datos revisaste, así que nadie más tiene la tuya.',
    tapiz: true
  },
  {
    id: 'en-corto', nombre: 'En corto', figura: 'CORTO', grupo: 'usa',
    title: 'Jacobo Grinberg en corto: su historia en dos minutos',
    desc: 'La vida de Jacobo Grinberg, su teoría sintérgica, el experimento de 1994 y su desaparición, contados en tres tamaños según el tiempo que tengas.',
    h1: '¿Cuánto tiempo tienes?', intro: 'La misma historia en tres tamaños. Cada uno se escribió aparte y se entiende solo.',
    encorto: true
  },
  {
    id: 'imprimir', nombre: 'Para imprimir', figura: 'PAPEL', grupo: 'usa',
    title: 'Fanzine y carteles sobre Jacobo Grinberg para imprimir gratis',
    desc: 'Un fanzine de ocho páginas en una sola hoja carta y tres carteles para el salón: percepción, azar y evidencia. Se imprimen gratis y se regalan.',
    h1: 'Una hoja, ocho páginas, un regalo', intro: 'Un fanzine que se dobla y tres carteles para el salón. Todo en tamaño carta y en blanco y negro.',
    imprimir: true
  },
  {
    id: 'familia', nombre: 'Carta a la familia', figura: 'hueco',
    title: 'Carta a la familia de Jacobo Grinberg',
    desc: 'Qué publica este sitio sobre Jacobo Grinberg, qué decidió no publicar y cómo puede su familia pedir que se corrija o se retire algo.',
    h1: 'Esta página es para ustedes', intro: 'Si llegaste por curiosidad, también puedes leerla. Dice qué contamos, qué callamos y por qué.',
    familia: true
  },
  {
    id: 'fuentes', nombre: 'Fuentes', figura: 'FUENTES',
    title: 'Fuentes del sitio sobre Jacobo Grinberg y qué falta verificar',
    desc: 'De dónde sale cada dato de este sitio sobre Jacobo Grinberg, qué tanto confiar en cada fuente, qué falta comprobar y cómo pedir una corrección.',
    h1: 'De dónde sale cada cosa', intro: 'Consultadas el 26 de diciembre de 2026. Las que dicen «de primera mano» son sus artículos, los de quienes lo pusieron a prueba o registros oficiales. Donde solo leímos el resumen o la ficha, lo decimos.',
    fuentes: true
  }
];

export const GLOSARIO = [
  ['Lattice', 'La red que, según Grinberg, forma el espacio. Cada punto contiene información de todo lo demás. En física la palabra también existe y significa algo más modesto: un arreglo regular de puntos.', 2, ['jor']],
  ['Sintergia', 'Palabra suya: síntesis más energía. Nombra qué tan integrada está la información en un punto del espacio o en un cerebro.', 2, ['psi']],
  ['Campo neuronal', 'La distorsión que producen en la lattice todas las neuronas activas, sumadas en una sola forma.', 2, ['psi', 'jor']],
  ['Potencial evocado', 'El cambio en la actividad eléctrica del cerebro que aparece después de un estímulo, como un destello o un sonido. Es una medida común en neurología.', 1, ['tha']],
  ['Potencial transferido', 'El nombre que dio a una actividad parecida a un potencial evocado en alguien que no recibió el estímulo. No está demostrado.', 2, ['psi', 'amb']],
  ['Cámara de Faraday', 'Un cuarto o jaula de metal que bloquea campos electromagnéticos externos.', 1, ['tha']],
  ['EEG', 'Electroencefalograma: el registro de la actividad eléctrica del cerebro con electrodos sobre el cuero cabelludo.', 1, ['amb']],
  ['Paradoja EPR', 'Argumento de Einstein, Podolsky y Rosen, de 1935: si la mecánica cuántica es completa, debe haber correlaciones entre partículas distantes. Que existan entre partículas no implica que existan entre cerebros.', 1, ['epr', 'psi']],
  ['Visión extraocular', 'La supuesta capacidad de percibir imágenes sin usar los ojos.', 2, ['psi']],
  ['INPEC', 'Instituto Nacional para el Estudio de la Conciencia. Lo fundó en 1987. Ya no existe.', 1, ['psi', 'wes']]
];

export const CORREO = 'tacosdonjorgeavenida112@gmail.com';
// clave: [botón, asunto, [[etiqueta del correo, pregunta del formulario, renglones]]]
export const CARTAS = {
  duda: ['Tengo una duda', 'Duda', [['PREGUNTA', '¿Qué quieres saber?', 4], ['YA BUSQUE EN', '¿Dónde ya buscaste?', 2]]],
  correccion: ['Encontré un error', 'Corrección', [['DICE', '¿Qué dice el sitio?', 3], ['DEBERIA DECIR', '¿Qué debería decir?', 3], ['FUENTE', '¿Dónde se comprueba? Libro y página, enlace o testimonio', 2]]],
  familia: ['Soy de su familia o lo conocí', 'PRIORIDAD: familia o cercanos', [['RELACION', '¿Cuál es tu relación con él?', 2], ['MENSAJE', '¿Qué quieres decirnos, corregir o retirar?', 5]]],
  escuela: ['Soy docente', 'Escuela', [['ESCUELA Y GRADO', '¿En qué escuela y grado das clase?', 2], ['ACTIVIDAD', '¿Qué actividad vas a usar o qué te falta?', 4]]],
  material: ['Tengo una foto o un documento', 'Material', [['QUE ES', '¿Qué es y de qué año?', 3], ['DE QUIEN ES', '¿Quién lo hizo y quién tiene los derechos?', 2], ['PERMISO', '¿Autorizas que se publique aquí? ¿Con qué crédito?', 2]]]
};

// título, año, editorial, tema, [nota], [se consigue hoy: 1]
export const TEMAS = { cerebro: 'Cerebro y aprendizaje', conciencia: 'Conciencia y teoría', chamanes: 'Chamanes', interior: 'Meditación y búsqueda' };
export const LIBROS = [
  ['La construcción de la realidad', 1975, 'Trillas', 'conciencia', 'Su primer planteamiento del tema: lo real como algo que se arma.'],
  ['La experiencia interna', 1975, 'Trillas', 'conciencia'],
  ['Las creaciones de la existencia', 1976, 'Trillas', 'conciencia'],
  ['El vehículo de las transformaciones', 1976, 'Trillas', 'conciencia'],
  ['Más allá de los lenguajes', 1976, 'Trillas', 'conciencia'],
  ['Psicofisiología del aprendizaje', 1976, 'Trillas', 'cerebro'],
  ['Nuevos principios de psicología fisiológica', 1976, 'Trillas', 'cerebro', 'Un libro de texto. Muestra al investigador de formación clásica.'],
  ['El despertar de la conciencia', 1978, 'Trillas', 'conciencia', 'Primer tomo de su Psicofisiología de la conciencia.'],
  ['Los fundamentos de la experiencia', 1978, 'Trillas', 'conciencia'],
  ['El cerebro consciente', 1979, 'Trillas', 'conciencia', 'Segundo tomo de Psicofisiología de la conciencia. Según Wikipedia, se tradujo a siete idiomas.'],
  ['Bases psicofisiológicas de la memoria y el aprendizaje I', 1979, 'Trillas', 'cerebro', 'Fase de la memoria.'],
  ['Bases psicofisiológicas de la memoria y el aprendizaje II', 1979, 'Trillas', 'cerebro', 'La localización de la memoria.'],
  ['Bases psicofisiológicas de la memoria y el aprendizaje III', 1980, 'Trillas', 'cerebro', 'Naturaleza de la memoria.'],
  ['Bases psicofisiológicas de la percepción visual I', 1981, 'Trillas', 'cerebro', 'Estructuras subcorticales.'],
  ['El espacio y la conciencia', 1981, 'Trillas', 'conciencia', 'Tercer tomo de Psicofisiología de la conciencia.'],
  ['Las manifestaciones del ser I: Pachita', 1981, 'Edamex', 'chamanes', 'Su primer libro sobre Bárbara Guerrero.'],
  ['Las manifestaciones del ser II: Cuauhtemoctzin', 1982, 'Edamex', 'chamanes'],
  ['La luz angelmática', 1983, 'Edamex', 'interior'],
  ['En busca del ser', 1987, 'INPEC', 'interior'],
  ['Meditación autoalusiva', 1987, 'INPEC', 'interior'],
  ['Retorno a la luz', 1987, 'SEP', 'interior'],
  ['Los chamanes de México I: Psicología autóctona mexicana', 1987, 'Alpa Corral', 'chamanes'],
  ['Los chamanes de México II: Misticismo indígena', 1987, 'Alpa Corral', 'chamanes', '', 1],
  ['La expansión del presente', 1988, 'INPEC', 'conciencia'],
  ['Creation of Experience', 1988, 'INPEC', 'conciencia', 'En inglés.'],
  ['Psicofisiología del poder', 1988, 'INPEC', 'conciencia'],
  ['Cantos de ignorancia iluminada', 1988, 'INPEC', 'interior'],
  ['Los chamanes de México IV: La cosmovisión de los chamanes', 1988, 'INPEC', 'chamanes', '', 1],
  ['Los chamanes de México III: Pachita', 1989, 'INPEC', 'chamanes', 'El relato de su tiempo junto a la curandera. Es el más narrativo de la serie.', 1],
  ['Los chamanes de México V: El cerebro y los chamanes', 1989, 'INPEC', 'chamanes', 'Donde intenta explicar con su teoría lo que vio. Otra fuente lo fecha en 1990.', 1],
  ['Los chamanes de México VI: La voz del ver', 1989, 'INPEC', 'chamanes'],
  ['Los chamanes de México VII: El doble', 1990, 'INPEC', 'chamanes', '', 1],
  ['La creación de la experiencia', 1990, 'Los Libros del Comienzo', 'conciencia'],
  ['Técnicas de meditación trascendente', 1990, 'Heptada', 'interior'],
  ['La conquista del templo', 1990, 'Heptada', 'interior'],
  ['La teoría sintérgica', 1991, 'INPEC', 'conciencia', 'La exposición de la teoría en su forma madura.', 1],
  ['La batalla por el templo', 1991, 'INPEC', 'interior'],
  ['La meditación', 1991, 'INPEC', 'interior'],
  ['Fluir en el sin yo', 1991, 'INPEC', 'interior'],
  ['La fuerza vital del cielo anterior', 1991, 'INPEC', 'interior'],
  ['El prototipo', 1991, 'INPEC', 'interior'],
  ['Rencontre avec les chamans du Mexique', 1994, 'Le Mail', 'chamanes', 'En francés.'],
  ['El sabor de la iluminación', 1994, 'Sirio', 'interior'],
  ['El yo como idea', 1994, 'INPEC-UNAM', 'conciencia', 'Del año de su desaparición.']
];

export const { BITACORA, FICHAS, REEDICION, RUTAS, PARTES, NUDOS, LUGARES, PERSONAL, FAMILIA, VOZ } = T;
