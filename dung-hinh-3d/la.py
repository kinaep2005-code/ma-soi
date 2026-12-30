"""Tấm lá: mỗi chùm lá, tàu lá dựng thật rồi chụp thẳng góc hai lượt (màu nhân bóng khuất, pháp tuyến).
la.py ve : dựng và chụp -> TAM/la_<ô>_{mau,huong}.png ; la.py goi : ghép tấm 2048 -> TAM/la-mau.png, la-phap.png"""
import sys, os, math, numpy as np
TAM = os.environ['TAM']; R = np.random.RandomState
# ô trong tấm (cột, hàng, rộng, cao) tính theo ô 512
O = dict(tre1=(0, 0, 1, 1), tre2=(1, 0, 1, 1), da1=(2, 0, 1, 1), da2=(3, 0, 1, 1), cau=(0, 1, 2, 1), chuoi1=(2, 1, 2, 1), chuoi2=(0, 2, 2, 1), rom=(2, 2, 2, 1), co1=(0, 3, 1, 1), co2=(1, 3, 1, 1), bui=(2, 3, 1, 1), sen=(3, 3, 1, 1))
def uv(t, le=.004): c, h, w, k = O[t]; return ((c + le) / 4, (h + le) / 4, (c + w - le) / 4, (h + k - le) / 4)
def goi(s, n): n = np.asarray(n, 'f8'); return n / np.linalg.norm(n)
class L:
    def __init__(s): s.V, s.F, s.C = [], [], []
    def la(s, p, d, n, dai, rong, mau, cong=.2, k=((0, .08), (.22, .8), (.5, 1.), (.78, .62), (1, .02)), gan=.82):
        """Một chiếc lá: gốc p, hướng d, mặt ngửa n, gập nhẹ theo gân giữa."""
        d = d / np.linalg.norm(d); n = n - d * (n @ d); n /= np.linalg.norm(n); m = np.cross(n, d); c = np.array(mau); i0 = len(s.V)
        for t, w in k: o = p + d * dai * t - n * cong * dai * t * t; s.V += [o - m * rong / 2 * w + n * .12 * rong * w, o, o + m * rong / 2 * w + n * .12 * rong * w]; s.C += [c * 1.04, c * gan, c * .96]
        for j in range(len(k) - 1): b = i0 + j * 3; s.F += [(b, b + 1, b + 4, b + 3), (b + 1, b + 2, b + 5, b + 4)]
    def canh(s, P, r, mau):
        P = np.asarray(P, 'f8'); i0 = len(s.V)
        for j, p in enumerate(P): q = r * (1 - .6 * j / len(P)); s.V += [p + (q, 0, 0), p + (0, q, 0), p - (q, 0, 0), p - (0, q, 0)] if abs(P[-1][2] - P[0][2]) > .3 else [p + (0, q, 0), p + (0, 0, q), p - (0, q, 0), p - (0, 0, q)]; s.C += [np.array(mau)] * 4
        for j in range(len(P) - 1):
            for k in range(4): a = i0 + j * 4; s.F.append((a + k, a + (k + 1) % 4, a + 4 + (k + 1) % 4, a + 4 + k))
def tre(h):
    """Cành tre rủ: khung 1 m, nhìn ngang, cành đi từ mép trái trên xuống phải."""
    r = R(h); l = L()
    for c in range(7):
        a = r.uniform(-.55, .35); p0 = np.array([-.46, r.uniform(-.04, .04), .30 + r.uniform(-.12, .12)]); P = [p0 + np.array([t * .86, r.normal(0, .004), a * t * .7 - .42 * t * t]) for t in np.linspace(0, 1, 9)]; l.canh(P, .0032, (.16, .15, .05))
        for t in np.linspace(.12, 1, 13):
            p = np.array([np.interp(t, np.linspace(0, 1, 9), np.array(P)[:, i]) for i in range(3)])
            for k in range(r.randint(2, 5)): g = r.uniform(-1.9, .25); d = np.array([math.cos(g) * .8 + .25, r.normal(0, .35), math.sin(g) - .25]); y = r.rand(); l.la(p, d, np.array([r.normal(0, .5), -1, r.normal(0, .5)]), r.uniform(.10, .185), r.uniform(.013, .021), np.array([.13, .20, .045]) * r.uniform(.6, 1.25) + y * y * np.array([.13, .10, .01]), r.uniform(.05, .35))
    return l
