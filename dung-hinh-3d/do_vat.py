"""Đồ vật trong ván: bình thuốc, súng, dao, bom, phi tiêu, nến, bát nước, bát nhang, lá bài, khiên mây, mõ, quạ. Mỗi món một lưới, màu và chất liệu nằm ở đỉnh.
Hệ riêng từng món (mét, y lên, z ra trước): gốc ở chỗ tay cầm hoặc chỗ đặt xuống đất. -> TAM/dv_<tên>.npz ; goi: assets/do-vat.json"""
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, numpy as np; from khoi import *; from goi import RA, ghi_bin, i8, u8, xep_dinh
TAM, NG = os.environ['TAM'], os.environ['NGUON']
class Do:
    """Gom các mảnh: hình, màu, nhám, kim loại, tự sáng, nhóm chuyển động."""
    def __init__(s): s.L = []; s.o = 0
    def them(s, P, T, C, r=.5, kim=0., sang=0., nhom=0, N=None):
        P = np.asarray(P, 'f8'); T = np.asarray(T); n = len(P); f = lambda v, k=None: np.broadcast_to(np.asarray(v, 'f8'), (n,) if k is None else (n, k)); s.L.append((P, phap(P, T) if N is None else N, T + s.o, f(C, 3), f(r), f(kim), f(sang), f(nhom))); s.o += n; return s
    def xoay(s, Q, C, r=.5, kim=0., sang=0., canh=20, goc=(0, 0, 0), nhom=0, bien=None):
        """Tiện tròn: Q = [(bán kính, cao)...]."""
        Q = duong([(a, b, 0) for a, b in Q], max(len(Q) * 4, 12))[:, :2] if len(Q) > 3 else np.array(Q, 'f8'); g = np.linspace(0, 2 * np.pi, canh + 1); V = np.stack([Q[:, :1] * np.cos(g), np.repeat(Q[:, 1:2], canh + 1, 1), Q[:, :1] * np.sin(g)], -1); V = V if bien is None else bien(V); V = V + A(*goc); k = Kho(); k.tam(V, 'son', None, lat=True); q = k.gop(); return s.them(q['P'], q['T'], C(q['P']) if callable(C) else C, r, kim, sang, nhom, q['N'])
    def ong(s, P, ra, C, r=.6, kim=0., sang=0., canh=7, n=14, nhom=0): Q = duong(P, n); ra = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(np.atleast_1d(ra))) if np.ndim(ra) else [0, 1], ra if np.ndim(ra) else [ra, ra]); k = Kho(); k.ong(Q, ra, 'son', canh); q = k.gop(); return s.them(q['P'], q['T'], C, r, kim, sang, nhom, q['N'])
    def tam(s, V, C, r=.6, kim=0., sang=0., nhom=0, hai=True):
        for l in ((0, 1) if hai else (0,)): k = Kho(); k.tam(np.asarray(V, 'f8'), 'son', None, lat=bool(l)); q = k.gop(); s.them(q['P'], q['T'], C if np.ndim(C) < 3 else np.asarray(C).reshape(-1, 3), r, kim, sang, nhom, q['N'])
        return s
    def luu(s, ten): P, N, T, C, r, k, e, b = (np.concatenate([x[i] for x in s.L]) for i in range(8)); np.savez(TAM + f'dv_{ten}.npz', P=P, N=N, T=T, C=C, M=np.stack([r, k, e, b], 1)); print(ten, len(P), 'đỉnh', len(T), 'mặt', P.min(0).round(3), P.max(0).round(3), flush=True)
