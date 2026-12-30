"""Đóng gói dân làng: áo chùng, áo choàng, bàn tay, đầu tối trong mũ; 26 xương; độ khuất; khoảng cách tới mép vải để vẽ viền thổ cẩm. -> assets/dan.json"""
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, numpy as np; from khoi import phap, tamgiac, chuan, nhieu; from goi import *; from xuong import GIU; from scipy.spatial import cKDTree; from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import dijkstra
from mathutils.bvhtree import BVHTree; from mathutils import Vector
TAM = os.environ['TAM']; MH = os.environ['MHD']; A = lambda *x: np.array(x, 'f8')
XG = ['goc', 'hong', 'lung', 'nguc', 'co', 'dau'] + [k + t for t in ('.L', '.R') for k in ('vai', 'canh', 'cang', 'ban', 'cai1', 'cai2', 'tro1', 'tro2', 'ba1', 'ba2')]; CHA = {'goc': -1, 'hong': 0, 'lung': 1, 'nguc': 2, 'co': 3, 'dau': 4}
for t in ('.L', '.R'):
    for k, c in (('vai', 'nguc'), ('canh', 'vai' + t), ('cang', 'canh' + t), ('ban', 'cang' + t), ('cai1', 'ban' + t), ('cai2', 'cai1' + t), ('tro1', 'ban' + t), ('tro2', 'tro1' + t), ('ba1', 'ban' + t), ('ba2', 'ba1' + t)): CHA[k + t] = XG.index(c)
IX = {k: i for i, k in enumerate(XG)}
def anh_xa(k):
    t = k[-2:] if k[-2:] in ('.L', '.R') else ''; b = k[:-2] if t else k
    if b == 'root': return 'hong'
    if b in ('spine05', 'spine04', 'spine03'): return 'lung'
    if b in ('spine02', 'spine01'): return 'nguc'
    if b.startswith('neck'): return 'co'
    if b in ('head', 'jaw', 'eye'): return 'dau'
    if b in ('clavicle', 'shoulder01'): return 'vai' + t
    if b.startswith('upperarm'): return 'canh' + t
    if b.startswith('lowerarm'): return 'cang' + t
    if b == 'wrist' or b.startswith('meta'): return 'ban' + t
    f, j = int(b[6]), int(b[8]); return (('cai' if f == 1 else 'tro' if f == 2 else 'ba') + ('1' if (j < 3 if f == 1 else j == 1) else '2')) + t
q = np.load(TAM + 'dan-than.npz'); G = {k: i for i, k in enumerate(GIU)}; dau, duoi = q['dau'], q['duoi']; J = {k: dau[G[k]] for k in GIU}; tb = lambda *k: np.mean([J[x] for x in k], 0)
KHOP = {'goc': A(0, 0, 0), 'hong': J['root'], 'lung': J['spine04'], 'nguc': J['spine02'], 'co': J['neck01'], 'dau': J['head']}
for t in ('.L', '.R'): KHOP.update({'vai' + t: J['clavicle' + t], 'canh' + t: J['upperarm01' + t], 'cang' + t: J['lowerarm01' + t], 'ban' + t: J['wrist' + t], 'cai1' + t: J['finger1-1' + t], 'cai2' + t: J['finger1-3' + t], 'tro1' + t: J['finger2-1' + t], 'tro2' + t: J['finger2-2' + t], 'ba1' + t: tb(*[f'finger{i}-1' + t for i in (3, 4, 5)]), 'ba2' + t: tb(*[f'finger{i}-2' + t for i in (3, 4, 5)])})
def rut_gon(P, F, so):
    """Rút bớt mặt, giữ mép; trả về lưới tam giác."""
    me = bpy.data.meshes.new('r'); me.from_pydata(P.tolist(), [], [tuple(dict.fromkeys(f)) for f in F.tolist()]); o = bpy.data.objects.new('r', me); bpy.context.scene.collection.objects.link(o); n = len(tamgiac(F)); m = o.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, so / n); m.use_collapse_triangulate = True; e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); V = np.array([v.co for v in e.vertices], 'f8'); T = np.array([p.vertices[:] for p in e.polygons], 'i8'); bpy.data.objects.remove(o); return V, T
