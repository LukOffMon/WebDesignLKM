// Fuente única del contenido de MK Firma de Abogados. Después de editar: node mk-abogados/_tools/construir.mjs
export const BASE = 'https://lukoffmon.github.io/WebDesignLKM/mk-abogados/';
export const FECHA = '2026-12-24';
export const F = {
  nombre: 'MK Firma de Abogados', persona: 'Markos Tiberio Macías Ponce', cedula: '4104522',
  cel: '449 415 9466', celTel: '+524494159466', wa: '524494159466', oficina: '449 536 1752', oficinaTel: '+524495361752',
  correo: 'mk.firmadeabogados@hotmail.com', calle: 'Ricardo Flores Magón 76, Col. El Calvario, Arroyo Hondo', cp: '20920', municipio: 'Jesús María',
};
export const MAPA = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Ricardo Flores Magón 76, El Calvario, Arroyo Hondo, 20920 Jesús María, Aguascalientes');

// Cada caso es una hoja en la portada y una página en guias/<id>/
export const CASOS = [
  {
    id: 'detencion', boton: 'Detuvieron a un familiar', titulo: 'Detuvieron a mi familiar: qué hacer en las primeras horas',
    seo: 'Detuvieron a mi familiar en Aguascalientes: qué hacer ahora', desc: 'Qué hacer, qué no hacer y cuánto tiempo puede retenerlo el Ministerio Público. Con reloj de 48 horas y teléfono de guardia en Aguascalientes.',
    idea: 'Lo que diga y firme en las primeras horas pesa más que casi todo lo que venga después.',
    ahora: ['Llámenos. Mientras vamos, usted reúne los datos.', 'Pregunte qué corporación lo detuvo, a qué hora, en qué lugar y a dónde lo llevan.', 'Si logra hablar con su familiar, dígale dos cosas: que guarde silencio y que no firme nada sin su abogado.'],
    no: ['No discuta ni forcejee con los agentes.', 'No entregue dinero para que «se arregle».', 'No cuente los hechos por teléfono ni en redes: puede acabar en la carpeta.'],
    plazo: 'El Ministerio Público puede retenerlo hasta 48 horas. Después debe ponerlo ante un juez o dejarlo libre.', ley: 'Constitución, artículos 16 y 20',
    lleve: ['Nombre completo y fecha de nacimiento', 'Identificación, si la tiene usted', 'Medicinas que tome', 'Nombres o placas de testigos y patrullas'],
    mas: [
      ['¿Dónde está?', 'Toda detención debe quedar anotada en el Registro Nacional de Detenciones. Con el nombre y los apellidos puede consultar en línea ante qué autoridad está. Si no aparece, no quiere decir que no esté detenido: llámenos y lo buscamos.'],
      ['¿Puede quedar libre pronto?', 'A veces sí. Depende del delito, de cómo lo detuvieron y de lo que haya en la carpeta. Si la detención fue ilegal, se hace valer en la primera audiencia. Si fue legal, se discute si puede llevar su proceso en libertad.'],
      ['¿Y si ya declaró?', 'No está todo perdido, pero hay que saber qué dijo, quién estaba presente y si le explicaron sus derechos. Por eso es lo primero que revisamos.'],
    ], reloj: true,
  },
  {
    id: 'citatorio', boton: 'Me llegó un citatorio', titulo: 'Me llegó un citatorio del Ministerio Público: ¿voy o no voy?',
    seo: 'Citatorio del Ministerio Público en Aguascalientes: qué hacer', desc: 'Cómo leer un citatorio del Ministerio Público, qué pasa si no acude y por qué no debe ir solo. Orientación de MK Firma de Abogados.',
    idea: 'Hay que atenderlo, pero no es lo mismo ir como testigo que como investigado. Averígüelo antes de sentarse.',
    ahora: ['Busque en el papel en qué calidad lo citan: testigo, víctima o imputado.', 'Mándenos una foto completa, por los dos lados.', 'Anote la fecha. Si está muy cerca, se puede pedir otra con un escrito a tiempo.'],
    no: ['No lo ignore: faltar sin justificación permite que lo multen o lo presenten con la policía.', 'No vaya «a aclarar las cosas» sin haber visto de qué lo acusan.', 'No llame a quien lo denunció.'],
    plazo: 'El día y la hora del citatorio mandan. Llámenos en cuanto lo reciba, no la noche anterior.', ley: 'Código Nacional de Procedimientos Penales, artículos 90, 91 y 104',
    lleve: ['El citatorio completo', 'Su identificación', 'Contratos, recibos o mensajes del asunto', 'Nombre de quien cree que lo denunció'],
    mas: [
      ['¿Me pueden detener ahí mismo?', 'Un citatorio no es una orden de detención. Aun así, antes de ir conviene revisar si existe otra orden en su contra, y eso es parte de lo que hacemos.'],
      ['¿Estoy obligado a declarar?', 'Si lo citan como imputado, no: puede guardar silencio y eso no se usa en su contra. Si lo citan como testigo, debe decir la verdad, pero no está obligado a declarar algo que lo incrimine a usted.'],
      ['¿Puedo ver la carpeta?', 'Si es el imputado y lo citan para entrevistarlo, usted y su defensor tienen derecho a conocerla antes. Pedirla es el primer paso, no el último.'],
    ],
  },
  {
    id: 'orden-de-aprehension', boton: 'Creo que hay una orden en mi contra', titulo: 'Orden de aprehensión: qué se puede hacer antes de que la cumplan',
    seo: 'Orden de aprehensión en Aguascalientes: amparo y defensa', desc: 'Qué es una orden de aprehensión, qué puede hacer un amparo y qué no. Defensa penal en Aguascalientes, MK Firma de Abogados.',
    idea: 'Esconderse no la detiene. Moverse a tiempo, con abogado, sí cambia cómo llega usted ante el juez.',
    ahora: ['Llámenos hoy, desde un teléfono de confianza.', 'Díganos por qué cree que existe: quién le avisó, qué problema hay detrás.', 'Tenga listos sus papeles y a una persona que pueda responder por usted.'],
    no: ['No salga del estado ni cambie de domicilio: puede usarse para pedir prisión preventiva.', 'No pague a quien le ofrezca «quitarla» del sistema.', 'No se presente solo a preguntar.'],
    plazo: 'Se puede pedir amparo antes de que la ejecuten. Lo que la suspensión logra depende del delito, y se lo decimos claro antes de empezar.', ley: 'Constitución, artículo 16; Ley de Amparo',
    lleve: ['Identificación y comprobante de domicilio', 'Documentos del problema de origen', 'Comprobante de trabajo o negocio', 'Citatorios anteriores, si hubo'],
    mas: [
      ['¿El amparo me garantiza que no me detengan?', 'No siempre. En unos delitos la suspensión evita la detención con ciertas condiciones; en otros solo protege su integridad y ordena que quede a disposición del juez. Quien le prometa lo contrario sin leer el expediente no le está diciendo la verdad.'],
      ['¿Conviene presentarse por su cuenta?', 'Muchas veces ayuda: comparecer por voluntad propia es un argumento para enfrentar el proceso en libertad. El momento y la forma se deciden con el expediente en la mano.'],
    ],
  },
  {
    id: 'cateo', boton: 'Hay un cateo en mi casa o negocio', titulo: 'Cateo en su casa o negocio: lo que sí puede exigir',
    seo: 'Cateo en casa o negocio: derechos y qué hacer', desc: 'Qué debe decir una orden de cateo, qué puede exigir mientras ocurre y qué revisar en el acta antes de firmar.',
    idea: 'No lo impida. Obsérvelo todo: un cateo mal hecho puede dejar sin valor lo que encuentren.',
    ahora: ['Pida ver la orden del juez y léala: lugar, qué o a quién buscan.', 'Llámenos y deje la llamada abierta si puede.', 'Proponga dos testigos de su confianza. Es su derecho.'],
    no: ['No cierre el paso ni esconda cosas.', 'No conteste preguntas sobre lo que encuentren.', 'No firme el acta sin leerla. Si falta algo, pida que lo anoten.'],
    plazo: 'Al terminar deben levantar un acta en el lugar, frente a dos testigos. Pida copia.', ley: 'Constitución, artículo 16; Código Nacional de Procedimientos Penales, artículos 282 a 290',
    lleve: ['Fotos de cómo quedó el lugar', 'Lista de lo que se llevaron', 'Nombres y números de los agentes', 'Grabaciones de sus cámaras'],
    mas: [
      ['¿Pueden entrar sin orden?', 'Solo en casos contados, por ejemplo si se está cometiendo un delito en ese momento o si quien vive ahí lo autoriza. Por eso importa no decir «pasen» si no quiere autorizarlo.'],
      ['¿Y si buscaban otra cosa?', 'La orden debe señalar qué se busca. Si se llevaron algo que no tenía relación o entraron a un lugar distinto, hay que reclamarlo desde la primera audiencia.'],
    ],
  },
  {
    id: 'empresa', boton: 'Denunciaron a mi empresa o a mí por dinero', titulo: 'Fraude, abuso de confianza y delitos fiscales: antes de contestar',
    seo: 'Abogado para fraude y delitos de cuello blanco en Aguascalientes', desc: 'Qué hacer si denunciaron a su empresa o a usted por fraude, administración fraudulenta o delitos fiscales. Defensa penal en Aguascalientes.',
    idea: 'Muchos problemas de dinero son mercantiles y alguien los volvió penales. Esa diferencia se prueba con papeles.',
    ahora: ['Junte contratos, facturas, estados de cuenta y correos. No cambie ni borre nada.', 'Que una sola persona hable por la empresa.', 'Mándenos la denuncia, el requerimiento o el oficio que recibió.'],
    no: ['No conteste el requerimiento sin revisión penal, aunque lo haya visto su contador.', 'No firme convenios ni reconozca deudas «para calmar las cosas».', 'No mueva bienes ni cuentas: puede parecer ocultamiento.'],
    plazo: 'Cada requerimiento trae su propio plazo, y suele ser corto. Mándenoslo el mismo día.', ley: 'Código Nacional de Procedimientos Penales, artículos 421 a 425',
    lleve: ['Acta constitutiva y poderes', 'Contratos y facturas del asunto', 'Estados de cuenta', 'Conversaciones completas, sin recortar'],
    mas: [
      ['¿Una empresa puede ser responsable de un delito?', 'Sí. La ley permite investigar y sancionar a la persona moral, aparte de sus directivos. Por eso a veces conviene que la empresa y la persona tengan estrategias coordinadas pero distintas.'],
      ['¿Se puede arreglar sin juicio?', 'En varios delitos patrimoniales la ley permite un acuerdo reparatorio que, una vez cumplido, termina el asunto. Conviene cuando usted lo negocia informado, no asustado.'],
    ],
  },
  {
    id: 'sentencia', boton: 'Mi familiar ya está sentenciado', titulo: 'Ya hay sentencia: lo que todavía se puede hacer',
    seo: 'Libertad anticipada y ejecución penal en Aguascalientes', desc: 'Apelación, amparo directo, libertad condicionada y libertad anticipada: qué revisar cuando ya hay sentencia.',
    idea: 'La sentencia no es la última página. Hay recursos con fecha límite y beneficios que nadie va a ofrecerle.',
    ahora: ['Consiga copia de la sentencia y la fecha en que se la notificaron.', 'Pregunte cuánto tiempo lleva interno, contando la prisión preventiva.', 'Llámenos para ver qué sigue abierto: recurso, amparo o beneficio.'],
    no: ['No deje pasar los días: los recursos se pierden por fecha.', 'No pague por un beneficio «seguro».', 'No firme el desistimiento de un recurso sin explicación.'],
    plazo: 'Los recursos contra la sentencia corren desde que se notifica. La fecha exacta se revisa con el documento en la mano.', ley: 'Código Nacional de Procedimientos Penales; Ley de Amparo; Ley Nacional de Ejecución Penal',
    lleve: ['Copia de la sentencia', 'Fecha de detención y de sentencia', 'Constancias de trabajo, estudio o cursos en el centro', 'Comprobante de la reparación del daño, si se pagó'],
    mas: [
      ['¿Qué beneficios existen?', 'Entre otros, la libertad condicionada y la libertad anticipada. Piden haber cumplido una parte de la pena, buena conducta y haber cubierto o garantizado la reparación del daño. No aplican a todos los delitos.'],
      ['¿Y si calcularon mal el tiempo?', 'Pasa. El tiempo en prisión preventiva debe contarse. Si el cómputo está mal, se corrige ante el juez de ejecución.'],
    ],
  },
];

