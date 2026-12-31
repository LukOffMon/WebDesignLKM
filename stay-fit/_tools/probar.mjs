#!/usr/bin/env node
// Pruebas de las reglas: node stay-fit/_tools/probar.mjs
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const SF = require('../logica.js');
const { proximo: _, ...base } = require('../datos.js').datos; // las reglas se prueban sin precios programados
const con = (x) => ({ ...structuredClone(base), ...x });
const esp = (x) => ({ id: 'a', tipo: 'cerrado', nombre: 'Prueba', desde: '2027-01-01', hasta: '2027-01-01', abre: '', cierra: '', nota: '', ...x });
const en = (iso) => SF.ahora(new Date(iso)); // Aguascalientes es UTC-6 todo el año
const di = (d, iso) => { const e = SF.estado(d, en(iso)); return `${e.corto}, ${e.largo}`; };
let n = 0;
const es = (a, b) => { assert.deepEqual(a, b); n++; };

// Abierto o cerrado. 30 dic 2026 es miércoles.
es(di(base, '2026-12-30T12:00:00Z'), 'Abierto, cierra a las 11 pm');           // 6:00 en punto
es(di(base, '2026-12-30T11:59:00Z'), 'Cerrado, abre hoy a las 6 am');
es(di(base, '2026-12-31T04:20:00Z'), 'Abierto, cierra en 40 min');             // 22:20 del 30, ya es 31 en UTC
es(di(base, '2026-12-31T05:00:00Z'), 'Cerrado, abre mañana a las 6 am');       // 23:00 en punto
es(di(base, '2027-01-02T23:00:00Z'), 'Cerrado, abre mañana a las 8 am');       // sábado 17:00
const anio = con({ especiales: [esp({ nombre: 'Año Nuevo' })] });
es(di(anio, '2027-01-01T18:00:00Z'), 'Cerrado por Año Nuevo, abre mañana a las 8 am');
es(di(anio, '2027-01-01T05:30:00Z'), 'Cerrado, abre el sábado a las 8 am');    // 31 dic 23:30: brinca el festivo
es(di(con({ especiales: [esp({ tipo: 'horario', abre: '10:00', cierra: '24:00' })] }), '2027-01-02T05:30:00Z'), 'Abierto, cierra en 30 min');
es(di(con({ especiales: [esp({ tipo: 'evento', abre: '10:00', cierra: '12:00' })] }), '2027-01-01T13:00:00Z'), 'Abierto, cierra a las 11 pm'); // un evento no cambia el horario
es(di(con({ horario: Array(7).fill(null) }), '2027-01-01T13:00:00Z'), 'Cerrado, ');
es(di(con({ especiales: [esp({ hasta: '2027-01-12' })] }), '2027-01-01T13:00:00Z'), 'Cerrado por Prueba, abre el miércoles 13 de enero a las 6 am');

// Se anuncian y se quitan solos
const ver = (e, iso) => SF.proximos(con({ especiales: [esp(e)] }), en(iso)).length;
es(ver({}, '2026-12-03T18:00:00Z'), 1); es(ver({}, '2026-11-30T18:00:00Z'), 0);
es(ver({}, '2027-01-02T05:59:00Z'), 1); es(ver({}, '2027-01-02T06:01:00Z'), 0);
es(ver({ tipo: 'evento', abre: '10:00', cierra: '12:00' }, '2027-01-01T17:59:00Z'), 1); es(ver({ tipo: 'evento', abre: '10:00', cierra: '12:00' }, '2027-01-01T18:00:00Z'), 0);
es(SF.aviso(con({ aviso: { texto: 'x', hasta: '2026-12-30' } }), en('2026-12-31T05:59:00Z')), 'x');
es(SF.aviso(con({ aviso: { texto: 'x', hasta: '2026-12-30' } }), en('2026-12-31T06:00:00Z')), '');

// Plan más barato
const mejor = (q, d = base) => { const o = SF.comparar(d, { dias: 3, modo: 'mes', ...q }).opciones[0]; return o ? `${o.id} ${o.total}` : null; };
es(mejor({ dias: 1 }), 'visita 200'); es(mejor({ dias: 2 }), 'visita 400'); es(mejor({ dias: 3 }), 'mensualidad 550'); es(mejor({ dias: 7 }), 'mensualidad 550');
es(mejor({ dias: 2, estudiante: true }), 'mensualidad 400'); es(mejor({ dias: 3, inscrito: true }), 'mensualidad 450');
es(mejor({ dias: 2, modo: 'semana' }), 'visita 100'); es(mejor({ dias: 3, modo: 'semana' }), 'semana 150'); es(mejor({ dias: 7, modo: 'semana' }), 'semana 150');
es(mejor({ dias: 3 }, con({ planes: base.planes.map((p) => ({ ...p, visible: false })) })), null);

