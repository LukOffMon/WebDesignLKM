# Modela y hornea la comida de Crispy Club. La costra sale de fotos de dominio público (preparar.py, fotos.json).
# Uso: blender -b --python comida.py -- <grupo> <salida.glb> <carpeta de texturas de preparar.py>
# Grupos: pierna | muslo | pechuga | ala | snacks | filete | panarriba | panabajo | verdura | aderezo | bisquet | pure | macarron | crema
# (un proceso por grupo; luego _tools/modelos.sh los une y comprime)
import bpy, bmesh, sys, math, random
from mathutils import Vector, noise, Matrix
import numpy as np

grupo, salida, TEX = (sys.argv[sys.argv.index('--') + 1:] + ['.'])[:3]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
p = bpy.context.preferences.addons['cycles'].preferences
for t in ('OPTIX', 'CUDA', 'NONE'):
    try:
        p.compute_device_type = t; p.get_devices()
        for d in p.devices: d.use = True
        break
    except Exception: pass
sc.cycles.device = 'GPU'; sc.cycles.samples = 8; sc.cycles.use_denoising = False
sc.render.bake.margin = 8
random.seed(7)

def activo(o):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o

def aplica(o):
    activo(o)
    for m in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=m.name)

def bolas(nombre, partes, voxel=.022, suave=6):
    """Une elipsoides (centro, radios, giro z) en un solo cuerpo continuo."""
    bm = bmesh.new()
    for c, r, *g in partes:
        m = Matrix.Translation(c) @ Matrix.Rotation(g[0] if g else 0, 4, 'Y') @ Matrix.Diagonal((*r, 1))
        bmesh.ops.create_icosphere(bm, subdivisions=4, radius=1, matrix=m)
    me = bpy.data.meshes.new(nombre); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(nombre, me); sc.collection.objects.link(o)
    m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = voxel
    m = o.modifiers.new('s', 'SMOOTH'); m.factor = .6; m.iterations = suave
    aplica(o); return o

def lerp(a, b, t):
    t = max(0, min(1, t)); return [a[i] + (b[i] - a[i]) * t for i in range(3)]

def rampa(t, stops):
    for (x0, c0), (x1, c1) in zip(stops, stops[1:]):
        if t <= x1: return lerp(c0, c1, (t - x0) / (x1 - x0))
    return stops[-1][1]

CRUJIENTE = [(0, (.13, .025, .006)), (.3, (.36, .085, .014)), (.55, (.62, .21, .035)), (.8, (.82, .39, .085)), (1, (.95, .62, .22))]
GLASEADO = [(0, (.20, .16, .13)), (.4, (.46, .38, .32)), (.75, (.80, .72, .64)), (1, (1, .96, .9))]

def pinta(o, fn):
    a = o.data.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
    buf = np.ones(len(o.data.vertices) * 4, dtype=np.float32)
    for i, v in enumerate(o.data.vertices): buf[i * 4:i * 4 + 3] = fn(i, v)
    a.data.foreach_set('color', buf)

def costra(o, amp=.085, frec=5.5, colores=CRUJIENTE, semilla=0, mascara=None):
    """Empanizado: hojuelas (voronoi deformado) + grumos + grano fino."""
    me = o.data; off = Vector((semilla * 7.3, semilla * 3.1, 0)); hs = []
    nor = [v.normal.copy() for v in me.vertices]
    for i, v in enumerate(me.vertices):
        q = v.co + off
        w = q + noise.noise_vector(q * 3.2) * .16
        d = noise.voronoi(w * frec)[0]; d2 = noise.voronoi(w * frec * 2.3)[0]
        h = max(0, 1 - d[0] * 1.25) * .62 + max(0, 1 - d2[0] * 1.3) * .27 + noise.fractal(q * 17, 1, 2, 3) * .10
        h += noise.noise(q * 2.1) * .22
        k = mascara(v.co) if mascara else 1
        hs.append((h, k)); v.co += (nor[i] + noise.noise_vector(w * 7) * .35) * (h - .3) * amp * k
    me.update()
    pinta(o, lambda i, v: rampa(.2 + max(0, hs[i][0]) * .98 + noise.noise(v.co * 3 + off) * .09, colores) if hs[i][1] > .5
          else lerp((.86, .72, .52), (.62, .36, .16), hs[i][1] * 2))

