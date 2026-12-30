"""Đống củi giữa sân: bốn khúc củi to gác chéo, tám thanh dựng chụm, cành nhỏ, than vụn, tro, vòng đá cuội và mấy que củi để sẵn bên cạnh.
Hệ của món: mét, y lên, gốc ở mặt gạch ngay giữa đống lửa. Đỉnh mang màu, độ cháy, phần mặt chẻ, độ nóng (trang làm cho lập lòe), chỗ khuất và toạ độ thớ gỗ UV (quanh thân, dọc thân) để trang vẽ vỏ nứt với thớ gỗ.
Nhóm: 0 thân củi, 4 đá, 5 tro và than vụn, 6 đầu khúc. -> TAM/dv_cui.npz, dv_cuib.npz (khối trơn chỉ để đổ bóng)"""
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, numpy as np
from khoi import *; from do_vat import Do, TAM; from buc import khuat
VO, VO2, RUOT, RUOT2, XEM, THAN, TRO = A(.046, .028, .017), A(.100, .066, .042), A(.245, .142, .068), A(.140, .074, .034), A(.050, .022, .010), A(.0095, .0085, .0080), A(.27, .25, .23)
muot = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
tron_ = lambda a, b, t: a + (b - a) * np.asarray(t)[..., None]
RS = np.random.default_rng


def them(d, P, T, C, chay_, che, nong, nhom, N, uv=None): d.uv = getattr(d, 'uv', []); d.uv.append(np.zeros((len(P), 2)) if uv is None else np.stack([np.broadcast_to(x, np.shape(uv[0])).reshape(-1) for x in uv], 1)); d.them(P, T, C, chay_, che, nong, nhom, N)


def chay(P, hat):
    """Chỗ này cháy tới đâu, 0 còn nguyên, 1 thành than: gần tâm và trên cao thì cháy hết, hai đầu chìa ra ngoài còn nguyên vỏ."""
    r = np.hypot(P[..., 0], P[..., 2]); n = nhieu(P, .085, hat, 3); return np.clip(muot(.345, .175, r + .055 * n) + muot(.31, .46, P[..., 1] + .05 * n) * muot(.60, .30, r), 0, 1)


