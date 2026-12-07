"""Polysheep felt sheep, built procedurally in Blender (bpy).
Coordinates are written in three.js space (x forward, y up, z right) and converted.
Outputs: polysheep-sheep.glb + preview renders."""
import bpy, math, random, sys, os
from mathutils import Vector

OUT = sys.argv[sys.argv.index('--out') + 1] if '--out' in sys.argv else '/home/claude/sheep3d/out'
RENDER = '--render' in sys.argv
WEB = '--web' in sys.argv
os.makedirs(OUT, exist_ok=True)
random.seed(7)
B = lambda x, y, z: Vector((x, -z, y))  # three (x,y,z) -> blender

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

def mat(name, rgb, rough=.9, sheen=1.0, sheen_rough=.45, emit=None, clearcoat=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    p = m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value = (*rgb, 1)
    p.inputs['Roughness'].default_value = rough
    if 'Sheen Weight' in p.inputs:
        p.inputs['Sheen Weight'].default_value = sheen
        p.inputs['Sheen Roughness'].default_value = sheen_rough
    if clearcoat and 'Coat Weight' in p.inputs:
        p.inputs['Coat Weight'].default_value = clearcoat
    if emit:
        p.inputs['Emission Color'].default_value = (*emit, 1); p.inputs['Emission Strength'].default_value = 1.0
    return m

def srgb(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(((v + .055) / 1.055) ** 2.4 if v > .04045 else v / 12.92 for v in c)

M_WOOL = mat('wool', srgb('#F4F1EA'))
M_FACE = mat('face', srgb('#F3EBDF'), rough=.85, sheen=.5)
M_INNER = mat('ear_inner', srgb('#F0AAB6'), rough=.85, sheen=.4)
M_LEG = mat('legs', srgb('#5E5A64'), rough=.8, sheen=.3)
M_EYE = mat('eyes', srgb('#0B0A0D'), rough=.06, sheen=0, clearcoat=1)
M_SHINE = mat('eye_shine', (1, 1, 1), rough=.2, sheen=0, emit=(1, 1, 1))
M_MOUTH = mat('mouth', srgb('#3A2A2A'), rough=.7, sheen=0)

def empty(name, parent=None, loc=(0, 0, 0)):
    o = bpy.data.objects.new(name, None); scene.collection.objects.link(o)
    o.location = B(*loc) if parent is None else B(*loc)
    if parent: o.parent = parent
    return o

def link_mesh(name, me, parent, m):
    o = bpy.data.objects.new(name, me); scene.collection.objects.link(o); o.parent = parent
    me.materials.append(m)
    for poly in me.polygons: poly.use_smooth = True
    return o

def metaball_mesh(name, balls, res=.045, thr=1.0, noise=.01, decimate=None):
    mb = bpy.data.metaballs.new(name + '_mb'); mb.resolution = res; mb.render_resolution = res; mb.threshold = thr
    for (x, y, z, r) in balls:
        e = mb.elements.new(); e.co = B(x, y, z); e.radius = r
    ob = bpy.data.objects.new(name + '_tmp', mb); scene.collection.objects.link(ob)
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
    bpy.data.objects.remove(ob); bpy.data.metaballs.remove(mb)
    tmp = bpy.data.objects.new(name + '_m', me); scene.collection.objects.link(tmp)
    if noise:
        tex = bpy.data.textures.new(name + '_tex', 'CLOUDS'); tex.noise_scale = .012; tex.noise_depth = 1
        d = tmp.modifiers.new('felt', 'DISPLACE'); d.texture = tex; d.strength = noise; d.mid_level = .5
    if decimate:
        dm = tmp.modifiers.new('dec', 'DECIMATE'); dm.ratio = decimate
    dg = bpy.context.evaluated_depsgraph_get()
    me2 = bpy.data.meshes.new_from_object(tmp.evaluated_get(dg))
    bpy.data.objects.remove(tmp)
    return me2

def puff_mesh(name, balls, seg=18, rings=12, noise=.012):
    import bmesh
    bm = bmesh.new()
    for (x, y, z, r, *sq) in balls:
        g = bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=r)
        sy = sq[0] if sq else .9 + random.random() * .2
        c = B(x, y, z)
        for v in g['verts']: v.co = Vector((v.co.x * (.95 + random.random() * .02), v.co.y, v.co.z * sy)) + c
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    tmp = bpy.data.objects.new(name + '_t', me); scene.collection.objects.link(tmp)
    if not WEB:
        sm = tmp.modifiers.new('sm', 'SUBSURF'); sm.levels = 1
    tex = bpy.data.textures.new(name + '_tex', 'CLOUDS'); tex.noise_scale = .02; tex.noise_depth = 1
    d = tmp.modifiers.new('felt', 'DISPLACE'); d.texture = tex; d.strength = noise; d.mid_level = .5
    dm = tmp.modifiers.new('dec', 'DECIMATE'); dm.ratio = .55 if WEB else .4
    dg = bpy.context.evaluated_depsgraph_get(); me2 = bpy.data.meshes.new_from_object(tmp.evaluated_get(dg)); bpy.data.objects.remove(tmp)
    return me2

def sphere_mesh(name, r, sx=1, sy=1, sz=1, seg=40, rings=28):
    me = bpy.data.meshes.new(name)
    import bmesh
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=r)
    for v in bm.verts:  # scale in three space: x, y(up), z
        v.co = Vector((v.co.x * sx, v.co.y * sz, v.co.z * sy))
    bm.to_mesh(me); bm.free(); return me

