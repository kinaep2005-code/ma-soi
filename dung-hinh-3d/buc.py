"""Bục Trưởng Làng: sập gỗ sơn son thếp vàng, diềm dạ cá chân quỳ, mặt trải chiếu cạp đỏ, lưng tựa có hai đầu rồng.
Hệ của món: mét, y lên, z hướng vào đống lửa; gốc ở mặt đất ngay dưới chỗ người ngồi. Mặt sập cao CAO. -> TAM/dv_buc.npz (có thêm AO: chỗ khuất ở từng đỉnh, đo bằng cây BVH của Blender)"""
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, numpy as np; from mathutils.bvhtree import BVHTree; from scipy.interpolate import PchipInterpolator
from khoi import *; from do_vat import Do, cau, TAM
CAO, LUI, NUA = .38, .08, .675   # mặt sập cao; tâm sập lệch về phía lửa vì vạt áo trải ra trước; nửa cạnh
SON, SAM, VANG, THEN = A(.200, .009, .004), A(.088, .008, .005), A(.93, .57, .19), A(.030, .018, .016)
VK = dict(r=.33, kim=.92); SK = dict(r=.56, kim=0.)
def vien(a, rc, nt, ng):
    """Đường vuông bo góc, nửa cạnh a: điểm (x, z), pháp tuyến, u từ -1 tới 1 dọc từng cạnh."""
    P, N, U = [], [], []
    for i in range(4):
        g = i * np.pi / 2; R = A((math.cos(g), math.sin(g)), (-math.sin(g), math.cos(g)))
        for t in np.linspace(-1, 1, nt, endpoint=False): P.append(R @ A(t * (a - rc), a)); N.append(R @ A(0, 1)); U.append(t * (a - rc) / a)
        for t in np.linspace(0, 1, ng, endpoint=False): h = t * np.pi / 2; P.append(R @ (A(a - rc, a - rc) + rc * A(math.sin(h), math.cos(h)))); N.append(R @ A(math.sin(h), math.cos(h))); U.append(1. if t < .5 else -1.)
    P, N, U = map(np.array, (P, N, U)); k = np.r_[0:len(P), 0]; return P[k], N[k], U[k]
def luon(d, D, prof, C, **o):
    """Kéo mặt cắt prof = [(nhô ra, cao)] vòng quanh đường D. C: màu, hoặc hàm (chỉ số dọc mặt cắt 0..1, đường) -> màu."""
    P, N, U = D; q = np.asarray(prof, 'f8'); V = np.stack([P[:, None, 0] + N[:, None, 0] * q[None, :, 0], np.repeat(q[None, :, 1], len(P), 0), P[:, None, 1] + N[:, None, 1] * q[None, :, 0] + LUI], -1); c = C if not callable(C) else C(np.repeat(np.linspace(0, 1, len(q))[None], len(P), 0), U); d.tam(V, c, hai=False, **o)
def day(d, D, o, h, r, C=VANG, xoan=0, canh=7, **k):
    """Gờ tròn chạy vòng; xoan: số vòng bện thừng."""
    P, N, U = D; n = len(P); q = np.stack([P[:, 0] + N[:, 0] * o, np.full(n, h), P[:, 1] + N[:, 1] * o + LUI], 1); g = np.linspace(0, 2 * np.pi, canh + 1); s = np.linspace(0, 1, n); rr = r * (1 + (.22 * np.sin(g[None] * 2 + s[:, None] * 2 * np.pi * xoan) if xoan else 0 * s[:, None])); V = q[:, None] + (N[:, None] * np.cos(g)[None, :, None])[..., [0, 0, 1]] * A(1, 0, 1) * rr[..., None] + A(0, 1, 0) * (np.sin(g)[None, :, None] * rr[..., None]); d.tam(V[:, ::-1], C, hai=False, **{**VK, **k})
