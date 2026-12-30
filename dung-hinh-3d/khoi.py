"""Kho lưới: dựng khối thẳng bằng numpy (trục Z lên trời, đơn vị mét), gom chung một lưới có mã vật liệu, UV theo mét, sắc màu và độ đung đưa."""
import math, numpy as np
VL = ['gach', 'gachta', 'dat', 'co', 'vuon', 'bun', 'liep', 'tre', 'ra', 'ngoi', 'golim', 'van', 'gomoc', 'voi', 'da', 'vocay', 'vocau', 'sanh', 'datron', 'son', 'vang', 'vai', 'den', 'toi', 'la']
MA = {k: i for i, k in enumerate(VL)}
A = lambda *x: np.array(x, 'f8')
def xoay(z=0, x=0, y=0):
    """Ma trận 3x3, góc tính bằng độ: xoay quanh Z sau cùng."""
    a, b, c = (math.radians(v) for v in (x, y, z)); X = np.array([[1, 0, 0], [0, math.cos(a), -math.sin(a)], [0, math.sin(a), math.cos(a)]]); Y = np.array([[math.cos(b), 0, math.sin(b)], [0, 1, 0], [-math.sin(b), 0, math.cos(b)]]); Z = np.array([[math.cos(c), -math.sin(c), 0], [math.sin(c), math.cos(c), 0], [0, 0, 1]]); return Z @ Y @ X
def chuan(v): return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)
def tamgiac(F):
    F = np.asarray(F, 'i8'); return F if F.shape[1] == 3 else np.concatenate([F[:, [0, 1, 2]], F[:, [0, 2, 3]]])
def phap(P, T):
    n = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); N = np.zeros_like(P)
    for i in range(3): np.add.at(N, T[:, i], n)
    return chuan(N)
