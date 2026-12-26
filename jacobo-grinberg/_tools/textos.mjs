// Textos largos y piezas de datos.mjs. Las mismas reglas: nada sin fuente y nada inventado.
const doi = d => 'https://doi.org/' + d;
// t cita · u enlace · n qué se leyó · s nombre corto · p primaria (él, sus críticos o un registro oficial)
const art = (s, t, d, n) => ({ s, t, u: doi(d), n, p: 1 });
const ficha = 'Se comprobó la ficha en Crossref. No se leyó el texto.', resumen = 'Se leyó el resumen en PubMed, no el artículo completo.';
export const FUENTES2 = {
  cau: art('Physiology & Behavior 1973a', 'Prado-Alcalá, R. A., Grinberg-Zylberbaum, J., Álvarez-Leefmans, J. y Brust-Carmona, H. «Suppression of motor conditioning by the injection of 3 M KCl in the caudate nuclei of cats», Physiology & Behavior 10(1), 59-64, 1973', '10.1016/0031-9384(73)90086-3', ficha),
  cor: art('Physiology & Behavior 1973b', 'Grinberg-Zylberbaum, J., Prado-Alcalá, R. y Brust-Carmona, H. «Correlation of evoked potentials in the caudate nucleus and conditioned motor responses», Physiology & Behavior 10(6), 1005-1009, 1973', '10.1016/0031-9384(73)90180-7', ficha),
  per: art('Physiology & Behavior 1974', 'Grinberg-Zylberbaum, J. y otros. «Caudate nucleus stimulation impairs the processes of perceptual integration», Physiology & Behavior 12(6), 913-918, 1974', '10.1016/0031-9384(74)90137-1', ficha),
  sue: art('Physiology & Behavior 1975', 'Corsi-Cabrera, M., Grinberg-Zylberbaum, J. y Arditti, L. S. «Caudate nucleus lesion selectively increases paradoxical sleep episodes in the rat», Physiology & Behavior 14(1), 7-11, 1975', '10.1016/0031-9384(75)90133-x', resumen),
  ret: art('J. of Theoretical Biology 1976', 'Grinberg-Zylberbaum, J. «The retrieval of learned information: a neurophysiological convergence-divergence theory», Journal of Theoretical Biology 56(1), 95-110, 1976', '10.1016/s0022-5193(76)80047-1', ficha),
  evo: art('Physiology & Behavior 1981', 'Grinberg-Zylberbaum, J. y John, E. R. «Evoked potentials and concept formation in man», Physiology & Behavior 27(4), 749-751, 1981', '10.1016/0031-9384(81)90252-3', ficha),
  con: art('Teoría sintérgica 1981', 'Grinberg-Zylberbaum, J. «The transformation of neuronal activity into conscious experience: the syntergic theory», Journal of Social and Biological Structures 4, 201-210, 1981', '10.1016/s0140-1750(81)80036-x', ficha),
  com: art('Int. J. of Neuroscience 1987', 'Grinberg-Zylberbaum, J. y Ramos, J. «Patterns of interhemispheric correlation during human communication», International Journal of Neuroscience 36(1-2), 41-53, 1987', '10.3109/00207458709002138', resumen),
  dua: art('Duane 1965', 'Duane, T. D. y Behrendt, T. «Extrasensory electroencephalographic induction between identical twins», Science 150(3694), 367, 1965', '10.1126/science.150.3694.367', resumen),
  tar: art('Targ 1974', 'Targ, R. y Puthoff, H. «Information transmission under conditions of sensory shielding», Nature 251, 602-607, 1974', '10.1038/251602a0', ficha),
  wac: art('Wackermann 2003', 'Wackermann, J., Seiter, C., Keibel, H. y Walach, H. «Correlations between brain electrical activities of two spatially separated human subjects», Neuroscience Letters 336(1), 60-64, 2003', '10.1016/s0304-3940(02)01248-x', resumen),
  sta: art('Standish 2004', 'Standish, L. J., Kozak, L., Johnson, L. C. y Richards, T. «Electroencephalographic evidence of correlated event-related signals between the brains of spatially and sensory isolated human subjects», Journal of Alternative and Complementary Medicine 10(2), 307-314, 2004', '10.1089/107555304323062293', resumen),
  rad: art('Radin 2004', 'Radin, D. I. «Event-related electroencephalographic correlations between isolated human subjects», Journal of Alternative and Complementary Medicine 10(2), 315-323, 2004', '10.1089/107555304323062301', resumen),
  ric: art('Richards 2005', 'Richards, T. L., Kozak, L., Johnson, L. C. y Standish, L. J. «Replicable functional magnetic resonance imaging evidence of correlated brain signals between physically and sensory isolated subjects», Journal of Alternative and Complementary Medicine 11(6), 955-963, 2005', '10.1089/acm.2005.11.955', resumen),
  mou: art('Moulton 2008', 'Moulton, S. T. y Kosslyn, S. M. «Using neuroimaging to resolve the psi debate», Journal of Cognitive Neuroscience 20(1), 182-192, 2008', '10.1162/jocn.2008.20009', ficha),
  acu: art('Acunzo 2013', 'Acunzo, D. J., Evrard, R. y Rabeyron, T. «Anomalous experiences, psi and functional neuroimaging», Frontiers in Human Neuroscience 7, 893, 2013', '10.3389/fnhum.2013.00893', ficha),
  gir: art('Giroldini 2015', 'Giroldini, W. y otros. «EEG correlates of social interaction at distance», F1000Research 4, 457, 2015', '10.12688/f1000research.6755.3', resumen),
  ra2: art('Radin 2017', 'Radin, D. «Electrocortical correlations between pairs of isolated people: a reanalysis», F1000Research 6, 676, 2017', '10.12688/f1000research.11537.1', resumen),
  bil: art('Bilucaglia 2019', 'Bilucaglia, M. y otros. «EEG correlation at a distance: a re-analysis of two studies using a machine learning approach», F1000Research 8, 43, 2019', '10.12688/f1000research.17613.2', resumen),
  epr: art('Einstein 1935', 'Einstein, A., Podolsky, B. y Rosen, N. «Can quantum-mechanical description of physical reality be considered complete?», Physical Review 47, 777-780, 1935', '10.1103/physrev.47.777', ficha),
  boh: art('Bohm 1980', 'Bohm, D. Wholeness and the Implicate Order, 1980. Ficha de la edición de Routledge, 2005', '10.4324/9780203995150', ficha),
  ros: art('Rosenthal 1979', 'Rosenthal, R. «The file drawer problem and tolerance for null results», Psychological Bulletin 86(3), 638-641, 1979', '10.1037/0033-2909.86.3.638', ficha),
  ram: art('Ramachandran 1991', 'Ramachandran, V. S. y Gregory, R. L. «Perceptual filling in of artificially induced scotomas in human vision», Nature 350, 699-702, 1991', '10.1038/350699a0', resumen),
  rao: art('Rao 1999', 'Rao, R. P. y Ballard, D. H. «Predictive coding in the visual cortex», Nature Neuroscience 2(1), 79-87, 1999', '10.1038/4580', resumen),
  ioa: art('Ioannidis 2005', 'Ioannidis, J. P. A. «Why most published research findings are false», PLoS Medicine 2(8), e124, 2005', '10.1371/journal.pmed.0020124', resumen),
  rnp: { s: 'Registro Nacional', p: 1, t: 'Registro Nacional de Personas Desaparecidas y No Localizadas, versión estadística, Comisión Nacional de Búsqueda', u: 'https://versionpublicarnpdno.segob.gob.mx/', n: 'Se leyó la presentación del registro oficial. Los datos cambian a diario.' },
  ola: { s: 'Open Library', t: 'Open Library, fichas de los libros de Jacobo Grinberg', u: 'https://openlibrary.org/search?author=Jacobo+Grinberg-Zylberbaum', n: 'Consultada para las páginas y los ISBN. La llenan voluntarios y bibliotecas.' }
};