def imagen(n):
    im = bpy.data.images.load(f'{TEX}/{n}.png'); im.colorspace_settings.name = 'Non-Color'; a = np.empty(len(im.pixels), np.float32); im.pixels.foreach_get(a)
    a = a.reshape(im.size[1], im.size[0], 4)[::-1, :, :3]; return np.where(a <= .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4)  # fila 0 = arriba, lineal

def lee(a, u, v, repite=False):
    """Muestreo bilineal; u a la derecha, v hacia abajo, en pixeles."""
    h, w = a.shape[:2]
    if repite: u, v = u % w, v % h
    else: u, v = np.clip(u, 0, w - 1.001), np.clip(v, 0, h - 1.001)
    x, y = np.floor(u).astype(int), np.floor(v).astype(int); fx, fy = u - x, v - y; x1, y1 = (x + 1) % w, (y + 1) % h; x, y = x % w, y % h
    if a.ndim == 3: fx, fy = fx[:, None], fy[:, None]
    return a[y, x] * (1 - fx) * (1 - fy) + a[y, x1] * fx * (1 - fy) + a[y1, x] * (1 - fx) * fy + a[y1, x1] * fx * fy

def vertices(o, normales=True):
    n = len(o.data.vertices); c = np.empty(n * 3, np.float32); o.data.vertices.foreach_get('co', c); q = np.empty(n * 3, np.float32); o.data.vertices.foreach_get('normal', q); return c.reshape(-1, 3), q.reshape(-1, 3)

def pon_vertices(o, c): o.data.vertices.foreach_set('co', c.astype(np.float32).ravel()); o.data.update()

def tres_lados(a, c, n, lado):
    """Textura repetida por los tres ejes, mezclada según la normal."""
    w = np.abs(n) ** 5; w /= w.sum(1, keepdims=True) + 1e-9; k = a.shape[0] / lado; e = [(c[:, 1], c[:, 2]), (c[:, 0], c[:, 2]), (c[:, 0], c[:, 1])]; r = 0
    for i, (u, v) in enumerate(e): m = lee(a, (u + i * .37) * k, (-v + i * .21) * k, True); r = r + m * (w[:, i:i + 1] if a.ndim == 3 else w[:, i])
    return r

def pinta_np(o, col):
    a = o.data.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); b = np.ones((len(col), 4), np.float32); b[:, :3] = col; a.data.foreach_set('color', b.ravel())

def empaniza(o, amp, lado=.9, grumo=.05, color=None):
    """Costra de foto sobre cualquier cuerpo."""
    c, n = vertices(o); d = np.load(f'{TEX}/costra.npz')['d']; h = tres_lados(d, c, n, lado)
    g = np.array([noise.noise(Vector(p) * 2.6) + .5 * noise.noise(Vector(p) * 6) for p in c], np.float32); col = tres_lados(imagen('costra'), c, n, lado)
    pon_vertices(o, c + n * (h * amp * 2 + g * grumo)[:, None]); pinta_np(o, color(col, h) if color else col)