def capsule(name, a, b, r, parent, m):
    import bmesh
    A, Bv = B(*a), B(*b); d = Bv - A; L = d.length
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=16, radius1=r, radius2=r, depth=L)
    for s in (-1, 1):
        g = bmesh.ops.create_uvsphere(bm, u_segments=16, v_segments=10, radius=r)
        for v in g['verts']: v.co.z += s * L / 2
    bm.to_mesh(me); bm.free()
    o = link_mesh(name, me, parent, m)
    o.location = (A + Bv) / 2
    o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(d.normalized())
    return o

root = empty('polysheep_sheep')
rig = empty('rig', root)
body = empty('body', rig)

# ---- body wool: core + puffs on an ellipsoid shell
balls = [(0, 1.3, 0, .84, .86)]
N = 84
for i in range(N):
    y = 1 - (i + .5) / N * 1.82; r = math.sqrt(max(0, 1 - y * y)); th = i * 2.39996
    balls.append((math.cos(th) * r * .9, 1.3 + y * .74, math.sin(th) * r * .78, .25 + random.random() * .09))
link_mesh('wool_body', puff_mesh('wool_body', balls), body, M_WOOL)

tail = empty('tail', body, (-1.1, 1.45, 0))
link_mesh('wool_tail', puff_mesh('wool_tail', [(0, 0, 0, .19), (-.12, .1, .08, .14), (-.1, -.06, -.09, .13)], noise=.006), tail, M_WOOL)

# ---- legs
for name, (x, z) in zip(['leg_FL', 'leg_FR', 'leg_BL', 'leg_BR'], [(.48, .36), (.48, -.36), (-.48, .36), (-.48, -.36)]):
    lg = empty(name, rig, (x, .62, z))
    capsule(name + '_mesh', (0, -.12, 0), (0, -.44, 0), .15, lg, M_LEG)

# ---- head (pivot = neck)
neck = empty('neck', rig, (.92, 1.8, 0))
head = empty('head', neck); head.scale = (1.45, 1.45, 1.45)
C = (.22, -.04, 0)
face = link_mesh('face', sphere_mesh('face', .5, .86, 1.0, .9), head, M_FACE); face.location = B(*C)
cap = []
for i in range(44):
    y = 1 - (i + .5) / 44 * 1.5; r = math.sqrt(max(0, 1 - y * y)); th = i * 2.39996
    d = (math.cos(th) * r, y, math.sin(th) * r)
    if d[0] > .35 and d[1] < .38: continue
    if d[1] < -.25: continue
    cap.append((C[0] + d[0] * .44, C[1] + d[1] * .48 + .04, C[2] + d[2] * .43, .15 + random.random() * .05))
cap += [(C[0] + .16, C[1] + .45, 0, .2), (C[0] + .32, C[1] + .38, .15, .16), (C[0] + .32, C[1] + .38, -.15, .16), (C[0] + .38, C[1] + .3, 0, .13)]
link_mesh('wool_cap', puff_mesh('wool_cap', cap, noise=.006), head, M_WOOL)

