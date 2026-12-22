# Modela y hornea la comida de Crispy Club (todo original, por código).
# Uso: blender -b --python comida.py -- <grupo> <salida.glb>
# Grupos: pierna | muslo | pechuga | snacks | filete | panarriba | panabajo | verdura | aderezo | bisquet | pure | macarron | crema
# (un proceso por grupo; luego _tools/modelos.sh los une y comprime)
import bpy, bmesh, sys, math, random
from mathutils import Vector, noise, Matrix
import numpy as np

grupo, salida = sys.argv[sys.argv.index('--') + 1:][:2]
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

def mat_bake(o, img_c, img_n):
    m = bpy.data.materials.new(o.name); m.use_nodes = True; return m

def hornea(alto, caras, res, rough=.62, ao=.8, extr=.05):
    """Copia ligera + textura de color (con oclusión) y normales."""
    activo(alto); bpy.ops.object.duplicate(); bajo = bpy.context.object
    bajo.name = alto.name.replace('_hi', '')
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
        im = bpy.data.images.new(bajo.name + '_' + k, res, res); 
        if k == 'NORMAL': im.colorspace_settings.name = 'Non-Color'
        t = n.new('ShaderNodeTexImage'); t.image = im; tx[k] = t
    bpy.ops.object.select_all(action='DESELECT'); alto.select_set(True); bajo.select_set(True); bpy.context.view_layer.objects.active = bajo
    for k, t in tx.items():
        n.active = t
        bpy.ops.object.bake(type=k, use_selected_to_active=True, cage_extrusion=extr, max_ray_distance=extr * 2.4)
        t.image.pack()
    l.new(tx['EMIT'].outputs[0], bs.inputs['Base Color'])
    nm = n.new('ShaderNodeNormalMap'); l.new(tx['NORMAL'].outputs[0], nm.inputs['Color']); l.new(nm.outputs[0], bs.inputs['Normal'])
    bpy.data.objects.remove(alto); return bajo

def torno(nombre, perfil, seg=160):
    bm = bmesh.new(); vs = [bm.verts.new((r, 0, z)) for r, z in perfil]
    es = [bm.edges.new(x) for x in zip(vs, vs[1:])]
    bmesh.ops.spin(bm, geom=vs + es, cent=(0, 0, 0), axis=(0, 0, 1), angle=math.tau, steps=seg)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.0005); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(nombre); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(nombre, me); sc.collection.objects.link(o); return o

def remalla(o, voxel, suave=2):
    m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = voxel
    m = o.modifiers.new('s', 'SMOOTH'); m.factor = .5; m.iterations = suave; aplica(o); return o

if grupo == 'pierna':
    a = bolas('pierna_hi', [((-.22, 0, 0), (.42, .36, .36)), ((.05, .02, .02), (.36, .29, .29)), ((.36, 0, .02), (.24, .18, .18)), ((.62, 0, .02), (.24, .105, .105)), ((.86, 0, .02), (.12, .1, .1)), ((.92, .06, .03), (.08, .07, .07))], .013)
    costra(a, .13, 5.2, semilla=1, mascara=lambda c: max(0, min(1, (.80 - c.x) / .08))); hornea(a, 5200, 1024)
if grupo == 'muslo':
    b = bolas('muslo_hi', [((0, 0, 0), (.52, .42, .25)), ((.30, .14, .05), (.34, .30, .24)), ((-.30, -.10, .04), (.32, .34, .25)), ((.05, -.24, .02), (.30, .22, .2))], .013)
    costra(b, .14, 4.8, semilla=2); hornea(b, 5200, 1024)
if grupo == 'pechuga':
    c = bolas('pechuga_hi', [((0, 0, 0), (.58, .34, .28)), ((-.32, .05, .06), (.32, .36, .29)), ((.44, -.04, 0), (.28, .22, .19)), ((.1, .16, .1), (.34, .26, .22))], .013)
    costra(c, .14, 5.2, semilla=3); hornea(c, 5200, 1024)

if grupo == 'filete':
    c = bolas('filete_hi', [((0, 0, 0), (.95, .9, .17)), ((.5, .3, 0), (.5, .48, .16)), ((-.52, -.28, .01), (.52, .5, .16)), ((-.3, .52, 0), (.45, .42, .15)), ((.35, -.55, 0), (.45, .4, .15))], .021)
    costra(c, .15, 4.6, semilla=5); hornea(c, 5600, 1024)
