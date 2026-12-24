// Genera index.html, guias/<caso>/index.html y avisos/index.html a partir de datos.mjs.
// Uso: node mk-abogados/_tools/construir.mjs   (no hay dependencias; el resultado es HTML estático)
import { mkdirSync, writeFileSync } from 'node:fs';
import { BASE, FECHA, F, MAPA, CASOS, CAMINO, AREAS, PREGUNTAS } from './datos.mjs';

const R = new URL('../', import.meta.url);
const SEP = 'https://www.cedulaprofesional.sep.gob.mx/';
const RND = 'https://consultasdetenciones.sspc.gob.mx/';
const REVISADO = false; // pasar a true cuando Markos apruebe los textos legales
const e = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const nb = (t) => t.replace(/ /g, '&nbsp;');
const wa = (t) => `https://wa.me/${F.wa}?text=${encodeURIComponent(t)}`;
const waCompartir = (t) => `https://wa.me/?text=${encodeURIComponent(t)}`;
const li = (a) => a.map((x) => `<li>${e(x)}</li>`).join('');
const guia = (c) => `${BASE}guias/${c.id}/`;
const ic = (n) => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const ICONOS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="i-tel" viewBox="0 0 24 24"><path d="M5 3.5h3.6l1.7 4.6-2.2 1.6a13 13 0 0 0 6.2 6.2l1.6-2.2 4.6 1.7V19a1.9 1.9 0 0 1-2 1.9A16.6 16.6 0 0 1 3.1 5.5 1.9 1.9 0 0 1 5 3.5z"/></symbol><symbol id="i-wa" viewBox="0 0 24 24"><path d="M3.6 20.4l1.2-4.3a8.6 8.6 0 1 1 3.2 3.1z"/><path d="M8.9 8.1c-.5 2.9 3.3 7 6.7 6.9l.7-1.7-2-1-.9 1a6 6 0 0 1-2.6-2.6l1-.9-.9-2z"/></symbol><symbol id="i-mas" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></symbol><symbol id="i-ir" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></symbol></svg>`;

const organizacion = {
  '@type': 'LegalService', '@id': BASE + '#firma', name: F.nombre, alternateName: ['MK Nacional', 'Bogacia'], url: BASE,
  description: 'Defensa penal, amparo, delitos de cuello blanco, ejecución de sentencias y prevención de riesgos legales en Aguascalientes.',
  image: BASE + 'img/og.jpg', logo: BASE + 'assets/sello-mk.jpg', telephone: F.celTel, email: F.correo, foundingDate: '2002',
  areaServed: { '@type': 'State', name: 'Aguascalientes' },
  address: { '@type': 'PostalAddress', streetAddress: F.calle, addressLocality: F.municipio, addressRegion: 'Ags.', postalCode: F.cp, addressCountry: 'MX' },
  hasMap: MAPA,
  contactPoint: [
    { '@type': 'ContactPoint', contactType: 'Urgencias penales', telephone: F.celTel, availableLanguage: 'es', hoursAvailable: { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], opens: '00:00', closes: '23:59' } },
    { '@type': 'ContactPoint', contactType: 'Oficina', telephone: F.oficinaTel, availableLanguage: 'es' },
  ],
  employee: { '@id': BASE + 'tarjeta/#markos' },
};
const persona = {
  '@type': 'Person', '@id': BASE + 'tarjeta/#markos', name: F.persona, jobTitle: 'Abogado, director', url: BASE + 'tarjeta/', worksFor: { '@id': BASE + '#firma' },
  identifier: { '@type': 'PropertyValue', name: 'Cédula profesional', value: F.cedula },
};
const faq = (pares) => ({ '@type': 'FAQPage', mainEntity: pares.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });

const cabeza = ({ titulo, desc, url, raiz, grafo, tipo = 'website' }) => `<!DOCTYPE html>
<html lang="es-MX">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${e(titulo)}</title>
<meta name="description" content="${e(desc)}">
<link rel="canonical" href="${url}">
<meta name="theme-color" content="#262220">
<meta name="format-detection" content="telephone=no">
<meta property="og:type" content="${tipo}">
<meta property="og:locale" content="es_MX">
<meta property="og:site_name" content="${F.nombre}">
<meta property="og:title" content="${e(titulo)}">
<meta property="og:description" content="${e(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${BASE}img/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${raiz}tarjeta/img/icono.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${raiz}tarjeta/img/icono-180.png">
<link rel="preload" href="${raiz}tarjeta/fonts/besley-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': grafo })}</script>
<script>document.documentElement.className='js'</script>
<link rel="stylesheet" href="${raiz}estilos.css">
</head>`;

const barra = (raiz) => `<a class="saltar" href="#contenido">Ir al contenido</a>
<header class="barra">
  <a class="logo" href="${raiz || './'}"><img src="${raiz}tarjeta/img/sello.svg" width="44" height="44" alt=""><span>MK Firma de&nbsp;Abogados</span></a>
  <nav aria-label="Principal"><a href="${raiz}#urgencias">¿Qué está pasando?</a><a href="${raiz}#areas">Áreas</a><a href="${raiz}#quien">Markos Macías</a><a href="${raiz}#consulta">Consulta</a></nav>
  <a class="boton claro" href="tel:${F.celTel}">${ic('tel')}<span class="corto">Llamar</span><span class="largo">${nb(F.cel)}</span></a>
