"""Bộ xương rút gọn, tính tư thế (thân xoay theo khớp, tay tự gập khuỷu theo điểm chạm), kéo lưới theo xương.

Khung nghỉ của mọi khớp trùng trục thế giới nên góc xoay đọc được ngay: x là gật, y là nghiêng, z là quay.
"""
import numpy as np, nguoi

GIU = ['root', 'spine05', 'spine04', 'spine03', 'spine02', 'spine01', 'neck01', 'neck02', 'neck03', 'head', 'jaw', 'eye.L', 'eye.R']
for _s in ('.L', '.R'):
    GIU += [k + _s for k in ['clavicle', 'shoulder01', 'upperarm01', 'upperarm02', 'lowerarm01', 'lowerarm02', 'wrist', 'metacarpal1', 'metacarpal2', 'metacarpal3', 'metacarpal4'] + [f'finger{i}-{j}' for i in range(1, 6) for j in range(1, 4)]]
SAN = .89   # gót chân cách gốc toạ độ của khối người; các điểm chạm tính từ mặt sàn
CHA_MOI = {'jaw': 'head', 'eye.L': 'head', 'eye.R': 'head'}
chuan = lambda v: np.asarray(v, 'f8') / max(np.linalg.norm(v), 1e-12)


def xoay(truc, goc):
    x, y, z = chuan(truc); c, s = np.cos(goc), np.sin(goc); C = 1 - c
    return np.array([[c + x * x * C, x * y * C - z * s, x * z * C + y * s], [y * x * C + z * s, c + y * y * C, y * z * C - x * s], [z * x * C - y * s, z * y * C + x * s, c + z * z * C]])
def euler(x=0, y=0, z=0):
    """Độ. Gật (x) trước, nghiêng (y), rồi quay (z)."""
    x, y, z = np.radians([x, y, z]); return xoay((0, 0, 1), z) @ xoay((0, 1, 0), y) @ xoay((1, 0, 0), x)
def tu_hai(a, b): 
    """Xoay ngắn nhất đưa hướng a về b."""
    a, b = chuan(a), chuan(b); v = np.cross(a, b); c = a @ b
    if c < -.99999: t = np.cross(a, (1, 0, 0)); t = t if np.linalg.norm(t) > .1 else np.cross(a, (0, 1, 0)); return xoay(t, np.pi)
    K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); return np.eye(3) + K + K @ K / (1 + c)
def khung(f, p):
    """Khung bàn tay từ hướng ngón f và hướng lòng bàn tay p."""
    f = chuan(f); p = np.asarray(p, 'f8'); p = chuan(p - f * (p @ f)); return np.stack([f, p, np.cross(f, p)], 1)
def lay_xoan(R, truc):
    """Góc xoay của R quanh trục (trục nghỉ)."""
    t = chuan(truc); q = q_tu_R(R); return 2 * np.arctan2(q[1:] @ t, q[0])
def q_tu_R(R):
    t = np.trace(R)
    if t > 0: s = np.sqrt(t + 1) * 2; return np.array([s / 4, (R[2, 1] - R[1, 2]) / s, (R[0, 2] - R[2, 0]) / s, (R[1, 0] - R[0, 1]) / s])
    i = int(np.argmax(np.diag(R))); j, k = (i + 1) % 3, (i + 2) % 3; s = np.sqrt(max(R[i, i] - R[j, j] - R[k, k] + 1, 1e-12)) * 2; q = np.zeros(4); q[0] = (R[k, j] - R[j, k]) / s; q[1 + i] = s / 4; q[1 + j] = (R[j, i] + R[i, j]) / s; q[1 + k] = (R[k, i] + R[i, k]) / s; return q


