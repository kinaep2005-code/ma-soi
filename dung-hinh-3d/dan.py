"""Dân làng ngồi xếp bằng bên lửa: thân người MakeHuman tạo dáng, áo chùng và áo choàng trùm mũ thả vải cho có nếp.
dan.py than : thân, tay, xương, khối va chạm -> TAM/dan-than.npz ; dan.py ao : áo chùng -> TAM/dan-ao.npz ; dan.py mu : áo choàng vai và mũ trùm -> TAM/dan-mu.npz
Hệ toạ độ: mặt đất z = 0, mặt nhìn về -y, tâm ghế ở gốc."""
import sys, os, math, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, nguoi, xuong
from xuong import Xuong, SAN, GIU
TAM = os.environ['TAM']; A = lambda *x: np.array(x, 'f8')
def than():
    V, T, N = nguoi.dung(dict(tuoi=.55, co=.55, can=.5, cao=.5, ti_le=.7), {}); X = Xuong(V); W = X.trong_so(len(V)); vai = N['body'][0] if 'body' in N else None; co = [f for f in vai]; Z = V[:, 2]; ha = X.dau[X.i['root']][2] - .155   # hạ hông xuống gần mặt chiếu
    g = lambda x, y, z: (x, y, z + ha + SAN)
    d = dict(lung=(9, 0, 0), co=(-3, 0, 0), **{f'tay{t}': dict(toi=g(h * .185, -.475, .455), ngon=(-.12 * h, -.93, .10), long=(-.12 * h, -.20, -1), khuyu=(h * .72, .35, -.62)) for t, h in (('.L', 1), ('.R', -1))}, **{f'ngon{t}': 'tha' for t in ('.L', '.R')}, **{f'vai{t}': (2, 1, 0) for t in ('.L', '.R')})
    R, t = X.dang(d); P = xuong.keo(V, W, R, t); tay = np.abs(V[:, 0]) > .20; P[tay] = xuong.keo_kep(V, W, R, t)[tay]; P = P - (0, 0, ha); D = np.einsum('kij,kj->ki', R, X.dau) + t - (0, 0, ha); C = np.einsum('kij,kj->ki', R, X.duoi) + t - (0, 0, ha); F = np.array([f if len(f) == 4 else [*f, f[-1]] for f in co]); np.savez(TAM + 'dan-than.npz', P=P, V=V, F=F, W=W, dau=D, duoi=C, R=R, cha=np.array(X.cha)); i = X.i
    for k in ('root', 'spine03', 'spine01', 'neck01', 'head', 'clavicle.L', 'upperarm01.L', 'lowerarm01.L', 'wrist.L', 'finger3-3.L', 'eye.L'): print(k, D[i[k]].round(3))
    print('đỉnh đầu', P[:, 2].max().round(3)); return P, F
def capsule(X, a, b, r0, r1=None):
    r1 = r0 if r1 is None else r1; a, b = A(*a), A(*b); d = b - a; t = np.clip(((X - a) @ d) / (d @ d), 0, 1); return np.linalg.norm(X - a - t[..., None] * d, axis=-1) - (r0 + (r1 - r0) * t)
def gop_mem(L, k=.05): L = np.stack(L); return -k * np.log(np.exp(-np.clip(L, -1, 1) / k).sum(0))
def xuong_dan():
    q = np.load(TAM + 'dan-than.npz'); i = {k: n for n, k in enumerate(GIU)}; return q, (lambda k: q['dau'][i[k]])
def khoi_than(X, no=0.):
    """Hàm khoảng cách của người (gồm chân xếp bằng), nở thêm no."""
    q, J = xuong_dan(); s = lambda x, v: (v[0] * x, v[1], v[2]); L = [capsule(X, J('root') + A(0, .02, .02), J('spine03'), .165, .15), capsule(X * A(.80, 1, 1), J('spine03'), J('spine01') + A(0, .0, .03), .125, .125), capsule(X, J('neck01') - A(0, 0, .04), J('head'), .075, .06)]
    for h, t in ((1, '.L'), (-1, '.R')):
        S, E, W = J('upperarm01' + t), J('lowerarm01' + t), J('wrist' + t); L += [capsule(X, J('clavicle' + t) + A(0, .03, 0), S, .075, .078), capsule(X, S, E, .066, .050), capsule(X, E, W, .048, .036), capsule(X, (h * .10, -.03, .13), (h * .40, -.27, .13), .105, .078), capsule(X, (h * .40, -.27, .12), (-h * .06, -.43, .085), .074, .055)]
    return L, no
