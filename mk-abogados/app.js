'use strict';
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

/* ---------- La balanza ---------- */
{
  const svg = $('#balanza');
  if (svg) {
    const viga = $('#bViga'), izq = $('#bIzq'), der = $('#bDer'), sello = $('#bSello'), boton = $('#bAlternar');
    const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const L = 232, CAIDO = -17;              // grados: el lado del Estado hasta abajo
    let ang = 0, vel = 0, meta = 0, y = 0, vy = 0, con = true, antes = 0, raf = 0;
    const pintar = () => {
      const r = ang * Math.PI / 180, x = L * Math.cos(r), h = L * Math.sin(r);
      viga.setAttribute('transform', `rotate(${ang.toFixed(2)})`);
      // los platos cuelgan: siguen la punta de la viga y se mecen un poco con la velocidad
      const mece = Math.max(-6, Math.min(6, -vel * .05));
      izq.setAttribute('transform', `translate(${(-x).toFixed(1)} ${(-h).toFixed(1)}) rotate(${mece.toFixed(2)})`);
      der.setAttribute('transform', `translate(${x.toFixed(1)} ${h.toFixed(1)}) rotate(${mece.toFixed(2)})`);
      sello.setAttribute('transform', `translate(0 ${y.toFixed(1)})`);
      sello.style.opacity = Math.max(0, Math.min(1, 1 + (y + 60) / 260));
    };
    const paso = (t) => {
      const dt = Math.min(.032, (t - antes) / 1000 || .016); antes = t;
      if (con && y < 0) { vy += 2600 * dt; y = Math.min(0, y + vy * dt); if (y === 0) { meta = 0; vel += 46; } }
      if (!con && y > -330) y = Math.max(-330, y - 1100 * dt);
      vel += ((meta - ang) * 34 - vel * 3.1) * dt;
      ang += vel * dt;
      pintar();
      if (Math.abs(vel) > .05 || Math.abs(meta - ang) > .02 || (con ? y < 0 : y > -330)) raf = requestAnimationFrame(paso);
      else { ang = meta; vel = 0; pintar(); raf = 0; }
    };
    const mover = () => { if (quieto) { ang = meta = con ? 0 : CAIDO; y = con ? 0 : -330; vel = 0; pintar(); } else if (!raf) { antes = performance.now(); raf = requestAnimationFrame(paso); } };
    const poner = (v) => {
      con = v; vy = 0; if (!v) meta = CAIDO;
      boton.textContent = v ? 'Quitar la defensa' : 'Poner la defensa'; boton.setAttribute('aria-pressed', v);
      mover();
    };
    boton.hidden = false;
    boton.addEventListener('click', () => poner(!con));
    if (!quieto) {                           // entra desnivelada y a los 1.1 s cae el sello
      ang = meta = CAIDO; y = -330; con = false; boton.textContent = 'Poner la defensa'; boton.setAttribute('aria-pressed', 'false'); pintar();
      setTimeout(() => con || poner(true), 1100);
    }
  }
}

/* ---------- Situaciones: se abren con un enlace directo ---------- */
{
  const abrir = () => {
    const h = decodeURIComponent(location.hash.slice(1));
    const d = h === 'urgencias' ? $('#caso-detencion') : h.startsWith('caso-') && document.getElementById(h);
    if (d) d.open = true;
  };
  if (location.hash) abrir();
  addEventListener('hashchange', () => location.hash.startsWith('#caso-') && abrir());
  // Al abrir uno se cierra el anterior; esto evita que el título se vaya de la pantalla.
  $$('.caso').forEach((d) => d.addEventListener('toggle', () => { if (d.open && d.getBoundingClientRect().top < 70) d.scrollIntoView({ block: 'start' }); }));
}