def kimloai(d, nh=.33):
    """Đỉnh nào tô vàng thì thành kim loại."""
    q = d.L[-1]; k = np.isclose(q[3], VANG).all(1); d.L[-1] = (*q[:4], np.where(k, nh, q[4]), np.where(k, .92, q[5]), *q[6:])
def xoan(c, r, vong, chieu=1, pha=0., n=19, du=.16): s = np.linspace(0, 1, n); g = pha + chieu * 2 * np.pi * vong * s; k = r * (1 - (1 - du) * s); return np.stack([c[0] + k * np.cos(g), c[1] + k * np.sin(g)], 1)
def may(x, y, s, g=1):
    """Một cụm mây chạm: ba cuộn xoắn nối đuôi, trên mặt phẳng (dọc, cao)."""
    f = lambda L: np.array(L) * A(g, 1) * s + A(x, y); return [(f(xoan((0, 0), 1., 1.55, 1, -2.2)), .19), (f(xoan((1.55, -.25), .68, 1.4, -1, 2.6)), .16), (f(xoan((-1.40, -.35), .60, 1.35, 1, .4)), .15), (f([(-.6, -.86), (.3, -1.12), (1.2, -.98), (2.1, -.70), (2.9, -.86), (3.6, -.62)]), .13)]
def buc():
    d = Do(); D = vien(NUA, .05, 22, 6); H = CAO
    # mặt sập: ván dày, mép bo, chỉ vàng chìm
    luon(d, D, [(-.046, H - .004), (-.030, H - .004), (-.008, H - .008), (.006, H - .018), (.010, H - .030), (.004, H - .041)], SON, **SK); day(d, D, .000, H - .046, .0055); luon(d, D, [(-.004, H - .050), (-.012, H - .058), (-.020, H - .060)], SAM, **SK)
    x = np.linspace(-1, 1, 3) * (NUA - .044); d.tam(np.stack([np.repeat(x[:, None], 3, 1), np.full((3, 3), H - .0042), np.repeat(x[None], 3, 0) + LUI], -1)[::-1], SON, hai=False, **SK)
    # chiếu cói cạp đỏ
    n = 58; w = NUA - .078; x = np.linspace(-w, w, n); X, Z = np.meshgrid(x, x, indexing='ij'); m = w - np.maximum(np.abs(X), np.abs(Z)); so = np.sin(X * 250) * np.sin(Z * 95 + (np.arange(n)[:, None] % 2) * np.pi); Y = H + .0045 + .0016 * so + .002 * nhieu(np.stack([X, 0 * X, Z], -1), .25, 3, 2) - .0085 * (m < 1e-6); c = A(.60, .47, .24) * (.86 + .13 * so + .20 * nhieu(np.stack([X * 7, 0 * X, Z], -1), .06, 5, 3))[..., None]; hv = (m > .100) & (m < .118); c = np.where((m < .062)[..., None], A(.235, .016, .008) * (.85 + .2 * so)[..., None], np.where(hv[..., None], A(.16, .22, .10), c)); c = np.where(((m > .024) & (m < .036))[..., None], A(.72, .52, .20), c); d.tam(np.stack([X, Y, Z + LUI], -1)[::-1], c[::-1], r=.86, hai=False)
    # hàng cánh sen úp dưới mặt sập
    sen = 40; k = 13; E = vien(NUA - .030, .05, 400, 60); sE = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(E[0], axis=0), axis=1))]); q_ = (np.arange(sen)[:, None] + np.linspace(.006, .994, k)[None]).ravel() / sen * sE[-1]; lay = lambda a: np.stack([np.interp(q_, sE, a[:, 0]), np.interp(q_, sE, a[:, 1])], 1); Ep, En = lay(E[0]), chuan(lay(E[1])); f = np.tile(np.linspace(-1, 1, k), sen); t = np.linspace(0, 1, 9); F, Tt = np.meshgrid(f, t, indexing='ij'); mep = np.abs(F) ** 2.6 + Tt ** 3.0; phong = np.sqrt(np.clip(1 - np.minimum(mep, 1), 0, 1)); o_ = .002 + .026 * phong ** .7 * (.45 + .55 * Tt) - .010 * Tt; h = H - .060 - .050 * Tt
    V = np.stack([Ep[:, None, 0] + En[:, None, 0] * o_, h, Ep[:, None, 1] + En[:, None, 1] * o_ + LUI], -1); rim = (mep > .50) & (mep < .98); c = np.where(rim[..., None], VANG, np.where((mep <= .50)[..., None], SON * (1.5 - .7 * np.abs(F) ** 1.5)[..., None], SAM)); [(d.tam(V[a:a + k][:, ::-1], c[a:a + k][:, ::-1], r=.34, kim=0, hai=False), kimloai(d)) for a in range(0, len(V), k)]; luon(d, vien(NUA - .034, .05, 10, 5), [(0, H - .058), (0, H - .112)], SAM, r=.5)
    # thắt cổ: dải lõm, hai chỉ bện, hồi văn
    G = vien(NUA - .062, .045, 26, 6); luon(d, G, [(.006, H - .108), (-.006, H - .114), (-.008, H - .128), (-.006, H - .142), (.006, H - .148)], SAM, **SK); day(d, G, .006, H - .112, .0062, xoan=150); day(d, G, .006, H - .146, .0062, xoan=150)
    for i in range(4):
        g = i * np.pi / 2; R = lambda q: np.stack([q[:, 0] * math.cos(g) + q[:, 2] * math.sin(g), q[:, 1], -q[:, 0] * math.sin(g) + q[:, 2] * math.cos(g) + LUI], 1)
        for j in range(-10, 11): x0 = j * .055; b = .0085; z = NUA - .062 - .002; K = [(x0 - .024, H - .138), (x0 - .024, H - .120), (x0 + .016, H - .120), (x0 + .016, H - .133), (x0 - .010, H - .133), (x0 - .010, H - .127), (x0 + .006, H - .127)]; i != 2 and d.ong(R(np.array([(a_, b_, z) for a_, b_ in K])), .0021, VANG, canh=4, n=15, **VK)
    # diềm dạ cá liền chân quỳ
    hT = H - .150; day_ = PchipInterpolator([0, .05, .12, .22, .33, .44, .55, .64, .71, .765, .80, 1.01], [.092, .100, .128, .114, .140, .124, .146, .128, .098, .040, 0, 0]); W = vien(NUA - .050, .065, 60, 9); b = day_(np.abs(W[2])); nh = lambda h: np.where(h > .085, .036 * np.sin(np.pi * np.clip((h - .085) / (hT - .085), 0, 1)) ** .8, -.026 * np.sin(np.pi * np.clip(h / .085, 0, 1))) + .020 * np.exp(-(h / .020) ** 2); t = np.linspace(0, 1, 16)
    h = b[:, None] + (hT - b[:, None]) * t[None]; mat = lambda o0: np.stack([W[0][:, None, 0] + W[1][:, None, 0] * (nh(h) + o0), h, W[0][:, None, 1] + W[1][:, None, 1] * (nh(h) + o0) + LUI], -1); ng, tr = mat(0), mat(-.034); g_ = np.abs(h - b[:, None]); c = np.where((g_ < .010)[..., None], VANG, SON * (1 + .1 * nhieu(ng, .05, 3, 2))[..., None]); d.tam(ng, c, hai=False, **SK); kimloai(d); d.tam(tr[:, [15, 10, 5, 0]], SAM * .7, r=.6, hai=False); d.tam(np.stack([tr[:, 0], ng[:, 0]], 1), VANG * .8, hai=False, **VK)
    x = np.linspace(-1, 1, 3) * (NUA - .08); d.tam(np.stack([np.repeat(x[:, None], 3, 1), np.full((3, 3), hT + .004), np.repeat(x[None], 3, 0) + LUI], -1), THEN, r=.9, hai=False)
    for i in range(4):   # mây chạm trên diềm, mặt hổ phù cách điệu ở góc
        g = i * np.pi / 2; a = NUA - .050; R = lambda q: np.stack([q[:, 0] * math.cos(g) + q[:, 2] * math.sin(g), q[:, 1], -q[:, 0] * math.sin(g) + q[:, 2] * math.cos(g) + LUI], 1)
        for x0, y0, s_, gg in ((.130, .184, .025, 1), (-.130, .184, .025, -1), (.345, .184, .024, -1), (-.345, .184, .024, 1)) if i != 2 else ():
            for q, r_ in may(x0, y0, s_, gg): q = duong(np.c_[q, 0 * q[:, 0]], len(q))[:, :2]; q = q[(np.abs(q[:, 0]) < a - .068)]; len(q) > 4 and d.ong(R(np.c_[q, a + nh(np.clip(q[:, 1], .02, hT)) + .001]), np.linspace(r_ * s_ * 1.25, r_ * s_ * .7, len(q)), VANG, canh=5, n=len(q), **VK)
        cau(d, R(A([0, .176, a + .034]))[0], .0135, VANG, .3, .92, n=9); [d.ong(R(np.array([(.018 * math.cos(q), .176 + .018 * math.sin(q), a + .030), (.034 * math.cos(q), .176 + .030 * math.sin(q), a + .031)])), (.0050, .0012), VANG, canh=5, n=5, **VK) for q in np.linspace(0, 2 * np.pi, 12, endpoint=False)]
    # lưng tựa
    zl = -.545 + LUI; ng_ = lambda y: zl - .10 * (y - H); dinh = lambda x: H + .635 + .095 * np.cos(np.pi * np.clip(x / .92, -.5, .5)); xt = .455
    for g in (1, -1): d.xoay([(.0, .0), (.036, .0), (.036, .022), (.026, .030), (.023, .060), (.026, .20), (.023, .34), (.026, .46), (.022, .60), (.0, .62)], lambda P: np.where(((np.abs(P[:, 1:2] - .03) < .012) | (np.abs(P[:, 1:2] - .20) < .016) | (np.abs(P[:, 1:2] - .46) < .016)), VANG, SON), .30, 0, 0, 16, bien=lambda V, g=g: V * A(1, 1, 1) + np.stack([0 * V[..., 0] + g * xt, 0 * V[..., 0] + H, zl - .10 * V[..., 1]], -1))
    x = np.linspace(-.44, .44, 40); t = np.linspace(0, 1, 12); X, Tt = np.meshgrid(x, t, indexing='ij'); Y = H + .085 + (dinh(X) - .030 - H - .085) * Tt; Zt = ng_(Y); c = np.where((((np.abs(X) > .415) | (Tt > .93) | (Tt < .05)))[..., None], SAM, SON * 1.15); V = np.stack([X, Y, Zt + .010], -1); d.tam(V, c, hai=False, **SK); d.tam((V - A(0, 0, .020))[::-1], c[::-1], hai=False, **SK); d.ong(np.array([(-.45, H + .080, ng_(H + .08)), (0, H + .080, ng_(H + .08)), (.45, H + .080, ng_(H + .08))]), .017, SON, canh=9, n=6, **SK)
    vienl = [(-.405, H + .115)] + [(x_, float(dinh(x_)) - .068) for x_ in np.linspace(-.405, .405, 15)] + [(.405, H + .115), (-.405, H + .115)]
    for z0 in (.013, -.013): v = np.array(vienl); v = np.concatenate([np.linspace(v[i], v[i + 1], 6 if np.linalg.norm(v[i + 1] - v[i]) > .1 else 2, endpoint=False) for i in range(len(v) - 1)] + [v[-1:]]); k = Kho(); k.ong(np.c_[v, ng_(v[:, 1]) + z0], .0048, 'son', 6); q = k.gop(); d.them(q['P'], q['T'], VANG, VK['r'], VK['kim'], 0, 0, q['N'])
    for z0, cum in ((.012, ((.275, .235, .052, 1), (-.275, .235, .052, -1), (.285, .435, .050, -1), (-.285, .435, .050, 1), (.215, .585, .034, 1), (-.215, .585, .034, -1), (.105, .165, .030, -1), (-.105, .165, .030, 1))), (-.012, ((.22, .24, .060, 1), (-.22, .24, .060, -1), (.22, .50, .056, -1), (-.22, .50, .056, 1)))):
        for x0, y0, s_, gg in cum:
            for q, r_ in may(x0, H + y0, s_, gg): q = duong(np.c_[q, 0 * q[:, 0]], len(q))[:, :2]; q = q[(np.abs(q[:, 0]) < .388) & (q[:, 1] > H + .130) & (q[:, 1] < dinh(q[:, 0]) - .085)]; len(q) > 4 and d.ong(np.c_[q, ng_(q[:, 1]) + z0], np.linspace(r_ * s_ * 1.0, r_ * s_ * .55, len(q)), VANG, canh=5, n=len(q), **VK)
        g = np.linspace(0, 2 * np.pi, 41); yt = H + .385; vong = lambda R_, r_, n_=41: d.ong(np.c_[R_ * np.cos(g), yt + R_ * np.sin(g), ng_(yt + R_ * np.sin(g)) + z0], r_, VANG, canh=6, n=n_, **VK); vong(.118, .0068); vong(.098, .0032)
        if z0 > 0:   # chữ thọ tròn
            net = lambda L, r_=.0050: d.ong(np.array([(a_, yt + b_, ng_(yt + b_) + z0) for a_, b_ in L]), r_, VANG, canh=5, n=len(L) * 4, **VK)
            net([(0, .086), (0, -.086)]); [net([(-w_, y_), (w_, y_)]) for y_, w_ in ((.056, .052), (.022, .074), (-.022, .074), (-.056, .052))]; [net([(g_ * .052, .056), (g_ * .052, .040), (g_ * .030, .040)], .0042) for g_ in (1, -1)]; [net([(g_ * .052, -.056), (g_ * .052, -.040), (g_ * .030, -.040)], .0042) for g_ in (1, -1)]; [net([(g_ * .074, .022), (g_ * .074, -.022)], .0042) for g_ in (1, -1)]; [net([(g_ * .034, .010), (g_ * .034, -.010)], .0042) for g_ in (1, -1)]
            [d.ong(np.array([(R_ * math.cos(a_), yt + R_ * math.sin(a_), ng_(yt + R_ * math.sin(a_)) + z0) for R_, a_ in ((.126, q), (.150, q + .10), (.172, q - .04))]), (.0060, .0048, .0008), VANG, canh=5, n=7, **VK) for q in np.linspace(0, 2 * np.pi, 14, endpoint=False)]
    # sống lưng là thân rồng, hai đầu vươn ra hai bên
    x = np.linspace(-.47, .47, 30); th = np.stack([x, dinh(x), ng_(dinh(x))], 1); y0, z0 = float(dinh(.47)), float(ng_(dinh(.47))); co = lambda g: np.array([(g * .515, y0 + .000, z0 + .006), (g * .562, y0 + .022, z0 + .020), (g * .590, y0 + .064, z0 + .036), (g * .592, y0 + .108, z0 + .050)]); T_ = duong(np.concatenate([co(-1)[::-1], th[1:-1:3], co(1)]), 150); r_ = np.interp(np.linspace(0, 1, 150), [0, .06, .16, .5, .84, .94, 1], [.024, .028, .030, .034, .030, .028, .024]); k = Kho(); k.ong(T_, r_, 'son', 14); q = k.gop(); l = q['U'][:, 1] if np.ptp(q['U'][:, 1]) > np.ptp(q['U'][:, 0]) else q['U'][:, 0]; go = np.arctan2(q['N'][:, 1], q['N'][:, 2]); vay = np.sin(l * 330 + np.sign(np.sin(go * 5)) * np.pi / 2) * np.abs(np.sin(go * 5)); d.them(q['P'] + q['N'] * (.0022 * vay)[:, None], q['T'], VANG * (.86 + .22 * vay)[:, None], .34, .92, 0, 0, q['N'])
    for i in range(7, 143, 5): p = T_[i]; tt = chuan(T_[i + 1] - T_[i - 1]); up = chuan(A(0, 1, .12) - tt * (tt @ A(0, 1, .12))); g = 1 if p[0] < 0 else -1; d.ong(np.array([p + up * r_[i] * .8, p + up * (r_[i] + .012) + tt * g * -.004, p + up * (r_[i] + .024) - tt * g * .016]), (.0075, .0052, .0008), VANG, canh=5, n=5, **VK)
    for g in (1, -1): dauRong(d, co(g)[-1], g)
    return d