def cau(d, c, r, C, ra=.4, kim=0., sang=0., nhom=0, n=14): r = np.broadcast_to(np.asarray(r, 'f8'), (3,)); a, b = np.linspace(-np.pi / 2, np.pi / 2, n), np.linspace(0, 2 * np.pi, n * 2 - 3); V = np.stack([np.cos(a)[:, None] * np.cos(b), np.repeat(np.sin(a)[:, None], len(b), 1), np.cos(a)[:, None] * np.sin(b)], -1); k = Kho(); k.tam(V * r + A(*c), 'son', None, lat=True, N=chuan(V / r)); q = k.gop(); return d.them(q['P'], q['T'], C(q['P']) if callable(C) else C, ra, kim, sang, nhom, q['N'])
# ───────── tự nặn
def binh():
    d = Do(); d.xoay([(.0, -.052), (.022, -.052), (.036, -.036), (.040, -.018), (.032, .004), (.0165, .016), (.017, .024), (.026, .036), (.025, .050), (.013, .062), (.0095, .070), (.0095, .082), (.0125, .085)], (.9, .9, .9), .08, 0, .0, 26, nhom=1); d.xoay([(.0, -.048), (.020, -.048), (.033, -.034), (.0365, -.018), (.029, .002), (.0, .002)], (1, 1, 1), .2, 0, 1., 20, nhom=2); d.xoay([(.0095, .080), (.0100, .098), (.0, .100)], (.36, .20, .10), .8, 0, 0, 12); g = np.linspace(0, 2 * np.pi, 40); d.ong(np.stack([np.cos(g) * .0165, .020 + .001 * np.sin(g * 6), np.sin(g) * .0165], 1), .0022, (.62, .05, .04), .7, canh=5, n=40); d.ong([(.016, .020, .004), (.024, .004, .008), (.021, -.018, .012)], .0018, (.62, .05, .04), .7, canh=4); d.luu('binh')
def bom():
    d = Do(); cau(d, (0, 0, 0), .078, lambda P: A(.035, .036, .042) * (1 + .35 * nhieu(P, .02, 3, 3))[:, None], .42, .55, n=20); d.xoay([(.022, .070), (.024, .092), (.017, .094), (.0, .094)], (.30, .22, .10), .35, .9, 0, 16); d.ong([(0, .090, 0), (.006, .112, .004), (.022, .128, .002), (.030, .150, -.006)], .0042, (.55, .47, .32), .9, canh=6, n=12); g = np.linspace(0, 2 * np.pi, 48); [d.ong(np.stack([np.cos(g) * .0795 * math.cos(a), np.sin(g) * .0795, np.cos(g) * .0795 * math.sin(a)], 1), .0035, (.42, .05, .03), .8, canh=5, n=48) for a in (.3, 1.87)]; d.luu('bom')
def phitieu():
    d = Do(); n = 4; P, T = [], []
    for i in range(n * 2): a = i * np.pi / n; r = .052 if i % 2 == 0 else .0155; P += [(r * math.cos(a), r * math.sin(a), 0)]
    v = np.array(P); L = [];
    for s_ in (1, -1):
        c = A(0, 0, .0036 * s_)
        for i in range(n * 2): a, b = v[i], v[(i + 1) % (n * 2)]; q = np.array([c, a, b]); L.append((q if s_ > 0 else q[::-1]))
    for q in L: d.them(q, [(0, 1, 2)], (.30, .32, .36), .22, .95)
    g = np.linspace(0, 2 * np.pi, 17); [d.ong(np.stack([np.cos(g) * .0075, np.sin(g) * .0075, 0 * g + z], 1), .0016, (.10, .10, .11), .4, .9, canh=5, n=17) for z in (.003, -.003)]; d.luu('phitieu')
def nen():
    d = Do(); d.xoay([(.0, .0), (.046, .0), (.050, .006), (.047, .010), (.014, .013), (.011, .030), (.016, .034), (.016, .042), (.0, .042)], (.50, .33, .10), .30, .9, 0, 24); d.xoay([(.0135, .038), (.0138, .100), (.0125, .150), (.0115, .152), (.004, .149), (.0, .149)], lambda P: np.where(P[:, 1:2] > .12, A(.95, .72, .42), A(.86, .80, .66)) * 1., .45, 0, .16, 18, bien=lambda V: V + (nhieu(V, .012, 4, 2) * .0014)[..., None] * A(1, 0, 1)); d.ong([(0, .149, 0), (.001, .158, .001), (.003, .163, 0)], .0011, (.02, .015, .01), .9, canh=4, n=6); [d.ong([(.013 * math.cos(a), .148, .013 * math.sin(a)), (.0155 * math.cos(a), .125 - .02 * i, .0155 * math.sin(a)), (.0150 * math.cos(a), .112 - .022 * i, .0150 * math.sin(a))], (.0016, .0024, .0028), (.9, .82, .66), .4, 0, .12, 6, 8) for i, a in enumerate((.4, 2.3, 4.4))]; d.luu('nen')