# dáng ngón tay: véc tơ 21 số (độ). Bốn ngón trỏ tới út, mỗi ngón ba đốt gập; bốn góc xoè (dương là về phía ngón cái);
# ngón cái: xoè ngang ra (dương) hay vòng ra trước lòng (âm), khép về ngón trỏ (âm), gập đốt 2, gập đốt 3, xoay bụng ngón về phía các ngón kia.
# Ngón cái ở nam, chi, kep, cam, om là kết quả giải cho bụng ngón chạm thật vào các ngón kia.
def dn(n, x, c): return np.concatenate([np.array(n, 'f8').ravel(), np.array(x, 'f8'), np.array(c, 'f8')])
NGON = {
    'tha': dn([(16, 26, 12), (22, 32, 16), (27, 36, 18), (30, 34, 18)], (1, 0, 1, 3), (0, -18, 10, 16, 15)),       # buông lỏng
    'duoi': dn([(2, 6, 3), (2, 6, 3), (3, 7, 3), (5, 8, 4)], (3, 0, -2, -5), (8, -8, 4, 6, 4)),                    # duỗi tự nhiên
    'ban': dn([(-9, -2, -6), (-7, -3, -6), (-3, -3, -6), (-3, -4, -6)], (4, 0, -3, -8), (51, -12, 6, 8, -20)),           # úp phẳng trên mặt quầy
    'nghi': dn([(6, 18, 9), (5, 18, 10), (6, 19, 10), (14, 23, 11)], (2, 0, -1, -3), (27, -13, 9, 11, -1)),          # nằm nghỉ trên mặt quầy: năm đầu ngón cùng chạm
    'nghi_R': dn([(3, 17, 9), (1, 16, 9), (3, 17, 9), (16, 22, 10)], (2, 0, -1, -3), (23, -15, 11, 11, -2)),       # như trên, cho tay phải chìa ra trước
    'up': dn([(-3, 7, 4), (-3, 8, 4), (-1, 9, 5), (0, 9, 5)], (2, 0, -1, -3), (35, -10, 2, 7, -8)),                  # cả bàn tay chống xuống mặt quầy
    'phu': dn([(7, 23, 13), (0, 20, 12), (1, 19, 12), (21, 25, 13)], (2, 0, -1, -3), (18, -18, 17, 14, -4)),         # vắt hờ qua cẳng tay kia, đầu ngón chạm quầy
    'nam': dn([(62, 88, 44), (66, 90, 46), (68, 90, 46), (68, 86, 44)], (-2, 0, 2, 5), (-19, -17, 37, 15, 53)),     # nắm
    'moc': dn([(34, 82, 40), (37, 86, 42), (40, 85, 42), (43, 80, 40)], (0, 0, 1, 3), (0, -26, 16, 22, 22)),       # móc vào gờ
    'kep': dn([(54, 22, 0), (56, 27, 3), (42, 40, 18), (34, 38, 18)], (0, 0, -1, -3), (-53, -31, -5, -10, 85)),    # đầu ngón cái và ngón trỏ chụm lại
    'cam': dn([(44, 25, 4), (45, 27, 6), (42, 28, 8), (32, 25, 9)], (4, 0, -1, -3), (-56, -34, -10, -25, 70)),       # ôm mép tấm bìa: bốn ngón áp mặt trước, ngón cái tì mặt sau
    'do': dn([(7, 12, 7), (6, 12, 8), (7, 13, 8), (10, 14, 8)], (5, 1, -3, -8), (-38, -29, 14, -3, 68)),              # bốn ngón gần duỗi đỡ sau tấm menu, ngón cái vòng ra mặt trước kẹp lại
    'om': dn([(29, 15, -1), (32, 16, 0), (32, 20, 6), (37, 20, 7)], (3, 0, -2, -4), (-67, -3, 1, -15, 38)),         # cặp một vật dày chừng 4 cm
    'go': dn([(18, 16, 6), (24, 24, 10), (46, 60, 30), (52, 62, 32)], (1, 0, 1, 3), (-16, -60, 0, 0, 41)),         # chụm trỏ và giữa để gõ
    'chi': dn([(-4, 4, 2), (62, 86, 44), (68, 88, 46), (70, 84, 44)], (1, 0, 2, 5), (-33, -27, 18, 10, 40)),        # chỉ
    'moi': dn([(-4, 10, 5), (2, 14, 7), (8, 18, 9), (12, 20, 10)], (3, 0, -3, -8), (14, 4, 0, 2, 0)),              # ngửa tay mời
    'chup': dn([(20, 20, 10), (21, 22, 12), (22, 22, 12), (24, 22, 12)], (5, 0, -3, -7), (16, -6, 8, 12, 0)),       # úp lên bụng, lên quả cầu lớn
    'cai': dn([(62, 88, 44), (66, 90, 46), (68, 90, 46), (68, 86, 44)], (-2, 0, 2, 5), (36, 24, -4, -12, -12)),  # giơ ngón cái
}


