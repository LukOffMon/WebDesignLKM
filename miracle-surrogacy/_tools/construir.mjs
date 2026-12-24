#!/usr/bin/env node
// Escribe las páginas de MIRACLE Surrogacy. Cada página es UNA dirección con los dos idiomas dentro:
// el inglés va en la página y el español en <template id="t-es">; app.js los cambia sin recargar.
// Uso: node miracle-surrogacy/_tools/construir.mjs
// Todo el texto vive aquí como t(inglés, español). Las cifras de la calculadora viven en app.js (objeto P).
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const URL_BASE = 'https://lukoffmon.github.io/WebDesignLKM/miracle-surrogacy/';
const FOTOS = JSON.parse(fs.readFileSync(path.join(RAIZ, '_tools/fotos.json'), 'utf8'));
const LLAMADA = 'https://miraclesurrogacy.com/schedule/', TEL = '+17867893080', TELV = '+1 (786) 789-3080', CORREO = 'info@miraclesurrogacy.com';
const MAPA = 'https://www.google.com/maps/search/?api=1&amp;query=Miracle+Surrogacy+Av.+Acanceh+Canc%C3%BAn';
const PAGINAS = ['', 'costs/', 'journey/', 'about/', 'questions/', 'card/'];
// Antes de pintar: idioma elegido (?lang, lo guardado, o un navegador en español) y la entrada de la mantita, una vez por visita.
const ARRANQUE = `(function(d,w){var h=d.documentElement,q=(/[?&]lang=(en|es)/.exec(location.search)||[])[1],s={};try{s=JSON.parse(localStorage.miracle||'{}')}catch(e){}
var a=!q&&!s.lang&&/^es/i.test(navigator.language||''),l=q||s.lang||(a?'es':'en');w.MIRACLE_INI={lang:l,auto:a,q:!!q};h.classList.add('js');if(l==='es'){h.lang='es-MX';h.classList.add('espera')}})(document,window)`.replace(/\n/g, '');
// Solo en la portada: la mantita cubre desde el primer cuadro. Si algo falla o tarda, se quita sola.
const ENTRADA = `(function(d,w){var h=d.documentElement,v=d.referrer,b=location.href.split(/[?#]/)[0];if(!w.WebGL2RenderingContext||location.hash||matchMedia('(prefers-reduced-motion:reduce)').matches||innerHeight<=480||(v&&v.indexOf(b)===0)||/[?&]directo/.test(location.search))return;h.classList.add('manta','conmanta');setTimeout(function(){if(!h.classList.contains('manta-lista')){h.classList.remove('manta');h.classList.add('destapa')}},5000)})(document,window)`;
const version = (f) => f + '?v=' + createHash('md5').update(fs.readFileSync(path.join(RAIZ, f))).digest('hex').slice(0, 8); // un cambio se ve al instante, sin esperar la copia del navegador
const CAMBIO = `(function(d,w){var g=d.getElementById('page'),t=d.getElementById('t-es'),e=d.createElement('template');e.innerHTML=g.innerHTML;w.MIRACLE_L={en:{c:e.content,t:d.title,d:d.querySelector('[name=description]').content},es:{c:t.content,t:t.dataset.title,d:t.dataset.desc}};
if(w.MIRACLE_INI.lang==='es'){g.replaceChildren(t.content.cloneNode(true));d.title=t.dataset.title;d.documentElement.classList.remove('espera')}})(document,window)`.replace(/\n/g, '');
const esc = (s) => s.replace(/&(?!\w+;|#)/g, '&amp;').replace(/"/g, '&quot;');
const plano = (s) => s.replace(/<button.*?<\/button>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').replace(/ ([.,;:?!])/g, '$1').trim();

function contenido(L, p) {
  const t = (en, es) => (L === 'en' ? en : es);
  const r = p ? '../' : '', l = r;
  const foto = (n, alt, sizes = '100vw', extra = 'loading="lazy"') => {
    const [ws, k] = FOTOS[n], w = ws.at(-1);
    return `<img src="${r}img/${n}-${w}.webp" srcset="${ws.map((x) => `${r}img/${n}-${x}.webp ${x}w`).join(', ')}" sizes="${sizes}" width="${w}" height="${Math.round(w * k)}" alt="${esc(alt)}" ${extra} decoding="async">`;
  };
  const agenda = (cls = 'btn') => `<a class="${cls}" href="${LLAMADA}">${t('Book a free call', 'Agenda una llamada gratis')}</a>`;
  const persona = (f, nombre, puesto) => `<div class="guide">${foto(f, '', '56px')}<span><b>${nombre}</b>${puesto}</span></div>`;
  const term = (id, txt) => `<button type="button" class="term" popovertarget="g-${id}">${txt}</button>`;

  /* ---------- Preguntas ---------- */
  const F = [
    ['law', t('The law and your baby’s papers', 'La ley y los papeles de tu bebé'), [
      ['legal', t('Is surrogacy legal in Mexico?', '¿Es legal la gestación subrogada en México?'),
        t(`<p>Parents do complete it lawfully, but Mexico has no single national surrogacy law. Procedures depend on the state, so the city you choose matters.</p><p>In 2021 the Supreme Court struck down rules in Tabasco that shut out couples because of sexual orientation or marital status. In February 2026 it set the route for Mexico City: the agreement is ratified before a notary, then a judge reviews it and can order the birth certificate.</p><p>Before you sign, ask MIRACLE’s legal team which procedure applies where your baby will be born, and check your own country’s rules with a family lawyer.</p>`,
          `<p>Hay padres que la completan legalmente, pero México no tiene una sola ley nacional. El procedimiento depende del estado, así que importa la ciudad que elijas.</p><p>En 2021 la Suprema Corte invalidó reglas de Tabasco que excluían a parejas por orientación sexual o estado civil. En febrero de 2026 fijó la vía para la Ciudad de México: el acuerdo se ratifica ante notario y luego un juez lo revisa y puede ordenar el acta de nacimiento.</p><p>Antes de firmar, pregunta al equipo legal de MIRACLE qué procedimiento aplica donde nacerá tu bebé y consulta las reglas de tu país con un abogado familiar.</p>`)],
      ['certificate', t('Whose names go on the birth certificate?', '¿Qué nombres van en el acta de nacimiento?'),
        t(`<p>With the judicial process, only yours, plus your partner’s if you have one. It takes about 4 weeks after the birth and costs about $7,500, paid directly to the attorney.</p><p>Without it, the certificate carries the biological father and your surrogate, and is ready in about 10 days. You would then end her parental rights at home, usually in a family court.</p>`,
          `<p>Con el proceso judicial, solo el tuyo y el de tu pareja si la tienes. Tarda unas 4 semanas después del parto y cuesta unos $7,500 USD, que se pagan directo al abogado.</p><p>Sin él, el acta lleva al padre biológico y a la gestante, y está lista en unos 10 días. Después tendrías que terminar los derechos de ella en tu país, por lo general ante un juez familiar.</p>`)],
      ['mind', t('Can my surrogate change her mind and keep the baby?', '¿La gestante puede cambiar de opinión y quedarse con el bebé?'),
        t(`<p>MIRACLE says this has never happened in its programs. She has no genetic link to the baby, and she signs one contract with the agency and another with you that set out who the parents are. She already has children of her own, and goes through counseling and education before she is accepted.</p><p>The judicial process adds a court order on parentage. Ask the legal team how it applies to you.</p>`,
          `<p>MIRACLE dice que nunca ha pasado en sus programas. Ella no tiene vínculo genético con el bebé y firma un contrato con la agencia y otro contigo que dejan claro quiénes son los padres. Ya tiene hijos propios y pasa por orientación y capacitación antes de ser aceptada.</p><p>El proceso judicial suma una orden de un juez sobre la filiación. Pregunta al equipo legal cómo aplica en tu caso.</p>`)],
      ['usa', t('Will my baby be a U.S. citizen?', '¿Mi bebé tendrá ciudadanía de EE. UU.?'),
        t(`<p>If the biological father, or his legal spouse, is a U.S. citizen who meets the residency rules, the baby can be documented as a citizen from birth. The consulate decides each case, so confirm yours before you start.</p><p>Every baby born in Mexico is also a Mexican citizen.</p>`,
          `<p>Si el padre biológico, o su cónyuge legal, es ciudadano estadounidense y cumple las reglas de residencia, el bebé puede quedar documentado como ciudadano desde que nace. El consulado decide cada caso: confirma el tuyo antes de empezar.</p><p>Todo bebé nacido en México es además ciudadano mexicano.</p>`)],
    ]],
    ['who', t('Who can become a parent here', 'Quién puede ser madre o padre aquí'), [
      ['single-woman', t('I’m a single woman. Can I do this?', 'Soy mujer soltera. ¿Puedo hacerlo?'),
        t(`<p>Yes, with two conditions. You use your own eggs, with a sperm donor if you need one, because most countries ask for a biological link to at least one parent. You also go through the judicial process, so the birth certificate carries only your name.</p>`,
          `<p>Sí, con dos condiciones. Usas tus propios óvulos, con donante de semen si lo necesitas, porque la mayoría de los países pide vínculo biológico con al menos uno de los padres. Y llevas el proceso judicial, para que el acta tenga solo tu nombre.</p>`)],
      ['hiv', t('I’m living with HIV. Can I have a biological child?', 'Vivo con VIH. ¿Puedo tener un hijo biológico?'),
        t(`<p>Yes. You show at least 6 months of viral load history with a recent undetectable result. The clinic washes the sperm and runs a PCR test on it before any egg is fertilized.</p><p>Plan 3 business days in Mexico for the deposit instead of 2. The program adds $6,500 for sperm washing and lab work, and $5,000 that goes to your surrogate. Matching can take longer than the usual 8 to 10 weeks.</p>`,
          `<p>Sí. Presentas al menos 6 meses de historial de carga viral con un resultado reciente indetectable. La clínica lava el semen y le hace una prueba PCR antes de fecundar cualquier óvulo.</p><p>Calcula 3 días hábiles en México para el depósito, en vez de 2. El programa suma $6,500 USD por lavado y laboratorio, y $5,000 USD que van a la gestante. La asignación puede tardar más de las 8 a 10 semanas habituales.</p>`)],
      ['age', t('Is there an age limit?', '¿Hay límite de edad?'),
        t(`<p>MIRACLE has worked with parents in their early sixties. Everyone, at any age, names a representative and a guardian who would care for the child.</p>`,
          `<p>MIRACLE ha acompañado a padres de poco más de sesenta años. Todos, sin importar la edad, nombran un representante y un tutor que cuidaría del bebé.</p>`)],
      ['two-dads', t('We’re two dads. Can each of us be a biological father?', 'Somos dos papás. ¿Cada uno puede ser padre biológico?'),
        t(`<p>Yes, with two surrogates. Embryos from two biological fathers can’t legally go to the same surrogate in Mexico. The cost is close to double, though you can share one egg donor.</p>`,
          `<p>Sí, con dos gestantes. En México no se pueden transferir legalmente embriones de dos padres biológicos a la misma gestante. El costo es casi el doble, aunque pueden compartir a la donante de óvulos.</p>`)],
    ]],
    ['medical', t('Embryos and transfers', 'Embriones y transferencias'), [
      ['odds', t('How likely is a pregnancy?', '¿Qué tan probable es el embarazo?'),
        t(`<p>About 67% of parents reach a positive pregnancy within the first three transfers, according to figures MIRACLE takes from its partner clinics. Sperm and egg quality change the odds a lot. Ask for the numbers of the clinic you would use, by age and embryo type.</p>`,
          `<p>Cerca de 67% de los padres logra un embarazo positivo en las primeras tres transferencias, según cifras que MIRACLE toma de sus clínicas aliadas. La calidad del semen y de los óvulos cambia mucho la probabilidad. Pide los números de la clínica que usarías, por edad y tipo de embrión.</p>`)],
      ['no-pregnancy', t('What if the first transfer doesn’t work?', '¿Y si la primera transferencia no funciona?'),
        t(`<p>The second and third transfers cost $6,900 each. From the fourth on, they are free if every embryo was PGT-tested and graded average or above, embryo glue was used each time and all transfers were at the same clinic. Otherwise you pay half, $3,450.</p>`,
          `<p>La segunda y la tercera cuestan $6,900 USD cada una. A partir de la cuarta son gratis si todos los embriones tuvieron estudio PGT y calidad media o mejor, si se usó embryo glue cada vez y si todas fueron en la misma clínica. Si no, pagas la mitad: $3,450 USD.</p>`)],
      ['few-embryos', t('What if we get no embryos?', '¿Y si no obtenemos embriones?'),
        t(`<p>If the first cycle with a MIRACLE egg donor gives zero or one embryo before testing, a second cycle is included. You pay only the donor’s compensation. Later cycles cost $11,500 plus the donor.</p>`,
          `<p>Si el primer ciclo con una donante de MIRACLE da cero o un embrión antes del estudio, se incluye un segundo ciclo. Solo pagas la compensación de la donante. Los siguientes cuestan $11,500 USD más la donante.</p>`)],
      ['twins', t('Can we have twins?', '¿Podemos tener gemelos?'),
        t(`<p>MIRACLE prefers to transfer one embryo. Two raise the risk of early birth and complications for your surrogate and the babies. A double transfer needs a doctor’s approval and proof of insurance, and is reserved for exceptional cases.</p><p>If a pregnancy does turn out to be twins, it adds $7,000 and $5,000 more in refundable escrow at week 24.</p>`,
          `<p>MIRACLE prefiere transferir un solo embrión. Dos aumentan el riesgo de parto prematuro y de complicaciones para la gestante y los bebés. La transferencia doble necesita aprobación médica y comprobante de seguro, y queda para casos excepcionales.</p><p>Si el embarazo resulta gemelar, se suman $7,000 USD y $5,000 USD más de fondo reembolsable en la semana 24.</p>`)],
      ['eggs', t('Fresh or frozen donor eggs?', '¿Óvulos frescos o congelados?'),
        t(`<p>Fresh eggs depend on your donor’s calendar. She can donate every 60 to 90 days, and preparing her takes up to 6 weeks. Frozen eggs from the bank are ready now and you know how many you start with. Some studies give fresh eggs a slight edge, so ask the clinic which suits you.</p>`,
          `<p>Los frescos dependen del calendario de la donante. Puede donar cada 60 a 90 días y prepararla toma hasta 6 semanas. Los congelados del banco están listos y sabes con cuántos empiezas. Algunos estudios dan una ligera ventaja a los frescos: pregunta a la clínica cuál te conviene.</p>`)],
    ]],
    ['surrogate', t('Your surrogate', 'Tu gestante'), [
      ['who-is', t('Who are the surrogates?', '¿Quiénes son las gestantes?'),
        t(`<p>Women, mostly 21 to 38, who already have children, are legally single and live near the partner clinics. They pass medical and psychological screening, a background check and a home visit by a licensed social worker. About 80% come recommended by another surrogate.</p>`,
          `<p>Mujeres, la mayoría de 21 a 38 años, que ya tienen hijos, son legalmente solteras y viven cerca de las clínicas aliadas. Pasan evaluación médica y psicológica, revisión de antecedentes y visita en casa de una trabajadora social titulada. Cerca de 80% llega recomendada por otra gestante.</p>`)],
      ['meet', t('Can we meet her?', '¿Podemos conocerla?'),
        t(`<p>Yes, whenever you like. Most parents visit in the second trimester, on a day she has a checkup, and join the ultrasounds by WhatsApp video. The Yadens met both of their surrogates midway and recommend it.</p>`,
          `<p>Sí, cuando quieras. La mayoría va en el segundo trimestre, un día que ella tiene consulta, y se conecta a los ultrasonidos por video de WhatsApp. Los Yaden conocieron a sus dos gestantes a medio embarazo y lo recomiendan.</p>`)],
      ['live', t('Where does she live during the pregnancy?', '¿Dónde vive durante el embarazo?'),
        t(`<p>At home, with her family. The team visits through the pregnancy, and she keeps receiving counseling and checkups while she recovers.</p>`,
          `<p>En su casa, con su familia. El equipo la visita durante el embarazo, y sigue recibiendo apoyo psicológico y consultas mientras se recupera.</p>`)],
      ['paid', t('How and when is she paid?', '¿Cómo y cuándo recibe su pago?'),
        t(`<p>She receives a payment for the transfer, 10,000 pesos every month you deposit directly to her, and a final $11,600 held in escrow and released after the birth, once the passport papers are signed.</p>`,
          `<p>Recibe un pago por la transferencia, 10,000 pesos cada mes que le depositas directo y un pago final de $11,600 USD que se guarda en depósito y se entrega después del parto, cuando se firman los papeles del pasaporte.</p>`)],
    ]],
    ['money', t('Money', 'Dinero'), [
      ['not-included', t('What isn’t included in the price?', '¿Qué no incluye el precio?'),
        t(`<p>Your flights and stay, the judicial process, newborn intensive care, special care your surrogate may need, extra transfers and optional tests. No insurance is included. Ask your health insurer what it covers for your baby from the day of birth.</p>`,
          `<p>Tus vuelos y estancia, el proceso judicial, los cuidados intensivos del recién nacido, la atención especial que pueda necesitar la gestante, las transferencias extra y los estudios opcionales. No incluye ningún seguro. Pregunta a tu aseguradora qué le cubre a tu bebé desde que nace.</p>`)],
      ['financing', t('Is there financing?', '¿Hay financiamiento?'),
        t(`<p>No. You pay in stages, by wire transfer in U.S. dollars to MIRACLE’s bank account in the United States.</p>`,
          `<p>No. Pagas por etapas, con transferencia en dólares a la cuenta de MIRACLE en Estados Unidos.</p>`)],
      ['guarantee', t('Can anyone guarantee a baby?', '¿Alguien puede garantizar un bebé?'),
        t(`<p>Not without conditions, and MIRACLE says so itself. Its Guaranteed Baby Program is a fixed fee of $83,700 plus your donor. It covers up to two egg collections and unlimited transfers of those embryos, for parents who qualify medically. Read the limits before you sign.</p>`,
          `<p>Sin condiciones, no, y la propia MIRACLE lo dice. Su programa Guaranteed Baby es una cuota fija de $83,700 USD más la donante. Cubre hasta dos obtenciones de óvulos y transferencias ilimitadas de esos embriones, para quien califique médicamente. Lee los límites antes de firmar.</p>`)],
    ]],
  ];
  const pregunta = ([id, q, a], pre = '') => `<details id="${pre}${id}"><summary>${q}</summary><div class="prose">${a}${pre ? '' : `<p><button class="linkish" type="button" data-copy="questions/#${id}">${t('Copy link to this answer', 'Copiar enlace a esta respuesta')}</button></p>`}</div></details>`;
  const buscar = (id) => F.flatMap((g) => g[2]).find((x) => x[0] === id);


  /* ---------- Piezas ---------- */
  const GLOSARIO = [
    ['pgt', t('Chromosome testing (PGT)', 'Estudio cromosómico (PGT)'), t('A lab test on a few cells of each embryo, before transfer, that counts its chromosomes. With MIRACLE it costs $7,850 for up to 5 embryos.', 'Estudio de laboratorio de unas cuantas células de cada embrión, antes de transferirlo, que cuenta sus cromosomas. Con MIRACLE cuesta $7,850 USD hasta por 5 embriones.')],
    ['glue', 'Embryo glue', t('The liquid the embryo travels in during the transfer, made to help it attach to the womb. It costs $1,426 per transfer and is always used with shipped embryos.', 'El líquido en que viaja el embrión durante la transferencia, hecho para ayudarlo a implantarse. Cuesta $1,426 USD por transferencia y siempre se usa con embriones enviados.')],
    ['escrow', t('Refundable escrow', 'Fondo reembolsable'), t('Money you set aside for medical costs outside the program, such as a C-section. It starts at $4,000, and what isn’t used comes back to you.', 'Dinero que apartas para gastos médicos fuera del programa, como una cesárea. Empieza en $4,000 USD y lo que no se use se te devuelve.')],
    ['judicial', t('Judicial process', 'Proceso judicial'), t('A court procedure so the birth certificate carries only your names. It costs about $7,500, paid directly to the attorney, and takes about 4 weeks after the birth.', 'Trámite ante un juez para que el acta lleve solo sus nombres. Cuesta unos $7,500 USD, que se pagan directo al abogado, y tarda unas 4 semanas después del parto.')],
  ];
  const NAV = [['costs/', t('Costs', 'Costos')], ['journey/', t('How it works', 'Cómo funciona')], ['about/', t('Who we are', 'Quiénes somos')], ['questions/', t('Questions', 'Preguntas')]];
  const idiomas = `<div class="langs" role="group" aria-label="${t('Language', 'Idioma')}"><button type="button" data-lang="en" lang="en" aria-pressed="${L === 'en'}" aria-label="English">EN</button><button type="button" data-lang="es" lang="es" aria-pressed="${L === 'es'}" aria-label="Español">ES</button></div>`;
  const cabeza = `<a class="skip" href="#main">${t('Skip to content', 'Saltar al contenido')}</a>
<header class="top"><div class="wrap top__in">
  <a class="top__logo" href="${l || './'}"><img src="${r}img/logo.webp" width="566" height="106" alt="${t('Miracle Surrogacy, home', 'Miracle Surrogacy, inicio')}"></a>
  <nav class="nav" id="nav" aria-label="${t('Main', 'Principal')}"><ul>
    ${NAV.map(([h, n]) => `<li><a href="${l}${h}"${h === p ? ' aria-current="page"' : ''}>${n}</a></li>`).join('\n    ')}
  </ul><div class="nav__more">${agenda()}<p data-hours></p></div></nav>
  ${idiomas}
  <span class="top__cta">${agenda()}</span>
  <button class="menu" type="button" aria-expanded="false" aria-controls="nav">${t('Menu', 'Menú')}</button>
</div></header>`;
  const cierre = `<section class="start" id="start"><figure>${foto('forehead', t('A dad rests his forehead against his newborn’s, wrapped in the MIRACLE blanket', 'Un papá junta su frente con la de su recién nacido, envuelto en la mantita de MIRACLE'), '(max-width:960px) 100vw, 45vw')}</figure><div class="start__in">
  <div class="start__txt">
    <h2>${t('Tell us about the family you’re waiting for', 'Cuéntanos de la familia que esperas')}</h2>
    <p class="lead">${t('The first call is free. Bring your questions, your budget and your doubts.', 'La primera llamada es gratis. Trae tus preguntas, tu presupuesto y tus dudas.')}</p>
    <div class="actions">${agenda()}</div>
    <dl class="contact">
      <dt>${t('Phone', 'Teléfono')}</dt><dd><a href="tel:${TEL}">${TELV}</a><small data-hours>${t('10 am to 6 pm Eastern', '10:00 a 18:00, hora del Este')}</small></dd>
      <dt>${t('Email', 'Correo')}</dt><dd><a href="mailto:${CORREO}">${CORREO}</a></dd>
      <dt>${t('Main office', 'Oficina principal')}</dt><dd>Av. Acanceh, Mz 2, Lt 3, ${t('3rd floor', 'piso 3')}, SM 11<br>77504 Cancún, ${t('Mexico', 'México')}</dd>
    </dl>
  </div>
  <form id="write" novalidate action="mailto:${CORREO}" method="post" enctype="text/plain">
    <h3 >${t('Prefer to write first?', '¿Prefieres escribir primero?')}</h3>
    <div><label for="name">${t('Your name', 'Tu nombre')}</label><input type="text" id="name" name="name" autocomplete="name" required aria-describedby="name-err"><p class="err" id="name-err" role="alert"></p></div>
    <div><label for="country">${t('Country you live in', 'País donde vives')}</label><input type="text" id="country" name="country" autocomplete="country-name" required aria-describedby="country-err"><p class="err" id="country-err" role="alert"></p></div>
    <div><label for="from">${t('Where you’re starting from', 'Tu punto de partida')}</label><select id="from" name="from">
      ${[t('I’m still finding out', 'Apenas me estoy informando'), t('I have embryos', 'Ya tengo embriones'), t('I’ll use my own eggs', 'Usaré mis óvulos'), t('I need an egg donor', 'Necesito donante de óvulos')].map((o) => `<option>${o}</option>`).join('')}
    </select></div>
    <div><label for="msg">${t('What would you like to know? (optional)', '¿Qué te gustaría saber? (opcional)')}</label><textarea id="msg" name="msg" rows="4"></textarea></div>
    <button class="btn" type="submit">${t('Write the email', 'Armar el correo')}</button>
    <p class="small">${t('This opens your email app with the message ready to send. This site doesn’t send or keep what you write. Leave out medical details until you speak with the team.', 'Abre tu aplicación de correo con el mensaje listo para enviar. Este sitio no envía ni guarda lo que escribes. Deja los datos médicos para cuando hables con el equipo.')}</p>
    <div id="write-done" hidden role="status"><label for="write-text">${t(`Didn’t open? Copy this and send it to ${CORREO}`, `¿No se abrió? Copia esto y envíalo a ${CORREO}`)}</label><textarea id="write-text" readonly rows="5"></textarea></div>
  </form>
</div></section>`;
  const pie = `<footer class="foot"><p class="foot__hola" aria-hidden="true">H<span class="sol-o">o</span>${t('me', 'gar')}</p><div class="wrap">
  <div class="foot__top"><img src="${r}img/logo-white.webp" width="566" height="106" alt="Miracle Surrogacy" loading="lazy">
  <ul>${NAV.map(([h, n]) => `<li><a href="${l}${h}">${n}</a></li>`).join('')}<li><a href="${l}card/">${t('Contact card', 'Tarjeta de contacto')}</a></li></ul>
  <ul><li><a href="https://instagram.com/miraclesurrogacy">Instagram</a></li><li><a href="https://www.facebook.com/miraclesurrogacy/">Facebook</a></li><li><a href="https://www.youtube.com/@miraclesurrogacyllc">YouTube</a></li><li><a href="https://www.tiktok.com/@miraclesurrogacy">TikTok</a></li><li><a href="https://miraclesurrogacy.com/privacy-policy/">${t('Privacy', 'Privacidad')}</a></li></ul></div>
  <div class="foot__notes">
    <p>${t('Prices in U.S. dollars, as published by MIRACLE and checked on December 24, 2026. They can change until you sign a contract. This site gives general information, not medical or legal advice.', 'Precios en dólares estadounidenses, publicados por MIRACLE y revisados el 24 de diciembre de 2026. Pueden cambiar hasta que firmes contrato. Este sitio da información general, no consejo médico ni legal.')}</p>
    <p>${t('Your language, city and last estimate stay on this device. We suggest a language from your device’s time zone, and nobody receives it.', 'Tu idioma, tu ciudad y tu último estimado se quedan en este dispositivo. Sugerimos el idioma según su zona horaria, y nadie la recibe.')} <button type="button" class="linkish" id="forget">${t('Forget them', 'Olvidarlos')}</button></p>
    <p>${t('MIRACLE Surrogacy® and its logo are trademarks of MIRACLE Surrogacy, LLC. Design proposal by <a href="https://lukoffmon.github.io/WebDesignLKM/">LKM’r Company</a>.', 'MIRACLE Surrogacy® y su logotipo son marcas de MIRACLE Surrogacy, LLC. Propuesta de diseño de <a href="https://lukoffmon.github.io/WebDesignLKM/">LKM’r Company</a>.')}</p>
  </div></div></footer>
<div class="dock" hidden><a href="tel:${TEL}">${t('Call', 'Llamar')}</a>${agenda()}</div>
${GLOSARIO.map(([id, n, d]) => `<div popover id="g-${id}" class="glosa" role="dialog" aria-label="${esc(n)}"><h2>${n}</h2><p>${d}</p><button type="button" class="btn btn--line" popovertarget="g-${id}" popovertargetaction="hide">${t('Got it', 'Entendido')}</button></div>`).join('\n')}`;
  const ORG = { '@type': 'Organization', '@id': 'https://miraclesurrogacy.com/#org', name: 'MIRACLE Surrogacy', legalName: 'MIRACLE Surrogacy, LLC', url: 'https://miraclesurrogacy.com/', logo: URL_BASE + 'img/logo.webp', foundingDate: '2014', founder: [{ '@type': 'Person', name: 'Brian Yaden' }, { '@type': 'Person', name: 'Henry Yaden' }], telephone: TELV, email: CORREO, address: { '@type': 'PostalAddress', streetAddress: 'Av. Acanceh, Mz 2, Lt 3, 3rd floor, SM 11', addressLocality: 'Cancún', addressRegion: 'Quintana Roo', postalCode: '77504', addressCountry: 'MX' }, sameAs: ['https://instagram.com/miraclesurrogacy', 'https://www.facebook.com/miraclesurrogacy/', 'https://www.youtube.com/@miraclesurrogacyllc', 'https://www.tiktok.com/@miraclesurrogacy'] };

  /* Recorrido: foto fija a un lado, pasos que avanzan al otro */
  const CIELO = '<div class="cielo" aria-hidden="true"><div>' + '<i></i>'.repeat(6) + '<span class="astros"></span><span class="astros astros--2"></span></div></div>';
  const SALUDOS = '<div class="saludos" aria-hidden="true">' + [['Hello', 'en'], ['Hola', 'es'], ['Bonjour', 'fr'], ['Hej', 'da'], ['Olá', 'pt'], ['Hallo', 'nl'], ['Ciao', 'it']].map(([x, i]) => `<span lang="${i}">${x}</span>`).join('') + '</div>';
  const paso = (i, cuando, titulo, cuerpo, guia = '', pago = '') => `<li class="paso" data-i="${i}"${pago ? ` data-paid="${pago[0]}"` : ''}><p class="paso__when">${cuando}</p><h3>${titulo}</h3>${cuerpo}${pago && pago[1] ? `<p class="paso__pay">${pago[1]}</p>` : ''}${guia}</li>`;
  const ruta = (fotos, pasos, medidor = '') => `<div class="ruta"><div class="ruta__media"><div class="ruta__fotos">${fotos.map(([n, alt], i) => foto(n, alt, '(max-width:900px) 100vw, 46vw', `loading="lazy" data-i="${i}"${i ? '' : ' class="on"'}`)).join('')}${SALUDOS}</div>${medidor}</div><ol class="ruta__pasos">
  ${pasos}
</ol></div>`;
  const G = {
    jessika: persona('p-jessika', 'Jessika Tiscareño', t('leads the journey ambassadors, your first call', 'dirige a los embajadores, tu primera llamada')),
    frida: persona('p-frida', 'Frida Tejeda', t('coordinates egg donors', 'coordina a las donantes de óvulos')),
    karla: persona('p-karla', 'Karla Moncada', t('manages clinical services', 'dirige los servicios clínicos')),
    diego: persona('p-diego', 'Diego Martos', t('manages the journey coordinators, with you until you’re home', 'dirige a los coordinadores, contigo hasta que llegues a casa')),
    jesus: persona('p-jesus', 'Jesús Herrera', t('manages the legal liaison and exit process', 'dirige el enlace legal y el proceso de salida')),
  };
  const F_CONSULT = ['consult', t('A couple talks with a MIRACLE advisor across a table', 'Una pareja platica con un asesor de MIRACLE en una mesa')];
  const F_GARDEN = ['garden', t('Surrogates share a meal in a garden with a MIRACLE team member', 'Gestantes comparten la mesa en un jardín con alguien del equipo')];
  const F_PLAN = ['planning', t('MIRACLE coordinators in a planning meeting', 'Coordinadores de MIRACLE en una junta de trabajo')];
  const F_SHOWER = ['shower', t('Women talk at a table decorated with MIRACLE balloons', 'Mujeres platican en una mesa con globos de MIRACLE')];
  const F_FOREHEAD = ['dad-forehead', t('A dad rests his forehead against his baby’s', 'Un papá junta su frente con la de su bebé')];
  const F_BEACH = ['twins-beach', t('A couple by the sea in Cancún with their twins', 'Una pareja junto al mar en Cancún con sus gemelos')];
  const F_BED = ['dads-bed', t('Two dads sit on a bed with their newborn', 'Dos papás sentados en una cama con su recién nacido')];
  const F_TWINS = ['twins-dads', t('Two dads lean over their newborn twins on a bed', 'Dos papás se inclinan sobre sus gemelos recién nacidos en una cama')];
  const F_SOFA = ['dads-sofa', t('Two dads on a sofa hold their newborn', 'Dos papás en un sofá cargan a su recién nacido')];
  const F_CLOSE = ['dads-close', t('Two dads look down at their newborn asleep on a MIRACLE blanket', 'Dos papás miran a su recién nacida dormida sobre la mantita de MIRACLE')];
  const F_COUPLE = ['couple-close', t('A mother and father lean over their newborn', 'Una mamá y un papá se inclinan sobre su recién nacido')];
  const F_RED = ['couple-red', t('A mother and father hold their newborn wrapped in the MIRACLE blanket', 'Una mamá y un papá cargan a su recién nacido envuelto en la mantita de MIRACLE')];

  const PROGRAMAS = [
    ['embryos', t('Your own embryos', 'Tus embriones'), '$58,800', t('plus shipping', 'más envío'), t('You already have embryos. They travel to a partner clinic in Mexico, and you sign with $6,900 plus shipping.', 'Ya tienes embriones. Viajan a una clínica aliada en México y firmas con $6,900 más el envío.')],
    ['own', t('Your own eggs', 'Tus óvulos'), '$65,650', t('all in U.S. dollars', 'todo en dólares'), t('For couples and single women. Egg collection, embryology and the first transfer are in the price.', 'Para parejas y mujeres solteras. Incluye la obtención de óvulos, la embriología y la primera transferencia.')],
    ['donor', t('An egg donor', 'Una donante'), '$65,650', t('plus donor, $9,900 to $12,900', 'más donante, $9,900 a $12,900'), t('The most chosen program. Nearly 300 screened donors who work only with MIRACLE, or frozen eggs ready to use.', 'El programa más elegido. Casi 300 donantes evaluadas que trabajan solo con MIRACLE, u óvulos congelados listos para usar.')],
    ['guaranteed', 'Guaranteed Baby', '$83,700', t('plus donor', 'más donante'), t('Fixed fee for up to two egg collections and unlimited transfers of those embryos. Medical requirements and limits apply.', 'Cuota fija por hasta dos obtenciones de óvulos y transferencias ilimitadas de esos embriones. Aplican requisitos médicos y límites.')],
  ];
  const cita = (txt, quien) => `<li class="tira__cita"><figure><blockquote><p>${txt}</p></blockquote><figcaption>${quien}</figcaption></figure></li>`;
  const sel = (id, label, ops) => `<select id="${id}" name="${id.slice(3)}" aria-label="${label}">${ops.map(([v, n]) => `<option value="${v}">${n}</option>`).join('')}</select>`;

  const P = {
    '': {
      title: t('Surrogacy in Mexico, led by parents | MIRACLE Surrogacy', 'Gestación subrogada en México | MIRACLE Surrogacy'),
      desc: t('Surrogacy programs in Cancún, Mexico City and Mérida from $58,800. Founded in 2014 by two dads who built their own family this way. See every payment before you call.', 'Programas de gestación subrogada en Cancún, Ciudad de México y Mérida desde $58,800 USD. Fundada en 2014 por dos papás que formaron así su familia.'),
      body: () => `<section class="apertura"><div class="escena">
  <div class="album" role="group" aria-label="${t('Families with their newborns', 'Familias con sus recién nacidos')}">
    ${[F_SOFA, F_BEACH, F_CLOSE, F_TWINS, F_FOREHEAD, F_COUPLE, F_RED, F_BED].map(([n, alt]) => foto(n, alt, '(max-width:860px) 45vw, 28vw', 'loading="lazy" fetchpriority="low"')).join('\n    ')}
  </div>
  <div class="hero__foto">${foto('smile', t('A dad smiles, cheek to cheek with his sleeping newborn, who is wrapped in the MIRACLE blanket', 'Un papá sonríe mejilla con mejilla con su recién nacido dormido, envuelto en la mantita de MIRACLE'), '(max-width:860px) 170vw, 100vw', `fetchpriority="high" onload="document.documentElement.classList.add('listo')" onerror="this.onload()"`)}</div>
  <div class="hero__txt">
    <h1 data-letras>${t('Let’s bring your baby home', 'Vamos a traer a tu bebé a casa')}</h1>
    <p class="lead">${t('Surrogacy in Mexico, guided by two dads who built their own family this way.', 'Gestación subrogada en México, de la mano de dos papás que formaron así su familia.')}</p>
    <div class="actions">${agenda()}<a class="btn btn--text" href="#plan">${t('See your cost and dates', 'Ver tu costo y tus fechas')}</a></div>
  </div>
  <div class="album__txt"><h2>${t('One blanket, every kind of family', 'Una mantita, todo tipo de familias')}</h2><p>${t('Couples, single parents, parents of twins. You’ll spot it in photo after photo.', 'Parejas, mamás y papás solteros, papás de gemelos. La vas a ver foto tras foto.')}</p></div>
</div></section>

<section class="aguarda" id="waiting" aria-labelledby="late-h"><div class="ag__fijo"><canvas aria-hidden="true"></canvas>
  <div class="letra-c">${[t('You already know the name.', 'Ya sabes cómo se va a llamar.'), t('You know which room it is.', 'Ya sabes cuál va a ser su cuarto.'), t('You’ve held everyone else’s baby', 'Has cargado a los bebés de todos'), t('and smiled all the way home.', 'y sonreíste hasta llegar a casa.'), t('You’ve run the numbers at two in the morning.', 'Has hecho cuentas a las dos de la mañana.'), t('And you still want this.', 'Y lo sigues queriendo.')].map((x) => `<p>${x}</p>`).join('')}</div>
  <div class="late"><h2 id="late-h">${t('Then, one day, this.', 'Y un día, esto.')}</h2><p>${t('In week 6 to 7, an ultrasound picks up a heartbeat.', 'En la semana 6 a 7, un ultrasonido encuentra un latido.')}</p>
    <button type="button" class="late__btn"><span>${t('Hold to listen', 'Mantén presionado para oírlo')}</span></button><p class="late__nota">${t('Recreated sound', 'Sonido recreado')}</p></div>
  <p class="dice">${t('It’s a short word. You’ve been waiting a long time to say it.', 'Es una palabra corta. Llevas mucho esperando decirla.')}</p>
</div></section>

<section class="section fundadores"><div class="wrap">
  <h2 class="frase-grande" data-tinta>${t('Brian and Henry know what it is to wait for that phone call.', 'Brian y Henry saben lo que es esperar esa llamada.')}</h2>
  <div class="fundadores__in">
    <figure class="f1">${foto('founders', t('Brian and Henry Yaden holding their newborn daughter Patricia', 'Brian y Henry Yaden cargan a su hija recién nacida, Patricia'), '(max-width:860px) 92vw, 44vw')}<figcaption>${t('With Patricia, their first daughter, in 2014', 'Con Patricia, su primera hija, en 2014')}</figcaption></figure>
    <div class="fundadores__txt"><p>${t('Their two daughters were born through surrogacy. There were bumps along the way, and those bumps are the reason MIRACLE exists.', 'Sus dos hijas nacieron por gestación subrogada. Hubo tropiezos en el camino, y por esos tropiezos existe MIRACLE.')}</p>
      <p>${t('Today more than 75 people work in Cancún, Mexico City and Mérida, and the agency reports over 250 births a year. You reach your team any day by Zoom, phone, text or email.', 'Hoy trabajan más de 75 personas en Cancún, Ciudad de México y Mérida, y la agencia reporta más de 250 nacimientos al año. Tu equipo responde todos los días por Zoom, teléfono, mensaje o correo.')}</p>
      <a class="btn btn--line" href="${l}about/">${t('Meet the team', 'Conoce al equipo')}</a></div>
    <figure class="f2">${foto('yaden-family', t('Brian, Henry and Patricia with newborn Lourdes', 'Brian, Henry y Patricia con Lourdes recién nacida'), '(max-width:860px) 60vw, 26vw')}<figcaption>${t('With Lourdes, in 2019', 'Con Lourdes, en 2019')}</figcaption></figure>
    <a class="sello" href="https://www.growingfamilies.org/partner/miracle-surrogacy/"><img src="${r}img/growing-families.webp" width="300" height="300" alt="" loading="lazy"><span>${t('Verified by Growing Families, an independent organization', 'Verificada por Growing Families, organización independiente')}</span></a>
  </div>
</div></section>

<div class="banda" aria-hidden="true"><p data-corre="-1"><span>Cancún</span> <span>${t('Mexico City', 'Ciudad de México')}</span> <span>Mérida</span> <span>Cancún</span> <span>${t('Mexico City', 'Ciudad de México')}</span></p></div>

<section class="section plan" id="plan"><div class="wrap">
  <h2>${t('Start with where you are', 'Empieza por donde estás')}</h2>
  <form id="frase" class="solo-js"><p class="frase">
    ${t('I have', 'Tengo')} ${sel('fr-program', t('What you have', 'Qué tienes'), [['embryos', t('embryos ready', 'embriones listos')], ['own', t('my own eggs', 'mis propios óvulos')], ['donor', t('no eggs yet, I need a donor', 'que buscar donante de óvulos')]])}${t(', I live in', ', vivo en')} ${sel('fr-country', t('Where you live', 'Dónde vives'), [['us', t('the United States', 'Estados Unidos')], ['ca', t('Canada', 'Canadá')], ['au', 'Australia'], ['other', t('another country', 'otro país')]])}
    ${t('and I’m', 'y')} ${sel('fr-hiv', t('HIV status of the biological father', 'Situación del padre biológico respecto al VIH'), [['', t('not living with HIV', 'no vivo con VIH')], ['1', t('living with HIV', 'vivo con VIH')]])}${t('. On the birth certificate I want', '. En el acta quiero')} <span class="junto">${sel('fr-route', t('Names on the birth certificate', 'Nombres en el acta'), [['judicial', t('only our names', 'solo nuestros nombres')], ['standard', t('the biological father and surrogate', 'al padre biológico y la gestante')]])}.</span>
  </p></form>
  <div class="plan__out solo-js" id="plan-out" aria-live="polite">
    <div><p class="label">${t('Estimated total', 'Total estimado')}</p><b id="pl-total"></b><p id="pl-total-n"></p></div>
    <div><p class="label">${t('To sign', 'Para firmar')}</p><b id="pl-sign"></b><p id="pl-sign-n"></p></div>
    <div><p class="label">${t('Your baby could be born', 'Tu bebé podría nacer')}</p><b id="pl-born"></b><p id="pl-born-n"></p></div>
  </div>
  <div class="plan__pie solo-js"><div id="pl-guia" class="guide"></div><div class="actions"><a class="btn" id="pl-link" href="${l}costs/#estimate">${t('See every payment', 'Ver cada pago')}</a>${agenda('btn btn--line')}</div></div>
  <p class="small solo-js">${t('U.S. dollars. Dates assume you sign today and the first transfer works, adding up MIRACLE’s average times. It is an estimate, not a quote or a medical forecast.', 'Dólares estadounidenses. Las fechas suponen que firmas hoy y que funciona la primera transferencia, sumando los tiempos promedio de MIRACLE. Es un estimado, no una cotización ni un pronóstico médico.')}</p>
  <noscript><ul class="ticks">${PROGRAMAS.map(([, n, pr, s]) => `<li>${n}: ${pr}, ${s}</li>`).join('')}</ul><p><a href="${l}costs/">${t('Compare programs', 'Compara programas')}</a></p></noscript>
</div></section>

<section class="amanecer solo-js" id="sunrise" data-ciudad="cun" aria-labelledby="am-frase">
  <div class="am-escena" aria-hidden="true"><canvas></canvas><i class="am-noche"></i><i class="am-sol"></i><p class="am-hora" id="am-hora"></p>
    <div class="am-tierra"><svg class="am-mex" viewBox="0 0 1440 130" preserveAspectRatio="xMidYMax slice"><path d="M0 118L120 104 260 88C330 74 360 44 420 38 450 32 470 48 500 42 540 26 575 30 610 52 650 74 720 98 800 102 860 98 930 64 985 16L1000 9 1022 11 1036 18C1090 68 1160 102 1250 112L1440 122V131H0Z"/></svg><svg class="am-mid" viewBox="0 0 1440 130" preserveAspectRatio="xMidYMax slice"><path d="M0 131V112${Array.from({ length: 48 }, (_, k) => `q15 ${-(9 + (k * 37) % 17)} 30 ${[3, -4, 2, -3, 4, -2][k % 6]}`).join('')}V131Z"/></svg><span class="am-mar"><b></b><b></b><b></b><b></b><b></b><b></b></span></div></div>
  <div class="wrap"><div class="am-txt"><h2 id="am-frase"></h2><p>${t('It’s the month your baby could be born, going by MIRACLE’s average times. Nobody can promise a date. The sunrise, we can work out.', 'Es el mes en que podría nacer tu bebé, según los tiempos promedio de MIRACLE. Nadie puede prometer una fecha. El amanecer sí se puede calcular.')}</p></div>
    <div class="am-pie"><fieldset><legend>${t('City of your program', 'Ciudad de tu programa')}</legend><div>${[['cun', 'Cancún'], ['mex', t('Mexico City', 'Ciudad de México')], ['mid', 'Mérida']].map(([v, n], k) => `<label><input type="radio" name="ciudad" value="${v}"${k ? '' : ' checked'}><span>${n}</span></label>`).join('')}</div></fieldset><button type="button" class="btn btn--white" id="am-guarda">${t('Save this sunrise', 'Guardar este amanecer')}</button></div></div>
</section>

<section class="noche" data-parto="4">${CIELO}<div class="wrap">
  <div class="head"><h2>${t('You pay as the pregnancy moves forward', 'Pagas conforme avanza el embarazo')}</h2><p class="lead">${t('This is the program with your own embryos. If there is no pregnancy, you don’t owe the balance.', 'Así va el programa con tus embriones. Si no hay embarazo, no debes el saldo.')}</p></div>
  ${ruta([F_CONSULT, F_GARDEN, F_PLAN, F_SHOWER, F_FOREHEAD, F_BEACH], [
    paso(0, t('Week one', 'Primera semana'), t('You sign', 'Firmas'), `<p>${t('You talk through your options, send your lab results and choose a program. Your embryos travel to a partner clinic in Mexico.', 'Hablan de tus opciones, mandas tus estudios y eliges programa. Tus embriones viajan a una clínica aliada en México.')}</p>`, G.jessika, [6900, t('$6,900 plus shipping', '$6,900 más el envío')]),
    paso(1, t('8 to 10 weeks', '8 a 10 semanas'), t('You meet your surrogate', 'Conoces a tu gestante'), `<p>${t('You receive her name, photo and profile. The transfer follows once she is ready.', 'Recibes su nombre, foto y perfil. La transferencia se hace cuando ella está lista.')}</p>`, G.karla, [6900, t('Nothing due', 'Sin pago')]),
    paso(2, t('Week 6 to 7', 'Semana 6 a 7'), t('There’s a heartbeat', 'Hay latido'), `<p>${t('An ultrasound confirms the pregnancy. Now you pay the balance from signing, nine months of care and your surrogate’s monthly food support.', 'Un ultrasonido confirma el embarazo. Ahora pagas el saldo de la firma, nueve meses de atención y el apoyo mensual de alimentación a la gestante.')}</p>`, G.diego, [35050, '$28,150']),
    paso(3, t('Weeks 16 and 24', 'Semanas 16 y 24'), t('You follow the pregnancy', 'Sigues el embarazo'), `<p>${t('You join ultrasounds by video and can visit on a checkup day. The agency fee comes at week 16. Week 24 covers the delivery and your surrogate’s final payment, held in escrow.', 'Te conectas a los ultrasonidos por video y puedes ir un día de consulta. En la semana 16 van los honorarios. La semana 24 cubre el parto y el pago final a la gestante, que queda en depósito.')}</p>`, '', [58800, t('$3,850, then $19,900', '$3,850 y luego $19,900')]),
    paso(4, t('Birth', 'Nacimiento'), t('Your baby is born', 'Nace tu bebé'), `<p>${t('At a partner hospital in the city of your program.', 'En un hospital aliado de la ciudad de tu programa.')}</p>`, '', [58800, t('Program paid in full', 'Programa pagado')]),
    paso(5, t('2 to 4 weeks later', '2 a 4 semanas después'), t('You fly home', 'Vuelas a casa'), `<p>${t('Birth certificate, then passport, then your flight. Times depend on your country.', 'Acta, pasaporte y vuelo, en ese orden. Los tiempos dependen de tu país.')}</p>`, G.jesus, [58800, '']),
  ].join('\n  '), `<div class="medidor"><p><span>${t('Paid so far', 'Llevas pagado')}</span><b id="medidor-n">$6,900</b></p><div class="medidor__bar" aria-hidden="true"><i id="medidor-i" style="width:12%"></i></div><p class="medidor__de">${t('of $58,800', 'de $58,800')}</p></div>`)}
  <p class="small">${t('Outside this total:', 'Fuera de este total:')} ${term('escrow', t('a $4,000 refundable escrow', 'un fondo reembolsable de $4,000'))}, ${t('shipping', 'el envío')}, ${term('glue', 'embryo glue')} ${t('($1,426 per transfer), your travel and the', '($1,426 por transferencia), tu viaje y el')} ${term('judicial', t('judicial process', 'proceso judicial'))}.</p>
  <div class="actions"><a class="btn btn--line" href="${l}journey/">${t('See each step in detail', 'Ver cada paso a detalle')}</a></div>
</div></section>

<section class="section ellas"><div class="wrap">
  <figure>${foto('garden', t('Surrogates laugh with a MIRACLE team member over a meal in a garden', 'Gestantes ríen con alguien del equipo de MIRACLE durante una comida en un jardín'), '(max-width:1300px) 92vw, 1240px')}</figure>
  <div class="ellas__in"><div class="duo__txt"><h2>${t('How she is treated is part of your story too', 'Cómo la tratan a ella también es parte de tu historia')}</h2>
    <a class="btn btn--line" href="${l}questions/#g-surrogate">${t('Questions about your surrogate', 'Preguntas sobre tu gestante')}</a></div>
    <ul><li><h3>${t('She stays home', 'Sigue en su casa')}</h3><p>${t('She already has children, and lives with her family throughout.', 'Ya tiene hijos y vive con su familia todo el embarazo.')}</p></li><li><h3>${t('She is visited first', 'La visitan antes')}</h3><p>${t('A licensed social worker goes to her home before she is accepted.', 'Una trabajadora social titulada va a su casa antes de aceptarla.')}</p></li><li><h3>${t('She is heard', 'La escuchan')}</h3><p>${t('Counseling during the pregnancy and after the birth.', 'Apoyo psicológico durante el embarazo y después del parto.')}</p></li><li><h3>${t('She gets more than a payment', 'Recibe más que un pago')}</h3><p>${t('A foundation funded by the Yadens helps with study, maternity clothes and school supplies.', 'Una fundación que pagan los Yaden apoya con estudios, ropa de maternidad y útiles escolares.')}</p></li></ul></div>
</div></section>

<section class="section voces"><div class="wrap"><div class="voces__head"><h2>${t('From parents who’ve been here', 'De papás que ya pasaron por aquí')}</h2>
  <div class="flechas solo-js"><button type="button" data-tira="-1" aria-label="${t('Previous', 'Anterior')}"></button><button type="button" data-tira="1" aria-label="${t('Next', 'Siguiente')}"></button></div></div>
  <ul class="tira" id="tira" tabindex="0" aria-label="${t('What parents say', 'Lo que dicen los padres')}">
    ${cita(t('“The entire MIRACLE Surrogacy team took away my anxiety at every step.”', '«El equipo de MIRACLE Surrogacy me quitó la ansiedad en cada paso».'), `Tony Farley, ${t('USA', 'EE. UU.')}`)}
    ${cita(t('“They have always made us feel like we are family.”', '«Siempre nos han hecho sentir de la familia».'), `Alex ${t('and', 'y')} Michael Thompson, ${t('USA', 'EE. UU.')}`)}
    ${cita(t('“MIRACLE Surrogacy was the obvious choice after we met Brian and the clinic staff in Cancun.”', '«MIRACLE Surrogacy fue la opción obvia después de conocer a Brian y al personal de la clínica en Cancún».'), 'Simon Romeo, Australia')}
  </ul>
  <p class="small">${t('Quotes from MIRACLE’s website, shortened. MIRACLE can also put you in touch with parents who have been through its programs.', 'Citas del sitio de MIRACLE, resumidas y traducidas del inglés. MIRACLE también puede ponerte en contacto con padres que ya pasaron por sus programas.')}</p>
</div></section>

<section class="section"><div class="wrap estrecho">
  <div class="duo__txt"><h2>${t('The questions people ask last', 'Las preguntas que se dejan al final')}</h2><p class="lead">${t('Start with them. They decide everything else.', 'Empieza por ellas. De ahí depende todo lo demás.')}</p><a class="btn btn--line" href="${l}questions/">${t('Read all the answers', 'Leer todas las respuestas')}</a></div>
  <div class="faq">${['legal', 'certificate', 'mind', 'no-pregnancy'].map((id) => pregunta(buscar(id), 'h-')).join('\n')}</div>
</div></section>`,
    },

    'costs/': {
      title: t('Cost of surrogacy in Mexico, payment by payment | MIRACLE', 'Costo de la gestación subrogada en México | MIRACLE'),
      desc: t('MIRACLE Surrogacy programs from $58,800. Build your own estimate and see what is due when you sign, at the heartbeat and at weeks 16 and 24.', 'Programas de MIRACLE Surrogacy desde $58,800 USD. Arma tu estimado y ve qué pagas al firmar, con el latido y en las semanas 16 y 24.'),
      body: () => `<section class="pagehead pagehead--sol"><div class="solar" aria-hidden="true">${foto('couple-red', '', '(max-width:860px) 36vw, 34vw', 'fetchpriority="high"')}</div><div class="wrap"><h1 data-letras>${t('What it costs, and when you pay it', 'Cuánto cuesta y cuándo lo pagas')}</h1><p class="lead">${t('Every program covers the first embryo transfer, standard pregnancy care, your surrogate’s payments and an uncomplicated delivery. Prices in U.S. dollars.', 'Todos los programas cubren la primera transferencia de embrión, la atención estándar del embarazo, los pagos a la gestante y un parto sin complicaciones. Precios en dólares.')}</p></div></section>
<section class="wrap" aria-label="${t('Programs', 'Programas')}"><ul class="programas">${PROGRAMAS.map(([v, n, pr, s, d]) => `<li${v === 'donor' ? ' class="destaca"' : ''}><h2>${n}</h2><p class="programas__p"><b>${pr}</b><span>${s}</span></p><p>${d}</p><a class="btn btn--line solo-js" href="#estimate" data-program="${v}">${t('Estimate this one', 'Calcular este')}</a></li>`).join('\n')}</ul></section>

<section class="section" id="estimate"><div class="wrap"><div class="head"><h2>${t('Build your estimate', 'Arma tu estimado')}</h2><p class="lead">${t('Change the options and watch each payment move.', 'Cambia las opciones y ve cómo se mueve cada pago.')}</p></div>
<noscript><p class="lead">${t('The estimate needs JavaScript. Every price is in the lists on this page.', 'El estimado necesita JavaScript. Todos los precios están en las listas de esta página.')}</p></noscript>
<form class="calc" id="calc"><div class="calc__in">
  <fieldset><legend>${t('Program', 'Programa')}</legend>
    ${[['embryos', t('I have embryos', 'Ya tengo embriones'), t('Shipped to a partner clinic in Mexico', 'Se envían a una clínica aliada en México')], ['own', t('My own eggs', 'Mis propios óvulos'), t('Egg collection in Mexico', 'Obtención de óvulos en México')], ['donor', t('A MIRACLE egg donor', 'Una donante de MIRACLE'), t('Donor compensation included as a range', 'Incluye la compensación de la donante como rango')], ['guaranteed', 'Guaranteed Baby', t('Fixed fee, with medical requirements', 'Cuota fija, con requisitos médicos')]].map(([v, n, s], i) => `<label class="opt"><input type="radio" name="program" value="${v}" data-name="${esc(n)}"${i ? '' : ' checked'}><span>${n}<small>${s}</small></span></label>`).join('\n    ')}
  </fieldset>
  <div id="calc-options" class="calc__in">
  <fieldset><legend>${t('Embryo transfers to plan for', 'Transferencias que quieres prever')}</legend><div class="steps3">${[1, 2, 3].map((n) => `<label><input type="radio" name="transfers" value="${n}"${n === 1 ? ' checked' : ''}><span>${n}</span></label>`).join('')}</div><p class="small" style="margin-top:.7rem">${t('The first is included. From the fourth on they are free or half price, depending on your embryos.', 'La primera está incluida. A partir de la cuarta son gratis o a mitad de precio, según tus embriones.')}</p></fieldset>
  <fieldset><legend>${t('Your situation', 'Tu situación')}</legend>
    ${[['shipping', t('Ship from the continental U.S.', 'Envío desde EE. UU. continental'), t('About $4,900. Other places vary.', 'Unos $4,900. Desde otros lugares varía.')], ['hiv', t('HIV+ program', 'Programa VIH+'), t('$5,000 for your surrogate, and sperm washing if you need new embryos', '$5,000 para la gestante, y lavado de semen si necesitas embriones nuevos')], ['pgt', t('Chromosome testing (PGT)', 'Estudio cromosómico (PGT)'), t('$7,850 for up to 5 embryos', '$7,850 hasta por 5 embriones')], ['glue', 'Embryo glue', t('$1,426 per transfer. Always used with shipped embryos.', '$1,426 por transferencia. Siempre se usa con embriones enviados.')], ['twins', t('If it’s twins', 'Si son gemelos'), t('$7,000, plus $5,000 more in refundable escrow', '$7,000, más $5,000 extra de fondo reembolsable')], ['amparo', t('Only your names on the birth certificate', 'Solo sus nombres en el acta'), t('Judicial process, about $7,500 paid to the attorney', 'Proceso judicial, unos $7,500 que se pagan al abogado')]].map(([v, n, s]) => `<label class="opt" id="o-${v}"><input type="checkbox" name="${v}"><span>${n}<small>${s}</small></span></label>`).join('\n    ')}
  </fieldset></div>
  <a class="calc__bar" href="#payments"><span>${t('Estimated total', 'Total estimado')}</span><b id="calc-bar"></b></a></div>
  <div class="calc__out" id="payments"><h3>${t('Your payments', 'Tus pagos')}</h3><ol class="stages" id="calc-stages"></ol>
    <p class="total"><span>${t('Estimated total, USD', 'Total estimado, USD')}</span><b id="calc-total" aria-live="polite"></b></p>
    <p class="small" id="calc-note"></p>
    <p class="small">${t('Published prices, not a quote. Your contract sets the final amounts. Travel, newborn intensive care and special medical care are not included.', 'Son precios publicados, no una cotización. Tu contrato fija los montos finales. No incluye viaje, cuidados intensivos del recién nacido ni atención médica especial.')}</p>
    <div class="actions">${agenda()}<a class="btn btn--line" id="calc-send" href="mailto:${CORREO}">${t('Email this estimate', 'Enviar este estimado')}</a></div>
    <div class="mini"><button type="button" class="linkish" id="calc-copy">${t('Copy a link to it', 'Copiar enlace')}</button><button type="button" class="linkish" id="calc-print">${t('Print it', 'Imprimir')}</button></div></div>
</form></div></section>


<section class="section section--sky"><div class="wrap duo" style="align-items:start">
  <div><h2>${t('What can add to the price', 'Lo que puede subir el precio')}</h2><p class="lead" style="margin-top:1.2rem">${t('Better to see it here than halfway through.', 'Mejor verlo aquí que a medio camino.')}</p></div>
  <table><tbody>${[[t('Second or third transfer', 'Segunda o tercera transferencia'), '$6,900', t('each', 'cada una')], [t('Fourth transfer onward', 'Cuarta transferencia en adelante'), t('Free or $3,450', 'Gratis o $3,450'), t('free with ', 'gratis con embriones con ') + term('pgt', t('PGT-tested', 'PGT')) + t(' embryos, ', ', ') + term('glue', 'embryo glue') + t(' every time and one clinic', ' cada vez y una sola clínica')], [t('Another egg collection', 'Otra obtención de óvulos'), '$11,500', t('plus donor. The second is included if the first gives 0 or 1 embryo with a MIRACLE donor.', 'más donante. La segunda se incluye si la primera da 0 o 1 embrión con donante de MIRACLE.')], [t('C-section', 'Cesárea'), t('About $2,500', 'Unos $2,500'), t('taken from your ', 'sale de tu ') + term('escrow', t('refundable escrow', 'fondo reembolsable'))], [t('Twins', 'Gemelos'), '$7,000', t('plus $5,000 in refundable escrow', 'más $5,000 de fondo reembolsable')], [term('judicial', t('Judicial process', 'Proceso judicial')), t('About $7,500', 'Unos $7,500'), t('paid directly to the attorney', 'se paga directo al abogado')], [t('Newborn intensive care', 'Cuidados intensivos del bebé'), t('Not included', 'No incluido'), t('ask your insurer before you sign', 'pregunta a tu aseguradora antes de firmar')]].map(([a, b, c]) => `<tr><th scope="row">${a}</th><td class="num" style="white-space:normal">${b}<small>${c}</small></td></tr>`).join('')}</tbody></table>
</div></section>
<section class="section"><div class="wrap duo" style="align-items:start"><div class="duo__txt"><h2>${t('Included at no extra cost', 'Incluido sin costo extra')}</h2></div>
  <ul class="ticks"><li>${t('A DNA test during the pregnancy.', 'Una prueba de ADN durante el embarazo.')}</li><li>${t('A second egg collection cycle if a MIRACLE donor’s first gives no embryos or only one. You cover the donor.', 'Un segundo ciclo de obtención de óvulos si el primero con donante de MIRACLE da cero o un embrión. Tú cubres a la donante.')}</li><li>${t('A $3,500 credit and free embryo glue if a standard match takes more than 12 weeks once embryos are ready.', 'Un crédito de $3,500 y embryo glue gratis si una asignación estándar pasa de 12 semanas con embriones listos.')}</li><li>${t('Help with birth certificate, passport and embassy appointments.', 'Apoyo con acta, pasaporte y citas en la embajada.')}</li></ul></div></section>`,
    },

    'journey/': {
      title: t('How surrogacy in Mexico works, step by step | MIRACLE', 'Cómo funciona la gestación subrogada en México | MIRACLE'),
      desc: t('Tests, embryos, your surrogate, the pregnancy and the papers to fly home. What happens at each step with MIRACLE Surrogacy and how long it takes.', 'Estudios, embriones, gestante, embarazo y papeles para volver a casa. Qué pasa en cada paso con MIRACLE Surrogacy y cuánto tarda.'),
      body: () => `<section class="pagehead pagehead--sol"><div class="solar" aria-hidden="true">${foto('dads-sofa', '', '(max-width:860px) 36vw, 34vw', 'fetchpriority="high"')}</div><div class="wrap"><h1 data-letras>${t('How it works, step by step', 'Cómo funciona, paso a paso')}</h1><p class="lead">${t('You travel to Mexico once or twice before the birth, then stay a few weeks with your baby while the papers are done.', 'Viajas a México una o dos veces antes del parto, y luego te quedas unas semanas con tu bebé mientras salen los papeles.')}</p>
<div class="actions"><a class="btn btn--line" href="#home">${t('How long until you fly home?', '¿Cuánto falta para volver a casa?')}</a></div></div></section>
<section class="noche" data-parto="8">${CIELO}<div class="wrap"><h2 class="vh">${t('The steps', 'Los pasos')}</h2>${ruta([F_CONSULT, ['team', t('The MIRACLE team around a meeting table', 'El equipo de MIRACLE alrededor de una mesa de juntas')], ['dad-kiss', t('A dad kisses his newborn’s forehead', 'Un papá besa la frente de su recién nacido')], F_PLAN, F_GARDEN, F_RED, F_TWINS, F_SHOWER, F_FOREHEAD], `  ${paso(0, t('At home', 'En casa'), t('Free call and lab tests', 'Llamada gratis y estudios'), `<p>${t('You talk with a journey ambassador. If you go ahead, your own doctor can run the tests:', 'Hablas con un embajador. Si decides seguir, tu propio médico puede hacerte los estudios:')}</p><ul class="ticks"><li>${t('Semen analysis, no more than 3 months before your deposit', 'Análisis de semen, máximo 3 meses antes del depósito')}</li><li>${t('HIV, syphilis, hepatitis B and C, no more than 6 months before', 'VIH, sífilis, hepatitis B y C, máximo 6 meses antes')}</li><li>${t('With your own eggs: day 2 or 3 ultrasound, hormone panel, thyroid, prolactin and vaginal cultures', 'Con tus óvulos: ultrasonido del día 2 o 3, perfil hormonal, tiroides, prolactina y cultivos vaginales')}</li><li>${t('A copy of your passport and a client information form', 'Copia de tu pasaporte y un formulario de datos')}</li></ul>`, G.jessika)}
  ${paso(1, t('About one week', 'Cerca de una semana'), t('Egg donor and contract', 'Donante y contrato'), `<p>${t('If you need a donor, you choose five from the database in order of preference. Your pick is held for 7 days while you sign and make the first payment. She then has a final medical check.', 'Si necesitas donante, eliges cinco de la base de datos en orden de preferencia. Se aparta 7 días mientras firmas y haces el primer pago. Después ella pasa una última revisión médica.')}</p>`, G.frida)}
  ${paso(2, t('2 business days in Mexico', '2 días hábiles en México'), t('Sperm deposit', 'Depósito de semen'), `<p>${t('At a partner clinic in Cancún, Mexico City or Mérida. Plan 3 days if you are in the HIV+ program. With shipped embryos you skip this step.', 'En una clínica aliada de Cancún, Ciudad de México o Mérida. Calcula 3 días si estás en el programa VIH+. Con embriones enviados te saltas este paso.')}</p>`)}
  ${paso(3, t('4 to 6 weeks', '4 a 6 semanas'), t('Eggs become embryos', 'De óvulos a embriones'), `<p>${t('The donor is prepared, eggs are collected and fertilized, and embryos grow for up to 6 days. You can add chromosome testing (PGT).', 'Se prepara a la donante, se obtienen y fecundan los óvulos, y los embriones crecen hasta 6 días. Puedes sumar el estudio cromosómico (PGT).')}</p>`, G.karla)}
  ${paso(4, t('8 to 10 weeks', '8 a 10 semanas'), t('Your surrogate and the transfer', 'Tu gestante y la transferencia'), `<p>${t('MIRACLE assigns a surrogate who has passed every screening and sends you her name, photo and profile. One embryo is transferred. Special conditions can take longer.', 'MIRACLE asigna a una gestante que ya pasó todas las evaluaciones y te manda su nombre, foto y perfil. Se transfiere un embrión. Las condiciones especiales pueden tardar más.')}</p>`)}
  ${paso(5, t('Week 6 to 7', 'Semana 6 a 7'), t('The heartbeat', 'El latido'), `<p>${t('An ultrasound confirms the pregnancy. Your coordinator stays with you from here, and you join appointments by video.', 'Un ultrasonido confirma el embarazo. Tu coordinador sigue contigo desde aquí y te conectas a las consultas por video.')}</p>`, G.diego)}
  ${paso(6, t('Week 12 to 15', 'Semana 12 a 15'), t('Legal papers begin', 'Empiezan los papeles legales'), `<p>${t('If you choose the judicial process, the file is put together now so it can be submitted within 3 days of the birth.', 'Si eliges el proceso judicial, el expediente se arma ahora para presentarlo en los 3 días siguientes al parto.')}</p>`, G.jesus)}
  ${paso(7, t('Second trimester', 'Segundo trimestre'), t('Meet her in person', 'Conócela en persona'), `<p>${t('Most parents visit around now, on a day she has a checkup.', 'La mayoría de los padres la visita por estas fechas, un día que ella tiene consulta.')}</p>`)}
  ${paso(8, t('Birth', 'Nacimiento'), t('Your baby is born', 'Nace tu bebé'), `<p>${t('At a partner hospital in the city of your program. Births are usually by scheduled C-section. Ask the doctor what that means for your surrogate.', 'En un hospital aliado de la ciudad de tu programa. Suelen ser cesáreas programadas. Pregunta al médico qué implica para tu gestante.')}</p>`)}`)}</div></section>

<section class="section" id="home"><div class="wrap duo" style="align-items:start">
  <div class="duo__txt"><h2>${t('How long until you fly home?', '¿Cuánto falta para volver a casa?')}</h2><p class="lead">${t('It depends on your citizenship and on the birth certificate you choose.', 'Depende de tu nacionalidad y del acta de nacimiento que elijas.')}</p>
  <form id="way" style="width:100%;display:grid;gap:1.5rem">
    <div><label for="way-country">${t('Your baby’s passport will be from', 'El pasaporte de tu bebé será de')}</label><select id="way-country" name="country"><option value="us">${t('United States', 'Estados Unidos')}</option><option value="ca">${t('Canada', 'Canadá')}</option><option value="au">Australia</option><option value="other">${t('Another country', 'Otro país')}</option></select></div>
    <fieldset class="calc" style="display:block"><legend>${t('Birth certificate', 'Acta de nacimiento')}</legend>
      <label class="opt"><input type="radio" name="route" value="judicial" checked><span>${t('Only your names', 'Solo sus nombres')}<small>${t('Judicial process, about $7,500. Required for single women.', 'Proceso judicial, unos $7,500 USD. Obligatorio para mujeres solteras.')}</small></span></label>
      <label class="opt"><input type="radio" name="route" value="standard"><span>${t('Biological father and surrogate', 'Padre biológico y gestante')}<small>${t('Faster, but you finish the legal steps at home', 'Más rápido, pero terminas los trámites legales en tu país')}</small></span></label></fieldset>
  </form></div>
  <div class="home-out" aria-live="polite"><p class="label">${t('In Mexico after the birth', 'En México después del parto')}</p><b class="big" id="way-time">${t('2 to 4 weeks', '2 a 4 semanas')}</b><p id="way-names">${t('With the judicial process, about 4 weeks. Without it, 2 to 3 weeks for the U.S. and Canada and about 3 for Australia.', 'Con el proceso judicial, unas 4 semanas. Sin él, 2 a 3 semanas para EE. UU. y Canadá, y unas 3 para Australia.')}</p><p id="way-note"></p><p class="small">${t('Averages from MIRACLE. Courts, registries and consulates set their own pace, so book flexible flights.', 'Promedios de MIRACLE. Juzgados, registros y consulados llevan su ritmo: reserva vuelos flexibles.')}</p></div>
</div></section>


<section class="section"><div class="wrap duo" style="align-items:start">
  <div class="duo__txt"><h2>${t('Where the law stands', 'Cómo está la ley')}</h2>${persona('p-jesus', 'Jesús Herrera', t('manages the legal liaison and exit process', 'dirige el enlace legal y el proceso de salida'))}</div>
  <div class="prose">${buscar('legal')[2]}<p><a href="https://miraclesurrogacy.com/2026/10/is-surrogacy-legal-in-mexico-2026/">${t('Read MIRACLE’s full article on the 2026 ruling', 'Lee el artículo de MIRACLE sobre el fallo de 2026 (en inglés)')}</a></p></div>
</div></section>`,
    },

    'about/': {
      title: t('Brian, Henry and the MIRACLE Surrogacy team', 'Brian, Henry y el equipo de MIRACLE Surrogacy'),
      desc: t('Two dads with two daughters born through surrogacy, and a team of more than 75 in Cancún, Mexico City and Mérida. Verified by Growing Families.', 'Dos papás con dos hijas nacidas por gestación subrogada y un equipo de más de 75 personas en Cancún, Ciudad de México y Mérida.'),
      body: () => `<section class="pagehead pagehead--foto">${foto('team', t('The MIRACLE team, in blue shirts, around a meeting table', 'El equipo de MIRACLE, de camisa azul, alrededor de una mesa de juntas'), '100vw', 'fetchpriority="high"')}<div class="wrap"><h1 data-letras>${t('A family first, then an agency', 'Primero una familia, después una agencia')}</h1></div></section>
<section class="section"><div class="wrap duo duo--photo"><figure>${foto('yaden-family', t('Brian, Henry and Patricia with newborn Lourdes in November 2019', 'Brian, Henry y Patricia con Lourdes recién nacida en noviembre de 2019'), '(max-width:820px) 92vw, 46vw')}<figcaption>${t('The Yadens with newborn Lourdes, November 2019.', 'Los Yaden con Lourdes recién nacida, noviembre de 2019.')}</figcaption></figure>
  <ol class="hitos"><li><b>2014</b><p>${t('Patricia is born through surrogacy in Thailand. Her dads, Brian and Henry Yaden, start MIRACLE that same year.', 'Patricia nace por gestación subrogada en Tailandia. Sus papás, Brian y Henry Yaden, fundan MIRACLE ese mismo año.')}</p></li><li><b>2019</b><p>${t('Her sister Lourdes arrives. By then they knew the waiting and the paperwork from the inside, including the parts that went wrong.', 'Llega su hermana Lourdes. Para entonces ya conocían por dentro la espera y el papeleo, también lo que salió mal.')}</p></li><li><b>${t('Today', 'Hoy')}</b><p>${t('MIRACLE recruits and screens its own surrogates and egg donors, without middlemen. It works with couples of any orientation, single parents and people living with HIV.', 'MIRACLE recluta y evalúa a sus propias gestantes y donantes, sin intermediarios. Trabaja con parejas de cualquier orientación, madres y padres solteros y personas que viven con VIH.')}</p></li></ol></div></section>
<section class="section section--sky"><div class="wrap"><div class="head"><h2>${t('The people who’ll guide you', 'Quienes te van a acompañar')}</h2><p class="lead">${t('They lead a team of more than 75 on the ground in Mexico.', 'Encabezan un equipo de más de 75 personas en México.')}</p></div>
  <div class="people">${[['p-mario', 'Mario Lara', t('Chief Operating Officer', 'Director de operaciones')], ['p-jessika', 'Jessika Tiscareño', t('Journey ambassadors, your first call', 'Embajadores, tu primera llamada')], ['p-justin', 'Justin Khoo', t('Advisor for parents in Australia and New Zealand', 'Asesor para padres en Australia y Nueva Zelanda')], ['p-diego', 'Diego Martos', t('Journey coordination, until you’re home', 'Coordinación, hasta que llegues a casa')], ['p-karla', 'Karla Moncada', t('Clinical services', 'Servicios clínicos')], ['p-frida', 'Frida Tejeda', t('Egg donor coordination', 'Coordinación de donantes')], ['p-jesus', 'Jesús Herrera', t('Legal liaison and exit process', 'Enlace legal y proceso de salida')], ['p-alex', 'Alex Garcia', t('Concierge while you’re in Mexico', 'Concierge durante tu estancia en México')]].map(([f, n, p]) => `<div class="person">${foto(f, t('Portrait of ', 'Retrato de ') + n, '(max-width:560px) 45vw, 18rem')}<h3>${n}</h3><p>${p}</p></div>`).join('\n')}</div>
</div></section>
<section class="section section--sky"><div class="wrap"><div class="badge"><img src="${r}img/growing-families.webp" width="300" height="300" alt="${t('Growing Families Verified badge', 'Sello Verified de Growing Families')}" loading="lazy"><div class="duo__txt"><h2>${t('Checked by someone outside', 'Revisada por alguien de fuera')}</h2><p>${t('Growing Families, an independent organization that guides intended parents, reviewed MIRACLE’s costs, processes, legal compliance and treatment of surrogates before giving it its Verified badge.', 'Growing Families, organización independiente que orienta a futuros padres, revisó los costos, los procesos, el cumplimiento legal y el trato a las gestantes antes de darle su sello Verified.')}</p><a href="https://www.growingfamilies.org/partner/miracle-surrogacy/">${t('Verify it on the Growing Families site', 'Compruébalo en el sitio de Growing Families')}</a></div></div></div></section>
<section class="section"><div class="wrap duo duo--photo"><figure>${foto('lunch', t('Surrogates and MIRACLE staff at a garden gathering in Cancún', 'Gestantes y equipo de MIRACLE reunidos en un jardín en Cancún'), '(max-width:820px) 92vw, 46vw')}</figure><div class="duo__txt"><h2>${t('A foundation for the women who make it possible', 'Una fundación para las mujeres que lo hacen posible')}</h2><p>${t('The Miracle Surrogacy Foundation is a Florida non-profit funded by the Yaden family. It gives surrogates financial help beyond their program payments, maternity clothes, school supplies for their children and support to study.', 'La Miracle Surrogacy Foundation es una organización sin fines de lucro de Florida que financia la familia Yaden. Da a las gestantes apoyo económico aparte de sus pagos, ropa de maternidad, útiles escolares para sus hijos y ayuda para estudiar.')}</p><a class="btn btn--line" href="https://miraclesurrogacy.com/foundation/">${t('See the foundation’s work', 'Ver el trabajo de la fundación')}</a></div></div></section>
<section class="section section--sky" id="cities"><div class="wrap"><div class="head"><h2>${t('Three cities in Mexico', 'Tres ciudades en México')}</h2></div><div class="cities">
  <div><h3>Cancún</h3><p>${t('Main office: Av. Acanceh, Mz 2, Lt 3, 3rd floor, SM 11, 77504. Partner clinic and hospital in the city.', 'Oficina principal: Av. Acanceh, Mz 2, Lt 3, piso 3, SM 11, 77504. Clínica y hospital aliados en la ciudad.')}</p><p><a href="https://www.google.com/maps/search/?api=1&amp;query=Miracle+Surrogacy+Av.+Acanceh+Canc%C3%BAn">${t('Open in Google Maps', 'Abrir en Google Maps')}</a></p></div>
  <div><h3>${t('Mexico City', 'Ciudad de México')}</h3><p>${t('Partner clinic and hospital, and the embassies most parents need for the passport. The 2026 court ruling applies here.', 'Clínica y hospital aliados, y las embajadas que la mayoría necesita para el pasaporte. Aquí aplica el fallo de 2026.')}</p></div>
  <div><h3>Mérida</h3><p>${t('Partner clinic and hospital in the capital of Yucatán.', 'Clínica y hospital aliados en la capital de Yucatán.')}</p></div></div>
  <p class="small" style="margin-top:2rem">${t('Visits are by appointment. Ask for the address of the city you choose.', 'Las visitas son con cita. Pide la dirección de la ciudad que elijas.')}</p></div></section>`,
    },

    'questions/': {
      title: t('Surrogacy in Mexico: your questions answered | MIRACLE', 'Preguntas sobre gestación subrogada en México | MIRACLE'),
      desc: t('Is it legal? Whose name is on the birth certificate? What if the transfer fails? Plain answers about surrogacy in Mexico with MIRACLE.', '¿Es legal? ¿Qué nombre va en el acta? ¿Y si falla la transferencia? Respuestas claras sobre la gestación subrogada en México con MIRACLE.'),
      body: () => `<section class="pagehead pagehead--sol"><div class="solar" aria-hidden="true">${foto('lunch', '', '(max-width:860px) 36vw, 34vw', 'fetchpriority="high"')}</div><div class="wrap"><h1 data-letras>${t('Plain answers to hard questions', 'Respuestas claras a preguntas difíciles')}</h1>
<div class="find solo-js"><label for="find">${t('Search the answers', 'Busca en las respuestas')}</label><input type="search" id="find" placeholder="${t('twins, passport, HIV', 'gemelos, pasaporte, VIH')}" autocomplete="off"><p class="small" id="find-n" role="status"></p></div></div></section>
<section class="wrap faq faq--indice"><nav class="indice" aria-label="${t('Topics', 'Temas')}"><ul>${F.map(([id, n]) => `<li><a href="#g-${id}">${n}</a></li>`).join('')}</ul></nav><div>
${F.map(([id, n, qs]) => `<section class="faq__group" id="g-${id}"><h2>${n}</h2>${qs.map((x) => pregunta(x)).join('\n')}</section>`).join('\n')}
</div></section>`,
      ld: () => ({ '@type': 'FAQPage', mainEntity: F.flatMap((g) => g[2]).map(([, q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: plano(a) } })) }),
    },

    'card/': {
      title: t('Contact card | MIRACLE Surrogacy', 'Tarjeta de contacto | MIRACLE Surrogacy'),
      desc: t('Save MIRACLE Surrogacy’s contact details, book a free call or estimate your cost.', 'Guarda el contacto de MIRACLE Surrogacy, agenda una llamada gratis o calcula tu costo.'),
      sola: true,
      body: () => `<div class="carta">
  <div class="carta__top"><a href="${l}">${t('Visit the site', 'Ver el sitio')}</a>${idiomas}</div>
  <h1 class="vh">MIRACLE Surrogacy</h1>
  <div class="tarjeta" id="tarjeta"><div class="tarjeta__in">
    <div class="cara cara--a"><img class="cara__logo" src="${r}img/logo-white.webp" width="566" height="106" alt="Miracle Surrogacy"><p>${t('Surrogacy in Mexico,<br>led by parents', 'Gestación subrogada en México,<br>de la mano de papás')}</p><p class="cara__pie">Cancún, ${t('Mexico City', 'Ciudad de México')}, Mérida</p></div>
    <div class="cara cara--b"><img src="${r}img/qr-card.svg" width="330" height="330" alt="${t('QR code that opens this card', 'Código QR que abre esta tarjeta')}"><div><b>MIRACLE Surrogacy</b><p>${TELV}<br>${CORREO.replace('@', '@<wbr>')}</p><p>${t('Scan to open this card', 'Escanea para abrir esta tarjeta')}</p></div></div>
  </div></div>
  <button type="button" class="voltear solo-js" id="voltear" aria-pressed="false">${t('Turn it over for the QR', 'Voltéala para ver el QR')}</button>
  <div class="carta__acc">
    <a class="btn" id="guardar" href="miracle.vcf" download="MIRACLE-Surrogacy.vcf">${t('Save contact', 'Guardar contacto')}</a>
    ${agenda('btn btn--line')}
    <ul class="accesos">
      <li><a href="tel:${TEL}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 3.5 9 4l1.2 4-2 1.6a13 13 0 0 0 6.200 6.200l1.600-2 4 1.200.5 2.500c.2 1.500-1 3-2.500 3C10.500 20.500 3.500 13.500 3.500 6c0-1.500 1.500-2.700 3-2.500Z"/></svg>${t('Call', 'Llamar')}</a></li>
      <li><a href="mailto:${CORREO}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.500 6h17v12.500h-17zM4 6.500l8 6.500 8-6.500"/></svg>${t('Email', 'Correo')}</a></li>
      <li><a href="${MAPA}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-6.300 7-11.500a7 7 0 0 0-14 0C5 14.700 12 21 12 21ZM12 12a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5Z"/></svg>${t('Map', 'Mapa')}</a></li>
      <li><button type="button" id="compartir"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3.500M7.500 7.500 12 3l4.500 4.500M5 12v8.500h14V12"/></svg>${t('Share', 'Compartir')}</button></li>
    </ul>
    <p class="carta__hora" data-hours>${t('10 am to 6 pm Eastern', '10:00 a 18:00, hora del Este')}</p>
    <p class="carta__links"><button type="button" class="linkish solo-js" id="grande">${t('Show the QR full screen', 'Ver el QR en pantalla completa')}</button><a href="miracle-qr.png" download="MIRACLE-QR.png">${t('Download the QR image', 'Descargar la imagen del QR')}</a><a href="${l}#plan">${t('See your cost and dates', 'Ver tu costo y tus fechas')}</a><a href="https://instagram.com/miraclesurrogacy">Instagram</a></p>
    <p class="carta__cred">${t('Design proposal by', 'Propuesta de diseño de')} <a href="https://lukoffmon.github.io/WebDesignLKM/">LKM’r Company</a></p>
  </div>
  <dialog id="qr-grande" aria-label="${t('QR code', 'Código QR')}"><img src="${r}img/qr-card.svg" width="600" height="600" alt="${t('QR code that opens this card', 'Código QR que abre esta tarjeta')}"><p>${t('Point a phone camera here', 'Apunta aquí la cámara del teléfono')}</p><form method="dialog"><button class="btn btn--line">${t('Close', 'Cerrar')}</button></form></dialog>
</div>`,
    },
  };
  const x = P[p], cuerpo = x.body();
  return { ...x, ORG, NAV, inicio: t('Home', 'Inicio'), html: x.sola ? `<main id="main">\n${cuerpo}\n</main>` : `${cabeza}\n<main id="main">\n${cuerpo}\n${cierre}\n</main>\n${pie}` };
}

for (const p of PAGINAS) {
  const x = contenido('en', p), y = contenido('es', p), r = p ? '../' : '', url = URL_BASE + p;
  const grafo = [x.ORG, { '@type': 'WebPage', '@id': url, url, name: x.title, description: x.desc, inLanguage: ['en-US', 'es-MX'], about: { '@id': x.ORG['@id'] } }];
  const nombre = x.NAV.find((n) => n[0] === p);
  if (nombre) grafo.push({ '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: x.inicio, item: URL_BASE }, { '@type': 'ListItem', position: 2, name: nombre[1], item: url }] });
  if (x.ld) grafo.push(x.ld());
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(x.title)}</title>
<meta name="description" content="${esc(x.desc)}">
<meta name="robots" content="noindex"><!-- quitar al cerrar trato con MIRACLE Surrogacy -->
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="en" href="${url}">
<link rel="alternate" hreflang="es" href="${url}?lang=es">
<link rel="alternate" hreflang="x-default" href="${url}">
<meta name="theme-color" content="${x.sola ? '#fbe6ee' : '#ffffff'}">
<meta property="og:type" content="website"><meta property="og:site_name" content="MIRACLE Surrogacy"><meta property="og:locale" content="en_US"><meta property="og:locale:alternate" content="es_MX">
<meta property="og:title" content="${esc(x.title)}"><meta property="og:description" content="${esc(x.desc)}"><meta property="og:url" content="${url}">
<meta property="og:image" content="${URL_BASE}img/og.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="A dad smiles, cheek to cheek with his newborn">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${r}img/icon-32.png" sizes="32x32"><link rel="apple-touch-icon" href="${r}img/icon-180.png">
<link rel="preload" href="${r}fonts/newsreader.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="${r}fonts/figtree.woff2" as="font" type="font/woff2" crossorigin>${p ? '' : `
<link rel="preload" as="image" href="img/smile-1400.webp" imagesrcset="${FOTOS.smile[0].map((w) => `img/smile-${w}.webp ${w}w`).join(', ')}" imagesizes="(max-width:860px) 170vw, 100vw" fetchpriority="high">`}
<script>${ARRANQUE}</script>${p ? '' : `<script>${ENTRADA}</script>`}
<link rel="stylesheet" href="${r}${version('styles.css')}">
<script src="${r}${version('zonas.js')}" defer></script>
<script src="${r}${version('app.js')}" defer></script>${p ? '' : `
<script src="${version('manta.js')}" defer></script>
<script src="${version('escenas.js')}" defer></script>`}
<script type="speculationrules">{"prefetch":[{"where":{"and":[{"href_matches":"${r || './'}*"},{"not":{"href_matches":"${r || './'}*.*"}}]},"eagerness":"moderate"}]}</script>
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': grafo }).replace(/</g, '\\u003c')}</script>
</head>
<body${x.sola ? ' class="es-carta"' : ''}>
${p ? '' : `<section id="manta" aria-labelledby="manta-h"><canvas aria-hidden="true"></canvas><h2 id="manta-h" data-es="Hay alguien que queremos presentarte">There’s someone we’d like you to meet</h2><button type="button" class="btn manta__abre" data-es="Levanta la mantita">Lift the blanket</button></section>
`}<div id="page">
${x.html}
</div>
<template id="t-es" data-title="${esc(y.title)}" data-desc="${esc(y.desc)}">
${y.html}
</template>
<script>${CAMBIO}</script>
<div id="avisos" role="status"></div>
</body>
</html>
`;
  fs.mkdirSync(path.join(RAIZ, p), { recursive: true });
  fs.writeFileSync(path.join(RAIZ, p, 'index.html'), html);
  for (const [L, q] of [['en', x], ['es', y]]) if (q.desc.length > 170 || q.title.length > 62) console.warn('largo:', L, p, q.title.length, q.desc.length);
  // Direcciones de la primera versión (es/…): llevan a la misma página en español.
  if (p !== 'card/') {
    const a = '../'.repeat(p ? 2 : 1) + p + '?lang=es';
    fs.mkdirSync(path.join(RAIZ, 'es', p), { recursive: true });
    fs.writeFileSync(path.join(RAIZ, 'es', p, 'index.html'), `<!DOCTYPE html>
<html lang="es-MX"><head><meta charset="utf-8"><title>${esc(y.title)}</title><meta name="robots" content="noindex"><link rel="canonical" href="${url}"><script>location.replace(${JSON.stringify(a)}+location.hash)</script><meta http-equiv="refresh" content="0;url=${a}"></head><body><p><a href="${a}">MIRACLE Surrogacy en español</a></p></body></html>
`);
  }
}
console.log('Listo:', PAGINAS.length, 'páginas con dos idiomas');