</header>`;

const pie = (raiz) => `<footer class="pie">
  <div class="pie-datos">
    <img src="${raiz}tarjeta/img/sello.svg" width="132" height="132" alt="Sello de MK Firma de Abogados" loading="lazy">
    <address>
      <p><b>Urgencias, las 24 horas</b><a href="tel:${F.celTel}">${nb(F.cel)}</a></p>
      <p><b>Oficina</b><a href="tel:${F.oficinaTel}">${nb(F.oficina)}</a></p>
      <p><b>Correo</b><a href="mailto:${F.correo}">mk.firmadeabogados<wbr>@hotmail.com</a></p>
      <p><b>Despacho, con cita</b><a href="${e(MAPA)}" target="_blank" rel="noopener">${F.calle}, C.P.&nbsp;${F.cp}, ${F.municipio}, Ags.</a></p>
    </address>
  </div>
  <p class="letra">La información de este sitio es general y no sustituye la asesoría sobre su caso. No usamos cookies ni medimos quién nos visita.</p>
  <nav class="letra" aria-label="Avisos"><a href="${raiz}avisos/#privacidad">Aviso de privacidad</a><a href="${raiz}avisos/#secreto">Secreto profesional</a><a href="${raiz}avisos/#legal">Aviso legal</a><a href="https://lukoffmon.github.io/WebDesignLKM/">Sitio por LKM’r Company</a></nav>
</footer>
<div class="fija"><a class="boton lacre" href="tel:${F.celTel}">${ic('tel')}Llamar</a><a class="boton claro" href="${wa('Buen día. Necesito orientación legal.')}" target="_blank" rel="noopener">${ic('wa')}WhatsApp</a></div>`;

const reloj = `<section class="reloj" aria-labelledby="relojT" data-guia="${BASE}guias/detencion/">
  <svg class="esfera" viewBox="-100 -100 200 200" aria-hidden="true"><g class="marcas">${Array.from({ length: 48 }, (_, i) => `<path d="M0-${i % 12 ? 84 : 79}V-95" transform="rotate(${i * 7.5})"/>`).join('')}</g><text class="n" y="12">48</text><text class="u" y="36">horas</text></svg>
  <div>
    <h3 id="relojT">¿Cuánto tiempo queda?</h3>
    <p>Ponga la hora en que lo entregaron al Ministerio Público. Si no la sabe, use la de la detención.</p>
    <form class="hora"><label>Día<select name="dia"><option value="0">Hoy</option><option value="1">Ayer</option><option value="2">Antier</option></select></label><label>Hora<input type="time" name="hora" required></label></form>
    <p class="sale" role="status"></p>
    <a class="boton linea mandar" hidden target="_blank" rel="noopener">${ic('wa')}Avisar a la familia</a>
    <p class="nota">Si lo detuvieron con orden de un juez, este plazo no aplica: deben llevarlo ante el juez sin demora. En delincuencia organizada el plazo puede duplicarse. Si es una falta administrativa, son otras reglas. Llámenos y le decimos cuál es su caso.</p>
  </div>