def de_foto(nombre, largo, alto, fondo, amp, paso=.0062, color=None):
    """Cuerpo sólido desde silueta + relieve de una foto; abajo y a los lados sigue la costra repetida."""
    z = np.load(f'{TEX}/{nombre}.npz'); H, W = z['m'].shape; N = round(largo / paso); k = W / N; M = round(H / k); yy, xx = np.mgrid[0:M, 0:N]; u, v = xx.ravel() * k, yy.ravel() * k
    m = lee(z['m'].astype(np.float32), u, v) > .5; h = lee(z['h'], u, v) ** 1.25; d = lee(z['d'], u, v); x = (u / W - .5) * largo; y = (.5 - v / H) * largo * H / W
    dv = lee(np.load(f'{TEX}/costra.npz')['d'], x / .6 * 1024, y / .6 * 1024, True); borde = np.clip(h * 3, 0, 1)
    a = np.stack([x, y, h * alto + d * amp * 2 * (.35 + .65 * borde)], 1); b = np.stack([x, y, -h * fondo + dv * amp * borde - .004], 1); T = M * N; I = np.arange(T).reshape(M, N); Q = m.reshape(M, N)
    c = Q[:-1, :-1] & Q[:-1, 1:] & Q[1:, 1:] & Q[1:, :-1]; f = np.stack([I[:-1, :-1][c], I[1:, :-1][c], I[1:, 1:][c], I[:-1, 1:][c]], 1); P = np.pad(c, 1); L = []
    for (dy, dx), (p, q) in {(-1, 0): ((0, 1), (0, 0)), (1, 0): ((1, 0), (1, 1)), (0, -1): ((0, 0), (1, 0)), (0, 1): ((1, 1), (0, 1))}.items():
        r, s_ = np.where(c & ~P[1 + dy:P.shape[0] - 1 + dy, 1 + dx:P.shape[1] - 1 + dx]); i, j = I[r + p[0], s_ + p[1]], I[r + q[0], s_ + q[1]]; L.append(np.stack([i, j, j + T, i + T], 1))
    F = np.concatenate([f, f[:, ::-1] + T, *L]); me = bpy.data.meshes.new(nombre); V = np.concatenate([a, b]); us = np.unique(F); mp = np.zeros(2 * T, int); mp[us] = np.arange(len(us)); me.from_pydata(V[us].tolist(), [], mp[F].tolist()); me.update()
    o = bpy.data.objects.new(nombre + '_hi', me); sc.collection.objects.link(o); activo(o); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT')
    remalla(o, .0075, 2); c, n = vertices(o); w = np.clip((n[:, 2] - .30) / .40, 0, 1); pon_vertices(o, c + n * ((1 - w) * tres_lados(np.load(f'{TEX}/costra.npz')['d'], c, n, .6) * amp * 2.2)[:, None]); lados = w[:, None]; im = imagen(nombre); t = lee(im, (c[:, 0] / largo + .5) * W, (.5 - c[:, 1] * W / (H * largo)) * H); q = tres_lados(imagen('costra'), c, n, .6); w = lados
    col = t * w + q * (1 - w); pinta_np(o, color(col, None) if color else col); return o

def glaseado(c, h):
    """Claro y oscuro de la costra sin su color: el tono lo pone la salsa."""
    l = c.mean(1); l = np.clip((l - np.percentile(l, 3)) / (np.percentile(l, 97) - np.percentile(l, 3)), 0, 1)[:, None] ** .8; return np.array([.26, .20, .16]) * (1 - l) + np.array([1, .93, .84]) * l

def dorado(c, h=None): return np.clip((c / .25) ** 1.12 * .235, .01, 1) * np.array([1.0, .90, 1.0]) + np.array([.0, .004, .006])

def rellena(im, normal, hueco, mk={}):
    """Tapa los puntos que el horneado no alcanzó con el color de alrededor."""
    n = im.size[0]; a = np.empty(n * n * 4, np.float32); im.pixels.foreach_get(a); a = a.reshape(n, n, 4); c = a[..., :3]; i = np.arange(n) * (len(mk['m']) if normal else n) // n; ok = mk['m'][i][:, i] & (c.sum(2) > .9) if normal else (c.max(2) > hueco); mk['m'] = ok; w = ok.astype(np.float32); q = c * w[..., None]
    for _ in range(60):
        if ok.all(): break
        W = sum(np.roll(w, d, e) for d, e in ((1, 0), (-1, 0), (1, 1), (-1, 1))); Q = sum(np.roll(q, d, e) for d, e in ((1, 0), (-1, 0), (1, 1), (-1, 1))); nu = ~ok & (W > 0); q[nu] = Q[nu] / W[nu][:, None]; w[nu] = 1; ok = ok | nu
    q[~ok] = (.5, .5, 1) if normal else c[c.max(2) > hueco].mean(0); a[..., :3] = q; a[..., 3] = 1; im.pixels.foreach_set(a.ravel()); im.update()

