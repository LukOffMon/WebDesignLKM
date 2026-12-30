/* Cantina Real · fechas de temporada. Se carga en <head> para que la página abra ya decorada.
   Todo va con la hora de Aguascalientes, no con la del teléfono, y se repite solo cada año.
   Para ver otra fecha sin esperar: ?fecha=2027-01-01T20:00 */
window.CRT = (() => {
  const NAVIDAD = { desde: "12-01", hasta: "01-06" };  // luces, guirnalda, piñata y nochebuenas
  const ANIO_NUEVO = { desde: "01-01", hasta: "01-15" }; // brindis de las doce uvas y cohetes
  // El aviso del inicio (su texto está en index.html, sección #aviso) se quita solo al pasar "fin".
  const AVISO = { inicio: "2027-01-01T20:00:00-06:00", fin: "2027-01-02T02:00:00-06:00" };

  let salto = 0;
  try {
    const f = new URLSearchParams(location.search).get("fecha");
    if (f && /^\d{4}-\d\d-\d\d(T\d\d:\d\d)?$/.test(f)) salto = (new Date((f.length > 10 ? f : f + "T12:00") + ":00-06:00") - Date.now()) || 0;
  } catch { /* sin vista previa */ }

  const ahora = () => new Date(Date.now() + salto);
  const partes = (d = ahora()) => {
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: "America/Mexico_City", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hour12: false })
      .formatToParts(d).map(x => [x.type, x.value]));
    return { anio: +p.year, mes: +p.month, dia: +p.day, hora: +p.hour % 24, md: `${p.month}-${p.day}`, iso: `${p.year}-${p.month}-${p.day}` };
  };
  // Un rango puede cruzar el fin de año (diciembre a enero)
  const dentro = (md, r) => r.desde <= r.hasta ? md >= r.desde && md <= r.hasta : md >= r.desde || md <= r.hasta;
  const estado = () => {
    const p = partes(), t = ahora();
    return { ...p, navidad: dentro(p.md, NAVIDAD), nuevo: dentro(p.md, ANIO_NUEVO), aviso: t < new Date(AVISO.fin) };
  };
  const aplicar = () => {
    const e = estado(), c = document.documentElement.classList;
    c.toggle("navidad", e.navidad); c.toggle("nuevo", e.nuevo);
    c.toggle("fiestas", e.navidad || e.nuevo); c.toggle("sin-aviso", !e.aviso);
    return e;
  };
  aplicar();
  return { ahora, partes, estado, aplicar, AVISO };
})();
