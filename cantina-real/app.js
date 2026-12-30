(() => {
  const { CONTACT, MENU, PROMOS, EXTRAS, POSTERS, VIDEOS, GIFS } = window.CR;
  const { portavasos, mesa } = window.CRART;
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
  const abierto = () => { const h = CRT.partes().hora; return h >= CONTACT.open || h < CONTACT.close - 24; };
  const estado = () => {
    const si = abierto(), s = $("#estado");
    s.classList.toggle("si", si); s.classList.toggle("no", !si);
    s.lastElementChild.textContent = si ? "Abierto, cierra 2 am" : "Cerrado, abre 9 am";
  };
  const hora12 = t => { const h = Math.floor(t) % 24, m = Math.round(t % 1 * 60); return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`; };
  const boton = (n, p, t = "") => `<button type="button" class="mas" data-mas="${esc(n)}" data-t="${t}" data-p="${p}" aria-label="Sumar ${esc(n)}${t ? " " + t : ""}, ${money(p)}">${money(p)}</button>`;

  // El reloj de la cantina: cambia la luz y lo que se antoja. Los precios salen de la carta (data.js)
  const MOMENTOS = [
    { id: "manana", de: 9, corto: "Mañana", t: "Para arrancar el día", p: "Desayuno con huevos al gusto y el remedio oficial de la mañana.", que: ["Desayuno Real", "Michelada preparada", "Naranjada"] },
    { id: "comida", de: 12, corto: "Comida", t: "Hora de comer", p: "Tacos de filete y algo bien frío.", que: ["Tacos Real", "Arrachera", "Corona"] },
    { id: "tarde", de: 17, corto: "Tarde", t: "Saliendo del trabajo", p: "Una canasta al centro y botana para todos.", que: ["Canasta 8 piezas · Tecate Roja o Ámbar", "Boneless Real", "Papas Real"] },
    { id: "noche", de: 20, corto: "Noche", t: "Ya se prendió la barra", p: "Cócteles de la casa, preparados al momento.", que: ["El Real", "Mojito", "Cubanote"] },
    { id: "ultima", de: 24, corto: "Cierre", t: "La última y nos vamos", p: "Despacito, para cerrar la noche.", que: ["Carajillo MR", "Mezcal de la Casa", "Agua mineral"] },
  ];
  const busca = n => { for (const s of MENU) for (const i of s.items) if (i[0] === n) return { n, p: i[1], nota: typeof i[2] === "string" ? i[2] : s.kind === "dual" ? "La copa" : s.name, t: s.kind === "dual" ? "copa" : "" }; };
  const CIELO = [[9, "#7cc9e8", "#eef7f1"], [13, "#4fb0de", "#cdeefa"], [16.5, "#6db7d9", "#ffe9bd"], [18.2, "#c8697a", "#ffc071"], [19.3, "#3a3d78", "#c06a6a"], [20.5, "#121d48", "#34386f"], [22, "#0b1636", "#1d2c59"], [26, "#091230", "#172450"]];
  const mezcla = (a, b, k) => "#" + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, "0")).join("");
  const perilla = $("#hora17"), escena = $("#escena");
  let momento = "", manual = false;
  $("#momentos").innerHTML = MOMENTOS.map(m => `<button type="button" data-t="${m.de}">${m.corto}</button>`).join("");
  const pintaHora = (t, cerrada) => {
    const i = Math.max(0, CIELO.findIndex((c, j) => !CIELO[j + 1] || t < CIELO[j + 1][0])), a = CIELO[i], b = CIELO[i + 1] || a, k = b === a ? 0 : Math.min(1, (t - a[0]) / (b[0] - a[0]));
    $("#c1").setAttribute("stop-color", mezcla(a[1], b[1], k)); $("#c2").setAttribute("stop-color", mezcla(a[2], b[2], k));
    escena.style.setProperty("--noche", Math.max(0, Math.min(1, (t - 17.6) / 2.2)).toFixed(2));
    const s = (t - 9) / 10, l = (t - 19.5) / 6.5;
    $("#sol").setAttribute("transform", `translate(${205 + s * 1010} ${300 - Math.sin(Math.min(1, s) * Math.PI) * 170 + Math.max(0, s - .72) * 560})`);
    $("#luna").setAttribute("transform", `translate(${225 + l * 105} ${400 - Math.sin(Math.max(0, l) * 1.7) * 200})`);
    $("#luna").style.opacity = t < 19.5 ? 0 : Math.min(1, (t - 19.5) * 1.5);
    $("#mH").style.transform = `rotate(${t % 12 * 30}deg)`; $("#mM").style.transform = `rotate(${t % 1 * 360}deg)`;
    $("#horaT").textContent = hora12(t); perilla.setAttribute("aria-valuetext", hora12(t));
    escena.classList.toggle("cerrada", !!cerrada);
    const m = MOMENTOS.filter(x => t >= x.de).pop();
    if (m.id === momento) return;
    momento = m.id;
    $$(".antojo").forEach(g => g.classList.toggle("si", g.dataset.m === m.id));
    pulsa($$("#momentos button"), $(`#momentos [data-t="${m.de}"]`));
    $("#momentoT").textContent = m.t; $("#momentoP").textContent = m.p;
    $("#antojos").innerHTML = m.que.map(busca).filter(Boolean).map(x => `<li><b>${esc(x.n)}<small>${esc(x.nota)}</small></b>${boton(x.n, x.p, x.t)}</li>`).join("");
  };
  const horaReal = () => {
    if (manual) return;
    const f = CRT.ahora(), min = +new Intl.DateTimeFormat("en-US", { timeZone: "America/Mexico_City", minute: "numeric" }).format(f), h = CRT.partes().hora;
    const t = abierto() ? (h < 9 ? h + 24 : h) + min / 60 : 9;
    perilla.value = t; pintaHora(t, !abierto());
    if (!abierto()) $("#momentoP").textContent = "A esta hora descansamos. Abrimos a las 9 am con esto listo.";
  };
  const mueve = t => { manual = true; $("#ahora").hidden = false; if (!abierto()) momento = ""; pintaHora(t); };
  perilla.oninput = () => mueve(+perilla.value);
  let viaje;
  const viaja = hasta => {
    cancelAnimationFrame(viaje); const de = +perilla.value, t0 = performance.now(), fin = CRF.quieto.matches ? 1 : 900;
    const paso = t => { const k = Math.min(1, Math.max(0, (t - t0) / fin)), v = de + (hasta - de) * (1 - (1 - k) ** 3); perilla.value = v; mueve(v); if (k < 1) viaje = requestAnimationFrame(paso); };
    viaje = requestAnimationFrame(paso);
  };
  $("#momentos").onclick = e => { const b = e.target.closest("button"); if (b) viaja(+b.dataset.t + (b.dataset.t === "24" ? .5 : 1)); };
  $("#ahora").onclick = () => { cancelAnimationFrame(viaje); manual = false; momento = ""; $("#ahora").hidden = true; horaReal(); perilla.focus({ preventScroll: true }); };
  $("#panel").hidden = false;

  // Promos en portavasos
  const semana = PROMOS.slice().sort((a, b) => ((a.day + 6) % 7) - ((b.day + 6) % 7));
  const moneda = $("#moneda");
  let hoy;
  const muestra = (p, anima) => {
    pulsa($$("#semana button"), $(`#semana [data-dia="${p.day}"]`));
    moneda.classList.remove("vuelta", "entra");
    moneda.innerHTML = `<span>${portavasos.frente(p)}${portavasos.vuelta(p, p.price ? money(p.price) : esc(p.badge), p.was ? `antes ${money(p.was)}` : "")}</span>`;
    moneda.setAttribute("aria-label", `Voltear el portavasos de ${p.title}`);
    if (anima) { void moneda.offsetWidth; moneda.classList.add("entra"); }
    $("#promoTxt").innerHTML = `<p class="cual">${p.day === hoy ? "Hoy" : esc(p.dayName)}, ${esc(p.when.toLowerCase())}</p><h3>${esc(p.title)}</h3><p class="trato">${esc(p.deal)}</p>${p.price ? `<p class="pre">${money(p.price)}${p.was ? `<s>${money(p.was)}</s>` : ""}</p>` : ""}
      <a class="b b-verde" target="_blank" rel="noopener" href="${esc(wa(`Hola Cantina Real, quiero apartar mesa para aprovechar "${p.title}".`))}">Apartar mesa</a>`;
  };
  const promos = () => {
    const d = diaDeCantina(); if (d === hoy) return; hoy = d;
    $("#semana").innerHTML = semana.map(p => `<button type="button" data-dia="${p.day}" class="${p.day === hoy ? "es-hoy" : ""}" aria-label="${esc(p.title)}${p.day === hoy ? ", hoy" : ""}">${portavasos.chico(p)}<span>${p.dayName.slice(0, 3)}</span></button>`).join("");
    muestra(PROMOS.find(x => x.day === hoy));
  };
  $("#promoCaja").hidden = false;
  $("#semana").onclick = e => { const b = e.target.closest("button"); if (b) { muestra(PROMOS.find(x => x.day === +b.dataset.dia), true); if ($("#promoCaja").getBoundingClientRect().top < 0) $("#promoCaja").scrollIntoView(); } };
  moneda.onclick = () => { moneda.classList.remove("entra"); moneda.classList.toggle("vuelta"); };
  $("#extras").innerHTML = EXTRAS.filter(e => e.id !== "comparte").map(e => `<div><h3>${esc(e.title)}${e.price ? `, ${money(e.price)}` : ""}</h3><p>${esc(e.deal)}${e.price ? `, ${esc(e.hook.toLowerCase())}` : ""}.</p></div>`).join("") + '<div><h3>Mesa para muchos</h3><p>De 10 a 40 personas armamos paquete. <a href="#eventos">Cotiza tu evento</a>.</p></div>';

  const minuto = () => { CRF.pinta(); estado(); promos(); horaReal(); };
  minuto(); setInterval(minuto, 60000);

  // Carta: una sección a la vez; la búsqueda recorre todas
  const orden = ["casa", "cocina"].map(id => MENU.find(s => s.id === id)).concat(MENU.filter(s => !["casa", "cocina"].includes(s.id)));
  let activa = "casa";
  $("#cartaCaja").hidden = false;
  $("#indice").innerHTML = orden.map(s => `<button type="button" data-id="${s.id}">${esc(s.name)}</button>`).join("");
  const carta = () => {
    const q = plano($("#q").value.trim());
    const html = orden.filter(s => q || s.id === activa).map(s => {
      const dos = s.kind === "dual", celda = (n, p, t) => p == null ? "<em>Pregunta</em>" : boton(n, p, t);
      const it = s.items.filter(i => !q || plano(`${i[0]} ${s.name} ${typeof i[2] === "string" ? i[2] : ""}`).includes(q));
      return it.length ? `<section class="grupo ${dos ? "dos" : "uno"}"><h3>${esc(s.name)}</h3>${s.note ? `<p>${esc(s.note)}</p>` : ""}${dos ? '<div class="cols"><span>Copa</span><span>Botella</span></div>' : ""}<div class="lista">${
        it.map(([n, a, b]) => `<div class="it"><div class="n">${esc(n)}${typeof b === "string" ? `<small>${esc(b)}</small>` : ""}</div><i></i>${celda(n, a, dos ? "copa" : "")}${dos ? celda(n, b, "botella") : ""}</div>`).join("")}</div></section>` : "";
    }).join("");
    $("#menu").innerHTML = html || '<p class="vacio">No encontramos eso en la carta. Pregúntalo en barra o por WhatsApp.</p>';
    pulsa($$("#indice button"), q ? null : $(`#indice [data-id="${activa}"]`));
    marca();
  };

  // Comanda
  let cuenta = store.get("cr-cart", []); if (!Array.isArray(cuenta)) cuenta = [];
  const suma = () => cuenta.reduce((a, l) => a + l.q * l.p, 0);
  const marca = () => $$(".mas").forEach(b => b.classList.toggle("ya", cuenta.some(l => l.n === b.dataset.mas && l.s === b.dataset.t)));
  const pinta = () => {
    const n = cuenta.reduce((a, l) => a + l.q, 0), t = suma(), g = Math.max(1, Math.min(40, +$("#entre").value || 1));
    $("#abreCuenta").classList.toggle("si", n > 0); $("#cuentaN").textContent = money(t);
    $("#ticketF").textContent = CRT.ahora().toLocaleDateString("es-MX", { timeZone: "America/Mexico_City", weekday: "long", day: "numeric", month: "long" });
    $("#lineas").innerHTML = cuenta.map((l, i) => `<div class="li"><div>${esc(l.n)}<small>${l.s ? esc(l.s) + ", " : ""}${money(l.p)} c/u</small></div><div class="cant"><button type="button" data-q="${i}" data-d="-1" aria-label="Quitar uno de ${esc(l.n)}">−</button><span>${+l.q}</span><button type="button" data-q="${i}" data-d="1" aria-label="Agregar uno de ${esc(l.n)}">+</button></div><b>${money(l.q * l.p)}</b></div>`).join("") || '<p class="vacio">Todavía no anotas nada. Toca los precios de la carta.</p>';
    $("#total").textContent = money(t); $("#cadaUno").textContent = g > 1 ? `${money(Math.ceil(t / g))} cada quien` : "";
    marca();
  };
  const guarda = () => { store.set("cr-cart", cuenta); pinta(); };
  const pedido = () => `Hola Cantina Real, quiero apartar mesa y dejar listo este pedido:\n\n${cuenta.map(l => `• ${l.q} × ${l.n}${l.s ? ` (${l.s})` : ""}: ${money(l.q * l.p)}`).join("\n")}\n\nTotal estimado: ${money(suma())}\nPersonas: ${$("#entre").value || 1}\nDía y hora: `;
  document.addEventListener("click", e => {
    const a = e.target.closest("[data-mas]"); if (!a) return;
    const { mas, t, p } = a.dataset, k = cuenta.find(l => l.n === mas && l.s === t);
    k ? k.q++ : cuenta.push({ n: mas, s: t, p: +p, q: 1 });
    guarda(); aviso(`${mas}${t ? ` (${t})` : ""}, anotado`);
    const b = $("#abreCuenta"); b.classList.remove("salto"); void b.offsetWidth; b.classList.add("salto");
  });
  $("#lineas").onclick = e => {
    const b = e.target.closest("[data-q]"); if (!b) return;
    const { q, d } = b.dataset; cuenta[q].q += +d; if (cuenta[q].q <= 0) cuenta.splice(q, 1); guarda();
    ($(`[data-q="${q}"][data-d="${d}"]`) || $("#cuenta [data-cierra]")).focus();
  };
  $("#abreCuenta").onclick = () => { pinta(); abre($("#cuenta")); };
  $$("#cuenta,#galeria").forEach(d => d.addEventListener("click", e => { const r = d.getBoundingClientRect(); if (e.target === d && e.detail && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) cierra(d); }));
  $$("[data-cierra]").forEach(b => b.onclick = () => cierra(b.closest("dialog")));
  $("#entre").oninput = pinta;
  $("#vacia").onclick = () => { cuenta = []; guarda(); };
  $("#manda").onclick = () => cuenta.length ? window.open(wa(pedido()), "_blank", "noopener") : aviso("Tu comanda está vacía");
  const copia = async (t, m) => { try { await navigator.clipboard.writeText(t); aviso(m); } catch { prompt("Copia el texto:", t); } };
  $("#copia").onclick = () => cuenta.length ? copia(pedido(), "Comanda copiada") : aviso("Tu comanda está vacía");
  $("#indice").onclick = e => {
    const b = e.target.closest("button"); if (!b) return;
    activa = b.dataset.id; $("#q").value = ""; carta();
    const r = $("#indice"); if (r.scrollWidth > r.clientWidth) r.scrollTo({ left: b.offsetLeft - 60, behavior: "smooth" });
    if ($("#cartaCaja").getBoundingClientRect().top < 0) $("#cartaCaja").scrollIntoView();
  };
  $("#q").oninput = carta;
  carta(); pinta();

  // Arma tu mesa
  const f = $("#fReserva"), per = $("#personas");
  let antes = 0;
  const pintaMesa = () => {
    const n = Math.max(1, Math.min(40, Math.round(+per.value) || 1)), ev = n >= 10;
    $("#mesaD").innerHTML = mesa(n, antes || n); antes = n;
    $("#personasT").textContent = n === 1 ? "persona" : "personas";
    $("#presu").hidden = !ev; $("#reservaB").textContent = ev ? "Cotizar por WhatsApp" : "Reservar por WhatsApp";
    const dia = f.querySelector("[name=dia]:checked"), sab = dia && new Date((dia.value || $("#fecha").value || "2000-01-02") + "T12:00Z").getUTCDay() === 6;
    $("#reservaN").textContent = ev ? "Para grupos armamos paquete con botellas, canastas y botana." : n >= 8 && f.ocasion.value === "Cumpleaños" ? "Cumpleañero Real: con 8 o más, la Canasta de Tecate va de regalo." : n >= 6 && sab ? "Sábado de Mesa Real: con 6 o más, ronda de bienvenida de Mezcal de la Casa." : "";
  };
  $(".cuantos").onclick = e => { const b = e.target.closest("[data-n]"); if (b) { per.value = Math.max(1, Math.min(40, (+per.value || 1) + +b.dataset.n)); pintaMesa(); } };
  const iso = n => { const p = CRT.partes(); return new Date(Date.UTC(p.anio, p.mes - 1, p.dia + n)).toISOString().slice(0, 10); };
  const largo = (v, o) => new Date(v + "T12:00Z").toLocaleDateString("es-MX", { timeZone: "UTC", ...o });
  const nombreDia = (v, i) => i === 0 ? "Hoy" : i === 1 ? "Mañana" : largo(v, { weekday: "long" }).replace(/^./, c => c.toUpperCase());
  const HORAS = []; for (let t = 9; t <= 25; t += .5) HORAS.push(t);
  const desde = CRT.partes().hora >= 24 - 1 ? 1 : 0; // a las 11 pm ya no ofrece "hoy"
  $("#dias").innerHTML = Array.from({ length: 7 }, (_, i) => iso(i + desde)).map((v, i) => `<label><input type="radio" name="dia" value="${v}"${i ? "" : " checked"}><span>${nombreDia(v, i + desde)}<small>${largo(v, { day: "numeric", month: "short" })}</small></span></label>`).join("") + '<label><input type="radio" name="dia" value=""><span>Otra<small>fecha</small></span></label>';
  $("#fecha").min = iso(desde);
  const pintaHoras = () => {
    const d = f.querySelector("[name=dia]:checked").value, v = $("#hora").value || "8:00 pm", h = CRT.partes().hora;
    $("#otra").hidden = !!d; $("#fecha").required = !d;
    const l = HORAS.filter(t => d !== iso(0) || t > h + 1).map(hora12);
    $("#hora").innerHTML = l.map(t => `<option${t === v ? " selected" : ""}>${t}</option>`).join("");
  };
  f.addEventListener("input", e => { if (e.target.name === "dia") pintaHoras(); pintaMesa(); });
  f.hidden = false; pintaHoras(); pintaMesa();
  document.addEventListener("click", e => { if (e.target.closest('a[href="#eventos"]')) { per.value = 15; pintaMesa(); } });
  if (location.hash === "#eventos") { per.value = 15; pintaMesa(); }
  if ("IntersectionObserver" in window) new IntersectionObserver(([x]) => document.body.classList.toggle("en-mesa", x.isIntersecting), { rootMargin: "-45% 0px -45%" }).observe($("#reserva"));
  f.onsubmit = e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(f)), dia = d.dia || $("#fecha").value, ev = +d.personas >= 10;
    window.open(wa(`Hola Cantina Real, quiero ${ev ? "cotizar un evento" : "reservar"}:\n• Nombre: ${d.nombre}\n• Personas: ${d.personas}\n• Día: ${largo(dia, { weekday: "long", day: "numeric", month: "long" })}\n• Hora: ${d.hora}\n• Ocasión: ${d.ocasion}${ev ? `\n• Presupuesto por persona: ${d.presupuesto}` : ""}`), "_blank", "noopener");
  };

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
  const riel = fmt => {
    const base = fmt === "story" ? "posters/story/" : "posters/";
    const pieza = (cl, medio, t, url, texto) => `<article class="pz ${cl}">${medio}<h3>${esc(t)}</h3><div class="btns"><button type="button" class="b b-verde" data-baja="${url}" data-texto="${esc(texto)}" aria-label="Guardar ${esc(t)}">Guardar</button>${texto ? `<button type="button" class="b b-linea" data-copia="${esc(texto)}" aria-label="Copiar texto de ${esc(t)}">Texto</button>` : ""}</div></article>`;
    $("#riel").innerHTML = fmt === "video"
      ? VIDEOS.map(v => pieza("h", `<video src="videos/${v.id}.mp4" poster="videos/${v.id}.jpg" muted loop playsinline controls preload="none" aria-label="${esc(v.title)}"></video>`, `${v.title}, ${v.secs} s`, `videos/${v.id}.mp4`, v.caption)).join("")
        + GIFS.map(g => pieza("q", `<video src="videos/${g.id}.mp4#t=2" muted loop playsinline controls preload="metadata" aria-label="${esc(g.title)}"></video>`, `${g.title}, GIF`, `videos/${g.id}.gif`, "")).join("")
      : enOrden.map(p => pieza(fmt === "story" ? "h" : "", `<img src="${base}thumb/${p.id}.webp" alt="Póster: ${esc(p.title)}" loading="lazy" width="420" height="${fmt === "story" ? 747 : 525}">`, p.title.replace(/^\S+: /, ""), `${base}${p.id}.png`, p.caption)).join("");
    $("#riel").scrollTop = 0;
  };
  $("#verPosters").hidden = false;
  $("#verPosters").onclick = () => { if (!$("#riel").children.length) riel("post"); abre($("#galeria")); };
  $("#filtros").onclick = e => { const b = e.target.closest("button"); if (b) { pulsa($$("#filtros button"), b); riel(b.dataset.fmt); } };
  $("#riel").onclick = e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.baja) guardaArchivo(b.dataset.baja, b.dataset.texto); else if (b.dataset.copia) copia(b.dataset.copia, "Texto copiado");
  };
})();