def mem_han(x, a, b):
    """Giới hạn mềm: dưới a giữ nguyên, trên a thì chậm dần, không vượt b."""
    d = abs(x); return x if d <= a else np.sign(x) * (a + (b - a) * np.tanh((d - a) / (b - a)))
def goc_co_tay(M, v):
    """Góc cổ tay (độ) của bàn tay khung M=[ngón, lòng, ngang] so với hướng cẳng tay v: gập ngửa (dương là ngửa ra mu), nghiêng sang bên."""
    f, p, n = M.T @ v; return np.degrees(np.arctan2(p, f)), np.degrees(np.arctan2(n, np.hypot(f, p)))
def giu_co_tay(M, v, ngua=(48, 72), gap=(42, 64), ben=(16, 27)):
    """Xoay bàn tay về lại trong tầm cổ tay người. Trả về khung mới và số độ đã phải sửa."""
    e, l = goc_co_tay(M, v); e2 = mem_han(e, *(ngua if e > 0 else gap)); l2 = mem_han(l, *ben); R = xoay(M[:, 2], np.radians(e - e2)); M2 = R @ M; ax = M2[:, 1]; d = np.radians(l - l2)
    a, b = xoay(ax, d) @ M2, xoay(ax, -d) @ M2; M3 = a if abs(goc_co_tay(a, v)[1] - l2) < abs(goc_co_tay(b, v)[1] - l2) else b; return M3, max(abs(e - goc_co_tay(M3, v)[0]), abs(l - goc_co_tay(M3, v)[1]))