</section>`;

const hoja = (c) => `<div class="hoja">
  <p class="idea">${e(c.idea)}</p>
  <div class="ahora"><h4>Haga esto ahora</h4><ol>${li(c.ahora)}</ol></div>
  <div class="no"><h4>No haga esto</h4><ul>${li(c.no)}</ul></div>
  <div class="plazo"><h4>El plazo</h4><p>${e(c.plazo)}</p><p class="ley">${e(c.ley)}</p></div>
</div>`;

const caso = (c, i) => `<details name="caso" class="caso${i ? '' : ' urgente'}" id="caso-${c.id}">
  <summary><span>${e(c.boton)}</span>${ic('mas')}</summary>
  <div class="dentro">${hoja(c)}${c.reloj ? reloj : ''}
    <p class="acciones"><a class="boton lacre" href="tel:${F.celTel}">${ic('tel')}Llamar ahora</a><a class="boton linea" href="${wa(c.boton + '. Necesito que me orienten.')}" target="_blank" rel="noopener">${ic('wa')}Escribir</a><a class="mas" href="guias/${c.id}/">Guía completa para leer o reenviar</a></p>
  </div>
</details>`;

// La balanza se dibuja nivelada: así se ve sin JavaScript. app.js la desnivela y la vuelve a nivelar.
const pesa = (t, y, w) => `<g transform="translate(0 ${y})"><rect x="${-w / 2}" y="-58" width="${w}" height="56" rx="4"/><text y="-21">${t}</text></g>`;
const balanza = `<svg class="balanza" id="balanza" viewBox="-390 -96 780 700" role="img" aria-labelledby="balT">
  <title id="balT">Una balanza. En un plato están el Ministerio Público, la policía y los peritos. En el otro, una persona sola, hasta que el sello de MK la nivela.</title>
  <g class="poste"><path d="M-9 8H9L13 520H-13z"/><path d="M-118 548H118V566H-118zM-84 524H84V542H-84z"/></g>
  <g id="bViga"><path d="M-236-7C-120-24-40-15 0-15S120-24 236-7V3C120-6 40 9 0 9S-120-6-236 3z"/><circle cx="-232" r="10"/><circle cx="232" r="10"/></g>
  <circle r="21"/><circle r="10" fill="#262220"/>
  <g id="bIzq" transform="translate(-232 0)"><g class="hilo"><path d="M0 0-128 352M0 0 128 352M0 0V352"/></g><path d="M-142 352H142C128 382 74 392 0 392S-128 382-142 352z"/><g class="pesas">${pesa('Ministerio Público', 352, 262)}${pesa('Policía', 292, 212)}${pesa('Peritos', 232, 172)}</g></g>
  <g id="bDer" transform="translate(232 0)"><g class="hilo"><path d="M0 0-128 352M0 0 128 352"/></g><path d="M-142 352H142C128 382 74 392 0 392S-128 382-142 352z"/><g id="bSello"><image href="tarjeta/img/sello.svg" x="-58" y="146" width="200" height="200"/></g><g class="usted"><circle cx="-94" cy="262" r="19"/><path d="M-127 350V322C-127 300-114 288-94 288S-61 300-61 322V350z"/></g></g>
