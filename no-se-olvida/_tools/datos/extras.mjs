// Lo que se agregó en la segunda mano. Aquí no hay hechos nuevos: todo sale de los casos de mexico.mjs.
export const CORREO = 'tacosdonjorgeavenida112@gmail.com';

// 32 estados en cuadros: clave, nombre, corto, columna, fila
export const ESTADOS_MX = [
  ['bc','Baja California','BC',1,1],['son','Sonora','Son',2,1],['chh','Chihuahua','Chih',3,1],['coa','Coahuila','Coah',4,1],['nl','Nuevo León','NL',5,1],['tam','Tamaulipas','Tam',6,1],
  ['bcs','Baja California Sur','BCS',1,2],['sin','Sinaloa','Sin',2,2],['dur','Durango','Dgo',3,2],['zac','Zacatecas','Zac',4,2],['slp','San Luis Potosí','SLP',5,2],
  ['nay','Nayarit','Nay',2,3],['jal','Jalisco','Jal',3,3],['ags','Aguascalientes','Ags',4,3],['gto','Guanajuato','Gto',5,3],['qro','Querétaro','Qro',6,3],['hgo','Hidalgo','Hgo',7,3],
  ['col','Colima','Col',3,4],['mic','Michoacán','Mich',4,4],['mex','Estado de México','Méx',5,4],['cmx','Ciudad de México','CDMX',6,4],['tlx','Tlaxcala','Tlax',7,4],['ver','Veracruz','Ver',8,4],['yuc','Yucatán','Yuc',10,4],
  ['gro','Guerrero','Gro',5,5],['mor','Morelos','Mor',6,5],['pue','Puebla','Pue',7,5],['tab','Tabasco','Tab',8,5],['cam','Campeche','Camp',9,5],['roo','Quintana Roo','QRoo',10,5],
  ['oax','Oaxaca','Oax',7,6],['chp','Chiapas','Chis',8,6],
];
// Solo casos con un lugar claro. Los nacionales no van en el mapa.
export const DONDE = {
  yaquis:['son','yuc'], cananea:['son'], 'rio-blanco':['ver'], torreon:['coa'], zapata:['mor'], topilejo:['cmx'], 'alameda-1952':['cmx'], jaramillo:['mor'], tlatelolco:['cmx'], halconazo:['cmx'], radilla:['gro'], 'vuelos-de-la-muerte':['gro'], excelsior:['cmx'], durazo:['cmx','gro','hgo'], buendia:['cmx'], 'san-juanico':['mex'], 'sismo-85':['cmx'], guadalajara:['jal'], colosio:['bc'], 'aguas-blancas':['gro'], acteal:['chp'], esterilizaciones:['gro'], 'digna-ochoa':['cmx'], 'campo-algodonero':['chh'], 'montaje-cassez':['cmx'], 'lydia-cacho':['roo','pue'], 'pasta-de-conchos':['coa'], atenco:['mex'], 'guarderia-abc':['son'], 'villas-de-salvarcar':['chh'], 'san-fernando':['tam'], allende:['coa'], tlatlaya:['mex'], 'rio-sonora':['son'], ayotzinapa:['gro'], 'casa-blanca':['cmx'], tanhuato:['mic'], nochixtlan:['oax'], duarte:['ver'], 'javier-valdez':['chh','sin'], tlahuelilpan:['hgo'], 'samir-flores':['mor'], 'linea-12':['cmx'], 'estacion-migratoria':['chh'], teuchitlan:['jal'], 'la-barredora':['tab'], 'huachicol-fiscal':['col','tam'], 'carlos-manzo':['mic'], 'tren-interoceanico':['oax'], 'rocha-moya':['sin'],
};

// Día y mes, solo de los casos con fecha exacta.
export const DIA = {
  cananea:'06-01', 'rio-blanco':'01-07', zapata:'04-10', topilejo:'02-14', 'alameda-1952':'07-07', jaramillo:'05-23', tlatelolco:'10-02', halconazo:'06-10', radilla:'08-25', excelsior:'07-08', buendia:'05-30', 'san-juanico':'11-19', 'sismo-85':'09-19', 'caida-del-sistema':'07-06', guadalajara:'04-22', colosio:'03-23', 'aguas-blancas':'06-28', acteal:'12-22', 'digna-ochoa':'10-19', 'campo-algodonero':'11-06', 'montaje-cassez':'12-09', 'lydia-cacho':'12-16', 'pasta-de-conchos':'02-19', atenco:'05-03', 'eleccion-2006':'07-02', 'guarderia-abc':'06-05', 'villas-de-salvarcar':'01-30', tlatlaya:'06-30', 'rio-sonora':'08-06', ayotzinapa:'09-26', 'casa-blanca':'11-09', tanhuato:'05-22', nochixtlan:'06-19', 'javier-valdez':'05-15', tlahuelilpan:'01-18', 'samir-flores':'02-20', cienfuegos:'10-15', 'linea-12':'05-03', 'estacion-migratoria':'03-27', inai:'03-20', 'eleccion-judicial':'06-01', 'carlos-manzo':'11-01', 'tren-interoceanico':'12-28', 'onu-desapariciones':'04-02', 'rocha-moya':'04-29',
};