def bat():
    d = Do(); m = lambda P: np.where((np.abs(P[:, 1:2] - .040) < .0045) | (np.abs(P[:, 1:2] - .012) < .002), A(.05, .10, .36), A(.78, .80, .78)) * 1.; d.xoay([(.0, .0), (.030, .0), (.031, .008), (.038, .010), (.066, .030), (.079, .056), (.0805, .061), (.077, .060), (.062, .032), (.034, .015), (.0, .013)], m, .18, 0, 0, 34); g = np.linspace(0, 2 * np.pi, 33); r = np.linspace(0, .0735, 7); d.tam(np.stack([r[:, None] * np.cos(g), np.full((7, 33), .050), r[:, None] * np.sin(g)], -1), (.02, .05, .06), .04, 0, 0, 3, hai=False); d.luu('bat')
def nhang():
    d = Do(); m = lambda P: np.where((np.abs(P[:, 1:2] - .055) < .012) & (np.sin(np.arctan2(P[:, 2:3], P[:, 0:1]) * 9) > -.1), A(.06, .13, .42), A(.72, .74, .71)) * 1.; d.xoay([(.0, .0), (.050, .0), (.054, .006), (.072, .030), (.080, .062), (.082, .088), (.078, .090), (.074, .070), (.0, .070)], m, .20, 0, 0, 30); r = np.random.RandomState(3); g = np.linspace(0, 2 * np.pi, 25); q = np.linspace(0, .075, 6); V = np.stack([q[:, None] * np.cos(g), .076 + .010 * nhieu(np.stack([q[:, None] * np.cos(g), 0 * g[None] + 0 * q[:, None], q[:, None] * np.sin(g)], -1), .02, 4, 2), q[:, None] * np.sin(g)], -1); d.tam(V, (.42, .38, .33), .95, hai=False)
    for i, (x, z, a, b) in enumerate(((-.010, .004, -.10, .02), (.004, -.006, .02, -.04), (.012, .008, .12, .06))): p = A(x, .072, z); h = A(a, 1, b) * .200; d.ong([p, p + h * .4], .0016, (.55, .06, .05), .8, canh=5, n=3); d.ong([p + h * .4, p + h], .0026, (.36, .20, .09), .95, canh=6, n=4); cau(d, p + h, .0034, (1., .25, .04), .9, 0, 1., n=6)
    d.luu('nhang')
def labai():
    d = Do(); w, h, r = .063, .092, .008; P = []; [P.append((sx * (w / 2 - r) + r * math.cos(a), sy * (h / 2 - r) + r * math.sin(a), 0)) for sx, sy, a0 in ((1, 1, 0), (-1, 1, 1), (-1, -1, 2), (1, -1, 3)) for a in np.linspace(a0 * np.pi / 2, (a0 + 1) * np.pi / 2, 5)]; P = np.array(P); n = len(P)
    for z, g in ((.0007, 1), (-.0007, -1)): V = np.concatenate([[[0, 0, z]], P + A(0, 0, z)]); T = np.array([(0, i + 1, (i + 1) % n + 1) for i in range(n)]); d.them(V, T if g > 0 else T[:, ::-1], (.8, .75, .62) if g > 0 else (.35, .03, .03), .45, 0, 0, 4 if g > 0 else 5)
    d.luu('labai')