class Xuong:
    def __init__(s, V, N=None):
        K = nguoi.khop(V); s.ten = GIU; s.i = {k: i for i, k in enumerate(GIU)}; s.dau = np.array([K[k][0] for k in GIU]); s.duoi = np.array([K[k][1] for k in GIU]); s.cha = []
        for k in GIU:
            p = CHA_MOI.get(k) or K[k][2]
            while p is not None and p not in s.i: p = K[p][2]
            s.cha.append(-1 if p is None else s.i[p])
        s.K = K; s.nghi = {}
        for t, d in (('.L', 1), ('.R', -1)):
            S, E, W = (s.dau[s.i[k + t]] for k in ('upperarm01', 'lowerarm01', 'wrist')); g = [s.dau[s.i[f'finger{j}-1' + t]] for j in range(2, 6)]; f = chuan((g[1] + g[2]) / 2 - W); ngang = g[0] - g[3]; p = chuan(np.cross(f, ngang)) * d; h = khung(f, p)
            s.nghi[t] = dict(S=S, E=E, W=W, a=np.linalg.norm(E - S), b=np.linalg.norm(W - E), u=chuan(E - S), v=chuan(W - E), ban=chuan(np.cross(E - S, W - E)), tay=h, long=(W + (g[1] + g[2]) / 2) / 2 + p * .02)
    def trong_so(s, n):
        """Ma trận trọng số (n đỉnh lưới gốc, số khớp)."""
        W = np.zeros((n, len(GIU)))
        for k, (i, w) in nguoi.trong_so().items():
            p = k
            while p not in s.i or p == 'jaw': p = s.K[p][2]
            W[i, s.i[p]] += w
        t = W.sum(1, keepdims=True); W[t[:, 0] < 1e-6, 0] = 1; return W / np.maximum(W.sum(1, keepdims=True), 1e-9)
    def _noi(s, k, a):
        """Góc xoắn: xoắn qua nửa vòng mà nhảy dấu thì cánh tay vặn ngược một nhịp, nên dien.py đo trước cả đoạn rồi ghim góc liền mạch vào s.xoan_ghim."""
        s.xoan_do = getattr(s, 'xoan_do', {}); s.xoan_do[k] = a; g = getattr(s, 'xoan_ghim', None); return a if g is None else g[k]
    def dang(s, d):
        """d: từ điển tư thế. Trả về (R, t): p = R @ x + t cho từng khớp."""
        n = len(GIU); L = [np.eye(3) for _ in range(n)]; g = d.get('goc', {}); R0 = euler(g.get('gat', 0), g.get('nghieng', 0), g.get('quay', 0)); L[0] = R0; di = np.array(g.get('di', (0, 0, 0)), 'f8')
        def chia(ten, a, ty):
            for k, w in zip(ten, ty): L[s.i[k]] = euler(*(np.array(a) * w)) @ L[s.i[k]]
        chia(['spine05', 'spine04', 'spine03', 'spine02', 'spine01'], d.get('lung', (0, 0, 0)), (.16, .22, .24, .22, .16)); chia(['neck01', 'neck02', 'neck03', 'head'], d.get('co', (0, 0, 0)), (.24, .22, .20, .34)); L[s.i['head']] = L[s.i['head']] @ euler(*d.get('dau', (0, 0, 0)))
        for t, h in (('.L', 1), ('.R', -1)):
            v = d.get('vai' + t, (0, 0, 0)); L[s.i['clavicle' + t]] = euler(v[2], -v[0] * h, v[1] * h)   # nhấc, đưa ra trước, xoay
        R, T = [None] * n, [None] * n
        def tinh(k):
            i = s.i[k]; c = s.cha[i]
            if c < 0: R[i] = L[i]; T[i] = s.dau[i] + di - R[i] @ s.dau[i]
            else: R[i] = R[c] @ L[i]; T[i] = R[c] @ s.dau[i] + T[c] - R[i] @ s.dau[i]
        def dat(k, Rm):
            i = s.i[k]; c = s.cha[i]; R[i] = Rm; T[i] = R[c] @ s.dau[i] + T[c] - Rm @ s.dau[i]
        for k in GIU[:13]: tinh(k)
        for t, h in (('.L', 1), ('.R', -1)):
            q = s.nghi[t]; a = d.get('tay' + t, {}); tinh('clavicle' + t); tinh('shoulder01' + t); c = s.i['shoulder01' + t]; S = R[c] @ q['S'] + T[c]
            if 'toi' in a:
                M = khung(a['ngon'], a['long']); D = np.array(a['toi'], 'f8') - (0, 0, SAN); s.sua = getattr(s, 'sua', {}); s.sua[t] = 0.; e0 = np.array(a.get('khuyu', (h * .6, .3, -1)), 'f8'); S0 = S; j = s.i['clavicle' + t]; R0_, T0_ = R[j], T[j]
                for lan in range(4):
                    Mh = M @ q['tay'].T; W = D - Mh @ (q['long'] - q['W']); S = S0; R[j], T[j] = R0_, T0_; tinh('shoulder01' + t)   # điểm chạm là lòng bàn tay
                    thieu = np.linalg.norm(W - S) - (q['a'] + q['b'] - .012)
                    if thieu > 0:   # với chưa tới thì đưa cả bả vai ra theo, tối đa 6 cm
                        C = R[j] @ s.dau[j] + T[j]; S2 = S + chuan(W - S) * min(thieu, .06); dat('clavicle' + t, tu_hai(S - C, S2 - C) @ R[j]); tinh('shoulder01' + t); S = R[c] @ q['S'] + T[c]
                    v = W - S; r = np.linalg.norm(v); r2 = np.clip(r, abs(q['a'] - q['b']) + .01, q['a'] + q['b'] - .004); v = v / r; W = S + v * r2; e = chuan(e0 - v * (e0 @ v)); x = (q['a'] ** 2 - q['b'] ** 2 + r2 ** 2) / (2 * r2); E = S + v * x + e * np.sqrt(max(q['a'] ** 2 - x * x, 1e-8)); s.lech = getattr(s, 'lech', {}); s.lech[t] = r - r2
                    if lan == 3: break
                    M2, g_ = giu_co_tay(khung(a['ngon'], a['long']), chuan(W - E)); s.sua[t] = g_; M = M2
                s.co = getattr(s, 'co', {}); s.co[t] = goc_co_tay(M, chuan(W - E))
            else:
                fk = a.get('fk', (0, 0, 0)); Rc = R[c]; Ru = Rc @ euler(*[fk[0], fk[1] * h, fk[2] * h]); E = S + Ru @ (q['E'] - q['S']); W = E + Ru @ xoay(q['ban'], np.radians(a.get('gap', 0))) @ (q['W'] - q['E']); Mh = None
            u, v = chuan(E - S), chuan(W - E); b = np.cross(u, v); b = chuan(b) if np.linalg.norm(b) > 1e-4 else R[c] @ q['ban']
            Mu = np.stack([u, b, np.cross(u, b)], 1) @ np.stack([q['u'], q['ban'], np.cross(q['u'], q['ban'])], 1).T; Mv = np.stack([v, b, np.cross(v, b)], 1) @ np.stack([q['v'], q['ban'], np.cross(q['v'], q['ban'])], 1).T
            tw = s._noi('tren' + t, lay_xoan(R[c].T @ Mu, q['u'])); dat('upperarm01' + t, Mu @ xoay(q['u'], -tw * .55)); dat('upperarm02' + t, Mu)
            if Mh is None: Mh = Mv @ euler(*a.get('co_tay', (0, 0, 0)))
            tv = s._noi('duoi' + t, lay_xoan(Mv.T @ Mh, q['v'])); dat('lowerarm01' + t, Mv @ xoay(q['v'], tv * .18)); dat('lowerarm02' + t, Mv @ xoay(q['v'], tv * .62)); dat('wrist' + t, Mh); s._ngon(t, h, d.get('ngon' + t, 'tha'), L)
            for k in GIU[13:]:
                if k.endswith(t) and k.startswith(('meta', 'finger')): tinh(k)
        return np.array(R), np.array(T)
    def _ngon(s, t, h, g, L):
        """g: véc tơ 21 số, hoặc {tên dáng: phần}."""
        if isinstance(g, str): g = NGON[g]
        elif isinstance(g, dict): g = sum(NGON[k] * w for k, w in g.items() if k in NGON) if any(k in NGON for k in g) else np.zeros(21)
        g = np.asarray(g, 'f8'); G, xo, C = g[:12].reshape(4, 3), g[12:16], g[16:]; f0, p0, n0 = s.nghi[t]['tay'].T
        for j in range(4):
            for m in range(3):
                i = s.i[f'finger{j + 2}-{m + 1}' + t]; d = chuan(s.duoi[i] - s.dau[i]); tr = chuan(np.cross(d, p0)); L[i] = xoay(tr, np.radians(G[j, m]))
                if m == 0: L[i] = xoay(p0, np.radians(xo[j]) * -h) @ L[i]
        i = [s.i[f'finger1-{m}' + t] for m in (1, 2, 3)]; d = [chuan(s.duoi[k] - s.dau[k]) for k in i]; tr = lambda v: chuan(np.cross(v, chuan(n0 * h * .55 + p0 * .6)))
        L[i[0]] = xoay(f0, np.radians(C[0]) * -h) @ xoay(p0, np.radians(C[1]) * h) @ xoay(d[0], np.radians(C[4]) * h); L[i[1]] = xoay(tr(d[1]), np.radians(C[2])); L[i[2]] = xoay(tr(d[2]), np.radians(C[3]))


