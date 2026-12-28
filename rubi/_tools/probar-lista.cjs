// Prueba del lector de listas: node rubi/_tools/probar-lista.cjs
const assert = require("node:assert");
const { CATALOGO, total } = require("../datos.js"), L = require("../lista.js");
const P = L.productos(CATALOGO), id = Object.fromEntries(P.map((p) => [p.id, p]));
const uno = (t) => { const [l] = L.leer(t, P); return [l.cant, l.unidad, id[l.id]?.nombre ?? null, l.opcion].join("|"); };
const casos = {
  "2 aceite 123": "2|pieza|Aceite 1-2-3|", "3 aceite 1-2-3 de 1 litro": "3|pieza|Aceite 1-2-3|1 L", "1-2-3 500 ml": "1|pieza|Aceite 1-2-3|500 ml",
  "5 maruchan camarón": "5|pieza|Maruchan vaso|Camarón", "5 sopas maruchan de pollo": "5|pieza|Maruchan vaso|Pollo", "un bulto de azucar": "1|bulto|Azúcar estándar|25 kg",
  "2 cajas de atún dolores en agua": "2|caja|Atún Dolores 133 g|En agua", "downy x3": "3|pieza|Suavizante|Downy", "fabuloso": "1|pieza|Limpiador multiusos|Fabuloso",
  "4 valentina negra": "4|pieza|Salsa Valentina etiqueta negra|", "6 papel regio": "6|pieza|Papel higiénico|Regio", "10 pilas duracell AA": "10|pieza|Pilas Duracell|AA",
  "electrolit": "1|pieza|Suero Electrolit|625 ml", "2 maseca": "2|pieza|Harina de maíz Maseca|1 kg", "huevo": "1|media caja|Huevo San Juan|",
  "3 zucaritas": "3|pieza|Cereal Kellogg's|Zucaritas", "2 cloralex": "2|pieza|Cloro Cloralex|", "3 dentadura postiza": "3|pieza||", "2 nutrioly": "2|pieza|Aceite Nutrioli|"
};
let mal = 0;
for (const [t, e] of Object.entries(casos)) { const r = uno(t); if (r !== e) { mal++; console.log(`✗ «${t}» → ${r} (esperaba ${e})`); } }
// Cada producto del catálogo se encuentra por su propio nombre.
for (const p of P) { const b = L.buscar(p.nombre, P); if (b?.producto !== p) { mal++; console.log(`✗ ${p.nombre} → ${b?.producto.nombre}`); } }
assert.deepEqual(L.leer("  \n,, ", P), []);
const m = L.mensaje(L.leer("2 nutrioli 800 ml\n3 dentadura postiza", P), { tienda: "La Esquina" }, id);
assert.match(m, /• 2 piezas · Aceite Nutrioli, 800 ml/); assert.match(m, /¿lo manejan\?\n• 3 piezas · dentadura postiza/); assert.match(m, /Negocio: La Esquina/);
console.log(mal ? `${mal} fallas` : `Bien: ${Object.keys(casos).length} frases y ${total} productos.`); process.exit(mal ? 1 : 0);