def dauRong(d, p, g):
    """Đầu rồng nhìn chếch ra ngoài và ra trước: hướng mõm h, hướng lên u, bên cạnh s."""
    h = chuan(A(g * .72, .10, .66)); s = chuan(np.cross(A(0, 1, 0), h)); u = np.cross(h, s); M = np.stack([s, u, h]); O = p + u * .020; W = lambda q: O + np.asarray(q, 'f8') * 1.18 @ M; v = dict(r=.32, kim=.92)
    def bau(c, to, C, **k): n = 9; a, b = np.linspace(-np.pi / 2, np.pi / 2, n), np.linspace(0, 2 * np.pi, 13); V = np.stack([np.cos(a)[:, None] * np.cos(b), np.repeat(np.sin(a)[:, None], 13, 1), np.cos(a)[:, None] * np.sin(b)], -1); d.tam(W(V * A(*np.broadcast_to(to, 3)) + A(*c))[::-1], C, hai=False, **k)
    bau((0, .008, .004), (.030, .027, .036), VANG, **v); bau((0, .002, .042), (.021, .015, .034), VANG, **v); bau((0, .010, .070), (.0165, .0115, .012), VANG, **v); [bau((q * .0085, .016, .078), .0052, VANG * .7, **v) for q in (1, -1)]
    bau((0, -.021, .034), (.017, .0065, .036), VANG * .9, **v); bau((0, -.011, .040), (.013, .006, .030), (.42, .03, .02), r=.4, kim=0); d.ong(W([(0, -.013, .046), (0, -.012, .072), (0, -.004, .088), (0, .004, .094)]), (.0055, .0050, .0035, .0010), (.50, .03, .02), canh=6, n=9, r=.35)
    for q in (1, -1):
        bau((q * .0165, .021, .030), .0072, (.9, .86, .74), r=.15, kim=0); bau((q * .0190, .0215, .0345), .0042, (.02, .010, .008), r=.10, kim=0); d.ong(W([(q * .006, .028, .040), (q * .017, .032, .034), (q * .028, .027, .020)]), (.0030, .0052, .0014), VANG, canh=6, n=8, **v)
        d.ong(W([(q * .012, .028, -.004), (q * .018, .052, -.022), (q * .024, .066, -.050), (q * .020, .084, -.070)]), (.0062, .0052, .0040, .0009), VANG, canh=7, n=14, **v); d.ong(W([(q * .020, .058, -.036), (q * .034, .070, -.040), (q * .040, .084, -.034)]), (.0036, .0026, .0008), VANG, canh=5, n=7, **v)
        d.ong(W([(q * .015, .006, .070), (q * .034, .004, .086), (q * .046, .020, .092), (q * .050, .042, .080), (q * .058, .052, .060)]), (.0030, .0026, .0021, .0015, .0006), VANG, canh=5, n=18, **v); d.ong(W([(q * .028, .010, .002), (q * .044, .014, -.014), (q * .052, .024, -.034)]), (.0065, .0060, .0010), VANG * .95, canh=6, n=8, **v)
        for a in range(4): d.ong(W([(q * (.024 - .004 * a), .004 - .013 * a, -.010), (q * (.044 - .004 * a), .002 - .016 * a, -.036), (q * (.046 - .003 * a), .014 - .018 * a, -.064), (q * (.060 - .003 * a), .012 - .018 * a, -.086)]), (.0072, .0066, .0044, .0007), VANG * (.86 + .05 * a), canh=6, n=14, **v)
        [d.ong(W([(q * (.0135 - .002 * i), -.004, .066 - .012 * i), (q * (.0135 - .002 * i), -.011, .067 - .012 * i)]), (.0021, .0004), (.92, .88, .74), canh=4, n=3, r=.3) for i in range(4)]
    for a in (-.010, 0, .010): d.ong(W([(a, -.026, .058), (a * 1.6, -.044, .056), (a * 1.4, -.062, .068)]), (.0034, .0028, .0006), VANG, canh=5, n=7, **v)