// Años entre el hecho y el reconocimiento. Las dos fechas están en el expediente de cada caso.
export const TARDA = [
  ['torreon', 1911, 2021, 'El Estado pide perdón'],
  ['halconazo', 1971, 2023, 'La CNDH lo llama crimen de Estado'],
  ['radilla', 1974, 2009, 'La Corte Interamericana condena a México'],
  ['acteal', 1997, 2020, 'El Estado acepta su responsabilidad'],
  ['lydia-cacho', 2005, 2026, 'Condenan al exgobernador'],
  ['digna-ochoa', 2001, 2021, 'La Corte Interamericana condena a México'],
  ['montaje-cassez', 2005, 2025, 'Absuelven a Israel Vallarta'],
  ['guarderia-abc', 2009, 2026, 'La Suprema Corte resuelve que no prescribe'],
  ['atenco', 2006, 2018, 'La Corte Interamericana condena a México'],
  ['campo-algodonero', 2001, 2009, 'La Corte Interamericana condena a México'],
];

export const RUTAS = [
  { id:'cinco-minutos', t:'Lo esencial en cinco minutos', p:'Si solo vas a leer siete, que sean estos. Entre todos enseñan cómo funciona el resto.', c:['tlatelolco','caida-del-sistema','aguas-blancas','guarderia-abc','ayotzinapa','estacion-migratoria','onu-desapariciones'] },
  { id:'dinero', t:'Sigue el dinero', p:'De la venta del teléfono al combustible de contrabando. Cambia el método y la cuenta la pagas tú.', c:['telmex','fobaproa','pemexgate','duarte','estafa-maestra','segalmex','huachicol-fiscal'] },
  { id:'mujeres', t:'Lo que les hicieron a ellas', p:'Y lo que ellas hicieron con eso: varias sentencias que cambiaron la ley las ganaron estas mujeres.', c:['sismo-85','esterilizaciones','digna-ochoa','campo-algodonero','lydia-cacho','atenco'] },
  { id:'prensa', t:'Matar al mensajero', p:'Comprar, correr, espiar o matar a quien cuenta. Después, cerrar la oficina que daba los datos.', c:['excelsior','buendia','lydia-cacho','casa-blanca','pegasus','javier-valdez','inai'] },
  { id:'voto', t:'Tu voto, su decisión', p:'Un siglo de elecciones con trampa, con duda o sin gente.', c:['topilejo','alameda-1952','caida-del-sistema','pemexgate','eleccion-2006','eleccion-judicial'] },
  { id:'tierra', t:'La tierra y quien la trabaja', p:'Zapata y Samir Flores defendieron la tierra en el mismo estado, con un siglo de distancia. A los dos los mataron.', c:['yaquis','cananea','zapata','jaramillo','acteal','rio-sonora','samir-flores'] },
];

export const FRASES = [
  { t:'Ellos dispararon primero', c:['torreon','tlatelolco','aguas-blancas','tlatlaya'] },
  { t:'Fue un pleito entre ellos', c:['halconazo','acteal','villas-de-salvarcar'] },
  { t:'Todo cumplía con las normas', c:['pasta-de-conchos','guarderia-abc','estafa-maestra'] },
  { t:'No va a quedar impune', c:['halconazo','javier-valdez','linea-12','carlos-manzo'] },
];

