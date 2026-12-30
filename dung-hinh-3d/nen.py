"""Mặt đất: độ cao, mặt nạ gạch, cỏ, ẩm. nen.py -> TAM/nen.npz (lưới), TAM/nen-mask.png (R gạch, G cỏ, B rêu ẩm, A lá rụng), khung [-32, 32] mét."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from khoi import *; from lang import CO, NHA
TAM = os.environ.get('TAM', 'tam/'); K = 32.; NUOC = -.42
def muot(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def doan(x, y, P):
    """Khoảng cách tới đường gấp khúc."""
    d = np.full(np.shape(x), 1e9)
    for (ax, ay), (bx, by) in zip(P, P[1:]): vx, vy = bx - ax, by - ay; t = np.clip(((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy), 0, 1); d = np.minimum(d, np.hypot(x - ax - t * vx, y - ay - t * vy))
    return d
def ao_d(x, y): cx, cy = CO['ao']; g = np.arctan2(y - cy, x - cx); return np.hypot((x - cx) / 6.9, (y - cy) / 9.3) * (1 + .035 * np.sin(g * 3 + 1) + .025 * np.sin(g * 7))
def cao(x, y):
    P = np.stack([x, y, 0 * np.asarray(x, 'f8')], -1); r = np.hypot(x, y); z = .035 * nhieu(P, 2.6, 2) + .06 * nhieu(P, 9., 4) * muot(12, 20, r) - .02; s = gach(x, y); z = z * (1 - s) + .045 * s + .012 * nhieu(P, 1.4, 9) * s; d = ao_d(x, y); z = z + .16 * np.exp(-((d - 1.05) / .07) ** 2) * (1 - muot(-1.5, 1.5, x + 14)) ; z = np.where(d < 1.06, z - 1.25 * muot(1.05, .78, d), z); return z - .55 * muot(33, 40, r)
def gach(x, y):
    P = np.stack([x, y, 0 * np.asarray(x, 'f8')], -1); e = np.maximum(np.maximum(np.abs(x) - 9.8, y - 12.9), -y - 9.4) + .55 * nhieu(P, 2.2, 11) + .25 * nhieu(P, .7, 13); loi = np.maximum(np.abs(x) - 1.35, np.maximum(y + 8.8, -y - 23.5)) + .30 * nhieu(P, 1.1, 17); return muot(.12, -.12, np.minimum(e, loi))
def mat_na(x, y):
    P = np.stack([x, y, 0 * np.asarray(x, 'f8')], -1); g = gach(x, y); r = np.hypot(x, y); moi = np.minimum.reduce([doan(x, y, [(0, -22), (0, -9)]) - 2.0, doan(x, y, [(9.5, -3), (14, -3.6), (15.4, -4.6)]) - 1.1, doan(x, y, [(-9.5, -5), (-12, -10)]) - 1.2, doan(x, y, [(-9.5, 5.5), (-13.6, 8.6)]) - 1.1, doan(x, y, [(6, -9), (9, -14.6)]) - 1.1, doan(x, y, [(-9.6, -1.6), (-15, -1.8)]) - 1.2])
    for (hx, hy), *_ in NHA: moi = np.minimum(moi, np.hypot(x - hx, y - hy) - 4.6)
    co = muot(-.3, 1.3, moi + .9 * nhieu(P, 1.7, 21) + .5 * nhieu(P, .6, 23)) * (1 - g); co = co * (1 - .75 * muot(1.0, .92, ao_d(x, y))); tam_ = muot(11.5, 6.0, r); re = np.clip(.42 + .75 * nhieu(P, 1.9, 31) + .35 * nhieu(P, .5, 33) - .62 * tam_ + .55 * muot(8.5, 9.8, np.maximum(np.abs(x), np.abs(y - 1.7) - 1.6)), 0, 1); re = np.where(g > .5, re, np.clip(.35 + .8 * nhieu(P, 2.4, 35), 0, 1)); cx, cy = CO['da']; la = np.clip(muot(9.5, 2.5, np.hypot(x - cx, y - cy)) * .9 + .25 * nhieu(P, 1.2, 41) - .12, 0, 1); return np.stack([g, co, re, la], -1)
def luoi():
    """Lưới đất: dày trong sân, thưa dần ra ngoài."""
    a = np.unique(np.concatenate([np.arange(-14, 14.01, .5), np.arange(-34, -14, 1.25), np.arange(14.0, 34.01, 1.25), [-34, 34, -60, 60, -110, 110, -170, 170]])); X, Y = np.meshgrid(a, a, indexing='ij'); Z = cao(X, Y); n = len(a); F = np.array([(i * n + j, (i + 1) * n + j, (i + 1) * n + j + 1, i * n + j + 1) for i in range(n - 1) for j in range(n - 1)]); return np.stack([X, Y, Z], -1).reshape(-1, 3), F
if __name__ == '__main__':
    from PIL import Image
    N = 1024; c = (np.arange(N) + .5) / N * 2 * K - K; X, Y = np.meshgrid(c, -c); m = mat_na(X, Y); Image.fromarray((np.clip(m, 0, 1) * 255).astype('u1'), 'RGBA').save(TAM + 'nen-mask.png'); P, F = luoi(); np.savez(TAM + 'nen.npz', P=P, F=F, N=phap(P, tamgiac(F))); print('đất', len(P), len(F) * 2); v = np.concatenate([(m[..., :1] * [150, 80, 60] + (1 - m[..., :1]) * (m[..., 1:2] * [70, 100, 40] + (1 - m[..., 1:2]) * [120, 95, 70])) * (.6 + .5 * (1 - m[..., 2:3])), ], -1); Image.fromarray(np.clip(v, 0, 255).astype('u1')).save(os.environ['ANH'] + 'a.png')
