(function () {
  'use strict';
  [].forEach.call(document.querySelectorAll('[data-imprime]'), function (b) {
    b.hidden = false; b.onclick = function () {
      var id = b.dataset.imprime, h = document.getElementById(id), s = document.createElement('style'); s.textContent = '@page{size:' + (h.classList.contains('apaisada') ? '11in 8.5in' : '8.5in 11in') + ';margin:0}'; document.head.append(s); h.classList.add('sale'); document.body.classList.add('solo-hoja');
      addEventListener('afterprint', function f() { removeEventListener('afterprint', f); s.remove(); h.classList.remove('sale'); document.body.classList.remove('solo-hoja'); }); print();
    };
  });
})();