export const BITACORA = [
  ['26 de diciembre de 2026', 'Seis páginas nuevas y más del triple de fuentes', 'Se sumaron 27 fuentes; 25 son artículos o libros con ficha comprobada. Se añadieron su estudio de 1987 y cuatro réplicas que faltaban.'],
  ['26 de diciembre de 2026', 'Se precisó el estudio de 2004', 'Decía solo «a favor». Ahora dice cuántas personas dieron positivo y cuántas parejas lo repitieron. Prueba: el resumen de Standish y colegas.'],
  ['26 de diciembre de 2026', 'Páginas e ISBN de los libros', 'Se tomaron de Open Library. Los tomos sin dato aparecen sin teñir.'],
  ['26 de diciembre de 2026', 'Contacto por correo', 'Las correcciones ya tienen su propio correo y un folio por afirmación.']
];

// páginas, ISBN, ficha de Open Library
export const FICHAS = {
  'La construcción de la realidad': [112, '', 'OL4710578W'], 'La experiencia interna': [112, '', 'OL4710579W'], 'El vehículo de las transformaciones': [99, '', 'OL4710577W'],
  'Más allá de los lenguajes': [151, '', 'OL4710582W'], 'Nuevos principios de psicología fisiológica': [188, '', 'OL4710583W'], 'El despertar de la conciencia': [282, '', 'OL4710576W'],
  'Los fundamentos de la experiencia': [176, '', 'OL4710581W'], 'El cerebro consciente': [163, '968240777X', 'OL4710575W'], 'Las manifestaciones del ser I: Pachita': [187, '968409082X', 'OL4710584W'],
  'Las manifestaciones del ser II: Cuauhtemoctzin': [141, '9789684091436', 'OL4710574W'], 'Retorno a la luz': [190, '9789682915932', 'OL38850802W'],
  'Los chamanes de México IV: La cosmovisión de los chamanes': [337, '', 'OL38851719W'], 'Los chamanes de México VI: La voz del ver': [205, '', 'OL38825032W'],
  'Rencontre avec les chamans du Mexique': [326, '2903951381', 'OL9182297W'], 'La conquista del templo': [0, '9788478920129', 'OL27309179W']
};
// reediciones de Penguin Random House con ficha en Open Library
export const REEDICION = {
  'La batalla por el templo': ['9786073848336', 2025], 'La construcción de la realidad': ['9786073848343', 2025], 'Los chamanes de México VI: La voz del ver': ['9786073877459', 2026],
  'Los chamanes de México IV: La cosmovisión de los chamanes': ['9786073874274', 2026], 'Los chamanes de México II: Misticismo indígena': ['9786073874298', 2026], 'La teoría sintérgica': ['9786073842471', 0]
};

