// Escribe las tres páginas, el contacto .vcf, los SVG de marca y el manifest: node rubi/_tools/construir.mjs
import { dibujo, tipo } from "./arte.mjs";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
const require = createRequire(import.meta.url);
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const { NEGOCIO: N, CATALOGO, total } = require("../datos.js");
const qrcode = require("../../clabeo/vendor/qrcode-generator.js");
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const mayus = (t) => t.replace(/^./, (c) => c.toUpperCase());
const escribe = (f, t) => { fs.writeFileSync(path.join(R, f), t); console.log("rubi/" + f, Math.round(t.length / 1024) + " KB"); };
const wa = (t) => `https://wa.me/52${N.whatsapp}?text=${encodeURIComponent(t)}`;
const waLKM = (t) => `https://wa.me/524492094034?text=${encodeURIComponent(t)}`;
const TEL = N.whatsapp.replace(/(\d{3})(\d{3})(\d{4})/, "$1 $2 $3");
const familias = CATALOGO.map((s) => ({ ...s, n: s.grupos.reduce((a, g) => a + g.items.length, 0) }));

/* ---------- Marca: el logo del catálogo vuelto a trazar. Siete piezas: trazo, centro, hacia dónde se abre y luz. */
const PIEZAS = [
  { d: "M262 126H446L283 295H100Z", c: [272, 212], v: [-26, -20], g: [0, 0, 0, 1] },
  { d: "M493 126H698L410 420 330 295Z", c: [482, 262], v: [-6, -30], g: [1, 0, 0, 1] },
  { d: "M742 126H908L1086 297H578Z", c: [778, 218], v: [26, -20], g: [0, 0, 1, 1], sombra: "M908 126L1086 297H750Z" },
  { d: "M132 330H313L530 690Z", c: [292, 418], v: [-30, 16], g: [0, 0, 1, 1] },
  { d: "M542 330H724L512 580 428 447Z", c: [566, 428], v: [-4, 6], g: [1, 0, 0, 1] },
  { d: "M762 330H898L598 710 530 605Z", c: [708, 496], v: [12, 28], g: [1, 0, 0, 1] },
  { d: "M935 330H1064L668 692Z", c: [936, 408], v: [32, 14], g: [1, 0, 0, 1] }
];
const defs = (id) => `<defs>${PIEZAS.map((p, i) => `<linearGradient id="${id}${i}" x1="${p.g[0]}" y1="${p.g[1]}" x2="${p.g[2]}" y2="${p.g[3]}"><stop offset="0" stop-color="#EE3336"/><stop offset=".55" stop-color="#D32C2B"/><stop offset="1" stop-color="#A51F1D"/></linearGradient>`).join("")}</defs>`;
const pieza = (p, i, id) => `<path d="${p.d}" fill="url(#${id}${i})"/>${p.sombra ? `<path d="${p.sombra}" fill="#7d1210" opacity=".42"/>` : ""}`;
const gema = (id, attrs = "") => `<svg viewBox="90 116 1006 604" ${attrs}>${defs(id)}${PIEZAS.map((p, i) => `<g class="pz" style="--x:${p.v[0]}px;--y:${p.v[1]}px;--i:${i}">${pieza(p, i, id)}${id==="ap" ? `<path class="destello" fill="#fff6cf" d="${p.d}"/>` : ""}</g>`).join("")}</svg>`;
const marca = (id) => `<span class="marca">${gema(id, 'aria-hidden="true" width="50" height="30"')}<span class="marca-n">RUBÍ</span></span>`;

