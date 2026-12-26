// Contenido del sitio. Después de editar: node aajonus/_tools/construir.mjs
export const BASE = 'https://lukoffmon.github.io/WebDesignLKM/aajonus/';
export const FECHA = '2026-12-26';
// [nombre corto, descripción, url, 'd' leída directamente | 'b' consultada por medio del buscador]
export const FUENTES = {
  wiki: ['Wikipedia', '«Aajonus Vonderplanitz», Wikipedia en inglés. Resume sobre todo a David Gumpert y los libros del propio Aajonus. La misma página avisa que le faltan fuentes independientes.', 'https://en.wikipedia.org/wiki/Aajonus_Vonderplanitz', 'd'],
  ol: ['Open Library', 'Registro de ediciones de sus libros: 1997, 2002, 2005 y las traducciones al finés de 2009 y 2011.', 'https://openlibrary.org/search?q=vonderplanitz', 'd'],
  costard: ['Costard 2017', 'Costard y otros, «Outbreak-Related Disease Burden Associated with Consumption of Unpasteurized Cow’s Milk and Cheese, United States, 2009–2014», Emerging Infectious Diseases, 2017. Leímos el resumen.', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5443421/', 'd'],
  seb: ['Sebastianski 2022', 'Sebastianski y otros, revisión de brotes por lácteos en Canadá y Estados Unidos, Canadian Journal of Public Health, 2022. Leímos el resumen.', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9262997/', 'd'],
  aalife: ['AajonusNET: vida', '«The Life of Aajonus Vonderplanitz», archivo de seguidores.', 'https://aajonus.net/the-life-of-aajonus-vonderplanitz', 'b'],
  'aa-diet': ['AajonusNET: dieta', '«The Primal Diet», archivo de seguidores: planes de dos y tres comidas de carne.', 'https://aajonus.net/the-primal-diet', 'b'],
  'aa-rec': ['AajonusNET: recetario', '«The Recipe for Living Without Disease», presentación del libro: 82 salsas y proporciones del jugo verde.', 'https://aajonus.net/the-recipe-for-living-without-disease', 'b'],
  'aa-wwl': ['AajonusNET: We Want to Live', 'Página del libro con la fórmula de nueces.', 'https://aajonus.net/we-want-to-live', 'b'],
  'aa-sport': ['AajonusNET: hidratación', '«How Are Nutrients Delivered to Our Cells?», con la fórmula deportiva.', 'https://aajonus.net/how-are-nutrients-delivered-to-our-cells', 'b'],
  'aa-qa': ['AajonusNET: preguntas', 'Preguntas y respuestas de sus charlas.', 'https://aajonus.net/questions-and-answers', 'b'],
  'pm-dia': ['Primal Meetup: su día', 'Resumen de los horarios del capítulo 12 de The Recipe for Living Without Disease.', 'https://www.primalmeetup.com/articles/primal-diet-meal-plan', 'b'],
  'pm-lub': ['Primal Meetup: lubricación', 'Fórmula de lubricación; cita la página 146 del recetario.', 'https://www.primalmeetup.com/articles/aajonus-lubrication-formula', 'b'],
  'pm-jug': ['Primal Meetup: licuado', 'Jugos y licuado; cita la página 57 del recetario.', 'https://www.primalmeetup.com/articles/aajonus-juice-recipes', 'b'],
  'pm-carne': ['Primal Meetup: carne', 'Guía para empezar con carne cruda según Aajonus.', 'https://www.primalmeetup.com/articles/eating-raw-meat', 'b'],
  comio: ['Raw Meat Up', 'Qué comía él en un día y límite de temperatura de la miel.', 'https://rawmeatup.com/blog/what-did-aajonus-eat/', 'b'],
  guia: ['Healthfully', 'Guía de seguidores de la dieta. No es obra de Aajonus.', 'https://healthfully.ai/primaldiet', 'b'],
  arch: ['Internet Archive', 'Respuestas suyas sobre huevo y queso.', 'https://archive.org/details/aajonus-books', 'b'],
  cz: ['CureZone', 'Receta de jugo de cilantro copiada en un foro en 2009.', 'https://www.curezone.org/forums/fm.asp?i=1486646', 'b'],
  sw: ['SourceWatch', 'Cronología de los cateos a productores de leche cruda.', 'https://www.sourcewatch.org/index.php/Raw_Milk_Raid_Timeline', 'b'],
  repo: ['AajonusNET', 'Archivo gratuito de seguidores: dice reunir 352 textos, 136 de ellos charlas de 1998 a 2013.', 'https://aajonus.net/', 'b'],
  cdc: ['CDC', '«Safer Food Choices»: alimentos de mayor riesgo y temperaturas internas.', 'https://www.cdc.gov/food-safety/foods/weakened-immune-systems.html', 'b'],
  riesgo: ['FoodSafety.gov', 'Personas con mayor riesgo de intoxicación por alimentos.', 'https://www.foodsafety.gov/people-at-risk', 'b'],
  guias: ['Guías alimentarias de EE. UU.', 'Apéndice 14: seguridad de los alimentos. Congelar mata parásitos, no bacterias.', 'https://health.gov/dietaryguidelines/2015/guidelines/appendix-14/', 'b'],
  fda: ['Food Code', 'Congelación para matar parásitos en pescado, citada por el compendio de Oregon State University.', 'https://seafood.oregonstate.edu/sites/agscid7/files/snic/compendium/chapter-16-parasites.pdf', 'b'],
  fdaleche: ['FDA', '«The Dangers of Raw Milk».', 'https://www.fda.gov/media/119383/download', 'b'],
  eid: ['CDC Alaska', 'Botulismo por alimentos en Estados Unidos, 1990–2000, Emerging Infectious Diseases, 2004, e informes del museo de los CDC sobre Alaska.', 'https://wwwnc.cdc.gov/eid/article/10/9/03-0745_article', 'b'],
  stat: ['StatPearls', 'Botulismo infantil.', 'https://www.ncbi.nlm.nih.gov/books/NBK493178/', 'b'],
  bc: ['Coepris BC', 'Brucelosis y lácteos sin pasteurizar; 63 °C por 30 minutos.', 'https://www.uniradiobaja.com/sociedad/consumir-productos-elaborados-leche-pasteurizada-evita-casos-brucelosis-coepris-baja-california-n866124', 'b'],
};
export const NAV = [['vida', 'Vida'], ['ensenanzas', 'Enseñanzas'], ['recetas', 'Recetas'], ['despensa', 'Despensa'], ['su-dia', 'Su día'], ['conocete', 'Conócete'], ['riesgos', 'Riesgos'], ['legado', 'Legado'], ['preguntas', 'Preguntas'], ['fuentes', 'Fuentes']];

// °C, título, qué decía él, qué se sabe
export const GRADOS = [
  [-35, 'Congelación rápida', 'La quería fresca, no congelada.', 'Sólido a −35 °C durante 15 horas: mueren los parásitos del pescado. Las bacterias sobreviven.', ['fda']],
  [-20, 'Congelación de siete días', 'Lo mismo: fresca antes que congelada.', 'Siete días a −20 °C bastan para los parásitos del pescado. Un congelador casero suele quedarse en −18 °C.', ['fda']],
  [4, 'Refrigerador', 'Prefería la carne a temperatura ambiente, no recién salida del frío.', 'Por debajo de 4 °C las bacterias crecen despacio. Listeria sigue creciendo.', ['cdc']],
  [22, 'Sobre la mesa', 'Así comía la carne: cruda y a temperatura ambiente.', 'Es la zona donde más rápido se multiplican las bacterias. Dos horas fuera del frío es el límite usual.', ['comio', 'cdc']],
  [34, 'El límite de su miel', 'Arriba de unos 34 °C, decía, la miel deja de estar «viva». Pedía miel sin calentar.', 'El calor baja enzimas y aroma de la miel. Que eso la vuelva inútil para el cuerpo no está demostrado.', ['comio']],
  [63, 'Corte entero y leche', 'Para él aquí ya se perdió lo valioso: la grasa, las enzimas y las bacterias buenas.', 'Carne entera de res, cordero o cerdo: 63 °C y 3 minutos de reposo. Leche: 63 °C por 30 minutos para pasteurizar.', ['cdc', 'bc']],
  [71, 'Carne molida', 'Cocinar crea toxinas, sostenía, y de ahí vendrían muchas enfermedades.', 'La molida necesita 71 °C porque moler reparte por dentro lo que estaba en la superficie.', ['aa-wwl', 'cdc']],
  [74, 'Aves', 'También las comía crudas.', 'Pollo, pavo y pato: 74 °C en el centro. Sin excepciones en este recetario.', ['wiki', 'cdc']],
  [100, 'Hervor', 'El extremo de lo que rechazaba.', 'Mata casi todo lo vivo. Las esporas de botulismo resisten; su toxina ya formada, no.', ['eid']],
];

// año, título, texto, fuentes, 1 = solo lo contó él
export const VIDA = [
  ['1947', 'John Richard Swigart', 'Nace el 17 de abril en Denver, Colorado. Crece en Finneytown, un suburbio de Cincinnati.', ['wiki']],
  ['Infancia', 'Un niño enfermo', 'Se describió como maltratado, disléxico y «casi autista». Contó que le quitaron el apéndice alrededor de los 10 años cuando lo suyo era peritonitis, y que a los 15 le diagnosticaron diabetes.', ['wiki'], 1],
  ['1966', 'Los Ángeles', 'A los 19 años se divorcia, deja un hijo pequeño en Ohio y se muda a California a trabajar en cómputo.', ['wiki']],
  ['Hacia 1968', 'Cáncer y jugo de zanahoria', 'Decía que la radiación por una cicatriz le provocó mieloma múltiple, que dejó la quimioterapia y que un voluntario de hospicio le llevó un librito sobre el jugo de zanahoria. Con eso y leche cruda, según él, remitió. Nadie publicó su expediente.', ['wiki'], 1],
  ['1969', 'Un nombre nuevo', 'Empieza a dar consejo de nutrición a los 22 años. Un niño pequeño lo llama Aajonus y se queda con el nombre. Vonderplanitz lo tomó de sus antepasados europeos.', ['wiki'], 1],
  ['Los setenta', 'La bicicleta y los coyotes', 'Pasa casi tres años viajando en bicicleta por Norteamérica y hasta América Latina. Es su historia más famosa: ayunaba en el desierto cuando unos coyotes mataron una liebre, se la ofrecieron abierta y esperaron a que comiera.', ['wiki'], 1],
  ['Hacia 1976', 'Carne cruda', 'Regresa a Los Ángeles y suma carne cruda a su comida. Más tarde reconoció que sus consejos anteriores muchas veces no servían y a veces hacían daño.', ['wiki'], 1],
  ['Los ochenta', 'Murales y telenovela', 'Vive con poco: pinta murales en casas y actúa en la serie General Hospital mientras atiende gente.', ['wiki'], 1],
  ['1986', 'Su hijo', 'Su hijo choca contra un árbol y queda en coma. Aajonus contó que saboteó el tratamiento del hospital y lo despertó con comida cruda. No hay registro médico que lo confirme, y sacar a alguien de terapia intensiva puede matarlo.', ['wiki'], 1],
  ['1997', 'We Want to Live', 'Publica su primer libro, mitad memoria y mitad manual. Robert Atkins lo entrevista en su programa nacional de radio.', ['wiki', 'ol']],
  ['1998', 'Right to Choose Healthy Food', 'Funda la organización con la que defenderá a granjeros y clubes de comida.', ['aalife', 'wiki']],
  ['2000', 'Primal Diet', 'Registra el nombre de su dieta. No es la «primal» de Mark Sisson, que llegó en 2009 y sí cocina.', ['wiki']],
  ['2001', 'Gana en Los Ángeles', 'Firma con el médico William Campbell Douglass II un informe a favor de la leche cruda. El condado termina su prohibición de venderla en tiendas.', ['wiki']],
  ['2002', 'El recetario', 'Sale The Recipe for Living Without Disease, con 82 salsas para carne cruda.', ['ol', 'aa-rec']],
  ['2003', 'Rawesome', 'El club de comida cruda de Venice, llevado por James Stewart, toma ese nombre. Aajonus escribe el contrato e invierte.', ['wiki']],
  ['2010', 'Ochenta clubes y un pleito', 'Su red llega a unos 80 clubes. En junio catean Rawesome. Meses después él se enfrenta con Stewart y con una granja proveedora, a la que acusa de mentir sobre el origen de su comida.', ['wiki', 'sw']],
  ['2011', 'Cierre', 'En agosto las autoridades catean de nuevo, hacen tres arrestos y cierran el club. Parte de la comunidad culpa al pleito que él abrió.', ['wiki', 'sw']],
  ['2013', 'Tailandia', 'En agosto cede el barandal del segundo piso de su granja y se rompe la columna. Rechaza una cirugía y muere el día 28, a los 66 años. Corrieron teorías de conspiración; dos colegas suyos concluyeron que fue un accidente.', ['wiki']],
];

// título, él, hoy, para ti, fuentes
export const ENSENANZAS = [
  ['El fuego es el problema', 'Cocinar destruye nutrientes y crea toxinas que el cuerpo acumula. Casi toda enfermedad vendría de ahí y de la contaminación industrial.', 'El calor sí baja algunas vitaminas y dorar mucho la carne forma compuestos dañinos. También mata patógenos y vuelve más digeribles muchos alimentos. No hay evidencia de que comer todo crudo cure o prevenga enfermedades.', 'Quema menos: cocciones suaves, menos carbón y algo crudo de verdura en cada comida.', ['aa-wwl', 'wiki']],
  ['Carne cruda, todos los días', 'De 450 g a 1.4 kg al día. A quien empezaba le proponía unos bocados varios días a la semana, con salsa y siempre con grasa.', 'La carne cruda puede llevar Salmonella, E. coli y parásitos. Esa cantidad rebasa por mucho cualquier recomendación de carne roja.', 'Su forma de servirla vale también cocida: poca cantidad, salsa fresca y mantequilla aparte.', ['pm-dia', 'pm-carne', 'cdc']],
  ['La grasa protege', 'De 225 a 680 g diarios entre mantequilla, crema, coco, huevo, queso y aguacate. Creía que la grasa atrapa las toxinas y las saca.', 'No hay evidencia de esa función. Solo 227 g de mantequilla aportan unas 1,600 kcal y más de 110 g de grasa saturada, cinco veces el límite común para una dieta de 2,000 kcal.', 'La grasa sacia y da sabor. No hace falta tenerle miedo ni comerla por taza.', ['pm-dia']],
  ['Bacterias y parásitos limpian', 'No los veía como enemigos: serían los que se comen el tejido dañado. Enfermarse sería limpiarse.', 'Tenemos bacterias que nos ayudan, y es un campo serio. Los patógenos son otra cosa: invaden, dañan y pueden matar.', 'Cuida las que ya tienes con fibra y fermentados hechos con método, como yogur y kéfir.', ['pm-carne', 'cdc']],
  ['Todo síntoma es desintoxicación', 'Fiebre, diarrea, vómito o erupción serían señal de que la dieta funciona.', 'Es la idea más peligrosa de todas. Convierte cualquier aviso en buena noticia y retrasa la atención. Además no hay forma de probarla falsa: si mejoras, funciona; si empeoras, también.', 'Un síntoma fuerte es un síntoma. Consulta <a href="../riesgos/#cuando">cuándo ir al médico</a>.', ['guia', 'cdc']],
  ['Jugo verde de apio', 'De dos a seis tazas al día, con apio de base, perejil y máximo 10 % de zanahoria, porque los jugos de raíz suben el azúcar. Con una cucharada de grasa.', 'Suma verdura, aunque pierde casi toda la fibra. Con anticoagulantes o enfermedad de los riñones, tanta hoja verde pide consultar antes.', 'De lo más fácil de adoptar. Un vaso al día y la verdura entera en el plato.', ['aa-rec', 'pm-dia']],
  ['Miel sin calentar', 'Por debajo de unos 34 °C. La combinaba con queso, mantequilla y huevo.', 'Sin calentar conserva más aroma y enzimas, y para el cuerpo sigue siendo azúcar. Nunca antes del primer año de vida, por riesgo de botulismo.', 'Compra miel de apicultor de tu zona y úsala fuera de la lumbre.', ['comio', 'stat']],
  ['Queso sin sal como esponja', 'Un trozo solo, unos 10 minutos antes de comer, absorbería toxinas del intestino. Con miel ya no absorbe: alimenta.', 'No hay estudios que lo muestren. Es queso: proteína, calcio y grasa.', 'Queso fresco pasteurizado con miel y nuez es una gran colación, sin necesidad de misterio.', ['guia', 'arch']],
  ['Leche cruda', 'La consideraba alimento y medicina. Peleó años para que se pudiera comprar.', 'En Estados Unidos los lácteos sin pasteurizar causaron unas 840 veces más enfermos por consumo que los pasteurizados, según un estudio de 2009 a 2014. En México además hay brucelosis.', 'Si buscas sabor y buen origen, compra leche pasteurizada de rancho chico, sin homogeneizar.', ['costard', 'bc']],
  ['Beber poca agua sola', 'Prefería agua «dentro» de la comida: pepino, jitomate, sandía, suero.', 'Esas bebidas hidratan bien. Evitar el agua cuando tienes sed, no. En calor o ejercicio largo hacen falta agua y sales.', 'Sus mezclas de pepino y sandía son una alternativa real al refresco.', ['aa-sport']],
  ['No pasar hambre', 'Comer varias veces, sin más de cinco horas entre una y otra, ni siquiera de noche.', 'No hay un horario ideal para todos. Despertar a comer interrumpe el sueño, que también importa.', 'Aprende cuánto aguantas bien tú. Para eso está el <a href="../conocete/">cuaderno</a>.', ['comio']],
  ['Baño caliente', 'Unos 40 minutos en agua tibia o caliente, porque el 90 % de la limpieza saldría por la piel.', 'Relaja y ayuda a dormir. Las toxinas salen por hígado y riñones; el sudor elimina muy poco. Evítalo o consúltalo si estás embarazada o tienes problemas del corazón o la presión.', 'Un baño a 38 °C, 20 minutos, agua a la mano y levantarte despacio.', ['guia']],
  ['«High meat»: carne pasada', 'Carne cruda dejada fermentar por semanas en frasco. Prometía ánimo y energía.', 'Un frasco cerrado con carne es justo donde crece el botulismo. En Alaska, entre 1950 y 2017, los alimentos fermentados de forma casera enfermaron a más de 350 personas y mataron a 24.', 'No publicamos cómo se hace. Si quieres fermentados, empieza por yogur o kéfir.', ['guia', 'eid']],
  ['Tu cuerpo sabe', 'Pasó la vida probando en sí mismo, y enseñaba a esperar a que el cuerpo pidiera la carne antes de aumentar.', 'Atender hambre, saciedad y antojos es útil. El cuerpo no avisa de una bacteria, de la presión alta ni de un tumor.', 'Observa, anota, cambia una cosa a la vez y confirma con estudios.', ['pm-carne', 'wiki']],
];

export const DESPENSA = [
  ['Carne de res y cordero', 'm-res', 'Eje de la dieta, cruda y con grasa.', 'Pide la pieza entera y con fecha. Evita la molida de vitrina para cualquier preparación poco cocida.', 'En el refrigerador, 3 días como máximo. Una charola abajo de todo para que no gotee.', '63 °C y 3 minutos de reposo; molida, 71 °C.'],
  ['Pescado de mar', 'm-pescado', 'Alternaba pescado con carne roja y aves.', 'Ojo brillante, olor a mar y no a pescado. Pregunta si fue congelado y a qué temperatura.', 'Sobre hielo; se come el mismo día.', '63 °C, o congelado 7 días a −20 °C si lo vas a servir crudo. Atún y pez espada, con medida por el mercurio.'],
  ['Aves', 'm-ave', 'También crudas.', 'Piel seca, sin líquido en la bolsa. No la laves: salpica bacterias por la cocina.', 'Dos días en refrigerador.', '74 °C en el centro.'],
  ['Huevo', 'm-huevo', 'El alimento más fácil, decía. Los tomaba de uno en uno entre comidas.', 'Para crudo busca huevo pasteurizado, líquido o en cáscara.', 'Siempre en frío. No uses cascarón roto.', 'Yema y clara firmes, o huevo pasteurizado.'],
  ['Leche y crema', 'm-leche', 'Crudas, de vaca de pasto, en licuado y con fruta.', 'Pasteurizada, entera y sin azúcar. La de rancho no homogeneizada forma nata: eso buscas.', 'A 4 °C. Abierta, de 3 a 5 días.', 'Pasteurizada. La leche bronca puede traer brucelosis.'],
  ['Mantequilla sin sal', 'm-mantequilla', 'Su grasa principal, blanda y junto a la carne.', 'Que diga solo «crema de leche». Si dice grasa vegetal, es margarina.', 'Fuera del frío solo lo que uses en un día.', 'De leche pasteurizada.'],
  ['Queso sin sal', 'm-queso', 'Solo, como esponja; con miel, como alimento.', 'Panela o fresco con etiqueta «elaborado con leche pasteurizada». Requesón y queso crema también sirven.', 'Los frescos duran una semana.', 'Etiqueta visible. El queso de mercado sin etiqueta no.'],
  ['Miel', 'm-miel', 'Sin calentar y cruda, con casi todo lo dulce.', 'De apicultor, con la flor y la región. Cristalizar es normal.', 'A temperatura ambiente, bien cerrada.', 'Nunca a menores de 1 año.'],
  ['Coco', 'm-suero', 'Crema de coco extraída en casa, en lugar de lácteos.', 'Crema sin azúcar ni espesantes. En México el coco fresco se consigue: ralla, exprime y cuela.', 'Fresca, 3 días. Congela en charola de hielos.', 'Lava el coco por fuera antes de abrirlo.'],
  ['Hojas y verduras', 'm-verde', 'Casi todas en jugo. La verdura entera cruda le parecía difícil de digerir.', 'Apio firme y perejil sin amarillo. Compra para tres días.', 'Envueltas en trapo húmedo.', 'Lava, desinfecta con producto para verdura y enjuaga si la etiqueta lo pide.'],
  ['Fruta', 'm-jitomate', 'Una vez al día y con crema u otra grasa.', 'Madura y de temporada: tuna en verano, guayaba en otoño, mamey en primavera.', 'Fuera del frío hasta que madure.', 'Lava la cáscara aunque no te la comas.'],
  ['Nueces y semillas', 'm-nuez', 'Poco, molidas con huevo, mantequilla y miel.', 'Enteras y sin tostar. Si amargan, ya están rancias.', 'En frasco dentro del refrigerador.', 'Alérgeno serio: avisa a tus invitados.'],
];

export const PREGUNTAS = [
  ['¿Quién fue Aajonus Vonderplanitz?', 'Un estadounidense (1947–2013) que creó la Primal Diet: carne, huevo, lácteos, grasas y miel sin cocinar. También defendió la venta de leche cruda. No tenía formación médica ni científica acreditada.', ['wiki']],
  ['¿Cómo se pronuncia y se escribe?', 'Se escribe Aajonus Vonderplanitz. Mucha gente lo busca como «Vonderplantz» o «Ajonus». En inglés suena parecido a «ayónus». Su nombre de nacimiento fue John Richard Swigart.', ['wiki']],
  ['¿La Primal Diet cura el cáncer?', 'No hay evidencia. Él afirmaba más de 90 % de remisiones, pero nunca publicó casos ni expedientes, y nadie ha probado su método en un estudio. Si tienes un diagnóstico, no cambies tu tratamiento por esta dieta.', ['wiki']],
  ['¿Es lo mismo que paleo, carnívora o la «primal» de Mark Sisson?', 'No. Esas suelen cocinar. La de Aajonus es cruda, incluye lácteos y miel, y lleva mucho jugo verde.', ['wiki']],
  ['¿Las recetas de este sitio son suyas?', 'Diez sí: están en <a href="../recetas/formulas/">Fórmulas de Aajonus</a> con su fuente. Las demás las escribimos nosotros con su despensa y sus reglas: sin sal añadida, sin harina, sin azúcar y con grasa. Sus 82 salsas están en su libro, que tiene derechos de autor.', ['aa-rec']],
  ['¿Puedo hacer las recetas sin comer nada crudo?', 'Sí. Cada una dice cómo hacerla con menos riesgo: carne a su temperatura, huevo y lácteos pasteurizados. Las salsas, jugos y postres salen igual de bien.', []],
  ['¿El limón «cocina» el pescado?', 'Cambia su textura y su color. No mata de forma confiable bacterias ni parásitos.', ['cdc', 'fda']],
  ['¿Congelar vuelve segura la carne cruda?', 'Congelar bien el pescado mata parásitos. No mata las bacterias de ninguna carne.', ['guias', 'fda']],
  ['¿Es legal la leche cruda?', 'En Estados Unidos depende del estado, y mandarla de un estado a otro está prohibido a nivel federal. En México se vende como leche bronca, y las autoridades de salud piden no consumirla.', ['wiki', 'bc']],
  ['¿De qué murió?', 'De las lesiones de una caída en su granja de Tailandia, en agosto de 2013. No murió por su dieta, y tampoco hay prueba de que lo mataran.', ['wiki']],
  ['¿Dónde leo sus libros?', 'We Want to Live (1997, segunda edición de 2005) y The Recipe for Living Without Disease (2002). Están en inglés y hay traducción al finés. No encontramos una edición oficial en español.', ['ol']],
];
export const GLOSARIO = [
  ['Primal Diet', 'El nombre que registró en el año 2000 para su dieta cruda.'],
  ['Jugo verde', 'Apio, perejil y otras verduras extraídas. Su bebida diaria.'],
  ['Fórmula de lubricación', 'Huevo, mantequilla, limón y miel licuados.'],
  ['High meat', 'Carne cruda fermentada. Riesgo real de botulismo.'],
  ['Detox', 'En su lenguaje, cualquier síntoma. En medicina, el trabajo del hígado y los riñones, o el tratamiento de una intoxicación.'],
  ['Suero de leche', 'El líquido que queda al hacer queso.'],
  ['Leche bronca', 'En México, leche sin pasteurizar.'],
  ['Arrendamiento de animales', 'Su figura legal: el club renta la vaca y decide no pasteurizar su leche.'],
  ['Herdshare', 'El modelo rival: comprar una parte del hato.'],
  ['Rawesome', 'El club de comida cruda de Venice, California, cerrado en 2011.'],
  ['Cdta, cda y taza', '5 ml, 15 ml y 240 ml.'],
];
