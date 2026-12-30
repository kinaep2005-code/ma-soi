"""Nạp làng vào Blender với vật liệu thật, trăng, lửa, đèn; dùng để chụp thử và nướng ánh sáng."""
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, numpy as np
from mathutils import Vector
from khoi import VL, MA, lin
TAM, NG = os.environ['TAM'], os.environ['NGUON']
# vật liệu: ảnh vân, bề rộng một lần lặp (m), sắc nhân thêm, nhám
VAN = dict(gach=('worn_brick_floor', 2.6, (1, 1, 1)), gachta=('terracotta_floor_tiles', 2.4, (1.1, 1., .95)), dat=('forest_ground_04', 2.4, (.72, .64, .56)), co=('leafy_grass', 2.4, (.34, .46, .22)), vuon=('brown_mud_leaves_01', 2.6, (1, 1, 1)), bun=('clay_plaster', 1.8, (1.15, 1.02, .88)), liep=('bamboo_wall_03', .95, (.95, .9, .82)), tre=('bamboo_wall', .9, (1.25, 1.25, 1.2)), ra=('reed_roof_04', 1.7, (1, 1, 1)), ngoi=('roof_07', 1.0, (1.05, .95, .9)), golim=('dark_wood', 1.3, (.75, .8, .85)), van=('weathered_planks', 1.5, (1.3, 1.15, 1.05)), gomoc=('rough_wood', .9, (.95, .88, .8)), voi=('worn_mossy_plasterwall', 2.0, (.95, .92, .84)), da=('mossy_stone_wall', 1.7, (1.15, 1.12, 1.05)), vocay=('bark_platanus', 1.3, (1.35, 1.3, 1.2)), vocau=('palm_tree_bark', 1.1, (.85, .84, .78)), datron=('mossy_rock', 2.2, (.9, .88, .84)), vai=('rough_linen', .5, (1, 1, 1)))
NHAM = dict(sanh=(.28, 0), son=(.22, 0), vang=(.30, 1), den=(.6, 0), toi=(.9, 0))
def moi(w=960, h=480, spp=48, luong=4):
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles; c.device = 'CPU'; c.samples = spp; c.use_denoising = True; c.max_bounces = 6; c.sample_clamp_indirect = 4; c.transparent_max_bounces = 24; s.render.threads_mode = 'FIXED'; s.render.threads = int(os.environ.get('LUONG', luong)); s.render.resolution_x, s.render.resolution_y = w, h; s.view_settings.view_transform = 'AgX'; s.world = bpy.data.worlds.new('w'); s.world.use_nodes = True; return s
def nut(m, t, **k):
    n = m.node_tree.nodes.new('ShaderNode' + t)
    for a, b in k.items(): setattr(n, a, b)
    return n
def anh(m, f, vec, mau=True, **k):
    n = nut(m, 'TexImage', **k); n.image = bpy.data.images.load(f, check_existing=True); n.image.colorspace_settings.name = 'sRGB' if mau else 'Non-Color'; m.node_tree.links.new(vec, n.inputs[0]); return n