def khuat(P, N, T, tia=56, xa=.20):
    """Chỗ khuất: bắn tia nửa cầu từ từng đỉnh, tính cả mặt đất."""
    s = np.array([(-3, 0, -3), (3, 0, -3), (3, 0, 3), (-3, 0, 3)], 'f8'); Q = np.concatenate([P, s]); F = T.tolist() + [[len(P), len(P) + 2, len(P) + 1], [len(P), len(P) + 3, len(P) + 2]]; B = BVHTree.FromPolygons(Q.tolist(), F, all_triangles=True); i = np.arange(tia) + .5; ph = np.arccos(np.sqrt(1 - i / tia)); th = np.pi * (1 + 5 ** .5) * i; L = np.stack([np.sin(ph) * np.cos(th), np.sin(ph) * np.sin(th), np.cos(ph)], 1); o = np.zeros(len(P))
    for k, (p, n) in enumerate(zip(P, N)): a = A(1, 0, 0) if abs(n[0]) < .8 else A(0, 1, 0); x = chuan(np.cross(n, a)); y = np.cross(n, x); D = L @ np.stack([x, y, n]); g = p + n * .0015; q = 0.; [q := q + (1 - min(1, r[3] / xa) ** .7 if (r := B.ray_cast(g, e, xa))[0] is not None else 0) for e in D]; o[k] = 1 - q / tia
    return o