</svg>`;

const portada = `${cabeza({ titulo: 'Abogado penalista en Aguascalientes · MK Firma de Abogados', desc: 'Defensa penal y amparo en Aguascalientes desde 2002. Qué hacer si detuvieron a un familiar, si llegó un citatorio o hay un cateo. Urgencias las 24 horas: 449 415 9466.', url: BASE, raiz: '', grafo: [organizacion, persona, faq(PREGUNTAS)] })}
<body>
${ICONOS}
${barra('')}
<main id="contenido">
<section class="portada">
  <div class="dicho">
    <h1><span>El Estado llega con todo.</span> <span>No llegue solo.</span></h1>
    <p>Defensa penal y amparo en Aguascalientes, desde 2002. Le contestamos a cualquier hora.</p>
    <div class="acciones"><a class="boton lacre grande" href="tel:${F.celTel}">${ic('tel')}Llamar al ${nb(F.cel)}</a><a class="boton contorno grande" href="#urgencias">¿Qué está pasando?</a></div>
  </div>
  <div class="escena">${balanza}<button type="button" class="alternar" id="bAlternar" aria-pressed="true" hidden>Quitar la defensa</button></div>
</section>

<section class="papel" id="urgencias" aria-labelledby="urgT">
  <div class="ancho">
    <h2 id="urgT">¿Qué está pasando?</h2>
    <p class="entrada">Toque lo que más se parezca. Le decimos qué hacer en este momento, sin costo y sin dejar sus datos.</p>
    <div class="casos">${CASOS.map(caso).join('\n')}</div>
    <p class="otra">¿Es otra cosa? <a href="${wa('Buen día. Mi asunto es este: ')}" target="_blank" rel="noopener">Cuéntenosla por WhatsApp</a>.</p>
  </div>
</section>

<section class="camino" aria-labelledby="camT">
  <div class="ancho dos">
    <div class="fijo"><h2 id="camT">Dónde está su caso y qué sigue</h2><p class="entrada">Un proceso penal da menos miedo cuando se ve completo. Estas son sus etapas y lo que hace la defensa en cada una.</p></div>
    <ol>${CAMINO.map(([t, q, d]) => `<li><h3>${e(t)}</h3><p>${e(q)}</p><p class="defensa">${e(d)}</p></li>`).join('')}</ol>
  </div>
</section>

<section class="papel" id="areas" aria-labelledby="areT">
  <div class="ancho">
    <h2 id="areT">En qué trabaja la firma</h2>
    <div class="areas">${AREAS.map(([t, d, l, g]) => `<article><h3>${e(t)}</h3><p>${e(d)}</p><ul>${li(l)}</ul><a href="guias/${g}/">${{ detencion: 'Si hay un detenido', 'orden-de-aprehension': 'Si teme una orden', empresa: 'Si ya hay denuncia', sentencia: 'Si ya hay sentencia', cateo: 'Si llega un cateo' }[g]}</a></article>`).join('')}</div>
  </div>
</section>

<section class="quien" id="quien" aria-labelledby="quiT">
  <div class="ancho dos">
    <a class="su-tarjeta" href="tarjeta/"><img src="tarjeta/img/frente.svg" width="900" height="500" alt="Tarjeta de presentación de Markos Macías, con el sello y el nombre manuscrito de la firma" loading="lazy"><span>Abrir su tarjeta y guardar el contacto</span></a>
    <div>
      <h2 id="quiT">Lo atiende Markos Tiberio Macías Ponce</h2>
      <p>Abogado penalista y director de MK. La firma trabaja desde 2002 con dos ideas que lleva en el sello: inteligencia jurídica y estrategia jurídica. La primera es entender el expediente mejor que la contraparte. La segunda, decidir a tiempo.</p>
      <p class="cedula"><span>Cédula profesional</span><b>${F.cedula}</b><a href="${SEP}" target="_blank" rel="noopener">Compruébela en el registro de la SEP</a></p>
    </div>
  </div>