def vat_lieu(ten):
    m = bpy.data.materials.new(ten); m.use_nodes = True; P = m.node_tree.nodes['Principled BSDF']; L = m.node_tree.links.new; vc = nut(m, 'VertexColor', layer_name='mau'); uv = nut(m, 'UVMap')
    if ten in VAN:
        f, co, sac = VAN[ten]; mp = nut(m, 'Mapping'); mp.inputs['Scale'].default_value = (1 / co,) * 3; L(uv.outputs[0], mp.inputs[0]); a = anh(m, NG + f'van/{f}-mau.jpg', mp.outputs[0]); q = nut(m, 'Mix', data_type='RGBA', blend_type='MULTIPLY'); q.inputs[0].default_value = 1; L(a.outputs[0], q.inputs[6]); L(vc.outputs[0], q.inputs[7]); q2 = nut(m, 'Mix', data_type='RGBA', blend_type='MULTIPLY'); q2.inputs[0].default_value = 1; q2.inputs[7].default_value = (*sac, 1); L(q.outputs[2], q2.inputs[6]); L(q2.outputs[2], P.inputs['Base Color']); L(anh(m, NG + f'van/{f}-nham.jpg', mp.outputs[0], False).outputs[0], P.inputs['Roughness']); nm = nut(m, 'NormalMap'); L(anh(m, NG + f'van/{f}-phap.jpg', mp.outputs[0], False).outputs[0], nm.inputs['Color']); L(nm.outputs[0], P.inputs['Normal'])
    elif ten == 'la':
        a = anh(m, TAM + 'la-mau.png', uv.outputs[0]); fl = nut(m, 'Mapping'); fl.inputs['Scale'].default_value = (1, -1, 1); fl.inputs['Location'].default_value = (0, 1, 0); L(uv.outputs[0], fl.inputs[0]); L(fl.outputs[0], a.inputs[0]); q = nut(m, 'Mix', data_type='RGBA', blend_type='MULTIPLY'); q.inputs[0].default_value = 1; L(a.outputs[0], q.inputs[6]); L(vc.outputs[0], q.inputs[7]); d, t, ad, tr, mx = nut(m, 'BsdfDiffuse'), nut(m, 'BsdfTranslucent'), nut(m, 'MixShader'), nut(m, 'BsdfTransparent'), nut(m, 'MixShader'); L(q.outputs[2], d.inputs[0]); L(q.outputs[2], t.inputs[0]); ad.inputs[0].default_value = .4; L(d.outputs[0], ad.inputs[1]); L(t.outputs[0], ad.inputs[2]); L(a.outputs[1], mx.inputs[0]); L(tr.outputs[0], mx.inputs[1]); L(ad.outputs[0], mx.inputs[2]); L(mx.outputs[0], m.node_tree.nodes['Material Output'].inputs[0])
    else:
        r, k = NHAM.get(ten, (.6, 0)); P.inputs['Roughness'].default_value = r; P.inputs['Metallic'].default_value = k; L(vc.outputs[0], P.inputs['Base Color'])
        if ten == 'den': L(vc.outputs[0], P.inputs['Emission Color']); P.inputs['Emission Strength'].default_value = 6.
    return m
def nap(ten, g, vl=None):
    """Lưới numpy -> vật thể Blender, vật liệu theo mã."""
    P, T, V = g['P'], g['T'].astype('i4'), g['V']; me = bpy.data.meshes.new(ten); me.vertices.add(len(P)); me.vertices.foreach_set('co', P.astype('f4').ravel()); me.loops.add(T.size); me.loops.foreach_set('vertex_index', T.ravel()); me.polygons.add(len(T)); me.polygons.foreach_set('loop_start', np.arange(0, T.size, 3, dtype='i4')); mt = V[T[:, 0]]; r = np.zeros(len(VL), 'i4')
    for i, k in enumerate(np.unique(mt)): me.materials.append(vl(VL[k]) if vl else vat_lieu(VL[k])); r[k] = i
    me.polygons.foreach_set('material_index', r[mt]); me.update(calc_edges=True); me.polygons.foreach_set('use_smooth', np.ones(len(T), bool)); u = me.uv_layers.new(name='uv'); u.data.foreach_set('uv', g['U'][T.ravel()].astype('f4').ravel()); c = me.color_attributes.new('mau', 'FLOAT_COLOR', 'POINT'); c.data.foreach_set('color', np.concatenate([np.clip(g['C'], 0, 4), np.ones((len(P), 1))], 1).astype('f4').ravel()); me.normals_split_custom_set_from_vertices(g['N'].astype('f4')); o = bpy.data.objects.new(ten, me); bpy.context.scene.collection.objects.link(o); return o