for sg, side in ((1, 'L'), (-1, 'R')):
    e = empty('eye_' + side, head, (C[0] + .4, C[1] + .02, sg * .165))
    look = empty('look_' + side, e)
    bead = link_mesh('bead_' + side, sphere_mesh('bead_' + side, .055, .7, 1.08, 1, 24, 16), look, M_EYE)
    sh = link_mesh('shine_' + side, sphere_mesh('shine_' + side, .014, 1, 1, 1, 10, 8), look, M_SHINE); sh.location = B(.036, .024, sg * -.012)
    ear = empty('ear_' + side, head, (C[0] - .02, C[1] + .1, sg * .42))
    ear.rotation_mode = 'XYZ'; ear.rotation_euler = (sg * .5, 0, -sg * .15)  # three rot (x=sg*.5, y=-sg*.15) approx
    o = link_mesh('ear_outer_' + side, sphere_mesh('ear_o_' + side, .2, .62, .3, 1.25, 28, 18), ear, M_FACE); o.location = B(0, 0, sg * .2)
    n = link_mesh('ear_inner_' + side, sphere_mesh('ear_i_' + side, .16, .42, .22, 1.05, 24, 16), ear, M_INNER); n.location = B(.06, 0, sg * .22)

fx = C[0] + .43
mouth = empty('mouth', head)
capsule('mouth_a', (fx, C[1] - .11, 0), (fx + .01, C[1] - .19, 0), .011, mouth, M_MOUTH)
capsule('mouth_b', (fx + .01, C[1] - .19, 0), (fx - .005, C[1] - .22, .05), .011, mouth, M_MOUTH)
capsule('mouth_c', (fx + .01, C[1] - .19, 0), (fx - .005, C[1] - .22, -.05), .011, mouth, M_MOUTH)

glb = os.path.join(OUT, 'polysheep-sheep-web.glb' if WEB else 'polysheep-sheep.glb')
kw = dict(export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=7, export_draco_position_quantization=12, export_draco_normal_quantization=8) if WEB else {}
bpy.ops.export_scene.gltf(filepath=glb, export_format='GLB', export_yup=True, export_apply=True, **kw)
if not WEB: bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'polysheep-sheep.blend'))
print('GLB', glb, os.path.getsize(glb))
tris = sum(len(o.data.polygons) for o in scene.objects if o.type == 'MESH')
print('faces', tris)

if RENDER:
    scene.render.engine = 'CYCLES'; scene.cycles.samples = int(os.environ.get('SAMPLES', '48')); scene.cycles.device = 'CPU'
    scene.render.film_transparent = True; scene.render.resolution_x = scene.render.resolution_y = int(os.environ.get('RES', '900'))
    scene.view_settings.view_transform = 'AgX'
    world = bpy.data.worlds.new('w'); scene.world = world; world.use_nodes = True
    world.node_tree.nodes['Background'].inputs['Color'].default_value = (.55, .5, .7, 1); world.node_tree.nodes['Background'].inputs['Strength'].default_value = .6
    def light(name, loc, energy, size, col=(1, 1, 1)):
        ld = bpy.data.lights.new(name, 'AREA'); ld.energy = energy; ld.size = size; ld.color = col
        lo = bpy.data.objects.new(name, ld); scene.collection.objects.link(lo); lo.location = B(*loc)
        lo.rotation_euler = (Vector((0, 0, 0)) - lo.location).to_track_quat('-Z', 'Y').to_euler(); return lo
    light('key', (4, 5, 3), 900, 3, (1, .96, .9)); light('rim', (-4, 4, -3), 700, 3, (.75, .7, 1)); light('fill', (3, 1, -4), 250, 4)
    cam_d = bpy.data.cameras.new('cam'); cam_d.lens = 70; cam = bpy.data.objects.new('cam', cam_d); scene.collection.objects.link(cam); scene.camera = cam
    target = B(.3, 1.35, 0)
    for nm, (x, y, z) in {'front': (8.5, 1.8, 0), 'three-quarter': (6.5, 2.4, 5.2), 'side': (0.3, 1.9, 8.4)}.items():
        cam.location = B(x, y, z); cam.rotation_euler = (target - cam.location).to_track_quat('-Z', 'Y').to_euler()
        scene.render.filepath = os.path.join(OUT, f'polysheep-{nm}.png'); bpy.ops.render.render(write_still=True); print('render', nm)
    p = M_WOOL.node_tree.nodes.get('Principled BSDF')
    cam.location = B(6.5, 2.4, 5.2); cam.rotation_euler = (target - cam.location).to_track_quat('-Z', 'Y').to_euler()
    for nm, hx in [('designer-lavender', '#B8A6E3'), ('frontend-mustard', '#D9A441'), ('3d-navy', '#2F3D6B'), ('backend-burgundy', '#7D2A43'), ('seo-sage', '#9FB88A'), ('qa-cream', '#E9DCC2')]:
        p.inputs['Base Color'].default_value = (*srgb(hx), 1)
        scene.render.filepath = os.path.join(OUT, f'polysheep-flock-{nm}.png'); bpy.ops.render.render(write_still=True); print('render', nm)