def da(h):
    r = R(h); l = L()
    for i in range(330):
        a = r.rand() * 2 * math.pi; q = r.rand() ** .6; p = np.array([math.cos(a) * q * .40, -(1 - q * q) * .3 * r.rand() - .1 * r.rand(), math.sin(a) * q * .40]); n = np.array([math.cos(a) * q * .8, -.8, math.sin(a) * q * .8 + .35]) + r.normal(0, .35, 3); d = np.array([math.cos(a), 0, math.sin(a) - .2]) + r.normal(0, .7, 3); l.la(p, d, n, r.uniform(.075, .125), r.uniform(.045, .066), np.array([.045, .10, .022]) * r.uniform(.6, 1.5) + (r.rand() < .06) * np.array([.16, .10, .0]), r.uniform(.05, .3), ((0, .1), (.2, .78), (.45, 1.), (.72, .74), (.9, .3), (1, .02)), .70)
    return l
def cau():
    """Tàu cau dài 2 m, nằm ngang khung 2 x 1."""
    r = R(3); l = L(); X = np.linspace(-.98, .97, 22); Z = .0 - .10 * ((X + .98) / 1.95) ** 2; l.canh(np.stack([X, X * 0, Z], 1), .013, (.17, .20, .05))
    for sg in (-1, 1):
        for i in range(58):
            t = (i + r.uniform(-.2, .2)) / 58; x = -.72 + 1.68 * t; z = np.interp(x, X, Z); D = .44 * math.sin(math.pi * (.13 + .84 * t)) ** .6 * r.uniform(.88, 1.06); g = math.radians(64 - 46 * t + r.uniform(-6, 6)); d = np.array([math.cos(g), -.1 + r.normal(0, .06), sg * math.sin(g)]); l.la(np.array([x, -.01, z]), d, np.array([0, -1, .25 * sg]), D, .030 * (1 - .3 * t), np.array([.085, .155, .035]) * r.uniform(.7, 1.25) + r.rand() * np.array([.04, .03, 0]), r.uniform(.05, .2), ((0, .3), (.2, 1), (.6, .85), (.85, .5), (1, .03)))
    return l
def chuoi(h, rach):
    """Tàu chuối 2 m: phiến lớn, gân song song, mép rách."""
    r = R(h); l = L(); X = np.linspace(-.98, .96, 30); l.canh(np.stack([X, X * 0 - .012, X * 0], 1), .017, (.24, .30, .09)); n = 76; cat = {sg: np.cumsum(r.rand(n) < rach) for sg in (-1, 1)}
    for sg in (-1, 1):
        xe = {k: r.uniform(-.10, .10) for k in range(n)}; lui = {k: r.uniform(-.05, .05) for k in range(n)}
        for i in range(n):
            t0, t1 = i / n, (i + 1.02) / n; k = cat[sg][i]; f = lambda t: .24 * math.sin(math.pi * min(1, .10 + .92 * t)) ** .55 * (1 - .12 * t); i0 = len(l.V); m = 7
            for t in (t0, t1):
                x = -.86 + 1.80 * t
                for j in range(m): q = j / (m - 1); w = f(t); ng = xe[k] * q * q; g = np.array([.115, .205, .040]) * (1 + .12 * math.sin(i * 2.1) + .1 * r.rand()) * (.86 + .2 * q); g = g if q < .97 else g * np.array([1.6, 1.0, .8]); l.V.append(np.array([x + .16 * q * w * 2 + ng * .25, -.05 * math.sin(q * 2.3) - abs(ng) * .3 - .012 * (i % 2), sg * (w * q * (1 + lui[k]) + .012)])); l.C.append(g)
            for j in range(m - 1): a = i0 + j; l.F.append((a, a + 1, a + m + 1, a + m))
    return l
