// Recorrido completo en el navegador: node rubi/_tools/probar.cjs (requiere Playwright). Capturas en SALIDA o la carpeta temporal.
const http = require("http"), fs = require("fs"), path = require("path"), os = require("os"), assert = require("assert"), { chromium } = require("playwright");
const RAIZ = path.resolve(__dirname, "../.."), SAL = process.env.SALIDA || path.join(os.tmpdir(), "rubi-capturas"), jsQR = require("../../clabeo/vendor/jsQR.js");
const T = { html: "text/html; charset=utf-8", js: "text/javascript", css: "text/css", json: "application/json", svg: "image/svg+xml", png: "image/png", woff2: "font/woff2", webmanifest: "application/manifest+json", vcf: "text/vcard" };
fs.mkdirSync(SAL, { recursive: true });
const srv = http.createServer((q, r) => { let f = path.join(RAIZ, decodeURIComponent(new URL(q.url, "http://x").pathname)); if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html"); if (!f.startsWith(RAIZ) || !fs.existsSync(f)) return r.writeHead(404).end(); r.writeHead(200, { "content-type": T[path.extname(f).slice(1)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r); });
(async () => {
  await new Promise((ok) => srv.listen(0, "127.0.0.1", ok));
  const O = `http://localhost:${srv.address().port}/`, nav = await chromium.launch(), errores = [];
  const abre = async (ruta, w = 390, h = 844) => { const c = await nav.newContext({ viewport: { width: w, height: h }, serviceWorkers: "block", locale: "es-MX" }), p = await c.newPage(); p.on("pageerror", (e) => errores.push(ruta + " " + e.message)); p.on("response", (r) => r.status() >= 400 && errores.push(r.status() + " " + r.url())); await p.goto(O + ruta); await p.waitForTimeout(1300); return p; };
  const foto = (p, n) => p.screenshot({ path: path.join(SAL, n + ".png") });
  const leerQR = async (p, sel) => { const b = await (await p.$(sel)).screenshot(); const r = await p.evaluate(async (d) => { const i = new Image(); i.src = "data:image/png;base64," + d; await i.decode(); const c = document.createElement("canvas"); c.width = i.width; c.height = i.height; const x = c.getContext("2d"); x.drawImage(i, 0, 0); return [Array.from(x.getImageData(0, 0, i.width, i.height).data), i.width, i.height]; }, b.toString("base64")); return jsQR(Uint8ClampedArray.from(r[0]), r[1], r[2])?.data; };

  const inicio = async (w, h, n) => {
    const p = await abre("rubi/", w, h); await foto(p, n + "-1-portada");
    for (const i of [1, 3, 7]) { await p.evaluate((i) => { const e = document.querySelector("#cara-" + i), r = e.getBoundingClientRect(); scrollTo({ top: scrollY + r.top + r.height / 2 - innerHeight * .57, behavior: "instant" }); }, i); await p.waitForTimeout(900); await foto(p, `${n}-2-cara${i}`); assert.equal(await p.getAttribute(".faceta.activa", "aria-label").then((t) => t[0]), String(i)); }
    for (const s of ["#completo", ".dormido", ".cuaderno", ".sino", ".cierre", ".pie"]) { await p.evaluate((s) => document.querySelector(s).scrollIntoView({ block: s === "#completo" || s === ".pie" ? "end" : "start", behavior: "instant" }), s); await p.waitForTimeout(700); await foto(p, `${n}-3-${s.slice(1)}`); }
    return p;
  };
  const trabajos = [
    async () => {
      const p = await inicio(390, 844, "cel");
      await p.fill("[name=caja]", "10"); await p.fill("[name=venta]", "3"); assert.match(await p.textContent("#calc-r"), /\$200 hoy y tardas 4 semanas.*\$60.*\$140/);
      await p.fill("[name=venta]", "12"); assert.match(await p.textContent("#calc-r"), /conviene cotizar la caja/); await p.fill("[name=venta]", ""); assert.match(await p.textContent("#calc-r"), /Revisa los números/);
      await p.fill("#l", "2 aceite 123 1 L\n5 maruchan camarón\nun bulto de azúcar\n3 cloralex\n1 piñata <b>x</b>"); await p.click(".hoja button"); await p.waitForSelector("dialog[open]"); await p.waitForTimeout(500); await foto(p, "cel-4-lista");
      assert.equal(await p.locator("#lineas li").count(), 5); await p.fill("[name=tienda]", "La Esquina"); await p.fill("[name=zona]", "Morelos");
      await p.click('[aria-label="Uno más de Aceite 1-2-3"]'); await p.selectOption('[aria-label="Cómo lo quieres: Maruchan vaso"]', "caja");
      const m = decodeURIComponent((await p.getAttribute("#mandar", "href")).split("text=")[1]); console.log("\n--- Mensaje de WhatsApp ---\n" + m + "\n---\n");
      for (const t of ["• 3 piezas · Aceite 1-2-3, 1 L", "• 5 cajas · Maruchan vaso, Camarón", "• 1 bulto · Azúcar", "¿cuál tienen?", "piñata <b>x</b>", "Negocio: La Esquina", "Colonia: Morelos"]) assert.ok(m.includes(t), t);
      await p.click("#cerrar"); await foto(p, "cel-5-aviso"); await p.reload(); await p.waitForTimeout(400); assert.match(await p.textContent("#resumen"), /5 productos/);
      await p.fill("#q", "downy"); assert.equal(await p.locator("#cat li:visible").count(), 1); await p.click("button.op:has-text('Downy')"); assert.match(await p.textContent("#resumen"), /6 productos/); await foto(p, "cel-6-busca");
      await p.fill("#q", "zzz"); assert.ok(await p.isVisible("#nada")); await p.click("#pedir-otro"); assert.equal(await p.locator("#lineas li").count(), 7);
    },
    async () => { await inicio(1440, 900, "pc"); },
    async () => { for (const [w, h, n] of [[1440, 900, "pc"], [390, 844, "cel"]]) { const p = await abre("rubi/catalogo/", w, h); await foto(p, n + "-7-catalogo"); await p.evaluate(() => document.querySelector("#bebidas").scrollIntoView({ behavior: "instant" })); await p.waitForTimeout(300); await foto(p, n + "-8-familia"); } },
    async () => { const p = await abre("rubi/tarjeta/"); await foto(p, "cel-9-tarjeta"); await p.click("#voltear"); await p.waitForTimeout(1100); await foto(p, "cel-9-reverso"); assert.equal(await leerQR(p, ".tj-r .qr").catch((e) => e.message), "https://lukoffmon.github.io/WebDesignLKM/rubi/tarjeta/"); await p.setContent(`<body style="margin:0"><img src="${O}rubi/tarjeta/rubi-tarjeta.png">`); await p.waitForTimeout(400); await p.setViewportSize({ width: 1080, height: 1350 }); assert.equal(await leerQR(p, "img"), "https://lukoffmon.github.io/WebDesignLKM/rubi/tarjeta/"); const q = await abre("rubi/tarjeta/", 1440, 900); await foto(q, "pc-9-tarjeta"); },
    async () => { const p = await abre("clabeo/t/?id=abarrotes-rubi-r7b1"); await p.waitForTimeout(800); await p.screenshot({ path: path.join(SAL, "cel-10-clabe.png"), fullPage: true }); assert.match(await p.textContent("#franja"), /datos ficticios/); }
  ];
  const r = await Promise.allSettled(trabajos.map((t) => t())); await nav.close(); srv.close();
  const mal = r.filter((x) => x.status === "rejected").map((x) => x.reason.message).concat(errores);
  console.log(mal.length ? "FALLAS:\n" + mal.join("\n") : "Recorrido completo, sin fallas.", "\nCapturas:", SAL); process.exit(mal.length ? 1 : 0);
})();
