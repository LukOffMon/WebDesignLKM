// Genera ../inventario.js con un inventario DEMO realista (siempre el mismo: semilla fija).
// Uso: node alan-kibsaim/_tools/generar-inventario.mjs
// Cuando Alan pase su inventario real, se reemplaza inventario.js con sus autos (mismo formato).
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

let s = 87031;
const rnd = () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pick = (a) => a[Math.floor(rnd() * a.length)];
const between = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const weighted = (pairs) => { let r = rnd() * pairs.reduce((t, p) => t + p[1], 0); for (const [v, w] of pairs) { if ((r -= w) <= 0) return v; } return pairs[0][0]; };

// marca, modelo, tipo, precio nuevo aprox. 2026 (MXN), pasajeros, motor, rendimiento km/l, años, versiones, transmisiones, combustible
const M = [
  ["Nissan", "Versa", "sedan", 345000, 5, "1.6 L", 17, [2016, 2025], ["Sense", "Advance", "Exclusive"], ["Automática", "Manual"], 9],
  ["Nissan", "March", "hatch", 295000, 5, "1.6 L", 18, [2015, 2021], ["Sense", "Advance", "SR"], ["Manual", "Automática"], 6],
  ["Nissan", "Sentra", "sedan", 455000, 5, "2.0 L", 15, [2016, 2025], ["Sense", "Advance", "Exclusive", "SR"], ["Automática"], 5],
  ["Nissan", "Kicks", "suv", 425000, 5, "1.6 L", 16, [2017, 2025], ["Sense", "Advance", "Exclusive"], ["Automática"], 6],
  ["Nissan", "X-Trail", "suv", 660000, 5, "2.5 L", 12, [2016, 2024], ["Sense", "Advance", "Exclusive"], ["Automática"], 3],
  ["Nissan", "NP300", "pickup", 475000, 5, "2.5 L", 10, [2016, 2025], ["Estacas", "Doble cabina SE", "Doble cabina LE"], ["Manual"], 6, ["Gasolina", "Diésel"]],
  ["Chevrolet", "Aveo", "sedan", 295000, 5, "1.5 L", 17, [2016, 2025], ["LS", "LT", "Premier"], ["Manual", "Automática"], 7],
  ["Chevrolet", "Onix", "sedan", 335000, 5, "1.0 L Turbo", 19, [2021, 2025], ["LT", "Premier", "RS"], ["Automática", "Manual"], 5],
  ["Chevrolet", "Tracker", "suv", 435000, 5, "1.2 L Turbo", 16, [2021, 2025], ["LS", "LT", "Premier", "RS"], ["Automática"], 4],
  ["Chevrolet", "Silverado", "pickup", 860000, 5, "5.3 L V8", 7, [2016, 2024], ["WT", "LT", "RST"], ["Automática"], 3],
  ["Chevrolet", "Camaro", "deportivo", 920000, 4, "6.2 L V8", 7, [2016, 2024], ["LT", "SS"], ["Automática", "Manual"], 1],
  ["Volkswagen", "Jetta", "sedan", 505000, 5, "1.4 L Turbo", 16, [2016, 2025], ["Trendline", "Comfortline", "Highline", "GLI"], ["Automática", "Manual"], 7],
  ["Volkswagen", "Vento", "sedan", 330000, 5, "1.6 L", 16, [2016, 2022], ["Startline", "Comfortline", "Highline"], ["Manual", "Automática"], 5],
  ["Volkswagen", "Virtus", "sedan", 395000, 5, "1.6 L", 16, [2020, 2025], ["MSI", "Highline"], ["Automática"], 3],
  ["Volkswagen", "Taos", "suv", 565000, 5, "1.4 L Turbo", 15, [2021, 2025], ["Comfortline", "Highline"], ["Automática"], 4],
  ["Volkswagen", "Polo", "hatch", 345000, 5, "1.6 L", 16, [2018, 2023], ["Startline", "Comfortline"], ["Manual", "Automática"], 3],
  ["Toyota", "Corolla", "sedan", 475000, 5, "2.0 L", 17, [2016, 2025], ["Base", "LE", "SE"], ["Automática"], 6],
  ["Toyota", "Yaris", "sedan", 345000, 5, "1.5 L", 19, [2017, 2024], ["Core", "S", "S Prime"], ["Automática", "Manual"], 5],
  ["Toyota", "RAV4", "suv", 660000, 5, "2.5 L", 14, [2016, 2025], ["LE", "XLE", "Limited", "Híbrida"], ["Automática"], 4],
  ["Toyota", "Hilux", "pickup", 610000, 5, "2.7 L", 10, [2016, 2025], ["Chasis", "Doble cabina Base", "Doble cabina SR"], ["Manual", "Automática"], 6, ["Gasolina", "Diésel"]],
  ["Toyota", "Avanza", "minivan", 405000, 7, "1.5 L", 15, [2016, 2024], ["LE", "XLE"], ["Automática", "Manual"], 3],
  ["Toyota", "Sienna", "minivan", 1050000, 8, "2.5 L Híbrido", 15, [2016, 2024], ["LE", "XLE", "Limited"], ["Automática"], 2],
  ["Honda", "Civic", "sedan", 565000, 5, "2.0 L", 16, [2016, 2025], ["i-Style", "Touring", "Si"], ["Automática"], 5],
  ["Honda", "City", "sedan", 405000, 5, "1.5 L", 18, [2016, 2025], ["LX", "Sport", "Prime"], ["Automática"], 5],
  ["Honda", "CR-V", "suv", 695000, 5, "1.5 L Turbo", 14, [2016, 2025], ["Turbo Plus", "Touring", "i-Style"], ["Automática"], 5],
  ["Honda", "HR-V", "suv", 525000, 5, "1.8 L", 15, [2016, 2025], ["Uniq", "Prime", "Touring"], ["Automática"], 4],
  ["Honda", "Odyssey", "minivan", 1060000, 8, "3.5 L V6", 10, [2016, 2024], ["Prime", "Touring"], ["Automática"], 1],
  ["Mazda", "3", "sedan", 485000, 5, "2.5 L", 16, [2016, 2025], ["i Sport", "i Grand Touring", "Signature"], ["Automática", "Manual"], 6],
  ["Mazda", "CX-30", "suv", 525000, 5, "2.5 L", 15, [2020, 2025], ["i Sport", "i Grand Touring"], ["Automática"], 3],
  ["Mazda", "CX-5", "suv", 625000, 5, "2.5 L", 14, [2016, 2025], ["i Sport", "i Grand Touring", "Signature"], ["Automática"], 5],
  ["Mazda", "MX-5", "deportivo", 645000, 2, "2.0 L", 15, [2016, 2024], ["i Sport", "RF Grand Touring"], ["Manual", "Automática"], 1],
  ["Kia", "Rio", "sedan", 345000, 5, "1.6 L", 17, [2018, 2024], ["L", "LX", "EX"], ["Automática", "Manual"], 6],
  ["Kia", "Forte", "sedan", 425000, 5, "2.0 L", 16, [2019, 2025], ["LX", "EX", "GT"], ["Automática"], 3],
  ["Kia", "Seltos", "suv", 475000, 5, "1.6 L", 15, [2020, 2025], ["LX", "EX", "SX"], ["Automática"], 5],
  ["Kia", "Sportage", "suv", 615000, 5, "2.0 L", 13, [2016, 2025], ["LX", "EX", "SXL"], ["Automática"], 3],
  ["Hyundai", "Grand i10", "hatch", 275000, 5, "1.2 L", 19, [2016, 2024], ["GL", "GLS"], ["Manual", "Automática"], 6],
  ["Hyundai", "Creta", "suv", 455000, 5, "1.6 L", 15, [2018, 2025], ["GLS", "Limited"], ["Automática"], 3],
  ["Hyundai", "Tucson", "suv", 655000, 5, "2.0 L", 13, [2016, 2025], ["GLS", "Limited"], ["Automática"], 2],
  ["Ford", "Lobo", "pickup", 1020000, 5, "3.5 L EcoBoost", 8, [2016, 2024], ["XL", "XLT", "Lariat"], ["Automática"], 4],
  ["Ford", "Ranger", "pickup", 760000, 5, "2.3 L Turbo", 10, [2019, 2025], ["XL", "XLT", "Limited"], ["Automática", "Manual"], 3],
  ["Ford", "Territory", "suv", 625000, 5, "1.5 L Turbo", 13, [2021, 2025], ["Trend", "Titanium"], ["Automática"], 2],
  ["Ford", "Mustang", "deportivo", 1010000, 4, "5.0 L V8", 8, [2016, 2024], ["EcoBoost", "GT"], ["Automática", "Manual"], 1],
  ["RAM", "700", "pickup", 385000, 5, "1.3 L", 14, [2016, 2025], ["SLT", "Bighorn"], ["Manual"], 4],
  ["Jeep", "Compass", "suv", 705000, 5, "2.4 L", 12, [2017, 2025], ["Sport", "Longitude", "Limited"], ["Automática"], 3],
  ["Suzuki", "Swift", "hatch", 335000, 5, "1.2 L", 20, [2018, 2025], ["GL", "GLX", "Boosterjet"], ["Manual", "Automática"], 4],
  ["Suzuki", "Ertiga", "minivan", 385000, 7, "1.5 L", 16, [2019, 2025], ["GA", "GLS"], ["Manual", "Automática"], 3],
  ["SEAT", "Ibiza", "hatch", 325000, 5, "1.6 L", 16, [2016, 2022], ["Reference", "Style", "FR"], ["Manual", "Automática"], 3],
  ["Peugeot", "208", "hatch", 385000, 5, "1.2 L Turbo", 18, [2021, 2025], ["Allure", "GT"], ["Automática", "Manual"], 2],
  ["MG", "5", "sedan", 335000, 5, "1.5 L", 17, [2021, 2025], ["Excite", "Elegance"], ["Automática"], 3],
  ["Dodge", "Attitude", "sedan", 305000, 5, "1.2 L", 19, [2016, 2025], ["SE", "SXT"], ["Manual", "Automática"], 4],
];