/* ---------- Las siete caras: una duda por pieza del logo. */
const msj = { hola: "Hola, Rubí. Tengo un negocio y quiero cotizar.", quien: "Hola, Rubí. Quiero saber si surten a mi negocio. Está en la colonia: ", dia: "Hola, Rubí. ¿Qué día pasan por mi zona? Mi colonia es: " };
const lista = familias.flatMap((f) => f.corto.toLowerCase().split(" y ")).join(", ").replace(/, ([^,]*)$/, " y $1");
const CARAS = [
  { p: "¿Qué es Rubí?", r: "Una distribuidora de abarrotes de Aguascalientes.", t: "No es la tienda: es quien le lleva la mercancía a la tienda. Tiene más de 2 años surtiendo al comercio local." },
  { p: "¿A quién le surte?", r: "A tiendas de abarrotes, misceláneas y negocios.", t: "Si tienes un mostrador que llenar, es para ti, aunque tu tienda sea chica o apenas vaya empezando.", a: [wa(msj.quien), "Preguntar por mi negocio"] },
  { p: "¿Qué maneja?", r: `${total} productos de las marcas que ya te piden.`, t: `${mayus(lista)}. Todo está en el catálogo, con sus presentaciones.`, a: ["catalogo/", "Abrir el catálogo"] },
  { p: "¿Cuánto es lo mínimo?", r: "Nada. No hay compra mínima.", t: "Ni en dinero ni en número de artículos. La gran mayoría del catálogo se vende por pieza suelta, para que no satures tu bodega." },
  { p: "¿Cuánto cobran por llevarlo?", r: "Cero pesos.", t: "La mercancía llega hasta la puerta de tu negocio, en Aguascalientes, sin costo de envío." },
  { p: "¿Cómo se pide?", r: "Por WhatsApp, un día antes de tu entrega.", t: "Mandas tu lista, te contestan con los precios del día y tú decides. Si te conviene, la recibes en tu negocio.", a: [wa(msj.dia), "Preguntar qué día pasan"] },
  { p: "¿Y los precios?", r: "Te los mandan por WhatsApp, sin compromiso.", t: "En abarrotes los precios se mueven. Por eso aquí no hay una lista vieja: pides cotización y recibes la actual.", a: [wa(msj.hola), "Pedir cotización"] }
];

/* ---------- Lo que sí y lo que no: [sello, pregunta, respuesta que sigue al sello]. */
const DUDAS = [
  ["Sí", "¿Me venden una sola pieza?", "En la gran mayoría del catálogo."],
  ["Casi", "¿Todo va por pieza?", "El azúcar va en bulto de 25 kg, la manteca en cubeta de 16 kg, el huevo en media caja y algunos condimentos en tira o exhibidor."],
  ["Sí", "¿Puedo pedir poquito?", "No hay monto ni cantidad mínima."],
  ["Sí", "¿Lo llevan hasta mi negocio?", "En Aguascalientes y sin costo de envío."],
  ["No", "¿Llega el mismo día?", "La lista se manda un día antes de tu entrega. Escribe y te dicen qué día pasan por tu zona."],
  ["No", "¿El sitio me dice los precios?", "Cambian seguido, así que te mandan los del día por WhatsApp."],
  ["No", "¿Me comprometo si cotizo?", "Comparas con calma y decides."],
  ["No", "¿Se paga en este sitio?", "Aquí armas tu lista y la mandas por WhatsApp. Nunca te pide tarjetas ni contraseñas."],
  ["No", "¿Venden fruta, carne o cerveza?", "El catálogo es de abarrotes, limpieza, higiene y botiquín."],
  ["Pregunta antes", "¿Y si es para mi casa?", "Rubí está pensada para negocios. Escribe y te dicen si te pueden atender."]
];

