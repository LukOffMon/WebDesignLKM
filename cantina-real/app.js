(() => {
  const { CONTACT, MENU, PROMOS, EXTRAS, POSTERS, VIDEOS, GIFS } = window.CR;
  const { ICONS } = window.CRART;
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const money = n => "$" + Number(n).toLocaleString("es-MX");
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const plano = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin memoria */ } } };
  const wa = t => `https://wa.me/${CONTACT.phone}?text=${encodeURIComponent(t)}`;
  const abre = d => d.showModal ? d.showModal() : d.setAttribute("open", "");
  const cierra = d => d.close ? d.close() : d.removeAttribute("open");
  let reloj;
  const aviso = m => { const t = $("#brinco"); t.textContent = m; t.classList.add("si"); clearTimeout(reloj); reloj = setTimeout(() => t.classList.remove("si"), 2600); };
  const pulsa = (lista, b) => lista.forEach(x => x.setAttribute("aria-pressed", x === b));

  // Mayoría de edad, y después el brindis si toca
  const edad = $("#edad");
  edad.addEventListener("cancel", e => e.preventDefault());
  if (store.get("cr-18", false)) CRF.alEntrar(); else abre(edad);
  $("#edadSi").onclick = () => { store.set("cr-18", true); cierra(edad); CRF.alEntrar(); };

  // Hora de Aguascalientes; antes de las 2 AM cuenta como el día anterior
  const diaDeCantina = () => { const p = CRT.partes(), wd = new Date(Date.UTC(p.anio, p.mes - 1, p.dia)).getUTCDay(); return p.hora < CONTACT.close - 24 ? (wd + 6) % 7 : wd; };
  const estado = () => {
    const h = CRT.partes().hora, si = h >= CONTACT.open || h < CONTACT.close - 24, s = $("#estado");
    s.classList.toggle("si", si); s.classList.toggle("no", !si);
    s.lastElementChild.textContent = si ? "Abierto, cierra 2 AM" : "Cerrado, abre 9 AM";
  };

  // Promos
  const icono = k => `<span class="ic">${ICONS[k] || ""}</span>`;
  const semana = PROMOS.slice().sort((a, b) => ((a.day + 6) % 7) - ((b.day + 6) % 7));
  let hoy;
  const muestra = p => {
    pulsa($$(".dia"), $(`.dia[data-dia="${p.day}"]`));
    $("#detalle").innerHTML = `<div><h3>${esc(p.title)}</h3><p>${esc(p.deal)}</p><p class="cu">${p.day === hoy ? "Hoy" : esc(p.dayName)}, ${esc(p.when.toLowerCase())}</p></div>
      <div class="precio">${p.price ? money(p.price) + (p.was ? `<s>antes ${money(p.was)}</s>` : "") : esc(p.badge || "")}</div>
      <div class="btns"><a class="b b-oro" target="_blank" rel="noopener" href="${esc(wa(`Hola Cantina Real, quiero apartar mesa para aprovechar "${p.title}".`))}">Apartar mesa</a></div>`;
  };
  const promos = () => {
    const d = diaDeCantina(); if (d === hoy) return; hoy = d;
    $("#repisas").innerHTML = semana.map(p => `<button type="button" class="dia" data-dia="${p.day}">${icono(p.icon)}<span class="d">${p.day === hoy ? "Hoy" : p.short[0] + p.short.slice(1).toLowerCase()}</span><span class="t">${esc(p.title)}</span><span class="p">${p.price ? money(p.price) : esc(p.badge)}</span></button>`).join("");
    const p = PROMOS.find(x => x.day === hoy); muestra(p);
    $("#hoy").innerHTML = `Hoy toca <b>${esc(p.title)}</b>`; $("#hoy").hidden = false;
  };
  $("#mueble").hidden = false;
  $("#repisas").onclick = e => {
    const b = e.target.closest(".dia"); if (!b) return;
    muestra(PROMOS.find(x => x.day === +b.dataset.dia));
    $("#detalle").scrollIntoView({ block: "nearest" });
  };
  $("#extras").innerHTML = EXTRAS.map(e => `<div class="extra"><h3>${esc(e.title)}${e.price ? ` ${money(e.price)}` : ""}</h3><p>${esc(e.hook)}. ${esc(e.deal)}.</p></div>`).join("");

  const minuto = () => { CRF.pinta(); estado(); promos(); };
  minuto(); setInterval(() => { estado(); promos(); if (CRT.estado().aviso === document.documentElement.classList.contains("sin-aviso")) CRF.pinta(); }, 60000);

  // Carta: una sección a la vez; la búsqueda recorre todas
  const orden = ["casa", "cocina"].map(id => MENU.find(s => s.id === id)).concat(MENU.filter(s => !["casa", "cocina"].includes(s.id)));
  let activa = "casa";
  $("#cartaCaja").hidden = false;
  $("#indice").innerHTML = orden.map(s => `<button type="button" data-id="${s.id}">${esc(s.name)}<span>${s.items.length}</span></button>`).join("");
  const carta = () => {
    const q = plano($("#q").value.trim());
    const boton = (n, p, t) => p == null ? "<em>Pregunta</em>" : `<button type="button" data-mas="${esc(n)}" data-t="${t}" data-p="${p}" aria-label="Sumar ${esc(n)}${t ? " " + t : ""}, ${money(p)}">${money(p)}</button>`;
    const html = orden.filter(s => q || s.id === activa).map(s => {
      const dos = s.kind === "dual";
      const it = s.items.filter(i => !q || plano(`${i[0]} ${s.name} ${typeof i[2] === "string" ? i[2] : ""}`).includes(q));
      return it.length ? `<section class="grupo ${dos ? "dos" : "uno"}"><h3>${esc(s.name)}</h3>${s.note ? `<p>${esc(s.note)}</p>` : ""}${dos ? '<div class="cols"><span></span><span>Copa</span><span>Botella</span></div>' : ""}<div class="lista">${
        it.map(([n, a, b]) => `<div class="it"><div class="n">${esc(n)}${typeof b === "string" ? `<small>${esc(b)}</small>` : ""}</div>${boton(n, a, dos ? "copa" : "")}${dos ? boton(n, b, "botella") : ""}</div>`).join("")}</div></section>` : "";
    }).join("");
    $("#menu").innerHTML = html || '<p class="vacio">No encontramos eso en la carta. Pregúntalo en barra o por WhatsApp.</p>';
    pulsa($$("#indice button"), q ? null : $(`#indice [data-id="${activa}"]`));
  };
  $("#indice").onclick = e => {
    const b = e.target.closest("button"); if (!b) return;
    activa = b.dataset.id; $("#q").value = ""; carta();
    const r = $("#indice"); if (r.scrollWidth > r.clientWidth) { r.scrollTo({ left: b.offsetLeft - 60, behavior: "smooth" }); }
    if ($("#cartaCaja").getBoundingClientRect().top < 0) $("#cartaCaja").scrollIntoView();
  };
  $("#q").oninput = carta;
  carta();

  // Cuenta
  let cuenta = store.get("cr-cart", []); if (!Array.isArray(cuenta)) cuenta = [];
  const suma = () => cuenta.reduce((a, l) => a + l.q * l.p, 0);
  const pinta = () => {
    const n = cuenta.reduce((a, l) => a + l.q, 0), t = suma(), g = Math.max(1, Math.min(40, +$("#entre").value || 1));
    $("#abreCuenta").classList.toggle("si", n > 0); $("#cuentaN").textContent = money(t);
    $("#lineas").innerHTML = cuenta.map((l, i) => `<div class="li"><div>${esc(l.n)}<small>${l.s ? esc(l.s) + ", " : ""}${money(l.p)} c/u</small></div><div class="cant"><button type="button" data-q="${i}" data-d="-1" aria-label="Quitar uno de ${esc(l.n)}">−</button><span>${+l.q}</span><button type="button" data-q="${i}" data-d="1" aria-label="Agregar uno de ${esc(l.n)}">+</button></div><b>${money(l.q * l.p)}</b></div>`).join("") || '<p class="vacio">Tu cuenta está vacía. Toca los precios de la carta para armarla.</p>';
    $("#total").textContent = money(t); $("#cadaUno").textContent = g > 1 ? `${money(Math.ceil(t / g))} por persona` : "";
  };
  const guarda = () => { store.set("cr-cart", cuenta); pinta(); };
  const pedido = () => `Hola Cantina Real, quiero apartar mesa y dejar listo este pedido:\n\n${cuenta.map(l => `• ${l.q} × ${l.n}${l.s ? ` (${l.s})` : ""}: ${money(l.q * l.p)}`).join("\n")}\n\nTotal estimado: ${money(suma())}\nPersonas: ${$("#entre").value || 1}\nDía y hora: `;
  $("#menu").onclick = e => {
    const a = e.target.closest("[data-mas]"); if (!a) return;
    const { mas, t, p } = a.dataset, k = cuenta.find(l => l.n === mas && l.s === t);
    k ? k.q++ : cuenta.push({ n: mas, s: t, p: +p, q: 1 });
    guarda(); aviso(`Sumaste ${mas}${t ? ` (${t})` : ""}`);
  };
  $("#lineas").onclick = e => {
    const b = e.target.closest("[data-q]"); if (!b) return;
    const { q, d } = b.dataset; cuenta[q].q += +d; if (cuenta[q].q <= 0) cuenta.splice(q, 1); guarda();
    ($(`[data-q="${q}"][data-d="${d}"]`) || $("#cuenta [data-cierra]")).focus();
  };
  $("#abreCuenta").onclick = () => { pinta(); abre($("#cuenta")); };
  $("#cuenta").onclick = e => { if (e.target === e.currentTarget && e.clientX < e.currentTarget.getBoundingClientRect().left) cierra(e.currentTarget); };
  $$("[data-cierra]").forEach(b => b.onclick = () => cierra(b.closest("dialog")));
  $("#entre").oninput = pinta;
  $("#vacia").onclick = () => { cuenta = []; guarda(); };
  $("#manda").onclick = () => cuenta.length ? window.open(wa(pedido()), "_blank", "noopener") : aviso("Tu cuenta está vacía");
  const copia = async (t, m) => { try { await navigator.clipboard.writeText(t); aviso(m); } catch { prompt("Copia el texto:", t); } };
  $("#copia").onclick = () => cuenta.length ? copia(pedido(), "Pedido copiado") : aviso("Tu cuenta está vacía");
  pinta();

  // Reservar
  const muestraForma = id => { $$(".seg button").forEach(b => { const si = b.dataset.f === id; b.setAttribute("aria-pressed", si); $("#" + b.dataset.f).hidden = !si; }); };
  $$(".seg button").forEach(b => b.onclick = () => muestraForma(b.dataset.f));
  document.addEventListener("click", e => {
    const a = e.target.closest('a[href="#eventos"],a[href="#reserva"]');
    if (a) muestraForma(a.hash === "#eventos" ? "fEvento" : "fReserva");
  });
  if (location.hash === "#eventos") muestraForma("fEvento");
  const horas = []; for (let h = 9; h <= 25; h++) for (const m of ["00", "30"]) if (h < 25 || m === "00") horas.push([`${String(h % 24).padStart(2, "0")}:${m}`, `${h % 12 || 12}:${m} ${h % 24 < 12 ? "am" : "pm"}`]);
  $("#hora").innerHTML = horas.map(([v, t]) => `<option${v === "20:00" ? " selected" : ""}>${t}</option>`).join("");
  $$("input[type=date]").forEach(i => { i.min = CRT.partes().iso; });
  const fecha = v => new Date(v + "T12:00Z").toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
  const envia = (id, arma) => { $(id).onsubmit = e => { e.preventDefault(); window.open(wa(arma(Object.fromEntries(new FormData(e.target)))), "_blank", "noopener"); }; };
  envia("#fReserva", f => `Hola Cantina Real, quiero reservar:\n• Nombre: ${f.nombre}\n• Día: ${fecha(f.fecha)}\n• Hora: ${f.hora}\n• Personas: ${f.personas}\n• Ocasión: ${f.ocasion}`);
  envia("#fEvento", f => `Hola Cantina Real, quiero cotizar un evento:\n• Nombre: ${f.nombre}\n• Tipo: ${f.tipo}\n• Fecha: ${fecha(f.fecha)}\n• Personas: ${f.personas}\n• Presupuesto por persona: ${f.presupuesto}`);

  // Guardar o compartir archivos: hoja de compartir en el celular, descarga en computadora
  const guardaArchivo = async (url, texto) => {
    if (texto) { try { await navigator.clipboard.writeText(texto); } catch { texto = ""; } }
    try {
      const r = await fetch(url); if (!r.ok) throw new Error("sin archivo");
      const blob = await r.blob(), file = new File([blob], "cantina-real-" + url.split("/").pop(), { type: blob.type });
      if (/Android|iPhone|iPad|iPod/i.test(navigator.userAgent) && navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file] });
      else { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
      aviso(texto ? "Guardado. El texto ya está copiado." : "Listo");
    } catch (e) { if (e.name !== "AbortError") window.open(url, "_blank", "noopener"); }
  };
  $("[data-invitacion]").onclick = e => { e.preventDefault(); guardaArchivo(e.currentTarget.getAttribute("href")); };

  // Comparte: primero el póster de la promo de hoy
  const enOrden = POSTERS.slice().sort((a, b) => (b.type === "promo" && b.ref === hoy) - (a.type === "promo" && a.ref === hoy));
  const riel = f => {
    const base = f === "story" ? "posters/story/" : "posters/";
    const pieza = (cl, medio, t, url, texto) => `<article class="pz ${cl}">${medio}<h3>${esc(t)}</h3><div class="btns"><button type="button" class="b b-oro" data-baja="${url}" data-texto="${esc(texto)}" aria-label="Guardar ${esc(t)}">Guardar</button>${texto ? `<button type="button" class="b b-lin" data-copia="${esc(texto)}" aria-label="Copiar texto de ${esc(t)}">Texto</button>` : ""}</div></article>`;
    $("#riel").innerHTML = f === "video"
      ? VIDEOS.map(v => pieza("h", `<video src="videos/${v.id}.mp4" poster="videos/${v.id}.jpg" muted loop playsinline controls preload="none" aria-label="${esc(v.title)}"></video>`, `${v.title}, ${v.secs} s`, `videos/${v.id}.mp4`, v.caption)).join("")
        + GIFS.map(g => pieza("q", `<video src="videos/${g.id}.mp4#t=2" muted loop playsinline controls preload="metadata" aria-label="${esc(g.title)}"></video>`, `${g.title}, GIF`, `videos/${g.id}.gif`, "")).join("")
      : enOrden.map(p => pieza(f === "story" ? "h" : "", `<img src="${base}thumb/${p.id}.webp" alt="Póster: ${esc(p.title)}" loading="lazy" width="420" height="${f === "story" ? 747 : 525}">`, p.title.replace(/^\S+: /, ""), `${base}${p.id}.png`, p.caption)).join("");
    $("#riel").scrollLeft = 0;
  };
  $("#filtros").hidden = false;
  $("#filtros").onclick = e => { const b = e.target.closest("button"); if (b) { pulsa($$("#filtros button"), b); riel(b.dataset.fmt); } };
  $("#riel").onclick = e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.baja) guardaArchivo(b.dataset.baja, b.dataset.texto); else if (b.dataset.copia) copia(b.dataset.copia, "Texto copiado");
  };
  riel("post");

  // El mapa de Google solo se carga si lo piden
  $("#verMapa").hidden = false;
  $("#verMapa").onclick = e => {
    const m = $("#mapa"); m.hidden = false; e.currentTarget.hidden = true;
    m.innerHTML = '<iframe title="Mapa de Cantina Real" src="https://maps.google.com/maps?q=Cantina%20Real%2C%20Emiliano%20Zapata%20822%2C%20El%20Calvario%2C%20Jes%C3%BAs%20Mar%C3%ADa%2C%20Aguascalientes&z=16&output=embed"></iframe>';
  };
})();