export const RUTAS = [
  ['Si te trajo la curiosidad', [['Los chamanes de México III: Pachita', 'Empieza por la historia.'], ['La teoría sintérgica', 'Luego, cómo se la explicó.'], ['El yo como idea', 'Y dónde estaba en 1994.']]],
  ['Si no le crees nada', [['Nuevos principios de psicología fisiológica', 'Conoce al investigador que nadie discute.'], ['El cerebro consciente', 'Mira dónde empieza a separarse.'], ['La teoría sintérgica', 'Y júzgala en su versión más completa.']]],
  ['Si estudias psicología', [['Psicofisiología del aprendizaje', 'El laboratorio.'], ['El espacio y la conciencia', 'El puente, del mismo año que su artículo sintérgico.'], ['La creación de la experiencia', 'La pregunta de fondo.']]],
  ['Si meditas', [['Meditación autoalusiva', 'Su propuesta propia.'], ['La meditación', 'El título más directo.'], ['Fluir en el sin yo', 'El extremo de la búsqueda.']]]
];

export const PARTES = [
  ['La percepción resulta', 'Lo que ves, oyes y sientes no está listo afuera. Es el final de un proceso.'],
  ['del patrón de interferencia', 'Tira dos piedras a un estanque. Donde sus ondas se cruzan nace un dibujo que ninguna hizo sola.'],
  ['entre el campo neuronal', 'La primera piedra: la suma de lo que hacen tus neuronas, según él.'],
  ['y el campo cuántico.', 'La segunda: el espacio mismo, que él imaginaba lleno de información. Aquí la física pide ecuaciones que la teoría no da.']
];