/* ---------- Piezas comunes. */
const cabeza = ({ b, titulo, desc, ruta, og, json }) => `<!doctype html>
<html lang="es-MX">
<head>
<meta charset="utf-8">
${ruta === "" ? `<script>
(function(){
  document.documentElement.classList.add("con-entrada");
  function abrir(){document.documentElement.classList.add("abierta")}
  try{if(sessionStorage.getItem("rubi-abierta")) abrir();sessionStorage.setItem("rubi-abierta","1")}catch(e){}
  if(location.hash) abrir();
  ["pointerdown","keydown","wheel","scroll","touchstart"].forEach(function(tipo){
    addEventListener(tipo,abrir,{passive:true,once:true})
  })
})();
</script>` : ""}
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${titulo}</title>
<meta name="description" content="${desc}">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#C4161C">
<link rel="canonical" href="${N.url}${ruta}">
<meta property="og:type" content="website">
<meta property="og:locale" content="es_MX">
<meta property="og:site_name" content="Rubí · Distribuidora de Abarrotes">
<meta property="og:title" content="${titulo}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${N.url}${ruta}">
<meta property="og:image" content="${N.url}img/${og}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${b}img/icono.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${b}img/icono-180.png">
<link rel="manifest" href="${b}manifest.webmanifest">
<link rel="preload" href="${b}fonts/sansita-900.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${b}estilos.css">
${json ? `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": json })}</script>\n` : ""}</head>`;
const barra = (b, aqui) => `<a class="salta" href="#contenido">Ir al contenido</a>
<header class="barra"><div class="ancho barra-in">
<a href="${b || "./"}" class="barra-marca" aria-label="Rubí, inicio">${marca("m")}<span class="giro">Distribuidora de Abarrotes</span></a>
<nav aria-label="Principal"><a class="solo-ancho" href="${b}#caras">Qué es Rubí</a><a class="solo-ancho" href="${b}#si-y-no">Sí y no</a><a class="solo-ancho" href="${b}tarjeta/">Contacto</a><a href="${b}catalogo/"${aqui === "catalogo" ? ' aria-current="page"' : ""}>Catálogo</a></nav>
<a class="btn btn-rojo btn-chico" href="${wa(msj.hola)}">WhatsApp</a>
</div></header>`;
const pie = (b) => `<footer class="pie"><div class="ancho pie-in">
<div>${marca("f")}<p>Distribuidora de Abarrotes<br>${N.ciudad}</p></div>
<ul><li><a href="${b || "./"}">Inicio</a></li><li><a href="${b}catalogo/">Catálogo</a></li><li><a href="${b}tarjeta/">Tarjeta de contacto</a></li><li><a href="tel:+52${N.whatsapp}">${TEL}</a></li></ul>
<div class="firma"><p class="firma-p">¿Quién hizo este sitio?</p><p>LKM’r, en Aguascalientes. Este salió de contar las piezas del logo: son siete, como las dudas de quien va a surtir.</p><a href="${waLKM("Hola, LKM’r. Vi el sitio de Rubí y quiero uno para mi negocio.")}">Quiero uno para mi negocio</a></div>
</div><p class="ancho legal">Propuesta de sitio. Las marcas mencionadas son de sus dueños y se nombran solo para decir qué productos se surten.</p></footer>`;

/* ---------- Inicio. */
const negocioLD = { "@type": "WholesaleStore", "@id": N.url + "#negocio", name: "Rubí · Distribuidora de Abarrotes", url: N.url, telephone: "+52" + N.whatsapp, image: N.url + "img/og.png", logo: N.url + "img/icono-512.png", description: "Distribuidora de abarrotes en Aguascalientes: venta por pieza, sin compra mínima y con envío gratis a tu negocio.", areaServed: { "@type": "City", name: "Aguascalientes" }, address: { "@type": "PostalAddress", addressLocality: "Aguascalientes", addressRegion: "Ags.", addressCountry: "MX" } };
const faqLD = { "@type": "FAQPage", mainEntity: [...CARAS.map((c) => [c.p, `${c.r} ${c.t}`]), ...DUDAS.map((d) => [d[1], `${d[0]}. ${d[2]}`])].map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };

const foto = (f, w, h, alt = "", clase = "arte", b = "") => `<img class="${clase}" src="${b}img/${f}.webp" width="${w}" height="${h}" alt="${alt}" loading="lazy" decoding="async">`;
const rubi = (b = "", clase = "arte rubi") => foto("rubi", 909, 620, "", clase, b);
const escenas = [rubi(), dibujo("calle"), dibujo("surtido"), dibujo("lata"), dibujo("camioneta"), foto("escena-cel", 970, 692), dibujo("cajas")];
const marcas = [
  ["1-2-3","Verde Valle","Maseca","La Fina"],
  ["Dolores","La Costeña","Herdez","Valentina","Maruchan"],
  ["Bonafont","Jumex","Boing","Nescafé","Gamesa"],
  ["Ariel","Cloralex","Fabuloso","Pétalo"],
  ["Pantene","Colgate","Palmolive","Hinds"]
];
const faltan = [
  ["aceite","Aceite 1-2-3"], ["arroz","Arroz Morelos"],
  ["café","Nescafé Clásico"], ["sopa","Maruchan vaso"],
  ["cloro","Cloro Cloralex"], ["jabón","Jabón de lavandería Zote"]
];
function hueco(i) {
  const [que,nombre] = faltan[i];
  const f = familias.find(f=>f.grupos.some(g=>g.items.some(p=>p.nombre===nombre)));
  const p = f.grupos.flatMap(g=>g.items).find(p=>p.nombre===nombre);
  return `<a class="falta" href="catalogo/#${f.id}" data-id="${p.id}" data-n="${esc(nombre)}" data-o="${esc(p.opciones[0])}"><span class="silueta">${dibujo(tipo(p))}</span><span class="rotulo">Falta ${que}</span></a>`;
}
const TRAMOS = ["aceite arroz aceite", "harina salsa pasta", "jugo cereal jugo", "agua energia agua", "cafe leche sopa", "salsa mayo atun", "cloro polvo", "limpia papel liquido", "shampoo jabon shampoo"];
const ALTO = { aceite: 96, agua: 98, salsa: 88, jugo: 88, limpia: 92, cloro: 96, shampoo: 86, liquido: 98, energia: 86, cereal: 94, atun: 34, sopa: 60, leche: 54, mayo: 64, cafe: 72, arroz: 78, harina: 86, pasta: 70, papel: 76, jabon: 36, polvo: 78, bulto: 86, lata: 56, escoba: 100, dental: 80, panal: 62 };
const monton = (lista) => lista.split(" ").map((k) => `<span style="--h:${ALTO[k]}%">${dibujo(k)}</span>`).join("");
function tramo(n) { return `<div class="tramo">${monton(TRAMOS[n])}</div>`; }
const anaquel = `<div class="mueble">${[0, 1, 2].map((i) => `<div class="nivel">${tramo(i * 3)}${hueco(i * 2)}${tramo(i * 3 + 1)}${hueco(i * 2 + 1)}${tramo(i * 3 + 2)}</div>`).join("")}</div>`;
const cortina = `<div class="cortina" aria-hidden="true">
<div class="metal"><div class="pintura">${gema("ap")}<b>RUBÍ</b><span>Distribuidora de Abarrotes</span></div>
<div class="riel"><i class="asa"></i><i class="cerrojo"></i></div></div><div class="tambor"></div></div>`;
const toldo = '<div class="toldo" aria-hidden="true"></div>';
const ARCOS = ["bulto aceite arroz", "salsa lata sopa", "cereal jugo cafe", "cloro papel limpia", "panal shampoo dental"];
const pasillo = (f, i) => `<a href="catalogo/#${f.id}" class="pasillo"><span class="arco">${monton(ARCOS[i])}</span>
<h3>${f.nombre}</h3><p>${marcas[i].join(" · ")}</p><b>${f.n} productos</b></a>`;
const ejemplos = [["aceite","2 aceite 123","Aceite 1-2-3"],["sopa","5 maruchan camarón","Maruchan vaso, Camarón"],["bulto","un bulto de azúcar","Azúcar estándar"],["cloro","3 cloralex","Cloro Cloralex"]];
const camino = [
  ["Escribe tu lista","Mándala por WhatsApp un día antes de tu entrega."],
  ["Revisa la cotización","Te contestan con los precios del día. Tú decides."],
  ["Pregunta por tu zona","Te dicen qué día pasa la camioneta por tu colonia."],
  ["Recibe en tu tienda","Llevamos el pedido hasta tu mostrador en Aguascalientes."]
];
const grupoDudas = (clase, titulo, sellos) => `<div class="grupo-d ${clase}"><h3>${titulo}</h3><dl>${DUDAS.filter((d) => sellos.includes(d[0])).map((d) => `<div class="duda"><dt>${d[1]}</dt><dd><strong>${d[0]}.</strong> ${d[2]}</dd></div>`).join("")}</dl></div>`;