def mep(P, T):
    """Khoảng cách (dọc mặt vải) tới mép hở gần nhất và vị trí dọc theo mép (mét), đo tới đúng đoạn mép chứ không phải tới đỉnh gần nhất."""
    E = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); k = np.sort(E, 1); u, i, c = np.unique(k, axis=0, return_index=True, return_counts=True); b = u[c == 1]; n = len(P); ke = {}; [(ke.setdefault(a, []).append(z), ke.setdefault(z, []).append(a)) for a, z in b.tolist()]; con = set(ke); S = np.zeros(n); vong = -np.ones(n, int); nv = 0; day, dai = [], []
    while con:
        a = con.pop(); d = 0.; vong[a] = nv; S[a] = 0; truoc = a; day.append([a])
        while True:
            t = [x for x in ke[truoc] if x in con]
            if not t: break
            x = t[0]; con.discard(x); d += np.linalg.norm(P[x] - P[truoc]); S[x] = d; vong[x] = nv; truoc = x; day[-1].append(x)
        dai.append(d + np.linalg.norm(P[a] - P[truoc])); nv += 1
    w = np.linalg.norm(P[u[:, 0]] - P[u[:, 1]], axis=1); g = coo_matrix((np.concatenate([w, w]), (np.concatenate([u[:, 0], u[:, 1]]), np.concatenate([u[:, 1], u[:, 0]]))), (n, n)).tocsr(); m = np.unique(b); D, _, ng = dijkstra(g, indices=m, min_only=True, return_predecessors=True, limit=.5); D = np.where(np.isfinite(D), D, .5); s = np.where(ng >= 0, S[np.maximum(ng, 0)], 0); vi = {x: k for q in day for k, x in enumerate(q)}
    for i in np.where((ng >= 0) & (vong < 0) & (D < .16))[0]:
        j = ng[i]; q = day[vong[j]]; k = vi[j]; l0 = max(np.linalg.norm(P[i] - P[j]), 1e-9); gan = None
        for a, z, s0 in ((q[k - 1], j, S[j] - np.linalg.norm(P[j] - P[q[k - 1]])), (j, q[(k + 1) % len(q)], S[j])):
            e = P[z] - P[a]; t = np.clip((P[i] - P[a]) @ e / max(e @ e, 1e-12), 0, 1); d = np.linalg.norm(P[i] - P[a] - t * e); gan = min(gan or (9, 0), (d, s0 + t * np.linalg.norm(e)))
        s[i] = gan[1] % dai[vong[j]]; D[i] *= gan[0] / l0
    vg = np.where(ng >= 0, vong[np.maximum(ng, 0)], -1); return D, s, vg, g, vong, np.array(dai)
def bon(W):
    """Giữ bốn xương nặng nhất."""
    i = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, i, 1); w = np.round(w / np.maximum(w.sum(1, keepdims=True), 1e-9) * 255); w[:, 0] += 255 - w.sum(1); return i.astype('u1'), w.astype('u1')
