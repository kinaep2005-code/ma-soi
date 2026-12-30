"""Sói: đầu sói (dùng cho người hóa sói và cho con sói bốn chân), thân bốn chân có xương. Chó của Người Thuần Chó dùng chung khung.
soi.py dau : nặn đầu -> TAM/soi-dau.npz ; soi.py than : nặn thân -> TAM/soi-than.npz . Đơn vị cm, mặt nhìn về -y, z lên."""
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy; from mat_na import *; from mat_na import Mat; from scipy.spatial import cKDTree
def rang(V, P, r, n=9, canh=6):
    """Răng: nón cong. Trả về đỉnh, mặt."""
    Q = duong(P, n); k = Kho(); k.ong(Q, np.linspace(1, .06, n) ** .8 * r, 'son', canh); q = k.gop(); return q['P'], q['T']
class Luoi:
    def __init__(s): s.P, s.T, s.M, s.L, s.X = [], [], [], [], []; s.o = 0
    def them(s, P, T, mau, long, xuong): n = len(P); s.P.append(P); s.T.append(T + s.o); s.M.append(np.broadcast_to(np.asarray(mau, 'f4'), (n, 3))); s.L.append(np.broadcast_to(np.asarray(long, 'f4'), (n,))); s.X.append(np.broadcast_to(np.asarray(xuong, 'f4'), (n,))); s.o += n
    def gop(s): return [np.concatenate(x) for x in (s.P, s.T, s.M, s.L, s.X)]