def dat_nen():
    g = np.load(TAM + 'nen.npz'); me = bpy.data.meshes.new('nen'); me.from_pydata([tuple(p) for p in g['P']], [], [tuple(f) for f in g['F']]); me.polygons.foreach_set('use_smooth', np.ones(len(g['F']), bool)); o = bpy.data.objects.new('nen', me); bpy.context.scene.collection.objects.link(o); m = bpy.data.materials.new('nen'); m.use_nodes = True; P = m.node_tree.nodes['Principled BSDF']; L = m.node_tree.links.new; tc = nut(m, 'TexCoord'); mp = nut(m, 'Mapping'); mp.inputs['Scale'].default_value = (1 / 64,) * 3; mp.inputs['Location'].default_value = (.5, .5, 0); L(tc.outputs['Object'], mp.inputs[0]); mk = anh(m, TAM + 'nen-mask.png', mp.outputs[0], False, extension='EXTEND'); sp = nut(m, 'SeparateColor'); L(mk.outputs[0], sp.inputs[0])
    def lop(k):
        f, co, sac = VAN[k]; q = nut(m, 'Mapping'); q.inputs['Scale'].default_value = (1 / co,) * 3; L(tc.outputs['Object'], q.inputs[0]); R_ = [anh(m, NG + f'van/{f}-{x}.jpg', q.outputs[0], x == 'mau').outputs[0] for x in ('mau', 'phap', 'nham')]; e = nut(m, 'Mix', data_type='RGBA', blend_type='MULTIPLY'); e.inputs[0].default_value = 1; e.inputs[7].default_value = (*sac, 1); L(R_[0], e.inputs[6]); R_[0] = e.outputs[2]; return R_, sac
    A_, B_, C_ = lop('gach'), lop('co'), lop('dat'); ra = []
    for i in range(3):
        a = nut(m, 'Mix', data_type='RGBA'); L(sp.outputs[1], a.inputs[0]); L(C_[0][i], a.inputs[6]); L(B_[0][i], a.inputs[7]); b = nut(m, 'Mix', data_type='RGBA'); L(sp.outputs[0], b.inputs[0]); L(a.outputs[2], b.inputs[6]); L(A_[0][i], b.inputs[7]); ra.append(b.outputs[2])
    L(ra[0], P.inputs['Base Color']); nm = nut(m, 'NormalMap'); L(ra[1], nm.inputs['Color']); L(nm.outputs[0], P.inputs['Normal']); L(ra[2], P.inputs['Roughness']); me.uv_layers.new(name='uv').data.foreach_set('uv', (np.array(g['P'])[np.array(g['F']).ravel(), :2]).astype('f4').ravel()); me.materials.append(m)
    w = bpy.data.meshes.new('nuoc'); w.from_pydata([(-28.5, -12, -.42), (-12.5, -12, -.42), (-12.5, 9, -.42), (-28.5, 9, -.42)], [], [(0, 1, 2, 3)]); n = bpy.data.materials.new('nuoc'); n.use_nodes = True; q = n.node_tree.nodes['Principled BSDF']; q.inputs['Base Color'].default_value = (.012, .018, .014, 1); q.inputs['Roughness'].default_value = .04; w.materials.append(n); bpy.context.scene.collection.objects.link(bpy.data.objects.new('nuoc', w)); return o
def mat_troi(d, manh, mau, goc): l = bpy.data.lights.new('troi', 'SUN'); l.energy = manh; l.color = mau; l.angle = math.radians(goc); o = bpy.data.objects.new('troi', l); o.rotation_euler = Vector(d).to_track_quat('Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(o); return o
def diem(p, w, mau, r): l = bpy.data.lights.new('d', 'POINT'); l.energy = w; l.color = mau; l.shadow_soft_size = r; o = bpy.data.objects.new('d', l); o.location = p; bpy.context.scene.collection.objects.link(o); return o
def may(p, q, fov): c = bpy.data.cameras.new('c'); c.angle = math.radians(fov); c.clip_end = 400; o = bpy.data.objects.new('c', c); o.location = p; o.rotation_euler = (Vector(p) - Vector(q)).to_track_quat('Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(o); bpy.context.scene.camera = o; return o
TRANG, NANG = (-.36, .80, .50), (.78, .20, .46)
def dem(s, lua=1., trang=1., den=1.):
    w = s.world.node_tree.nodes['Background']; w.inputs[0].default_value = (.030, .055, .11, 1); w.inputs[1].default_value = .32 * trang; mat_troi(TRANG, .42 * trang, (.62, .76, 1.), 1.2); lua and diem((0, 0, .75), 340 * lua, (1., .42, .12), .32)
    if den:
        for loai, x, y, z, r, k in np.load(TAM + 'den.npy', allow_pickle=True): diem((x, y, z), {'long': 26, 'nen': 7, 'nha': 30, 'trong': 60}[loai] * k * den, (1., .50, .20), r)
def ngay(s): w = s.world.node_tree.nodes['Background']; w.inputs[0].default_value = (.50, .62, .80, 1); w.inputs[1].default_value = .75; mat_troi(NANG, 4.2, (1., .80, .56), 1.)