def luoi_tu(f, lo, hi, b):
    from skimage.measure import marching_cubes
    n = ((A(*hi) - A(*lo)) / b).astype(int) + 1; X = np.stack(np.meshgrid(*[lo[j] + np.arange(n[j]) * b for j in range(3)], indexing='ij'), -1); V, F, _, _ = marching_cubes(f(X), 0., spacing=(b,) * 3); return V + A(*lo), F
def bl():
    import bpy; bpy.ops.wm.read_factory_settings(use_empty=True); return bpy
def tao(bpy, ten, V, F): m = bpy.data.meshes.new(ten); m.from_pydata(np.asarray(V).tolist(), [], [list(map(int, f)) for f in F]); m.update(); o = bpy.data.objects.new(ten, m); bpy.context.scene.collection.objects.link(o); return o
def lay(bpy, o): e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); m = e.to_mesh(); V = np.empty(len(m.vertices) * 3, 'f4'); m.vertices.foreach_get('co', V); F = [tuple(p.vertices) for p in m.polygons]; e.to_mesh_clear(); return V.reshape(-1, 3).astype('f8'), F
def chia_o(bpy, V, F, so, muot=8):
    """Chia lại lưới thành ô vuông đều."""
    o = tao(bpy, 'q', V, F); bpy.context.view_layer.objects.active = o; o.select_set(True); m = o.modifiers.new('s', 'SMOOTH'); m.factor = .5; m.iterations = muot; bpy.ops.object.modifier_apply(modifier='s'); bpy.ops.object.quadriflow_remesh(target_faces=so, use_mesh_symmetry=False, use_preserve_sharp=False, use_preserve_boundary=True, seed=1); r = lay(bpy, o); bpy.data.objects.remove(o); return r
def cat(bpy, V, F, mp):
    """Cắt bỏ phần nằm phía dương của từng mặt phẳng (điểm, hướng, điều kiện vùng)."""
    import bmesh; from mathutils import Vector
    m = bpy.data.meshes.new('c'); m.from_pydata(V.tolist(), [], [list(f) for f in F]); b = bmesh.new(); b.from_mesh(m)
    for p, n, vung in mp: g = [x for x in b.faces if vung(np.array(x.calc_center_median()))]; e = {q for x in g for q in x.edges}; v = {q for x in g for q in x.verts}; bmesh.ops.bisect_plane(b, geom=list(v) + list(e) + g, plane_co=Vector(p), plane_no=Vector(n), clear_outer=True)
    bmesh.ops.dissolve_degenerate(b, dist=.002, edges=b.edges[:]); bmesh.ops.triangulate(b, faces=[f for f in b.faces if len(f.verts) > 4]); bmesh.ops.delete(b, geom=[v for v in b.verts if not v.link_faces], context='VERTS'); b.verts.index_update(); V = np.array([v.co for v in b.verts]); F = [tuple(v.index for v in f.verts) for f in b.faces]; b.free(); return V, F