// nudos del glosario: cada par, una frase
export const NUDOS = [
  ['Lattice', 'Campo neuronal', 'El campo neuronal es, para él, lo que arruga la lattice.'],
  ['Lattice', 'Sintergia', 'La sintergia mide qué tan integrada está la información en cada punto de la lattice.'],
  ['Campo neuronal', 'EEG', 'Del campo neuronal no hay medición directa. El EEG capta la electricidad del cerebro, que es otra cosa.'],
  ['Campo neuronal', 'Potencial transferido', 'Si dos campos neuronales se tocan, decía, uno puede reflejar lo que le pasa al otro.'],
  ['Potencial evocado', 'EEG', 'El potencial evocado se encuentra promediando muchos trozos de EEG.'],
  ['Potencial evocado', 'Potencial transferido', 'El transferido sería un evocado que aparece en quien no recibió el estímulo.'],
  ['Potencial transferido', 'Cámara de Faraday', 'Las cámaras servían para descartar que una señal común pasara de un cuarto al otro.'],
  ['Potencial transferido', 'Paradoja EPR', 'Tomó de la física la idea de correlación a distancia y la puso en el título del artículo.'],
  ['Potencial transferido', 'Sintergia', 'Esperaba el efecto en parejas que meditaban juntas, con mayor sintergia.'],
  ['Visión extraocular', 'Lattice', 'Si la información está en toda la red, razonaba, los ojos no serían la única puerta.'],
  ['INPEC', 'Potencial transferido', 'El INPEC, que él fundó en 1987, fue la casa de su investigación sobre la conciencia.']
];

const fila = (t, ...c) => `<tr><th scope="row">${t}</th>${c.map(x => `<td>${x}</td>`).join('')}</tr>`;
export const CAREO = `<section class="careo" aria-labelledby="careo-t"><h2 id="careo-t">El mismo hecho, contado por tres</h2><p>Es nuestro resumen de cada postura. No son citas textuales.</p><div class="mesa" tabindex="0" role="region" aria-labelledby="careo-t"><table><thead><tr><td></td><th scope="col">Él</th><th scope="col">Quien lo apoya</th><th scope="col">Quien lo pone a prueba</th></tr></thead><tbody>
${fila('Quién habla', 'Jacobo Grinberg y su equipo, 1994', 'Fred Thaheld, 2005', 'Wolfgang Ambach, 2008')}
${fila('Qué vio', 'Uno de cada cuatro cerebros sin estímulo respondió como el de su pareja.', 'Un efecto que otros dos grupos volvieron a encontrar.', 'Diecisiete parejas en las que, al corregir el método, no quedó nada distinto del azar.')}
${fila('Cómo lo explica', 'Dos cerebros que meditan juntos comparten la red del espacio.', 'Quizá todos los seres vivos están entrelazados.', 'La forma usual de tomar las muestras exagera las diferencias.')}
${fila('Dónde cojea', 'No dijo qué resultado lo haría cambiar de idea, hasta donde pudimos leer.', 'También reconoce que uno de esos grupos no usó cámaras de Faraday.', 'Un resultado negativo tampoco prueba que el efecto sea imposible.')}
</tbody></table></div><p class="ayuda">Sale de <a href="../fuentes/#psi">Psi Encyclopedia</a>, <a href="../fuentes/#tha">Thaheld 2005</a> y <a href="../fuentes/#amb">Ambach 2008</a>.</p></section>`;

export const LUGARES = [['Ciudad de México', 19.43, -99.13, 'Nace en 1946. Aquí funda sus laboratorios y el INPEC.'], ['Israel', 32.5, 35.4, '1963. Un año en un kibutz, y Safed.'], ['Nueva York', 40.71, -74.01, '1970. Estudia el cerebro con E. Roy John.'], ['Amatlán', 18.98, -99.03, 'Tenía aquí una propiedad. La investigación pasó por ella.']];

