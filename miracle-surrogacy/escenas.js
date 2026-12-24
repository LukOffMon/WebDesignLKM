/* Dos escenas con WebGL2: la espera (estrellas que se juntan en un latido y se vuelven «Hola») y el cielo del amanecer.
   Solo corren mientras se ven. Sin WebGL2 o con «reducir movimiento», queda la versión quieta en CSS. Sin dependencias. */
(function () {
  "use strict";
  var d = document, H = d.documentElement, $ = function (s) { return d.querySelector(s); }, quieto = matchMedia("(prefers-reduced-motion:reduce)").matches;
  var es = function () { return H.lang.slice(0, 2) === "es"; }, suave = function (a, b, x) { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  function gl(c, op) { return c.getContext("webgl2", op); }
  function prog(g, v, f, at) {
    var p = g.createProgram(); [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]].forEach(function (x) { var s = g.createShader(x[0]); g.shaderSource(s, "#version 300 es\nprecision highp float;\n" + x[1]); g.compileShader(s); if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(s)); g.attachShader(p, s); });
    (at || []).forEach(function (n, i) { g.bindAttribLocation(p, i, n); }); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw Error(g.getProgramInfoLog(p));
    var u = {}; for (var i = 0, n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i < n; i++) { var a = g.getActiveUniform(p, i).name; u[a] = g.getUniformLocation(p, a); } return { p: p, u: u };
  }

  /* ================= La espera ================= */
  function espera(sec) {
    var c = sec.querySelector("canvas"), g = quieto ? null : gl(c, { alpha: false, antialias: false }), lin = [].slice.call(sec.querySelectorAll(".letra-c p")), boton = sec.querySelector(".late__btn"), alto, activa = -2, viva = true, visible = false, pid = 0;
    if (!g) { sec.classList.remove("activa"); sec.classList.add("quieta"); return function () {}; }
    lin.forEach(function (p) { p.setAttribute("aria-label", p.textContent); var t = p.textContent.split(" "); p.replaceChildren.apply(p, t.reduce(function (a, w, i) { var s = d.createElement("span"); s.textContent = w; s.setAttribute("aria-hidden", "true"); if (i) a.push(" "); a.push(s); return a; }, [])); p.setAttribute("role", "text"); });
    sec.classList.add("activa");
    var movil = innerWidth < 861, N = movil ? 8000 : 15000, P;
    try {
      P = prog(g, "in vec3 est,esf;in vec2 le,le2;in vec4 az;uniform vec2 esc;uniform float t,junta,forma,cam,lat,px,sube;out vec4 col;"
        + "void main(){float k=az.x;float j=smoothstep(k*.45,.55+k*.45,junta);float f=smoothstep(k*.5,.5+k*.5,forma);"
        + "vec3 s=est;s.y=mod(s.y+sube*(.25+est.z*.5)+1.3,2.6)-1.3;s.x+=.02*sin(t*.2+k*40.);"
        + "float gi=t*.18;vec3 e=esf;e.xz=mat2(cos(gi),-sin(gi),sin(gi),cos(gi))*e.xz;float ra=length(esf);float on=lat*(.16+.10*sin(ra*9.));e*=.41*min(1.,esc.x*1.95)*(1.+on)+.012*sin(t*1.7+az.y*30.);"
        + "float pr=1./(1.9-e.z);vec2 q=e.xy*pr*1.9;vec2 m=mix(s.xy*vec2(max(esc.x,1.),1.),q+vec2(0.,.09),j);"
        + "float arco=sin(j*3.1416)*.35;m+=arco*vec2(cos(az.y*6.28+j*3.),sin(az.y*6.28+j*3.))*(.3+k);"
        + "vec2 l=mix(le,le2,smoothstep(k*.6,.4+k*.6,cam));l+=.0035*vec2(sin(t*2.+k*90.),cos(t*1.6+az.y*90.));float tv=sin(f*3.1416);m=mix(m,l,f)+tv*.4*vec2(cos(az.y*6.28),sin(az.y*6.28))*(.2+k);"
        + "gl_Position=vec4(m.x/esc.x,m.y,0.,1.);"
        + "float tam=mix(1.1+pow(az.z,6.)*4.6,(1.5+az.z*2.)*(.6+pr*.75),j);tam=mix(tam,2.3+az.z*1.7,f);gl_PointSize=tam*px;"
        + "vec3 noche=mix(vec3(.72,.70,1.),vec3(1.,.86,.93),az.w);vec3 cen=mix(vec3(1.,.72,.50),vec3(.95,.18,.50),smoothstep(.15,.95,ra));cen=mix(cen,vec3(.42,.28,.95),smoothstep(.85,1.1,ra)*.8);vec3 dia=mix(vec3(1.,.52,.50),vec3(1.,.93,.84),smoothstep(-.34,.40,l.y));"
        + "float cin=.55+.45*sin(t*(.6+az.y*1.8)+k*60.);float al=mix(cin*(.05+az.z*az.z*az.z*.95),(.36+.44*az.z)*(.75+lat*.9),j);al=mix(al,.50+.34*cin,f);col=vec4(mix(mix(noche,cen,j),dia,f)*al,al);}",
        "in vec4 col;out vec4 o;void main(){vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p);if(r>1.)discard;float a=1.-r;o=vec4(col.rgb*a*a,1.);}", ["est", "esf", "le", "le2", "az"]);
      var F = prog(g, "out vec2 v;void main(){v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,0.,1.);}",
        "in vec2 v;out vec4 o;uniform vec2 esc;uniform float junta,forma,lat,alba,t;float h(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5);}void main(){vec2 p=(v*2.-1.)*vec2(esc.x,1.)-vec2(0.,.09);float r=length(p);"
        + "vec3 c=mix(vec3(.050,.036,.150),vec3(.100,.066,.270),1.-v.y);c=mix(c,mix(vec3(.62,.20,.42),vec3(.13,.08,.33),smoothstep(0.,.85,v.y)),alba);"
        + "float n=junta*(1.-forma*.55);c+=vec3(.95,.24,.50)*exp(-r*r*5.5)*n*(.16+lat*.34);c+=vec3(1.,.62,.42)*exp(-r*r*26.)*n*(1.-forma)*(.20+lat*.55);float o1=exp(-pow((r-.38-(1.-lat)*.9)*7.,2.))*lat*n*(1.-forma);c+=vec3(.8,.35,.7)*o1*.22;c+=(h(gl_FragCoord.xy+t)-.5)/160.;o=vec4(c,1.);}");
    } catch (e) { console.warn("espera", e.message); sec.classList.remove("activa"); sec.classList.add("quieta"); return function () {}; }
    var est = new Float32Array(N * 3), esf = est.slice(), az = new Float32Array(N * 4), k, R = Math.random;
    for (k = 0; k < N; k++) {
      est.set([R() * 2.2 - 1.1, R() * 2.6 - 1.3, R()], k * 3);
      var y = 1 - 2 * R(), a = R() * 6.2832, q = Math.sqrt(1 - y * y), ra = R() < .62 ? .93 + R() * .1 : Math.pow(R(), .6) * .95; if (R() < .05) ra = 1.05 + R() * .35; esf.set([Math.cos(a) * q * ra, y * ra, Math.sin(a) * q * ra], k * 3); az.set([R(), R(), R(), R()], k * 4);
    }
    var vao = g.createVertexArray(); g.bindVertexArray(vao);
    var buf = function (l, n, dat) { var b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, dat, g.DYNAMIC_DRAW); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, n, g.FLOAT, false, 0, 0); return b; };
    buf(0, 3, est); buf(1, 3, esf); var bA = buf(2, 2, new Float32Array(N * 2)), bB = buf(3, 2, new Float32Array(N * 2)); buf(4, 4, az);

    var asp = 1, W, A, dpr, SALUDOS = es() ? ["Hola", "Hello", "Bonjour", "Hallo", "Ciao"] : ["Hello", "Hola", "Bonjour", "Hallo", "Ciao"], turno = 0, camb = 0, desdeC = 0;
    function letras(txt) { // puntos dentro de la palabra
      var w = 900, h = 420, q = d.createElement("canvas"), x = q.getContext("2d", { willReadFrequently: true }); q.width = w; q.height = h; x.textAlign = "center"; x.textBaseline = "middle"; x.font = "520 300px Newsreader"; var an = x.measureText(txt).width, t = Math.min(300, 300 * 820 / an); x.font = "520 " + t + "px Newsreader"; x.fillText(txt, w / 2, h / 2);
      var im = x.getImageData(0, 0, w, h).data, pts = [], i; for (i = 0; i < w * h; i++) if (im[i * 4 + 3] > 120) pts.push(i); var o = new Float32Array(N * 2), anc = Math.min(asp * .92, 1.18) * 2 / 900 * 1.02;
      for (i = 0; i < N; i++) { var z = pts[(R() * pts.length) | 0]; o[i * 2] = ((z % w) + R() - w / 2) * anc; o[i * 2 + 1] = -(((z / w) | 0) + R() - h / 2) * anc + .12; } return o;
    }
    function pon(b, v) { g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferSubData(g.ARRAY_BUFFER, 0, v); }
    var actual;
    function mide() { W = c.clientWidth; A = c.clientHeight; if (!W) return; dpr = Math.min(devicePixelRatio || 1, 1.5); c.width = W * dpr; c.height = A * dpr; asp = W / A; alto = sec.offsetHeight - innerHeight; actual = letras(SALUDOS[turno]); pon(bA, actual); pon(bB, actual); camb = 0; }
    d.fonts.load("520 300px Newsreader").then(function () { if (viva) mide(); });

    /* Latido: el sonido se crea al momento y solo si la persona mantiene presionado */
    var ac, manten = false, llena = 0, solo = false, fase = 0, lat = 0, junta = 0, forma = 0, alba = 0;
    function pum() {
      if (navigator.vibrate) try { navigator.vibrate([28, 70, 18]); } catch (e) {}
      if (!ac || ac.state !== "running") return; [[0, 62, .5], [.15, 48, .34]].forEach(function (p) { var o = ac.createOscillator(), v = ac.createGain(), T = ac.currentTime + p[0]; o.frequency.setValueAtTime(p[1] * 1.7, T); o.frequency.exponentialRampToValueAtTime(p[1], T + .06); v.gain.setValueAtTime(.0001, T); v.gain.exponentialRampToValueAtTime(p[2], T + .012); v.gain.exponentialRampToValueAtTime(.0001, T + .17); o.connect(v).connect(ac.destination); o.start(T); o.stop(T + .2); });
    }
    var oye = function () { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch (e) {} };
    var baja = function (e) { if (e.button) return; e.preventDefault(); oye(); manten = true; sec.classList.add("oye"); fase = 0; try { boton.setPointerCapture(e.pointerId); } catch (x) {} }, sube = function () { manten = false; if (!solo) sec.classList.remove("oye"); };
    boton.addEventListener("pointerdown", baja); boton.addEventListener("pointerup", sube); boton.addEventListener("pointercancel", sube); boton.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    boton.addEventListener("click", function (e) { if (e.detail === 0) { oye(); solo = true; sec.classList.add("oye"); } }); // teclado o lector: corre solo

    var antes = 0, T = 0, lento = 0, cuantos = N;
    function cuadro(h) {
      pid = 0; if (!viva || !visible) return; pid = requestAnimationFrame(cuadro); if (!W) return; if (antes && h - antes > 30) { if (++lento === 30 && cuantos === N) { cuantos = N >> 1; c.width = W * .8; c.height = A * .8; dpr = .8; } } else if (lento) lento--; var dt = Math.min(.05, (h - (antes || h)) / 1000); antes = h; T += dt;
      var r = sec.getBoundingClientRect(), p = Math.max(0, Math.min(1, -r.top / alto)), nL = lin.length, pl = p / .60 * nL, i = p > .605 ? nL : r.top > innerHeight * .4 ? -1 : Math.floor(pl), dentro = pl - i;
      if (i !== activa) { activa = i; lin.forEach(function (x, j) { x.className = j === i ? "va" : j < i ? "fue" : "sig"; }); sec.dataset.fase = i < nL ? "letra" : "late"; }
      if (i >= 0 && i < nL) { var ws = lin[i].children, m = ws.length; for (var j = 0; j < m; j++) { var o = Math.max(0, Math.min(1, dentro * 1.75 * m - j)); if (ws[j]._o !== o) { ws[j]._o = o; ws[j].style.setProperty("--c", o.toFixed(3)); } } }
      if (manten || solo) llena = Math.min(1, llena + dt / 3.6); else if (llena < 1) llena = Math.max(0, llena - dt * .5);
      var jp = suave(.58, .72, p), fp = Math.max(suave(.86, .95, p), llena >= 1 ? 1 : 0); if (llena >= 1 && solo) solo = false;
      junta += (jp - junta) * Math.min(1, dt * 5); forma += (fp - forma) * Math.min(1, dt * 2.6); alba += (fp - alba) * Math.min(1, dt * 1.4);
      var bpm = manten || solo ? 128 : 84; fase += dt * bpm / 60; if (fase >= 1) { fase %= 1; if ((manten || solo) && llena < 1) pum(); } var b = function (x, c0, an) { x = (x - c0) / an; return x < 0 ? 0 : x * Math.exp(1 - x); }; lat = Math.min(1, b(fase, 0, .07) + .55 * b(fase, .24, .06)) * (.55 + .45 * (manten || solo ? 1 : llena));
      sec.style.setProperty("--lleno", llena.toFixed(3)); var hecho = forma > .75; if (hecho !== sec.classList.contains("hola")) { sec.classList.toggle("hola", hecho); if (hecho) { manten = false; desdeC = T; } }
      if (hecho && !camb && T - desdeC > 3.4) { turno = (turno + 1) % SALUDOS.length; actual = letras(SALUDOS[turno]); pon(bB, actual); camb = .001; } if (camb) { camb += dt / 1.5; if (camb >= 1) { pon(bA, actual); camb = 0; desdeC = T; } }
      g.viewport(0, 0, c.width, c.height); g.disable(g.BLEND); g.useProgram(F.p); g.uniform2f(F.u.esc, asp, 1); g.uniform1f(F.u.junta, junta); g.uniform1f(F.u.forma, forma); g.uniform1f(F.u.lat, lat); g.uniform1f(F.u.alba, alba); g.uniform1f(F.u.t, T % 10); g.drawArrays(g.TRIANGLES, 0, 3);
      g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE); g.useProgram(P.p); var u = P.u; g.uniform2f(u.esc, asp, 1); g.uniform1f(u.t, T); g.uniform1f(u.junta, junta); g.uniform1f(u.forma, forma); g.uniform1f(u.cam, camb); g.uniform1f(u.lat, lat); g.uniform1f(u.px, dpr * (movil ? 1.05 : 1.3)); g.uniform1f(u.sube, p * 2.2); g.bindVertexArray(vao); g.drawArrays(g.POINTS, 0, cuantos);
    }
    var ver = new IntersectionObserver(function (e) { visible = e[0].isIntersecting; antes = 0; if (visible && !pid) pid = requestAnimationFrame(cuadro); if (!visible) { manten = false; } }); ver.observe(sec); addEventListener("resize", mide);
    return function () { viva = false; ver.disconnect(); removeEventListener("resize", mide); if (ac) ac.close(); var x = g.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); };
  }

  /* ================= El amanecer ================= */
  var CIELO = "in vec2 v;out vec4 o;uniform vec2 esc;uniform float t,sol,hz,ciudad;"
    + "float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}"
    + "float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}"
    + "vec3 cielo(vec2 p,vec2 s,bool nub){float y=max(p.y,0.);float d=length((p-s)*vec2(.8,1.));vec3 c=mix(vec3(1.,.72,.50),vec3(.98,.66,.68),smoothstep(0.,.26,y));c=mix(c,vec3(.80,.70,.90),smoothstep(.16,.62,y));c=mix(c,vec3(.55,.65,.93),smoothstep(.5,1.35,y));"
    + "float ba=smoothstep(-.12,.30,sol);c=mix(c*vec3(.44,.34,.60),c,ba);c+=vec3(1.,.62,.32)*exp(-d*2.6)*.42*(.4+ba*.6);c+=vec3(1.,.85,.6)*exp(-d*d*16.)*.34;"
    + "if(nub){vec2 q=vec2(p.x*1.05,y*3.4/(.45+y*.8));q.x+=t*.008;float w=fb(q*1.3+vec2(t*.004,0.));float f=fb(q*vec2(1.1,2.1)+w*1.5+2.);float m=smoothstep(.47,.80,f)*smoothstep(.10,.32,y);float lu=clamp(fb(q*vec2(1.1,2.1)+w*1.5+2.+normalize(s-p+1e-3)*.13)-f,-.2,.2);vec3 so=mix(vec3(.72,.50,.70),vec3(.80,.74,.92),smoothstep(.2,1.,y)),lz=mix(vec3(1.10,.70,.52),vec3(1.05,.93,.95),smoothstep(.2,1.1,y));vec3 nc=mix(so,lz,smoothstep(.07,-.09,lu));nc=mix(nc*vec3(.5,.4,.62),nc,ba);nc+=vec3(1.,.6,.3)*exp(-d*3.2)*.30;c=mix(c,nc,m*.78);}return c;}"
    + "float cres(float x,float s,float e){float a=.5,r=0.;for(int i=0;i<6;i++){r+=a*(1.-abs(n(vec2(x*s,e))*2.-1.));s*=2.05;e+=9.;a*=.5;}return r;}"
    + "float pico(float x,float c,float w){float d=abs(x-c)/w;d=sqrt(d*d+.012)+.05*(n(vec2(x*17.,c))-.5)+.03*(n(vec2(x*43.,c+3.))-.5);return exp(-d*1.75)-.05*d;}"
    + "float copa(float x,float f){float c=floor(x),r=0.;for(int i=-1;i<2;i++){float q=c+float(i),a=h(vec2(q,f+3.)),b=h(vec2(q+7.,f));float w=.55+.35*a,d=(x-q-.5-(b-.5)*.5)/w;r=max(r,sqrt(max(0.,1.-d*d))*w*(.55+.6*b));}return r+.09*n(vec2(x*7.,f))+.05*n(vec2(x*17.,f));}"
    + "float hojas(vec2 p){p+=.16*vec2(n(p*4.3),n(p*4.3+9.));vec2 c=floor(p),u=vec2(0.);float m=9.;for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 q=c+vec2(i,j),r=p-q-vec2(h(q),h(q+31.7));float d=dot(r,r);if(d<m){m=d;u=r;}}return clamp(.42+u.y*.75-m*.55+.30*(n(p*6.)-.5)+.22*(n(p*13.)-.5),0.,1.);}"
    + "void main(){vec2 p=vec2((v.x*2.-1.)*esc.x,(v.y-hz)*2.);float an=max(esc.x,.62);vec2 s=vec2(0.,sol);vec3 c;"
    + "float d=length(p-s),R=.30*min(1.,esc.x*1.25+.2);"
    + "if(p.y>=0.||ciudad>.5){c=cielo(vec2(p.x,max(p.y,0.)),s,true);float di=smoothstep(R,R-.022,d);vec3 dc=mix(vec3(1.,.70,.46),vec3(1.,.975,.86),smoothstep(-R*.9,R*.5,p.y-s.y));c=min(c,vec3(1.02,.93,.84));c+=vec3(1.,.80,.55)*exp(-max(d-R,0.)*6.)*.30*(1.-di);c=mix(c,dc*vec3(1.22,1.20,1.16),di);}"
    + "if(ciudad<.5&&p.y<0.){float z=1./(-p.y+.012);vec2 w=vec2(p.x*z*.9,z*1.5);float f1=fb(w*vec2(.9,1.4)+vec2(t*.12,t*.5)),f2=n(w*vec2(3.2,6.)+vec2(-t*.4,t*1.3));float ol=(f1-.5)*1.5+(f2-.5)*.5;vec2 rf=vec2(p.x+ol*.10*(-p.y+.12),-p.y*1.05+abs(ol)*.16);vec3 re=cielo(rf,s,false);float pr=smoothstep(0.,-.72,p.y);vec3 ho=mix(vec3(.24,.20,.50),vec3(.075,.050,.215),smoothstep(0.,-.55,p.y));c=mix(re*vec3(.80,.72,.86),ho,mix(.22,.93,pow(pr,.55)));"
    + "float es=abs(p.x-s.x)/(.17+(-p.y)*.55);float br=smoothstep(.52,.86,n(w*vec2(2.2,7.)+vec2(t*.5,t*1.9))*.6+f1*.55)*exp(-es*es*1.5);c+=vec3(1.,.68,.42)*br*(1.1-pr*.55)*smoothstep(-.12,.2,sol);c=mix(c,vec3(1.,.80,.62),exp(p.y*60.)*.35);}"
    + "else if(ciudad>.5&&ciudad<1.5){for(int i=0;i<5;i++){float f=float(i),k=f/4.;float x=p.x/an;float al;if(i==0){al=.13+.34*pico(x,.56,.27)+.21*max(pico(x,-.45,.34),max(pico(x,-.63,.24)*.84,pico(x,-.27,.24)*.80))+(cres(p.x,2.4,3.)-.6)*.07;}else al=mix(.13,-.44,k)+(cres(p.x+f*3.7,mix(1.4,2.6,k),f*5.)-.55)*mix(.13,.17,k);float dd=al-p.y;float m=smoothstep(0.,.0045,dd);vec3 lej=mix(vec3(.72,.50,.68),vec3(.96,.66,.60),exp(-abs(p.x-s.x)*2.));vec3 ce=mix(vec3(.105,.065,.265),lej,pow(1.-k,1.7)*.86);if(i==0){float nv=smoothstep(.115,.0,al-p.y)*smoothstep(.27,.40,p.y+.05*(n(p*22.)-.5)*2.);ce=mix(ce,vec3(1.,.84,.82),nv*.75*smoothstep(-.1,.2,sol));}ce*=.93+.16*fb(vec2(p.x*9.+p.y*5.+f*4.,p.y*3.5));ce=mix(ce,mix(lej,vec3(1.,.78,.66),.4),smoothstep(.02,.30,dd)*(1.-k)*.62*(1.-smoothstep(.3,.6,dd)*.4));c=mix(c,ce,m);}}"
    + "else if(ciudad>1.5){for(int i=0;i<6;i++){float f=float(i),k=f/5.;float e=mix(30.,5.5,pow(k,.8));float al=mix(.012,-.50,pow(k,1.25))+(n(vec2(p.x*mix(2.2,1.3,k)+f*7.,f))-.5)*mix(.012,.07,k)+copa(p.x*e+f*5.3,f)/e*.75;float dd=al-p.y;float m=smoothstep(0.,mix(.003,.006,k),dd);if(m<=0.)continue;vec3 lej=mix(vec3(.60,.42,.62),vec3(.98,.66,.54),exp(-abs(p.x-s.x)*1.8));vec3 ce=mix(vec3(.085,.055,.215),lej,pow(1.-k,1.6)*.80);"
    + "float hj=hojas(vec2(p.x+f*.37,p.y*1.5)*e*1.15);ce*=mix(.90,1.08,hj);ce+=vec3(1.,.62,.42)*hj*hj*exp(-dd*e*.55)*mix(.26,.07,k)*(.35+.65*exp(-abs(p.x-s.x)*1.5));float ne=smoothstep(.0,.10,dd)*(1.-k)*(.30+.55*fb(vec2(p.x*1.6+t*.02+f,p.y*5.+f*3.)));ce=mix(ce,mix(lej,vec3(1.,.82,.74),.5),ne);c=mix(c,ce,m);}}"
    + "c=c/(1.+max(c-.92,0.)*.55);c+=(h(gl_FragCoord.xy*.71+fract(t))-.5)/140.;o=vec4(c,1.);}";
  function pintor(c) { var g = gl(c, { alpha: false, antialias: false, preserveDrawingBuffer: false }); if (!g) return null; var p = prog(g, "out vec2 v;void main(){v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,0.,1.);}", CIELO); g.useProgram(p.p); return { g: g, pinta: function (o) { g.viewport(0, 0, c.width, c.height); g.uniform2f(p.u.esc, c.width / c.height, 1); g.uniform1f(p.u.t, o.t); g.uniform1f(p.u.sol, o.sol); g.uniform1f(p.u.hz, o.hz); g.uniform1f(p.u.ciudad, o.ciudad); g.drawArrays(g.TRIANGLES, 0, 3); } }; }
  var CI = { cun: 0, mex: 1, mid: 2 };
  /* Imagen fija para la postal */
  window.MIRACLE_CIELO = function (w, h, ciudad, sol, hz) { try { var c = d.createElement("canvas"); c.width = w; c.height = h; var p = pintor(c); if (!p) return null; p.pinta({ t: 40, sol: sol, hz: hz, ciudad: CI[ciudad] }); var k = d.createElement("canvas"); k.width = w; k.height = h; k.getContext("2d").drawImage(c, 0, 0); var x = p.g.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); return k; } catch (e) { return null; } };
  function amanecer(sec) {
    var c = sec.querySelector("canvas"), p, viva = true, visible = false, pid = 0, esc = innerWidth < 861 ? .62 : .6, antes = 0, T = 30, lento = 0, s = -.2, ult = 0;
    try { p = pintor(c); } catch (e) { console.warn("amanecer", e.message); } if (!p) return function () {};
    sec.classList.add("vivo"); var W, A, hz = .35; var mide = function () { W = c.clientWidth; A = c.clientHeight; var q = Math.min(devicePixelRatio || 1, 2) * esc; c.width = Math.max(2, W * q); c.height = Math.max(2, A * q); hz = parseFloat(getComputedStyle(sec).getPropertyValue("--h")) / 100 || .35; }; mide();
    function cuadro(h) {
      pid = 0; if (!viva || !visible) return; pid = quieto ? 0 : requestAnimationFrame(cuadro); if (!quieto && h - ult < 30) return; var dt = Math.min(.1, (h - (antes || h)) / 1000); antes = h; ult = h; T += dt; if (dt > .055) { if (++lento === 20) { lento = 0; if (esc > .3) { esc *= .65; mide(); } else if (dt > .09) { viva = false; sec.classList.remove("vivo"); return; } } } else if (lento) lento--;
      var r = sec.getBoundingClientRect(), a = suave(.75, -.02, r.top / innerHeight), meta = -.30 + a * .56; s = quieto ? .26 : s + (meta - s) * Math.min(1, dt * 5); p.pinta({ t: T, sol: s, hz: hz, ciudad: CI[sec.dataset.ciudad] || 0 });
    }
    var ver = new IntersectionObserver(function (e) { visible = e[0].isIntersecting; antes = 0; if (visible && !pid) pid = requestAnimationFrame(cuadro); }); ver.observe(sec); var cam = function () { mide(); if (quieto) requestAnimationFrame(cuadro); }; addEventListener("resize", cam);
    var mo = new MutationObserver(function () { if (quieto) requestAnimationFrame(cuadro); }); mo.observe(sec, { attributes: true, attributeFilter: ["data-ciudad"] });
    return function () { viva = false; ver.disconnect(); mo.disconnect(); removeEventListener("resize", cam); var x = p.g.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); };
  }

  /* Se crean al acercarse y se rehacen al cambiar de idioma */
  var quita = [], ojo;
  function arranca() {
    quita.forEach(function (f) { f(); }); quita = []; if (ojo) ojo.disconnect();
    ojo = new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting) return; ojo.unobserve(e.target); quita.push(e.target.id === "waiting" ? espera(e.target) : amanecer(e.target)); }); }, { rootMargin: "120% 0px" });
    ["waiting", "sunrise"].forEach(function (id) { var x = d.getElementById(id); if (!x) return; if (id === "waiting" && !quieto && window.WebGL2RenderingContext) x.classList.add("activa"); ojo.observe(x); }); // el alto se aparta desde el inicio: nada brinca
  }
  arranca(); var ancla = location.hash.length > 1 && d.getElementById(decodeURIComponent(location.hash.slice(1))); if (ancla) ancla.scrollIntoView({ behavior: "instant" }); addEventListener("miracle:idioma", arranca);
})();