// ¿Quién lo dijo? — resumen de la versión oficial, sin nombres. r = era correcta.
export const JUEGO = [
  { q:'Los manifestantes dispararon primero contra los soldados.', c:'tlatelolco', o:['diaz-ordaz','zedillo','calderon'] },
  { q:'Fue un conflicto entre comunidades y familias. El gobierno no tuvo que ver.', c:'acteal', o:['zedillo','echeverria','amlo'] },
  { q:'Eso era en otros países. Aquí no hay guerra sucia.', c:'vuelos-de-la-muerte', o:['echeverria','pena','de-la-madrid'] },
  { q:'Las líneas de teléfono se saturaron. Los resultados ya vienen.', c:'caida-del-sistema', o:['de-la-madrid','fox','zedillo'] },
  { q:'Los muertos andaban en pandillas.', c:'villas-de-salvarcar', o:['calderon','pena','lopez-portillo'] },
  { q:'Los agentes iban desarmados. Las fotos son falsas.', c:'nochixtlan', o:['pena','calderon','diaz-ordaz'] },
  { q:'En este gobierno ya no se espía a nadie.', c:'pegasus', o:['amlo','fox','salinas'] },
  { q:'Ellos mismos prendieron fuego como protesta.', c:'estacion-migratoria', o:['amlo','salinas','calderon'] },
  { q:'No hay peligro. No hace falta evacuar.', c:'guadalajara', o:['salinas','lopez-portillo','fox'] },
  { q:'Se rescató a los ahorradores.', c:'fobaproa', o:['zedillo','de-la-madrid','pena'] },
  { q:'La guardería cumplía con todas las normas.', c:'guarderia-abc', o:['calderon','fox','amlo'] },
  { q:'Es un problema interno de la cooperativa.', c:'excelsior', o:['echeverria','salinas','pena'] },
  { q:'Podemos solos. No necesitamos ayuda extranjera.', c:'sismo-85', o:['de-la-madrid','echeverria','amlo'] },
  { q:'La causa fue la velocidad, no la obra.', c:'tren-interoceanico', o:['sheinbaum','amlo','pena'] },
];

export const GLOSARIO = [
  ['Amparo','Juicio para frenar un acto de la autoridad que viola tus derechos. Protege a cualquiera. También lo usan los poderosos para no pisar la cárcel.'],
  ['Carpeta de investigación','El expediente que abre la fiscalía cuando sabe de un delito. Sin carpeta, para el sistema no pasó nada.'],
  ['Cifra oculta','Los delitos que nunca se denuncian, o que se denuncian y nadie investiga.'],
  ['CNDH','Comisión Nacional de los Derechos Humanos. Documenta abusos y emite recomendaciones. No puede obligar ni castigar.'],
  ['Corte Interamericana','Tribunal internacional que juzga a los Estados, no a las personas. México está obligado a cumplir lo que resuelve.'],
  ['Desaparición forzada','Cuando agentes del Estado, o gente con su permiso, se llevan a alguien y niegan saber dónde está. Mientras no aparece, el delito sigue ocurriendo.'],
  ['Empresa fantasma','Una compañía que existe en papel, sin oficina ni empleados, hecha para cobrar.'],
  ['Feminicidio','El asesinato de una mujer por razones de género. Es un delito distinto al homicidio y tiene sus propias reglas de investigación.'],
  ['Fuero','Protección que impide procesar a ciertos funcionarios mientras están en el cargo, a menos que el Congreso la retire.'],
  ['Impunidad','Que no haya castigo. Es la razón por la que todo lo demás se repite.'],
  ['Lesa humanidad','Crímenes como la tortura o la desaparición cuando son parte de un ataque generalizado o sistemático contra la población. No prescriben.'],
  ['Prescribir','Que se acabe el plazo para castigar un delito. Por eso les conviene aplazar.'],
  ['Reservar información','Declarar que un documento no se puede entregar durante un tiempo.'],
  ['Vinculado a proceso','Un juez encontró datos suficientes para seguir investigando a alguien. No significa que sea culpable.'],
];

export const PREGUNTAS = [
  ['¿Por qué no cuentan también lo bueno?','Porque de eso se encarga el gobierno, con presupuesto. Todos los sexenios han hecho cosas buenas y eso no borra lo que hay aquí. Una escuela nueva no compensa a un hijo desaparecido.'],
  ['¿Son de oposición?','No somos de ningún partido. Hay casos del PRI, del PAN y de Morena, y también uno en el que la investigación estuvo a cargo de un gobierno del PRD. Si sientes que solo le pegamos al tuyo, usa el buscador con el nombre del otro.'],
  ['¿Entonces todos los políticos son iguales?','No. Esa idea también les conviene, porque quita las ganas de exigir. Lo que se repite es el sistema que los deja hacerlo sin consecuencias.'],
  ['¿Muchos de estos crímenes no los cometió el narco?','Varios sí. Están aquí cuando la autoridad participó, avisó, miró a otro lado o mintió después. Eso es lo que se documenta en cada expediente.'],
  ['¿Por qué falta un caso que conozco?','Porque faltan muchos. Mándalo con dos fuentes y se revisa. Que no esté no significa que no pasó.'],
  ['¿Puedo usar esto en mi escuela o en mi medio?','Sí. Los textos y los datos son libres: solo cita la página y revisa la fuente original antes de publicar.'],
  ['¿Por qué confiar en ustedes?','No confíes. Abre las fuentes. Para eso están.'],
];