def khuc(d, P0, P1, r, hat, che=False, cong=.016, canh=26, n=18, chayla=True):
    """Một khúc củi từ P0 tới P1. che: củi chẻ, hai mặt phẳng lộ thớ gỗ, một mặt còn vỏ."""
    R = RS(hat); P0, P1 = A(*P0), A(*P1); L = np.linalg.norm(P1 - P0); t = np.linspace(0, 1, n); z = (P1 - P0) / L; a = A(0, 1, 0) if abs(z[1]) < .8 else A(1, 0, 0); x = chuan(np.cross(a, z)); y = np.cross(z, x); ph = R.uniform(0, 6.28)
    Q = P0 + (P1 - P0) * t[:, None] + x * (cong * np.sin(t * np.pi * R.uniform(.8, 1.4) + ph) + cong * .9 * nhieu(np.stack([t * L * 5 + ph, 0 * t, 0 * t], -1), 1., hat + 31, 2))[:, None] + y * (cong * .8 * np.sin(t * np.pi * R.uniform(1.2, 2.2) + ph * 2))[:, None]; g = np.linspace(0, 2 * np.pi, canh + 1); xo = R.uniform(-.5, .5) * t
    G = g[None] + xo[:, None] + ph; c, s = np.cos(G), np.sin(G); H = np.stack([np.cos(g)[None] * np.ones((n, 1)), np.sin(g)[None] * np.ones((n, 1)), np.repeat((t * L / r * .16)[:, None], canh + 1, 1)], -1)   # toạ độ theo thớ: quanh thân và dọc thân (dọc bị nén lại cho vân chạy dài)
    if che:   # mặt cắt là giao của ba nửa mặt phẳng và một cung vỏ
        go = R.uniform(1.9, 2.5); m1, m2 = np.cos(g - go / 2 - np.pi / 2), np.cos(g + go / 2 + np.pi / 2); lo = .52; bk = np.minimum(1.0, np.minimum(np.where(m1 > .05, lo / np.maximum(m1, .05), 9), np.where(m2 > .05, lo / np.maximum(m2, .05), 9))); bk = np.convolve(np.r_[bk[-3:-1], bk, bk[1:3]], [.12, .22, .32, .22, .12], 'same')[2:-2]; phang = muot(.97, .86, bk)
    else: bk = np.ones(canh + 1); phang = np.zeros(canh + 1)
    v1 = nhieu(H * A(1, 1, 1), .62, hat, 3); v2 = 1 - np.abs(nhieu(H * A(1, 1, .42), .44, hat + 3, 2)) * 3.0; mat = np.zeros((n, canh + 1)); [np.maximum(mat, np.exp(-((t[:, None] - R.uniform(.12, .88)) * L / (r * .55)) ** 2 - ((np.angle(np.exp(1j * (g[None] - R.uniform(0, 6.28))))) / .5) ** 2), out=mat) for _ in range(2)]
    day = r * (1.08 - .20 * t) * (1 + .12 * nhieu(np.stack([t * L * 6, 0 * t, 0 * t], -1), 1., hat + 9, 2) + .05 * np.sin(t * 5 + ph)); rr = day[:, None] * bk[None] * (1 + .035 * v1) + (1 - phang)[None] * (.0062 * np.clip(v2, -1, 1) + .0050 * v1) * min(1.3, r / .032) + phang[None] * .0016 * nhieu(H * A(1, 1, .25), .10, hat + 5, 2) + mat * r * .16
    V = Q[:, None] + rr[..., None] * (x * c[..., None] + y * s[..., None]); ch = chay(V, hat) if chayla else np.zeros((n, canh + 1))
    # vỏ, thớ gỗ, chỗ xém
    vo = tron_(VO, VO2, np.clip(.5 + .55 * v2 + .30 * v1, 0, 1)); tho = .5 + .5 * nhieu(H * A(1, 1, .10), .085, hat + 7, 3); ru = tron_(RUOT2, RUOT, np.clip(.15 + 1.1 * tho, 0, 1)) * (.86 + .22 * nhieu(V, .10, hat, 2))[..., None]; C = vo * (1 - phang[None, :, None]) + ru * phang[None, :, None]; C = C * (1 - .45 * mat[..., None]) * R.uniform(.82, 1.15); C = tron_(C, XEM, muot(.06, .42, ch))
    # than: nứt ô vuông, mép ô bạc tro, trong kẽ còn đỏ
    o1 = 1 - np.abs(nhieu(H * A(1, 1, 2.6), .36, hat + 11, 1)) * 2; o2 = 1 - np.abs(nhieu(H * A(1.3, 1.3, 1.5), .30, hat + 13, 1)) * 2; nut = np.maximum(muot(.80, .97, o1), muot(.82, .97, o2)); th = muot(.40, .72, ch); V = V - (x * c[..., None] + y * s[..., None]) * (th * nut * .0042 * min(1.2, r / .03))[..., None]; bac = muot(.18, .62, nhieu(V, .030, hat + 15, 3)) * (1 - nut); C = tron_(C, THAN * 1.0, th); C = tron_(C, TRO * .62, th * bac * muot(.55, .95, ch) * .75)
    ra = np.stack([V[..., 0], 0 * V[..., 0], V[..., 2]], -1); hg = x * c[..., None] + y * s[..., None]; trong = np.clip(-(hg * chuan(ra + 1e-6)).sum(-1) * .75 + .35 - .35 * hg[..., 1], 0, 1); nong = th * np.clip(nut * 1.05 + trong * .62 * (.45 + .55 * tho), 0, 1) * muot(.46, .13, V[..., 1]) * muot(.36, .14, np.hypot(V[..., 0], V[..., 2]))
    o_u = R.uniform(0, 1.9); so = max(1, round(2 * np.pi * r * 6.25)); k = Kho(); k.tam(V, 'son', None, mau=C); q = k.gop(); them(d, q['P'], q['T'], q['C'], th.reshape(-1), np.broadcast_to(phang[None], th.shape).reshape(-1), np.clip(nong, 0, 1).reshape(-1), 0, q['N'], (o_u + np.broadcast_to(g[None] / (2 * np.pi) * so, th.shape), np.broadcast_to(((t - .5) * L)[:, None], th.shape)))
    for e, sg in ((0, -1), (n - 1, 1)):   # hai đầu khúc: vòng năm, viền vỏ
        vn = np.linspace(1, .0, 5 if r > .035 else 3); W = Q[e] + (V[e][None] - Q[e]) * vn[:, None, None] + z * sg * (.004 * np.sin(vn * 9 + hat) + .010 * (1 - vn))[:, None, None]; gg = nhieu(W, .02, hat + 21, 2); vong = .5 + .5 * np.sin(vn[:, None] * r * 1500 + 1.5 * gg); Ce = tron_(RUOT2 * .9, RUOT * 1.02, vong * .7 + .15); Ce = np.where((vn > .93)[:, None, None], VO, Ce); he = chay(W, hat) if chayla else np.zeros(W.shape[:2]); he = np.clip(he + (.65 if chayla and e and P1[1] > .4 else 0), 0, 1); Ce = tron_(tron_(Ce, XEM, muot(.05, .4, he)), THAN * 1.3, muot(.35, .7, he)); k = Kho(); k.tam(W, 'son', None, mau=Ce, lat=sg < 0); q = k.gop(); Nn = np.broadcast_to(z * sg, q['P'].shape); la = (np.cross(q['P'][q['T'][:, 1]] - q['P'][q['T'][:, 0]], q['P'][q['T'][:, 2]] - q['P'][q['T'][:, 0]]) @ (z * sg)).sum() < 0; them(d, q['P'], q['T'][:, ::-1] if la else q['T'], q['C'], muot(.35, .7, he).reshape(-1), 1., (muot(.5, .9, he) * .25 * (gg > .1)).reshape(-1), 6, Nn, (np.broadcast_to((vn * r)[:, None], he.shape), np.broadcast_to(((g / (2 * np.pi)) % 1 - .5)[None], he.shape)))