def hornea(alto, caras, res, rough=.62, ao=.8, extr=.05, liso=9, hueco=.045):
    """Copia ligera + textura de color (con oclusión) y normales."""
    activo(alto); bpy.ops.object.duplicate(); bajo = bpy.context.object
    bajo.name = alto.name.replace('_hi', '')
    if liso: q = bajo.modifiers.new('s', 'SMOOTH'); q.factor = .5; q.iterations = liso  # lo fino va en la textura de normales, no en la malla
    d = bajo.modifiers.new('d', 'DECIMATE'); d.ratio = min(1, caras / len(bajo.data.polygons)); aplica(bajo)
    for a in list(bajo.data.color_attributes): bajo.data.color_attributes.remove(a)
    bpy.ops.object.shade_smooth()
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=.008); bpy.ops.object.mode_set(mode='OBJECT')
    # material alto: emite color de vértice por oclusión
    m = bpy.data.materials.new('hi'); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; n.clear()
    out = n.new('ShaderNodeOutputMaterial'); em = n.new('ShaderNodeEmission'); vc = n.new('ShaderNodeVertexColor'); vc.layer_name = 'Col'
    aon = n.new('ShaderNodeAmbientOcclusion'); aon.inputs['Distance'].default_value = .16; aon.samples = 8
    mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = ao
    l.new(vc.outputs[0], mx.inputs[6]); l.new(aon.outputs['Color'], mx.inputs[7]); l.new(mx.outputs[2], em.inputs[0]); l.new(em.outputs[0], out.inputs[0])
    alto.data.materials.clear(); alto.data.materials.append(m)
    # material bajo
    b = bpy.data.materials.new(bajo.name); b.use_nodes = True; n, l = b.node_tree.nodes, b.node_tree.links
    bs = next(x for x in n if x.type == 'BSDF_PRINCIPLED'); bs.inputs['Roughness'].default_value = rough
    bajo.data.materials.clear(); bajo.data.materials.append(b); tx = {}
    for k in ('EMIT', 'NORMAL'):
        q = res * 3 // 4 if k == 'NORMAL' and res > 800 else res; im = bpy.data.images.new(bajo.name + '_' + k, q, q); 
        if k == 'NORMAL': im.colorspace_settings.name = 'Non-Color'
        t = n.new('ShaderNodeTexImage'); t.image = im; tx[k] = t
    bpy.ops.object.select_all(action='DESELECT'); alto.select_set(True); bajo.select_set(True); bpy.context.view_layer.objects.active = bajo
    for k, t in tx.items():
        n.active = t
        bpy.ops.object.bake(type=k, use_selected_to_active=True, cage_extrusion=extr, max_ray_distance=extr * 2.4)
        rellena(t.image, k == 'NORMAL', hueco); t.image.pack()
    l.new(tx['EMIT'].outputs[0], bs.inputs['Base Color'])
    nm = n.new('ShaderNodeNormalMap'); l.new(tx['NORMAL'].outputs[0], nm.inputs['Color']); l.new(nm.outputs[0], bs.inputs['Normal'])
    bpy.data.objects.remove(alto); return bajo