class Kho:
    def __init__(s): s.L = []; s.M = np.eye(3); s.O = np.zeros(3); s.chong = []
    # ── đặt gốc toạ độ cho một nhóm món
    def dat(s, o=(0, 0, 0), m=None): s.chong.append((s.M, s.O)); m = np.eye(3) if m is None else np.asarray(m, 'f8'); s.O = s.O + s.M @ np.asarray(o, 'f8'); s.M = s.M @ m; return s
    def __enter__(s): return s
    def __exit__(s, *a): s.M, s.O = s.chong.pop()
    def them(s, P, F, v, uv, N=None, mau=(1, 1, 1), gio=0., tron=True):
        P = np.asarray(P, 'f8'); T = tamgiac(F); uv = np.asarray(uv, 'f8')
        if not tron: P, uv = P[T.ravel()], uv[T.ravel()]; mau = np.asarray(mau, 'f8')[T.ravel()] if np.ndim(mau) == 2 else mau; gio = np.asarray(gio)[T.ravel()] if np.ndim(gio) else gio; T = np.arange(len(P)).reshape(-1, 3); N = None
        if N is None: N = phap(P, T)
        else: N = np.asarray(N, 'f8'); lat = (np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]) * N[T].mean(1)).sum(1) < 0; T = np.where(lat[:, None], T[:, ::-1], T)
        n = len(P); d = np.linalg.det(s.M); s.L.append(dict(P=P @ s.M.T + s.O, N=chuan(N @ np.linalg.inv(s.M)), U=uv, T=T if d > 0 else T[:, ::-1], V=np.full(n, MA[v], 'i4'), C=np.broadcast_to(np.asarray(mau, 'f8'), (n, 3)).copy(), G=np.broadcast_to(np.asarray(gio, 'f8'), (n,)).copy())); return s
    def gop(s):
        o, R = 0, {k: [] for k in 'PNUTVCG'}
        for q in s.L:
            for k in R: R[k].append(q[k] + o if k == 'T' else q[k])
            o += len(q['P'])
        return {k: np.concatenate(v) for k, v in R.items()}
    # ── khối cơ bản
    def hop(s, a, b, v, vat=.012, mau=(1, 1, 1), m=None, o=(0, 0, 0), du=None):
        """Hộp từ góc a tới góc b, cạnh vát. Vân chạy dọc cạnh dài nhất của từng mặt."""
        a, b = np.minimum(a, b).astype('f8'), np.maximum(a, b).astype('f8'); vat = min(vat, *(b - a) / 2.2); P, N, U, idx = [], [], [], {}; du = np.random.RandomState(int(abs(np.sum(a * [7, 13, 29] + b * [3, 5, 11])) * 1000) % 2**31).rand(2) * 3 if du is None else du
        for ax in range(3):
            u, w = [i for i in range(3) if i != ax]
            if b[u] - a[u] < b[w] - a[w]: u, w = w, u
            for sg in (0, 1):
                for cu in (0, 1):
                    for cw in (0, 1): p = np.zeros(3); p[ax] = (a, b)[sg][ax]; p[u] = b[u] - vat if cu else a[u] + vat; p[w] = b[w] - vat if cw else a[w] + vat; c = [0, 0, 0]; c[ax], c[u], c[w] = sg, cu, cw; idx[(ax, *c)] = len(P); P.append(p); n = np.zeros(3); n[ax] = 2 * sg - 1; N.append(n); U.append((p[u] + du[0], p[w] + du[1] + ax * .37))
        F = []; q = lambda ax, *c: idx[(ax, *c)]; tam = (a + b) / 2; P = np.array(P)
        def mat(L):
            L = list(L); n = np.cross(P[L[1]] - P[L[0]], P[L[2]] - P[L[0]]); L = L if n @ (P[L].mean(0) - tam) > 0 else L[::-1]
            for i in range(1, len(L) - 1): F.append((L[0], L[i], L[i + 1]))
        for ax in range(3):
            for sg in (0, 1): c = [None] * 3; c[ax] = sg; u, w = [i for i in range(3) if i != ax]; L = []; [L.append(q(ax, *[sg if i == ax else (x if i == u else y) for i in range(3)])) for x, y in ((0, 0), (1, 0), (1, 1), (0, 1))]; mat(L)
        for ax in range(3):
            u, w = [i for i in range(3) if i != ax]
            for x in (0, 1):
                for y in (0, 1): g = lambda f, t: q(f, *[t if i == ax else (x if i == u else y) for i in range(3)]); mat((g(u, 0), g(u, 1), g(w, 1), g(w, 0)))
        for c in np.ndindex(2, 2, 2): mat((q(0, *c), q(1, *c), q(2, *c)))
        P = P if m is None else P @ np.asarray(m).T; N = np.array(N) if m is None else np.array(N) @ np.linalg.inv(m); return s.them(P + np.asarray(o), F, v, U, N, mau)
    def ong(s, P, r, v, canh=8, bit=True, mau=(1, 1, 1), gio=0., lap=None, kin=False):
        """Ống theo đường gấp khúc P, bán kính r (số hoặc mỗi điểm một số)."""
        P = np.asarray(P, 'f8'); n = len(P); r = np.broadcast_to(np.asarray(r, 'f8'), (n,)); t = np.gradient(P, axis=0) if not kin else np.roll(P, -1, 0) - np.roll(P, 1, 0); t = chuan(t); a = A(0, 0, 1) if abs(t[0][2]) < .9 else A(1, 0, 0); u = chuan(np.cross(t[0], a)); X, Y = [], []
        for i in range(n): u = chuan(u - t[i] * (u @ t[i])); X.append(u); Y.append(np.cross(t[i], u))
        g = np.linspace(0, 2 * math.pi, canh + 1); c, d = np.cos(g), np.sin(g); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); V = P[:, None] + r[:, None, None] * (c[None, :, None] * np.array(X)[:, None] + d[None, :, None] * np.array(Y)[:, None]); N = c[None, :, None] * np.array(X)[:, None] + d[None, :, None] * np.array(Y)[:, None]; k = lap or max(1, round(2 * math.pi * r.max() / .8)) * .8; U = np.stack([np.broadcast_to(L[:, None], (n, canh + 1)), np.broadcast_to(g / (2 * math.pi) * k, (n, canh + 1))], -1)
        F = [(i * (canh + 1) + j, i * (canh + 1) + j + 1, (i + 1) * (canh + 1) + j + 1, (i + 1) * (canh + 1) + j) for i in range(n - 1) for j in range(canh)]; F = [f[::-1] for f in F]; gg = np.repeat(np.asarray(gio, 'f8'), canh + 1) if np.ndim(gio) else gio; cc = np.repeat(np.asarray(mau, 'f8'), canh + 1, 0) if np.ndim(mau) == 2 else mau; s.them(V.reshape(-1, 3), F, v, U.reshape(-1, 2), N.reshape(-1, 3), cc, gg)
        if bit:
            for e, sg in ((0, -1), (n - 1, 1)):
                if r[e] < 1e-3: continue
                Q = V[e, :canh]; s.them(np.concatenate([Q, P[e][None]]), [((j, (j + 1) % canh, canh) if sg > 0 else ((j + 1) % canh, j, canh)) for j in range(canh)], v, np.concatenate([np.stack([c[:canh], d[:canh]], 1) * r[e], [[0, 0]]]), np.repeat(t[e][None] * sg, canh + 1, 0), mau if np.ndim(mau) < 2 else mau[e], gio if not np.ndim(gio) else gio[e])
        return s
    def tien(s, H, v, canh=24, mau=(1, 1, 1), o=(0, 0, 0), m=None, lap=None):
        """Khối tiện quanh trục Z theo mặt cắt H = [(bán kính, cao)], đi từ dưới lên ở mặt ngoài."""
        H = np.asarray(H, 'f8'); n = len(H); g = np.linspace(0, 2 * math.pi, canh + 1); d = np.gradient(H, axis=0); nr = chuan(np.stack([d[:, 1], -d[:, 0]], 1)); V = np.stack([H[:, 0:1] * np.cos(g), H[:, 0:1] * np.sin(g), np.repeat(H[:, 1:2], canh + 1, 1)], -1); N = np.stack([nr[:, 0:1] * np.cos(g), nr[:, 0:1] * np.sin(g), np.repeat(nr[:, 1:2], canh + 1, 1)], -1); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(H, axis=0), axis=1))]); k = lap or 2 * math.pi * H[:, 0].max(); U = np.stack([np.broadcast_to(g / (2 * math.pi) * k, (n, canh + 1)), np.broadcast_to(L[:, None], (n, canh + 1))], -1); F = [(i * (canh + 1) + j, i * (canh + 1) + j + 1, (i + 1) * (canh + 1) + j + 1, (i + 1) * (canh + 1) + j) for i in range(n - 1) for j in range(canh)]; V, N = V.reshape(-1, 3), N.reshape(-1, 3)
        if m is not None: V, N = V @ np.asarray(m).T, N @ np.asarray(m).T
        return s.them(V + np.asarray(o), F, v, U.reshape(-1, 2), N, mau)
    def tam(s, V, v, uv=None, mau=(1, 1, 1), gio=0., lat=False, N=None):
        """Tấm lưới (nu, nv, 3); UV mặc định theo độ dài thật."""
        V = np.asarray(V, 'f8'); a, b = V.shape[:2]
        if uv is None: L0 = np.concatenate([np.zeros((1, b)), np.cumsum(np.linalg.norm(np.diff(V, axis=0), axis=2), 0)]); L1 = np.concatenate([np.zeros((a, 1)), np.cumsum(np.linalg.norm(np.diff(V, axis=1), axis=2), 1)], 1); uv = np.stack([L0, L1], -1)
        F = np.array([(i * b + j, (i + 1) * b + j, (i + 1) * b + j + 1, i * b + j + 1) for i in range(a - 1) for j in range(b - 1)]); F = F[:, ::-1] if lat else F; m = mau if np.ndim(mau) < 3 else np.asarray(mau).reshape(-1, 3); g = gio if not np.ndim(gio) else np.asarray(gio).ravel(); return s.them(V.reshape(-1, 3), F, v, np.asarray(uv).reshape(-1, 2), None if N is None else np.asarray(N).reshape(-1, 3), m, g)
    def the(s, P, uv, mau=(1, 1, 1), gio=0., N=None, v='la'):
        """Thẻ lá: P (4,3) theo vòng, uv = (u0, v0, u1, v1) trong tấm lá."""
        u0, v0, u1, v1 = uv; P = np.asarray(P, 'f8'); n = chuan(np.cross(P[1] - P[0], P[3] - P[0])) if N is None else np.asarray(N, 'f8'); return s.them(P, [(0, 1, 2, 3)], v, [(u0, v1), (u1, v1), (u1, v0), (u0, v0)], np.broadcast_to(n, (4, 3)), mau, gio)