def cat_ham(V, F, g, gop=.0035):
    """Cắt lưới theo một hàm: bỏ phần g(V) > 0, mép cắt đi mượt qua giữa các ô."""
    a = g(V); V = [*V]; moi = {}; ra = []
    def giao(i, j):
        k = (min(i, j), max(i, j))
        if k not in moi: t = a[i] / (a[i] - a[j]); moi[k] = len(V); V.append(V[i] + (V[j] - V[i]) * t)
        return moi[k]
    for f in F:
        f = [int(x) for x in dict.fromkeys(f)]; q = []
        for i, j in zip(f, f[1:] + f[:1]):
            if a[i] <= 0: q.append(i)
            if (a[i] <= 0) != (a[j] <= 0): q.append(giao(i, j))
        if len(q) > 2: ra.append(q)
    V = np.array(V); goc = np.arange(len(V)); so = [*moi.items()]
    for (i, j), m in so:   # điểm cắt sát một đỉnh cũ thì nhập làm một
        for k in (i, j):
            if a[k] <= 0 and np.linalg.norm(V[m] - V[k]) < gop: goc[k] = m
    ra = [[*dict.fromkeys(int(goc[x]) for x in f)] for f in ra]; ra = [f for f in ra if len(f) > 2]; tg = []
    for f in ra: tg += [f] if len(f) <= 4 else [(f[0], f[i], f[i + 1]) for i in range(1, len(f) - 1)]
    d = np.unique(np.concatenate([np.array(f) for f in tg])); m = -np.ones(len(V), int); m[d] = np.arange(len(d)); return V[d], [tuple(int(m[x]) for x in f) for f in tg]
def tha(bpy, o, khung, ghim=None, gian=0., cang=15., nen=5., uon=.4, truot=5., khoi=.3, cach=.005, chat=7, tu_va=True, ma=6.):
    m = o.modifiers.new('vai', 'CLOTH'); c = m.settings; c.quality = chat; c.mass = khoi; c.tension_stiffness = cang; c.compression_stiffness = nen; c.shear_stiffness = truot; c.bending_stiffness = uon; c.air_damping = 1.; c.tension_damping = c.compression_damping = c.shear_damping = 5; c.shrink_min = c.shrink_max = gian
    if ghim is not None: g = o.vertex_groups.new(name='ghim'); [g.add([int(i)], float(w), 'REPLACE') for i, w in ghim if w > .001]; c.vertex_group_mass = 'ghim'; c.pin_stiffness = 12
    q = m.collision_settings; q.collision_quality = 3; q.distance_min = cach; q.use_self_collision = tu_va; q.self_distance_min = cach; s = bpy.context.scene; s.frame_start = 1; s.frame_end = khung; m.point_cache.frame_start = 1; m.point_cache.frame_end = khung; t = time.time()
    for f in range(1, khung + 1): s.frame_set(f)
    P, F = lay(bpy, o); print('  thả', len(P), 'đỉnh', khung, 'khung', round(time.time() - t, 1), 's', P.min(0).round(3), P.max(0).round(3), flush=True); return P, F
def chan(bpy, V, F, day=.006): o = tao(bpy, 'va', V, F); o.modifiers.new('va', 'COLLISION'); o.collision.thickness_outer = day; o.collision.thickness_inner = .03; o.collision.cloth_friction = 7; return o
def san(bpy): return chan(bpy, [(-3, -3, 0), (3, -3, 0), (3, 3, 0), (-3, 3, 0)], [(0, 1, 2, 3)], .004)
def ao(so=9000, khung=40):
    """Áo chùng có tay: phủ kín chân, tay áo rộng."""
    bpy = bl(); q, J = xuong_dan(); W = {h: (J('lowerarm01' + t), J('wrist' + t)) for h, t in ((1, '.L'), (-1, '.R'))}
    def f(X):
        L, _ = khoi_than(X); L = [v - .026 for v in L]; r = np.hypot(X[..., 0] * .95, X[..., 1] + .09); z = np.clip(X[..., 2], 0, .5); vay = np.maximum(r - (.565 - .50 * z ** .85), np.maximum(X[..., 2] - .23, -X[..., 2] - .04)); L.append(vay)
        for h in (1, -1): E, C = W[h]; d = C - E; L.append(capsule(X, E - d * .1, E + d * 1.10, .066, .108))
        return gop_mem(L, .030)
    V, F = luoi_tu(f, (-.72, -.78, -.08), (.72, .60, .84), .016); V, F = chia_o(bpy, V, F, so); n = J('neck01')
    def g(P):
        r = np.maximum((P - (n + A(0, 0, .02))) @ (A(0, -.35, 1) / 1.06), .006 - P[:, 2])
        for h in (1, -1): E, C = W[h]; d = (C - E) / np.linalg.norm(C - E); q = P - C; t = q @ d; e = np.linalg.norm(q - t[:, None] * d, axis=1); r = np.maximum(r, np.minimum(t + .02, .135 - e))
        return r
    V, F = cat_ham(V, F, g); print('áo', len(V), len(F)); cv, cf = luoi_tu(lambda X: gop_mem(khoi_than(X)[0], .02) - .006, (-.62, -.70, -.02), (.62, .35, 1.02), .018); chan(bpy, cv, cf); san(bpy); o = tao(bpy, 'ao', V, F); ghim = [(i, np.clip((p[2] - n[2] + .05) / .04, 0, 1)) for i, p in enumerate(V)]; P, F = tha(bpy, o, khung, ghim, gian=-.045, uon=.22, nen=3., khoi=.32); luu('ao', P, V, F)
