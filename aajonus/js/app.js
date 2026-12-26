(function () {
  'use strict';
  var R = document.body.dataset.r || './', d = document;
  var $ = function (s, p) { return (p || d).querySelector(s); }, $$ = function (s, p) { return [].slice.call((p || d).querySelectorAll(s)); };
  var leer = function (k, v) { try { return JSON.parse(localStorage.getItem(k)) || v; } catch (e) { return v; } };
  var poner = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  var norm = function (s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); };
  var crear = function (t, txt) { var e = d.createElement(t); if (txt != null) e.textContent = txt; return e; };
  var guardadas = leer('aaj-recetas', []); if (!Array.isArray(guardadas)) guardadas = [];
  var datos, pedir = function () { return datos || (datos = fetch(R + 'js/recetas.json').then(function (r) { if (!r.ok) throw 0; return r.json(); })); };
  function copiar(t, aviso) {
    var ok = function () { aviso.textContent = 'Copiado.'; }, mal = function () {
      var a = crear('textarea', t); d.body.appendChild(a); a.select(); var b = false; try { b = d.execCommand('copy'); } catch (e) {} a.remove();
      aviso.textContent = b ? 'Copiado.' : 'Tu navegador no dejó copiar. Selecciona el texto a mano.';
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, mal); else mal();
  }
  function alternar(id) { var i = guardadas.indexOf(id); if (i < 0) guardadas.push(id); else guardadas.splice(i, 1); poner('aaj-recetas', guardadas); return i < 0; }

  // Menú: deja a la vista la sección actual
  var act = $('.barra [aria-current]'), nav = $('.barra nav');
  if (act && nav) nav.scrollLeft = act.offsetLeft - nav.clientWidth / 2 + act.offsetWidth / 2;

  // Termómetro
  var g = $('#grados');
  if (g) {
    var lis = $$('.grados > li'), sal = $('#grado');
    var mover = function () { lis.forEach(function (l, i) { l.classList.toggle('ya', i === +g.value); }); sal.textContent = lis[+g.value].dataset.g; g.setAttribute('aria-valuetext', lis[+g.value].dataset.g + ', ' + $('h3', lis[+g.value]).lastChild.textContent.trim()); };
    $('.termo').classList.add('vivo'); $('.escala').hidden = false; g.addEventListener('input', mover); mover();
  }

  // Guardar desde la página de cada materia
  $$('.guardar').forEach(function (b) {
    var pinta = function (si) { b.setAttribute('aria-pressed', si); b.textContent = si ? 'Guardada' : 'Guardar'; };
    b.hidden = false; pinta(guardadas.indexOf(b.dataset.id) >= 0);
    b.addEventListener('click', function () { pinta(alternar(b.dataset.id)); });
  });

  function ficha(r, cats, alCambiar) {
    var li = crear('li'), a = crear('a'), id = r.c + '/' + r.i, b = crear('button');
    a.href = R + 'recetas/' + r.c + '/#' + r.i; a.appendChild(crear('b', r.n)); a.appendChild(crear('small', cats[r.c] + ', ' + r.m + ' min'));
    b.type = 'button';
    var pinta = function () { var si = guardadas.indexOf(id) >= 0; b.textContent = si ? 'Quitar' : 'Guardar'; b.setAttribute('aria-label', (si ? 'Quitar ' : 'Guardar ') + r.n); };
    pinta(); b.addEventListener('click', function () { alternar(id); pinta(); alCambiar(); });
    li.appendChild(a); li.appendChild(b); return li;
  }

  // Buscador y recetario guardado
  var bus = $('#buscador');
  if (bus) pedir().then(function (D) {
    var q = $('#q'), tiempo = $('#tiempo'), lista = $('#resultados'), mas = $('#mas'), tope = 12;
    D.recetas.forEach(function (r) { r.x = norm(r.n + ' ' + r.g.join(' ') + ' ' + D.cats[r.c]); });
    var raiz = function (p) { return p.length > 4 ? p.replace(/(es|s)$/, '') : p; };
    function buscar() {
      var ps = norm(q.value.trim()).split(/\s+/).filter(Boolean).map(raiz), modo = $('#modo').value, sin = $$('input[name=sin]:checked', bus).map(function (i) { return i.value; });
      var hay = D.recetas.filter(function (r) { return r.m <= +tiempo.value && (!modo || r.k === modo) && ps.every(function (p) { return r.x.indexOf(p) >= 0; }) && !sin.some(function (s) { return r.t.indexOf(s) >= 0; }); });
      if (ps.length) { var en = function (r) { return ps.every(function (p) { return norm(r.n).indexOf(p) >= 0; }) ? 0 : 1; }; hay.sort(function (a, b) { return en(a) - en(b); }); }
      lista.textContent = ''; hay.slice(0, tope).forEach(function (r) { lista.appendChild(ficha(r, D.cats, mias)); });
      $('#cuantas').textContent = hay.length ? hay.length + (hay.length === 1 ? ' receta' : ' recetas') : 'Ninguna receta con eso. Prueba con un solo ingrediente o quita un filtro.';
      mas.hidden = hay.length <= tope;
    }
    function mias() {
      var m = guardadas.map(function (id) { return D.recetas.filter(function (r) { return r.c + '/' + r.i === id; })[0]; }).filter(Boolean);
      $('#g-vacio').hidden = m.length > 0; $('#g-lleno').hidden = !m.length;
      var L = $('#g-lista'), S = $('#super'), tot = {}; L.textContent = S.textContent = '';
      m.forEach(function (r) {
        L.appendChild(ficha(r, D.cats, function () { mias(); buscar(); }));
        r.g.forEach(function (i) { tot[i] = (tot[i] || 0) + 1; });
      });
      var ks = Object.keys(tot).sort(function (a, b) { var f = function (s) { return norm(s).replace(/^[^a-z]*(?:(a|o) [^a-z]*)?(?:(g|ml|cdas?|cdtas?|tazas?|taza|punos?|puno chico|pizca|ramas?|hojas?|tallos?|dientes?|rebanadas?|rodaja|trozo|manojos?|filetes?) )?(?:de )?/, ''); }; return f(a).localeCompare(f(b), 'es'); })
        .map(function (k) { return k + (tot[k] > 1 ? ' (' + tot[k] + ' veces)' : ''); });
      ks.forEach(function (k) { S.appendChild(crear('li', k)); });
      var txt = 'Lista del súper\n' + ks.map(function (k) { return '- ' + k; }).join('\n') + '\n\nPara: ' + m.map(function (r) { return r.n; }).join(', ');
      $('#copiar').onclick = function () { copiar(txt, $('#copiado')); }; $('#mandar').href = 'https://wa.me/?text=' + encodeURIComponent(txt);
    }
    var de = new URLSearchParams(location.search).get('q'); if (de) q.value = de.slice(0, 60);
    bus.addEventListener('input', function () { tope = 12; buscar(); }); mas.addEventListener('click', function () { tope += 24; buscar(); });
    bus.hidden = $('#guardadas').hidden = false; buscar(); mias();
  }).catch(function () {});

  // Arma tu día
  var otro = $('#otro');
  if (otro) pedir().then(function (D) {
    var T = [['Al despertar', ['jugos']], ['Primera carne', ['res', 'cordero']], ['Después', ['licuados', 'huevos']], ['Mediodía', ['postres']], ['Segunda carne', ['aves', 'pescado']], ['Al final', ['quesos', 'nueces', 'hidratacion']]], ol = $('#menu');
    var armar = function () {
      var sin = $$('#a-f input:checked').map(function (i) { return i.value; }); ol.textContent = '';
      T.forEach(function (t) {
        var op = D.recetas.filter(function (r) { return t[1].indexOf(r.c) >= 0 && !sin.some(function (s) { return r.t.indexOf(s) >= 0; }); }), r = op[Math.floor(Math.random() * op.length)], li = crear('li');
        if (!r) { var v = crear('a'); v.href = R + 'recetas/'; v.appendChild(crear('small', t[0])); v.appendChild(crear('b', 'Nada con esos filtros')); li.appendChild(v); ol.appendChild(li); return; }
        var a = crear('a'); a.href = R + 'recetas/' + r.c + '/#' + r.i; a.appendChild(crear('small', t[0])); a.appendChild(crear('b', r.n)); li.appendChild(a); ol.appendChild(li);
      });
    };
    $('#a-f').hidden = otro.hidden = false; $('#a-f').addEventListener('change', armar); otro.addEventListener('click', armar);
  }).catch(function () {});

  // Cuaderno
  var cu = $('#cuaderno');
  if (cu) {
    var K = [['energia', 'Energía'], ['sueno', 'Sueño'], ['digestion', 'Digestión'], ['animo', 'Ánimo']], sem = leer('aaj-cuaderno', {}), hoy = 0, f = $('#c-f'), av = $('#c-aviso');
    var P = $$('.siete li').map(function (l) { return l.lastChild.textContent.trim(); });
    var cargar = function () {
      var x = sem[hoy] || {}; f.reset(); K.forEach(function (k) { if (x[k[0]]) { var i = $('input[name=' + k[0] + '][value="' + (+x[k[0]] || 0) + '"]', f); if (i) i.checked = true; } });
      f.comida.value = x.comida || ''; f.nota.value = x.nota || ''; $('#c-p').textContent = P[hoy]; $$('.dias button', cu).forEach(function (b, i) { b.setAttribute('aria-pressed', i === hoy); });
    };
    var resumir = function () {
      var c = $('#resumen'), hay = false, t = crear('table'), tb = crear('tbody'); t.appendChild(crear('caption', 'Tu promedio')); c.textContent = '';
      K.forEach(function (k) { var v = Object.keys(sem).map(function (i) { return +sem[i][k[0]]; }).filter(Boolean); if (!v.length) return; hay = true; var tr = crear('tr'), th = crear('th', k[1]); th.scope = 'row'; tr.appendChild(th); tr.appendChild(crear('td', (v.reduce(function (a, b) { return a + b; }, 0) / v.length).toFixed(1) + ' de 5, en ' + v.length + (v.length === 1 ? ' día' : ' días'))); tb.appendChild(tr); });
      if (hay) { t.appendChild(tb); c.appendChild(t); }
    };
    f.addEventListener('submit', function (e) { e.preventDefault(); });
    f.addEventListener('input', function () { var x = {}; K.forEach(function (k) { var i = $('input[name=' + k[0] + ']:checked', f); if (i) x[k[0]] = +i.value; }); x.comida = f.comida.value; x.nota = f.nota.value; sem[hoy] = x; av.textContent = poner('aaj-cuaderno', sem) ? '' : 'Este navegador no deja guardar. Copia tu semana antes de salir.'; resumir(); });
    $$('.dias button', cu).forEach(function (b) { b.addEventListener('click', function () { hoy = +b.dataset.dia; cargar(); }); });
    $('#c-copiar').addEventListener('click', function () {
      copiar(P.map(function (p, i) { var x = sem[i]; if (!x) return ''; return 'Día ' + (i + 1) + '\n' + K.filter(function (k) { return x[k[0]]; }).map(function (k) { return k[1] + ': ' + x[k[0]] + '/5'; }).join(', ') + (x.comida ? '\nComí: ' + x.comida : '') + (x.nota ? '\nNoté: ' + x.nota : ''); }).filter(Boolean).join('\n\n') || 'Cuaderno vacío', av);
    });
    $('#c-borrar').addEventListener('click', function () { if (!confirm('¿Borrar los siete días? No se puede deshacer.')) return; sem = {}; poner('aaj-cuaderno', sem); cargar(); resumir(); av.textContent = 'Cuaderno borrado.'; });
    cu.hidden = false; cargar(); resumir();
  }

  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register(R + 'sw.js').catch(function () {});
})();
