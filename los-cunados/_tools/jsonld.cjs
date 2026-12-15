// Reescribe el JSON-LD de index.html con la carta de data.js. Uso: node los-cunados/_tools/jsonld.cjs
const fs = require('fs'), path = require('path'), vm = require('vm');
const D = path.join(__dirname, '..'), ctx = {};
vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(D, 'data.js'), 'utf8') + ';this.CARTA=CARTA;this.NEGOCIO=NEGOCIO;', ctx);
const URL = 'https://lukoffmon.github.io/WebDesignLKM/los-cunados/';
const PREF = { tacos: 'Taco de ', tortas: 'Torta de ', sincronizadas: 'Sincronizada de ', burritos: 'Burrito de ', platos: 'Plato ' };
const low = (s) => s[0].toLowerCase() + s.slice(1);
const offer = (p) => p == null ? undefined : { '@type': 'Offer', price: String(p), priceCurrency: 'MXN' };
const item = (name, p) => Object.assign({ '@type': 'MenuItem', name }, p == null ? {} : { offers: offer(p) });
const ld = {
  '@context': 'https://schema.org', '@type': 'Restaurant', name: ctx.NEGOCIO.nombre, url: URL, image: URL + 'img/og.jpg',
  servesCuisine: ['Mexicana', 'Tacos'], priceRange: '$', currenciesAccepted: 'MXN',
  address: { '@type': 'PostalAddress', addressLocality: 'Aguascalientes', addressRegion: 'Ags.', addressCountry: 'MX' },
  hasMenu: { '@type': 'Menu', name: 'Carta', url: URL + '#carta', hasMenuSection: ctx.CARTA.map((c) => ({
    '@type': 'MenuSection', name: c.name,
    hasMenuItem: c.tortas ? c.items.flatMap((i) => [item('Torta de ' + low(i.name) + ' sin queso', i.sq), item('Torta de ' + low(i.name) + ' con queso', i.cq)])
      : c.items.map((i) => item(PREF[c.id] ? PREF[c.id] + low(i.name) : i.name, i.price)) })) }
};
const f = path.join(D, 'index.html'), html = fs.readFileSync(f, 'utf8');
fs.writeFileSync(f, html.replace(/<script type="application\/ld\+json" id="ld">[\s\S]*?<\/script>/, '<script type="application/ld+json" id="ld">' + JSON.stringify(ld) + '</script>'));
console.log('JSON-LD:', ld.hasMenu.hasMenuSection.reduce((n, s) => n + s.hasMenuItem.length, 0), 'platillos');
