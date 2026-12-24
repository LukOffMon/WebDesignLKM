#!/usr/bin/env node
// Escribe las páginas estáticas de MIRACLE Surrogacy en inglés (raíz) y español (es/).
// Uso: node miracle-surrogacy/_tools/construir.mjs
// Todo el texto vive aquí como t(inglés, español). Las cifras de la calculadora viven en app.js (objeto P).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const URL_BASE = 'https://lukoffmon.github.io/WebDesignLKM/miracle-surrogacy/';
const FOTOS = JSON.parse(fs.readFileSync(path.join(RAIZ, '_tools/fotos.json'), 'utf8'));
const LLAMADA = 'https://miraclesurrogacy.com/schedule/', TEL = '+17867893080', TELV = '+1 (786) 789-3080', CORREO = 'info@miraclesurrogacy.com';
const PAGINAS = ['', 'costs/', 'journey/', 'about/', 'questions/'];

function sitio(L) {
  const t = (en, es) => (L === 'en' ? en : es);
  const esc = (s) => s.replace(/&(?!\w+;|#)/g, '&amp;').replace(/"/g, '&quot;');
  const plano = (s) => s.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').replace(/ ([.,;:?!])/g, '$1').trim();
  let r = ''; // prefijo relativo a la carpeta del sitio
  let l = ''; // prefijo relativo a la raíz del idioma
  const foto = (n, alt, sizes = '100vw', extra = 'loading="lazy"') => {
    const [ws, k] = FOTOS[n], w = ws.at(-1);
    return `<img src="${r}img/${n}-${w}.webp" srcset="${ws.map((x) => `${r}img/${n}-${x}.webp ${x}w`).join(', ')}" sizes="${sizes}" width="${w}" height="${Math.round(w * k)}" alt="${esc(alt)}" ${extra} decoding="async">`;
  };
  const agenda = (cls = 'btn') => `<a class="${cls}" href="${LLAMADA}">${t('Book a free call', 'Agenda una llamada gratis')}</a>`;
  const persona = (f, nombre, puesto) => `<div class="guide">${foto(f, '', '56px')}<span><b>${nombre}</b>${puesto}</span></div>`;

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
  const pregunta = ([id, q, a], pre = '') => `<details id="${pre}${id}"><summary>${q}</summary><div class="prose">${a}</div></details>`;
  const buscar = (id) => F.flatMap((g) => g[2]).find((x) => x[0] === id);

  /* ---------- Piezas ---------- */
  const NAV = [['costs/', t('Costs', 'Costos')], ['journey/', t('How it works', 'Cómo funciona')], ['about/', t('Who we are', 'Quiénes somos')], ['questions/', t('Questions', 'Preguntas')]];
  const cabeza = (p) => `<a class="skip" href="#main">${t('Skip to content', 'Saltar al contenido')}</a>
<aside class="demo" aria-label="${t('Notice', 'Aviso')}">${t('Design proposal by LKM’r. The official site is <a href="https://miraclesurrogacy.com/">miraclesurrogacy.com</a>.', 'Propuesta de diseño de LKM’r. El sitio oficial es <a href="https://miraclesurrogacy.com/">miraclesurrogacy.com</a>.')}</aside>
<header class="top"><div class="wrap top__in">
  <a class="top__logo" href="${l || './'}"><img src="${r}img/logo.webp" width="566" height="106" alt="${t('Miracle Surrogacy, home', 'Miracle Surrogacy, inicio')}"></a>
  <button class="menu" type="button" aria-expanded="false" aria-controls="nav">${t('Menu', 'Menú')}</button>
  <nav class="nav" id="nav" aria-label="${t('Main', 'Principal')}"><ul>
    ${NAV.map(([h, n]) => `<li><a href="${l}${h}"${h === p ? ' aria-current="page"' : ''}>${n}</a></li>`).join('\n    ')}
    <li><a href="${r}${L === 'en' ? 'es/' : ''}${p}" hreflang="${t('es', 'en')}" lang="${t('es', 'en')}">${t('Español', 'English')}</a></li>
  </ul></nav>
  <span class="top__cta">${agenda()}</span>
</div></header>`;
  const cierre = () => `<section class="section start" id="start"><div class="wrap start__grid">
  <div>
    <h2>${t('Tell us about the family you’re hoping for', 'Cuéntanos de la familia que esperas')}</h2>
    <p class="lead">${t('The first call is free. Bring your questions, your budget and your doubts.', 'La primera llamada es gratis. Trae tus preguntas, tu presupuesto y tus dudas.')}</p>
    <div class="actions">${agenda('btn btn--white')}</div>
    <dl class="contact">
      <dt>${t('Phone, 10 am to 6 pm Eastern', 'Teléfono, 10:00 a 18:00 hora del Este')}</dt><dd><a href="tel:${TEL}">${TELV}</a></dd>
      <dt>${t('Email', 'Correo')}</dt><dd><a href="mailto:${CORREO}">${CORREO}</a></dd>
      <dt>${t('Main office', 'Oficina principal')}</dt><dd>Av. Acanceh, Mz 2, Lt 3, ${t('3rd floor', 'piso 3')}, SM 11<br>77504 Cancún, ${t('Mexico', 'México')}</dd>
    </dl>
  </div>
  <form id="write" novalidate action="mailto:${CORREO}" method="post" enctype="text/plain">
    <h3 style="color:var(--indigo)">${t('Prefer to write first?', '¿Prefieres escribir primero?')}</h3>
    <div><label for="name">${t('Your name', 'Tu nombre')}</label><input type="text" id="name" name="name" autocomplete="name" required aria-describedby="name-err"><p class="err" id="name-err" role="alert"></p></div>
    <div><label for="country">${t('Country you live in', 'País donde vives')}</label><input type="text" id="country" name="country" autocomplete="country-name" required aria-describedby="country-err"><p class="err" id="country-err" role="alert"></p></div>
    <div><label for="from">${t('Where you’re starting from', 'Tu punto de partida')}</label><select id="from" name="from">
      ${[t('I’m still finding out', 'Apenas me estoy informando'), t('I have embryos', 'Ya tengo embriones'), t('I’ll use my own eggs', 'Usaré mis óvulos'), t('I need an egg donor', 'Necesito donante de óvulos')].map((o) => `<option>${o}</option>`).join('')}
    </select></div>
    <div><label for="msg">${t('What would you like to know? (optional)', '¿Qué te gustaría saber? (opcional)')}</label><textarea id="msg" name="msg" rows="4"></textarea></div>
    <button class="btn" type="submit">${t('Write the email', 'Armar el correo')}</button>
    <p class="small">${t('This opens your email app with the message ready to send. Nothing is stored on this site. Leave out medical details until you speak with the team.', 'Abre tu aplicación de correo con el mensaje listo para enviar. Este sitio no guarda nada. Deja los datos médicos para cuando hables con el equipo.')}</p>
    <div id="write-done" hidden role="status"><label for="write-text">${t(`Didn’t open? Copy this and send it to ${CORREO}`, `¿No se abrió? Copia esto y envíalo a ${CORREO}`)}</label><textarea id="write-text" readonly rows="5"></textarea></div>
  </form>
</div></section>`;
  const pie = (p) => `<footer class="foot"><div class="wrap">
  <div class="foot__top"><img src="${r}img/logo.webp" width="226" height="42" alt="Miracle Surrogacy" loading="lazy">
  <ul>${NAV.map(([h, n]) => `<li><a href="${l}${h}">${n}</a></li>`).join('')}
    <li><a href="https://instagram.com/miraclesurrogacy">Instagram</a></li><li><a href="https://www.facebook.com/miraclesurrogacy/">Facebook</a></li><li><a href="https://www.youtube.com/@miraclesurrogacyllc">YouTube</a></li><li><a href="https://www.tiktok.com/@miraclesurrogacy">TikTok</a></li>
    <li><a href="${r}card/">${t('Contact card', 'Tarjeta de contacto (en inglés)')}</a></li>
    <li><a href="https://miraclesurrogacy.com/privacy-policy/">${t('Privacy', 'Privacidad')}</a></li></ul></div>
  <div class="prose">
    <p>${t('Prices in U.S. dollars, as published by MIRACLE and checked on December 24, 2026. They can change until you sign a contract. This site gives general information, not medical or legal advice.', 'Precios en dólares estadounidenses, publicados por MIRACLE y revisados el 24 de diciembre de 2026. Pueden cambiar hasta que firmes contrato. Este sitio da información general, no consejo médico ni legal.')}</p>
    <p>${t('MIRACLE Surrogacy® and its logo are trademarks of MIRACLE Surrogacy, LLC. Photos from its official website. Site design by <a href="https://lukoffmon.github.io/WebDesignLKM/">LKM’r Company</a>.', 'MIRACLE Surrogacy® y su logotipo son marcas de MIRACLE Surrogacy, LLC. Fotos de su sitio oficial. Diseño del sitio: <a href="https://lukoffmon.github.io/WebDesignLKM/">LKM’r Company</a>.')}</p>
  </div></div></footer>`;
  const ORG = { '@type': 'Organization', '@id': 'https://miraclesurrogacy.com/#org', name: 'MIRACLE Surrogacy', legalName: 'MIRACLE Surrogacy, LLC', url: 'https://miraclesurrogacy.com/', logo: URL_BASE + 'img/logo.webp', foundingDate: '2014', founder: [{ '@type': 'Person', name: 'Brian Yaden' }, { '@type': 'Person', name: 'Henry Yaden' }], telephone: TELV, email: CORREO, address: { '@type': 'PostalAddress', streetAddress: 'Av. Acanceh, Mz 2, Lt 3, 3rd floor, SM 11', addressLocality: 'Cancún', addressRegion: 'Quintana Roo', postalCode: '77504', addressCountry: 'MX' }, sameAs: ['https://instagram.com/miraclesurrogacy', 'https://www.facebook.com/miraclesurrogacy/', 'https://www.youtube.com/@miraclesurrogacyllc', 'https://www.tiktok.com/@miraclesurrogacy'] };

  const ETAPAS = [
    [t('When you sign', 'Al firmar'), 6900, t('First embryo transfer and your surrogate’s screening and preparation', 'Primera transferencia y la evaluación y preparación de tu gestante')],
    [t('When there is a heartbeat, week 6 to 7', 'Con latido, semana 6 a 7'), 28150, t('Balance deferred from signing, nine months of care, and monthly food support for your surrogate', 'Saldo diferido de la firma, nueve meses de atención y apoyo mensual de alimentación a la gestante')],
    [t('Week 16', 'Semana 16'), 3850, t('Agency fee', 'Honorarios de la agencia')],
    [t('Week 24', 'Semana 24'), 19900, t('Your surrogate’s final payment, held in escrow, and the delivery', 'Pago final a la gestante, que queda en depósito, y el parto')],
  ];
  const usd = (n) => '$' + n.toLocaleString('en-US');
  if (ETAPAS.reduce((a, e) => a + e[1], 0) !== 58800) throw new Error('Las etapas no suman 58,800');

  /* ---------- Páginas ---------- */
  const caminos = [
    ['embryos', t('I have embryos', 'Ya tengo embriones'), t('Embryos you already have', 'Con embriones que ya tienes'), '$58,800', 'embryos',
      [t('$6,900 plus shipping when you sign. The rest waits until there is a heartbeat.', '$6,900 más el envío al firmar. El resto espera hasta que haya latido.'), t('A licensed shipper brings them to a partner clinic in Mexico. From the continental U.S. it costs about $4,900.', 'Un transportista autorizado los lleva a una clínica aliada en México. Desde EE. UU. continental cuesta unos $4,900.'), t('Matching and transfer usually take 8 to 10 weeks from the day they arrive.', 'La asignación y la transferencia suelen tomar de 8 a 10 semanas desde que llegan.')]],
    ['eggs', t('I’ll use my own eggs', 'Usaré mis óvulos'), t('Your own eggs', 'Con tus propios óvulos'), '$65,650', 'own',
      [t('You start at home with an ultrasound and a hormone panel, so the doctor can approve the plan.', 'Empiezas en casa con un ultrasonido y un perfil hormonal, para que el médico apruebe el plan.'), t('Egg collection, embryology and the first transfer are in the price.', 'El precio incluye la obtención de óvulos, la embriología y la primera transferencia.'), t('This is also the route for single women, with a sperm donor if needed.', 'También es el camino para mujeres solteras, con donante de semen si hace falta.')]],
    ['donor', t('I need an egg donor', 'Necesito donante de óvulos'), t('A MIRACLE egg donor', 'Con una donante de MIRACLE'), '$65,650', 'donor',
      [t('Add your donor’s compensation, usually $9,900 to $12,900.', 'Suma la compensación de la donante, por lo general de $9,900 a $12,900.'), t('Nearly 300 screened donors who work only with MIRACLE, or frozen eggs ready to use.', 'Casi 300 donantes evaluadas que trabajan solo con MIRACLE, u óvulos congelados listos para usar.'), t('You pick five in order of preference. Your choice is held for 7 days.', 'Eliges cinco en orden de preferencia. Tu elección se aparta por 7 días.')]],
    ['hiv', t('I’m living with HIV', 'Vivo con VIH'), t('HIV+ parents, with embryos from washed sperm', 'Padres con VIH, con embriones de semen lavado'), '$63,800', 'embryos&amp;hiv=1',
      [t('Need new embryos? The program starts at $65,650 plus your donor, sperm washing ($6,500) and $5,000 for your surrogate.', '¿Necesitas embriones nuevos? El programa inicia en $65,650 más la donante, el lavado de semen ($6,500) y $5,000 para la gestante.'), t('You show 6 months of viral load history and a recent undetectable result.', 'Presentas 6 meses de historial de carga viral y un resultado reciente indetectable.'), t('Plan 3 business days in Mexico for the deposit.', 'Calcula 3 días hábiles en México para el depósito.')]],
  ];

  const parada = (cuando, titulo, cuerpo, guia = '') => `<li class="stop"><p class="stop__when">${cuando}</p><span class="stop__dot" aria-hidden="true"></span><div class="stop__body"><h3>${titulo}</h3>${cuerpo}${guia}</div></li>`;
  const G = {
    get jessika() { return persona('p-jessika', 'Jessika Tiscareño', t('leads the journey ambassadors, your first call', 'dirige a los embajadores, tu primera llamada')); },
    get frida() { return persona('p-frida', 'Frida Tejeda', t('coordinates egg donors', 'coordina a las donantes de óvulos')); },
    get karla() { return persona('p-karla', 'Karla Moncada', t('manages clinical services', 'dirige los servicios clínicos')); },
    get diego() { return persona('p-diego', 'Diego Martos', t('manages the journey coordinators, with you until you’re home', 'dirige a los coordinadores, contigo hasta que llegues a casa')); },
    get jesus() { return persona('p-jesus', 'Jesús Herrera', t('manages the legal liaison and exit process', 'dirige el enlace legal y el proceso de salida')); },
  };

  const P = {
    '': {
      title: t('Surrogacy in Mexico, led by parents | MIRACLE Surrogacy', 'Gestación subrogada en México | MIRACLE Surrogacy'),
      desc: t('Surrogacy programs in Cancún, Mexico City and Mérida from $58,800. Founded in 2014 by two dads who built their own family this way. See every payment before you call.', 'Programas de gestación subrogada en Cancún, Ciudad de México y Mérida desde $58,800 USD. Fundada en 2014 por dos papás que formaron así su familia.'),
      body: () => `<section class="hero"><div class="wrap hero__in">
  <div class="hero__txt">
    <h1>${t('Surrogacy in Mexico, led by parents who did it first', 'Gestación subrogada en México, de la mano de papás que ya la vivieron')}</h1>
    <p class="lead">${t('Brian and Henry Yaden became dads through surrogacy in 2014 and started MIRACLE that year. Today their team walks you from the first call to the flight home with your baby.', 'Brian y Henry Yaden se convirtieron en papás por gestación subrogada en 2014 y ese año fundaron MIRACLE. Hoy su equipo te acompaña desde la primera llamada hasta el vuelo a casa con tu bebé.')}</p>
    <div class="actions">${agenda()}<a class="btn btn--line" href="${l}costs/#estimate">${t('Estimate your cost', 'Calcula tu costo')}</a></div>
    <p class="hero__call">${t('Or call', 'O llama al')} <a href="tel:${TEL}">${TELV}</a>${t(', 10&nbsp;am to 6&nbsp;pm Eastern', ', de 10:00 a 18:00 hora del&nbsp;Este')}</p>
  </div>
  <div class="hero__media"><div class="swaddle">${foto('dads-sofa', t('Two dads on a sofa hold their newborn, with the MIRACLE blanket over one shoulder', 'Dos papás en un sofá cargan a su recién nacido, con la mantita de MIRACLE al hombro'), '(max-width:860px) 100vw, 55vw', 'fetchpriority="high"')}</div></div>
</div></section>

<section class="section section--sky" id="paths"><div class="wrap">
  <div class="head"><h2>${t('Where are you starting from?', '¿Desde dónde empiezas?')}</h2><p class="lead">${t('Your price and first steps depend on this.', 'De esto dependen tu precio y tus primeros pasos.')}</p></div>
  <div class="paths">
    <div class="paths__tabs" role="tablist" aria-orientation="vertical" aria-label="${t('Starting point', 'Punto de partida')}">${caminos.map(([id, n]) => `<button type="button" role="tab" id="t-${id}" aria-controls="p-${id}">${n}</button>`).join('')}</div>
    <div>${caminos.map(([id, , h, precio, q, li]) => `<div class="path" role="tabpanel" id="p-${id}" aria-labelledby="t-${id}"><h3>${h}</h3><p class="path__price"><small>${t('Program from, in U.S. dollars', 'Programa desde, en dólares')}</small>${precio}</p><ul class="ticks">${li.map((x) => `<li>${x}</li>`).join('')}</ul><div class="actions"><a class="btn btn--line" href="${l}costs/?p=${q}#estimate">${t('See every payment', 'Ver cada pago')}</a></div></div>`).join('\n')}</div>
  </div>
</div></section>

<section class="section"><div class="wrap duo duo--photo">
  <figure>${foto('founders', t('Brian and Henry Yaden holding their newborn daughter Patricia', 'Brian y Henry Yaden cargan a su hija recién nacida, Patricia'), '(max-width:820px) 92vw, 46vw')}<figcaption>${t('Brian, Henry and their first daughter, Patricia, born in November 2014.', 'Brian, Henry y su primera hija, Patricia, nacida en noviembre de 2014.')}</figcaption></figure>
  <div class="duo__txt"><h2>${t('They’ve waited for the same phone call', 'Ellos también esperaron esa llamada')}</h2>
    <div class="prose"><p>${t('Brian and Henry have two daughters, both born through surrogacy. There were bumps along the way, and those are the reason MIRACLE exists.', 'Brian y Henry tienen dos hijas, las dos por gestación subrogada. Hubo tropiezos en el camino, y por eso existe MIRACLE.')}</p>
    <p>${t('The agency now counts more than 75 people in Cancún, Mexico City and Mérida, and reports over 250 births a year. You reach your team any day by Zoom, phone, text or email.', 'Hoy la agencia suma más de 75 personas en Cancún, Ciudad de México y Mérida, y reporta más de 250 nacimientos al año. Tu equipo responde todos los días por Zoom, teléfono, mensaje o correo.')}</p></div>
    <a class="btn btn--line" href="${l}about/">${t('Meet the team', 'Conoce al equipo')}</a></div>
</div></section>

<section class="section section--sky"><div class="wrap">
  <div class="head"><h2>${t('From first call to flight home', 'De la primera llamada al vuelo a casa')}</h2><p class="lead">${t('Someone different leads each part. You’ll know who, and when.', 'Cada parte la lleva alguien distinto. Vas a saber quién y cuándo.')}</p></div>
  <div class="along"><ol class="trail">
    ${parada(t('Week one', 'Primera semana'), t('Call, tests and contract', 'Llamada, estudios y contrato'), `<p>${t('You talk through your options, send your lab results and choose a program.', 'Hablan de tus opciones, mandas tus estudios y eliges programa.')}</p>`, G.jessika)}
    ${parada(t('4 to 6 weeks', '4 a 6 semanas'), t('Your embryos', 'Tus embriones'), `<p>${t('Two business days in Mexico for the sperm deposit. If you already have embryos, they are shipped and you skip this trip.', 'Dos días hábiles en México para el depósito de semen. Si ya tienes embriones, se envían y te ahorras este viaje.')}</p>`, G.karla)}
    ${parada(t('8 to 10 weeks', '8 a 10 semanas'), t('Your surrogate and the transfer', 'Tu gestante y la transferencia'), `<p>${t('You receive her name, photo and profile. The transfer follows once she is ready.', 'Recibes su nombre, foto y perfil. La transferencia se hace cuando ella está lista.')}</p>`)}
    ${parada(t('Nine months', 'Nueve meses'), t('The pregnancy', 'El embarazo'), `<p>${t('You join ultrasounds by video and can visit her on a checkup day.', 'Te conectas a los ultrasonidos por video y puedes visitarla un día de consulta.')}</p>`, G.diego)}
    ${parada(t('2 to 4 weeks', '2 a 4 semanas'), t('Papers and home', 'Papeles y a casa'), `<p>${t('Birth certificate, then passport, then your flight. Times depend on your country.', 'Acta, pasaporte y vuelo, en ese orden. Los tiempos dependen de tu país.')}</p>`, G.jesus)}
  </ol>${foto('dads-close', t('Two dads look down at their newborn asleep on a MIRACLE blanket', 'Dos papás miran a su recién nacida dormida sobre la mantita de MIRACLE'), '21rem')}</div>
  <a class="btn btn--line" href="${l}journey/">${t('See each step in detail', 'Ver cada paso a detalle')}</a>
</div></section>

<section class="section"><div class="wrap duo">
  <div class="duo__txt"><h2>${t('You pay as the pregnancy moves forward', 'Pagas conforme avanza el embarazo')}</h2>
    <div class="prose"><p>${t('If you bring your own embryos, you sign with $6,900 plus shipping. The next payment comes only after a heartbeat. No pregnancy, no balance due.', 'Si traes tus embriones, firmas con $6,900 más el envío. El siguiente pago llega solo cuando hay latido. Si no hay embarazo, no debes el saldo.')}</p>
    <p>${t('Outside this total: a $4,000 refundable medical escrow, shipping, embryo glue ($1,426 per transfer), your travel and the judicial process.', 'Fuera de este total: un fondo médico reembolsable de $4,000, el envío, el embryo glue ($1,426 por transferencia), tu viaje y el proceso judicial.')}</p></div>
    <a class="btn btn--line" href="${l}costs/">${t('Compare programs and extras', 'Compara programas y extras')}</a></div>
  <div><ul class="stages">${ETAPAS.map(([n, a, w]) => `<li class="stage"><span class="stage__name">${n}</span><span class="stage__amt">${usd(a)}</span><span class="stage__bar" aria-hidden="true"><i style="--w:${(a / 28150 * 100).toFixed(1)}%"></i></span><span class="stage__what">${w}</span></li>`).join('')}</ul>
  <p class="total"><span>${t('Program with your own embryos', 'Programa con tus embriones')}</span><b>$58,800</b></p></div>
</div></section>

<section class="section section--sky"><div class="wrap">
  <div class="head"><h2>${t('The blanket goes home with them', 'La mantita se va a casa con ellos')}</h2><p class="lead">${t('You’ll spot it in every one of these photos. MIRACLE can also put you in touch with parents who have been through its programs.', 'La vas a encontrar en cada una de estas fotos. MIRACLE también puede ponerte en contacto con padres que ya pasaron por sus programas.')}</p></div>
  <div class="album">
    ${foto('couple-close', t('A mother and father lean over their newborn', 'Una mamá y un papá se inclinan sobre su recién nacido'), '(max-width:700px) 92vw, 32rem')}
    ${foto('dad-forehead', t('A dad rests his forehead against his baby’s', 'Un papá junta su frente con la de su bebé'), '(max-width:700px) 46vw, 19rem')}
    ${foto('twins-beach', t('A couple by the sea in Cancún with their twins', 'Una pareja junto al mar en Cancún con sus gemelos'), '(max-width:700px) 46vw, 25rem')}
    ${foto('twins-dads', t('Two dads lean over their newborn twins on a bed', 'Dos papás se inclinan sobre sus gemelos recién nacidos en una cama'), '(max-width:700px) 92vw, 44rem')}
    ${foto('dad-bed', t('A smiling dad lies next to his sleeping baby', 'Un papá sonríe acostado junto a su bebé dormido'), '(max-width:700px) 92vw, 32rem')}
  </div>
  <div class="quotes">
    <figure class="quote"><blockquote${L === 'es' ? '' : ''}><p>${t('“Every surrogacy journey is stressful, even when everything goes perfectly to plan. The entire MIRACLE Surrogacy team took away my anxiety at every step.”', '«Todo proceso de gestación subrogada estresa, aun cuando todo sale según el plan. El equipo de MIRACLE Surrogacy me quitó la ansiedad en cada paso».')}</p></blockquote><figcaption>Tony Farley, ${t('USA', 'EE. UU.')}</figcaption></figure>
    <figure class="quote"><blockquote><p>${t('“They have always made us feel like we are family. It makes such a difference choosing an agency whose owners have been through their own surrogacy journey.”', '«Siempre nos han hecho sentir de la familia. Hace mucha diferencia elegir una agencia cuyos dueños vivieron su propio proceso».')}</p></blockquote><figcaption>Alex ${t('and', 'y')} Michael Thompson, ${t('USA', 'EE. UU.')}</figcaption></figure>
    <figure class="quote"><blockquote><p>${t('“My husband and I were keen to do surrogacy in Mexico and MIRACLE Surrogacy was the obvious choice after we met Brian and the clinic staff in Cancun.”', '«Mi esposo y yo queríamos hacerlo en México, y MIRACLE Surrogacy fue la opción obvia después de conocer a Brian y al personal de la clínica en Cancún».')}</p></blockquote><figcaption>Simon Romeo, Australia</figcaption></figure>
  </div>
  <p class="small" style="margin-top:2rem">${t('Quotes from MIRACLE’s website, shortened. The people quoted are not the ones pictured.', 'Citas del sitio de MIRACLE, resumidas y traducidas del inglés. Quienes opinan no son las personas de las fotos.')}</p>
</div></section>

<section class="section"><div class="wrap duo duo--photo">
  <figure>${foto('lunch', t('Surrogates and MIRACLE staff at a garden gathering in Cancún', 'Gestantes y equipo de MIRACLE reunidos en un jardín en Cancún'), '(max-width:820px) 92vw, 46vw')}<figcaption>${t('Some of MIRACLE’s surrogates, with staff, in Cancún.', 'Algunas gestantes de MIRACLE con el equipo, en Cancún.')}</figcaption></figure>
  <div class="duo__txt"><h2>${t('How she is treated matters to your story too', 'Cómo la tratan a ella también es parte de tu historia')}</h2>
    <ul class="ticks"><li>${t('She already has children and lives at home with her family throughout.', 'Ya tiene hijos y vive en su casa, con su familia, todo el embarazo.')}</li><li>${t('A licensed social worker visits her home before she is accepted.', 'Una trabajadora social titulada visita su casa antes de aceptarla.')}</li><li>${t('She has counseling during the pregnancy and after the birth.', 'Tiene apoyo psicológico durante el embarazo y después del parto.')}</li><li>${t('A foundation funded by the Yadens helps with study, maternity clothes and school supplies.', 'Una fundación que pagan los Yaden apoya con estudios, ropa de maternidad y útiles escolares.')}</li></ul>
    <a class="btn btn--line" href="${l}questions/#g-surrogate">${t('Questions about your surrogate', 'Preguntas sobre tu gestante')}</a></div>
</div></section>

<section class="section section--sky"><div class="wrap duo" style="align-items:start">
  <div class="duo__txt"><h2>${t('The questions people ask last', 'Las preguntas que se dejan al final')}</h2><p class="lead">${t('Start with them. They decide everything else.', 'Empieza por ellas. De ahí depende todo lo demás.')}</p><a class="btn btn--line" href="${l}questions/">${t('Read all the answers', 'Leer todas las respuestas')}</a></div>
  <div class="faq">${['legal', 'certificate', 'mind', 'no-pregnancy'].map((id) => pregunta(buscar(id), 'h-')).join('\n')}</div>
</div></section>`,
    },

    'costs/': {
      title: t('Cost of surrogacy in Mexico, payment by payment | MIRACLE', 'Costo de la gestación subrogada en México | MIRACLE'),
      desc: t('MIRACLE Surrogacy programs from $58,800. Build your own estimate and see what is due when you sign, at the heartbeat and at weeks 16 and 24.', 'Programas de MIRACLE Surrogacy desde $58,800 USD. Arma tu estimado y ve qué pagas al firmar, con el latido y en las semanas 16 y 24.'),
      body: () => `<section class="pagehead"><div class="wrap"><h1>${t('What it costs, and when you pay it', 'Cuánto cuesta y cuándo lo pagas')}</h1><p class="lead">${t('Four programs, all in U.S. dollars. Each one covers the first embryo transfer, standard pregnancy care, your surrogate’s payments and an uncomplicated delivery.', 'Cuatro programas, todos en dólares. Cada uno cubre la primera transferencia de embrión, la atención estándar del embarazo, los pagos a la gestante y un parto sin complicaciones.')}</p></div></section>
<section class="wrap"><table class="stack"><thead><tr><th scope="col">${t('Program', 'Programa')}</th><th scope="col">${t('Who it’s for', 'Para quién')}</th><th scope="col">${t('Price', 'Precio')}</th></tr></thead><tbody>
  <tr><th scope="row">${t('Shipped embryos', 'Embriones enviados')}</th><td>${t('You already have embryos. You sign with $6,900 plus shipping.', 'Ya tienes embriones. Firmas con $6,900 más el envío.')}</td><td class="num">$58,800<small>${t('plus shipping', 'más envío')}</small></td></tr>
  <tr><th scope="row">${t('Your own eggs', 'Tus propios óvulos')}</th><td>${t('Couples and single women who will use their own eggs.', 'Parejas y mujeres solteras que usarán sus óvulos.')}</td><td class="num">$65,650</td></tr>
  <tr><th scope="row">${t('MIRACLE egg donor', 'Donante de MIRACLE')}</th><td>${t('The most chosen program. Donors from Mexico, Argentina, Brazil, Colombia, Europe and beyond.', 'El programa más elegido. Donantes de México, Argentina, Brasil, Colombia, Europa y más.')}</td><td class="num">$65,650<small>${t('plus donor, $9,900 to $12,900', 'más donante, $9,900 a $12,900')}</small></td></tr>
  <tr><th scope="row">Guaranteed Baby</th><td>${t('A fixed fee for up to two egg collections and unlimited transfers of those embryos. Medical requirements and limits apply.', 'Cuota fija por hasta dos obtenciones de óvulos y transferencias ilimitadas de esos embriones. Aplican requisitos médicos y límites.')}</td><td class="num">$83,700<small>${t('plus donor', 'más donante')}</small></td></tr>
</tbody></table></section>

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
    <div class="actions">${agenda()}<a class="btn btn--line" id="calc-send" href="mailto:${CORREO}">${t('Email this estimate', 'Enviar este estimado')}</a></div></div>
</form></div></section>

<section class="section section--sky"><div class="wrap duo" style="align-items:start">
  <div><h2>${t('What can add to the price', 'Lo que puede subir el precio')}</h2><p class="lead" style="margin-top:1.2rem">${t('Better to see it here than halfway through.', 'Mejor verlo aquí que a medio camino.')}</p></div>
  <table><tbody>${[[t('Second or third transfer', 'Segunda o tercera transferencia'), '$6,900', t('each', 'cada una')], [t('Fourth transfer onward', 'Cuarta transferencia en adelante'), t('Free or $3,450', 'Gratis o $3,450'), t('free with PGT-tested embryos, embryo glue every time and one clinic', 'gratis con embriones con PGT, embryo glue cada vez y una sola clínica')], [t('Another egg collection', 'Otra obtención de óvulos'), '$11,500', t('plus donor. The second is included if the first gives 0 or 1 embryo with a MIRACLE donor.', 'más donante. La segunda se incluye si la primera da 0 o 1 embrión con donante de MIRACLE.')], [t('C-section', 'Cesárea'), t('About $2,500', 'Unos $2,500'), t('taken from your refundable escrow', 'sale de tu fondo reembolsable')], [t('Twins', 'Gemelos'), '$7,000', t('plus $5,000 in refundable escrow', 'más $5,000 de fondo reembolsable')], [t('Judicial process', 'Proceso judicial'), t('About $7,500', 'Unos $7,500'), t('paid directly to the attorney', 'se paga directo al abogado')], [t('Newborn intensive care', 'Cuidados intensivos del bebé'), t('Not included', 'No incluido'), t('ask your insurer before you sign', 'pregunta a tu aseguradora antes de firmar')]].map(([a, b, c]) => `<tr><th scope="row">${a}</th><td class="num" style="white-space:normal">${b}<small>${c}</small></td></tr>`).join('')}</tbody></table>
</div></section>
<section class="section"><div class="wrap duo" style="align-items:start"><div class="duo__txt"><h2>${t('Included at no extra cost', 'Incluido sin costo extra')}</h2></div>
  <ul class="ticks"><li>${t('A DNA test during the pregnancy.', 'Una prueba de ADN durante el embarazo.')}</li><li>${t('A second egg collection cycle if a MIRACLE donor’s first gives no embryos or only one. You cover the donor.', 'Un segundo ciclo de obtención de óvulos si el primero con donante de MIRACLE da cero o un embrión. Tú cubres a la donante.')}</li><li>${t('A $3,500 credit and free embryo glue if a standard match takes more than 12 weeks once embryos are ready.', 'Un crédito de $3,500 y embryo glue gratis si una asignación estándar pasa de 12 semanas con embriones listos.')}</li><li>${t('Help with birth certificate, passport and embassy appointments.', 'Apoyo con acta, pasaporte y citas en la embajada.')}</li></ul></div></section>`,
    },

    'journey/': {
      title: t('How surrogacy in Mexico works, step by step | MIRACLE', 'Cómo funciona la gestación subrogada en México | MIRACLE'),
      desc: t('Tests, embryos, your surrogate, the pregnancy and the papers to fly home. What happens at each step with MIRACLE Surrogacy and how long it takes.', 'Estudios, embriones, gestante, embarazo y papeles para volver a casa. Qué pasa en cada paso con MIRACLE Surrogacy y cuánto tarda.'),
      body: () => `<section class="pagehead"><div class="wrap"><h1>${t('How it works, step by step', 'Cómo funciona, paso a paso')}</h1><p class="lead">${t('You travel to Mexico once or twice before the birth, then stay a few weeks with your baby while the papers are done.', 'Viajas a México una o dos veces antes del parto, y luego te quedas unas semanas con tu bebé mientras salen los papeles.')}</p></div></section>
<section class="wrap" style="padding-bottom:var(--gap)"><h2 class="vh">${t('The steps', 'Los pasos')}</h2><div class="along along--tall"><ol class="trail">
  ${parada(t('At home', 'En casa'), t('Free call and lab tests', 'Llamada gratis y estudios'), `<p>${t('You talk with a journey ambassador. If you go ahead, your own doctor can run the tests:', 'Hablas con un embajador. Si decides seguir, tu propio médico puede hacerte los estudios:')}</p><ul class="ticks"><li>${t('Semen analysis, no more than 3 months before your deposit', 'Análisis de semen, máximo 3 meses antes del depósito')}</li><li>${t('HIV, syphilis, hepatitis B and C, no more than 6 months before', 'VIH, sífilis, hepatitis B y C, máximo 6 meses antes')}</li><li>${t('With your own eggs: day 2 or 3 ultrasound, hormone panel, thyroid, prolactin and vaginal cultures', 'Con tus óvulos: ultrasonido del día 2 o 3, perfil hormonal, tiroides, prolactina y cultivos vaginales')}</li><li>${t('A copy of your passport and a client information form', 'Copia de tu pasaporte y un formulario de datos')}</li></ul>`, G.jessika)}
  ${parada(t('About one week', 'Cerca de una semana'), t('Egg donor and contract', 'Donante y contrato'), `<p>${t('If you need a donor, you choose five from the database in order of preference. Your pick is held for 7 days while you sign and make the first payment. She then has a final medical check.', 'Si necesitas donante, eliges cinco de la base de datos en orden de preferencia. Se aparta 7 días mientras firmas y haces el primer pago. Después ella pasa una última revisión médica.')}</p>`, G.frida)}
  ${parada(t('2 business days in Mexico', '2 días hábiles en México'), t('Sperm deposit', 'Depósito de semen'), `<p>${t('At a partner clinic in Cancún, Mexico City or Mérida. Plan 3 days if you are in the HIV+ program. With shipped embryos you skip this step.', 'En una clínica aliada de Cancún, Ciudad de México o Mérida. Calcula 3 días si estás en el programa VIH+. Con embriones enviados te saltas este paso.')}</p>`)}
  ${parada(t('4 to 6 weeks', '4 a 6 semanas'), t('Eggs become embryos', 'De óvulos a embriones'), `<p>${t('The donor is prepared, eggs are collected and fertilized, and embryos grow for up to 6 days. You can add chromosome testing (PGT).', 'Se prepara a la donante, se obtienen y fecundan los óvulos, y los embriones crecen hasta 6 días. Puedes sumar el estudio cromosómico (PGT).')}</p>`, G.karla)}
  ${parada(t('8 to 10 weeks', '8 a 10 semanas'), t('Your surrogate and the transfer', 'Tu gestante y la transferencia'), `<p>${t('MIRACLE assigns a surrogate who has passed every screening and sends you her name, photo and profile. One embryo is transferred. Special conditions can take longer.', 'MIRACLE asigna a una gestante que ya pasó todas las evaluaciones y te manda su nombre, foto y perfil. Se transfiere un embrión. Las condiciones especiales pueden tardar más.')}</p>`)}
  ${parada(t('Week 6 to 7', 'Semana 6 a 7'), t('The heartbeat', 'El latido'), `<p>${t('An ultrasound confirms the pregnancy. Your coordinator stays with you from here, and you join appointments by video.', 'Un ultrasonido confirma el embarazo. Tu coordinador sigue contigo desde aquí y te conectas a las consultas por video.')}</p>`, G.diego)}
  ${parada(t('Week 12 to 15', 'Semana 12 a 15'), t('Legal papers begin', 'Empiezan los papeles legales'), `<p>${t('If you choose the judicial process, the file is put together now so it can be submitted within 3 days of the birth.', 'Si eliges el proceso judicial, el expediente se arma ahora para presentarlo en los 3 días siguientes al parto.')}</p>`, G.jesus)}
  ${parada(t('Second trimester', 'Segundo trimestre'), t('Meet her in person', 'Conócela en persona'), `<p>${t('Most parents visit around now, on a day she has a checkup.', 'La mayoría de los padres la visita por estas fechas, un día que ella tiene consulta.')}</p>`)}
  ${parada(t('Birth', 'Nacimiento'), t('Your baby is born', 'Nace tu bebé'), `<p>${t('At a partner hospital in the city of your program. Births are usually by scheduled C-section. Ask the doctor what that means for your surrogate.', 'En un hospital aliado de la ciudad de tu programa. Suelen ser cesáreas programadas. Pregunta al médico qué implica para tu gestante.')}</p>`)}
</ol>${foto('dad-kiss', t('A dad kisses his newborn’s forehead', 'Un papá besa la frente de su recién nacido'), '21rem')}</div></section>

<section class="section section--sky" id="home"><div class="wrap duo" style="align-items:start">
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
      body: () => `<section class="pagehead"><div class="wrap"><h1>${t('A family first, then an agency', 'Primero una familia, después una agencia')}</h1></div></section>
<section class="wrap" style="padding-bottom:var(--gap)"><div class="duo duo--photo" style="align-items:start"><figure>${foto('yaden-family', t('Brian, Henry and Patricia with newborn Lourdes in November 2019', 'Brian, Henry y Patricia con Lourdes recién nacida en noviembre de 2019'), '(max-width:820px) 92vw, 46vw', 'fetchpriority="high"')}<figcaption>${t('The Yadens with newborn Lourdes, November 2019.', 'Los Yaden con Lourdes recién nacida, noviembre de 2019.')}</figcaption></figure>
  <div class="prose lead" style="color:var(--ink)"><p>${t('Patricia was born through surrogacy in Thailand in November 2014. Her sister Lourdes arrived in November 2019.', 'Patricia nació por gestación subrogada en Tailandia en noviembre de 2014. Su hermana Lourdes llegó en noviembre de 2019.')}</p><p>${t('Between the two births, their dads, Brian and Henry Yaden, had started helping other people do the same in Mexico. They knew the waiting and the paperwork from the inside, including the parts that went wrong.', 'Entre un nacimiento y otro, sus papás, Brian y Henry Yaden, ya ayudaban a otras personas a hacer lo mismo en México. Conocían por dentro la espera y el papeleo, también lo que salió mal.')}</p><p>${t('MIRACLE recruits and screens its own surrogates and egg donors, without middlemen, and works with couples of any orientation, single parents and people living with HIV.', 'MIRACLE recluta y evalúa a sus propias gestantes y donantes, sin intermediarios, y trabaja con parejas de cualquier orientación, madres y padres solteros y personas que viven con VIH.')}</p></div></div></section>
<section class="section section--sky"><div class="wrap"><div class="head"><h2>${t('The people who’ll guide you', 'Quienes te van a acompañar')}</h2><p class="lead">${t('They lead a team of more than 75 on the ground in Mexico.', 'Encabezan un equipo de más de 75 personas en México.')}</p></div>
  <div class="people">${[['p-mario', 'Mario Lara', t('Chief Operating Officer', 'Director de operaciones')], ['p-jessika', 'Jessika Tiscareño', t('Journey ambassadors, your first call', 'Embajadores, tu primera llamada')], ['p-justin', 'Justin Khoo', t('Advisor for parents in Australia and New Zealand', 'Asesor para padres en Australia y Nueva Zelanda')], ['p-diego', 'Diego Martos', t('Journey coordination, until you’re home', 'Coordinación, hasta que llegues a casa')], ['p-karla', 'Karla Moncada', t('Clinical services', 'Servicios clínicos')], ['p-frida', 'Frida Tejeda', t('Egg donor coordination', 'Coordinación de donantes')], ['p-jesus', 'Jesús Herrera', t('Legal liaison and exit process', 'Enlace legal y proceso de salida')], ['p-alex', 'Alex Garcia', t('Concierge while you’re in Mexico', 'Concierge durante tu estancia en México')]].map(([f, n, p]) => `<div class="person">${foto(f, t('Portrait of ', 'Retrato de ') + n, '(max-width:560px) 45vw, 18rem')}<h3>${n}</h3><p>${p}</p></div>`).join('\n')}</div>
</div></section>
<section class="section"><div class="wrap"><figure>${foto('team', t('The MIRACLE team, in blue shirts, around a meeting table', 'El equipo de MIRACLE, de camisa azul, alrededor de una mesa de juntas'), '(max-width:1300px) 92vw, 75rem')}<figcaption>${t('Part of the MIRACLE team in a planning session.', 'Parte del equipo de MIRACLE en una sesión de trabajo.')}</figcaption></figure></div></section>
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
      body: () => `<section class="pagehead"><div class="wrap"><h1>${t('Plain answers to hard questions', 'Respuestas claras a preguntas difíciles')}</h1></div></section>
<section class="wrap faq" style="padding-bottom:var(--gap)"><div class="find"><label for="find">${t('Search the answers', 'Busca en las respuestas')}</label><input type="search" id="find" placeholder="${t('twins, passport, HIV', 'gemelos, pasaporte, VIH')}" autocomplete="off"><p class="small" id="find-n" role="status" style="margin-top:.5rem"></p></div>
${F.map(([id, n, qs]) => `<section class="faq__group" id="g-${id}"><h2>${n}</h2>${qs.map((x) => pregunta(x)).join('\n')}</section>`).join('\n')}
</section>`,
      ld: () => ({ '@type': 'FAQPage', mainEntity: F.flatMap((g) => g[2]).map(([, q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: plano(a) } })) }),
    },
  };

  for (const p of PAGINAS) {
    const x = P[p], hondo = (p ? 1 : 0) + (L === 'es' ? 1 : 0);
    r = '../'.repeat(hondo); l = p ? '../' : '';
    const url = URL_BASE + (L === 'es' ? 'es/' : '') + p;
    const grafo = [ORG, { '@type': 'WebPage', '@id': url, url, name: x.title, description: x.desc, inLanguage: t('en-US', 'es-MX'), about: { '@id': ORG['@id'] } }];
    if (p) grafo.push({ '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: t('Home', 'Inicio'), item: URL_BASE + (L === 'es' ? 'es/' : '') }, { '@type': 'ListItem', position: 2, name: NAV.find((n) => n[0] === p)[1], item: url }] });
    if (x.ld) grafo.push(x.ld());
    const html = `<!DOCTYPE html>
<html lang="${t('en', 'es-MX')}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(x.title)}</title>
<meta name="description" content="${esc(x.desc)}">
<meta name="robots" content="noindex"><!-- quitar al cerrar trato con MIRACLE Surrogacy -->
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="en" href="${URL_BASE}${p}">
<link rel="alternate" hreflang="es" href="${URL_BASE}es/${p}">
<link rel="alternate" hreflang="x-default" href="${URL_BASE}${p}">
<meta name="theme-color" content="#1f1f9a">
<meta property="og:type" content="website"><meta property="og:site_name" content="MIRACLE Surrogacy"><meta property="og:locale" content="${t('en_US', 'es_MX')}">
<meta property="og:title" content="${esc(x.title)}"><meta property="og:description" content="${esc(x.desc)}"><meta property="og:url" content="${url}">
<meta property="og:image" content="${URL_BASE}img/og${t('', '-es')}.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${t('Two dads with their newborn', 'Dos papás con su recién nacido')}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${r}img/icon-32.png" sizes="32x32"><link rel="apple-touch-icon" href="${r}img/icon-180.png">
<link rel="preload" href="${r}fonts/familjen.woff2" as="font" type="font/woff2" crossorigin>
<script>document.documentElement.classList.add('js')</script>
<link rel="stylesheet" href="${r}styles.css">
<script src="${r}app.js" defer></script>
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': grafo }).replace(/</g, '\\u003c')}</script>
</head>
<body>
${cabeza(p)}
<main id="main">
${x.body()}
${cierre()}
</main>
${pie(p)}
</body>
</html>
`;
    const dir = path.join(RAIZ, L === 'es' ? 'es' : '', p);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), html);
    if (x.desc.length > 170 || x.title.length > 62) console.warn('largo:', L, p, x.title.length, x.desc.length);
  }
}
sitio('en'); sitio('es');
console.log('Listo:', PAGINAS.length * 2, 'páginas');