def torno(nombre, perfil, seg=160):
    P = [perfil[0], *perfil, perfil[-1]]; perfil = [tuple(.5 * (2 * b[i] + (c[i] - a[i]) * t + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t * t + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * t ** 3) for i in (0, 1)) for a, b, c, d in zip(P, P[1:], P[2:], P[3:]) for t in (0, .2, .4, .6, .8)] + [perfil[-1]]; perfil = [(max(0, x), z) for x, z in perfil]
    bm = bmesh.new(); vs = [bm.verts.new((r, 0, z)) for r, z in perfil]
    es = [bm.edges.new(x) for x in zip(vs, vs[1:])]
    bmesh.ops.spin(bm, geom=vs + es, cent=(0, 0, 0), axis=(0, 0, 1), angle=math.tau, steps=seg)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.0005); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(nombre); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(nombre, me); sc.collection.objects.link(o); return o

def remalla(o, voxel, suave=2):
    m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = voxel
    m = o.modifiers.new('s', 'SMOOTH'); m.factor = .5; m.iterations = suave; aplica(o); return o

if grupo == 'pierna': hornea(de_foto('pierna', 1.72, .44, .32, .028, color=dorado), 3400, 1024, .5, .4, .07, 7)
if grupo == 'muslo': hornea(de_foto('muslo', 1.5, .40, .22, .030, color=dorado), 3400, 1024, .5, .4, .07, 7)
if grupo == 'pechuga': hornea(de_foto('pechuga', 1.62, .46, .24, .030, color=dorado), 3400, 1024, .5, .4, .07, 7)
if grupo == 'ala': hornea(de_foto('ala', 1.22, .27, .16, .024, color=dorado), 3000, 1024, .5, .4, .07, 7)
if grupo == 'filete':
    pt = [((0, 0, 0), (.98, .94, .17))]
    for k in range(34):
        a = k * 2.4 + random.uniform(-.2, .2); q = random.uniform(.12, .30); r0 = random.uniform(.80, 1.10) - q * .3; pt.append(((r0 * math.cos(a), r0 * math.sin(a), random.uniform(-.06, .05)), (q * 1.1, q, q * .72)))
    c = bolas('filete_hi', pt, .009, 3); empaniza(c, .034, .95, .05, dorado); hornea(c, 4200, 1024, .5, .35, .10, 14, .2)
if grupo in ('panarriba', 'panabajo'):
    # brioche como el del menú: domo alto, barniz oscuro arriba, dorado a los lados y claro en la orilla
    def pan(nombre, perfil, arriba):
        o = remalla(torno(nombre, perfil), .012, 5); c, n = vertices(o); g = np.array([noise.noise(Vector(p) * 1.7) * .030 + noise.noise(Vector((p[0] * 5, p[1] * 5, p[2] * 9))) * .006 + noise.fractal(Vector(p) * 24, 1, 2, 3) * .0016 for p in c], np.float32); pon_vertices(o, c + n * g[:, None])
        c, n = vertices(o); z = c[:, 2]; m = np.array([noise.noise(Vector(p) * 3.1) * .55 + noise.fractal(Vector(p) * 13, 1, 2, 3) * .20 for p in c], np.float32); fino = np.array([noise.fractal(Vector(p) * 34, 1, 2, 2) for p in c], np.float32)
        t = np.clip((z / (.66 if arriba else .42)) * 1.05 + m * .22, 0, 1); xs = [0, .16, .42, .75, 1]; cs = np.array([(.80, .50, .20), (.66, .31, .075), (.47, .155, .026), (.31, .070, .012), (.25, .050, .009)]) if arriba else np.array([(.36, .10, .018), (.50, .19, .035), (.68, .36, .10), (.82, .55, .24), (.86, .62, .30)])
        col = np.stack([np.interp(t, xs, cs[:, k]) for k in range(3)], 1) * (1 + fino * .10)[:, None]
        corte = np.clip(((-n[:, 2] if arriba else n[:, 2]) - .7) / .2, 0, 1)[:, None]; miga = np.clip(.5 + fino * .7 + m * .5, 0, 1)[:, None]; miga = np.array([.90, .69, .37]) * miga + np.array([.62, .30, .085]) * (1 - miga)
        pinta_np(o, np.clip(col * (1 - corte) + miga * corte, 0, 1)); return hornea(o, 1600, 768, .3, .15, .05, 6, .2 if arriba else .42)
    if grupo == 'panarriba': pan('pan_arriba_hi', [(0, .0), (.90, 0), (1.0, .03), (1.07, .12), (1.085, .24), (1.03, .42), (.88, .60), (.62, .735), (.32, .80), (0, .82)], True)
    if grupo == 'panabajo': pan('pan_abajo_hi', [(0, 0), (.88, 0), (1.0, .05), (1.05, .15), (1.03, .27), (.97, .315), (0, .32)], False)
