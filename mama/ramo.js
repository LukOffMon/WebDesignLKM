// Motor del ramo: WebGL sin librerías, en dos pasadas.
// 1) La nube de puntos se dibuja en un lienzo chico (una celda = un punto de color).
// 2) Cada celda se agranda como un carácter de código y se oscurecen los contornos.
// Dibujar en chico es lo que lo hace fluido en cualquier celular.

const LUGARES = ['aA', 'aB', 'aN', 'aC', 'aM'];

const VERTICES = `
precision highp float;
attribute vec3 aA; attribute vec3 aB; attribute vec4 aN; attribute vec4 aC; attribute vec2 aM;
uniform float uT, uReloj, uGiro, uAlza, uZ, uMiraY, uEscala, uSube, uRetrato;
uniform vec2 uF;
uniform float uFlor[10];
uniform vec3 uRO, uRX, uRY, uRZ;
varying vec4 vC;

vec3 vuelo(float t){
  float a = t * 1.15 + 0.4, s = smoothstep(0.0, 12.0, t);
  return vec3(sin(a) * mix(1.15, 1.5, s), mix(-1.9, 1.02, s) + 0.24 * sin(t * 1.9), cos(a) * 1.75);
}
vec3 giraY(vec3 p, float a){ float c = cos(a), s = sin(a); return vec3(p.x * c + p.z * s, p.y, p.z * c - p.x * s); }
vec3 giraX(vec3 p, float a){ float c = cos(a), s = sin(a); return vec3(p.x, p.y * c - p.z * s, p.y * s + p.z * c); }

void main(){
  float g = floor(aN.w + 0.5), az = aC.a, papel = step(14.5, g);
  g -= papel * 5.0;
  vec3 col = aC.rgb, n = aN.xyz / 127.0, p = aB;
  float tam = aM.y, visible = 1.0, luzPropia = 0.0;

  if (g < 10.5) {
    float edad = uT - aM.x;
    float abre = smoothstep(1.0, 3.4, edad);
    if (g < 9.5) {
      float f = 0.0;
      for (int i = 0; i < 10; i++) if (float(i) == g) f = uFlor[i];
      abre *= f;
      col = mix(mix(vec3(0.17, 0.36, 0.20), col, 0.25), col, smoothstep(0.02, 0.6, abre));
    }
    p = mix(aA, aB, abre);
    if (uRetrato > 0.5) {
      vec3 d = aB - uRO, a0 = mix(aA, aB, abre) - uRO;
      p = vec3(dot(a0, uRX), dot(a0, uRY), dot(a0, uRZ));
      n = vec3(dot(n, uRX), dot(n, uRY), dot(n, uRZ));
    } else {
      // sombra hacia el interior del ramo
      float r = length(aB - vec3(0.0, 0.02, 0.0));
      if (papel < 0.5 && aB.y > -0.75) col *= mix(0.45, 1.0, smoothstep(0.74, 1.04, r));
      p.xz += 0.006 * vec2(sin(uReloj * 0.9 + p.y * 2.0), cos(uReloj * 0.7 + p.x * 2.0)) * smoothstep(-1.4, 1.0, p.y);
      p = giraY(p, uGiro); n = giraY(n, uGiro);
      float llega = clamp(edad / 1.25, 0.0, 1.0);
      llega = 1.0 - pow(1.0 - llega, 3.0);
      if (llega < 1.0) {
        // nace del polvo que deja la mariposa
        vec3 j = vec3(sin(az * 91.0), sin(az * 57.0 + aM.x * 40.0), cos(az * 133.0));
        vec3 desde = vuelo(aM.x) + j * (0.12 + 0.5 * az);
        float polvo = step(fract(az * 7.31), 0.16);
        p = polvo > 0.5 ? mix(desde, p, llega) + j * 0.35 * sin(llega * 3.1416) * (1.0 - llega) : p;
        luzPropia = polvo * (1.0 - llega);
        tam *= mix(polvo * 0.6, 1.0, llega);
        col = mix(vec3(1.0, 0.72, 0.34), col, mix(1.0, llega, polvo));
      }
      visible = step(0.0, edad);
    }
  } else if (g < 11.5) {
    float aleteo = sin(uReloj * 13.0) * 0.75 + 0.45, s = sign(aB.x);
    p = vec3(abs(aB.x) * cos(aleteo) * s, abs(aB.x) * sin(aleteo), aB.z) * 1.15;
    n = vec3(-s * sin(aleteo), cos(aleteo), 0.0);
    vec3 q = vuelo(uT), d = normalize(vuelo(uT + 0.05) - q);
    p = giraX(p, 0.55); n = giraX(n, 0.55);
    p = giraY(p, atan(d.x, d.z) ) + q; n = giraY(n, atan(d.x, d.z));
    luzPropia = 0.45; visible = step(uT, 9000.0);
  } else if (g < 12.5) {
    if (aM.x < -0.5) {
      luzPropia = 1.0;
      if (aM.x > -1.99) { float b = 0.5 + 0.5 * sin(uReloj * 1.4 + aM.x * 60.0); col *= 0.35 + 0.75 * b; tam *= 0.8 + 0.4 * b; }
      else col *= 0.9 + 0.12 * sin(uReloj * 2.0);
    } else col *= 0.62;
  } else {
    p.y = 3.4 - mod(aB.y + uReloj * (0.16 + 0.2 * az), 6.0);
    p.x += 0.16 * sin(uReloj * 0.6 + aM.x * 6.0);
    luzPropia = 0.7;
  }

  if (uRetrato < 0.5) { p.y -= uMiraY; p = giraX(p, uAlza); }
  n = uRetrato > 0.5 ? n : giraX(n, uAlza);
  float z = uZ - p.z;
  if (n.z < 0.0) n = -n;
  float clave = max(0.0, dot(n, normalize(vec3(-0.45, 0.75, 0.62))));
  if (papel > 0.5) clave = max(clave, 0.82 * max(0.0, dot(n, normalize(vec3(-0.5, 0.05, 0.86)))));
  float ras = pow(1.0 - n.z, 2.0);
  vec3 luz = vec3(1.0, 0.93, 0.84) * (0.34 + 0.92 * clave) + vec3(0.32, 0.5, 0.56) * ras * 0.42;
  col *= mix(luz, vec3(1.12), luzPropia);
  gl_Position = vec4(p.x * uF.x, p.y * uF.y + uSube * z, (z - uZ) * 0.1 * z, z);
  if (visible < 0.5 || z < 0.3) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  if (tam < 0.002) visible = 0.0;
  gl_PointSize = max(1.0, tam * uEscala / z);
  vC = vec4(col, clamp((z - uZ + 3.0) / 8.0, 0.02, 0.97));
}`;