export const CAMINO = [
  ['Detención', 'En flagrancia, por orden de un juez o en caso urgente.', 'Revisamos cómo, dónde y a qué hora fue. Ahí nacen muchas defensas.'],
  ['Ministerio Público', 'Tiene hasta 48 horas para llevarlo ante un juez o dejarlo libre.', 'Estamos presentes en la entrevista y pedimos la carpeta.'],
  ['Audiencia inicial', 'El juez revisa la detención, escucha la imputación y decide si hay proceso.', 'Discutimos la detención, la acusación y que lleve el proceso en libertad.'],
  ['Investigación complementaria', 'El juez fija el plazo para que ambas partes reúnan pruebas.', 'Buscamos testigos, peritos y documentos propios. No esperamos a ver qué trae la fiscalía.'],
  ['Etapa intermedia', 'Se decide qué pruebas llegan al juicio.', 'Pedimos excluir las que se obtuvieron violando derechos y valoramos un acuerdo si le conviene.'],
  ['Juicio oral', 'Las pruebas se presentan de viva voz frente al tribunal.', 'Interrogamos, contrainterrogamos y sostenemos su versión con pruebas.'],
  ['Recursos y amparo', 'La sentencia puede revisarse por un tribunal superior.', 'Impugnamos en tiempo y llevamos el caso a la justicia federal cuando procede.'],
];

