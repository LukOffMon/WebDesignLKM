// Escribe en index.html la carta, las opciones de cada escena y el JSON-LD desde data.js.
// Uso: node crispy-club/_tools/generar.cjs   (se puede correr las veces que haga falta)
const fs = require('fs'), path = require('path'), D = path.join(__dirname, '..'), C = require('../data.js'), f = path.join(D, 'index.html');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'), $ = (n) => '$' + n, cat = (id) => C.menu.find((c) => c.id === id).items;
const ic = (n) => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`, mini = (id, k = 120) => `<img src="img/menu/${id}.webp" alt="" width="${k}" height="${k}" loading="lazy" decoding="async">`;
// − cantidad + : arranca solo con el +, y se abre al agregar
const suma = (k, nombre) => `<span class="suma" data-k="${k}"><button type="button" class="menos" data-menos="${k}" aria-label="Quitar ${esc(nombre)}">${ic('menos')}</button><output></output><button type="button" class="mas" data-mas="${k}" aria-label="Agregar ${esc(nombre)}">${ic('mas')}</button></span>`;
const prod = (i, k, nota, clase) => `<li class="prod">${mini(/BBQ/.test(k) && i.id === 'boneless' || /Hot/.test(k) && i.id === 'alitas' ? k.replace('|', '-') : i.id)}<span class="t"><b>${esc(i.nombre)}</b>${nota ? `<small${clase ? ` class="${clase}"` : ''}>${esc(nota)}</small>` : ''}</span><span class="precio">${$(i.precio)}</span>${suma(k, i.nombre + (k.includes('|') ? ', ' + k.split('|')[1] : ''))}</li>`;
const nota = (i) => i.promo ? `Te llevas 3 y ahorras ${$(3 * C.item.h1.precio - i.precio)}` : (i.incluye || []).join(', ');
// los snacks van una vez por salsa en la carta, para poder pedir cualquiera de las dos
const prods = (i) => i.salsas ? i.salsas.map((s) => prod(i, i.id + '|' + s, 'Salsa ' + s)).join('') : prod(i, i.id, nota(i), i.promo ? 'promo' : '');
const agrega = (k) => `<p class="solojs"><button type="button" class="btn" data-mas="${k}">${ic('bolsa')}<span>Agregar a mi orden</span></button></p>`;
// qué dibujo acompaña a cada cosa que incluye un combo
const DIB = [[/familiar/i, 'papaf'], [/papa/i, 'papai'], [/bisquet/i, 'bisquet'], [/1\.5/, 'ref15'], [/refresco/i, 'ref355'], [/dip/i, 'dip'], [/ grande/i, 'pureg'], [/pur/i, 'purem'], [/./, 'pz1']];
const incl = (x) => `<li>${mini(DIB.find((d) => d[0].test(x))[1], 44)}${esc(x)}</li>`;
const det = (i, on) => `<div class="det${on ? ' on' : ''}" data-id="${i.id}"><h3>${esc(i.nombre)} <span class="precio">${$(i.precio)}</span></h3>${i.incluye ? `<ul class="incl">${i.incluye.map(incl).join('')}</ul>` : ''}${agrega(i.id)}</div>`;
const btn = (i, on, t) => `<button type="button" data-v="${i.id}" aria-pressed="${on}"${t ? ` aria-label="${esc(i.nombre)}"` : ''}>${mini(i.id, 72)}<span>${t || esc(i.nombre.replace('Refresco ', 'Refresco ').replace('Frost de ', 'Frost '))}</span></button>`;
const ALT = { fachada: 'Ilustración 3D de la fachada de Crispy Club de noche', combos: 'Charola con piezas de pollo frito, papas, bisquets, puré, refresco y dips', burger: 'Hamburguesa de pollo crujiente', snacks: 'Plato de boneless con papas', bebidas: 'Refrigerador con refrescos, jugos y agua', postres: 'Helado, sundae y frost en una mesa', final: 'Ilustración 3D de la fachada de Crispy Club' };
const B = {
  combos: `<div class="nums solojs" role="group" aria-label="Piezas de pollo">${cat('combos').map((i) => btn(i, i.id === 'pz4', String(i.pz))).join('')}</div>${cat('combos').map((i) => det(i, i.id === 'pz4')).join('')}`,
  burger: `<ul class="tarjetas">${cat('hamburguesas').map(prods).join('')}</ul>`,
  snacks: `<div class="tipos solojs" role="group" aria-label="Snack" data-g="tipo">${['boneless', 'alitas'].map((k, n) => `<button type="button" data-v="${k}" aria-pressed="${!n}">${mini(k, 96)}<span>${esc(C.item[k].nombre.replace(' con papas', ''))}</span></button>`).join('')}</div><div class="salsas solojs" role="group" aria-label="Salsa" data-g="salsa"><button type="button" class="hot" data-v="Hot" aria-pressed="true">${ic('fuego')}<span>Hot</span></button><button type="button" class="bbq" data-v="BBQ" aria-pressed="false">${ic('gota')}<span>BBQ</span></button></div><div class="det on"><h3><span id="snack-n">${esc(C.item.boneless.nombre)}</span> <span class="precio">${$(C.item.boneless.precio)}</span></h3>${agrega('snack')}</div>`,
  bebidas: `<div class="vitrina solojs" role="group" aria-label="Bebida">${cat('bebidas').map((i) => btn(i, i.id === 'ref355')).join('')}</div>${cat('bebidas').map((i) => det(i, i.id === 'ref355')).join('')}`,
  postres: `<div class="platos solojs" role="group" aria-label="Postre">${[...cat('helados'), ...cat('frost')].map((i) => btn(i, i.id === 'helado')).join('')}</div>${[...cat('helados'), ...cat('frost')].map((i) => det(i, i.id === 'helado')).join('')}`,
  cats: C.menu.map((c) => `<a href="#m-${c.id}">${mini({ combos: 'pz1', hamburguesas: 'h1', snacks: 'boneless', guarniciones: 'papai', bebidas: 'ref355', helados: 'helado', frost: 'foreo' }[c.id], 40)}${esc(c.nombre.replace(' y complementos', '').replace(' de pollo', ''))}</a>`).join(''),
  carta: C.menu.map((c) => `<section class="grupo g-${c.id}" id="m-${c.id}"><header><h3>${esc(c.nombre)}</h3>${c.lema ? `<p class="lema">${esc(c.lema)}</p>` : ''}</header><ul>${c.items.map(prods).join('')}</ul></section>`).join('')
};
for (const n in ALT) B['foto:' + n] = n === 'fachada' ? `<picture><source media="(min-width:900px)" srcset="img/escenas/fachada-h.webp"><img src="img/escenas/fachada-v.webp" alt="${ALT[n]}" width="585" height="1266" fetchpriority="high"></picture>` : `<picture><img src="img/escenas/${n}.webp" alt="${ALT[n]}" width="860" height="900" loading="lazy"></picture>`;
let h = fs.readFileSync(f, 'utf8');
for (const k in B) { const re = new RegExp(`<!--${k}-->(?:[\\s\\S]*?<!--/${k}-->)?`); if (!re.test(h)) throw new Error('Falta la marca ' + k); h = h.replace(re, () => `<!--${k}-->${B[k]}<!--/${k}-->`); }
const U = 'https://lukoffmon.github.io/WebDesignLKM/crispy-club/', N = C.negocio;
const ld = { '@context': 'https://schema.org', '@type': 'FastFoodRestaurant', name: N.nombre, description: N.giro, url: U, image: U + 'img/og.jpg', servesCuisine: 'Pollo frito', priceRange: '$', currenciesAccepted: 'MXN',
  address: { '@type': 'PostalAddress', ...(N.direccion ? { streetAddress: N.direccion } : {}), addressLocality: 'Jesús María', addressRegion: 'Aguascalientes', addressCountry: 'MX' }, ...(N.maps ? { hasMap: N.maps } : {}),
  openingHoursSpecification: { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], opens: N.abre, closes: N.cierra },
  hasMenu: { '@type': 'Menu', url: U + '#menu', hasMenuSection: C.menu.map((c) => ({ '@type': 'MenuSection', name: c.nombre, hasMenuItem: c.items.map((i) => ({ '@type': 'MenuItem', name: i.nombre, ...(i.incluye ? { description: i.incluye.join(', ') } : i.salsas ? { description: i.salsas.join(' o ') } : {}), offers: { '@type': 'Offer', price: String(i.precio), priceCurrency: 'MXN' } })) })) } };
h = h.replace(/<script type="application\/ld\+json" id="ld">[\s\S]*?<\/script>/, () => `<script type="application/ld+json" id="ld">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`);
fs.writeFileSync(f, h); console.log('Listo:', Object.keys(C.item).length, 'productos');
