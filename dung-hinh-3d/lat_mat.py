"""Soát chiều mặt của lưới làng: tấm nào quay lưng ra trời thì lật lại. Chạy sau lang.py, trước nuong.py.
-> sửa TAM/g_lang.npz, ghi TAM/lat.npy (đỉnh đã lật, để nuong.py chỉ nướng lại phần đó: LAI=1)."""
import os, sys, bpy, numpy as np; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mathutils.bvhtree import BVHTree; from mathutils import Vector; from khoi import chuan; from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
T_ = os.environ['TAM']; g = dict(np.load(T_ + 'g_lang.npz')); P, N, F = g['P'], g['N'].copy(), g['T'].copy(); b = BVHTree.FromPolygons(P.tolist(), F.tolist()); a = np.concatenate([F[:, [0, 1]], F[:, [1, 2]]]); so, lb = connected_components(coo_matrix((np.ones(len(a), 'i1'), (a[:, 0], a[:, 1])), (len(P), len(P))), directed=False); r = np.random.RandomState(2); H = chuan(r.normal(0, 1, (26, 3))); H[:, 2] = np.abs(H[:, 2]) * .8 + H[:, 2] * .2; H = chuan(H)
thu = np.argsort(lb[F[:, 0]], kind='stable'); k = lb[F[thu, 0]]; dau = np.searchsorted(k, np.arange(so)); cuoi = np.searchsorted(k, np.arange(so), side='right'); lat = np.zeros(so, bool); C = P[F].mean(1); Nf = chuan(np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]))
def ho(p, n): d = H * np.where(H @ n < 0, -1, 1)[:, None]; return np.mean([b.ray_cast(Vector(p + n * .012), Vector(x), 5.)[0] is None for x in d])
for c in range(so):
    f = thu[dau[c]:cuoi[c]]
    if len(f) < 8: continue
    q = f[np.linspace(0, len(f) - 1, min(len(f), 26)).astype(int)]; t = np.mean([ho(C[i], Nf[i]) for i in q]); s = np.mean([ho(C[i], -Nf[i]) for i in q]); lat[c] = s - t > .16
v = lat[lb]; N[v] *= -1; m = v[F[:, 0]]; F[m] = F[m][:, ::-1]; g['N'], g['T'] = N, F; np.savez_compressed(T_ + 'g_lang.npz', **g); np.save(T_ + 'lat.npy', v); from khoi import VL; print('lật', lat.sum(), 'tấm', v.sum(), 'đỉnh', {k: int((v & (g['V'] == i)).sum()) for i, k in enumerate(VL) if (v & (g['V'] == i)).any()})
