"""Đóng gói làng: khối cứng, lá, mặt đất cùng ánh sáng nướng bốn nguồn. -> assets/lang.json, assets/la.json, assets/nen.json, assets/nen-sang.webp (4 ô xám), assets/nen-mask.webp
Sáng đỉnh (4 byte): lửa là tỉ lệ so với đèn điểm lý tưởng; trăng, nắng lấy căn hai; đèn lồng lấy căn ba."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np; from goi import *; from khoi import VL, MA, chuan, tamgiac; from canh import VAN, TRANG, NANG; from goi_van import LOP; from nuong import LUA; from PIL import Image
TAM = os.environ['TAM']; KHAC = ['sanh', 'son', 'vang', 'den', 'toi']; K = 64.
def nuong(l, k): return np.maximum(np.nan_to_num(np.load(TAM + f's_{l}_{k}.npy')), 0)
def ti_lua(E, P, N, c): L = np.array(LUA) - P; d2 = (L * L).sum(-1); cs = np.maximum((L * N).sum(-1) / np.sqrt(d2), 0); return E * (d2 + .10) / (c * (.25 + .75 * cs))
def chuan_lua(E, P, N):
    L = np.array(LUA) - P; d2 = (L * L).sum(-1); cs = (L * N).sum(-1) / np.sqrt(d2); m = (cs > .75) & (d2 > 30) & (d2 < 420); return np.percentile(E[m] * d2[m] / (.25 + .75 * cs[m]), 88)
def ma(lua, tr, den, ng): return np.stack([u8(np.clip(lua / 1.5, 0, 1)), u8(np.sqrt(np.clip(tr / 1.2, 0, 1))), u8(np.cbrt(np.clip(den / .5, 0, 1))), u8(np.sqrt(np.clip(ng / 1.5, 0, 1)))], -1)
def muot(S, T, N, lan=2):
    """Dịu hạt nhiễu giữa các đỉnh kề có cùng hướng."""
    E = np.unique(np.sort(np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1), axis=0); E = E[(N[E[:, 0]] * N[E[:, 1]]).sum(1) > .9]; E = np.concatenate([E, E[:, ::-1]])
    for _ in range(lan): m = np.zeros_like(S); np.add.at(m, E[:, 0], S[E[:, 1]]); d = np.bincount(E[:, 0], minlength=len(S))[:, None]; S = np.where(d > 0, S * .5 + .5 * m / np.maximum(d, 1), S)
    return S
def lop(S, P, N, V):
    """Ngói, rạ lợp chồng hàng: đỉnh khuất dưới hàng trên thì lấy sáng của phần lộ ra quanh đó, kẻo mái tối om."""
    from scipy.spatial import cKDTree; S = S.copy()
    for k, r in (('ngoi', .42), ('ra', .55)):
        s = np.where(V == VL.index(k))[0]; q = P[s]; n = N[s]; d, i = cKDTree(q).query(q, 26, distance_upper_bound=r); co = i < len(s); i = np.where(co, i, 0); hop = co & ((n[i] * n[:, None]).sum(-1) > .55); v = S[s][i]; v = np.where(hop[..., None], v, np.nan); m = np.nanpercentile(v, 82, axis=1); S[s] = np.maximum(S[s], np.nan_to_num(m) * .92)
    return S
def dinh(g, l, c):
    P, N, T = g['P'], g['N'], g['T']; S = np.stack([ti_lua(nuong(l, 'lua'), P, N, c), nuong(l, 'trang'), nuong(l, 'den'), nuong(l, 'ngay')], 1); V = g['V']; S = lop(S, P, N, V) if l == 'khoi' else S; S = muot(S, T, N, 2 if l == 'khoi' else 1); U = g['U'].copy(); m = np.zeros(len(P), 'i2')
    for i, k in enumerate(VL):
        s = V == i
        if not s.any(): continue
        if k in VAN: U[s] /= VAN[k][1]
        m[s] = LOP.index(k) if k in LOP else 32 + KHAC.index(k) if k in KHAC else 0
    # vân lặp lại nên dời UV về gần 0 cho số thực ngắn đủ mịn
    if l == 'khoi':
        from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
        a = np.concatenate([T[:, [0, 1]], T[:, [1, 2]]]); lb = connected_components(coo_matrix((np.ones(len(a), 'i1'), (a[:, 0], a[:, 1])), (len(P), len(P))), directed=False)[1]; lo = np.full((lb.max() + 1, 2), 1e9); np.minimum.at(lo, lb, U); U -= np.floor(lo)[lb]
    o, T = xep_dinh(P, T); return dict(P=np.concatenate([np.round(web(P[o]) / K * 32767).astype('i2'), m[o, None]], 1).ravel(), N=np.concatenate([i8(web(chuan(N[o]))), np.round(np.clip(g['G'][o], 0, 1) * 127).astype('i1')[:, None]], 1).ravel(), C=np.concatenate([u8(np.clip(g['C'][o] / 2, 0, 1)), np.zeros((len(o), 1), 'u1')], 1).ravel(), U=U[o].astype('f2').ravel(), S=ma(*S[o].T).ravel(), T=T.astype('u4').ravel())
if __name__ == '__main__':
    g, h = dict(np.load(TAM + 'g_lang.npz')), dict(np.load(TAM + 'g_la.npz')); c = chuan_lua(nuong('khoi', 'lua'), g['P'], g['N']); print('hằng số lửa', c.round(3)); a = dinh(g, 'khoi', c); ghi_bin('lang.json', dict(co=K), a); b = dinh(h, 'la', c); ghi_bin('la.json', dict(co=K), b)
    q = np.load(TAM + 'nen.npz'); P, N, F = q['P'], q['N'], tamgiac(q['F']); o, T = xep_dinh(P, F); D = np.load(TAM + 'den.npy', allow_pickle=True); ghi_bin('nen.json', dict(den=[[k, *web(np.array([float(x), float(y), float(z)])).round(3).tolist(), round(float(q), 2)] for k, x, y, z, r, q in D]), dict(P=web(P[o]).astype('f4').ravel(), N=np.concatenate([i8(web(N[o])), np.zeros((len(o), 1), 'i1')], 1).ravel(), T=T.astype('u4').ravel()))
    n = 1024; x = (np.arange(n) + .5) / n * 64 - 32; X, Y = np.meshgrid(x, -x); from nen import cao; Z = cao(X, Y); gy, gx = np.gradient(Z, 64 / n); Nn = chuan(np.stack([-gx, gy, np.ones_like(Z)], -1)); L = ma(ti_lua(nuong('nen', 'lua'), np.stack([X, Y, Z], -1), Nn, c), nuong('nen', 'trang'), nuong('nen', 'den'), nuong('nen', 'ngay')); r = np.random.RandomState(1); A4 = np.concatenate([np.concatenate([L[..., 0], L[..., 1]], 1), np.concatenate([L[..., 2], L[..., 3]], 1)], 0); Image.fromarray(A4).save(RA + 'nen-sang.webp', quality=90, method=6); Image.open(TAM + 'nen-mask.png').save(RA + 'nen-mask.webp', quality=88, method=6, exact=True); print('nền', [round(os.path.getsize(RA + f) / 1024) for f in ('nen-sang.webp', 'nen-mask.webp')], 'KB'); Image.fromarray(A4).resize((1000, 1000)).save(os.environ['ANH'] + 'a.png')