def giam(q, ti):
    """Bớt mặt bằng Decimate của Blender. Pháp tuyến, màu, chỗ khuất lấy lại từ đỉnh gốc gần nhất nằm cùng phía mặt."""
    import bpy; from scipy.spatial import cKDTree
    m = bpy.data.meshes.new('giam'); m.from_pydata(q['P'].tolist(), [], q['T'].tolist()); o = bpy.data.objects.new('giam', m); bpy.context.scene.collection.objects.link(o); g = o.modifiers.new('g', 'DECIMATE'); g.ratio = ti; r = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); r.calc_loop_triangles()
    P = np.empty(len(r.vertices) * 3); r.vertices.foreach_get('co', P); P = P.reshape(-1, 3); T = np.empty(len(r.loop_triangles) * 3, 'i4'); r.loop_triangles.foreach_get('vertices', T); T = T.reshape(-1, 3); a, b, c = P[T[:, 0]], P[T[:, 1]], P[T[:, 2]]; F = np.cross(b - a, c - a); N = np.zeros_like(P); [np.add.at(N, T[:, i], F) for i in range(3)]; N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12)
    dai, gan = cKDTree(q['P']).query(P, 12); hop = np.einsum('vkj,vj->vk', q['N'][gan], N); k = np.argmin(dai + np.where(hop > .25, 0, 1.), 1); i = gan[np.arange(len(P)), k]; bpy.data.objects.remove(o); return dict(P=P, N=q['N'][i], C=q['C'][i], M=q['M'][i], AO=q['AO'][i], T=T)