def rom():
    """Mép mái rạ: rơm rủ từ cạnh trên xuống, khung 2 x 1 (chỉ dùng nửa trên)."""
    r = R(9); l = L()
    for i in range(2300): x = r.uniform(-1, 1); D = r.uniform(.25, .95) ** 1.3 * .86; y = r.uniform(-.06, .06); c = np.array([.40, .30, .15]) * r.uniform(.35, 1.2) * (.8 + .4 * r.rand()); l.la(np.array([x, y, .5]), np.array([r.normal(0, .13), r.normal(0, .1), -1]), np.array([r.normal(0, .6), -1, 0]), D, r.uniform(.004, .009), c, r.uniform(-.1, .1), ((0, 1), (.5, 1), (1, .3)))
    return l
def co(h, so, cao, kho):
    r = R(h); l = L()
    for i in range(so): a = r.rand() * 2 * math.pi; ng = abs(r.normal(0, .5)); g = np.array([r.normal(0, .16), r.normal(0, .06), -.5]); d = np.array([math.cos(a) * ng, math.sin(a) * ng * .4, 1]); y = r.rand() < kho; c = np.array([.30, .24, .10]) * r.uniform(.6, 1.2) if y else np.array([.085, .15, .030]) * r.uniform(.6, 1.45); l.la(g, d, np.array([r.normal(0, .6), -1, 0]), cao * r.uniform(.5, 1.05), r.uniform(.007, .014), c, r.uniform(-.1, .45), ((0, .8), (.3, 1), (.65, .8), (1, .03)))
    return l
def bui():
    r = R(21); l = L()
    for k in range(26):
        a = r.uniform(.25, 2.9); D = r.uniform(.45, .85); P = [np.array([math.cos(a) * D * t * .9 + r.normal(0, .01), r.normal(0, .03), -.48 + math.sin(a) * D * t - .10 * t * t]) for t in np.linspace(0, 1, 7)]; l.canh(P, .0035, (.12, .10, .05))
        for t in np.linspace(.2, 1, 9):
            p = np.array([np.interp(t, np.linspace(0, 1, 7), np.array(P)[:, i]) for i in range(3)])
            for sg in (-1, 1): d = np.array([math.cos(a + sg * .9), r.normal(0, .3), math.sin(a + sg * .9)]); l.la(p, d, np.array([r.normal(0, .4), -1, .4]), r.uniform(.07, .12), r.uniform(.03, .05), np.array([.055, .115, .028]) * r.uniform(.6, 1.6), .15)
    return l
def sen():
    """Lá sen nhìn từ trên (mặt lá hướng về máy)."""
    l = L(); r = R(4); n, m = 72, 12; V = [np.array([0, -.03, 0])]; C = [np.array([.16, .24, .10])]
    for j in range(1, m + 1):
        for i in range(n): a = 2 * math.pi * i / n; q = j / m; s = .47 * q * (1 + .015 * math.sin(a * 5 + 1) + .02 * (q > .9) * math.sin(a * 17)); gan = abs(((i / n * 20) % 1) - .5) * 2; V.append(np.array([math.cos(a) * s, -.05 * q * q + .012 * math.sin(a * 9) * q, math.sin(a) * s])); C.append(np.array([.075, .165, .060]) * (.75 + .45 * gan ** .5) * (1 + .2 * q) * r.uniform(.94, 1.06))
    l.V, l.C = V, C; l.F = [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)] + [(1 + (j - 1) * n + i, 1 + j * n + i, 1 + j * n + (i + 1) % n, 1 + (j - 1) * n + (i + 1) % n) for j in range(1, m) for i in range(n)]; return l