def luu(t, P, V, F): np.savez(TAM + f'dan-{t}.npz', P=P, V0=V, F=np.array([f if len(f) == 4 else (*f, f[-1]) for f in F]))
def mu(so=8000, khung=44):
    """Áo choàng trùm mũ: mở vạt trước, phủ vai, lưng, chạm đất."""
    bpy = bl(); q, J = xuong_dan(); H = J('head'); dau = H + A(0, -.020, .072)
    def f(X):
        L, _ = khoi_than(X); L = [v - .055 for v in L[:3]]
        for t in ('.L', '.R'): L += [capsule(X, J('clavicle' + t) + A(0, .03, 0), J('upperarm01' + t), .13, .125), capsule(X, J('upperarm01' + t), J('lowerarm01' + t), .118, .115)]
        e = (X - dau) / A(.128, .150, .165); L.append((np.linalg.norm(e, axis=-1) - 1) * .135); L.append(capsule(X, H - A(0, -.01, .10), H + A(0, .02, .02), .118, .12)); r = np.hypot(X[..., 0] * .90, X[..., 1] - .02); z = np.clip(X[..., 2], 0, .6); L.append(np.maximum(r - (.545 - .36 * (z / .6) ** .9), np.maximum(X[..., 2] - .56, -X[..., 2] - .04))); return gop_mem(L, .035)
    V, F = luoi_tu(f, (-.72, -.72, -.08), (.72, .66, 1.12), .016); V, F = chia_o(bpy, V, F, so)
    def g(P):
        x, y, z = np.abs(P[:, 0]), P[:, 1], P[:, 2]; ho = .058 + .34 * np.clip((.66 - z) / .52, 0, 1) ** .8; truoc = np.minimum(np.minimum(ho - x, (-.03 - y) * 1.), (.72 - z)); mat_ = np.minimum((1 - np.sqrt((P[:, 0] / .125) ** 2 + ((z - dau[2] + .010) / .158) ** 2)) * .14, H[1] - .050 - y); return np.maximum(np.maximum(truoc, mat_), .008 - z)
    V, F = cat_ham(V, F, g); print('mũ', len(V), len(F)); a = np.load(TAM + 'dan-ao.npz'); chan(bpy, a['P'], [tuple(dict.fromkeys(p)) for p in a['F'].tolist()], .009); cv, cf = luoi_tu(lambda X: np.minimum(gop_mem(khoi_than(X)[0], .02) - .012, (np.linalg.norm((X - dau - A(0, .004, 0)) / A(.100, .120, .138), axis=-1) - 1) * .11), (-.66, -.72, -.02), (.66, .40, 1.08), .018); chan(bpy, cv, cf); san(bpy); o = tao(bpy, 'mu', V, F); cai = lambda p: np.exp(-((abs(p[0]) - .06) / .035) ** 2 - ((p[2] - .675) / .03) ** 2) if p[1] < -.05 else 0; vanh = lambda p: .55 * np.exp(-((p[1] - (H[1] - .06)) / .025) ** 2) * (p[2] > .74); ghim = [(i, min(1, cai(p) + vanh(p))) for i, p in enumerate(V)]; P, F = tha(bpy, o, khung, ghim, gian=-.05, uon=.30, nen=3., khoi=.34); luu('mu', P, V, F)
if __name__ == '__main__': dict(than=than, ao=ao, mu=mu)[sys.argv[1]](*[int(x) for x in sys.argv[2:]])