def xa(q):
    """Bản đứng xa mới dùng: mảnh có hoa văn vẽ bằng màu đỉnh (chiếu, lưng tựa) thì giữ nguyên, diềm chạm bớt một nửa, còn lại bớt mạnh."""
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    T, n = q['T'], len(q['P']); a = np.concatenate([T[:, [0, 1]], T[:, [1, 2]]]); k, l = connected_components(coo_matrix((np.ones(len(a)), (a[:, 0], a[:, 1])), (n, n)), directed=False); g = np.log(q['C'].mean(1) + 1e-4); so = np.bincount(l); lech = np.sqrt(np.maximum(np.bincount(l, g * g) / so - (np.bincount(l, g) / so) ** 2, 0)); mat = np.bincount(l[T[:, 0]], minlength=k)
    loai = np.where(lech < .30, 0, np.where(mat > 8000, 1, 2)); L, o = [], 0
    for i, ti in ((0, .13), (1, .5), (2, 1)):
        f = T[loai[l[T[:, 0]]] == i]; u, m = np.unique(f, return_inverse=True); b = dict({c: q[c][u] for c in 'P N C M AO'.split()}, T=m.reshape(-1, 3)); b = giam(b, ti) if ti < 1 else b; L.append(dict(b, T=b['T'] + o)); o += len(b['P'])
    return {c: np.concatenate([b[c] for b in L]) for c in L[0]}