MON = dict(tre1=lambda: tre(1), tre2=lambda: tre(8), da1=lambda: da(2), da2=lambda: da(5), cau=cau, chuoi1=lambda: chuoi(1, .05), chuoi2=lambda: chuoi(7, .22), rom=rom, co1=lambda: co(1, 210, .82, .15), co2=lambda: co(5, 130, 1.0, .5), bui=bui, sen=sen)
def ve(ten):
    import bpy; from mathutils import Vector
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = 40; s.cycles.use_denoising = False; s.render.threads_mode = 'FIXED'; s.render.threads = int(os.environ.get('LUONG', 4)); s.render.film_transparent = True; s.render.image_settings.color_mode = 'RGBA'; l = MON[ten](); me = bpy.data.meshes.new('l'); me.from_pydata([tuple(v) for v in l.V], [], l.F); a = me.color_attributes.new('mau', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.concatenate([np.clip(np.array(l.C, 'f4'), 0, 1), np.ones((len(l.C), 1), 'f4')], 1).ravel()); o = bpy.data.objects.new('l', me); s.collection.objects.link(o)
    c, h, w, k = O[ten]; s.render.resolution_x, s.render.resolution_y = 512 * w, 512 * k; cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = 1.0 * w; co = bpy.data.objects.new('c', cam); s.collection.objects.link(co); co.location = (0, -20, 0); co.rotation_euler = (math.pi / 2, 0, 0); s.camera = co
    for kieu, vt in (('mau', 'Standard'), ('huong', 'Raw')):
        m = bpy.data.materials.new(kieu); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); N = nt.nodes.new; e = N('ShaderNodeEmission'); ra = N('ShaderNodeOutputMaterial'); nt.links.new(e.outputs[0], ra.inputs[0])
        if kieu == 'mau': v = N('ShaderNodeVertexColor'); v.layer_name = 'mau'; ao = N('ShaderNodeAmbientOcclusion'); ao.samples = 8; ao.inputs['Distance'].default_value = .16; mr = N('ShaderNodeMapRange'); mr.inputs['To Min'].default_value = .38; mu = N('ShaderNodeMix'); mu.data_type = 'RGBA'; mu.blend_type = 'MULTIPLY'; mu.inputs[0].default_value = 1; nt.links.new(ao.outputs['AO'], mr.inputs[0]); nt.links.new(v.outputs[0], mu.inputs[6]); nt.links.new(mr.outputs[0], mu.inputs[7]); nt.links.new(mu.outputs[2], e.inputs[0])
        else: g = N('ShaderNodeNewGeometry'); v = N('ShaderNodeVectorTransform'); v.vector_type = 'NORMAL'; v.convert_from = 'WORLD'; v.convert_to = 'CAMERA'; q = N('ShaderNodeVectorMath'); q.operation = 'MULTIPLY_ADD'; q.inputs[1].default_value = (.5, .5, -.5); q.inputs[2].default_value = (.5, .5, .5); nt.links.new(g.outputs['Normal'], v.inputs[0]); nt.links.new(v.outputs[0], q.inputs[0]); nt.links.new(q.outputs[0], e.inputs[0])
        me.materials.clear(); me.materials.append(m); s.view_settings.view_transform = vt; s.render.filepath = TAM + f'la_{ten}_{kieu}.png'; bpy.ops.render.render(write_still=True)
def lan(a, che, lan_=24):
    """Lan màu ra ngoài mép lá để ảnh thu nhỏ không bị viền đen."""
    from scipy.ndimage import distance_transform_edt; i = distance_transform_edt(~che, return_distances=False, return_indices=True); return a[i[0], i[1]]
if __name__ == '__main__':
    if sys.argv[1] == 've':
        for t in sys.argv[2:] or MON: ve(t)
    else:
        from PIL import Image
        M, P = np.zeros((2048, 2048, 4), 'u1'), np.zeros((2048, 2048, 3), 'u1'); P[...] = (128, 128, 255)
        for t, (c, h, w, k) in O.items():
            a, b = (np.asarray(Image.open(TAM + f'la_{t}_{q}.png').convert('RGBA')).astype('f4') for q in ('mau', 'huong')); al = a[..., 3]; che = al > 100; y, x = slice(h * 512, (h + k) * 512), slice(c * 512, (c + w) * 512); M[y, x, :3] = lan(a[..., :3], che); M[y, x, 3] = al; P[y, x] = lan(b[..., :3], che)
        Image.fromarray(M).save(TAM + 'la-mau.png'); Image.fromarray(P).save(TAM + 'la-phap.png'); v = np.zeros((2048, 2048, 3), 'f4'); v[:] = (60, 66, 80); al = M[..., 3:] / 255.; v = v * (1 - al) + M[..., :3] * al; Image.fromarray(v.astype('u1')).resize((1400, 1400), Image.LANCZOS).save(os.environ['ANH'] + 'a.png'); print('ghép xong')