def luoi_tu_mat(m, so, muot=2): s = m; P, F = s.xuat(so); return P, F
def dau():
    # hộp sọ và mõm trên; hàm dưới nặn riêng để há ra được
    b = .27; T = Mat(b, (-13, -25, -13), (13, 9, 15))
    T.e((0, .5, 2.0), (7.6, 8.6, 7.4), 1).e((3.9, -3.6, 3.6), (4.4, 4.6, 3.4), 2.0).k((0, -5, 1.2), (0, -17.0, -1.6), 4.7, 2.75, 2.6).e((0, -18.6, -1.3), (2.5, 2.3, 2.0), 1.1).e((2.2, -14.0, -2.7), (2.3, 6.2, 2.2), 1.3).e((5.6, -2.2, -2.8), (4.3, 6.0, 4.8), 2.4).k((0, -4, 6.0), (0, -9.5, 3.2), 2.6, 1.7, 2).k((1.2, -8.2, 5.4), (6.4, -5.0, 6.8), 1.15, 1.35, 1.5).k((3.0, -9.4, .7), (6.8, -4.6, 1.6), 1.0, 1.1, 1.4)
    T.te((1.15, -20.6, -1.3), (.72, 1.1, .6), .4, xoay(0, 0, -20)).cong([(0, -20.8, -2.4), (0, -20.2, -3.6)], .20, .3, True)
    for i, t in enumerate(np.linspace(0, 1, 4)): T.cong([(1.0, -15.8 + 4.2 * t, .9 + .6 * t), (2.6, -15.2 + 4.3 * t, -.4 + .5 * t)], .24, .35, True)   # nếp nhăn gầm gừ trên mõm
    T.te((4.6, -8.6, 3.3), (2.15, 3.4, 1.35), .6, xoay(0, 14, 0)); y_ = T.X[..., 1]; T.e((0, 2.5, -4.5), (6.4, 7.0, 6.5), 3); T.D = np.maximum(T.D, (-4.4 - 14 * np.clip((y_ + 7.5) / 6, 0, 1) ** 1.5) - T.X[..., 2]); T.cho = (4.7, 3.4, 2.4, 1.5, 0); P, F = T.xuat(6200, False)
    D = Mat(b, (-10, -23, -14), (10, 6, 2)); D.k((2.6, -1, -4.6), (1.0, -16.2, -5.6), 2.3, 1.45, 1.5).e((0, -16.6, -5.7), (2.1, 2.0, 1.55), 1.2).e((0, -7, -5.6), (3.6, 8.5, 1.5), 1.8).e((0, -4, -7.0), (4.6, 5.5, 3.0), 2.5); D.te((0, -11, -3.4), (2.1, 6.5, 1.5), .8); D.cho = (4.7, 60, 1, 1, 0); Pd, Fd = D.xuat(2400, False)
    L = Luoi(); N = phap(P, F)
    def to(P, N):
        """Màu lông: lưng mõm và trán sẫm, má, viền mắt và họng sáng."""
        x, y, z = np.abs(P[:, 0]), P[:, 1], P[:, 2]; n = nhieu(P, 2.4, 4, 3); s = np.clip(.5 + .5 * N[:, 2] + .25 * n, 0, 1)[:, None]; c = A(.62, .58, .54) * (1 - s) + A(.20, .19, .19) * s; ma = np.clip(1 - np.sqrt(((x - 5.5) / 4.2) ** 2 + ((z + 2.4) / 3.6) ** 2), 0, 1)[:, None] ** .6; c = c * (1 - ma * .8) + A(.80, .76, .70) * ma * .8; my = np.clip(1 - np.sqrt(((x - 3.6) / 1.7) ** 2 + ((z - 6.3) / 1.1) ** 2 + ((y + 7) / 2.6) ** 2), 0, 1)[:, None] ** .5; c = c * (1 - my * .9) + A(.86, .80, .70) * my * .9; song = (np.exp(-(x / 1.5) ** 2) * np.clip((-6 - y) / 4, 0, 1) * np.clip(N[:, 2], 0, 1))[:, None]; c = c * (1 - song * .75) + A(.09, .085, .09) * song * .75; qm = np.clip(1.35 - np.sqrt(((x - 4.7) / 2.9) ** 2 + ((z - 3.4) / 2.0) ** 2), 0, .5)[:, None] * 2 * (y < -4)[:, None]; return c * (1 - qm * .92) + A(.03, .026, .028) * qm * .92
    def dai(P):
        x, y, z = np.abs(P[:, 0]), P[:, 1], P[:, 2]; l = .35 + 2.6 * np.clip((y + 9) / 12, 0, 1) ** 1.2 + 1.2 * np.clip((x - 5) / 4, 0, 1) * np.clip((y + 6) / 6, 0, 1); mui = np.sqrt((x / 2.6) ** 2 + ((y + 20.4) / 2.4) ** 2 + ((z + 1.0) / 2.0) ** 2) < 1; mat_ = ((x - 4.7) / 3.0) ** 2 + ((z - 3.4) / 2.1) ** 2 < 1; l = np.where(mui, 0, l); l = np.where(mat_ & (y < -4), np.minimum(l, .16), l); return np.where(z < -4.2, np.minimum(l, .3 + .2 * (y > -6) * (y + 6)), l), mui
    c = to(P, N); l, mui = dai(P); c[mui] = A(.018, .015, .017); trong = (N[:, 2] < -.6) & (P[:, 2] < -3.4) & (P[:, 1] < -4) & (np.abs(P[:, 0]) < 3.6); c[trong] = A(.30, .035, .035); l[trong] = 0; L.them(P, F, c, l, 0)
    Nd = phap(Pd, Fd); c = np.repeat(A(.66, .62, .57)[None], len(Pd), 0) * (.8 + .2 * nhieu(Pd, 2, 5, 2))[:, None]; l = .3 + 1.7 * np.clip((Pd[:, 1] + 11) / 10, 0, 1) * (Nd[:, 2] < .3); trong = (Nd[:, 2] > .45) & (np.abs(Pd[:, 0]) < 3.2) & (Pd[:, 1] < -3); c[trong] = A(.32, .035, .035); l[trong] = 0; vien = (Nd[:, 2] > .1) & ~trong; c[vien] *= .25; l[vien] = .05; L.them(Pd, Fd, c, l, 1)
    # răng nanh, răng cửa, răng hàm
    ng = A(.80, .74, .58)
    for g in (1, -1):
        for x, y, z, r, d, tren in ((1.95, -17.6, -3.4, .52, 2.9, 1), (2.6, -14.6, -3.7, .34, 1.1, 1), (2.85, -12.6, -3.8, .40, 1.35, 1), (3.05, -10.6, -3.8, .46, 1.5, 1), (.35, -19.3, -3.3, .24, .75, 1), (1.0, -19.0, -3.35, .27, .9, 1), (1.55, -17.9, -4.7, .46, 2.4, 0), (2.0, -15.2, -4.5, .32, 1.0, 0), (2.25, -13.0, -4.4, .36, 1.15, 0), (2.4, -10.8, -4.4, .4, 1.25, 0), (.4, -18.3, -4.6, .22, .6, 0), (1.0, -18.1, -4.6, .24, .7, 0)):
            s = -1 if tren else 1; p, f = rang(None, [(g * x, y, z + .5 * -s), (g * x * 1.02, y - .18 * d, z + s * d * .5), (g * x * .97, y + .10 * d, z + s * d)], r); L.them(p, f, ng * (.85 + .15 * np.clip((z + s * d - p[:, 2]) / d, 0, 1))[:, None], 0, 0 if tren else 1)
    # lưỡi
    t = np.linspace(0, 1, 11); w = np.linspace(-1, 1, 7); V = np.array([[(b_ * 1.55 * (1 - .5 * a ** 4), -4.5 - 11.5 * a, -4.5 + .7 * math.sin(a * 2.6) + .28 * b_ * b_) for b_ in w] for a in t]); k = Kho(); k.tam(V, 'son', None); k.tam(V - A(0, 0, .5), 'son', None, lat=True); q = k.gop(); L.them(q['P'], q['T'], (.42, .06, .065), 0, 1)
    # tai: vành nhọn dày, lòng tai sáng
    for g in (1, -1):
        Q = duong([(4.6, 2.2, 6.2), (6.2, 1.2, 10.4), (6.7, .6, 15.6)], 11); r = np.interp(np.linspace(0, 1, 11), [0, .3, .6, .85, 1], [2.9, 2.8, 2.05, 1.0, .05]); T_ = chuan(np.gradient(Q, axis=0)); n0 = chuan(A(.35, -1, 0)); B = chuan(np.cross(T_, n0)); N_ = np.cross(B, T_); u = np.linspace(-1, 1, 9); V = Q[:, None] + B[:, None] * (u[None, :, None] * r[:, None, None]) - N_[:, None] * ((1 - u ** 2)[None, :, None] * r[:, None, None] * .62); s_ = A(g, 1, 1)
        for mat_, W, cm, ll in ((0, V, (.60, .44, .38), .55), (1, V - N_[:, None] * .45 * np.linspace(1, .2, 11)[:, None, None], (.13, .12, .125), .75)): k = Kho(); k.tam(W * s_, 'son', None, lat=(g < 0) == bool(mat_)); q = k.gop(); n_ = q['N'] if 'N' in q else phap(q['P'], q['T']); L.them(q['P'], q['T'], cm, ll, 0)
    P, T, M, Lg, X = L.gop(); N = phap(P, T); x, z, rx, rz, ng = (4.7, 3.4, 2.4, 1.5, 0); np.savez(TAM + 'soi-dau.npz', P=P, N=N, T=T, M=M, L=Lg, X=X, mat=A(4.5, 3.2, rx, rz, 0), y=-5.9); print('đầu', len(P), 'đỉnh', len(T), 'mặt', P.min(0).round(1), P.max(0).round(1))