def da(d, g, hat):
    """Một viên đá cuội trong vòng chắn: mặt quay vào lửa ám muội."""
    R = RS(hat); a, b = np.linspace(-np.pi / 2, np.pi / 2, 10), np.linspace(0, 2 * np.pi, 17); U = np.stack([np.cos(a)[:, None] * np.cos(b), np.repeat(np.sin(a)[:, None], 17, 1), np.cos(a)[:, None] * np.sin(b)], -1); f = 1 + .34 * nhieu(U, 1.15, hat, 2) + .06 * nhieu(U, .36, hat + 1, 2); co = A(.098, .066, .072) * R.uniform(.62, 1.22) * R.uniform(.86, 1.16, 3); m = xoay(R.uniform(-9, 9), R.uniform(-14, 14), 0) @ np.eye(3); m = np.array([[math.cos(g + (w := R.uniform(-.5, .5))), 0, math.sin(g + w)], [0, 1, 0], [-math.sin(g + w), 0, math.cos(g + w)]]) @ m; r = R.uniform(.505, .555); V = (np.sign(U) * np.abs(U) ** .78 * f[..., None] * co) @ m.T + A(math.sin(g) * r, co[1] * R.uniform(.45, .70), math.cos(g) * r)
    trong = np.clip(-(U @ m.T) @ A(math.sin(g), -.25, math.cos(g)), 0, 1); lo = nhieu(V, .018, hat + 2, 3); mau = [A(.118, .098, .078), A(.092, .078, .064), A(.140, .112, .082)][hat % 3] * R.uniform(.85, 1.12); C = mau * (1 + .30 * lo + .18 * nhieu(V, .06, hat + 4, 2))[..., None]; C = tron_(C, A(.020, .017, .015), muot(.10, .80, trong + .16 * lo) * .88); C = tron_(C, A(.060, .055, .040), muot(.035, .0, V[..., 1])); k = Kho(); k.tam(V, 'son', None, mau=C); q = k.gop(); la = (np.cross(q['P'][q['T'][:, 1]] - q['P'][q['T'][:, 0]], q['P'][q['T'][:, 2]] - q['P'][q['T'][:, 0]]) * (q['P'][q['T'][:, 0]] - V.reshape(-1, 3).mean(0))).sum() < 0; them(d, q['P'], q['T'][:, ::-1] if la else q['T'], q['C'], 0., 0., 0., 4, -q['N'] if la else q['N'])


