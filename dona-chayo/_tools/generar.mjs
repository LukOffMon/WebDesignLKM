// Escribe index.html y aqui/index.html desde data.js, estilos.css y platos.mjs, con el menú ya pintado y el JSON-LD.
// Uso: node _tools/generar.mjs   (después sube VERSION en sw.js)
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url"; import { createRequire } from "node:module";
import { sprite } from "./platos.mjs";
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const { NEGOCIO: N, CARTA } = createRequire(import.meta.url)(R + "/data.js");
const lee = f => fs.readFileSync(path.join(R, f), "utf8");
const css = lee("estilos.css").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s*\n\s*/g, "");
const L = JSON.parse(lee("_tools/logo-trazos.json"));
const logo = `<svg class="logo" viewBox="0 0 ${L.w} ${L.h}" aria-hidden="true"><path class="t" d="${L.letras}"/>${L.flauta}</svg>`;
let nPlato = 0;
const plato = (id, c = nPlato++ % 4) => `<svg class="plato l${c}" viewBox="0 0 120 120" aria-hidden="true"><use href="#p-${id}"/></svg>`;
const mapa = `https://www.google.com/maps/dir/?api=1&amp;destination=${N.lat},${N.lng}`;
const wa = t => `https://wa.me/${N.whatsapp}?text=${encodeURIComponent(t)}`;
const COLOR = { favoritos: 1, tortas: 0, guisados: 3, hamburguesas: 2, platillos: 1, bebidas: 0, refrescos: 0 };
const CORTO = { favoritos: "Favoritos", tortas: "Tortas", guisados: "Guisados", hamburguesas: "Hamburguesas", platillos: "Ensaladas", bebidas: "Bebidas", refrescos: "Refrescos" };

const boton = (i, v) => {
  const pre = i.v ? i.v[v][1] : i.p, op = i.v ? i.v[v][0] : "", preg = i.pregunta;
  const eti = `${preg ? "Preguntar por" : "Agregar"} ${i.n}${op ? ", " + op : ""}${pre == null ? ", precio por confirmar" : ", " + pre + " pesos"}`;
  const cuerpo = preg ? `<small>¿Tienen?</small>${pre == null ? "Preguntar" : "$" + pre}` : pre == null ? "Agregar" : (op ? `<small>${op}</small>` : "") + "$" + pre;
  return `<button class="pr${pre == null ? " peq" : ""}" data-i="${i.id}" data-v="${v}" aria-label="${eti}">${cuerpo}</button>`;
};
const fila = i => `<li class="fila"><div class="nom"><b>${i.n}</b>${i.d || i.p === null ? `<small>${[i.d, i.p === null && "precio en la lonchería"].filter(Boolean).join(", ")}</small>` : ""}</div><div class="prs">${i.v ? i.v.map((_, v) => boton(i, v)).join("") : boton(i, 0)}</div></li>`;
const carta = `<nav class="cats" aria-label="Categorías del menú"><ul>${CARTA.map(c => `<li><a href="#${c.id}">${CORTO[c.id]}</a></li>`).join("")}</ul></nav>
<main id="menu" class="carta cont">${CARTA.map(c => `<section class="cat" id="${c.id}" aria-labelledby="t-${c.id}"><div class="cat-t">${plato(c.img, COLOR[c.id])}<h2 id="t-${c.id}">${c.n}</h2></div>${c.nota ? `<p class="nota">${c.nota}</p>` : ""}<ul>${c.items.map(fila).join("")}</ul></section>`).join("\n")}</main>`;
const puesta = `<nav class="mesa-puesta" aria-label="Ir a una parte del menú">${CARTA.filter(c => c.id !== "refrescos").map((c, i) => `<a href="#${c.id}" style="--i:${i}">${plato(c.img, COLOR[c.id])}<span>${CORTO[c.id]}</span></a>`).join("")}</nav>`;