if grupo == 'verdura':
    # col y lechuga rallada: tiras acanaladas que se enciman y asoman por la orilla
    bm = bmesh.new(); cl = bm.loops.layers.color.new('Col')
    for k in range(360):
        a = random.uniform(0, math.tau); r = 1.10 * math.sqrt(random.uniform(0, 1)); L = random.uniform(.28, .62); w = random.uniform(.030, .062); fuera = r > .8
        g = a + math.pi / 2 + random.uniform(-.9, .9) if fuera else random.uniform(0, math.tau); z = random.uniform(0, .17) * (1.15 - .4 * r); cx, cy = r * math.cos(a), r * math.sin(a); t0 = random.random()
        c0, c1 = ((.80, .86, .52), (.95, .96, .82)) if t0 < .42 else ((.30, .52, .06), (.62, .78, .20)) if t0 < .80 else ((.90, .74, .16), (.98, .88, .42))
        prev = None; f = random.uniform(4, 9); ph = random.uniform(0, 6); cur0 = random.uniform(-.9, .9)
        for s in range(9):
            t = s / 8 - .5; q = g + cur0 * t; x = cx + math.cos(q) * t * L; y = cy + math.sin(q) * t * L; rr = math.hypot(x, y); zz = z + math.sin(t * f + ph) * .055 - max(0, rr - .98) * .75; an = w * (1 - .55 * (2 * abs(t)) ** 4)
            nx, ny = -math.sin(q) * an, math.cos(q) * an; tw = .55 * math.sin(t * f * 1.1 + ph) * an; canal = an * .5
            fila = (bm.verts.new((x + nx, y + ny, zz + tw + canal)), bm.verts.new((x, y, zz)), bm.verts.new((x - nx, y - ny, zz - tw + canal)))
            if prev:
                for h in (0, 1):
                    fa = bm.faces.new((prev[h], prev[h + 1], fila[h + 1], fila[h])); fa.smooth = True
                    for lo in fa.loops: lo[cl] = (*lerp(c0, c1, (1 if lo.vert in (prev[1], fila[1]) else .25) * .8 + .2 * random.random()), 1)
            prev = fila
    me = bpy.data.meshes.new('verdura'); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('verdura', me); sc.collection.objects.link(o)
if grupo == 'aderezo':
    # salsa: mancha delgada de orilla irregular con escurrimientos desiguales
    pt = [((0, 0, 0), (.80, .76, .05))] + [((random.uniform(.5, .74) * math.cos(a), random.uniform(.5, .74) * math.sin(a), 0), (random.uniform(.2, .36), random.uniform(.2, .36), .05)) for a in [k * .7 for k in range(9)]]
    for a, g, largo in ((.35, .15, .40), (.95, .11, .16), (1.75, .17, .30), (2.75, .12, .46), (3.35, .16, .14), (4.15, .18, .36), (4.75, .12, .20), (5.6, .15, .48)):
        for j in range(18):
            t = j / 17; r = .72 + .33 * min(1, t * 2.6); gr = g * (1.35 - .85 * min(1, t * 2) + (.18 if t > .86 else 0)); pt.append(((r * math.cos(a), r * math.sin(a), .01 - largo * max(0, t - .3) / .7), (gr * .8, gr * .8, .05)))
    o = bolas('aderezo_hi', pt, .014, 7); pinta(o, lambda i, v: lerp((.42, .10, .012), (.72, .27, .05), .5 + noise.noise(v.co * 2.4) * .8)); hornea(o, 2000, 512, .14, .25)