// Promociones: valen hasta su último día y se quitan solas
const promo = con({ inscripcionPromo: { precio: 0, hasta: '2027-01-15' } }); promo.planes[2].promo = { precio: 399, hasta: '2027-01-31' };
const pr = (f) => { const o = SF.comparar(promo, { dias: 5, modo: 'mes' }, f).opciones[0]; return [o.total, o.despues]; };
es(pr('2027-01-15'), [399, 450]); es(pr('2027-01-31'), [499, 450]); es(pr('2027-02-01'), [550, 450]);
es(pr('2027-01-01'), [399, 0]);                                              // en 30 días la promo sigue: paga lo mismo
es(SF.precioDe(promo.planes[2], '2027-01-31'), 399); es(SF.precioDe(promo.planes[2], '2027-02-01'), 450);
es(SF.jsonLd(promo, en('2027-01-20T18:00:00Z'), 'x/', 'm').makesOffer[2].priceValidUntil, '2027-01-31');
es(SF.jsonLd(promo, en('2027-02-20T18:00:00Z'), 'x/', 'm').makesOffer[2].priceValidUntil, undefined);
es(SF.cambios(base, promo).map((x) => `${x.que}: ${x.antes} → ${x.ahora}`), ['Promoción de Mensualidad: sin promoción → $399 hasta el domingo 31 de enero', 'Promoción de inscripción: sin promoción → $0 hasta el viernes 15 de enero']);

// Precios programados: entran solos ese día
const prog = con({ proximo: { desde: '2027-01-02', planes: base.planes.map((p) => ({ ...p, precio: p.precio + 50 })), inscripcion: 100, estudiante: { activa: true, precio: 450 } } });
es(SF.vigente(prog, '2027-01-01').planes[2].precio, 450); es(SF.vigente(prog, '2027-01-02').planes[2].precio, 500); es(SF.vigente(prog, '2027-01-02').proximo, undefined); es(SF.vigente(base, '2027-01-02'), base);
es(SF.comparar(prog, { dias: 5, modo: 'mes', inscrito: true }, '2026-12-31').opciones[0].despues, 500);   // al renovar ya cuesta lo nuevo
es(SF.comparar(prog, { dias: 5, modo: 'mes', estudiante: true }, '2026-12-31').opciones[0].despues, 450);
es(SF.cambios(base, prog).length, 1); es(SF.cambios(prog, base)[0].ahora, 'sin programar'); es(SF.sirve(prog), true);

// Discos
es(SF.discos(100, 20, [25, 20, 15, 10, 5, 2.5, 1.25]), { lado: [25, 15], falta: 0 });
es(SF.discos(20, 20, [25]), { lado: [], falta: 0 }); es(SF.discos(10, 20, [25]), null); es(SF.discos(NaN, 20, [25]), null);
es(SF.discos(61, 20, [20, 10, 5, 2.5, 1.25]), { lado: [20], falta: 1 });

// Textos
es([SF.hora('00:00'), SF.hora('12:00'), SF.hora('12:30'), SF.hora('06:05'), SF.hora('24:00')], ['12 am', '12 pm', '12:30 pm', '6:05 am', '12 am']);
es(SF.fechasTexto('2026-12-30', '2027-01-02'), 'del 30 de diciembre al 2 de enero'); es(SF.fechasTexto('2027-01-02', '2027-01-05'), 'del 2 al 5 de enero');
es(SF.pesos(1234567), '$1,234,567');
es(SF.grupos(base.horario).map((g) => `${g.nombre}: ${g.texto}`), ['lunes a viernes: 6 am a 11 pm', 'sábado: 8 am a 4 pm', 'domingo: 8 am a 2 pm']);
es(SF.festivos('2026-12-31', 365).map((f) => f.fecha), ['2027-01-01', '2027-02-01', '2027-03-15', '2027-05-01', '2027-09-16', '2027-11-15', '2027-12-25']);
const c = con({ inscripcion: 0 }); c.planes[2].precio = 480;
es(SF.cambios(base, c).map((x) => `${x.que}: ${x.antes} → ${x.ahora}`), ['Mensualidad: $450 → $480', 'Inscripción: $100 → $0']);
es(SF.cambios(base, base), []);
es(SF.sirve(base), true); es(SF.sirve({}), false); es(SF.sirve(null), false);
es(SF.jsonLd(anio, en('2026-12-30T12:00:00Z'), 'x/', 'm').specialOpeningHoursSpecification.length, 1);
console.log(`${n} pruebas bien`);
