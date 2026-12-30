"""Nướng ánh sáng bằng Cycles, tách từng nguồn: lua (đống lửa), trang (trăng và trời đêm), den (lồng đèn, nhà), ngay (nắng sớm và trời).
nuong.py <khoi|la|nen> <nguồn> <số mẫu>  -> TAM/s_<lưới>_<nguồn>.npy
khoi, la: độ rọi từng đỉnh; nen: ảnh 1024 khung [-32, 32] mét, đã khử nhiễu."""
import sys, time; from canh import *; import khu_nhieu
LUA, I_LUA = (0, 0, .80), 340.
def tb(f): a = bpy.data.images.load(f); p = np.empty(a.size[0] * a.size[1] * 4, 'f4'); a.pixels.foreach_get(p); c = p.reshape(-1, 4)[::97, :3].mean(0); c = np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4); bpy.data.images.remove(a); return c
def nham(ten, la=False):
    m = bpy.data.materials.new('n_' + ten); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); ra = nut(m, 'OutputMaterial'); L = nt.links.new; vc = nut(m, 'VertexColor', layer_name='mau'); q = nut(m, 'Mix', data_type='RGBA', blend_type='MULTIPLY'); q.inputs[0].default_value = 1; c = tb(NG + f'van/{VAN[ten][0]}-mau.jpg') * VAN[ten][2] if ten in VAN else np.ones(3) * (1 if ten not in ('den', 'toi') else .5); q.inputs[7].default_value = (*c, 1); L(vc.outputs[0], q.inputs[6]); d = nut(m, 'BsdfDiffuse'); L(q.outputs[2], d.inputs[0]); L(d.outputs[0], ra.inputs[0]); return m
def trang_(ten, xuyen=False):
    m = bpy.data.materials.new(ten); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); ra = nut(m, 'OutputMaterial'); L = nt.links.new; d = nut(m, 'BsdfDiffuse'); d.inputs[0].default_value = (1, 1, 1, 1)
    if xuyen: t, x = nut(m, 'BsdfTranslucent'), nut(m, 'MixShader'); t.inputs[0].default_value = (1, 1, 1, 1); x.inputs[0].default_value = .5; L(d.outputs[0], x.inputs[1]); L(t.outputs[0], x.inputs[2]); L(x.outputs[0], ra.inputs[0])
    else: L(d.outputs[0], ra.inputs[0])
    return m
def nguon_sang(s, k):
    w = s.world.node_tree.nodes['Background']; w.inputs[1].default_value = 0
    if k == 'lua': diem(LUA, I_LUA, (1, 1, 1), .30)
    if k == 'trang': w.inputs[0].default_value = (1, 1, 1, 1); w.inputs[1].default_value = .10; mat_troi(TRANG, 1., (1, 1, 1), 1.5)
    if k == 'ngay': w.inputs[0].default_value = (1, 1, 1, 1); w.inputs[1].default_value = .32; mat_troi(NANG, 1., (1, 1, 1), 1.2)
    if k == 'den':
        for loai, x, y, z, r, q in np.load(TAM + 'den.npy', allow_pickle=True): diem((x, y, z), {'long': 26, 'nen': 7, 'nha': 30, 'trong': 60}[loai] * q, (1, 1, 1), r)
if __name__ == '__main__':
    luoi, k, spp = sys.argv[1], sys.argv[2], int(sys.argv[3]); t0 = time.time(); s = moi(64, 64, spp); c = s.cycles; c.use_denoising = False; c.use_adaptive_sampling = False; c.max_bounces = 5; c.sample_clamp_indirect = 3; gl = dict(np.load(TAM + 'g_lang.npz')); o = nap('lang', gl, nham); la = nap('la', dict(np.load(TAM + 'g_la.npz'))); dat = dat_nen(); nguon_sang(s, k)
    if luoi in ('khoi', 'la'):
        g = gl if luoi == 'khoi' else dict(np.load(TAM + 'g_la.npz')); lai = None
        if os.environ.get('LAI') and luoi == 'khoi':   # chỉ nướng lại phần đỉnh đã lật mặt
            lai = np.where(np.load(TAM + 'lat.npy'))[0]; m_ = -np.ones(len(g['P']), int); m_[lai] = np.arange(len(lai)); g = dict(P=g['P'][lai], N=g['N'][lai], U=g['U'][lai], C=g['C'][lai], G=g['G'][lai], V=g['V'][lai], T=m_[g['T'][(m_[g['T']] >= 0).all(1)]])
        b = nap('b', {**g, 'P': g['P'] + g['N'] * (.004 if luoi == 'khoi' else 0)}, lambda t: trang_('t', luoi == 'la')); b.visible_shadow = b.visible_diffuse = b.visible_glossy = b.visible_transmission = False; at = b.data.color_attributes.new('sang', 'FLOAT_COLOR', 'POINT'); b.data.color_attributes.active_color = at
        for q in bpy.data.objects: q.select_set(q is b)
        bpy.context.view_layer.objects.active = b; bpy.ops.object.bake(type='COMBINED', pass_filter={'DIRECT', 'INDIRECT', 'DIFFUSE', 'TRANSMISSION'}, target='VERTEX_COLORS'); n = len(g['P']); a = np.empty(n * 4, 'f4'); at.data.foreach_get('color', a); r = a.reshape(n, 4)[:, :3].mean(1) * math.pi
    else:
        N = 1024; g = np.load(TAM + 'nen.npz'); me = bpy.data.meshes.new('b'); m_ = np.abs(g['P'][:, :2]).max(1) <= 34.1; F = g['F'][m_[g['F']].all(1)]; me.from_pydata([tuple(p + (0, 0, .004)) for p in g['P']], [], [tuple(f) for f in F]); me.polygons.foreach_set('use_smooth', np.ones(len(F), bool)); me.uv_layers.new(name='uv').data.foreach_set('uv', (g['P'][F.ravel(), :2] / 64 + .5).astype('f4').ravel()); b = bpy.data.objects.new('b', me); s.collection.objects.link(b); b.visible_shadow = b.visible_diffuse = b.visible_glossy = False; m = trang_('t'); me.materials.append(m); im = bpy.data.images.new('ra', N, N, float_buffer=True); im.colorspace_settings.name = 'Non-Color'; x = nut(m, 'TexImage'); x.image = im; m.node_tree.nodes.active = x
        for q in bpy.data.objects: q.select_set(q is b)
        bpy.context.view_layer.objects.active = b; bpy.ops.object.bake(type='COMBINED', pass_filter={'DIRECT', 'INDIRECT', 'DIFFUSE'}, margin=4); a = np.empty(N * N * 4, 'f4'); im.pixels.foreach_get(a); a = a.reshape(N, N, 4)[::-1, :, :3] * math.pi; r = khu_nhieu.khu(np.repeat(a.mean(2, keepdims=True), 3, 2)).mean(2)
    if luoi == 'khoi' and lai is not None: c_ = np.load(TAM + f's_khoi_{k}.npy'); c_[lai] = r; r = c_
    np.save(TAM + f's_{luoi}_{k}.npy', r.astype('f4')); print('XONG', luoi, k, round(time.time() - t0, 1), 's phân vị', np.percentile(r, [5, 50, 95, 99.5]).round(4), flush=True)