const PUNTO = `precision mediump float; varying vec4 vC;
void main(){ gl_FragColor = vC; }`;

const PLANO = `attribute vec2 aB; varying vec2 vU; void main(){ vU = aB * 0.5 + 0.5; gl_Position = vec4(aB, 0.0, 1.0); }`;

const CELDAS = `precision highp float;
varying vec2 vU; uniform sampler2D uEscena, uLetras; uniform vec2 uRejilla; uniform float uFondo;
void main(){
  vec2 c = vU * uRejilla, i = floor(c), f = c - i, px = 1.0 / uRejilla, u = (i + 0.5) * px;
  vec4 e = texture2D(uEscena, u);
  float d = e.a;
  float v = min(min(texture2D(uEscena, u + vec2(px.x, 0.0)).a, texture2D(uEscena, u - vec2(px.x, 0.0)).a),
                min(texture2D(uEscena, u + vec2(0.0, px.y)).a, texture2D(uEscena, u - vec2(0.0, px.y)).a));
  float contorno = d < 0.9 ? smoothstep(0.012, 0.05, d - v) : 0.0;
  vec3 col = e.rgb * (1.0 - 0.6 * contorno);
  float l = dot(col, vec3(0.3, 0.59, 0.11));
  float k = floor(mod(i.x * 5.0 + i.y * 3.0, 8.0));
  float tinta = texture2D(uLetras, vec2((k + f.x) / 8.0, f.y)).r;
  float hay = step(d, 0.985);
  col = pow(col, vec3(0.9)) * (0.74 + 0.5 * tinta);
  float halo = smoothstep(0.75, 0.0, length((vU - vec2(0.5, 0.56)) * vec2(1.0, 1.15)));
  vec3 noche = mix(vec3(0.020, 0.052, 0.056), vec3(0.052, 0.128, 0.120), halo);
  float alfa = max(hay, uFondo);
  // loma nevada, sin puntos: solo un degradado que se pierde hacia abajo
  float loma = 0.335 + 0.018 * sin(vU.x * 5.0 + 0.6) + 0.008 * sin(vU.x * 13.0);
  float b = loma - vU.y;
  float grano = fract(sin(dot(i, vec2(12.99, 78.23))) * 43758.5);
  noche = mix(noche, vec3(0.20, 0.30, 0.33) * (0.92 + 0.16 * grano), step(0.0, b) * (0.12 + 0.88 * exp(-b * 9.0)) * 0.8);
  noche *= 0.8 + 0.4 * tinta;
  gl_FragColor = vec4(mix(noche * uFondo, col, hay), alfa);
}`;