escribe("index.html", `${cabeza({ b: "", ruta: "", og: "og.png", titulo: "Rubí · Distribuidora de abarrotes en Aguascalientes", desc: "Surtimos tu tienda por pieza, sin compra mínima y con envío gratis en Aguascalientes. Mira qué maneja Rubí, qué no, y manda tu lista por WhatsApp.", json: [negocioLD, faqLD] })}
<body class="inicio">
${cortina}
${barra("")}
<main id="contenido">
<section class="hero">
<picture class="hero-f"><source media="(min-width: 62rem)" srcset="img/escena.webp" width="1192" height="692"><img src="img/escena-cel.webp" width="970" height="692" fetchpriority="high" alt="El Rubí, una gema con mandil y bigote, abre los brazos detrás del mostrador de una tienda llena de mercancía."></picture>
<div class="ancho hero-in"><h1>Surtimos <span>tu tienda,</span> <span>aunque pidas</span> <em>una sola pieza.</em></h1>
<p>Somos Rubí, distribuidora de abarrotes en Aguascalientes. Tú mandas la lista y nosotros la llevamos hasta tu mostrador.</p>
<div class="fila"><a class="btn btn-maiz" href="catalogo/">Armar mi lista</a><a class="btn btn-linea" href="${wa(msj.hola)}">Escribir por WhatsApp</a></div></div>
</section>
<ul class="zoclo"><li>Por pieza</li><li>Sin compra mínima</li><li>Envío gratis en Aguascalientes</li></ul>

<section class="surtir" aria-labelledby="t-surtir"><div class="ancho surtir-in">
<div class="surtir-t"><h2 id="t-surtir">Llena tu anaquel.</h2><p>Toca un hueco. El producto cae en su lugar y se va a tu lista de verdad.</p>${rubi()}</div>
<div class="estante">${anaquel}</div>
</div></section>

<section class="caras" id="caras" aria-labelledby="t-caras"><div class="ancho">
<h2 id="t-caras">Qué es Rubí, en siete caras.</h2>
<div class="caras-in">
<div class="mina"><svg class="gema-caras" viewBox="50 80 1086 680" role="group" aria-label="Las siete caras">${defs("c")}${PIEZAS.map((p, i) => `<a href="#cara-${i + 1}" class="faceta" style="--x:${p.v[0]}px;--y:${p.v[1]}px" aria-label="${i + 1}. ${CARAS[i].p}">${pieza(p, i, "c")}</a>`).join("")}</svg></div>
<div class="preguntas">${CARAS.map((c,i)=>`<a href="#cara-${i+1}">${c.p}</a>`).join("")}</div>
<ol class="respuestas">
${CARAS.map((c, i) => `<li id="cara-${i + 1}" class="cara"><span class="cuadro">${escenas[i]}</span><div><h3>${c.p}</h3><p class="cara-r">${c.r}</p><p>${c.t}</p>${c.a ? `<a class="liga" href="${c.a[0]}">${c.a[1]}</a>` : ""}</div></li>`).join("\n")}
</ol></div>
<div id="completo"><button class="liga" type="button" data-compartir hidden>Compartir Rubí</button></div>
</div></section>

<section class="pasillos"><div class="ancho">
<h2>Cinco pasillos.</h2><p>${total} productos. Elige un pasillo para ver las presentaciones.</p>
<div class="recorrido">${familias.map(pasillo).join("")}</div>
</div></section>

<section class="pedido">
<div class="ancho"><h2>Así llega tu pedido.</h2><ol>${camino.map(([t,p])=>`<li><h3>${t}</h3><p>${p}</p></li>`).join("")}</ol></div>
<div class="ruta">${dibujo("calle")}${dibujo("camioneta","","reparto")}</div>
</section>

<section class="dormido" aria-labelledby="t-dormido"><div class="ancho dormido-in">
<div><h2 id="t-dormido">¿Cuánto dinero duerme en tu bodega?</h2>
<p>Una caja cerrada se paga completa hoy y se vende poco a poco. Pon tus números y mira la diferencia de surtir solo lo de la semana.</p>
<form class="calc" id="calc" hidden>
<label>Lo que te cuesta una pieza <span class="campo"><span aria-hidden="true">$</span><input name="precio" type="number" inputmode="decimal" min="1" max="5000" step="any" value="20"></span></label>
<label>Piezas que trae la caja <span class="campo"><input name="caja" type="number" inputmode="numeric" min="2" max="96" step="1" value="24"></span></label>
<label>Piezas que vendes a la semana <span class="campo"><input name="venta" type="number" inputmode="numeric" min="1" max="96" step="1" value="4"></span></label>
</form></div>
<div class="bodega">${dibujo("cajas")}<div class="latas" id="latas" aria-hidden="true">${Array.from({ length: 24 }, (_, i) => `<i${i < 4 ? ' class="v"' : ""}>${dibujo("lata")}</i>`).join("")}</div>
<p class="bodega-l"><span class="v"></span>Se vende esta semana <span></span>Dinero dormido</p>
<p class="bodega-r" id="calc-r" aria-live="polite">Con una caja de 24 piezas de $20 pagas <b>$480</b> hoy y tardas <b>6 semanas</b> en venderla. Si surtes solo las 4 de esta semana pagas <b>$80</b> y te quedan <b>$400</b> para llenar otros huecos.</p>
<p class="chico">Son números de ejemplo, no precios de Rubí. La pieza suelta puede costar distinto que dentro de la caja: pide las dos cotizaciones y compara.</p></div>
</div></section>

<section class="cuaderno" aria-labelledby="t-cuaderno"><div class="ancho cuaderno-in">
<div class="cuaderno-t"><h2 id="t-cuaderno">Escríbelo como en tu cuaderno.</h2><p>El catálogo entiende «2 aceite 123» o «5 maruchan camarón», encuentra cada producto y deja tu lista preparada para WhatsApp.</p>
<ul class="ejemplos">${ejemplos.map(([id,t,r])=>`<li>${dibujo(id)}<span>${t}</span><b>${r}</b></li>`).join("")}</ul></div>
<form class="hoja" action="catalogo/" method="get"><label for="l">¿Qué te falta hoy?</label><textarea id="l" name="l" rows="7" maxlength="1500" placeholder="2 aceite 123&#10;5 maruchan camarón&#10;un bulto de azúcar&#10;3 cloralex"></textarea><button class="btn btn-azul" type="submit">Encontrar todo</button></form>
</div></section>

<section class="sino" id="si-y-no" aria-labelledby="t-sino"><div class="ancho">
<h2 id="t-sino">Lo que sí, lo que no y lo que casi.</h2>
<div class="sino-in">${grupoDudas("si", "Sí", ["Sí"])}${grupoDudas("no", "No", ["No"])}${grupoDudas("casi", "Casi", ["Casi", "Pregunta antes"])}</div>
</div></section>

<section class="cierre" aria-labelledby="t-cierre"><div class="ancho cierre-in">
${rubi()}<h2 id="t-cierre">Mándanos tu lista hoy.</h2>
<a class="tel" href="tel:+52${N.whatsapp}">${TEL}</a>
<div class="fila"><a class="btn btn-blanco" href="${wa(msj.hola)}">Escribir por WhatsApp</a><a class="btn btn-linea-c" href="tarjeta/">Tarjeta de contacto</a></div>
</div></section>
</main>
${pie("")}
<div class="mi-lista" id="mi-lista" hidden><a id="abrir" href="catalogo/#lista"><span id="resumen" aria-live="polite"></span><b>Ver y mandar</b></a></div>
<script src="app.js" defer></script>
</body>
</html>
`);