def keo(P, W, R, T):
    """Kéo đỉnh theo xương. P (n,3), W (n,k)."""
    A = np.einsum('nk,kij->nij', W, R); b = W @ T; return np.einsum('nij,nj->ni', A, P) + b
def keo_kep(P, W, R, T, N=None):
    """Kéo đỉnh bằng quaternion kép: chỗ khớp gập giữ nguyên độ dày, khuỷu và đốt ngón không bị bẹp như cách trộn ma trận. Dùng cho hai cánh tay."""
    q = np.array([q_tu_R(r) for r in R]); q *= np.where(q[:, :1] < 0, -1, 1); t = np.asarray(T); d = .5 * np.stack([-(t * q[:, 1:]).sum(1), t[:, 0] * q[:, 0] + t[:, 1] * q[:, 3] - t[:, 2] * q[:, 2], t[:, 1] * q[:, 0] + t[:, 2] * q[:, 1] - t[:, 0] * q[:, 3], t[:, 2] * q[:, 0] + t[:, 0] * q[:, 2] - t[:, 1] * q[:, 1]], 1)
    c = np.argmax(W, 1); s = np.where(q[c] @ q.T < 0, -1, 1) * W; A, B = s @ q, s @ d; l = np.linalg.norm(A, axis=1, keepdims=True); A, B = A / l, B / l; w, v = A[:, :1], A[:, 1:]
    xo = lambda p: p + 2 * np.cross(v, np.cross(v, p) + w * p); ra = xo(P) + 2 * (w * B[:, 1:] - B[:, :1] * v + np.cross(v, B[:, 1:])); return ra if N is None else (ra, xo(N))
def nguoc(P, W, R, T):
    """Đưa đỉnh đã kéo về khung nghỉ."""
    A = np.einsum('nk,kij->nij', W, R); b = W @ T; return np.linalg.solve(A, (P - b)[..., None])[..., 0]