const mezcla = (a, b, t) => a + (b - a) * t;
const suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export const DURACION = 13.6; // segundos hasta que el ramo está completo

export class Ramo {
  constructor(lienzo) {
    this.lienzo = lienzo;
    this.flores = new Float32Array(10).fill(1);
    this.metas = new Float32Array(10).fill(1);
    this.t = -1; this.reloj = 0; this.giro = 0; this.impulso = 0; this.acerca = 0; this.sube = 0; this.subeMeta = 0;
    this.corre = false; this.salto = 1; this.lentos = 0; this.quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const gl = this.gl = lienzo.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' });
    this.listo = gl ? this.#preparar() : Promise.reject(new Error('sin WebGL'));
    lienzo.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.perdido = true; this.corre = false; });
    lienzo.addEventListener('webglcontextrestored', () => { this.perdido = false; this.listo = this.#preparar(); if (this.debeCorrer) this.listo.then(() => this.arrancar()); });
    this.#arrastre();
  }

  async #preparar() {
    const gl = this.gl;
    this.pNube = programa(gl, VERTICES, PUNTO); this.pCeldas = programa(gl, PLANO, CELDAS);
    this.datos ??= await new Promise((ok, mal) => {
      const w = new Worker(new URL('ramo-datos.js', import.meta.url));
      w.onmessage = (e) => ok(e.data); w.onerror = mal;
    });
    const { partes } = this.datos;
    const bufer = (d) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; };
    this.buferes = [[bufer(partes.posA), 3, gl.FLOAT, false, 12], [bufer(partes.posB), 3, gl.FLOAT, false, 12], [bufer(partes.normal), 4, gl.BYTE, false, 4], [bufer(partes.color), 4, gl.UNSIGNED_BYTE, true, 4], [bufer(partes.meta), 2, gl.FLOAT, false, 8]];
    this.bPlano = bufer(new Float32Array([-1, -1, 3, -1, -1, 3]));
    this.letras = texturaLetras(gl);
    this.escena = objetivo(gl); this.chica = objetivo(gl);
    this.medir();
  }

  medir() {
    const w = this.lienzo.clientWidth, h = this.lienzo.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(devicePixelRatio || 1, 3);
    this.w = w; this.h = h;
    this.celda = Math.max(2, Math.min(3.2, w / 195)); // celdas de ~2 px: unas 195 columnas en un celular
    this.cols = Math.round(w / this.celda); this.filas = Math.round(h / this.celda);
    this.lienzo.width = Math.round(this.cols * Math.round(this.celda * dpr)); this.lienzo.height = Math.round(this.filas * Math.round(this.celda * dpr));
    if (this.escena) this.escena.tamano(this.cols, this.filas);
  }

  // Empieza (o repite) el nacimiento del ramo.
  nacer() {
    if (!this.quieto) this.giro = -2.05; // así el acercamiento encuentra de frente la nochebuena
    this.t = this.quieto ? 60 : 0; this.arrancar(); }
  completar() { if (this.t < DURACION) this.t = DURACION; }
  abrir(valores, alInstante) { valores.forEach((v, k) => { this.metas[k] = v; if (alInstante) this.flores[k] = v; }); }

  arrancar() {
    this.debeCorrer = true;
    if (this.corre || this.perdido || !this.buferes) return;
    this.corre = true; let antes = performance.now();
    const cuadro = (ahora) => {
      if (!this.corre) return;
      const paso = ahora - antes, dt = Math.min(0.05, paso / 1000); antes = ahora;
      if (this.salto === 1) { this.lentos = paso > 30 && paso < 400 ? this.lentos + 1 : Math.max(0, this.lentos - 0.5); if (this.lentos > 25) this.salto = 2; }
      this.#avanza(dt); this.dibujar();
      requestAnimationFrame(cuadro);
    };
    requestAnimationFrame(cuadro);
  }
  parar() { this.corre = false; this.debeCorrer = false; }

  #avanza(dt) {
    this.reloj += this.quieto ? 0 : dt;
    if (this.t >= 0) this.t += dt;
    if (!this.tocando) { this.giro += (this.quieto ? 0 : 0.17 * dt) + this.impulso * dt; this.impulso *= Math.exp(-2.2 * dt); }
    this.sube += (this.subeMeta - this.sube) * (1 - Math.exp(-2.5 * dt));
    for (let k = 0; k < 10; k++) this.flores[k] += (this.metas[k] - this.flores[k]) * (1 - Math.exp(-1.6 * dt));
    // Acercamiento a las flores cuando terminan de abrir, y regreso
    this.acerca = this.quieto ? 0 : suave(12.2, 15.2, this.t) * (1 - suave(17.2, 20.5, this.t));
  }

  dibujar() {
    const { gl } = this, z = mezcla(6.4, 3.35, this.acerca), aspecto = this.w / this.h;
    const fx = Math.min((0.93 * 6.4) / 1.42, (0.74 * 6.4) / 2.0 / aspecto), fy = fx * aspecto;
    this.#nube(this.escena, 0, this.datos.n, {
      uT: this.t < 0 ? -100 : this.t, uReloj: this.reloj, uGiro: this.giro - 0.62 - (this.quieto ? -0.62 : 0), uAlza: mezcla(0.26, 0.34, this.acerca), uZ: z,
      uMiraY: mezcla(-0.45, 0.42, this.acerca), uEscala: fy * 0.5 * this.filas, uSube: this.sube, uRetrato: 0,
    }, [fx, fy], this.flores);
    gl.viewport(0, 0, this.lienzo.width, this.lienzo.height);
    this.#celdas(this.escena, this.cols, this.filas, 1);
  }

  // Retrato de una sola flor, mirando de frente, copiado a un canvas 2D.
  retrato(ctx, k, apertura, giro = 0) {
    if (!this.buferes || this.perdido) return;
    const lado = ctx.canvas.width, celdas = Math.min(84, Math.round(lado / 3)), px = Math.floor(lado / celdas) * celdas;
    const [ini, cuantos, o, eje, tipo] = this.datos.rangos[k];
    if (this.lienzo.width < px || this.lienzo.height < px) { this.lienzo.width = px; this.lienzo.height = px; }
    this.chica.tamano(celdas, celdas);
    const w = eje, c = Math.cos(giro), s = Math.sin(giro), ln = Math.hypot(w[2], w[0]) || 1;
    const x = [w[2] / ln, 0, -w[0] / ln], y = [w[1] * x[2], w[2] * x[0] - w[0] * x[2], -w[1] * x[0]];
    const rx = x.map((v, i) => v * c + y[i] * s), ry = y.map((v, i) => v * c - x[i] * s);
    const flores = new Float32Array(10); flores[k] = apertura;
    const f = 3 / (tipo === 'r' ? 0.7 : 0.72), alza = 0.3;
    // se inclina un poco para que se note el volumen
    const cy = Math.cos(alza), sy = Math.sin(alza);
    const ry2 = ry.map((v, i) => v * cy + w[i] * sy), rz2 = w.map((v, i) => v * cy - ry[i] * sy);
    const { gl } = this;
    this.#nube(this.chica, ini, cuantos, { uT: 900, uReloj: 0, uGiro: 0, uAlza: 0, uZ: 3, uMiraY: 0, uEscala: f * 0.5 * celdas, uSube: 0, uRetrato: 1 }, [f, f], flores, { uRO: o, uRX: rx, uRY: ry2, uRZ: rz2 });
    gl.viewport(0, 0, px, px); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, px, px); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    this.#celdas(this.chica, celdas, celdas, 0);
    gl.disable(gl.SCISSOR_TEST);
    ctx.clearRect(0, 0, lado, lado);
    ctx.drawImage(this.lienzo, 0, this.lienzo.height - px, px, px, 0, 0, lado, lado);
  }

  #nube(dest, ini, cuantos, uno, f, flores, ejes) {
    // En celulares lentos se dibuja un punto de cada dos, más grande.
    const salto = this.salto; uno.uEscala *= salto > 1 ? 1.35 : 1;
    const gl = this.gl, p = this.pNube;
    gl.bindFramebuffer(gl.FRAMEBUFFER, dest.fb); gl.viewport(0, 0, dest.w, dest.h);
    gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.useProgram(p.id);
    this.buferes.forEach(([b, k, tipo, nrm, bytes], i) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, k, tipo, nrm, bytes * salto, bytes * ini); });
    for (const c in uno) gl.uniform1f(p.u(c), uno[c]);
    gl.uniform2f(p.u('uF'), f[0], f[1]); gl.uniform1fv(p.u('uFlor'), flores);
    for (const c in ejes) gl.uniform3fv(p.u(c), ejes[c]);
    gl.drawArrays(gl.POINTS, 0, Math.floor(cuantos / salto));
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  #celdas(origen, cols, filas, fondo) {
    const gl = this.gl, p = this.pCeldas;
    gl.disable(gl.DEPTH_TEST); gl.useProgram(p.id);
    for (let i = 0; i < 5; i++) if (i !== 1) gl.disableVertexAttribArray(i);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.bPlano); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 0, 0);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, origen.tex); gl.uniform1i(p.u('uEscena'), 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.letras); gl.uniform1i(p.u('uLetras'), 1);
    gl.activeTexture(gl.TEXTURE0);
    gl.uniform2f(p.u('uRejilla'), cols, filas); gl.uniform1f(p.u('uFondo'), fondo);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  #arrastre() {
    const el = this.lienzo; let x = 0, cuando = 0;
    el.addEventListener('pointerdown', (e) => { this.tocando = true; x = e.clientX; cuando = e.timeStamp; this.impulso = 0; el.setPointerCapture(e.pointerId); });
    el.addEventListener('pointermove', (e) => {
      if (!this.tocando) return;
      const d = (e.clientX - x) * 0.009, dt = Math.max(1, e.timeStamp - cuando) / 1000;
      this.giro += d; this.impulso = Math.max(-4, Math.min(4, d / dt)); x = e.clientX; cuando = e.timeStamp;
    });
    for (const ev of ['pointerup', 'pointercancel']) el.addEventListener(ev, () => { this.tocando = false; });
  }
}