export const AREAS = [
  ['Defensa penal', 'Desde la detención hasta la sentencia y sus recursos.', ['Control de detención, imputación y vinculación', 'Medidas cautelares y revisión de prisión preventiva', 'Delitos patrimoniales, contra la salud, violencia familiar, lesiones y homicidio', 'Juicio oral y apelación', 'Asesoría a víctimas y reparación del daño'], 'detencion'],
  ['Amparo', 'Para frenar o corregir actos de autoridad que violan derechos.', ['Órdenes de aprehensión y comparecencia', 'Detenciones ilegales e incomunicación', 'Vinculación a proceso y sentencias', 'Congelamiento de cuentas y embargos', 'Materia administrativa y fiscal'], 'orden-de-aprehension'],
  ['Delitos de cuello blanco', 'Defensa de empresarios, directivos y empresas sin parar la operación.', ['Fraude, abuso de confianza y administración fraudulenta', 'Delitos fiscales', 'Recursos de procedencia ilícita', 'Responsabilidad penal de empresas', 'Investigaciones internas'], 'empresa'],
  ['Ejecución de sentencias', 'Para quien ya está dentro y para su familia.', ['Libertad condicionada y anticipada', 'Cómputo y reducción de la pena', 'Sustitución y suspensión', 'Traslados y condiciones de internamiento'], 'sentencia'],
  ['Prevención', 'Que nunca necesite las otras cuatro.', ['Programas de cumplimiento penal', 'Protocolos ante cateos y visitas de autoridad', 'Revisión de operaciones y contratos sensibles', 'Capacitación a directivos y personal'], 'cateo'],
];

export const PREGUNTAS = [
  ['¿Cuánto cuesta la primera consulta?', 'Se lo decimos al agendar, antes de la cita. Sin sorpresas al final.'],
  ['¿Contestan de noche?', 'Sí. La línea de urgencias penales, 449 415 9466, atiende las 24 horas. Si no entra la llamada, mande un WhatsApp con la palabra «detenido» y el nombre.'],
  ['¿Lo que les cuente queda entre nosotros?', 'Sí. Lo protege el secreto profesional, aunque al final no nos contrate.'],
  ['¿Atienden fuera de Aguascalientes?', 'Cuéntenos dónde está el asunto y le decimos con franqueza si podemos llevarlo.'],
  ['¿Me garantizan que voy a ganar?', 'No, y desconfíe de quien lo haga. Lo que sí le damos es un diagnóstico claro: qué hay en contra, qué hay a favor, qué opciones tiene y cuánto cuesta cada una.'],
  ['¿Cómo compruebo que es abogado?', 'Con su cédula profesional, la 4104522, en el registro oficial de la SEP. Hágalo con cualquier abogado antes de contratar.'],
];