X4 = ['goc', 'hong', 'lung', 'nguc', 'co1', 'co2', 'dau', 'ham', 'duoi1', 'duoi2', 'duoi3', 'duoi4'] + [a + t for t in ('.L', '.R') for a in ('vai', 'khuyu', 'cotay', 'banT', 'dui', 'goi', 'cochan', 'banS')]
J4 = {'goc': (0, 0, 0), 'hong': (0, 34, 72), 'lung': (0, 14, 74), 'nguc': (0, -10, 73), 'co1': (0, -30, 78), 'co2': (0, -40, 88), 'dau': (0, -49, 97), 'ham': (0, -52, 93), 'duoi1': (0, 42, 72), 'duoi2': (0, 54, 64), 'duoi3': (0, 63, 52), 'duoi4': (0, 69, 39)}
for g, t in ((1, '.L'), (-1, '.R')): J4.update({'vai' + t: (g * 8.5, -26, 66), 'khuyu' + t: (g * 9.5, -17, 45), 'cotay' + t: (g * 9.0, -21, 19), 'banT' + t: (g * 9.0, -23, 5), 'dui' + t: (g * 8.5, 36, 66), 'goi' + t: (g * 10.5, 25, 43), 'cochan' + t: (g * 9.5, 44, 24), 'banS' + t: (g * 9.5, 40, 5)})
C4 = {'goc': None, 'hong': 'goc', 'lung': 'hong', 'nguc': 'lung', 'co1': 'nguc', 'co2': 'co1', 'dau': 'co2', 'ham': 'dau', 'duoi1': 'hong', 'duoi2': 'duoi1', 'duoi3': 'duoi2', 'duoi4': 'duoi3'}
for t in ('.L', '.R'): C4.update({'vai' + t: 'nguc', 'khuyu' + t: 'vai' + t, 'cotay' + t: 'khuyu' + t, 'banT' + t: 'cotay' + t, 'dui' + t: 'hong', 'goi' + t: 'dui' + t, 'cochan' + t: 'goi' + t, 'banS' + t: 'cochan' + t})
def than():
    J = {k: A(*v) for k, v in J4.items()}; M = Mat(1.0, (-22, -58, -1), (22, 80, 104)); k, e = M.k, M.e
    e((0, -16, 64), (13.5, 24, 17), 1).e((0, 10, 66), (11.0, 24, 12.5), 8).e((0, 32, 67), (11.5, 16, 13.5), 7).k((0, -28, 73), (0, -46, 92), 12.5, 9.0, 7).e((0, -33, 68), (11, 10, 13), 6).k((0, -44, 91), (0, -52, 97), 8.8, 8.0, 4).k((0, -30, 82), (0, 34, 78), 3.6, 3.4, 6)
    for g in (1,): e((8, -23, 62), (6, 10, 15), 5).k((9, -21, 56), (9.5, -17, 44), 6.0, 4.4, 4).k((9.5, -17, 45), (9.0, -21, 19), 4.2, 2.7, 2.5).k((9, -21, 19), (9, -22.5, 7), 2.7, 2.5, 2).e((9, -25.5, 3.6), (4.0, 6.2, 3.4), 2).e((8, 33, 60), (7, 13, 15), 5).k((9.5, 33, 58), (10.5, 25, 43), 8.0, 5.2, 4).k((10.5, 26, 43), (9.5, 44, 24), 4.6, 2.7, 3).k((9.5, 44, 24), (9.5, 41, 7), 2.6, 2.4, 2).e((9.5, 36.5, 3.6), (3.8, 6.0, 3.3), 2)
    for x in (6.8, 9.0, 11.2): M.e((x, -30.0, 2.6), (1.35, 2.6, 2.1), .8).e((x + .4, 32.2, 2.6), (1.3, 2.5, 2.0), .8)
    a = [J['duoi1'] - A(0, 4, 0), J['duoi2'], J['duoi3'], J['duoi4'], J['duoi4'] + A(0, 3, -9)]; r = (4.2, 5.4, 6.2, 5.2, 1.6)
    for p, q, r0, r1 in zip(a, a[1:], r, r[1:]): k(p, q, r0, r1, 3)
    M.cho = (0, 0, 1, 1, 0); P, F = M.xuat(6400, False); N = phap(P, F); x, y, z = np.abs(P[:, 0]), P[:, 1], P[:, 2]; n = nhieu(P, 7, 3, 3)
    # trọng số: gần đốt nào theo đốt đó
    con = {}; [con.setdefault(C4[b], []).append(b) for b in X4 if C4[b]]; W = np.zeros((len(P), len(X4)))
    for i, b in enumerate(X4):
        if b in ('goc', 'ham', 'dau'): continue
        q = [J[c] for c in con.get(b, [])] or [J[b] + (A(0, -7, -3) if b.startswith('ban') else A(0, 4, -12))]; t = b[-2:] if b[-2] == '.' else ''; d = np.min([np.linalg.norm(P - J[b] - np.clip(((P - J[b]) @ (e_ - J[b])) / max((e_ - J[b]) @ (e_ - J[b]), 1e-6), 0, 1)[:, None] * (e_ - J[b]), axis=1) for e_ in q], 0); d = d + (40 * (np.sign(P[:, 0]) != (1 if t == '.L' else -1)) if t else 0); d = d * (1.0 if not t else np.where(z > 60, 1.7, 1.)); W[:, i] = np.exp(-(d / 5.5) ** 1.5) + 1e-9 / (1 + d)
    W[:, X4.index('co2')] += W[:, X4.index('co1')] * 0; W /= W.sum(1, keepdims=True); E = np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); E = np.concatenate([E, E[:, ::-1]])
    for _ in range(4): m = np.zeros_like(W); np.add.at(m, E[:, 0], W[E[:, 1]]); W = .5 * W + .5 * m / np.maximum(np.bincount(E[:, 0], minlength=len(P)), 1)[:, None]
    # màu và độ dài lông: lưng sẫm, bụng và chân sáng
    s = np.clip(.50 + .55 * N[:, 2] + .30 * n + .012 * (z - 60), 0, 1)[:, None]; c = A(.66, .61, .56) * (1 - s) + A(.17, .165, .17) * s; ch = np.clip((46 - z) / 16, 0, 1)[:, None] * (y < 50)[:, None]; c = c * (1 - ch * .65) + A(.60, .55, .49) * ch * .65; du = np.clip((y - 60) / 10, 0, 1)[:, None] * np.clip((44 - z) / 10, 0, 1)[:, None]; c = c * (1 - du * .8) + A(.05, .05, .055) * du * .8
    l = 3.4 + 2.8 * np.exp(-((y + 34) / 13) ** 2) * (z > 52) + 2.2 * (y > 46); l = np.where((z < 46) & (y < 52), np.interp(z, [0, 6, 26, 46], [.35, .7, 1.2, 3.0]), l); np.savez(TAM + 'soi-than.npz', P=P, N=N, T=F, M=np.clip(c, 0, 1), L=l, W=W, xuong=np.array(X4), cha=np.array([X4.index(C4[b]) if C4[b] else -1 for b in X4]), khop=np.array([J4[b] for b in X4], 'f8')); print('thân', len(P), 'đỉnh', len(F), 'mặt', P.min(0).round(1), P.max(0).round(1))
if __name__ == '__main__': globals()[sys.argv[1]]()