const COLORES = [["Blanco", "#eceef0", 26], ["Gris plata", "#a9afb7", 18], ["Gris Oxford", "#4b5058", 14], ["Negro", "#16181b", 14], ["Rojo", "#b3202a", 9], ["Azul marino", "#1f3a68", 7], ["Azul eléctrico", "#2f6fd6", 4], ["Arena", "#c7b48f", 4], ["Verde olivo", "#5d6b3c", 2], ["Naranja", "#e06a1f", 2]];
const EQUIPO = {
  base: ["Aire acondicionado", "Bluetooth", "Bolsas de aire frontales", "Frenos ABS", "Vidrios eléctricos"],
  extra: ["Cámara de reversa", "Apple CarPlay y Android Auto", "Pantalla táctil", "Sensores de estacionamiento", "Control crucero", "Rines de aluminio", "Faros LED", "Arranque sin llave", "Asientos de piel", "Quemacocos", "Clima automático", "Cargador inalámbrico", "Monitoreo de punto ciego", "Asistente de carril"],
};
const PUERTAS = { sedan: 4, hatch: 5, suv: 5, pickup: 4, deportivo: 2, minivan: 5 };

const pool = M.flatMap((m) => Array(m[10]).fill(m));
const cars = [];
const TOTAL = 240;
for (let i = 0; i < TOTAL; i++) {
  const [marca, modelo, tipo, nuevo, pas, motor, rend, [y0, y1], versiones, trans, , combs] = pick(pool);
  const anio = Math.min(y1, Math.max(y0, weighted([[2016, 4], [2017, 6], [2018, 9], [2019, 11], [2020, 11], [2021, 13], [2022, 13], [2023, 12], [2024, 9], [2025, 5]])));
  const edad = 2026 - anio;
  const km = Math.max(4000, Math.round((edad * between(11000, 19000) + between(-6000, 6000)) / 100) * 100);
  const vIdx = Math.floor(rnd() * versiones.length);
  const tier = vIdx / Math.max(1, versiones.length - 1);
  let precio = nuevo * (1 + tier * 0.14) * 0.84 * Math.pow(0.905, Math.max(0, edad - 1));
  precio *= 1 - Math.max(0, (km - edad * 15000)) / 900000;
  precio = Math.round(precio / 1000) * 1000 - (rnd() < 0.4 ? 1000 : 0) + (rnd() < 0.5 ? 0 : 0);
  const [color, hex] = weighted(COLORES.map((c) => [[c[0], c[1]], c[2]]));
  const tr = tipo === "suv" && anio >= 2020 ? "Automática" : pick(trans);
  const comb = combs ? weighted([[combs[0], 3], [combs[1], 1]]) : modelo === "Sienna" || versiones[vIdx] === "Híbrida" ? "Híbrido" : "Gasolina";
  const extras = EQUIPO.extra.filter(() => rnd() < 0.08 + tier * 0.28 + (anio - 2016) * 0.025).slice(0, 7);
  const estado = i < 26 ? "vendido" : weighted([["disponible", 92], ["apartado", 8]]);
  cars.push({
    id: "A-" + (101 + i),
    marca, modelo, version: versiones[vIdx], anio, tipo, precio, km, trans: tr, comb, color, hex,
    pas: tipo === "pickup" && /Estacas|Chasis/.test(versiones[vIdx]) ? 3 : pas, motor, rend: comb === "Híbrido" ? rend + 6 : rend, puertas: tipo === "pickup" && /Estacas|Chasis/.test(versiones[vIdx]) ? 2 : PUERTAS[tipo],
    equipo: extras,
    factura: rnd() < 0.86 ? "Original" : "Refacturado",
    duenos: edad <= 3 ? 1 : weighted([[1, 6], [2, 3], [3, 1]]),
    servicios: rnd() < 0.62 ? "De agencia" : "Taller certificado",
    estado,
    dias: estado === "vendido" ? between(1, 30) : weighted([[between(0, 7), 3], [between(8, 40), 5], [between(41, 120), 2]]),
    vendioEn: estado === "vendido" ? between(2, 14) : undefined,
  });
}

const out = "/* Inventario DEMO generado con _tools/generar-inventario.mjs. No son autos reales de Alan.\n   Formato por auto: id, marca, modelo, version, anio, tipo (sedan|hatch|suv|pickup|deportivo|minivan), precio (MXN), km,\n   trans, comb, color, hex, pas, motor, rend (km/l), puertas, equipo[] (extras; el equipo base va en index.html), factura, duenos, servicios,\n   estado (disponible|apartado|vendido), dias (días en el lote o desde que se vendió), vendioEn (días que tardó en venderse). */\nwindow.INVENTARIO = [\n" +
  cars.map((c) => JSON.stringify(c)).join(",\n") + "\n];\n";
const here = dirname(fileURLToPath(import.meta.url));
writeFileSync(join(here, "..", "inventario.js"), out);
const st = cars.reduce((a, c) => ((a[c.estado] = (a[c.estado] || 0) + 1), a), {});
console.log(cars.length, "autos", st, "precio min", Math.min(...cars.map((c) => c.precio)), "max", Math.max(...cars.map((c) => c.precio)));