function programa(gl, v, f) {
  const id = gl.createProgram();
  for (const [tipo, src] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
    const s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s));
    gl.attachShader(id, s);
  }
  LUGARES.forEach((nombre, i) => gl.bindAttribLocation(id, i, nombre));
  gl.linkProgram(id);
  const memo = {};
  return { id, u: (nombre) => (nombre in memo ? memo[nombre] : (memo[nombre] = gl.getUniformLocation(id, nombre))) };
}

function objetivo(gl) {
  const o = { fb: gl.createFramebuffer(), tex: gl.createTexture(), prof: gl.createRenderbuffer(), w: 0, h: 0 };
  o.tamano = (w, h) => {
    if (o.w === w && o.h === h) return;
    o.w = w; o.h = h;
    gl.bindTexture(gl.TEXTURE_2D, o.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindRenderbuffer(gl.RENDERBUFFER, o.prof); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, o.fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, o.tex, 0);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, o.prof);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  };
  return o;
}

// Los caracteres con que está «escrito» el ramo.
function texturaLetras(gl) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 16;
  const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 128, 16); x.fillStyle = '#fff';
  x.font = 'bold 19px monospace'; x.textAlign = 'center'; x.textBaseline = 'middle';
  [...'MAMATEAM'].forEach((l, i) => { x.save(); x.beginPath(); x.rect(i * 16, 0, 16, 16); x.clip(); x.fillText(l, i * 16 + 8, 9); x.restore(); });
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  return t;
}