</section>

<section class="papel" id="consulta" aria-labelledby="conT">
  <div class="ancho dos">
    <div class="fijo"><h2 id="conT">Agende una consulta</h2><p class="entrada">Llene lo que pueda. Al final se abre WhatsApp con su mensaje listo y usted decide si lo manda. Aquí no se guarda nada.</p><p>Citas de lunes a viernes de 9 a 19 horas y sábados de 10 a 14. Se confirman por WhatsApp.</p><p>¿No puede esperar? <a href="tel:${F.celTel}">Llame al ${nb(F.cel)}</a>, a cualquier hora.</p></div>
    <form class="cita" id="cita" action="https://wa.me/${F.wa}" method="get" target="_blank" rel="noopener">
      <label>Su nombre<input name="nombre" autocomplete="name" required maxlength="80"></label>
      <label>¿De qué se trata?<select name="asunto">${CASOS.map((c) => `<option>${e(c.boton)}</option>`).join('')}<option>Quiero prevenir un problema</option><option selected>Otra cosa</option></select></label>
      <fieldset><legend>¿Cómo prefiere la cita?</legend><label><input type="radio" name="modo" value="en el despacho" checked>En el despacho</label><label><input type="radio" name="modo" value="por videollamada">Videollamada</label><label><input type="radio" name="modo" value="por teléfono">Teléfono</label></fieldset>
      <fieldset class="solo-js"><legend>Día que le acomoda</legend><div class="dias" id="dias"></div></fieldset>
      <label class="solo-js">Hora<select name="hora" id="hora"></select></label>
      <label>Cuéntenos en dos líneas <small>Opcional. Sin nombres de terceros.</small><textarea name="text" rows="3" maxlength="500"></textarea></label>
      <button class="boton tinta grande">${ic('wa')}Abrir en WhatsApp</button>
      <p class="error" role="alert"></p>
    </form>
  </div>
</section>

<section class="papel preguntas" aria-labelledby="preT">
  <div class="ancho">
    <h2 id="preT">Antes de contratar a un abogado</h2>
    <dl>${PREGUNTAS.map(([q, a]) => `<div><dt>${e(q)}</dt><dd>${e(a).replace(F.cel, nb(F.cel))}</dd></div>`).join('')}</dl>
  </div>
</section>
</main>
${pie('')}
<script src="app.js" defer></script>
</body>
</html>
`;

const paginaGuia = (c) => {
  const otras = CASOS.filter((o) => o !== c);
  return `${cabeza({ titulo: `${c.seo} · MK`, desc: c.desc, url: guia(c), raiz: '../../', tipo: 'article', grafo: [
    { '@type': 'Article', headline: c.titulo, description: c.desc, inLanguage: 'es-MX', datePublished: FECHA, dateModified: FECHA, mainEntityOfPage: guia(c), image: BASE + 'img/og.jpg', author: { '@id': BASE + '#firma' }, publisher: { '@id': BASE + '#firma' } },
    organizacion, persona, faq(c.mas),
    { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: F.nombre, item: BASE }, { '@type': 'ListItem', position: 2, name: c.titulo, item: guia(c) }] }] })}
<body class="guia">
${ICONOS}
${barra('../../')}
<main id="contenido">
<article class="papel">
  <div class="ancho angosto">
    <h1>${e(c.titulo)}</h1>
    <p class="acciones"><a class="boton lacre grande" href="tel:${F.celTel}">${ic('tel')}Llamar al ${nb(F.cel)}</a><a class="boton linea grande" href="${waCompartir(`${c.titulo}. Guía de MK Firma de Abogados: ${guia(c)}`)}" target="_blank" rel="noopener">${ic('wa')}Reenviar esta guía</a></p>
    ${hoja(c).replaceAll('h4>', 'h2>')}
    ${c.reloj ? reloj.replaceAll('h3', 'h2') : ''}
    <section class="lleve"><h2>Tenga a la mano</h2><ul>${li(c.lleve)}</ul></section>
    <section class="dudas"><h2>Lo que más nos preguntan</h2>${c.mas.map(([q, a]) => `<h3>${e(q)}</h3><p>${e(a)}${q === '¿Dónde está?' ? ` <a href="${RND}" target="_blank" rel="noopener">Consultar el Registro Nacional de Detenciones</a>.` : ''}</p>`).join('')}</section>
    <p class="nota">Información general; no sustituye la asesoría sobre su caso. Fundamento: ${e(c.ley)}. Escrita en diciembre de 2026.</p>
  </div>