const FAQ = [
  ["¿Hacen servicio a domicilio?", `Sí, todos los días. Arma tu pedido aquí y mándalo por WhatsApp al ${N.tel}. La lonchería te confirma el costo del envío y si llegan a tu dirección.`],
  ["¿Dónde está la Lonchería Doña Chayo?", `En ${N.calle}, ${N.zona}.`],
  ["¿Puedo pedir desde mi mesa?", "Sí. En la lonchería abre «Estoy en la lonchería», confirma tu ubicación y pide desde tu celular. Puedes seguir pidiendo mientras comes y pagas al final."],
  ["¿Qué refrescos tienen?", "Cambian según lo que haya. En tu pedido preguntas por el que quieres: si tienen, te lo ponen; si no, no se cobra."]
];
const ld = {
  "@context": "https://schema.org", "@graph": [
    { "@type": "Restaurant", "@id": N.url + "#negocio", name: N.nombre, url: N.url, image: N.url + "img/og.jpg", logo: N.url + "img/icono-512.png", telephone: "+52 " + N.tel, foundingDate: "2005", servesCuisine: ["Mexicana", "Tortas", "Antojitos", "Desayunos"], priceRange: "$20 a $120", currenciesAccepted: "MXN",
      address: { "@type": "PostalAddress", streetAddress: N.calle, addressLocality: "Jesús María", addressRegion: "Aguascalientes", addressCountry: "MX" }, geo: { "@type": "GeoCoordinates", latitude: N.lat, longitude: N.lng }, hasMap: `https://www.google.com/maps?q=${N.lat},${N.lng}`,
      hasMenu: { "@type": "Menu", name: "Menú", inLanguage: "es-MX", hasMenuSection: CARTA.filter(c => !c.pregunta).map(c => ({ "@type": "MenuSection", name: c.n, hasMenuItem: c.items.map(i => ({ "@type": "MenuItem", name: i.n, ...(i.d && { description: i.d }), ...((i.v || i.p != null) && { offers: (i.v || [[null, i.p]]).map(([n, p]) => ({ "@type": "Offer", ...(n && { name: n }), price: p, priceCurrency: "MXN" })) }) })) })) } },
    { "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }]
};

const pagina = ({ modo, raiz, url, titulo, desc, og, cuerpo, extra = "" }) => `<!DOCTYPE html>
<html lang="es-MX" data-modo="${modo}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${titulo}</title>
<meta name="description" content="${desc}">
<meta name="robots" content="noindex">
<link rel="canonical" href="${url}">
<meta name="theme-color" content="${modo === "aqui" ? "#FFC423" : "#0B7C92"}">
<meta property="og:type" content="website"><meta property="og:locale" content="es_MX"><meta property="og:site_name" content="${N.nombre}">
<meta property="og:title" content="${titulo}"><meta property="og:description" content="${desc}"><meta property="og:url" content="${url}">
<meta property="og:image" content="${N.url}img/${og}"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${titulo}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${N.url}img/${og}">
<link rel="icon" href="${raiz}img/icono.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="${raiz}img/icono-180.png"><link rel="manifest" href="${raiz}manifest.webmanifest">
<link rel="preload" href="${raiz}fonts/asap-400.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="${raiz}fonts/asap-700.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="${raiz}fonts/sansita-900.woff2" as="font" type="font/woff2" crossorigin>
<style>${css.replaceAll("%R%", raiz)}</style>${extra}
<script defer src="${raiz}data.js"></script><script defer src="${raiz}app.js"></script>
</head>
<body>
${sprite()}
${cuerpo}
<div class="barra" id="barra"></div>
<dialog id="hoja" aria-labelledby="hj-titulo"></dialog>
<div class="toast" id="toast" role="status" aria-live="polite"></div>
<noscript><p class="aviso" style="margin:18px">Para armar tu pedido hace falta JavaScript. También puedes <a href="${wa("Hola, quiero hacer un pedido.")}">escribir por WhatsApp</a> al ${N.tel}.</p></noscript>
</body>
</html>
`;
const pie = raiz => `<footer class="cont"><p><b>${N.nombre}</b>, desde 2005.<br>${N.calle}, ${N.zona}.<br>WhatsApp y teléfono: <a href="tel:+${N.whatsapp}">${N.tel}</a></p><p>Precios del menú de la lonchería al 24 de diciembre de 2026. La lonchería confirma cada pedido y su total.</p><p>Tu ubicación y tu pedido se quedan en tu celular; solo se comparten en el mensaje que tú mandas.</p><p>Propuesta de sitio por <a href="https://lukoffmon.github.io/LKMLPR/">LKM’r</a>. Los dibujos son ilustraciones, no fotos de los platillos.</p></footer>`;

const casa = pagina({ modo: "casa", raiz: "", url: N.url, og: "og.jpg", titulo: "Lonchería Doña Chayo | Menú y pedidos en Jesús María, Ags.",
  desc: "Flautas, enchiladas, tortas, guisados y hamburguesas en el centro de Jesús María. Mira el menú con precios y pide por WhatsApp, a domicilio o para recoger.",
  extra: `\n<script type="application/ld+json">${JSON.stringify(ld)}</script>`,
  cuerpo: `<header class="top hule"><div class="cont portada"><div><div class="marca"><h1>${logo}<span class="vh">Lonchería Doña Chayo, Jesús María, Aguascalientes</span></h1><a class="cambio" href="aqui/">Estoy en la lonchería</a></div>
<p class="lema">Lonchería en el centro de Jesús María desde 2005. Toca un plato, arma tu pedido y mándalo por WhatsApp.<br><a href="#llegar">Dónde estamos y qué tan lejos estás</a></p></div>${puesta}</div></header>
${carta}
<section class="franja claro" id="ideas"><div class="cont dos"><div><h2>¿No sabes qué pedir?</h2><p>Dinos cuántos son y qué se les antoja. Te armamos un pedido completo con el total, y le cambias lo que quieras.</p><div class="botones"><button class="bt" data-a="idea">Armar una idea</button></div></div>
<div><h2>¿Piden entre varios?</h2><p>Escoge lo tuyo y pasa el enlace. Cada quien agrega lo suyo y a la lonchería le llega un solo pedido, separado por nombre.</p><div class="botones"><button class="bt sec" data-a="grupo">Pedir entre varios</button></div></div></div></section>
<section class="franja" id="llegar"><div class="cont dos"><div><h2>¿Qué tan lejos estás?</h2><p>${N.calle}, ${N.zona}.${N.horario ? " " + N.horario : ""}</p><div id="distancia" aria-live="polite"></div>
<div class="botones"><button class="bt" data-a="distancia">Ver a qué distancia estoy</button><a class="bt sec" href="${mapa}" target="_blank" rel="noopener">Cómo llegar</a></div></div>
<div><h2>Preguntas</h2>${FAQ.map(([q, a]) => `<details class="faq"><summary>${q}</summary><p>${a}</p></details>`).join("")}</div></div></section>
${pie("")}` });

const aqui = pagina({ modo: "aqui", raiz: "../", url: N.url + "aqui/", og: "og-aqui.jpg", titulo: "Pide desde tu mesa | Lonchería Doña Chayo",
  desc: "¿Ya estás en la lonchería? Confirma que estás aquí, pide desde tu celular, sigue pidiendo mientras comes y paga al final.",
  cuerpo: `<header class="top hule"><div class="cont"><div class="marca"><div>${logo}</div><a class="cambio" href="../">Pedir a domicilio</a></div>
<div class="puerta" id="puerta" aria-live="polite"><h1>Pide desde tu mesa</h1><p>Escoge, manda y sigue platicando. La cuenta se va sumando y pagas al final.</p><ol class="pasos"><li>Confirma que estás en la lonchería.</li><li>Toca los precios de lo que se te antoje.</li><li>Mándalo por WhatsApp y te lo llevan a tu mesa.</li></ol><div class="botones"><button class="bt ancho" data-a="verificar">Confirmar que estoy aquí</button></div></div></div></header>
${carta}
${pie("../")}` });

fs.writeFileSync(R + "/index.html", casa); fs.writeFileSync(R + "/aqui/index.html", aqui);
console.log("index.html", (casa.length / 1024).toFixed(1), "KB · aqui/index.html", (aqui.length / 1024).toFixed(1), "KB");