def khien():
    """Khiên mây đan xoáy."""
    d = Do(); R = .30; n = 1500; t = np.linspace(.02, 1, n); g = t * 2 * np.pi * 21; h = .085 * (1 - t ** 2) ; r_ = R * t; P = np.stack([r_ * np.cos(g), r_ * np.sin(g), h], 1); k = Kho(); k.ong(P, np.full(n, .0078), 'son', 5); q = k.gop(); s_ = q['P']; c = A(.52, .33, .15) * (.75 + .5 * nhieu(s_, .05, 3, 3))[:, None] * np.where(np.sin(np.arctan2(s_[:, 1], s_[:, 0]) * 24 + np.hypot(s_[:, 0], s_[:, 1]) * 210) > .72, .55, 1.)[:, None]; d.them(q['P'], q['T'], c, .55, 0, 0, 0, q['N']); g = np.linspace(0, 2 * np.pi, 64); d.ong(np.stack([np.cos(g) * R, np.sin(g) * R, 0 * g], 1), .013, (.30, .15, .06), .5, canh=8, n=64); d.xoay([(.0, .0), (.050, .0), (.046, .018), (.022, .034), (.0, .037)], (.55, .36, .12), .3, .9, 0, 24, bien=lambda V: V[..., [0, 2, 1]] * A(1, 1, 1) + A(0, 0, .078)); d.luu('khien')
def mo():
    """Mõ gỗ và dùi."""
    d = Do(); cau(d, (0, 0, 0), (.115, .085, .082), lambda P: A(.40, .16, .06) * (.8 + .5 * nhieu(P * A(1, 4, 4), .05, 3, 3))[:, None], .30, 0, n=22); cau(d, (0, -.012, .066), (.098, .012, .030), (.02, .010, .006), .9, n=12); d.ong([(-.09, .06, 0), (-.05, .105, 0), (.05, .105, 0), (.09, .06, 0)], .012, (.34, .13, .05), .35, canh=8, n=14); d.ong([(.10, -.03, .16), (.24, .05, .22)], .0075, (.50, .30, .14), .5, canh=7, n=6); cau(d, (.09, -.036, .156), .020, (.52, .32, .16), .5, n=10); d.luu('mo')
def qua():
    """Quạ: thân, đầu, mỏ; hai cánh nhiều lông rời (nhóm 1 trái, 2 phải), đuôi, chân. Đậu tại gốc, mặt ra +z."""
    from mat_na import Mat; m = Mat(.42, (-9, -20, -2), (9, 20, 26)); m.e((0, 1.5, 9.0), (5.2, 8.6, 5.4), 1, xoay(0, 0, 0)).k((0, -4, 11), (0, -8.8, 16.2), 4.6, 3.4, 3).e((0, -9.4, 17.0), (3.3, 3.9, 3.3), 1.5).k((0, 6, 8.4), (0, 13, 5.6), 3.8, 1.7, 3); m.cho = (0, 0, 1, 1, 0); P, F = m.xuat(1500, False); W = lambda p: np.stack([p[..., 0], p[..., 2], -p[..., 1]], -1) / 100.; d = Do(); den = A(.012, .013, .020); d.them(W(P), F, den * (1 + .5 * nhieu(P, 2.5, 2, 3))[:, None], .42, .15); d.ong(W(np.array([(0, -12.2, 17.3), (0, -15.5, 17.1), (0, -18.4, 15.9)])), (.0150, .0105, .0012), (.030, .028, .028), .25, canh=8, n=9); d.ong(W(np.array([(0, -12.0, 15.9), (0, -15.0, 15.6), (0, -17.0, 15.1)])), (.0095, .0065, .001), (.022, .02, .02), .3, canh=7, n=8); [cau(d, W(A(g * 2.55, -11.0, 17.9)), .0052, (.02, .012, .008), .05, n=9) for g in (1, -1)]
    for g in (1, -1):   # cánh xếp: nhóm lông dài phủ chồng
        for i in range(11): t = i / 10; go = A(g * (4.6 - .3 * t), -3.6 + 4.2 * t, 12.6 - 2.6 * t); L = 9.5 + 6.5 * t; h = chuan(A(g * .05, 1., -.34 - .08 * t)); u = np.linspace(0, 1, 6); w = np.sin(np.pi * np.clip(.18 + .82 * u, 0, 1)) ** .55 * (1.35 + .25 * t); b = chuan(np.cross(h, A(g, 0, .25))); V = go + h * (u * L)[:, None] ; V = np.stack([V + b * w[:, None], V + A(g * .32, 0, 0), V - b * w[:, None]], 1); d.tam(W(V), den * (.8 + .5 * (i % 2)), .38, .2, 0, 1 if g > 0 else 2)
        for i in range(8): x = i / 7; go = A(g * 4.4, -4.5 + 6 * x, 13.6 - 1.2 * x); h = chuan(A(g * .12, 1., -.42)); u = np.linspace(0, 1, 4); w = np.sin(np.pi * np.clip(.25 + .75 * u, 0, 1)) ** .6 * 1.5; b = chuan(np.cross(h, A(g, 0, .3))); V = go + h * (u * 5.2)[:, None]; V = np.stack([V + b * w[:, None], V + A(g * .5, 0, 0), V - b * w[:, None]], 1); d.tam(W(V), den * 1.25, .36, .2, 0, 1 if g > 0 else 2)
        for (a, b_) in (((g * 2.0, .4, 5.2), (g * 2.1, .2, .4)),): d.ong(W(np.array([a, b_])), .0042, (.03, .028, .028), .6, canh=6, n=4); [d.ong(W(np.array([b_, (b_[0] + 1.6 * dx, b_[1] - 3.0 * dy, .35)])), (.0036, .0022), (.03, .028, .028), .6, canh=5, n=4) for dx, dy in ((-.7, 1), (0, 1.15), (.7, 1), (0, -.8))]
    for i in range(7): x = (i - 3) / 3; h = chuan(A(x * .20, 1., -.24)); u = np.linspace(0, 1, 5); w = np.interp(u, [0, .5, .85, 1], [.7, 1.15, 1.25, .5]); V = A(x * 1.2, 11.5, 6.3 + .1 * (i % 2)) + h * (u * 11.5)[:, None]; V = np.stack([V - A(1, 0, 0) * w[:, None], V + A(0, 0, .25), V + A(1, 0, 0) * w[:, None]], 1); d.tam(W(V), den, .4, .2)
    d.luu('qua')