def nen_tro(d):
    """Lớp tro và than vụn trong vòng đá."""
    p, g = np.linspace(0, 1, 15), np.linspace(0, 2 * np.pi, 47); r = .500 * p[:, None] * (1 + .03 * np.sin(g * 5)[None]); X, Z = r * np.sin(g), r * np.cos(g); W = np.stack([X, 0 * X, Z], -1); n1, n2 = nhieu(W, .055, 3, 3), nhieu(W, .016, 5, 2); Y = .040 * (1 - p[:, None] ** 4) + .018 * (1 - p[:, None] ** 2) ** 2 + .010 * n1 * (1 - p[:, None] ** 6) + .004 * n2 * (1 - p[:, None] ** 8) + .004; m = np.clip(.5 + .75 * n1 + .35 * n2, 0, 1); C = tron_(A(.030, .026, .024), TRO * .74, muot(.28, .74, m)); C = tron_(C, A(.052, .034, .024), muot(.80, 1.0, p[:, None] + .10 * n1)); nong = muot(.62, .10, p[:, None] + .10 * n1) * muot(.62, .22, m) * .95; k = Kho(); k.tam(np.stack([X, Y, Z], -1), 'son', None, mau=C); q = k.gop(); N = q['N'] * np.where(q['N'][:, 1:2] < 0, -1, 1); T = q['T']; la = np.cross(q['P'][T[:, 1]] - q['P'][T[:, 0]], q['P'][T[:, 2]] - q['P'][T[:, 0]])[:, 1].sum() < 0; them(d, q['P'], T[:, ::-1] if la else T, q['C'], 0., 0., nong.reshape(-1), 5, N)
    R = RS(77)
    for i in range(34):   # than vụn
        t, r = R.uniform(0, 6.28), .06 + .40 * R.uniform() ** .7; c = R.uniform(.010, .026) * (1.15 - r); a, b = np.linspace(-np.pi / 2, np.pi / 2, 5), np.linspace(0, 2 * np.pi, 8); U = np.stack([np.cos(a)[:, None] * np.cos(b), np.repeat(np.sin(a)[:, None], 8, 1), np.cos(a)[:, None] * np.sin(b)], -1); f = 1 + .38 * nhieu(U, .8, i, 1); V = (U * f[..., None] * A(1.3, .8, .9) * c) @ xoay(R.uniform(0, 360), R.uniform(-30, 30), R.uniform(0, 360)).T + A(math.sin(t) * r, .040 * (1 - (r / .5) ** 4) + .018 * (1 - (r / .5) ** 2) ** 2 + c * .55, math.cos(t) * r); k = Kho(); k.tam(V, 'son', None, mau=THAN * R.uniform(.9, 2.4)); q = k.gop(); T = q['T']; la = (np.cross(q['P'][T[:, 1]] - q['P'][T[:, 0]], q['P'][T[:, 2]] - q['P'][T[:, 0]]) * (q['P'][T[:, 0]] - V.reshape(-1, 3).mean(0))).sum() < 0; h = np.clip(muot(.34, .08, r) * R.uniform(.2, 1.15), 0, 1); them(d, q['P'], T[:, ::-1] if la else T, q['C'], 1., 0., h * (.35 + .65 * muot(.2, -.6, q['N'][:, 1])), 5, -q['N'] if la else q['N'])


def cui():
    d, R = Do(), RS(5); nen_tro(d); [da(d, g + R.uniform(-.09, .09), 40 + i) for i, g in enumerate(np.linspace(0, 2 * np.pi, 17, endpoint=False))]
    # bốn khúc to gác chéo hai lớp
    khuc(d, (-.455, .052, .150), (.420, .060, .085), .047, 11, True); khuc(d, (-.410, .058, -.120), (.462, .050, -.165), .044, 12); khuc(d, (-.170, .128, -.440), (-.080, .138, .452), .043, 13); khuc(d, (.118, .134, -.458), (.176, .126, .425), .045, 14, True)
    # tám thanh dựng chụm, ngọn thò lên khỏi chỗ giao nhau
    for i in range(8):
        g = i * np.pi / 4 + .28 + R.uniform(-.13, .13); r0, vut = R.uniform(.385, .440), R.uniform(1.06, 1.22); a = A(math.sin(g) * r0, .016, math.cos(g) * r0); dinh = A(math.sin(g + 1.9) * .036, .455 + R.uniform(-.03, .04), math.cos(g + 1.9) * .036); khuc(d, a, a + (dinh - a) * vut, R.uniform(.022, .032), 20 + i, i % 3 == 1, .015, 18, 16)
    # cành nhỏ chen giữa
    for i in range(10): g = i * .628 + R.uniform(-.2, .2); r0 = R.uniform(.27, .40); a = A(math.sin(g) * r0, .012, math.cos(g) * r0); b = A(math.sin(g + 2.6) * .07, R.uniform(.24, .40), math.cos(g + 2.6) * .07); khuc(d, a, a + (b - a) * R.uniform(.9, 1.15), R.uniform(.0065, .0115), 40 + i, False, .026, 7, 9)
    # củi để sẵn bên ngoài vòng đá, chờ tiếp lửa
    w = math.radians(38); doc, ngang = A(math.cos(w), 0, -math.sin(w)), A(math.sin(w), 0, math.cos(w)); Rk = RS(91); lop = [(4, .0), (3, .046), (2, .092)]; i = 0
    for so, y in lop:
        for j in range(so):
            r = Rk.uniform(.0215, .0270); q = math.radians(Rk.uniform(-4, 4)); l = Rk.uniform(.27, .34); u = (doc * math.cos(q) + ngang * math.sin(q)) * l; c = A(-.82, y + .031, -.64) + ngang * ((j - (so - 1) / 2) * .056 + Rk.uniform(-.004, .004)) + doc * Rk.uniform(-.03, .03); khuc(d, c - u, c + u, r, 60 + i, i % 2 == 0, .003, 16, 6, False); i += 1
    return d