if grupo == 'snacks':
    a = bolas('boneless1_hi', [((0, 0, 0), (.29, .24, .19)), ((.19, .10, .03), (.17, .15, .15)), ((-.17, -.07, 0), (.18, .18, .15)), ((.05, -.17, .02), (.15, .12, .12))], .0055, 3)
    empaniza(a, .017, .62, .035, glaseado); hornea(a, 1500, 512, .24, .6)
    a = bolas('boneless2_hi', [((0, 0, 0), (.31, .19, .18)), ((.24, -.06, .04), (.15, .16, .14)), ((-.22, .07, 0), (.17, .14, .16)), ((-.02, .14, .05), (.16, .10, .11))], .0055, 3)
    empaniza(a, .017, .62, .035, glaseado); hornea(a, 1500, 512, .24, .6)
    hornea(de_foto('pierna', .84, .20, .16, .014, .004, glaseado), 1500, 512, .2, .5).name = 'alita1'
    a = bolas('alita2_hi', [((0, 0, 0), (.36, .14, .10)), ((-.29, .04, 0), (.15, .16, .12)), ((.29, .05, .01), (.14, .15, .11)), ((0, .09, .01), (.26, .09, .09)), ((0, -.08, 0), (.25, .07, .08))], .0055, 3)
    empaniza(a, .016, .5, .034, glaseado); hornea(a, 1500, 512, .2, .6)

if grupo == 'bisquet':
    # bisquet hojaldrado
    o = remalla(torno('bisquet_hi', [(0, 0), (.42, 0), (.46, .05), (.44, .12), (.48, .18), (.45, .25), (.47, .32), (.42, .40), (.2, .43), (0, .42)]), .012, 1)
    for v in o.data.vertices:
        lado = 1 - abs(v.normal.z); q = v.co
        v.co += v.normal * (noise.fractal(Vector((q.x * 2.4, q.y * 2.4, q.z * 17)), 1, 2, 3) * .040 * lado + noise.noise(q * 4.4) * .045 + noise.fractal(q * 11, 1, 2, 4) * .020)
    o.data.update(); remalla(o, .010, 2)
    pinta(o, lambda i, v: rampa(max(0, v.normal.z) * .85 + max(0, noise.noise(v.co * 5)) * .5 + max(0, v.co.z - .3) * .5, [(0, (.90, .70, .38)), (.35, (.86, .54, .20)), (.8, (.66, .27, .06)), (1.2, (.42, .13, .02))])); hornea(o, 1900, 512, .7, .45, .08, 14, .47)
if grupo == 'pure':
    # puré con gravy
    o = bolas('pure_hi', [((0, 0, -.06), (.5, .5, .22)), ((.12, .05, .1), (.3, .28, .16)), ((-.16, -.08, .08), (.27, .26, .15)), ((0, .02, .2), (.16, .15, .1))], .013, 4)
    for v in o.data.vertices: v.co += v.normal * (noise.fractal(v.co * 6, 1, 2, 3) * .028)
    o.data.update()
    def pc(i, v):
        g = v.co.z * 3.0 + noise.noise(v.co * 4.2) * .55 - .42
        return lerp((.93, .84, .62), (.34, .10, .02), (g - .0) * 14)
    pinta(o, pc); hornea(o, 1500, 512, .3, .35, .05, 6, .42)