def khoiBong():
    """Khối trơn chỉ để đổ bóng: mặt sập, bốn chân, lưng tựa."""
    H, zl = CAO, -.545 + LUI; ng_ = lambda y: zl - .10 * (y - H); dinh = lambda x: H + .635 + .095 * np.cos(np.pi * np.clip(x / .92, -.5, .5)); P, T = [], []
    def hop(x0, x1, y0, y1, z0, z1, z=lambda y: 0.): n = len(P); P.extend([(x, y, zz + z(y)) for y in (y0, y1) for x, zz in ((x0, z0), (x1, z0), (x1, z1), (x0, z1))]); T.extend([(n + a, n + b, n + c) for a, b, c in ((0, 1, 5), (0, 5, 4), (1, 2, 6), (1, 6, 5), (2, 3, 7), (2, 7, 6), (3, 0, 4), (3, 4, 7), (4, 5, 6), (4, 6, 7), (0, 3, 2), (0, 2, 1))])
    a = NUA - .02; hop(-a, a, .20, H - .012, -a + LUI, a + LUI); [hop(g * a - (.11 if g > 0 else 0), g * a + (0 if g > 0 else .11), 0, .21, k * a + LUI - (.11 if k > 0 else 0), k * a + LUI + (0 if k > 0 else .11)) for g in (1, -1) for k in (1, -1)]
    x = np.linspace(-.44, .44, 12); [hop(p, q, H + .08, float(dinh(np.array([(p + q) / 2]))[0]) + .01, -.014, .014, lambda y: float(np.ravel(ng_(np.array([y])))[0])) for p, q in zip(x[:-1], x[1:])]
    P, T = np.array(P, 'f8'), np.array(T, 'i4'); n = len(P); return dict(P=P, N=np.tile(A(0., 1, 0), (n, 1)), C=np.tile(SON, (n, 1)), M=np.zeros((n, 4)), AO=np.ones(n), T=T)
if __name__ == '__main__':
    import time; t0 = time.time(); d = buc(); d.luu('buc'); q = dict(np.load(TAM + 'dv_buc.npz')); print('dựng', round(time.time() - t0, 1), 's'); ao = khuat(q['P'], q['N'], q['T']) if 'nhanh' not in sys.argv else np.ones(len(q['P'])); q['AO'] = ao; ban = dict(buc=q, bucx=xa(q), bucb=khoiBong()); [np.savez(TAM + f'dv_{k}.npz', **v) for k, v in ban.items()]; print({k: (len(v['P']), len(v['T'])) for k, v in ban.items()}); print('khuất', round(time.time() - t0, 1), 's', np.percentile(ao, [5, 25, 50, 75]).round(2))
