/* La red: 48 hilos, uno por año. La atención los destuerce y deja ver la figura. */
(function () {
  'use strict';
  var N = 48, quieto = matchMedia('(prefers-reduced-motion: reduce)').matches, tacto = matchMedia('(hover: none)').matches;
  var telares = window.Telares = [];
  function figura(x, W, H, f, ancho) {
    x.fillStyle = x.strokeStyle = '#fff'; x.lineCap = 'round'; x.lineJoin = 'round';
    var m = Math.min(W, H), cx = W / 2, cy = H / 2;
    function letras(t, y, h, w) {
      x.save(); x.font = '900 200px Sofia'; x.textBaseline = 'alphabetic';
      var b = x.measureText(t), tw = b.actualBoundingBoxRight + b.actualBoundingBoxLeft, th = b.actualBoundingBoxAscent;
      x.translate((W - w) / 2, y + h); x.scale(w / tw, h / th); x.fillText(t, b.actualBoundingBoxLeft, 0); x.restore();
    }
    if (f === 'nombre') {
      if (ancho) letras('GRINBERG', H * .1, H * .78, W * .93);
      else { letras('JACOBO', H * .05, H * .36, W * .92); letras('GRINBERG', H * .56, H * .38, W * .92); }
    } else if (f === 'ojo') {
      var w = Math.min(W * .44, H * 1.05), a = H * .4;
      x.lineWidth = m * .06; x.beginPath(); x.moveTo(cx - w, cy); x.quadraticCurveTo(cx, cy - a * 2, cx + w, cy); x.quadraticCurveTo(cx, cy + a * 2, cx - w, cy); x.stroke();
      x.beginPath(); x.arc(cx, cy, H * .25, 0, 7); x.stroke(); x.beginPath(); x.arc(cx, cy, H * .11, 0, 7); x.fill();
    } else if (f === 'cabezas' || f === 'dos') {
      var s = Math.min(H * .0092, W * .0042), d = Math.min(W * .27, H * .95);
      [-1, 1].forEach(function (k) {
        x.save(); x.translate(cx + k * d, H * .5); x.scale(-k * s, s); x.beginPath();
        x.moveTo(-30, 50); x.lineTo(-26, 22); x.bezierCurveTo(-48, 0, -44, -46, 0, -48); x.bezierCurveTo(28, -48, 36, -26, 34, -12); x.lineTo(46, 8); x.lineTo(35, 13); x.lineTo(36, 24); x.bezierCurveTo(34, 34, 24, 32, 12, 32); x.lineTo(16, 50); x.closePath(); x.fill(); x.restore();
      });
      x.lineWidth = H * .035; for (var r = 1; r < 4; r++) { [-1, 1].forEach(function (k) { x.beginPath(); x.arc(cx + k * H * .2, cy, H * .1 * r, k > 0 ? 2.3 : -.84, k > 0 ? 3.98 : .84); if (d > H * .6) x.stroke(); }); }
    } else if (f === 'mano') {
      var u = H * .0088; x.save(); x.translate(cx, H * .56); x.scale(u, u); x.lineWidth = 11;
      [[-17, 8, -24, -30], [-6, 4, -8, -42], [6, 4, 8, -41], [17, 8, 23, -31], [16, 26, 38, 2]].forEach(function (p) { x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(p[2], p[3]); x.stroke(); });
      x.beginPath(); x.ellipse(0, 22, 23, 24, 0, 0, 7); x.fill(); x.globalCompositeOperation = 'destination-out'; x.lineWidth = 5; x.beginPath(); for (var t = 0; t < 14; t += .2) { x.lineTo(Math.cos(t) * t, 22 + Math.sin(t) * t); } x.stroke(); x.restore();
    } else if (f === 'libro') {
      var q = Math.min(W * .4, H * .95), z = H * .36; x.lineWidth = m * .05;
      [-1, 1].forEach(function (k) { x.beginPath(); x.moveTo(cx, cy - z * .7); x.bezierCurveTo(cx + k * q * .3, cy - z * 1.15, cx + k * q * .7, cy - z, cx + k * q, cy - z * .8); x.lineTo(cx + k * q, cy + z * .8); x.bezierCurveTo(cx + k * q * .7, cy + z * .6, cx + k * q * .3, cy + z * .45, cx, cy + z * .9); x.stroke(); for (var i = 0; i < 3; i++) { x.beginPath(); x.moveTo(cx + k * q * .22, cy - z * (.42 - i * .36)); x.lineTo(cx + k * q * .78, cy - z * (.5 - i * .36)); x.stroke(); } });
      x.beginPath(); x.moveTo(cx, cy - z * .7); x.lineTo(cx, cy + z * .9); x.stroke();
    } else if (f === 'ondas') {
      x.lineWidth = H * .045; for (var o = 0; o < 9; o++) { x.beginPath(); x.arc(cx, cy, H * (.05 + o * .13), 0, 7); x.stroke(); }
    } else if (f !== 'hueco') letras(f, H * .12, H * .74, W * (f.length < 3 ? .5 : .9) * (W > 900 && f.length < 3 ? .7 : 1));
  }
  // hora de Aguascalientes: de madrugada la red casi no se ve, a mediodía se notan las fibras
  var hq = /[?&]hora=(\d+)/.exec(location.search), hora = 12; try { hora = hq ? +hq[1] : +new Date().toLocaleString('en-US', { timeZone: 'America/Mexico_City', hour: 'numeric', hourCycle: 'h23' }); } catch (e) {}
  var luzdia = .5 + .5 * Math.cos((hora - 13) / 24 * 2 * Math.PI);
  function mezcla(a, b, k) { return 'rgb(' + a.map(function (v, i) { return Math.round(v + (b[i] - v) * k); }) + ')'; }
  function guardado(k) { try { return JSON.parse(localStorage.lkmgMira || '{}')[k]; } catch (e) {} }
  var previa; try { previa = sessionStorage.lkmgFigura; } catch (e) {}
  var MW = 16, MH = 6;
  function Telar(c, op) {
    var x = c.getContext('2d'), f = c.dataset.figura, hueco = f === 'hueco', lento = op && op.lento, vel = lento ? 9000 : 1700;
    var pos = new Float32Array(N), velo = new Float32Array(N), hc = new Float32Array(N).fill(.5), cual = -1, ulx = null, viva = 0, sale = 0, veo = new Float32Array(MW * MH), flojo = null;
    var mem = !lento && guardado(f); if (/^[0-9]{96}$/.test(mem || '')) { flojo = mem.split('').map(function (z) { return z / 9; }); flojo.forEach(function (z, i) { veo[i] = z * 6; }); }
    var entra = !lento && !quieto && !hueco && previa && previa !== f && previa !== 'hueco' ? previa : null;
    var W, H, S, mascara, mw, mh, P = 5, cel = 22, cw, ch, rev, est = getComputedStyle(c);
    var at = { x: -999, y: 0, tx: 0, ty: 0, on: false }, vivo = true, corre = false, t0 = 0, barrido = null, espera = null, retiene = tacto || quieto;
    function medir() {
      W = c.clientWidth; H = c.clientHeight; if (!W || !H) return;
      var d = Math.min(devicePixelRatio || 1, 2); c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0);
      S = W > 1000 ? 5 : W > 600 ? 4 : 2; mw = N * S; mh = Math.ceil(H / P) + 1;
      var o = document.createElement('canvas'); o.width = W; o.height = H; var ox = o.getContext('2d', { willReadFrequently: true }); figura(ox, W, H, entra || f, W / H > 1.5);
      var px = ox.getImageData(0, 0, W, H).data; mascara = new Uint8Array(mw * mh);
      for (var j = 0; j < mh; j++) for (var i = 0; i < mw; i++) { var qx = Math.min(W - 1, ((i + .5) / mw * W) | 0), qy = Math.min(H - 1, j * P); mascara[j * mw + i] = px[(qy * W + qx) * 4 + 3] > 120 ? 1 : 0; }
      cw = Math.ceil(W / cel) + 1; ch = Math.ceil(H / cel) + 1; rev = new Float32Array(cw * ch); if ((quieto && !hueco) || entra) rev.fill(1);
      pinta(0); if (!quieto) arranca();
    }
    function paso(dt) {
      if (entra) { sale += dt; for (var z = 0; z < rev.length; z++) rev[z] = Math.max(0, 1 - sale / 520); if (sale > 540) { entra = null; medir(); barrido = 0; } return 1; }
      // resorte de cada hilo, amarrado a sus vecinos
      var h = dt / 2000; viva = 0; for (var n = 0; n < 2; n++) for (var a = 0; a < N; a++) { if (a === cual) continue; var ve = (a ? pos[a - 1] : 0) + (a < N - 1 ? pos[a + 1] : 0) - 2 * pos[a]; velo[a] += (-420 * pos[a] + 95 * ve - 5.2 * velo[a]) * h; pos[a] += velo[a] * h; viva = Math.max(viva, Math.abs(pos[a]) + Math.abs(velo[a]) * .03); }
      if (at.on && barrido === null && !hueco) { var mi = Math.max(0, Math.min(MW - 1, at.x / W * MW | 0)) + MW * Math.max(0, Math.min(MH - 1, at.y / H * MH | 0)); veo[mi] += dt / 1000; }
      if (barrido !== null) { barrido += dt / vel; var e = barrido; at.x = W * (e * 1.3 - .15); at.y = H * (.5 + .22 * Math.sin(e * 5)); at.on = true; if (e >= 1) { barrido = null; at.on = false; if (espera) { at.x = at.tx = espera[0]; at.y = at.ty = espera[1]; at.on = true; espera = null; } } }
      else if (at.on) { at.x += (at.tx - at.x) * Math.min(1, dt / 70); at.y += (at.ty - at.y) * Math.min(1, dt / 70); }
      var R = barrido !== null ? H * .75 : Math.max(120, Math.min(W * .2, H * .5)), m = 0, baja = lento ? dt / 14000 : retiene ? 0 : dt / 5200;
      for (var j = 0; j < ch; j++) for (var i = 0; i < cw; i++) {
        var k = j * cw + i, v = rev[k];
        if (at.on && !hueco) { var dx = i * cel - at.x, dy = j * cel - at.y, g = 1 - Math.sqrt(dx * dx + dy * dy) / R; if (g > 0) v += (Math.min(1, g * 2.2) - v) * (g * 2.2 > v ? Math.min(1, dt / 130) : 0); }
        v = Math.max(0, v - baja); rev[k] = v; if (v > m) m = v;
      }
      return m;
    }
    function lee(px, py) { var i = Math.max(0, Math.min(cw - 1, px / cel | 0)), j = Math.max(0, Math.min(ch - 1, py / cel | 0)), fx = Math.min(1, px / cel - i), i2 = Math.min(cw - 1, i + 1), a = rev[j * cw + i]; return a + (rev[j * cw + i2] - a) * fx; }
    function pinta(t) {
      x.clearRect(0, 0, W, H);
      var paso_ = W / N, base = new Path2D(), luz = new Path2D(), hx = W * .5, hy = H * .5, hr = Math.min(W * .3, H * .36);
      for (var i = 0; i < N; i++) {
        var bx = (i + .5) * paso_, fin = i === N - 1 ? H * .84 : H, qi = Math.abs(pos[i]) > .15 ? pos[i] : 0, ho = Math.max(.08, Math.min(.92, hc[i])) * H, ult = i === N - 1, fl = flojo && !hueco ? [0, 1, 2, 3, 4, 5].map(function (z) { return flojo[z * MW + Math.min(MW - 1, i / N * MW | 0)]; }) : null;
        for (var s = 0; s < S; s++) {
          var of = ((s + .5) / S - .5) * paso_, en = -1, fase = i * 1.7 + s * 6.283 / S, m = i * S + s;
          for (var j = 0; j < mh; j++) {
            var y = j * P; if (y > fin) break;
            var r = hueco ? 0 : lee(bx, y), px = bx + Math.sin(y * .034 + fase + t * .0002) * Math.min(1.7, paso_ * .16) * (1 - r) + of * r;
            if (hueco) { var ddx = px - hx, ddy = (y - hy) / hr, k = 1 - ddy * ddy; if (k > 0) { var ap = Math.sqrt(k) * hr * Math.exp(-ddx * ddx / (hr * hr * 5)); px = hx + (ddx < 0 ? -1 : 1) * Math.sqrt(ddx * ddx + ap * ap); } }
            else if (at.on && barrido === null) { var gx = at.x - bx, gy = at.y - y, g = Math.exp(-(gx * gx + gy * gy) / 9000); px += gx * g * .16; }
            if (qi) { var te = y < ho ? y / ho : ult ? 1 : (H - y) / (H - ho); px += qi * te * (2 - te); }
            if (fl) { var fi = y / H * MH - .5, f0 = Math.max(0, Math.min(MH - 1, fi | 0)), f1 = Math.min(MH - 1, f0 + 1); px += Math.sin(y * .021 + i * 2.3 + s) * paso_ * .42 * (fl[f0] + (fl[f1] - fl[f0]) * Math.max(0, Math.min(1, fi - f0))) * (1 - r); }
            var on = r > .3 && mascara[j * mw + m];
            if (on) px += Math.sin(y * .22 + t * .006 + i) * .9;
            var q = on ? luz : base;
            if (en !== on) { if (en !== -1) (en ? luz : base).lineTo(px, y); q.moveTo(px, y); en = on; } else q.lineTo(px, y);
          }
        }
      }
      x.lineWidth = hueco ? 1 : .75 + luzdia * .5; x.strokeStyle = hueco ? est.getPropertyValue('--hilo') : mezcla([96, 36, 62], [222, 163, 178], luzdia); x.stroke(base);
      x.lineWidth = S > 2 ? Math.max(2, paso_ / S * .52) : Math.max(2, paso_ / S * .72); x.strokeStyle = est.getPropertyValue('--atencion') || '#fb4'; x.stroke(luz);
    }
    function cuadro(t) {
      if (!vivo || document.documentElement.classList.contains('simple')) { corre = false; return; }
      var dt = Math.min(50, t - (t0 || t)); t0 = t; var m = paso(dt); pinta(t);
      if (at.on || cual >= 0 || entra || viva > .4 || barrido !== null || (m > .01 && !(retiene && m >= .3 && !at.on))) requestAnimationFrame(cuadro); else { corre = false; t0 = 0; }
    }
    function arranca() { if (!corre && !quieto && vivo) { corre = true; t0 = 0; requestAnimationFrame(cuadro); } }
    this.barre = function () { if (quieto || hueco) return; if (!entra) barrido = 0; arranca(); };
    this.cambia = function (n) { f = n; medir(); this.barre(); };
    this.para = function () { vivo = false; };
    this.pos = pos; this.jala = function (i, d, y) { hc[i] = y; pos[i] = d; arranca(); };
    this.recuerda = function () { if (hueco || lento) return; var m = Math.max.apply(0, veo); if (m < .5) return; try { var o = JSON.parse(localStorage.lkmgMira || '{}'); o[f] = Array.from(veo, function (z) { return Math.min(9, Math.round(z / 6 * 9)); }).join(''); localStorage.lkmgMira = JSON.stringify(o); } catch (e) {} };
    this.mira = function (px, py) { if (barrido !== null) { espera = [px, py]; return; } if (!at.on) { at.x = px; at.y = py; } at.tx = px; at.ty = py; at.on = true; arranca(); };
    this.suelta = function () { espera = null; if (barrido === null) at.on = false; ulx = null; if (cual >= 0) { pulsa(cual, 1); cual = -1; arranca(); } };
    function pulsa(i, fu) { dispatchEvent(new CustomEvent('lkmg-pulsa', { detail: [i, fu] })); }
    this.completa = function () { if (rev) { rev.fill(1); at.on = false; barrido = null; pinta(0); } };
    this.medir = medir; this.c = c;
    var yo = this;
    c.parentNode.addEventListener('pointermove', function (e) { var b = c.getBoundingClientRect(); var px = e.clientX - b.left, py = e.clientY - b.top; if (e.clientY >= b.bottom && cual < 0) return yo.suelta();
      yo.mira(px, py); if (quieto || !W) return;
      if (cual >= 0) { pos[cual] = Math.max(-130, Math.min(130, px - (cual + .5) * W / N)); velo[cual] = 0; hc[cual] = py / H; }
      else if (ulx !== null) { var a = Math.round(ulx / W * N), z = Math.round(px / W * N), dx = Math.max(-26, Math.min(26, px - ulx)); for (var i = Math.max(0, Math.min(a, z)); i < Math.min(N, Math.max(a, z)); i++) { velo[i] += dx * 13; hc[i] = py / H; pulsa(i, .5); } } ulx = px; });
    if (!quieto) c.addEventListener('pointerdown', function (e) { var b = c.getBoundingClientRect(); cual = Math.max(0, Math.min(N - 1, (e.clientX - b.left) / W * N | 0)); hc[cual] = (e.clientY - b.top) / H; });
    c.parentNode.addEventListener('pointerleave', yo.suelta); c.parentNode.addEventListener('pointercancel', yo.suelta);
    c.parentNode.addEventListener('pointerup', function (e) { if (e.pointerType !== 'mouse') return yo.suelta(); if (cual >= 0) { pulsa(cual, 1); cual = -1; } });
    if (window.IntersectionObserver) new IntersectionObserver(function (e) { vivo = e[0].isIntersecting; if (vivo && mascara) arranca(); }).observe(c);
    medir();
  }
  window.Telar = Telar;
  addEventListener('pagehide', function () { if (window.lkmgBorrado) return; telares.forEach(function (t) { t.recuerda(); try { sessionStorage.lkmgFigura = t.c.dataset.figura; } catch (e) {} }); });
  function inicia() { document.querySelectorAll('.telar').forEach(function (c) { var t = new Telar(c); telares.push(t); t.barre(); }); }
  var lista = document.fonts && document.fonts.load ? document.fonts.load('900 40px Sofia') : Promise.resolve();
  Promise.race([lista, new Promise(function (r) { setTimeout(r, 1500); })]).then(inicia, inicia);
  var w = innerWidth, tr; addEventListener('resize', function () { if (innerWidth === w) return; w = innerWidth; clearTimeout(tr); tr = setTimeout(function () { telares.forEach(function (t) { t.medir(); t.barre(); }); }, 180); });
})();
