/* Sabrosos Pizza — ilustraciones vectoriales (SVG en texto) */
const ART = (() => {
  let uid = 0;
  const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const P = (n) => n.toFixed(1);

  function blob(cx, cy, r, jitter, pts, rnd) {
    const a = [];
    for (let i = 0; i < pts; i++) {
      const t = (i / pts) * Math.PI * 2, rr = r * (1 + (rnd() - .5) * jitter);
      a.push([cx + Math.cos(t) * rr, cy + Math.sin(t) * rr]);
    }
    let d = `M${P((a[0][0] + a[pts - 1][0]) / 2)},${P((a[0][1] + a[pts - 1][1]) / 2)}`;
    for (let i = 0; i < pts; i++) {
      const p = a[i], q = a[(i + 1) % pts];
      d += `Q${P(p[0])},${P(p[1])} ${P((p[0] + q[0]) / 2)},${P((p[1] + q[1]) / 2)}`;
    }
    return d + 'Z';
  }

  function scatter(n, rMax, minD, rnd, taken, side) {
    const out = []; let tries = 0;
    while (out.length < n && tries++ < 4000) {
      const t = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * rMax;
      const x = 200 + Math.cos(t) * r, y = 200 + Math.sin(t) * r;
      if (side === 'L' && x > 192) continue; if (side === 'R' && x < 208) continue;
      if ([...taken, ...out].every(p => (p[0] - x) ** 2 + (p[1] - y) ** 2 > minD * minD)) out.push([x, y, rnd()]);
    }
    taken.push(...out); return out;
  }

  const TOP = {
    pep: (x, y, k, id) => { const r = 21 + k * 5; return `<g transform="translate(${P(x)},${P(y)})"><circle r="${P(r + 1.5)}" fill="#7a1a0c" opacity=".35" cy="2.5"/><circle r="${P(r)}" fill="url(#pp${id})"/><circle r="${P(r)}" fill="none" stroke="#8e1f10" stroke-width="2.4"/><circle cx="-6" cy="5" r="2.6" fill="#a82a16"/><circle cx="7" cy="-2" r="2" fill="#a82a16"/><circle cx="1" cy="9" r="1.6" fill="#a82a16"/><ellipse cx="-${P(r * .35)}" cy="-${P(r * .4)}" rx="${P(r * .35)}" ry="${P(r * .16)}" fill="#fff" opacity=".28" transform="rotate(-30)"/></g>`; },
    olive: (x, y) => `<g transform="translate(${P(x)},${P(y)})"><circle r="9" fill="none" stroke="#1d1715" stroke-width="6"/><path d="M-6,-5a8,8 0 0 1 8,-3" stroke="#6b5f5a" stroke-width="2" fill="none"/></g>`,
    mush: (x, y, k) => `<g transform="translate(${P(x)},${P(y)}) rotate(${P(k * 360)})"><path d="M-14,2C-14,-12 14,-12 14,2Z" fill="#e7d3b4" stroke="#b99a72" stroke-width="1.6"/><rect x="-5" y="1" width="10" height="11" rx="3" fill="#f1e2c8" stroke="#b99a72" stroke-width="1.6"/></g>`,
    jal: (x, y, k) => `<g transform="translate(${P(x)},${P(y)}) rotate(${P(k * 360)})"><circle r="12" fill="#3e8e2e"/><circle r="8.5" fill="#cfe7a6"/><circle r="4" fill="#9ccc6a"/><circle cx="-3" cy="-2" r="1.5" fill="#fff8d6"/><circle cx="3" cy="2" r="1.5" fill="#fff8d6"/></g>`,
    pine: (x, y, k) => `<g transform="translate(${P(x)},${P(y)}) rotate(${P(k * 360)})"><path d="M-13,6L0,-13L13,6Z" fill="#ffd54a" stroke="#e7a81c" stroke-width="2" stroke-linejoin="round"/><path d="M-5,2L0,-6L5,2" stroke="#fff3a8" stroke-width="2" fill="none"/></g>`,
    ham: (x, y, k) => `<g transform="translate(${P(x)},${P(y)}) rotate(${P(k * 90)})"><rect x="-12" y="-10" width="24" height="20" rx="4" fill="#f4a3a0" stroke="#d97d79" stroke-width="2"/><path d="M-6,-3h10" stroke="#fbd0cd" stroke-width="2.4" stroke-linecap="round"/></g>`,
    pepper: (x, y, k) => `<g transform="translate(${P(x)},${P(y)}) rotate(${P(k * 360)})"><path d="M-16,0C-10,-10 10,-10 16,0" stroke="#2f7d32" stroke-width="6" fill="none" stroke-linecap="round"/></g>`,
    onion: (x, y, k) => `<g transform="translate(${P(x)},${P(y)}) rotate(${P(k * 360)})"><path d="M-15,4C-10,-12 10,-12 15,4" stroke="#f6f0ff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".95"/><path d="M-15,4C-10,-12 10,-12 15,4" stroke="#c9a8d8" stroke-width="1" fill="none"/></g>`,
    sausage: (x, y, k) => `<g transform="translate(${P(x)},${P(y)}) rotate(${P(k * 360)})"><circle r="11" fill="#c78a6a" stroke="#93593c" stroke-width="2"/><circle cx="-3" cy="-2" r="1.4" fill="#f3d3bd"/><circle cx="3" cy="3" r="1.4" fill="#f3d3bd"/></g>`,
    chorizo: (x, y, k) => `<path transform="translate(${P(x)},${P(y)}) rotate(${P(k * 360)})" d="${blob(0, 0, 9, .6, 7, rng(1 + (k * 1e5 | 0)))}" fill="#b5321c" stroke="#7d1d0e" stroke-width="1.5"/>`,
    salami: (x, y, k, id) => `<g transform="translate(${P(x)},${P(y)})"><circle r="22" fill="#a8323c" stroke="#6e1820" stroke-width="2.4"/><circle cx="-7" cy="-4" r="3" fill="#f2c9c4"/><circle cx="6" cy="6" r="2.6" fill="#f2c9c4"/><circle cx="8" cy="-8" r="2" fill="#f2c9c4"/><circle cx="-4" cy="9" r="2.2" fill="#f2c9c4"/></g>`,
    basil: (x, y, k) => `<g transform="translate(${P(x)},${P(y)}) rotate(${P(k * 360)})"><path d="M0,-16C14,-8 12,10 0,16C-12,10 -14,-8 0,-16Z" fill="#2e8b3e"/><path d="M0,-14V14" stroke="#9fd39a" stroke-width="1.6"/></g>`,
  };

  /* pizza({toppings, seed, cut, slice, size}) -> svg string */
  function pizza(o = {}) {
    const id = ++uid, rnd = rng(o.seed || 7), tops = o.toppings || ['pep'], taken = [];
    const sz = o.size || 400;
    let body = '';
    // crust char spots
    let chars = '';
    for (let i = 0; i < 26; i++) { const t = rnd() * 6.283, r = 176 + rnd() * 10; chars += `<ellipse cx="${P(200 + Math.cos(t) * r)}" cy="${P(200 + Math.sin(t) * r)}" rx="${P(3 + rnd() * 5)}" ry="${P(2 + rnd() * 2)}" transform="rotate(${P(t * 57.3 + 90)} ${P(200 + Math.cos(t) * r)} ${P(200 + Math.sin(t) * r)})" fill="#8a4a1c" opacity="${P(.25 + rnd() * .35)}"/>`; }
    body += `<circle cx="200" cy="200" r="190" fill="url(#cr${id})"/><circle cx="200" cy="200" r="181" fill="none" stroke="#f7c98a" stroke-width="5" opacity=".55"/>${chars}`;
    body += `<path d="${blob(200, 200, 168, .05, 28, rnd)}" fill="#b3261a"/>`;
    body += `<path d="${blob(200, 200, 160, .07, 30, rnd)}" fill="url(#ch${id})"/>`;
    for (let i = 0; i < 16; i++) { const t = rnd() * 6.283, r = Math.sqrt(rnd()) * 135; body += `<path d="${blob(200 + Math.cos(t) * r, 200 + Math.sin(t) * r, 8 + rnd() * 14, .7, 7, rnd)}" fill="${rnd() > .45 ? '#ffeaa6' : '#e9952e'}" opacity="${rnd() > .45 ? .7 : .35}"/>`; }
    const counts = { pep: 13, olive: 9, mush: 8, jal: 9, pine: 10, ham: 9, pepper: 8, onion: 8, sausage: 9, chorizo: 14, salami: 9, basil: 5 };
    const per = tops.length > 2 ? .55 : tops.length === 2 ? .7 : 1;
    const order = [...tops].sort((a, b) => (a === 'pep' || a === 'salami' ? -1 : 1) - (b === 'pep' || b === 'salami' ? -1 : 1));
    const sides = o.sides || {};
    if (o.extraCheese) for (let i = 0; i < 22; i++) { const t = rnd() * 6.283, r = Math.sqrt(rnd()) * 140; body += `<path d="${blob(200 + Math.cos(t) * r, 200 + Math.sin(t) * r, 10 + rnd() * 16, .8, 7, rnd)}" fill="#fff0b8" opacity=".75"/>`; }
    for (const t of order) {
      if (!TOP[t]) continue;
      const big = t === 'pep' || t === 'salami', sd = sides[t] || 'W';
      const n = Math.max(3, Math.round(counts[t] * per * (sd === 'W' ? 1 : .7)));
      for (const [x, y, k] of scatter(n, big ? 128 : 138, big ? 44 : 24, rnd, taken, sd)) body += TOP[t](x, y, k, id);
    }
    if (o.half) body += `<line x1="200" y1="36" x2="200" y2="364" stroke="#6b2b10" stroke-width="2.4" stroke-dasharray="7 7" opacity=".45"/>`;
    if (o.basil) for (const [x, y, k] of scatter(5, 120, 30, rnd, taken)) body += TOP.basil(x, y, k);
    if (o.cut !== false) for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4 + .2; body += `<line x1="${P(200 + Math.cos(a) * 172)}" y1="${P(200 + Math.sin(a) * 172)}" x2="${P(200 - Math.cos(a) * 172)}" y2="${P(200 - Math.sin(a) * 172)}" stroke="#6b2b10" stroke-width="1.6" opacity=".22"/>`; }
    const defs = `<defs><radialGradient id="cr${id}" cx=".45" cy=".4" r=".62"><stop offset=".78" stop-color="#e9a75a"/><stop offset=".93" stop-color="#d38a3e"/><stop offset="1" stop-color="#a95f25"/></radialGradient><radialGradient id="ch${id}" cx=".42" cy=".38" r=".7"><stop offset="0" stop-color="#ffdc7a"/><stop offset=".7" stop-color="#ffc542"/><stop offset="1" stop-color="#f0a22c"/></radialGradient><radialGradient id="pp${id}" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#e0533a"/><stop offset=".75" stop-color="#c03620"/><stop offset="1" stop-color="#9c2614"/></radialGradient><filter id="sh${id}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="10"/></filter><clipPath id="wk${id}"><path d="M200,200L${P(200 + 230 * Math.cos(-.2))},${P(200 + 230 * Math.sin(-.2))}A230,230 0 0 1 ${P(200 + 230 * Math.cos(.585))},${P(200 + 230 * Math.sin(.585))}Z"/></clipPath><mask id="mk${id}"><rect width="400" height="400" fill="#fff"/><path d="M200,200L${P(200 + 230 * Math.cos(-.2))},${P(200 + 230 * Math.sin(-.2))}A230,230 0 0 1 ${P(200 + 230 * Math.cos(.585))},${P(200 + 230 * Math.sin(.585))}Z" fill="#000"/></mask></defs>`;
    const shadow = `<ellipse cx="206" cy="214" rx="192" ry="190" fill="#000" opacity="${o.shadow ?? .35}" filter="url(#sh${id})"/>`;
    let inner;
    if (o.slice) {
      const dx = Math.cos(.19) * 58, dy = Math.sin(.19) * 58;
      inner = `${shadow}<g mask="url(#mk${id})"><circle cx="200" cy="200" r="190" fill="#7a3a12" opacity=".5"/>${body}</g>
      <path d="M${P(200 + 40)},${P(200 + 10)}C${P(222)},${P(206)} ${P(228)},${P(214)} ${P(236 + dx * .4)},${P(214 + dy * .4)}M${P(258)},${P(208)}C${P(262)},${P(216)} ${P(268)},${P(220)} ${P(270 + dx * .6)},${P(222 + dy * .5)}" stroke="#ffd25e" stroke-width="5" stroke-linecap="round" fill="none"/>
      <g transform="translate(${P(dx)},${P(dy)})"><g clip-path="url(#wk${id})" filter=""><ellipse cx="206" cy="216" rx="190" ry="190" fill="#000" opacity=".25" filter="url(#sh${id})"/>${body}</g></g>`;
    } else inner = shadow + body;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 -20 440 440" width="${sz}" height="${sz}" overflow="visible">${defs}${inner}</svg>`;
  }

  function wings(sz = 300) {
    const id = ++uid, rnd = rng(31);
    const one = (x, y, r, s) => `<g transform="translate(${x},${y}) rotate(${r}) scale(${s})"><path d="M-10,-58C30,-70 52,-34 40,-4C30,22 14,34 6,52L-14,50C-12,30 -34,18 -40,-6C-46,-34 -36,-52 -10,-58Z" fill="url(#wg${id})" stroke="#7d2a08" stroke-width="3"/><rect x="-12" y="46" width="22" height="22" rx="8" fill="#fbe9d2" stroke="#c9a37e" stroke-width="3"/><circle cx="-14" cy="70" r="9" fill="#fbe9d2" stroke="#c9a37e" stroke-width="3"/><circle cx="10" cy="70" r="9" fill="#fbe9d2" stroke="#c9a37e" stroke-width="3"/><path d="M-20,-36C-4,-48 18,-44 26,-26" stroke="#ffd7a1" stroke-width="5" stroke-linecap="round" fill="none" opacity=".7"/><circle cx="6" cy="-14" r="2.4" fill="#4b1a05"/><circle cx="-12" cy="4" r="2" fill="#4b1a05"/><circle cx="18" cy="8" r="2" fill="#4b1a05"/></g>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="${sz}" height="${sz}"><defs><radialGradient id="wg${id}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#f0782c"/><stop offset=".6" stop-color="#cf4b12"/><stop offset="1" stop-color="#8f2a06"/></radialGradient><filter id="ws${id}"><feGaussianBlur stdDeviation="8"/></filter></defs><ellipse cx="150" cy="250" rx="125" ry="24" fill="#000" opacity=".3" filter="url(#ws${id})"/>${one(95, 120, -28, .95)}${one(205, 118, 26, .95)}${one(150, 96, 0, 1.05)}<path d="M26,166Q150,300 274,166Z" fill="#fff4e2" stroke="#7d0a1c" stroke-width="3"/><path d="M44,186Q150,276 256,186" stroke="#e9d6bd" stroke-width="3" fill="none"/><path d="M20,164H280" stroke="#c8102e" stroke-width="14" stroke-linecap="round"/><path d="M20,164H280" stroke="#7d0a1c" stroke-width="2" stroke-linecap="round" transform="translate(0 7)"/></svg>`;
  }

  function fries(sz = 300) {
    const id = ++uid; let st = '';
    const xs = [96, 116, 136, 152, 168, 186, 204, 124, 160, 196, 108, 144, 178];
    xs.forEach((x, i) => { const h = 120 + (i * 37 % 50), r = (i * 13 % 18) - 9; st += `<rect x="${x - 8}" y="${210 - h}" width="17" height="${h}" rx="4" fill="url(#fr${id})" stroke="#d79a22" stroke-width="2" transform="rotate(${r} ${x} 210)"/>`; });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="${sz}" height="${sz}"><defs><linearGradient id="fr${id}" x1="0" x2="1"><stop offset="0" stop-color="#ffe07a"/><stop offset="1" stop-color="#f6b93b"/></linearGradient><filter id="fs${id}"><feGaussianBlur stdDeviation="8"/></filter></defs><ellipse cx="150" cy="282" rx="80" ry="12" fill="#000" opacity=".3" filter="url(#fs${id})"/>${st}<path d="M78,150L222,150L204,282L96,282Z" fill="#c8102e" stroke="#fff4e2" stroke-width="10" stroke-linejoin="round"/><path d="M78,150L222,150L218,176L82,176Z" fill="#a50d25"/><path d="M118,150V282M150,150V282M182,150V282" stroke="#fff" stroke-width="9" opacity=".95"/><path d="M78,150L222,150L204,282L96,282Z" fill="none" stroke="#7d0a1c" stroke-width="3"/></svg>`;
  }

  function roll(sz = 300) {
    const id = ++uid;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="${sz}" height="${sz}"><defs><linearGradient id="rl${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6c477"/><stop offset=".55" stop-color="#e09a45"/><stop offset="1" stop-color="#a8621f"/></linearGradient><filter id="rs${id}"><feGaussianBlur stdDeviation="8"/></filter></defs><ellipse cx="150" cy="222" rx="125" ry="16" fill="#000" opacity=".3" filter="url(#rs${id})"/><rect x="34" y="112" width="210" height="104" rx="52" fill="url(#rl${id})" stroke="#8a4f17" stroke-width="3"/><path d="M80,124C90,150 92,180 84,206M130,120C140,150 142,180 134,210M180,120C190,150 192,180 184,210" stroke="#b87430" stroke-width="5" fill="none" opacity=".55"/><ellipse cx="244" cy="164" rx="40" ry="52" fill="#f3c98f" stroke="#8a4f17" stroke-width="3"/><path d="M244,164m-6,0a6,8 0 1 1 12,0a14,18 0 1 1 -26,0a22,28 0 1 1 42,0a30,38 0 1 1 -56,6" fill="none" stroke="#c8352a" stroke-width="7" stroke-linecap="round"/><path d="M244,164m-6,0a6,8 0 1 1 12,0a14,18 0 1 1 -26,0a22,28 0 1 1 42,0" fill="none" stroke="#ffd45c" stroke-width="3" stroke-linecap="round" transform="translate(3 2)"/><path d="M60,128C100,116 170,114 210,122" stroke="#fde3b2" stroke-width="6" stroke-linecap="round" fill="none" opacity=".7"/></svg>`;
  }

  function burger(sz = 300) {
    const id = ++uid;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="${sz}" height="${sz}"><defs><linearGradient id="bn${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6b25a"/><stop offset="1" stop-color="#c97424"/></linearGradient><filter id="bs${id}"><feGaussianBlur stdDeviation="8"/></filter></defs><ellipse cx="150" cy="262" rx="120" ry="14" fill="#000" opacity=".3" filter="url(#bs${id})"/><path d="M48,222H252Q252,256 220,256H80Q48,256 48,222Z" fill="url(#bn${id})" stroke="#8a4f17" stroke-width="3"/><path d="M40,200Q150,236 260,200L256,222H44Z" fill="#d98a2b" stroke="#8a4f17" stroke-width="3"/><path d="M44,196Q70,182 96,198T150,198T204,198T256,196L256,206Q150,226 44,206Z" fill="#59a83a"/><path d="M52,188Q60,160 100,158H200Q240,160 248,188Q240,202 200,200H100Q60,202 52,188Z" fill="#d9822b" stroke="#8a4f17" stroke-width="3"/><g fill="#f2b05a"><circle cx="90" cy="176" r="4"/><circle cx="130" cy="170" r="3"/><circle cx="170" cy="178" r="4"/><circle cx="210" cy="170" r="3"/><circle cx="230" cy="182" r="3"/></g><path d="M58,160L242,160L236,150L64,150Z" fill="#ffcc33"/><path d="M48,154Q150,44 252,154Z" fill="url(#bn${id})" stroke="#8a4f17" stroke-width="3"/><g fill="#fff6dc"><ellipse cx="110" cy="112" rx="5" ry="3"/><ellipse cx="150" cy="92" rx="5" ry="3"/><ellipse cx="190" cy="112" rx="5" ry="3"/><ellipse cx="132" cy="128" rx="5" ry="3"/><ellipse cx="172" cy="130" rx="5" ry="3"/></g></svg>`;
  }

  return { pizza, wings, fries, roll, burger };
})();
if (typeof module !== 'undefined') module.exports = ART;