/* ---------- Reloj de 48 horas ---------- */
$$('.reloj').forEach((r) => {
  const f = $('form', r), sale = $('.sale', r), marcas = $$('.marcas path', r), n = $('.n', r), u = $('.u', r), mandar = $('.mandar', r);
  const H = 36e5; let fin = 0;
  const cuando = (t) => new Date(t).toLocaleString('es-MX', { weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' }).replace(/\.$/, '');
  const ver = () => {
    if (!fin) return;
    const q = fin - Date.now(), futuro = q > 48 * H;
    const horas = Math.max(0, Math.floor(q / H)), min = Math.max(0, Math.floor(q % H / 6e4));
    r.classList.toggle('vencido', q <= 0);
    marcas.forEach((m, i) => m.classList.toggle('ido', !futuro && i < 48 - q / H));
    n.textContent = futuro ? '48' : q <= 0 ? '0' : horas || min; u.textContent = !futuro && q > 0 && !horas ? 'minutos' : 'horas';
    mandar.hidden = futuro;
    if (futuro) { sale.textContent = 'Esa hora todavía no llega. Revise el día.'; return; }
    const texto = q <= 0 ? `El plazo venció el ${cuando(fin)}. Si sigue en el Ministerio Público y nadie lo ha llevado ante un juez, llámenos ahora.`
      : `Quedan ${horas} h ${min} min. Vence el ${cuando(fin)}. Antes de esa hora deben llevarlo ante un juez o dejarlo libre.`;
    if (sale.textContent !== texto) sale.textContent = texto;
    mandar.href = 'https://wa.me/?text=' + encodeURIComponent(`Las 48 horas del Ministerio Público vencen el ${cuando(fin)}. Que no declare ni firme nada sin su abogado. Qué hacer: ${r.dataset.guia}`);
  };
  f.addEventListener('submit', (e) => e.preventDefault());
  f.addEventListener('input', () => {
    if (!f.hora.value) return;
    const d = new Date(), [h, m] = f.hora.value.split(':');
    d.setDate(d.getDate() - f.dia.value); d.setHours(+h, +m, 0, 0);
    fin = +d + 48 * H; ver();
  });
  setInterval(ver, 15000);
});

/* ---------- Consulta: arma el mensaje y abre WhatsApp ---------- */
{
  const f = $('#cita');
  if (f) {
    const dias = $('#dias'), hora = $('#hora'), error = $('.error', f);
    const HORAS = { 1: [9, 18], 2: [9, 18], 3: [9, 18], 4: [9, 18], 5: [9, 18], 6: [10, 13] }; // última cita, una hora antes de cerrar
    const lista = [], d = new Date(); d.setHours(12, 0, 0, 0);
    while (lista.length < 6) { d.setDate(d.getDate() + 1); if (HORAS[d.getDay()] && !['25/12', '1/1'].includes(d.getDate() + '/' + (d.getMonth() + 1))) lista.push(new Date(d)); }
    dias.innerHTML = lista.map((x, i) => `<label><input type="radio" name="dia" value="${i}"${i ? '' : ' checked'}><span>${x.toLocaleDateString('es-MX', { weekday: 'short' }).replace('.', '')}<b>${x.getDate()}</b>${x.toLocaleDateString('es-MX', { month: 'short' }).replace('.', '')}</span></label>`).join('');
    const horas = () => {
      const [a, b] = HORAS[lista[f.dia.value].getDay()], v = hora.value;
      hora.innerHTML = Array.from({ length: b - a + 1 }, (_, i) => `<option>${a + i}:00</option>`).join('');
      if ([...hora.options].some((o) => o.value === v)) hora.value = v;
    };
    dias.addEventListener('change', horas); horas();
    f.noValidate = true;
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const nombre = f.nombre.value.trim();
      if (!nombre) { error.textContent = 'Escriba su nombre para saber con quién hablamos.'; f.nombre.setAttribute('aria-invalid', 'true'); f.nombre.focus(); return; }
      error.textContent = ''; f.nombre.removeAttribute('aria-invalid');
      const dia = lista[f.dia.value].toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' });
      const texto = [`Buen día, soy ${nombre}. Quiero agendar una consulta.`, `Asunto: ${f.asunto.value}`, `Me acomoda: ${dia}, ${hora.value} h, ${f.modo.value}`, f.text.value.trim()].filter(Boolean).join('\n');
      open(`${f.action}?text=${encodeURIComponent(texto)}`, '_blank', 'noopener');
    });
  }
}