def nonla():
    """Nón lá: đội trên đầu, gốc ở đỉnh đầu."""
    d = Do(); m = lambda P: A(.72, .62, .42) * (.82 + .22 * np.sin(np.arctan2(P[:, 2], P[:, 0]) * 40) * .4 + .12 * (np.sin(P[:, 1] * 420) > .8))[:, None]; d.xoay([(.0, .150), (.05, .108), (.13, .042), (.235, -.040)], m, .62, 0, 0, 44); d.xoay([(.235, -.040), (.236, -.044), (.13, .036), (.05, .100), (.0, .140)], (.40, .32, .20), .8, 0, 0, 44); g = np.linspace(0, 2 * np.pi, 60); d.ong(np.stack([np.cos(g) * .235, 0 * g - .042, np.sin(g) * .235], 1), .0030, (.52, .40, .22), .6, canh=5, n=60); d.luu('nonla')
# ───────── lấy từ Poly Haven: rút gọn, lấy màu từ ảnh vào đỉnh
def ph(ten, nguon, so, bien, bo=(), sac=(1, 1, 1)):
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=NG + f'khoi/{nguon}/{nguon}.gltf'); L = [o for o in bpy.data.objects if o.type == 'MESH' and not any(b in o.name for b in bo)]; d = Do(); tong = sum(len(o.data.polygons) for o in L)
    for o in L:
        me = o.data; nt = [m.node_tree for m in me.materials if m]; im = {}
        for t in nt:
            p = next((n for n in t.nodes if n.type == 'BSDF_PRINCIPLED'), None)
            if not p: continue
            def tim(s_):
                L_ = p.inputs[s_].links
                while L_:
                    n = L_[0].from_node
                    if n.type == 'TEX_IMAGE': return n.image
                    L_ = next((i.links for i in n.inputs if i.links), None)
            for k, s_ in (('mau', 'Base Color'), ('nham', 'Roughness')):
                q = tim(s_)
                if q: a = np.empty(q.size[0] * q.size[1] * 4, 'f4'); q.pixels.foreach_get(a); im[k] = a.reshape(q.size[1], q.size[0], 4)
        md = o.modifiers.new('d', 'DECIMATE'); md.ratio = min(1, so / tong); md.use_collapse_triangulate = True; e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); mw = np.array(o.matrix_world); P = np.array([v.co for v in e.vertices]) @ mw[:3, :3].T + mw[:3, 3]; T = np.array([p.vertices[:] for p in e.polygons]); uv = np.zeros((len(P), 2)); ul = e.uv_layers[0].data; [uv.__setitem__(v, ul[l].uv[:]) for p in e.polygons for v, l in zip(p.vertices, p.loop_indices)]
        def lay(a): x, y = np.clip((uv[:, 0] % 1) * a.shape[1], 0, a.shape[1] - 1).astype(int), np.clip((uv[:, 1] % 1) * a.shape[0], 0, a.shape[0] - 1).astype(int); return a[y, x]
        tt = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4); C = tt(lay(im['mau'])[:, :3]) if 'mau' in im else np.full((len(P), 3), .3); R = lay(im['nham']) if 'nham' in im else np.full((len(P), 4), .5); d.them(bien(P), T, np.clip(C * A(*sac), 0, 1), np.clip(R[:, 1], .15, 1), np.clip(R[:, 2], 0, 1) if 'nham' in im else 0)
    d.luu(ten)