def doan(X, a, b): d = b - a; t = np.clip(((X - a) @ d) / (d @ d), 0, 1); return np.linalg.norm(X - a - t[:, None] * d, axis=1), ((X - a) @ d) / (d @ d)
def muot(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
PH, moc = [], []
def them(P, N, T, W, X, loai): PH.append((P, N, T, W, X, np.full(len(P), loai)))
def vai_ao(ten, so, loai):
    d = np.load(TAM + f'dan-{ten}.npz'); P0, F0 = d['P'], d['F']; N0 = phap(P0, tamgiac(F0)); P, T = rut_gon(P0, F0, so); k = cKDTree(P0); _, i = k.query(P, 3); N = chuan(N0[i].mean(1)); n0 = phap(P, T); N = np.where((N * n0).sum(1, keepdims=True) < 0, n0, N); huong = np.sign((N * (P - A(0, .02, .45))).sum(1).mean()); N, T = (N, T) if huong > 0 else (-N, T[:, ::-1]); D, S, vg, g, vong, dai = mep(P, T); W = np.zeros((len(P), len(XG))); z = P[:, 2]
    w = {'lung': np.exp(-((z - .40) / .13) ** 2), 'nguc': np.exp(-((z - .60) / .13) ** 2), 'hong': np.exp(-((z - .22) / .10) ** 2) * .6}; [W.__setitem__((slice(None), IX[a]), b) for a, b in w.items()]; W[:, 0] = muot(.40, .10, z) * 3 + 1e-3
    for t, h in (('.L', 1), ('.R', -1)):
        S_, E_, C_ = KHOP['canh' + t], KHOP['cang' + t], KHOP['ban' + t]
        if ten == 'ao':
            r = np.where((np.abs(np.where(vong >= 0, 1, 0)) > 0) & (np.linalg.norm(P - C_, axis=1) < .19))[0]; gd = dijkstra(g, indices=r, min_only=True, limit=1.2); gd = np.where(np.isfinite(gd), gd, 9.); L = np.linalg.norm(E_ - C_); a = muot(L + .07, L - .07, gd); b = muot(L + .30, L + .16, gd) * (1 - a); c = muot(L + .46, L + .28, gd) * (1 - a - b); tay = np.clip(a + b, 0, 1); W *= (1 - np.clip(a + b + c * .7, 0, 1))[:, None]; W[:, IX['cang' + t]] += a; W[:, IX['canh' + t]] += b; W[:, IX['vai' + t]] += c * .7
        else:
            d1, t1 = doan(P, S_, E_); d2, _ = doan(P, E_, C_); a = np.exp(-(np.maximum(d1 - .10, 0) / .085) ** 2) * muot(-.25, .30, t1) * .84 * muot(.16, .36, z); b = np.exp(-(np.maximum(d2 - .09, 0) / .07) ** 2) * .55 * muot(.18, .34, z); s = np.exp(-(np.linalg.norm(P - S_, axis=1) / .13) ** 2) * .5; W *= (1 - np.clip(a + b, 0, .92))[:, None]; W[:, IX['canh' + t]] += a; W[:, IX['cang' + t]] += b * .7; W[:, IX['vai' + t]] += s * .5
    if ten == 'mu': h = muot(.715, .80, z + .10 * np.clip((P[:, 1] + .05) * 1., -.1, .25)); c = np.exp(-((z - .735) / .045) ** 2) * (1 - h); W *= (1 - np.clip(h + c * .8, 0, 1))[:, None]; W[:, IX['dau']] += h; W[:, IX['co']] += c * .8
    W /= W.sum(1, keepdims=True); 
    for _ in range(5):   # làm mượt trọng số trên mặt vải
        E = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); E = np.concatenate([E, E[:, ::-1]]); M = np.zeros_like(W); np.add.at(M, E[:, 0], W[E[:, 1]]); W = .5 * W + .5 * M / np.maximum(np.bincount(E[:, 0], minlength=len(P)), 1)[:, None]
    # co giãn nhẹ để mỗi vòng mép chứa một số nguyên nhịp hoa văn (áo choàng 1/32 m, áo chùng 1/16 m), hai đầu gặp nhau khít
    nh = 1 / (32 if loai == 1 else 16); lv = dai[np.maximum(vg, 0)]; dv = np.maximum(1, np.round(lv / nh)) * nh; X = np.stack([np.clip(D / .20, 0, 1), S * dv / lv, np.clip(vg, 0, 15) / 15., np.where(vg >= 0, dv, 0)], 1); print(ten, len(P), 'đỉnh', len(T), 'mặt, mép', D.max().round(2)); them(P, N, T, W, X, loai)