def nhieu(P, co=1., hat=0, bac=3):
    """Nhiễu giá trị trơn 3 chiều, khoảng -1..1."""
    P = np.asarray(P, 'f8'); r = np.zeros(P.shape[:-1]); bien = 1.; tong = 0
    for k in range(bac):
        q = P / co * 2 ** k + hat * 17.3 + k * 5.1; i = np.floor(q).astype('i8'); f = q - i; f = f * f * (3 - 2 * f); v = 0
        for c in np.ndindex(2, 2, 2): j = i + np.array(c); h = (j[..., 0] * 374761393 + j[..., 1] * 668265263 + j[..., 2] * 2147483647 + hat * 144269) & 0xffffffff; h = ((h ^ (h >> 13)) * 1274126177) & 0xffffffff; h = ((h ^ (h >> 16)) & 0xffff) / 65535. * 2 - 1; w = np.prod(np.where(np.array(c), f, 1 - f), -1); v = v + h * w
        r = r + v * bien; tong += bien; bien *= .5
    return r / tong
def duong(P, n):
    """Nội suy Catmull-Rom qua các điểm, ra n điểm cách đều tham số."""
    P = np.asarray(P, 'f8'); Q = np.concatenate([[2 * P[0] - P[1]], P, [2 * P[-1] - P[-2]]]); t = np.linspace(0, len(P) - 1 - 1e-9, n); i = t.astype(int); f = (t - i)[:, None]; a, b, c, d = Q[i], Q[i + 1], Q[i + 2], Q[i + 3]; return .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f**2 + (3 * b - a - 3 * c + d) * f**3)
def lin(h): h = h.lstrip('#'); return tuple((x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4) for x in (int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)))