/* ---------- Catálogo. Completo en el HTML: se lee sin JavaScript. */
escribe("catalogo/index.html", `${cabeza({ b: "../", ruta: "catalogo/", og: "og.png", titulo: `Catálogo de Rubí: ${total} productos de abarrotes`, desc: `${total} productos con sus presentaciones. Toca lo que te falta o escribe tu lista y mándala por WhatsApp para cotizar sin compromiso.`, json: [negocioLD] })}
<body class="p-catalogo">
${barra("../", "catalogo")}${toldo}
<main id="contenido">
<section class="cat-h"><div class="ancho cat-h-in"><div><h1>Toca lo que te falta.</h1><p>${total} productos. Se arma tu lista, la mandas por WhatsApp y te contestan con los precios del día.</p></div>
<details class="hoja hoja-c" id="hoja" hidden><summary>Mejor lo escribo de corrido</summary><form id="f-hoja"><label for="l">Un producto por renglón</label><textarea id="l" rows="5" maxlength="1500" placeholder="2 aceite 123&#10;5 maruchan camarón"></textarea><button class="btn btn-azul" type="submit">Encontrar todo</button></form></details>${rubi("../")}</div>
<p class="ancho aviso" id="aviso" role="status" hidden></p></section>
<div class="herr"><div class="ancho herr-in"><label class="busca" for="q" hidden id="busca"><span class="oculto">Buscar en el catálogo</span><input id="q" type="search" placeholder="Busca producto o marca" autocomplete="off" enterkeyhint="search"></label>
<nav class="saltos" aria-label="Familias">${familias.map((f) => `<a href="#${f.id}">${f.corto}</a>`).join("")}</nav></div></div>
<div class="ancho cat" id="cat">
${familias.map((s,i) => `<section class="familia" id="${s.id}"><header class="c${i}"><h2>${s.nombre}</h2>${dibujo("pasillo"+i,"../")}</header><div class="grupos">${s.grupos.map((g) => `<div class="grupo"><h3>${g.nombre}</h3><ul>
${g.items.map((p) => `<li data-id="${p.id}"><span class="muestra">${dibujo(tipo(p),"../")}</span><span class="pn">${esc(p.nombre)}${p.unidad !== "pieza" ? ` <small>por ${p.unidad}</small>` : ""}</span><span class="ops">${(p.opciones.length ? p.opciones : [""]).map((o) => `<span class="op" data-o="${esc(o)}">${esc(o)}</span>`).join("")}</span></li>`).join("\n")}
</ul></div>`).join("")}</div></section>`).join("\n")}
<p class="nada" id="nada" hidden>No está en el catálogo. <button type="button" class="liga" id="pedir-otro">Agregarlo a mi lista para preguntar</button></p>
</div>
</main>
<div class="mi-lista" id="mi-lista" hidden><button type="button" id="abrir"><span id="resumen" aria-live="polite"></span><b>Ver y mandar</b></button></div>
<dialog id="dlg" aria-labelledby="t-dlg"><div class="dlg-h"><h2 id="t-dlg">Tu lista</h2><button type="button" class="cerrar" id="cerrar" aria-label="Cerrar">✕</button></div>
<ul id="lineas"></ul>
<form id="datos"><label>Nombre de tu negocio <input name="tienda" maxlength="60" autocomplete="organization"></label><label>Colonia <input name="zona" maxlength="60" autocomplete="address-level3"></label><label>Nota <input name="nota" maxlength="140" placeholder="Opcional"></label></form>
<div class="dlg-p"><a class="btn btn-rojo" id="mandar" href="${wa(msj.hola)}" target="_blank" rel="noopener">Mandar por WhatsApp</a><button class="btn btn-linea" type="button" id="copiar">Copiar la lista</button><button class="liga" type="button" id="vaciar">Vaciar</button></div>
<p class="chico">Tu lista se guarda solo en este teléfono. WhatsApp de Rubí: ${TEL}</p></dialog>
${pie("../")}
<script src="../datos.js" defer></script><script src="../lista.js" defer></script><script src="../catalogo.js" defer></script>
</body>
</html>
`);