vai_ao('ao', 3400, 0); vai_ao('mu', 4400, 1)
# phần áo trong bị áo choàng che kín: bỏ hẳn; sát mép hở thì ép vào trong một chút, tay cử động không lòi ra ngoài
Pa, Na, Ta, Wa, Xa, La = PH[0]; bm = BVHTree.FromPolygons(PH[1][0].tolist(), PH[1][2].tolist()); che = np.array([(lambda h: h[0] is not None and h[3] < .10)(bm.ray_cast(Vector(p - n * .02), Vector(n), .12)) or (lambda h: h[0] is not None)(bm.ray_cast(Vector(p + n * .002), Vector((-n).tolist()), .02)) for p, n in zip(Pa, Na)]); kd = cKDTree(Pa[~che]); xa = kd.query(Pa)[0] * che; bo = xa > .17; giu = ~bo[Ta].all(1); Pa = Pa - Na * (np.clip(xa / .03, 0, 1) * .022)[:, None]; print('áo trong: che', che.mean().round(2), 'bỏ mặt', (~giu).sum(), '/', len(giu)); PH[0] = (Pa, Na, Ta[giu], Wa, Xa, La)
# bàn tay: da lấy từ ảnh MakeHuman, đổ vào màu đỉnh
import nguoi
V, UV, NH = nguoi.doc_obj(nguoi.MH + '/3dobjs/base.obj'); f, fu = NH['body']; P = q['P']; W0 = q['W']; f4 = np.array([x if len(x) == 4 else [*x, x[-1]] for x in f]); u4 = np.array([x if len(x) == 4 else [*x, x[-1]] for x in fu]); Wm = np.zeros((len(P), len(XG))); [Wm.__setitem__((slice(None), IX[anh_xa(k)]), Wm[:, IX[anh_xa(k)]] + W0[:, i]) for i, k in enumerate(GIU)]
import glob; from PIL import Image; da = sorted(glob.glob(MH + '/skins/textures/middleage_lightskinned_male_diffuse.png') + glob.glob(MH + '/skins/textures/*lightskinned_male*.png')); im = np.asarray(Image.open(da[0]).convert('RGB')).astype('f4') / 255; im = np.where(im <= .04045, im / 12.92, ((im + .055) / 1.055) ** 2.4); print('da', os.path.basename(da[0]))
mau = np.zeros((len(P), 3)); dem = np.zeros(len(P)); uu = UV[u4.ravel()]; vv = f4.ravel(); y = np.clip(((1 - uu[:, 1]) * im.shape[0]).astype(int), 0, im.shape[0] - 1); x = np.clip((uu[:, 0] * im.shape[1]).astype(int), 0, im.shape[1] - 1); np.add.at(mau, vv, im[y, x]); np.add.at(dem, vv, 1); mau /= np.maximum(dem, 1)[:, None]
for t in ('.L', '.R'):
    C_, E_ = KHOP['ban' + t], KHOP['cang' + t]; d = chuan((C_ - E_)[None])[0]; g = f4[((P[f4].mean(1) - C_) @ d > -.075) & (np.linalg.norm(P[f4].mean(1) - C_, axis=1) < .26)]; v = np.unique(g); m = -np.ones(len(P), int); m[v] = np.arange(len(v)); Pv = P[v]; Fv = m[g]; N0 = phap(Pv, tamgiac(Fv)); Pr, Tr = rut_gon(Pv, Fv, 1250); k = cKDTree(Pv); dd, i = k.query(Pr, 3); w = 1 / (dd + 1e-5); w /= w.sum(1, keepdims=True); N = chuan((N0[i] * w[..., None]).sum(1)); Wv = (Wm[v][i] * w[..., None]).sum(1); Wv[:, [j for j in range(len(XG)) if not XG[j].endswith(t)]] = 0; Wv /= np.maximum(Wv.sum(1, keepdims=True), 1e-6); c = (mau[v][i] * w[..., None]).sum(1); n0 = phap(Pr, Tr); Tr = Tr if (n0 * N).sum(1).mean() > 0 else Tr[:, ::-1]; print('tay' + t, len(Pr), len(Tr)); them(Pr, N, Tr, Wv, np.concatenate([np.clip(c, 0, 1) ** (1 / 2.2), np.zeros((len(c), 1))], 1), 2)
# móng vuốt, chỉ hiện khi hóa sói
from khoi import Kho, duong
print([k for k in GIU if 'finger2' in k])
for t in ('.L', '.R'):
    for f, bo_ in ((1, 'cai2'), (2, 'tro2'), (3, 'ba2'), (4, 'ba2'), (5, 'ba2')):
        cuoi = [k for k in GIU if k.startswith(f'finger{f}-') and k.endswith(t)]; i = G[sorted(cuoi)[-1]]; p, q = dau[i], duoi[i]; h = chuan((q - p)[None])[0]; c = KHOP['ban' + t]; lg = chuan((np.cross(h, np.cross(KHOP['cai1' + t] - c, KHOP['ba1' + t] - c)))[None])[0]; xg = -np.array([0, 0, 1.]); n_ = chuan((xg - h * (xg @ h))[None])[0]; e = q - h * .004 - n_ * .003; k = Kho(); k.ong(duong([e, e + h * .012 + n_ * .001, e + h * .026 + n_ * .012], 7), np.linspace(1, .05, 7) ** .8 * (.0050 if f > 1 else .0058), 'son', 6); g_ = k.gop(); W = np.zeros((len(g_['P']), len(XG))); W[:, IX[bo_ + t]] = 1; them(g_['P'], g_['N'], g_['T'], W, np.tile([.10, .085, .07, 0], (len(g_['P']), 1)), 4)