export const BITACORA = [
  { f:'2026-12-26', t:'El documental', p:'Una hora de video con más de cincuenta casos, subtítulos, capítulos, transcripción y un avance para mandar. Las voces son sintéticas y todo está dibujado. No cambió ningún hecho de los casos.' },
  { f:'2026-12-26', t:'Segunda mano', p:'Cuarenta mejoras: mapa por estado, marcador de justicia, «Nací en…», rutas, juego, herramientas, material para la escuela, correo de contacto, datos abiertos y lectura sin internet. No cambió ningún hecho de los casos.' },
  { f:'2026-12-26', t:'Primera versión', p:'68 casos de México y 20 del mundo.' },
];

export const PRIMERAS_HORAS = [
  ['Llama a sus amistades, su trabajo y su escuela.','Anota con quién hablaste y a qué hora.'],
  ['Marca a la Comisión Nacional de Búsqueda: 800 028 77 83.','Atiende las 24 horas. También por WhatsApp: 55 1309 9024.'],
  ['Ve a la fiscalía y denuncia hoy mismo.','No hay que esperar 72 horas. Si te lo piden, pide que te lo pongan por escrito, con nombre y firma.'],
  ['Pide tu copia y el número de carpeta.','También el número de folio de la búsqueda.'],
  ['Junta una foto reciente y sus señas.','Estatura, tatuajes, cicatrices, lentes, dentadura y la ropa que llevaba.'],
  ['Escribe su último contacto.','Hora, lugar, con quién estaba, qué ruta usaba y desde qué número habló.'],
  ['No borres ni prestes sus aparatos.','Computadora, teléfono viejo y cuentas abiertas pueden servir a la investigación.'],
  ['Pide que se guarden los videos de la zona.','Tiendas, camiones y casas suelen borrarlos en pocos días.'],
  ['Pregunta en hospitales, separos y servicio forense.','Y consulta el Registro Nacional de Detenciones.'],
  ['Busca un colectivo.','No tienes que hacerlo a solas. Ellas ya saben el camino.'],
  ['Cuidado con quien pida dinero.','Hay extorsionadores que llaman a las familias. No pagues sin hablar antes con la autoridad y con el colectivo.'],
];

export const DERECHOS = ['Puedo guardar silencio.','Quiero saber de qué se me acusa y quién me detiene.','Quiero avisar a mi familia, ahora.','Quiero un abogado. Si no tengo, el Estado me da uno gratis.','No voy a firmar nada sin mi abogado.','Si no hablo español, tengo derecho a intérprete.','Nadie me puede golpear, amenazar ni incomunicar.','El Ministerio Público tiene 48 horas para soltarme o llevarme con un juez.'];

export const CLASE = [
  ['5 min','La barda','Proyecta la portada y pide a alguien del grupo que rasque la pintura. Pregunta: ¿qué nombre reconocen?'],
  ['10 min','El juego','Jueguen «¿Quién lo dijo?» en equipos. Anoten cuántas acertaron y por qué costó trabajo.'],
  ['20 min','El expediente','Cada equipo toma un caso distinto y llena la hoja de trabajo. Que abran al menos una fuente.'],
  ['10 min','El patrón','Cada equipo dice qué maniobra del manual encontró. Júntenlas en el pizarrón y cuenten cuáles se repiten.'],
  ['5 min','Lo que sigue','Cada quien escribe una pregunta que le haría a una autoridad. Elijan una y redacten la solicitud de información.'],
];
export const HOJA = ['Caso y año:','¿Qué pasó? En dos renglones, con tus palabras.','¿Qué dijo la autoridad?','¿Qué maniobra del manual se usó? ¿Cómo lo sabes?','¿Cómo quedó? ¿Quién sigue sin responder?','Abre una fuente. ¿Dice lo mismo que la página? ¿Qué agrega?','¿Qué pregunta le harías hoy a una autoridad?'];