W3 = lambda p: np.stack([p[..., 0], p[..., 2], -p[..., 1]], -1)
def sung(): ph('sung', 'bolt_action_rifle_7_62', 4200, lambda p: W3(np.stack([-p[:, 1], -p[:, 0] - .12, p[:, 2] + .02], 1) * .92), ('_scope', '_bullet'))
def dao(): ph('dao', 'ornate_medieval_dagger', 2600, lambda p: np.stack([p[:, 1], p[:, 2] + .02, p[:, 0]], 1), ('scabbard',))
def guom(): ph('guom', 'wooden_handle_saber', 2400, lambda p: np.stack([p[:, 0], p[:, 2] + .03, p[:, 1]], 1))
def xem(nguon): bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=NG + f'khoi/{nguon}/{nguon}.gltf'); P = np.concatenate([np.array([o.matrix_world @ v.co for v in o.data.vertices]) for o in bpy.data.objects if o.type == 'MESH']); print(nguon, len(P), P.min(0).round(3), P.max(0).round(3))
TEN = 'binh bom phitieu nen bat nhang labai khien mo qua nonla sung dao guom'.split()
def goi():
    P, N, C, M, T, moc = [], [], [], [], [], []; o = ti = 0; g = lambda c: u8(np.clip(c, 0, 1) ** (1 / 2.2))
    for t in TEN:
        q = np.load(TAM + f'dv_{t}.npz'); co = float(np.abs(q['P']).max()) * 1.001; od, f = xep_dinh(q['P'], q['T']); P.append(np.concatenate([np.round(q['P'][od] / co * 32767).astype('i2'), np.zeros((len(od), 1), 'i2')], 1)); N.append(np.concatenate([i8(q['N'][od]), np.zeros((len(od), 1), 'i1')], 1)); C.append(np.concatenate([g(q['C'][od]), np.round(q['M'][od, 3:]).astype('u1')], 1)); M.append(np.concatenate([u8(q['M'][od, :3]), np.zeros((len(od), 1), 'u1')], 1)); T.append(f + o); moc.append(dict(ten=t, dau=ti, so=f.size, co=round(co, 5))); o += len(od); ti += f.size
    ghi_bin('do-vat.json', dict(moc=moc), dict(P=np.concatenate(P).ravel(), N=np.concatenate(N).ravel(), C=np.concatenate(C).ravel(), M=np.concatenate(M).ravel(), T=np.concatenate(T).astype('u4').ravel())); print('đỉnh', o, 'mặt', ti // 3)
if __name__ == '__main__':
    for t in sys.argv[1:]: xem(t[4:]) if t.startswith('xem:') else globals()[t]()