/* ---------- Tarjeta de contacto. */
const qr = (texto) => {
  const q = qrcode(0, "M");
  q.addData(texto);
  q.make();
  const n = q.getModuleCount();
  let d = "";
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
  return `<svg class="qr" viewBox="-3 -3 ${n + 6} ${n + 6}" role="img" aria-label="Código QR de la tarjeta de Rubí" shape-rendering="crispEdges"><path fill="#fff" d="M-3-3h${n + 6}v${n + 6}h-${n + 6}z"/><path fill="#132458" d="${d}"/></svg>`;
};
escribe("tarjeta/index.html", `${cabeza({ b: "../", ruta: "tarjeta/", og: "og-tarjeta.png", titulo: "Rubí · Tarjeta de contacto", desc: "Distribuidora de abarrotes en Aguascalientes. Guarda el contacto, escribe por WhatsApp o comparte la tarjeta.", json: [negocioLD] })}
<body class="p-tarjeta">
${toldo}<main id="contenido" class="tj"><div class="mostrador"><div class="base-carta">
<div class="tj-carta" id="carta"><div class="tj-in">
<div class="tj-f"><div><h1>RUBÍ</h1><p>Distribuidora de Abarrotes</p><p class="tj-tel">${TEL}</p></div>${rubi("../")}</div>
<div class="tj-r">${qr(N.url + "tarjeta/")}<div><p class="tj-rt">Escanéame</p><p>Aquí están el contacto, el catálogo y cómo pedir.</p></div></div>
</div></div>
</div><button type="button" class="liga liga-c" id="voltear" aria-pressed="false" hidden>Voltear para mostrar el QR</button>
<p class="tj-lema">Surtimos tiendas, misceláneas y negocios de Aguascalientes, por pieza y hasta la puerta.</p>
<div class="tj-b"><a class="btn btn-rojo" href="${wa("Hola, Rubí. Vi su tarjeta y quiero cotizar para mi negocio.")}">Escribir por WhatsApp</a>
<a class="btn btn-linea-c" href="rubi.vcf" download="Rubi-Distribuidora-de-Abarrotes.vcf">Guardar contacto</a><a class="btn btn-linea-c" href="tel:+52${N.whatsapp}">Llamar</a>
<button class="btn btn-linea-c" type="button" data-compartir hidden>Compartir</button><a class="btn btn-linea-c" href="rubi-tarjeta.png" download="Rubi-tarjeta.png">Bajar imagen</a></div>
</div><div class="tj-info"><h2>Qué surtimos</h2>
<div class="tj-surte">${familias.map((f,i)=>`<a href="../catalogo/#${f.id}">${dibujo("pasillo"+i,"../")}<span>${f.nombre}</span></a>`).join("")}</div>
<div class="tj-d"><div><h2>Lo que sí</h2><ul><li>Venta por pieza en la gran mayoría del catálogo</li><li>Pedidos sin compra mínima</li><li>Entrega gratis en tu negocio, en Aguascalientes</li><li>Cotización por WhatsApp sin compromiso</li></ul></div>
<div><h2>Lo que no</h2><ul><li>Entregas el mismo día: se pide un día antes</li><li>Fruta, carne o cerveza</li><li>Pagos dentro del sitio</li></ul></div></div>
<nav class="tj-n" aria-label="Más de Rubí"><a href="../catalogo/">Catálogo de ${total} productos</a><a href="../">Conocer Rubí</a><a href="../../clabeo/t/?id=${N.pago}">Datos para transferir${N.pagoMuestra ? " (muestra, aún no transfieras)" : ""}</a></nav>
<p class="tj-firma">¿Quién hizo esta tarjeta? <a href="${waLKM("Hola, LKM’r. Vi la tarjeta de Rubí y quiero una.")}">LKM’r</a></p></div>
</main>
<script src="../app.js" defer></script>
</body>
</html>
`);
escribe("tarjeta/rubi.vcf", ["BEGIN:VCARD", "VERSION:3.0", "N:;Rubí Distribuidora de Abarrotes;;;", "FN:Rubí Distribuidora de Abarrotes", "ORG:Rubí Distribuidora de Abarrotes", `TEL;TYPE=CELL,VOICE:+52${N.whatsapp}`, "ADR;TYPE=WORK:;;;Aguascalientes;Ags.;;México", `URL:${N.url}`, "NOTE:Surtido de abarrotes por pieza\\, sin compra mínima y con envío gratis en Aguascalientes.", "END:VCARD", ""].join("\r\n"));

/* ---------- Íconos y manifest (los PNG los saca _tools/imagenes.cjs). */
const quieta = PIEZAS.map((p, i) => pieza(p, i, "i")).join("");
escribe("img/gema.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="90 116 1006 604">${defs("i")}${quieta}</svg>`);
escribe("img/icono.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path fill="#FFF0D2" d="M0 0h512v512H0z"/><path fill="#132458" d="M0 440h154v72H0z"/><path fill="#FFB81C" d="M154 440h358v72H154z"/><svg x="66" y="112" width="380" height="228" viewBox="90 116 1006 604">${defs("i")}${quieta}</svg></svg>`);
escribe("manifest.webmanifest", JSON.stringify({ name: "Rubí · Distribuidora de Abarrotes", short_name: "Rubí", lang: "es-MX", start_url: "./catalogo/", scope: "./", display: "standalone", background_color: "#FFF0D2", theme_color: "#C4161C", icons: [["192", "any"], ["512", "any"], ["512", "maskable"]].map(([s, p]) => ({ src: `img/icono-${s}.png`, sizes: `${s}x${s}`, type: "image/png", purpose: p })), shortcuts: [{ name: "Tarjeta de contacto", url: "tarjeta/" }] }));
