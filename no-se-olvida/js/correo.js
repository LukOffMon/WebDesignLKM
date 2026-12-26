/* El mensaje de correo ya armado. Lo usan el navegador y _tools/genera.mjs.
   Nada se cierra por la derecha y ningún renglón fijo pasa de 40 caracteres,
   para que aguante aunque el correo no use letra de máquina. */
(function (raiz, fabrica) {
  if (typeof module === 'object' && module.exports) module.exports = fabrica();
  else raiz.CORREO = fabrica();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var PARA = 'tacosdonjorgeavenida112@gmail.com';
  var RAYA = '--------------------------------';
  var MURO = [
    '_|___|___|___|___|___|___|___|__',
    '___|___|___|___|___|___|___|___|',
    '_|',
    '___|   N O   S E   O L V I D A',
    '_|',
    '___|___|___|___|___|___|___|___|',
    '_|___|___|___|___|___|___|___|__'
  ];
  var TIPOS = {
    duda: { t: 'Tengo una duda', asunto: 'Duda', campos: ['¿Cuál es tu pregunta?'] },
    correccion: { t: 'Vi un error', asunto: 'Corrección', campos: ['¿Qué dice la página?', '¿Qué debería decir?', 'Fuente (enlace o documento)'] },
    caso: { t: 'Falta un caso', asunto: 'Caso nuevo', campos: ['¿Qué pasó?', '¿Dónde y cuándo?', '¿Qué dijo la autoridad?', 'Dos fuentes que se puedan abrir'] },
    escuela: { t: 'Es para mi escuela', asunto: 'Escuela', campos: ['Escuela, grado o grupo', '¿Qué necesitas?', '¿Para cuándo?'] },
    otra: { t: 'Otra cosa', asunto: 'Mensaje', campos: ['Tu mensaje'] }
  };
  // Parte los renglones largos. Los enlaces no se tocan: partidos ya no abren.
  function parte(texto, sangria) {
    return String(texto).split(/\r?\n/).map(function (linea) {
      var filas = [], fila = '';
      linea.split(' ').forEach(function (p) {
        if (fila && (fila + ' ' + p).length > 60) { filas.push(fila); fila = p; }
        else fila = fila ? fila + ' ' + p : p;
      });
      filas.push(fila);
      return filas.map(function (f) { return sangria + f; }).join('\n');
    }).join('\n');
  }
  function arma(o) {
    var tipo = TIPOS[o.tipo] ? o.tipo : 'duda', T = TIPOS[tipo], r = o.respuestas || [];
    var L = MURO.concat(['', '>> ' + T.asunto.toUpperCase(), RAYA]);
    if (o.caso) { L.push('CASO   : ' + o.caso.t + ' (' + o.caso.a + ')'); L.push('ENLACE : ' + o.caso.u); }
    L.push('NOMBRE : ' + (o.nombre || '(sin nombre)'));
    L.push(RAYA, '');
    T.campos.forEach(function (c, i) {
      L.push('[' + (i + 1) + '] ' + c.toUpperCase(), '');
      L.push(r[i] ? parte(r[i], '    ') : '    ...', '');
    });
    L.push(RAYA, '(!) No mandes datos que pongan en', '    riesgo a nadie.', '(!) Emergencias: 911', '(!) Personas desaparecidas:', '    800 028 77 83, las 24 horas', RAYA);
    L.push('    A Q U I   N O   P A S O   N A D A', '    X X X X   X X   X X X X   X X X X');
    return { para: PARA, asunto: '[No se olvida] ' + T.asunto + (o.caso ? ': ' + o.caso.t : ''), cuerpo: L.join('\n') };
  }
  function mailto(m) { return 'mailto:' + m.para + '?subject=' + encodeURIComponent(m.asunto) + '&body=' + encodeURIComponent(m.cuerpo.replace(/\n/g, '\r\n')); }
  function gmail(m) { return 'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(m.para) + '&su=' + encodeURIComponent(m.asunto) + '&body=' + encodeURIComponent(m.cuerpo); }
  return { PARA: PARA, TIPOS: TIPOS, arma: arma, mailto: mailto, gmail: gmail };
});