</article>
<nav class="papel otras" aria-labelledby="otrT"><div class="ancho angosto"><h2 id="otrT">Otras situaciones</h2><ul>${otras.map((o) => `<li><a href="../${o.id}/">${e(o.boton)}</a></li>`).join('')}</ul></div></nav>
</main>
${pie('../../')}
<script src="../../app.js" defer></script>
</body>
</html>
`;
};

const AVISOS = [
  ['privacidad', 'Aviso de privacidad', [
    `${F.nombre}, con domicilio en ${F.calle}, C.P. ${F.cp}, ${F.municipio}, Aguascalientes, es responsable de los datos personales que usted nos proporcione, conforme a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares.`,
    'Usamos sus datos (nombre, teléfono, correo y la información de su asunto) solo para atender su consulta, darle seguimiento y, en su caso, prestarle servicios jurídicos. No los transferimos a terceros sin su consentimiento, salvo las excepciones de ley.',
    'Este sitio no guarda sus datos ni usa cookies. El formulario arma un mensaje que usted envía por WhatsApp, y ese servicio tiene su propio aviso de privacidad.',
    `Para ejercer sus derechos de acceso, rectificación, cancelación u oposición escriba a ${F.correo}.`]],
  ['secreto', 'Secreto profesional', [
    'Lo que usted nos cuente, por cualquier medio, está protegido por el secreto profesional del abogado, aunque al final no nos contrate.',
    'Solo ven su expediente el abogado responsable y el personal estrictamente necesario.',
    'No confirmamos ni negamos a terceros que usted sea nuestro cliente.']],
  ['legal', 'Aviso legal', [
    'La información de este sitio es general y no es asesoría jurídica para un caso concreto. Enviar un mensaje no crea, por sí mismo, una relación entre abogado y cliente.',
    'El resultado de cada asunto depende de sus hechos, sus pruebas y sus circunstancias. No prometemos resultados.',
    'MK Firma de Abogados, MK Nacional y Bogacia son denominaciones del despacho.']],
];
const avisos = `${cabeza({ titulo: 'Avisos · MK Firma de Abogados', desc: 'Aviso de privacidad, secreto profesional y aviso legal de MK Firma de Abogados.', url: BASE + 'avisos/', raiz: '../', grafo: [organizacion] })}
<body class="guia">
${ICONOS}
${barra('../')}
<main id="contenido" class="papel"><div class="ancho angosto"><h1>Avisos</h1><div class="dudas">${AVISOS.map(([id, t, p]) => `<section id="${id}"><h2>${t}</h2>${p.map((x) => `<p>${e(x)}</p>`).join('')}</section>`).join('')}</div></div></main>
${pie('../')}
</body>
</html>
`;

const poner = (p, s) => { mkdirSync(new URL(p.replace(/[^/]*$/, ''), R), { recursive: true }); writeFileSync(new URL(p, R), s); console.log(p, (s.length / 1024).toFixed(1) + ' KB'); };
poner('index.html', portada);
CASOS.forEach((c) => poner(`guias/${c.id}/index.html`, paginaGuia(c)));
poner('avisos/index.html', avisos);
if (!REVISADO) console.log('Pendiente: Markos no ha aprobado los textos legales (ver LEEME.md).');
