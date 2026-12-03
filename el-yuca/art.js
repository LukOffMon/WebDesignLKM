/* El Yuca · iconos de la marca (los mismos de su carta y de los cuadros del salón).
   Todos en viewBox 0 0 64 64 y con currentColor, para usarlos en el sitio y en los imprimibles. */
window.YUCA_ART = (function () {
  var I = {
    piramide: '<path fill-rule="evenodd" d="M6 58h52v-7H6zM11 51h42v-7H11zM16 44h32v-7H16zM21 37h22v-7H21zM26 30h12v-9H26zM29 21h6v-5h-6z M29.5 58V31h5v27z"/>',
    habanero: '<path d="M33 15c0-5 3-8 8-9l1 3c-3 1-5 3-5 6z"/><path d="M32 16c9 0 15 5 16 12 1 6-2 9-1 14 1 6-4 15-15 16-11-1-16-10-15-16 1-5-2-8-1-14 1-7 7-12 16-12z"/>',
    naranja: '<g fill="none" stroke="currentColor"><circle cx="32" cy="32" r="25" stroke-width="5"/><circle cx="32" cy="32" r="18" stroke-width="2.5"/><path stroke-width="3" d="M32 14v36M14 32h36M19.3 19.3l25.4 25.4M44.7 19.3L19.3 44.7"/></g><circle cx="32" cy="32" r="3.5"/>',
    ajo: '<path d="M32 5c1 7 4 10 10 15 9 7 12 16 9 25-3 8-10 13-19 13s-16-5-19-13c-3-9 0-18 9-25 6-5 9-8 10-15z"/><path fill="none" stroke="var(--ajo-line,#fff)" stroke-width="2" stroke-linecap="round" d="M32 26v28M24 30c-3 7-3 15 0 22M40 30c3 7 3 15 0 22"/>',
    cochino: '<ellipse cx="29" cy="34" rx="20" ry="13"/><rect x="44" y="28" width="12" height="11" rx="4"/><path d="M33 22l7-8 3 10z"/><rect x="14" y="42" width="6" height="12" rx="2"/><rect x="34" y="42" width="6" height="12" rx="2"/><path fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" d="M9 30c-4 0-5-5-2-6"/>',
    jitomate: '<circle cx="32" cy="37" r="21"/><path d="M32 8v10M22 17l10 4 10-4-5 6 7 2-12 1-12-1 7-2z"/>',
    ojo: '<circle cx="32" cy="32" r="26"/><circle cx="32" cy="32" r="15" fill="var(--ojo-mid,#fff)"/><circle cx="32" cy="32" r="7"/>'
  };
  var ORDER = ["piramide", "habanero", "naranja", "ajo", "cochino", "jitomate", "ojo"];
  function svg(name, cls) {
    return '<svg class="' + (cls || "ico") + '" viewBox="0 0 64 64" fill="currentColor" aria-hidden="true">' + I[name] + "</svg>";
  }
  /* Logotipo: recuadro con YU / CA, la "Y" escalonada y el ojo dentro de la A, como su letrero. */
  function logo(cls) {
    return '<svg class="' + (cls || "logo") + '" viewBox="0 0 120 120" aria-label="El Yuca">' +
      '<rect x="5" y="5" width="110" height="110" rx="6" fill="none" stroke="currentColor" stroke-width="6"/>' +
      '<g fill="currentColor" font-family="\'Lilita One\',\'Arial Black\',sans-serif" font-size="50" text-anchor="middle">' +
      '<text x="60" y="58" letter-spacing="2">YU</text><text x="60" y="104" letter-spacing="2">CA</text></g>' +
      '</svg>';
  }
  return { icons: I, order: ORDER, svg: svg, logo: logo };
})();
