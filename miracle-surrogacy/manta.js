/* La mantita: la pantalla empieza cubierta por la manta «Miracle Baby», que respira, y se jala para entrar.
   Tela simulada (Verlet) y pintada con WebGL2. Si el equipo no puede, el sitio abre sin ella. Sin dependencias. */
(function () {
  "use strict";
  var d = document, H = d.documentElement, caja = d.getElementById("manta"); if (!caja) return;
  var fuera = function () { H.classList.remove("manta"); H.classList.add("destapa"); caja.remove(); d.querySelectorAll("#page>:not(.top)").forEach(function (x) { x.inert = false; }); dispatchEvent(new Event("miracle:abierto")); };
  if (!H.classList.contains("manta")) { caja.remove(); return; }
  var lienzo = caja.querySelector("canvas"), g = lienzo.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: "high-performance" });
  if (!g) return fuera();
  var RAIZ = caja.dataset.raiz || "", boton = caja.querySelector(".manta__abre"), titulo = caja.querySelector("h2");
  var es = function () { return H.lang.slice(0, 2) === "es"; };

  var EN = [titulo.textContent, boton.textContent], pon = function () { titulo.textContent = es() ? titulo.dataset.es : EN[0]; boton.textContent = es() ? boton.dataset.es : EN[1]; caja.lang = H.lang; d.querySelectorAll("#page>:not(.top)").forEach(function (x) { x.inert = true; }); }; pon();

  /* ---------- Programas ---------- */
  function prog(v, f) {
    var p = g.createProgram(); [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]].forEach(function (x) { var s = g.createShader(x[0]); g.shaderSource(s, "#version 300 es\nprecision highp float;\n" + x[1]); g.compileShader(s); if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(s)); g.attachShader(p, s); });
    ["pos", "nor", "uv"].forEach(function (n, i) { g.bindAttribLocation(p, i, n); }); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw Error(g.getProgramInfoLog(p));
    var u = {}; for (var i = 0, n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i < n; i++) { var a = g.getActiveUniform(p, i).name; u[a] = g.getUniformLocation(p, a); } return { p: p, u: u };
  }
  var CUADRO = "out vec2 v;void main(){v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,0.,1.);}";
  var RUIDO = "float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.;a*=.5;}return s;}";
  var arrugas, tela, sombra;
  try {
    /* Pliegues finos: se calculan una vez y quedan en una textura (normal en rg, altura en b) */
    arrugas = prog(CUADRO, RUIDO + "in vec2 v;out vec4 o;uniform float asp;uniform vec2 c;"
      + "float cresta(vec2 p,float k){float x=n(p)*2.-1.;return pow(1.-sqrt(x*x+.006),k);}"
      + "float alto(vec2 u){vec2 p=(u*2.-1.)*vec2(asp,1.)*1.14;vec2 q=p-c;q=mat2(.9,.42,-.42,.9)*q;float r=length(q*vec2(1.,1.25)),a=atan(q.y,q.x);"
      + "vec2 w=vec2(fb(p*1.3+3.),fb(p*1.3+19.))-.5;float lejos=smoothstep(.3,.95,r);"
      + "vec2 dir=vec2(cos(a),sin(a));float ra=cresta(dir*2.1+w*1.1+vec2(r*.35,0.),2.6)*lejos*exp(-r*.35);"
      + "float su=cresta(mat2(.8,.6,-.6,.8)*p*vec2(.85,2.1)+w*1.7,3.2);"
      + "float en=cresta(mat2(.7,-.7,.7,.7)*q*vec2(1.2,3.4)+w*1.6+4.,2.4)*(1.-smoothstep(.15,.75,r));"
      + "return ra*.62+su*.34*(.35+lejos*.65)+en*.3+cresta(mat2(.5,.86,-.86,.5)*p*vec2(2.1,4.6)+w*2.6+9.,2.2)*.085+cresta(mat2(.95,-.3,.3,.95)*p*vec2(4.2,2.3)+w*3.+31.,2.)*.06+fb(p*7.+w*2.)*.05+fb(p*2.)*.13;}"
      + "void main(){float e=1./900.,a=alto(v);float x=alto(v+vec2(e/asp,0.))-a,y=alto(v+vec2(0.,e))-a;vec3 m=normalize(vec3(-x,-y,e*2.*1.14/.105));o=vec4(m.xy*.5+.5,clamp(a*.7,0.,1.),1.);}");
    /* Altura de la tela vista desde arriba: sirve para la sombra sobre la foto y sobre ella misma */
    sombra = prog("in vec3 pos;uniform vec2 cam;out float z;void main(){z=pos.z;gl_Position=vec4(pos.x*cam.y/cam.x,pos.y*cam.y,(cam.y-pos.z)*.9-1.,cam.y-pos.z);}", "in float z;out vec4 o;void main(){o=vec4(clamp(z*.6+.2,0.,1.),1.,0.,1.);}");
    tela = prog("in vec3 pos;in vec3 nor;in vec2 uv;uniform vec2 cam;out vec3 N,P;out vec2 v,s;void main(){N=nor;P=pos;v=uv;vec4 q=vec4(pos.x*cam.y/cam.x,pos.y*cam.y,(cam.y-pos.z)*.9-1.,cam.y-pos.z);s=q.xy/q.w*.5+.5;gl_Position=q;}",
      RUIDO + "in vec3 N,P;in vec2 v,s;out vec4 o;uniform sampler2D dib,arr,som,letra,halo;uniform vec2 cam;uniform float paso,tint,arrN;"
      + "void main(){vec2 r=vec2(v.x*.5/cam.x,v.y*.5)/1.14+.5;vec4 A=texture(arr,r);vec3 a=vec3(A.xy*2.-1.,0.)*arrN;vec3 m=normalize(N);bool rev=!gl_FrontFacing;if(rev){m=-m;a=-a;}"
      + "vec2 cr=(v/vec2(cam.x,1.))*.5+.5;float L=0.,F=0.;vec2 px=1./vec2(textureSize(letra,0));if(cr.x>0.&&cr.x<1.&&cr.y>0.&&cr.y<1.){L=texture(letra,cr).a;F=texture(halo,cr).a;vec2 b=vec2(texture(letra,cr+vec2(px.x*1.5,0)).a-texture(letra,cr-vec2(px.x*1.5,0)).a,texture(letra,cr+vec2(0,px.y*1.5)).a-texture(letra,cr-vec2(0,px.y*1.5)).a);if(!rev)a.xy-=b*.55*tint;}"
      + "vec2 hil=v*430.;vec2 fw=fwidth(hil);float vis=1.-smoothstep(.25,.6,max(fw.x,fw.y));float te=(sin(hil.x*3.1416)*sin(hil.y*3.1416))*vis;"
      + "m=normalize(m+a+vec3(cos(hil.x*3.1416),cos(hil.y*3.1416),0.)*.03*vis);"
      + "vec3 l=normalize(vec3(-.62,.55,.56)),V=normalize(vec3(0.,0.,cam.y)-P);float df=dot(m,l),w=clamp(df*.62+.38,0.,1.);"
      + "vec3 luz=mix(vec3(.60,.585,.71),vec3(1.07,1.055,1.035),smoothstep(-.02,.74,w));luz+=vec3(.13,.05,.05)*clamp(-m.y*.6+.1,0.,1.);"
      + "luz*=mix(.80,1.04,smoothstep(.12,.55,A.z));"
      + "float zq=P.z*.6+.2,oc=0.;for(int i=0;i<10;i++){float f=float(i);vec2 k=vec2(cos(f*2.4),sin(f*2.4))*sqrt(f+.5)*.0075;float t=texture(som,s+k*vec2(1./cam.x,1.)*2.+vec2(-.012/cam.x,.012)).r;oc+=smoothstep(.05,.22,t-zq);}luz*=1.-oc*.045;"
      + "vec4 T=texture(dib,v*vec2(.92,-.92)*paso);float ta=T.a*(1.-F*tint);vec3 col=vec3(1.,.993,.996);"
      + "if(rev){ta=texture(dib,v*vec2(.92,-.92)*paso).a*.17;luz*=.95;}col=mix(col,T.rgb*vec3(.98,.95,1.)+.03,ta*.86);"
      + "float hi=.90+.16*sin((v.x-v.y)*620.)*(1.-smoothstep(.5,1.4,fwidth((v.x-v.y)*620.)/3.));if(!rev)col=mix(col,vec3(.17,.135,.47)*hi,L*tint);"
      + "float br=pow(1.-max(dot(m,V),0.),3.);col=col*luz*(1.+te*.03)+vec3(.9,.86,1.)*br*.10;o=vec4(col,1.);}");
    var suelo = prog(CUADRO, "in vec2 v;out vec4 o;uniform sampler2D som;uniform float asp,op;void main(){float s=0.;for(int i=0;i<22;i++){float f=float(i);vec2 k=vec2(cos(f*2.4),sin(f*2.4))*sqrt((f+.5)/22.)*.075;vec4 t=texture(som,v+k*vec2(1./asp,1.)+vec2(-.03/asp,.035));s+=t.g*(.5+t.r);}o=vec4(vec3(.09,.05,.2),1.)*min(s/22.*.62,.62)*op;}");
  } catch (e) { console.warn("manta", e.message); return fuera(); }

  /* ---------- Texturas ---------- */
  function tex(uni, w, h, datos, op) {
    var t = g.createTexture(); op = op || {}; g.activeTexture(g.TEXTURE0 + uni); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, !!op.gira);
    if (datos) g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, datos); else g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, null);
    var c = op.repite ? g.REPEAT : g.CLAMP_TO_EDGE; g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, c); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, c); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR);
    if (op.mapas) { g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); var x = g.getExtension("EXT_texture_filter_anisotropic"); if (x) g.texParameterf(g.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, 4); } else g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR);
    return t;
  }
  function marco(t) { var f = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); return f; }
  // unidades: 0 dibujo, 1 arrugas, 2 sombra, 3 letra, 4 halo

  /* ---------- Tela ---------- */
  var D = 3.6, asp, W, A, dpr, nx, ny, N, x, y, z, ox, oy, oz, rx, ry, rz, uvs, malla, enl, nEnl, vao, bPos, bNor, nor, nInd, datos, fSom, sw = 1, sh = 1, centro, escala = 1;
  function mide() {
    W = innerWidth; A = innerHeight; dpr = Math.min(devicePixelRatio || 1, W < 861 ? 2 : 1.75) * escala; lienzo.width = Math.round(W * dpr); lienzo.height = Math.round(A * dpr); asp = W / A;
  }
  var bulto = function (px, py) { // alguien dormido debajo: cabeza y cuerpo envuelto, en diagonal
    var a = px - centro[0], b = py - centro[1], c = .9, s = .43, u = a * c + b * s, v = -a * s + b * c, q = function (t) { t = Math.max(0, 1 - t); return t * t * (3 - 2 * t); };
    var cuerpo = q(Math.hypot((u + .13) / .86, v / .50)), cabeza = q(Math.hypot((u - .42) / .40, (v - .02) / .38)); return .30 * cuerpo + .27 * cabeza;
  };
  function arma() {
    mide(); centro = asp > 1 ? [asp * -.33, -.18] : [0, .16];
    var alto = 2 * 1.14, ancho = alto * asp, paso = asp > 1 ? alto / 46 : ancho / 36; nx = Math.round(ancho / paso) + 1; ny = Math.round(alto / paso) + 1; N = nx * ny;
    x = new Float32Array(N); y = x.slice(); z = x.slice(); rx = x.slice(); ry = x.slice(); rz = x.slice(); uvs = new Float32Array(N * 2); nor = new Float32Array(N * 3); datos = new Float32Array(N * 3); var i, j, k, e = [], ind = [];
    for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) { k = j * nx + i; rx[k] = -ancho / 2 + ancho * i / (nx - 1); ry[k] = -alto / 2 + alto * j / (ny - 1); rz[k] = bulto(rx[k], ry[k]) + .02 * Math.sin(rx[k] * 5 + ry[k] * 3) * Math.sin(ry[k] * 4 - rx[k]); uvs[k * 2] = rx[k]; uvs[k * 2 + 1] = ry[k]; if (i < nx - 1 && j < ny - 1) ind.push(k, k + 1, k + nx, k + 1, k + nx + 1, k + nx); }
    x.set(rx); y.set(ry); z.set(rz); ox = x.slice(); oy = y.slice(); oz = z.slice();
    var une = function (a, b, f) { e.push(a, b, Math.hypot(rx[a] - rx[b], ry[a] - ry[b], rz[a] - rz[b]), f); };
    for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) { k = j * nx + i; if (i < nx - 1) une(k, k + 1, .5); if (j < ny - 1) une(k, k + nx, .5); if (i < nx - 1 && j < ny - 1) { une(k, k + nx + 1, .22); une(k + 1, k + nx, .22); } if (i < nx - 3) une(k, k + 3, .06); if (j < ny - 3) une(k, k + 3 * nx, .06); }
    enl = new Float32Array(e); nEnl = e.length; nInd = ind.length;
    vao = g.createVertexArray(); g.bindVertexArray(vao);
    var bf = function (l, n, dat, uso) { var b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, dat, uso); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, n, g.FLOAT, false, 0, 0); return b; };
    bPos = bf(0, 3, datos, g.DYNAMIC_DRAW); bNor = bf(1, 3, nor, g.DYNAMIC_DRAW); bf(2, 2, uvs, g.STATIC_DRAW); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint16Array(ind), g.STATIC_DRAW); g.bindVertexArray(null);
    /* pliegues finos */
    var m = asp > 1 ? [1536, 1024] : [768, 1536], t = tex(1, m[0], m[1]), f = marco(t); g.viewport(0, 0, m[0], m[1]); g.disable(g.DEPTH_TEST); g.useProgram(arrugas.p); g.uniform1f(arrugas.u.asp, asp); g.uniform2f(arrugas.u.c, centro[0], centro[1]); g.drawArrays(g.TRIANGLES, 0, 3); g.deleteFramebuffer(f);
    sw = Math.round(W / 3); sh = Math.round(A / 3); t = tex(2, sw, sh); fSom = marco(t); var rb = g.createRenderbuffer(); g.bindRenderbuffer(g.RENDERBUFFER, rb); g.renderbufferStorage(g.RENDERBUFFER, g.DEPTH_COMPONENT16, sw, sh); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, rb); g.bindFramebuffer(g.FRAMEBUFFER, null);
    borda();
  }

  /* El título va bordado en la tela, así que se arruga y se va con ella */
  function borda() {
    var k = d.createElement("canvas"), c = k.getContext("2d"), q = Math.min(dpr, 2), r = titulo.getBoundingClientRect(), e = getComputedStyle(titulo), tam = parseFloat(e.fontSize), alto = parseFloat(e.lineHeight);
    k.width = Math.round(W * q); k.height = Math.round(A * q); c.scale(q, q); c.font = "360 " + tam + "px Newsreader"; try { c.letterSpacing = e.letterSpacing; } catch (x) {} c.textAlign = "center"; c.textBaseline = "alphabetic";
    var lin = [], pal = titulo.textContent.trim().split(/\s+/), l = ""; pal.forEach(function (w) { var s = l ? l + " " + w : w; if (l && c.measureText(s).width > r.width + 1) { lin.push(l); l = w; } else l = s; }); lin.push(l);
    if (lin.length > 1 && c.measureText(lin[lin.length - 1]).width < r.width * .4) { var u = lin[lin.length - 2].split(" "); if (u.length > 2) { lin[lin.length - 1] = u.pop() + " " + lin[lin.length - 1]; lin[lin.length - 2] = u.join(" "); } }
    lin.forEach(function (s, i) { c.fillText(s, r.left + r.width / 2, r.top + alto * (i + .5) + tam * .27); }); tex(3, 0, 0, k, { gira: 1 });
    var hk = d.createElement("canvas"), hc = hk.getContext("2d"); hk.width = Math.round(W / 14); hk.height = Math.round(A / 14); hc.scale(1 / 14, 1 / 14); hc.lineJoin = "round"; hc.lineCap = "round"; hc.font = c.font; try { hc.letterSpacing = c.letterSpacing; } catch (x) {} hc.textAlign = "center";
    [[tam * 1.05, .4], [tam * .7, .7], [tam * .4, 1]].forEach(function (p) { hc.globalAlpha = p[1]; hc.lineWidth = p[0]; lin.forEach(function (s, i) { hc.strokeText(s, r.left + r.width / 2, r.top + alto * (i + .5) + tam * .27); }); }); tex(4, 0, 0, hk, { gira: 1 });
  }

  /* ---------- Movimiento ---------- */
  var mano = null, vuela = 0, desde = 0, dirX, dirY, presos = [], toque = { x: 9, y: 9, f: 0 };
  var mundo = function (e) { return [(e.clientX / W * 2 - 1) * asp, 1 - e.clientY / A * 2]; };
  function agarra(px, py, radio) { presos = []; for (var k = 0; k < N; k++) { var q = Math.hypot(x[k] - px, y[k] - py); if (q < radio) presos.push([k, x[k] - px, y[k] - py, 1 - q / radio * .6]); } }
  function paso(T) {
    var k, i, br = 1 + .075 * Math.sin(T * 2.5) + .02 * Math.sin(T * 5.1), tira = mano ? Math.min(1, Math.hypot(mano.x - mano.x0, mano.y - mano.y0) * .9) : 0, roce = vuela ? .985 : .90;
    for (k = 0; k < N; k++) {
      var vx = (x[k] - ox[k]) * roce, vy = (y[k] - oy[k]) * roce, vz = (z[k] - oz[k]) * roce; ox[k] = x[k]; oy[k] = y[k]; oz[k] = z[k]; x[k] += vx; y[k] += vy; z[k] += vz;
      if (!vuela) { var c = 1; if (mano) { var q = Math.hypot(rx[k] - mano.x0, ry[k] - mano.y0); c = 1 - Math.min(1, tira * 1.5) * Math.exp(-q * q / (.12 + tira * 2.2)); c = Math.max(.02, c); }
        var h = rz[k] * br; if (toque.f) { var a = x[k] - toque.x, b = y[k] - toque.y; h -= toque.f * .10 * Math.exp(-(a * a + b * b) * 22); } c *= .085; x[k] += (rx[k] - x[k]) * c; y[k] += (ry[k] - y[k]) * c; z[k] += (h - z[k]) * c; }
      else { z[k] += (.0010 * Math.sin(x[k] * 4 + T * 7) + .0006 * Math.sin(y[k] * 7 - T * 9)); if (z[k] < 0) z[k] = 0; if (z[k] > 1.5) z[k] = 1.5; }
    }
    if (mano || vuela) presos.forEach(function (p) { var k = p[0], f = p[3] * (vuela ? .9 : .5); x[k] += (mano.x + p[1] - x[k]) * f; y[k] += (mano.y + p[2] - y[k]) * f; z[k] += (mano.z - z[k]) * f; });
    var ve = vuela ? 9 : 5; for (i = 0; i < ve; i++) for (k = 0; k < nEnl; k += 4) { var a = enl[k], b = enl[k + 1], X = x[b] - x[a], Y = y[b] - y[a], Z = z[b] - z[a], l = Math.sqrt(X * X + Y * Y + Z * Z) || 1e-6, f = (l - enl[k + 2]) / l * enl[k + 3]; X *= f; Y *= f; Z *= f; x[a] += X; y[a] += Y; z[a] += Z; x[b] -= X; y[b] -= Y; z[b] -= Z; }
  }
  function normales() {
    for (var j = 0, k = 0; j < ny; j++) for (var i = 0; i < nx; i++, k++) {
      var a = i ? k - 1 : k, b = i < nx - 1 ? k + 1 : k, c = j ? k - nx : k, e = j < ny - 1 ? k + nx : k, ux = x[b] - x[a], uy = y[b] - y[a], uz = z[b] - z[a], vx = x[e] - x[c], vy = y[e] - y[c], vz = z[e] - z[c], X = uy * vz - uz * vy, Y = uz * vx - ux * vz, Z = ux * vy - uy * vx, l = Math.hypot(X, Y, Z) || 1;
      nor[k * 3] = X / l; nor[k * 3 + 1] = Y / l; nor[k * 3 + 2] = Z / l; datos[k * 3] = x[k]; datos[k * 3 + 1] = y[k]; datos[k * 3 + 2] = z[k];
    }
  }
  function pinta(op) {
    normales(); g.bindVertexArray(vao); g.bindBuffer(g.ARRAY_BUFFER, bPos); g.bufferSubData(g.ARRAY_BUFFER, 0, datos); g.bindBuffer(g.ARRAY_BUFFER, bNor); g.bufferSubData(g.ARRAY_BUFFER, 0, nor); g.disable(g.BLEND); g.enable(g.DEPTH_TEST);
    g.bindFramebuffer(g.FRAMEBUFFER, fSom); g.viewport(0, 0, sw, sh); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); g.useProgram(sombra.p); g.uniform2f(sombra.u.cam, asp, D); g.drawElements(g.TRIANGLES, nInd, g.UNSIGNED_SHORT, 0);
    g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, lienzo.width, lienzo.height); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
    if (vuela || mano) { g.disable(g.DEPTH_TEST); g.useProgram(suelo.p); g.uniform1i(suelo.u.som, 2); g.uniform1f(suelo.u.asp, asp); g.uniform1f(suelo.u.op, op); g.drawArrays(g.TRIANGLES, 0, 3); g.enable(g.DEPTH_TEST); }
    var u = tela.u; g.useProgram(tela.p); g.uniform2f(u.cam, asp, D); g.uniform1i(u.dib, 0); g.uniform1i(u.arr, 1); g.uniform1i(u.som, 2); g.uniform1i(u.letra, 3); g.uniform1i(u.halo, 4); g.uniform1f(u.paso, asp > 1 ? .92 : 1.08); g.uniform1f(u.tint, 1); g.uniform1f(u.arrN, 1); g.drawElements(g.TRIANGLES, nInd, g.UNSIGNED_SHORT, 0);
  }

  var viva = true, suma = 0, antes = 0, resto = 0, tiempo = 0, lentos = 0, cuadros = 0;
  function cuadro(h) {
    if (!viva) return; requestAnimationFrame(cuadro); var real = Math.min(.25, (h - (antes || h)) / 1000), dt = Math.min(.05, real); antes = h; tiempo += dt; resto += dt;
    if (!vuela && cuadros < 14 && (suma += real) > 2.2) { viva = false; return fuera(); } // sin tarjeta gráfica: mejor entrar directo
    if (!vuela && ++cuadros > 20 && cuadros < 90 && dt > .028 && ++lentos === 25 && escala > .6) { escala = .6; mide(); } // equipo justo: menos resolución, misma tela
    if (vuela) { vuela += real; var p = vuela / DURA, e = p * p * (1.5 - .5 * p); mano.x = desde[0] + dirX * e * LEJOS; mano.y = desde[1] + dirY * e * LEJOS; mano.z = .35 + .55 * Math.min(1, p * 3); if (p > .16 && !caja.classList.contains("va")) { caja.classList.add("va"); H.classList.add("destapa"); } if (vuela > DURA + .25) { viva = false; var x = g.getExtension("WEBGL_lose_context"); fuera(); if (x) x.loseContext(); return; } }
    var n = 0; while (resto > 1 / 60 && n++ < 3) { paso(tiempo); resto -= 1 / 60; } if (n > 3) resto = 0; pinta(vuela ? Math.max(0, Math.min(1, (DURA + .2 - vuela) * 4)) : 1);
  }
  var DURA = 1.75, LEJOS = 6;
  function abre(px, py, dx, dy) {
    if (vuela) return; if (!N) { viva = false; return fuera(); } var l = Math.hypot(dx, dy) || 1; dirX = dx / l; dirY = dy / l; LEJOS = 3.2 + 2 * Math.hypot(asp, 1);
    if (!mano) { mano = { x: px, y: py, x0: px, y0: py, z: .3 }; agarra(px, py, .3); } desde = [mano.x, mano.y]; vuela = 1e-4; toque.f = 0; caja.classList.add("abre");
  }
  var sola = function () { abre(asp * .92, -.9, -asp * .95, 1.05); };

  setTimeout(function invita() { if (!viva || vuela) return; if (!mano) { var px = asp * .93, py = -.93, t0 = performance.now(), yo = mano = { x: px, y: py, x0: px, y0: py, z: .2 }; agarra(px, py, .16); (function va() { if (mano !== yo || vuela) return; var q = (performance.now() - t0) / 1500; if (q >= 1) { mano = null; return; } var f = Math.sin(q * Math.PI) * Math.min(.34, asp * .5); mano.x = px - f; mano.y = py + f; mano.z = .1 + f; requestAnimationFrame(va); })(); } setTimeout(invita, 6000); }, 3200);
  caja.addEventListener("pointerdown", function (e) { if (!N || vuela || e.target.closest("button")) return; var p = mundo(e); mano = { x: p[0], y: p[1], x0: p[0], y0: p[1], z: .22, t: performance.now() }; toque.f = 0; agarra(p[0], p[1], .2); try { caja.setPointerCapture(e.pointerId); } catch (x) {} caja.classList.add("jala"); });
  caja.addEventListener("pointermove", function (e) { if (!N || vuela) return; var p = mundo(e); if (mano) { mano.x = p[0]; mano.y = p[1]; mano.z = .22 + Math.min(.45, Math.hypot(p[0] - mano.x0, p[1] - mano.y0) * .6); if (Math.hypot(p[0] - mano.x0, p[1] - mano.y0) > Math.min(.75, asp * .8)) abre(0, 0, p[0] - mano.x0, p[1] - mano.y0); } else { toque.x = p[0]; toque.y = p[1]; toque.f = e.pointerType === "mouse" ? 1 : 0; } });
  var suelta = function () { if (vuela || !mano) return; var a = mano.x - mano.x0, b = mano.y - mano.y0, l = Math.hypot(a, b), v = l / Math.max(60, performance.now() - mano.t) * 1000; caja.classList.remove("jala"); if (l > .3 || (l > .1 && v > .9)) abre(0, 0, a, b); else mano = null; };
  caja.addEventListener("pointerup", suelta); caja.addEventListener("pointercancel", suelta); caja.addEventListener("pointerleave", function () { toque.f = 0; });
  boton.addEventListener("click", sola); caja.addEventListener("wheel", function (e) { e.preventDefault(); if (Math.abs(e.deltaY) > 4) sola(); }, { passive: false });
  addEventListener("keydown", function (e) { if (viva && !vuela && /^(Escape|ArrowDown|PageDown)$/.test(e.key)) sola(); });
  lienzo.addEventListener("webglcontextlost", function (e) { e.preventDefault(); if (viva) { viva = false; fuera(); } });
  var re; addEventListener("resize", function () { if (!viva || vuela) return; clearTimeout(re); re = setTimeout(function () { if (viva && !vuela && (innerWidth !== W || Math.abs(innerHeight - A) > 120)) { mano = null; arma(); } }, 180); });
  new MutationObserver(function () { if (viva && !vuela) setTimeout(function () { pon(); borda(); }, 60); }).observe(H, { attributes: true, attributeFilter: ["lang"] });

  var img = new Image(); img.src = RAIZ + "img/cloth.webp";
  Promise.all([img.decode(), d.fonts.load("360 80px Newsreader")]).then(function () { if (!H.classList.contains("manta")) return; tex(0, 0, 0, img, { repite: 1, mapas: 1 }); arma(); caja.classList.add("lista"); H.classList.add("manta-lista"); requestAnimationFrame(cuadro); }).catch(function (e) { console.warn("manta", e); fuera(); });
  window.MIRACLE_MANTA = { abre: sola };
})();