def khoi_bong():
    """Khối trơn để đổ bóng: vòng đá, thanh củi vuông."""
    P, T = [], []; R = RS(5); R.uniform(-.09, .09, 17)
    def thanh(a, b, r): z = chuan(A(*b) - A(*a)); u = A(0, 1, 0) if abs(z[1]) < .8 else A(1, 0, 0); x = chuan(np.cross(u, z)); y = np.cross(z, x); n = len(P); P.extend([p + (x * i + y * j) * r for p in (A(*a), A(*b)) for i, j in ((1, 1), (-1, 1), (-1, -1), (1, -1))]); T.extend([(n + a_, n + b_, n + c_) for a_, b_, c_ in ((0, 1, 5), (0, 5, 4), (1, 2, 6), (1, 6, 5), (2, 3, 7), (2, 7, 6), (3, 0, 4), (3, 4, 7), (4, 5, 6), (4, 6, 7), (0, 2, 1), (0, 3, 2))])
    thanh((-.455, .052, .15), (.42, .06, .085), .036); thanh((-.41, .058, -.12), (.462, .05, -.165), .034); thanh((-.17, .128, -.44), (-.08, .138, .452), .034); thanh((.118, .134, -.458), (.176, .126, .425), .036)
    for i in range(8): g = i * np.pi / 4 + .28 + R.uniform(-.13, .13); r0, v = R.uniform(.385, .44), R.uniform(1.06, 1.22); a = A(math.sin(g) * r0, .016, math.cos(g) * r0); e = A(math.sin(g + 1.9) * .036, .455 + R.uniform(-.03, .04), math.cos(g + 1.9) * .036); thanh(a, a + (e - a) * v, R.uniform(.022, .032) * .8)
    [thanh((math.sin(g) * .518 - .06 * math.cos(g), .045, math.cos(g) * .518 + .06 * math.sin(g)), (math.sin(g) * .518 + .06 * math.cos(g), .045, math.cos(g) * .518 - .06 * math.sin(g)), .042) for g in np.linspace(0, 2 * np.pi, 17, endpoint=False)]; w = math.radians(38); c = A(-.82, .058, -.64); u = A(math.cos(w), 0, -math.sin(w)) * .30; thanh(c - u, c + u, .056)
    P, T = np.array(P), np.array(T, 'i4'); n = len(P); return dict(P=P, N=np.tile(A(0., 1, 0), (n, 1)), C=np.tile(VO, (n, 1)), M=np.zeros((n, 4)), AO=np.ones(n), T=T)


if __name__ == '__main__':
    import time; t0 = time.time(); d = cui(); d.luu('cui'); q = dict(np.load(TAM + 'dv_cui.npz')); print('dựng', round(time.time() - t0, 1), 's'); q['AO'] = khuat(q['P'], q['N'], q['T'], 40, .16) if 'nhanh' not in sys.argv else np.ones(len(q['P'])); q['UV'] = np.concatenate(d.uv); assert len(q['UV']) == len(q['P']); np.savez(TAM + 'dv_cui.npz', **q); b = khoi_bong(); np.savez(TAM + 'dv_cuib.npz', **b); print('khuất', round(time.time() - t0, 1), 's, bóng', len(b['T']), 'mặt')