export const PERSONAL = {
  corto: ['La historia corta', [
    'Jacobo Grinberg Zylberbaum nació en la Ciudad de México el 12 de diciembre de 1946. Cuando tenía unos doce años, un tumor cerebral mató a su madre. Quiso entender la mente, y no se detuvo.',
    'Estudió psicología en la UNAM y psicofisiología en Nueva York. Volvió a México, fundó laboratorios y publicó en revistas científicas sobre aprendizaje, sueño y percepción. Con los años su pregunta creció: ¿cómo se vuelve experiencia la electricidad de las neuronas?',
    'Su respuesta fue la teoría sintérgica. Dice que el espacio es una red llena de información, que el cerebro la deforma y que esa deformación es el mundo que vivimos. La idea nunca se comprobó. Que la percepción se construye, en cambio, lo aceptaría hoy casi cualquier neurocientífico.',
    'También se sentó junto a curanderos, sobre todo junto a Bárbara Guerrero, Pachita, y escribió lo que vio. Eso le dio lectores y le quitó colegas.',
    'En 1994 publicó su experimento más citado: dos personas aisladas y una luz en un solo cuarto. Reportó que a veces el cerebro de la otra persona respondía. Unos grupos dijeron encontrar algo parecido. El estudio que corrigió el método no encontró nada.',
    'Ese mismo diciembre, a cuatro días de cumplir 48 años, se le perdió el rastro. El caso se cerró en 1996 sin explicación. Hay muchas teorías y ninguna prueba. Lo que queda son sus libros, una familia sin respuesta y una pregunta que sigue abierta.']],
  medio: ['La historia con calma', [
    ['Un niño y una pregunta', 'Hay quien elige su tema de estudio en la universidad. A Jacobo Grinberg lo eligió a los doce años, cuando un tumor cerebral mató a su madre. La mente de alguien a quien quería se apagó por una falla en un órgano. Desde entonces quiso saber qué une a las dos cosas.', 'Venía de una familia judía de origen europeo, asentada en la Ciudad de México. A los dieciséis o diecisiete años pasó un año en Israel, en un kibutz, donde conoció a Lizette Arditti, su primera esposa, y se asomó a la cábala en Safed. Al volver estudió psicología en la UNAM.'],
    ['El investigador que nadie discute', 'En 1970 viajó a Nueva York para trabajar en el laboratorio de E. Roy John. Se conoce poco esta parte, y es la más sólida. Entre 1973 y 1975 firmó, con otros investigadores, estudios sobre el núcleo caudado, una estructura profunda del cerebro: qué papel tiene en el aprendizaje, en la percepción y en el sueño. En 1976 publicó solo, en el <cite>Journal of Theoretical Biology</cite>, una teoría sobre cómo recuperamos lo aprendido.', 'Mientras tanto, Trillas sacaba sus libros a un ritmo de dos o tres por año. Algunos eran de texto. Otros ya traían en el título la pregunta grande: <cite>La construcción de la realidad</cite>, <cite>El despertar de la conciencia</cite>, <cite>El cerebro consciente</cite>.'],
    ['La red', 'En 1981 le puso nombre a su respuesta en un artículo: la teoría sintérgica. Imagina el espacio como una red en la que cada nudo guarda información de toda la red. La llamó <em>lattice</em>. Un cerebro activo la arruga, como una piedra arruga el agua. Lo que llamamos realidad sería la forma de esas arrugas.', 'La primera mitad de la idea envejeció bien. La neurociencia de hoy describe un cerebro que completa, predice y corrige, y no una cámara. La segunda mitad es otra cosa. Que el cerebro construya su versión del mundo no quiere decir que deforme el espacio, y la teoría no ofrece ecuaciones ni dice qué resultado la echaría abajo.'],
    ['La silla junto a Pachita', 'A la vez que publicaba artículos, Grinberg recorría México para escuchar a curanderos y chamanes. Pasó cerca de un año al lado de Bárbara Guerrero, Pachita, que decía operar invocando a Cuauhtémoc. Él creyó en lo que vio y buscó explicarlo con su teoría. Lo contó en una serie de siete tomos.', 'No hay registros clínicos que hayamos podido consultar, solo relatos. Se puede leer a Grinberg como testigo de un mundo que la universidad despreciaba, y también notar que lo tradujo a su propio idioma. Ese mundo no necesitaba la traducción.'],
    ['Dos cuartos y una luz', 'Le quedaba probarlo. En 1987 fundó un instituto, el INPEC, y ese año reportó que la actividad cerebral de dos personas se parecía más cuando intentaban comunicarse sin hablar ni tocarse. En 1994 publicó el experimento que lo hizo famoso. Siete parejas meditaban juntas y luego se separaban en cámaras aisladas, a más de catorce metros. Una recibía destellos. En cerca de uno de cada cuatro casos, escribió, el cerebro de la otra respondía. Lo llamó potencial transferido.', 'Otros lo intentaron. Un grupo de Estados Unidos halló cinco personas con resultado positivo entre sesenta; cuando cuatro parejas regresaron, una lo repitió. Un equipo alemán vio variaciones que cambiaban de lugar y dirección. En 2008 Wolfgang Ambach encontró el problema: la forma de tomar las muestras hacía aparecer efectos donde no los había. Al corregirla, no quedó nada.', 'Hoy lo honesto es decir que no está demostrado. También que la pregunta estaba bien hecha: se podía contestar, y por eso alguien pudo contestarla.'],
    ['Diciembre', 'El 5 de diciembre de 1994 fue al teatro con su familia. Quedaron de verse el 12, en su cumpleaños. No llegó. Como acostumbraba irse sin avisar, la alarma tardó. La denuncia fue en mayo; el caso se cerró en 1996.', 'Se ha dicho de todo: un crimen, una fuga, un secuestro, otra dimensión. Nada se ha probado, y varias versiones acusan a personas con nombre sin que haya habido condena. En este sitio no se repiten. Lo único seguro es que faltan un hombre y su explicación.'],
    ['Lo que dejó', 'Dejó más de cuarenta libros, alumnos, un documental que lo busca y una editorial que lo volvió a imprimir. Dejó también un ejemplo incómodo. Tuvo una idea enorme y, en vez de solo predicarla, le puso cables y publicó el resultado para que otros lo revisaran. Lo revisaron. No salió como esperaba. Así es como se supone que funciona.']]]
};