if grupo in ('panarriba', 'panabajo'):
    def pan(nombre, perfil, miga):
        o = remalla(torno(nombre, perfil), .024, 4)
        for v in o.data.vertices: v.co += v.normal * (noise.noise(v.co * 2.2) * .022 + noise.fractal(v.co * 12, 1, 2, 3) * .003)
        o.data.update()
        def col(i, v):
            t = v.normal.z if miga < 0 else -v.normal.z
            corteza = rampa(.5 + .5 * abs(v.normal.z) + noise.noise(v.co * 4) * .12, [(0, (.72, .33, .08)), (.55, (.60, .20, .035)), (1, (.40, .10, .016))])
            plano = (v.normal.z < -.8) if miga > 0 else (v.normal.z > .8)
            if plano: return lerp((.93, .72, .40), (.70, .38, .12), .5 + noise.fractal(v.co * 9, 1, 2, 4) * .6)
            return corteza
        pinta(o, col); return hornea(o, 2400, 512, .32, .35)
    if grupo == 'panarriba': pan('pan_arriba_hi', [(0, 0), (.98, 0), (1.06, .07), (1.08, .2), (1.0, .38), (.80, .54), (.5, .65), (.2, .69), (0, .695)], 1)
    if grupo == 'panabajo': pan('pan_abajo_hi', [(0, 0), (.9, 0), (1.02, .06), (1.05, .16), (1.02, .26), (.96, .29), (0, .3)], -1)
if grupo == 'verdura':
    # verdura: tiras rizadas, color por vértice
    bm = bmesh.new(); cl = bm.loops.layers.color.new('Col')
    for k in range(230):
        a = random.uniform(0, math.tau); r = 1.02 * math.sqrt(random.uniform(.05, 1)); L = random.uniform(.25, .55); w = random.uniform(.022, .05)
        g = random.uniform(0, math.tau); z = random.uniform(0, .15); cx, cy = r * math.cos(a), r * math.sin(a)
        c = lerp((.52, .66, .16), (.93, .95, .70), random.random()) if random.random() < .72 else lerp((.22, .42, .05), (.42, .60, .10), random.random())
        prev = None; f = random.uniform(5, 11); ph = random.uniform(0, 6)
        for s in range(9):
            t = s / 8 - .5; x = cx + math.cos(g) * t * L; y = cy + math.sin(g) * t * L
            rr = math.hypot(x, y); zz = z + math.sin(t * f + ph) * .045 - max(0, rr - .92) * .55
            n = Vector((-math.sin(g), math.cos(g), .5 * math.sin(t * f * 1.3))) * w
            cur = (bm.verts.new((x + n.x, y + n.y, zz + n.z)), bm.verts.new((x - n.x, y - n.y, zz - n.z)))
            if prev:
                fa = bm.faces.new((prev[0], prev[1], cur[1], cur[0])); fa.smooth = True
                for lo in fa.loops: lo[cl] = (*c, 1)
            prev = cur
    me = bpy.data.meshes.new('verdura'); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('verdura', me); sc.collection.objects.link(o)
if grupo == 'aderezo':
    # aderezo: disco con escurrimientos
    esc = [(k * .9 + random.uniform(-.25, .25), random.uniform(.16, .27), random.uniform(.12, .42)) for k in range(7)]
    partes = [((0, 0, 0), (1.0, .98, .055))]
    for a, w, h in esc:
        for j in range(13):
            t = j / 12; g = w * (1 - .55 * min(1, t * 2.2) + (.12 if t > .85 else 0)); r = .93 + .09 * min(1, t * 4); partes.append(((r * math.cos(a), r * math.sin(a), -h * t), (g * .6, g * .6, .06)))
    o = bolas('aderezo_hi', partes, .022, 9); pinta(o, lambda i, v: lerp((.80, .24, .03), (.92, .42, .08), .5 + noise.noise(v.co * 2))); hornea(o, 2600, 256, .16, .3)