# đầu và cổ tối trong mũ
H = KHOP['dau'] + A(0, -.018, .072); g1, g2 = np.linspace(-math.pi / 2, math.pi / 2, 9), np.linspace(0, 2 * math.pi, 15); S = np.array([[(math.cos(a) * math.cos(b) * .088, math.cos(a) * math.sin(b) * .104, math.sin(a) * .122) for b in g2] for a in g1]).reshape(-1, 3) + H; T = tamgiac(np.array([(i * 15 + j, i * 15 + j + 1, (i + 1) * 15 + j + 1, (i + 1) * 15 + j) for i in range(8) for j in range(14)])); W = np.zeros((len(S), len(XG))); W[:, IX['dau']] = 1; them(S, chuan((S - H) / A(.088, .104, .122) ** 2), T, W, np.tile([.16, .10, .08, 0], (len(S), 1)), 3)
P, N, W, X, L = (np.concatenate([p[i] for p in PH]) for i in (0, 1, 3, 4, 5)); o = np.cumsum([0] + [len(p[0]) for p in PH[:-1]]); T = np.concatenate([p[2] + k for p, k in zip(PH, o)])
# độ khuất: tia dò quanh từng đỉnh, có mặt đất
b = BVHTree.FromPolygons(np.concatenate([P, [(-3, -3, 0), (3, -3, 0), (3, 3, 0), (-3, 3, 0)]]).tolist(), T.tolist() + [(len(P), len(P) + 1, len(P) + 2), (len(P), len(P) + 2, len(P) + 3)]); R_ = np.random.RandomState(2); H = chuan(R_.normal(0, 1, (56, 3))); K = np.zeros(len(P))
for i, (p, n) in enumerate(zip(P, N)): D = H * np.where(H @ n < 0, -1, 1)[:, None]; w = D @ n; K[i] = sum(wi for d, wi in zip(D, w) if b.ray_cast(Vector(p + n * .004), Vector(d), .55)[0] is None) / w.sum()
# chỗ hai đầu dải viền gặp nhau: tách đỉnh, bên đầu 0 cộng thêm trọn một vòng để hoa văn chạy liền
moi = {}; T = T.copy(); nd = len(P); them_ = []
for t in np.where((L[T] < 2).all(1) & (np.ptp(X[T, 2], axis=1) < 1e-6) & (np.ptp(X[T, 1], axis=1) > X[T, 3].max(1) * .5) & (X[T, 3].max(1) > 0))[0]:
    for c in range(3):
        i = T[t, c]
        if X[i, 1] < X[i, 3] * .5:
            if i not in moi: moi[i] = nd + len(them_); them_.append(i)
            T[t, c] = moi[i]
if them_: q = np.array(them_); Xq = X[q].copy(); Xq[:, 1] += Xq[:, 3]; P, N, W, L, K = (np.concatenate([a, a[q]]) for a in (P, N, W, L, K)); X = np.concatenate([X, Xq])
print('tách', len(them_), 'đỉnh ở mối nối viền, vòng dài nhất', X[:, 1].max().round(2)); vai = L < 2; X = np.stack([X[:, 0], np.where(vai, X[:, 1] / 10., X[:, 1]), X[:, 2], np.where(vai, 0, X[:, 3])], 1);  # tay thì ba số đầu là màu da
assert X.max() <= 1.0001
od, T = xep_dinh(P, T); P, N, W, X, L, K = P[od], N[od], W[od], X[od], L[od], K[od]; bi, bw = bon(W); assert len(P) < 65536
# lưới thưa chỉ để đổ bóng
s = L < 3; Pb, Tb = rut_gon(P, T[s[T].all(1)], 1700); _, i = cKDTree(P).query(Pb); ob, Tb = xep_dinh(Pb, Tb); Pb, ib, wb = Pb[ob], bi[i][ob], bw[i][ob]; print('bóng', len(Pb), len(Tb))
p16 = np.round(web(P) / 1.2 * 32767).astype('i2'); ghi_bin('dan.json', dict(xuong=XG, cha=[CHA[k] for k in XG], khop=[web(KHOP[k]).round(5) for k in XG], co=1.2, mat=web(A(0, J['eye.L'][1] - .055, J['eye.L'][2] + .012)).round(4)), dict(P=np.concatenate([p16, L[:, None].astype('i2')], 1).ravel(), N=np.concatenate([i8(web(N)), u8(K)[:, None].astype('i1')], 1).ravel(), B=bi.ravel(), W=bw.ravel(), X=np.round(np.clip(X, 0, 1) * 65535).astype('u2').ravel(), T=T.astype('u2').ravel(), bP=np.concatenate([np.round(web(Pb) / 1.2 * 32767).astype('i2'), np.zeros((len(Pb), 1), 'i2')], 1).ravel(), bB=ib.ravel(), bW=wb.ravel(), bT=Tb.astype('u2').ravel())); np.savez(TAM + 'dan-goi.npz', P=P, T=T, L=L); print('đỉnh', len(P), 'mặt', len(T))