export const FAMILIA = `<div class="misiva"><p>A la familia de Jacobo Grinberg Zylberbaum:</p>
<p>Hicimos este sitio porque nos importa lo que preguntó. Lo hicimos sin pedirles permiso, y por eso les debemos cuentas claras.</p>
<h2>Qué publicamos</h2><p>Lo que ya estaba en libros, artículos, enciclopedias y prensa, con su fuente y con una marca que dice qué tan seguro es. Contamos lo que ustedes dijeron en entrevistas solo donde ayuda a entender los hechos.</p>
<h2>Qué decidimos no publicar</h2><ul class="falta"><li>Los nombres de las personas acusadas en la prensa sin condena.</li><li>Domicilios, fotografías y documentos personales.</li><li>Que él murió. No consta, y no nos toca decirlo.</li><li>Copias de sus libros.</li></ul>
<h2>Qué pueden pedirnos</h2><p>Que quitemos algo, que corrijamos algo o que agreguemos lo que falta. No tienen que explicar por qué. Sus mensajes llegan marcados y se atienden antes que cualquier otro.</p>
<p><a class="boton" href="../contacto/?tipo=familia">Escribirnos</a></p>
<p class="ayuda">Al cierre de esta versión no hemos logrado hablar con ustedes. Cuando ocurra, lo diremos en la <a href="../fuentes/#bitacora">bitácora</a>.</p></div>`;

export const VOCES = `<section class="hueco-v" aria-labelledby="vt"><h2 id="vt">Aquí falta una voz</h2><p>Todo lo que has leído en esta sala lo dijo alguien de fuera: él, la prensa o nosotros. Este espacio es para que un texto sobre curanderos y curanderas lo escriba, o al menos lo revise, alguien de esos pueblos. Todavía no lo tenemos y preferimos dejar el hueco a llenarlo nosotros.</p><p><a href="../contacto/?tipo=material&sala=chamanes">Quiero proponer a alguien</a></p></section>`;

export const VOZ = 'La grabación de cada sala, leída por una persona real que firme con su nombre. Los guiones están listos.';