if grupo == 'snacks':
    a = bolas('boneless1_hi', [((0, 0, 0), (.30, .25, .2)), ((.17, .08, .03), (.19, .17, .16)), ((-.16, -.05, 0), (.19, .2, .16))], .0085)
    costra(a, .075, 6.5, GLASEADO, 8); hornea(a, 2600, 512, .24, .75)
    a = bolas('boneless2_hi', [((0, 0, 0), (.34, .2, .19)), ((.22, -.05, .04), (.17, .18, .15)), ((-.2, .06, 0), (.18, .16, .17))], .0085)
    costra(a, .075, 6.5, GLASEADO, 9); hornea(a, 2600, 512, .24, .75)
    a = bolas('alita1_hi', [((-.25, 0, 0), (.24, .2, .19)), ((0, .01, .01), (.22, .15, .15)), ((.25, 0, .01), (.2, .085, .085)), ((.42, 0, .01), (.08, .08, .075))], .008)
    costra(a, .036, 7, GLASEADO, 10); hornea(a, 2600, 512, .2, .75)
    a = bolas('alita2_hi', [((0, 0, 0), (.38, .15, .11)), ((-.28, .04, 0), (.15, .16, .12)), ((.28, .06, .01), (.15, .15, .11)), ((0, .1, .01), (.26, .09, .09))], .008)
    costra(a, .036, 7, GLASEADO, 11); hornea(a, 2600, 512, .2, .75)

if grupo == 'bisquet':
    # bisquet hojaldrado
    o = remalla(torno('bisquet_hi', [(0, 0), (.42, 0), (.46, .05), (.44, .12), (.48, .18), (.45, .25), (.47, .32), (.42, .40), (.2, .43), (0, .42)]), .012, 1)
    for v in o.data.vertices:
        lado = 1 - abs(v.normal.z); q = v.co
        v.co += v.normal * (noise.fractal(Vector((q.x * 2, q.y * 2, q.z * 13)), 1, 2, 2) * .022 * lado + noise.noise(q * 5) * .03 + noise.fractal(q * 16, 1, 2, 3) * .008)
    o.data.update()
    pinta(o, lambda i, v: rampa(max(0, v.normal.z) * .85 + max(0, noise.noise(v.co * 5)) * .5 + max(0, v.co.z - .3) * .5, [(0, (.90, .70, .38)), (.35, (.86, .54, .20)), (.8, (.66, .27, .06)), (1.2, (.42, .13, .02))])); hornea(o, 3200, 512, .7, .7, .11)
if grupo == 'pure':
    # puré con gravy
    o = bolas('pure_hi', [((0, 0, -.06), (.5, .5, .22)), ((.12, .05, .1), (.3, .28, .16)), ((-.16, -.08, .08), (.27, .26, .15)), ((0, .02, .2), (.16, .15, .1))], .013, 4)
    for v in o.data.vertices: v.co += v.normal * (noise.fractal(v.co * 6, 1, 2, 3) * .028)
    o.data.update()
    def pc(i, v):
        g = v.co.z * 3.0 + noise.noise(v.co * 4.2) * .55 - .42
        return lerp((.93, .84, .62), (.34, .10, .02), (g - .0) * 14)
    pinta(o, pc); hornea(o, 2400, 512, .3, .5)
if grupo == 'macarron':
    # macarrón: coditos con aderezo, chícharo y zanahoria
    bm = bmesh.new(); cl = bm.loops.layers.color.new('Col')
    def tubo(M, col, arco=2.6, R=.075, r=.036, n=8, k=7):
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
    # crema batida para postres
    o = bolas('crema_hi', [((0, 0, 0), (.44, .44, .16)), ((.03, 0, .16), (.33, .33, .14)), ((-.02, .02, .31), (.21, .21, .12)), ((0, 0, .44), (.1, .1, .11)), ((0, 0, .55), (.04, .04, .08))], .013, 2)
    for v in o.data.vertices:
        a = math.atan2(v.co.y, v.co.x); r = math.hypot(v.co.x, v.co.y)
        v.co += v.normal * (math.sin(a * 7 + v.co.z * 13) * .03 * min(1, r / .15) + noise.noise(v.co * 5) * .012)
    o.data.update(); pinta(o, lambda i, v: (.95, .91, .82)); hornea(o, 3200, 512, .38, .55, .11)

# una malla por objeto, Z arriba -> glTF Y arriba
for o in sc.objects:
    if not o.data.materials:
        m = bpy.data.materials.new(o.name); m.use_nodes = True; n = m.node_tree.nodes
        b = next(x for x in n if x.type == 'BSDF_PRINCIPLED'); b.inputs['Roughness'].default_value = .5
        v = n.new('ShaderNodeVertexColor'); v.layer_name = 'Col'; m.node_tree.links.new(v.outputs[0], b.inputs['Base Color']); m.use_backface_culling = False
        o.data.materials.append(m)
bpy.ops.export_scene.gltf(filepath=salida, export_format='GLB', export_image_format='WEBP', export_image_quality=82)
print('LISTO', grupo, [(o.name, len(o.data.polygons)) for o in sc.objects])