if grupo == 'macarron':
    # macarrón: coditos con aderezo, chícharo y zanahoria
    bm = bmesh.new(); cl = bm.loops.layers.color.new('Col')
    def tubo(M, col, arco=2.6, R=.075, r=.037, n=9, k=10):
        an = []
        for i in range(n):
            a = arco * i / (n - 1); c = Vector((R * math.cos(a), R * math.sin(a), 0)); u = c.normalized()
            an.append([bm.verts.new(M @ (c + (u * math.cos(b) + Vector((0, 0, 1)) * math.sin(b)) * r)) for b in [math.tau * j / k for j in range(k)]])
        for A, B in zip(an, an[1:]):
            for j in range(k):
                f = bm.faces.new((A[j], A[(j + 1) % k], B[(j + 1) % k], B[j])); f.smooth = True
                for lo in f.loops: lo[cl] = (*col, 1)
        for A in (an[0], an[-1]):
            f = bm.faces.new(A)
            for lo in f.loops: lo[cl] = (*[x * .45 for x in col], 1)
    for i in range(105):
        a = random.uniform(0, math.tau); r = .43 * math.sqrt(random.random()); z = .20 * (1 - (r / .46) ** 2) + random.uniform(-.05, .03)
        M = Matrix.Translation((r * math.cos(a), r * math.sin(a), z)) @ noise.random_unit_vector().to_track_quat('Z', 'Y').to_matrix().to_4x4()
        if i % 6 == 5:
            c = (.18, .42, .05) if i % 12 == 5 else (.90, .30, .03)
            res = bmesh.ops.create_icosphere(bm, subdivisions=1, radius=.036, matrix=M @ Matrix.Translation((0, 0, .05)))
            for v in res['verts']:
                for f in v.link_faces:
                    f.smooth = True
                    for lo in f.loops: lo[cl] = (*c, 1)
        else: tubo(M, lerp((.95, .82, .52), (.96, .90, .70), random.random()))
    me = bpy.data.meshes.new('macarron'); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('macarron', me); sc.collection.objects.link(o)
if grupo == 'crema':
    # crema batida con duya de estrella: un cordón estriado que sube en espiral
    n, k = 420, 56; V = []; F = []
    for i in range(n):
        t = i / (n - 1); a = t * math.tau * 3.15; R = .30 * (1 - t) ** .8; g = .165 * (1 - t) ** .55 * (.55 + .45 * min(1, t * 14)) + .006; c = Vector((R * math.cos(a), R * math.sin(a), .02 + t * .60 + .05 * t ** 6)); fu = Vector((math.cos(a), math.sin(a), 0)); up = Vector((0, 0, 1))
        for j in range(k): b = j / k * math.tau; q = g * (1.12 - .34 * abs(math.cos(b * 3.5 + t * 16)) ** 2.2); V.append(c + fu * math.cos(b) * q + up * math.sin(b) * q)
        if i: F += [((i - 1) * k + j, (i - 1) * k + (j + 1) % k, i * k + (j + 1) % k, i * k + j) for j in range(k)]
    F += [tuple(range(k))[::-1], tuple(range((n - 1) * k, n * k))]; me = bpy.data.meshes.new('crema'); me.from_pydata(V, [], F); o = bpy.data.objects.new('crema_hi', me); sc.collection.objects.link(o)
    base = bolas('b', [((0, 0, 0), (.43, .43, .10)), ((0, 0, .2), (.22, .22, .24)), ((0, 0, .45), (.07, .07, .12))], .02, 1); activo(o); base.select_set(True); bpy.ops.object.join(); remalla(o, .0085, 1)
    pinta(o, lambda i, v: (.94, .90, .80)); hornea(o, 2600, 512, .42, .3, .05, 3, .72)

# una malla por objeto, Z arriba -> glTF Y arriba
for o in sc.objects:
    if not o.data.materials:
        m = bpy.data.materials.new(o.name); m.use_nodes = True; n = m.node_tree.nodes
        b = next(x for x in n if x.type == 'BSDF_PRINCIPLED'); b.inputs['Roughness'].default_value = .5
        v = n.new('ShaderNodeVertexColor'); v.layer_name = 'Col'; m.node_tree.links.new(v.outputs[0], b.inputs['Base Color']); m.use_backface_culling = False
        o.data.materials.append(m)
bpy.ops.export_scene.gltf(filepath=salida, export_format='GLB', export_image_format='WEBP', export_image_quality=66)
print('LISTO', grupo, [(o.name, len(o.data.polygons)) for o in sc.objects])
