"""Ngôi làng quanh sân đình: hình khối thuần (Z lên trời, Y là hướng bắc, đống lửa ở gốc toạ độ).
lang.py : dựng tất cả -> TAM/g_lang.npz (khối cứng), TAM/g_la.npz (lá), TAM/den.npz (chỗ đặt đèn)"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from khoi import *; import la as LA
TAM = os.environ.get('TAM', 'tam/'); RS = np.random.RandomState; pi = math.pi
DEN = []  # (loại, x, y, z, bán kính, công suất tương đối)
def den(k, loai, p, r, w): DEN.append((loai, *(k.M @ np.asarray(p, 'f8') + k.O), r, w))
GO, GOD, TREM = lin('#8a6a52'), lin('#5c4030'), lin('#c8b184')
def t(*c): return tuple(c)
# ───────── đình làng
def dinh(k, l):
    a, b, he, hr, c = 8.7, 6.0, 3.42, 8.1, 5.0
    def mai(s, q, mat, day=0.):   # mat 0 trước, 1 sau, 2 phải, 3 trái; s -1..1 dọc mép, q 0..1 từ mép lên nóc
        nang = np.abs(s); lift = .95 * nang ** 5.5 + .10 * nang ** 2; dua = 1 + .055 * nang ** 7
        if mat < 2: sg = -1 if mat == 0 else 1; E = np.stack([a * s * dua, sg * b * dua, he + lift], -1); R_ = np.stack([c * s, 0 * s, hr + .30 * nang ** 5], -1)
        else: sg = 1 if mat == 2 else -1; E = np.stack([sg * a * dua, b * s * dua, he + lift], -1); R_ = np.stack([sg * c + 0 * s, 0 * s, hr + .30 + 0 * s], -1)
        z = E[..., 2] + (R_[..., 2] - E[..., 2]) * (.58 * q + .42 * q ** 2.3); P = E + (R_ - E) * q[..., None]; P[..., 2] = z - day; return P
    for m in range(4):   # ngói: từng hàng gờ lên một chút
        hang = 27; nu = 65 if m < 2 else 41; s = np.linspace(-1, 1, nu); q = []
        for h in range(hang): q += [h / hang, (h + .999) / hang]
        q = np.array(q); S, Q = np.meshgrid(s, q, indexing='ij'); P = mai(S, Q, m); go = np.tile([.055, .0], hang); n = np.array([[0, -.45, .9], [0, .45, .9], [.6, 0, .8], [-.6, 0, .8]][m]); P = P + go[None, :, None] * n; dai = 2 * a if m < 2 else 2 * b; mx = P[..., 0 if m < 2 else 1]; L = Q * 7.3; tt = .80 + .28 * nhieu(np.stack([P[..., 0], P[..., 1], P[..., 2]], -1), .9, 3); xanh = np.clip(nhieu(P, 2.2, 7) * 1.4, 0, 1)[..., None]; mau = tt[..., None] * ((1 - xanh) * A(.92, .74, .62) + xanh * A(.70, .82, .58)); k.tam(P, 'ngoi', np.stack([mx * .42, L * .42], -1), mau, lat=m in (0, 3))
        S, Q = np.meshgrid(np.linspace(-1, 1, 25), np.linspace(0, 1, 7), indexing='ij'); k.tam(mai(S, Q, m, .20), 'van', None, t(.52, .42, .36), lat=m in (1, 2)); E0, E1 = mai(np.linspace(-1, 1, 49), np.zeros(49), m), mai(np.linspace(-1, 1, 49), np.zeros(49), m, .24); k.tam(np.stack([E0 + n * .05, E1], 1), 'golim', None, t(.9, .75, .7), lat=m in (1, 2))
    for sx in (-1, 1):   # bờ dải và đầu đao cong vút
        for sy in (-1, 1):
            m = 0 if sy < 0 else 1; q = np.linspace(1, 0, 14); P = mai(np.full(14, sx * 1.), q, m); P[:, 2] += .13; e = P[-1]; d = chuan(A(sx, sy * .78, 0)); cuoi = [e + d * r_ + A(0, 0, h) for r_, h in ((.28, .16), (.52, .42), (.66, .78), (.62, 1.10), (.46, 1.26), (.34, 1.16), (.36, 1.02))]; P = np.concatenate([P, cuoi]); r_ = np.concatenate([np.linspace(.17, .15, 14), [.14, .12, .10, .08, .06, .045, .025]]); k.ong(P, r_, 'voi', 8, mau=t(.62, .60, .56)); k.ong(P[14:19] + A(0, 0, .02), .05, 'voi', 6, mau=t(.7, .66, .6))
    X = np.linspace(-c - .15, c + .15, 25); Zr = hr + .22 + .42 * np.abs(X / c) ** 6; k.tam(np.stack([np.stack([X, X * 0 - .17, Zr - .30], 1), np.stack([X, X * 0 - .15, Zr + .24], 1), np.stack([X, X * 0 + .15, Zr + .24], 1), np.stack([X, X * 0 + .17, Zr - .30], 1)], 1), 'voi', None, t(.70, .67, .62), lat=True); k.ong(np.stack([X, X * 0, Zr + .27], 1), .10, 'ngoi', 8, mau=t(.8, .7, .6))
    # lưỡng long chầu nguyệt
    k.ong([(math.cos(g) * .42, 0, hr + 1.22 + math.sin(g) * .42) for g in np.linspace(0, 2 * pi, 25)], .055, 'voi', 6, bit=False, mau=t(.85, .8, .7)); k.hop((-.40, -.045, hr + .82), (.40, .045, hr + 1.62), 'vang', .03, t(.75, .62, .35)); k.hop((-.55, -.10, hr + .42), (.55, .10, hr + .62), 'voi', .03, t(.8, .76, .7))
    for g in np.linspace(0, 2 * pi, 12, endpoint=False): r0, r1 = .46, .72; k.ong([(math.cos(g) * r0, 0, hr + 1.22 + math.sin(g) * r0), (math.cos(g + .12) * (r0 + .14), 0, hr + 1.22 + math.sin(g + .12) * (r0 + .14)), (math.cos(g - .03) * r1, 0, hr + 1.22 + math.sin(g - .03) * r1)], (.05, .035, .01), 'voi', 5, mau=t(.85, .78, .66))
    for sx in (-1, 1):
        T = np.linspace(0, 1, 46); x = sx * (4.7 - 3.75 * T); z = hr + .72 + .24 * np.sin(T * 15.5) * (1 - .3 * T) + .42 * T ** 2.5 + .42 * (1 - T) ** 6; P = np.stack([x, .05 * np.sin(T * 9), z], 1); r_ = .035 + .115 * np.sin(np.clip(T * 1.12, 0, 1) * pi * .86 + .12) ** .8; k.ong(P, r_, 'voi', 8, mau=t(.86, .80, .70))
        for i in range(3, 43, 2): p = P[i]; h = .17 + .05 * math.sin(i); k.them([p + (-.06 * sx, 0, r_[i] * .8), p + (.06 * sx, 0, r_[i] * .8), p + (.10 * sx, 0, r_[i] + h)], [(0, 1, 2), (2, 1, 0)], 'voi', [(0, 0), (.1, 0), (.05, .1)], None, t(.80, .70, .55))
        e = P[-1]; k.ong([e, e + (-.16 * sx, 0, .10), e + (-.38 * sx, 0, .06), e + (-.52 * sx, 0, -.02)], (.15, .17, .12, .06), 'voi', 8, mau=t(.88, .82, .72))
        for y in (-.07, .07): k.ong([e + (-.12 * sx, y, .2), e + (.05 * sx, y * 1.6, .42), e + (.26 * sx, y * 2, .50)], (.03, .022, .008), 'voi', 5, mau=t(.8, .7, .55)); k.ong([e + (-.4 * sx, y, .02), e + (-.62 * sx, y * 2.4, .18), e + (-.70 * sx, y * 3, .40)], (.014, .01, .004), 'voi', 4, mau=t(.8, .7, .55))
    # nền đá, thềm, bậc
    k.hop((-9.3, -6.4, -.3), (9.3, 6.4, .86), 'da', .03, t(.86, .84, .80)); k.hop((-9.42, -6.52, .80), (9.42, 6.52, .92), 'datron', .02, t(.80, .78, .74))
    P = np.stack(np.meshgrid(np.linspace(-9.36, 9.36, 40), np.linspace(-6.46, 6.46, 28), indexing='ij'), -1); k.tam(np.concatenate([P, np.full((*P.shape[:2], 1), .925)], -1), 'gachta', P * .55, t(.95, .9, .86))
    for i in range(5): k.hop((-2.9, -6.52 - .34 * (i + 1), -.3), (2.9, -6.5 - .34 * i, .92 - .184 * (i + 1) + .184 * 0), 'datron', .018, t(.84, .82, .78))
    for sx in (-1, 1): P = duong([(sx * 3.1, -6.45, 1.18), (sx * 3.1, -7.1, .98), (sx * 3.1, -7.8, .55), (sx * 3.1, -8.25, .30), (sx * 3.1, -8.5, .40)], 12); k.ong(P, np.linspace(.17, .20, 12), 'datron', 10, mau=t(.80, .78, .72)); k.hop((sx * 3.1 - .15, -8.35, -.3), (sx * 3.1 + .15, -6.5, .3), 'datron', .02, t(.8, .78, .74))
    # khung gỗ lim
    XC = (-7.2, -4.7, -1.75, 1.75, 4.7, 7.2)
    for y in (-4.9, -2.5, 2.5, 4.9):
        for x in XC:
            k.tien([(.34, .92), (.36, .98), (.33, 1.06), (.27, 1.10)], 'datron', 14, t(.8, .78, .74), (x, y, 0)); k.tien([(.225, 1.08), (.24, 2.0), (.235, 3.0), (.20, 4.0), (.20, 4.55 if abs(y) < 3 else 3.45)], 'golim', 14, t(.86, .74, .70), (x, y, 0), lap=1.4)
        z = 3.18 if abs(y) > 3 else 4.2; k.hop((-7.6, y - .11, z), (7.6, y + .11, z + .30), 'golim', .015, t(.8, .68, .64)); k.hop((-7.4, y - .06, z - .55), (7.4, y + .06, z - .38), 'golim', .012, t(.8, .68, .64)) if y < 0 else None
        if y == -4.9:
            for x0, x1 in zip(XC, XC[1:]):   # chấn song tiện nhỏ dưới xà
                for x in np.arange(x0 + .35, x1 - .3, .17): k.ong([(x, y, z - .40), (x, y, z + .02)], .022, 'golim', 5, False, t(.9, .74, .66))
    for x in XC:
        k.hop((x - .09, -5.3, 3.10), (x + .09, 5.3, 3.32), 'golim', .015, t(.8, .68, .64))
        P = duong([(x, -4.75, 3.0), (x, -5.25, 2.98), (x, -5.72, 3.14)], 7); k.ong(P, (.10, .11, .10, .09, .08, .07, .05), 'golim', 7, mau=t(.8, .66, .6))
    # cửa bức bàn: ba gian giữa mở hé, ánh đèn trong đình hắt ra
    for i, (x0, x1) in enumerate(zip(XC, XC[1:])):
        x0 += .24; x1 -= .24; n = 4; w = (x1 - x0) / n; k.hop((x0 - .02, -2.6, .92), (x1 + .02, -2.4, 1.18), 'golim', .015, t(.74, .62, .58)); k.hop((x0 - .02, -2.6, 3.15), (x1 + .02, -2.4, 3.36), 'golim', .015, t(.74, .62, .58)); mo = i in (1, 2, 3)
        for j in range(n):
            g = 0 if not mo else (-78 if j == 0 else 78 if j == n - 1 else None)
            if g is None: continue
            tl = x0 if j < n / 2 else x1; o = (x0 + j * w if j < n / 2 else x0 + (j + 1) * w, -2.5, 1.18); sg = 1 if j < n / 2 else -1; m = xoay(g * 1.0)
            with k.dat(o, m):
                f = lambda u: u * sg; k.hop((f(.01), -.035, 0), (f(w - .01), .035, .80), 'van', .01, t(.66, .44, .36)); k.hop((f(.06), -.05, .10), (f(w - .06), .05, .70), 'golim', .02, t(.72, .56, .5))
                for u in (.02, w - .08): k.hop((f(u), -.045, .8), (f(u + .06), .045, 1.97), 'golim', .008, t(.74, .6, .55))
                for z in np.arange(.84, 1.95, .16): k.hop((f(.05), -.02, z), (f(w - .05), .02, z + .035), 'golim', .004, t(.74, .6, .55))
                for u in np.linspace(.13, w - .13, 5): k.hop((f(u - .012), -.018, .8), (f(u + .012), .018, 1.95), 'golim', .003, t(.74, .6, .55))
    k.hop((-7.3, -2.62, 3.36), (7.3, -2.44, 4.2), 'van', .01, t(.5, .36, .3)); k.hop((-7.2, 4.85, .92), (7.2, 4.95, 3.3), 'van', .01, t(.45, .33, .28)); [k.hop((sx * 7.2 - .05, -2.5, .92), (sx * 7.2 + .05, 4.9, 3.4), 'van', .01, t(.5, .36, .3)) for sx in (-1, 1)]
    # hoành phi, câu đối, hương án
    k.hop((-1.45, -5.12, 2.80), (1.45, -5.02, 3.34), 'son', .03, lin('#6d1410')); k.hop((-1.52, -5.10, 2.74), (1.52, -5.04, 3.40), 'vang', .03, t(.9, .66, .28))
    for x in (-.9, -.3, .3, .9): k.tien([(.0, 0), (.17, .004), (.19, .012), (.17, .02), (0, .024)], 'vang', 14, t(1., .74, .32), (x, -5.12, 3.07), xoay(0, 90))
    for x in (-1.75, 1.75): k.hop((x - .15, -5.20, 1.35), (x + .15, -5.14, 2.85), 'son', .02, lin('#5e120e')); [k.hop((x - .07, -5.225, z), (x + .07, -5.19, z + .16), 'vang', .02, t(1., .74, .32)) for z in np.arange(1.48, 2.7, .24)]
    k.hop((-1.3, 3.1, .92), (1.3, 4.0, 1.95), 'son', .03, lin('#74170f')); k.hop((-1.4, 3.0, 1.95), (1.4, 4.1, 2.05), 'vang', .02, t(.9, .62, .26)); [k.hop((x - .22, 3.05, 1.15), (x + .22, 3.09, 1.8), 'vang', .03, t(.85, .6, .25)) for x in (-.85, -.3, .3, .85)]
    for x, h in ((-1.05, .32), (-.65, .22), (.65, .22), (1.05, .32)): k.tien([(.07, 2.05), (.03, 2.09), (.025, 2.05 + h * .7), (.05, 2.05 + h * .75), (.03, 2.05 + h * .8), (.028, 2.05 + h)], 'vang', 10, t(1., .75, .4), (x, 3.5, 0)); k.tien([(.012, 2.06 + h), (.016, 2.10 + h), (0, 2.16 + h)], 'den', 6, t(1, .62, .26), (x, 3.5, 0)); den(k, 'nen', (x, 3.5, 2.12 + h), .05, .5)
    den(k, 'trong', (0, .6, 2.9), .5, 7.)
    for x in (-3.2, 3.2): longden(k, (x, -5.45, 2.42), .27, lin('#c0301c')); k.ong([(x, -5.45, 2.72), (x, -5.45, 3.5)], .008, 'toi', 4, False)
    for x in (-6., 6.): longden(k, (x, -5.45, 2.42), .24, lin('#c97a20')); k.ong([(x, -5.45, 2.70), (x, -5.45, 3.5)], .008, 'toi', 4, False)
    with k.dat((-5.9, -3.7, .92), xoay(18)): trong(k)
def longden(k, o, r, mau):
    """Lồng đèn vải tròn dẹt, có nan và tua."""
    H = [(r * .30, -r * .80), (r * .62, -r * .70), (r * .90, -r * .42), (r, 0), (r * .90, r * .42), (r * .62, r * .70), (r * .30, r * .80)]; g = np.linspace(0, 2 * pi, 25); V = np.array([[(o[0] + q * math.cos(b) * (1 - .035 * (i % 2)), o[1] + q * math.sin(b) * (1 - .035 * (i % 2)), o[2] + z) for i, b in enumerate(g)] for q, z in H]); k.tam(V, 'den', None, mau); k.tien([(r * .32, -.03), (r * .34, .0), (r * .32, .03)], 'golim', 12, (.6, .4, .3), (o[0], o[1], o[2] + r * .8)); k.tien([(r * .32, -.03), (r * .34, .0), (r * .32, .03)], 'golim', 12, (.6, .4, .3), (o[0], o[1], o[2] - r * .8)); k.tien([(.012, -r * 1.75), (.035, -r * 1.7), (.022, -r * 1.05), (.012, -r * .85)], 'vai', 8, (mau[0] * .8, mau[1] * .5, mau[2] * .4), o); den(k, 'long', o, r * .8, 1. if r > .25 else .75)
def trong(k):
    """Trống cái trên giá."""
    m = xoay(0, 90); H = [(.44, -.62), (.50, -.45), (.555, 0), (.50, .45), (.44, .62)]; k.tien(H, 'son', 28, lin('#7c1b12'), (0, 0, 1.12), m, lap=2.4); [k.tien([(0, 0), (.42, 0), (.45, .012)] if s_ > 0 else [(.45, -.012), (.42, 0), (0, 0)], 'vai', 28, lin('#c9ab7a'), (0, -.62 * s_, 1.12), m) for s_ in (1, -1)]
    for s_ in (-.56, .56): k.ong([(math.cos(g) * .475, s_, 1.12 + math.sin(g) * .475) for g in np.linspace(0, 2 * pi, 29)], .016, 'vang', 5, False, (.8, .55, .25))
    for x in (-.42, .42):
        for y in (-.42, .42): k.hop((x * 1.25 - .045, y - .045, 0), (x * 1.25 + .045, y + .045, .95), 'golim', .012, (.8, .66, .6))
    for y in (-.42, .42): k.hop((-.6, y - .04, .16), (.6, y + .04, .26), 'golim', .012, (.8, .66, .6)); k.hop((-.6, y - .05, .62), (.6, y + .05, .74), 'golim', .012, (.8, .66, .6))
    for x in (-.52, .52): k.hop((x - .04, -.46, .16), (x + .04, .46, .26), 'golim', .012, (.8, .66, .6))
# ───────── nhà tranh
def nha(k, l, hat=1, a=2.9, b=2.0, kieu='bun', sang=True):
    r = RS(hat); hw, hr = 2.05, 4.35; he = 1.92; A_, B_ = a + .85, b + 1.05; c = a * .55
    def mai(s, q, mat, day=0.):
        s_ = np.sign(s) * np.abs(s) ** .92; tr = .18 * np.abs(s) ** 4
        if mat < 2: sg = -1 if mat == 0 else 1; E = np.stack([A_ * s_, sg * B_ * (1 - .05 * np.abs(s) ** 6), he - tr], -1); R_ = np.stack([c * s_, 0 * s, hr - .10 * np.abs(s) ** 2], -1)
        else: sg = 1 if mat == 2 else -1; E = np.stack([sg * A_ * (1 - .03 * np.abs(s) ** 6), B_ * s_ * .95, he - tr], -1); R_ = np.stack([sg * c + 0 * s, 0 * s, hr - .10 + 0 * s], -1)
        q_ = q + .10 * np.sin(q * pi); P = E + (R_ - E) * q[..., None]; P[..., 2] = E[..., 2] + (R_[..., 2] - E[..., 2]) * q_ - day; return P
    for m in range(4):
        S, Q = np.meshgrid(np.linspace(-1, 1, 23 if m < 2 else 15), np.linspace(0, 1, 13), indexing='ij'); P = mai(S, Q, m, 0); n = np.array([[0, -.6, .8], [0, .6, .8], [.6, 0, .8], [-.6, 0, .8]][m]); nh = nhieu(P + hat * 9, .55, hat) * .055 + nhieu(P, 1.6, hat + 3) * .07; P = P + (nh + .26 * np.clip(1 - Q * 9, 0, 1) * 0)[..., None] * n; dd = np.abs(P[..., 0 if m < 2 else 1]); tt = (.62 + .45 * (nhieu(P, .8, hat + 5) * .5 + .5) * (1 - .25 * Q))[..., None] * A(1., .90, .74); k.tam(P, 'ra', np.stack([Q * 3.1, P[..., 0 if m < 2 else 1]], -1) * .36, tt, lat=m in (0, 3)); d = mai(S, Q, m, .24); k.tam(d[:, :7], 'ra', None, (.30, .25, .20), lat=m in (1, 2)); k.tam(np.stack([P[:, 0], d[:, 0]], 1), 'ra', None, (.5, .43, .33), lat=m in (1, 2))
        u0, v0, u1, v1 = LA.uv('rom'); E = mai(np.linspace(-1, 1, 40), np.zeros(40), m)
        for lop in (0, 1):   # rơm rủ mép mái
            for i in range(0, 39, 3): e0, e1 = E[i], E[min(i + 3, 39)]; w = (v1 - v0) * .82; du = r.uniform(0, .5) * (u1 - u0); z0 = .03 - .10 * lop; h = r.uniform(.30, .44); no = n * A(1, 1, 0) * (.03 - .06 * lop); L_ = np.linalg.norm(e1 - e0); f = min(.5, L_ / 1.6); l.them([e0 + no + (0, 0, z0), e1 + no + (0, 0, z0), e1 + no * 2.2 + (0, 0, z0 - h), e0 + no * 2.2 + (0, 0, z0 - h)], [(0, 1, 2, 3)], 'la', [(u0 + du, v0), (u0 + du + f * (u1 - u0), v0), (u0 + du + f * (u1 - u0), v0 + w), (u0 + du, v0 + w)], np.broadcast_to(chuan(n * A(1, 1, .4)), (4, 3)), r.uniform(.6, 1.05) * A(1, .95, .85), A(0, 0, .25, .25))
    k.ong([(-c - .25, 0, hr + .02), (-c * .3, 0, hr - .02), (c * .3, 0, hr - .02), (c + .25, 0, hr + .02)], .19, 'ra', 9, mau=(.62, .54, .42)); [k.ong([(x, -.34, hr - .28), (x + .04, 0, hr + .22), (x, .34, hr - .28)], .028, 'tre', 5, mau=TREM) for x in np.linspace(-c, c, 5)]
    v = 'bun' if kieu == 'bun' else 'liep'; mt = (.92, .84, .74) if kieu == 'bun' else (.95, .86, .72)
    def vach(p, q, lo=()):   # vách từ p tới q, lỗ: (u0, u1, z0, z1)
        p, q = A(*p), A(*q); L_ = np.linalg.norm(q - p); d = (q - p) / L_; n = A(d[1], -d[0]); U = sorted({0., L_, *[x for o in lo for x in o[:2]], *np.arange(.5, L_, .5)}); Z = sorted({0., hw, *[x for o in lo for x in o[2:]], .5, 1., 1.5})
        for i in range(len(U) - 1):
            for j in range(len(Z) - 1):
                um, zm = (U[i] + U[i + 1]) / 2, (Z[j] + Z[j + 1]) / 2
                if any(o[0] < um < o[1] and o[2] < zm < o[3] for o in lo): continue
                Q = [(*(p + d * u), z) for u, z in ((U[i], Z[j]), (U[i + 1], Z[j]), (U[i + 1], Z[j + 1]), (U[i], Z[j + 1]))]; w = 1 - .38 * np.clip(1 - np.array([Z[j], Z[j], Z[j + 1], Z[j + 1]]) / .6, 0, 1); k.them(Q, [(0, 1, 2, 3)], v, [(u + p[0], z) for u, z in ((U[i], Z[j]), (U[i + 1], Z[j]), (U[i + 1], Z[j + 1]), (U[i], Z[j + 1]))], np.broadcast_to(A(n[0], n[1], 0), (4, 3)), w[:, None] * A(*mt)); k.them(np.array(Q) - np.array([*(n * .14), 0]), [(0, 1, 2, 3)], v, [(0, 0), (.5, 0), (.5, .5), (0, .5)], -np.broadcast_to(A(n[0], n[1], 0), (4, 3)), A(*mt) * .7)
        for o in lo:   # khuôn cửa
            for u in o[:2]: c0 = p + d * u; k.hop((-.04, -.09, o[2]), (.04, .09, o[3]), 'gomoc', .008, (.62, .5, .4), xoay(math.degrees(math.atan2(d[1], d[0]))), (*(c0 - n * .05), 0))
            for z in (o[3],) + ((o[2],) if o[2] > .1 else ()): c0 = p + d * (o[0] + o[1]) / 2; k.hop((-(o[1] - o[0]) / 2 - .06, -.09, z - .035), ((o[1] - o[0]) / 2 + .06, .09, z + .035), 'gomoc', .008, (.62, .5, .4), xoay(math.degrees(math.atan2(d[1], d[0]))), (*(c0 - n * .05), 0))
    cua = (a - .55, a + .55, 0., 1.72); so1 = (.75, 1.55, .82, 1.50); so2 = (2 * a - 1.6, 2 * a - .8, .82, 1.50); vach((-a, -b), (a, -b), (cua, so1, so2)); vach((a, -b), (a, b), ((1.4, 2.2, .85, 1.5),)); vach((a, b), (-a, b)); vach((-a, b), (-a, -b), ((1.6, 2.4, .85, 1.5),))
    k.them([(-a, -b, .02), (a, -b, .02), (a, b, .02), (-a, b, .02)], [(0, 1, 2, 3)], 'dat', [(0, 0), (6, 0), (6, 4), (0, 4)], None, (.6, .5, .42)); k.hop((-a - .5, -b - 1.05, -.2), (a + .5, b + .3, .10), 'dat', .04, (.82, .74, .66)); k.hop((-a, -b, 1.9), (a, b, 1.94), 'tre', .01, (.25, .2, .15))
    with k.dat((-.55, -b + .02, .06), xoay(-62)): [k.hop((x, -.02, .02), (x + .175, .02, 1.66), 'van', .005, (.62 + .1 * (i % 2), .48, .38)) for i, x in enumerate(np.arange(0, 1.05, .18))]; k.hop((.02, -.045, .3), (1.05, -.02, .38), 'gomoc', .006, (.6, .5, .4)); k.hop((.02, -.045, 1.25), (1.05, -.02, 1.33), 'gomoc', .006, (.6, .5, .4))
    for o in (so1, so2):   # liếp chống cửa sổ
        x0 = -a + o[0]; w = o[1] - o[0]; m = xoay(0, -58); k.tam(np.array([[(m @ A(x0 - .06 + (w + .12) * i, 0, -.78 * j) + A(0, -b - .06, 1.54)) for j in np.linspace(0, 1, 4)] for i in np.linspace(0, 1, 4)]), 'liep', None, (.9, .8, .66)); k.tam(np.array([[(m @ A(x0 - .06 + (w + .12) * i, .02, -.78 * j) + A(0, -b - .06, 1.54)) for j in np.linspace(0, 1, 4)] for i in np.linspace(0, 1, 4)]), 'liep', None, (.5, .43, .35), lat=True); k.ong([(x0 + w / 2, -b - .04, .84), m @ A(x0 + w / 2, 0, -.74) + A(0, -b - .06, 1.54)], .012, 'tre', 5, mau=TREM)
        for x in np.linspace(x0 + .1, x0 + w - .1, 5): k.ong([(x, -b - .02, o[2]), (x, -b - .02, o[3])], .014, 'tre', 5, False, TREM)
    for x in (-a - .35, -a * .36, a * .36, a + .35): k.ong([(x, -b - .92, .05), (x + r.uniform(-.03, .03), -b - .90, 1.1), (x, -b - .90, 2.05)], (.062, .056, .052), 'tre', 8, mau=t(.62, .52, .34))
    k.ong([(-a - .6, -b - .90, 2.02), (0, -b - .90, 1.99), (a + .6, -b - .90, 2.02)], .05, 'tre', 7, mau=t(.6, .5, .33))
    if sang: den(k, 'nha', (0, -.2, 1.55), .22, 2.2); k.tien([(.05, 0), (.08, .05), (.03, .11), (.05, .15), (.05, .30), (.02, .33)], 'den', 10, (1, .6, .25), (.4, -.6, 1.35))
    for i in range(r.randint(2, 5)): x = r.uniform(-a, a); chum(k, (x if abs(x) > .8 else 1.2, -b - .35, .1), r.uniform(.8, 1.15), r.randint(0, 3))
    if hat % 2: k.ong([(a + .9, -b + .3, .05), (a + .45, -b + .3, 1.7)], .02, 'gomoc', 6, mau=GO); k.ong([(a + 1.05, -b + .55, .05), (a + .45, -b + .5, 1.75)], .018, 'tre', 6, mau=TREM)
    for i in range(3): nong(k, (-a + .35 + i * .5, -b - .13, 1.62 - .02 * i) if i < 1 else (a - .25 * i, -b - .12, 1.25 + .1 * i), .28 - .03 * i)
def nong(k, o, r):
    """Nong tre treo vách."""
    m = xoay(0, 90); k.tien([(0, .02), (r * .8, .0), (r * .97, .035), (r, .06), (r * .95, .06)], 'liep', 18, (.95, .84, .66), o, m)
def chum(k, o, s, loai=0):
    H = {0: [(.17, 0), (.27, .12), (.33, .30), (.31, .48), (.22, .60), (.20, .63), (.235, .66), (.22, .67), (.17, .62)], 1: [(.13, 0), (.24, .10), (.30, .22), (.27, .34), (.18, .41), (.17, .44), (.205, .46), (.16, .43)], 2: [(.15, 0), (.20, .18), (.24, .42), (.23, .62), (.15, .74), (.14, .78), (.17, .81), (.12, .77)]}[loai]; m = [(.34, .20, .13), (.26, .15, .10), (.40, .30, .20)][loai]; k.tien([(a * s, b * s) for a, b in H], 'sanh', 20, m, o)
# ───────── cổng làng, giếng, miếu, đèn, rào
def cong(k, l):
    for sx in (-1, 1):
        k.hop((sx * 1.55 - .42, -.42, -.2), (sx * 1.55 + .42, .42, 3.1), 'voi', .03, (.86, .80, .70)); k.hop((sx * 1.55 - .50, -.50, -.2), (sx * 1.55 + .50, .50, .42), 'da', .03, (.8, .78, .74)); k.hop((sx * 1.55 - .52, -.52, 2.92), (sx * 1.55 + .52, .52, 3.12), 'voi', .03, (.8, .74, .64)); k.hop((sx * 3.6 - 1.6, -.22, -.2), (sx * 3.6 + 1.55, .22, 1.75), 'voi', .03, (.82, .76, .66)); k.hop((sx * 3.6 - 1.6, -.28, 1.72), (sx * 3.6 + 1.6, .28, 1.88), 'ngoi', .03, (.8, .66, .56)); k.hop((sx * 5.35 - .3, -.3, -.2), (sx * 5.35 + .3, .3, 2.25), 'voi', .03, (.86, .80, .70)); k.tien([(.34, 2.25), (.30, 2.36), (.12, 2.50), (.20, 2.62), (.16, 2.78), (0, 2.9)], 'voi', 12, (.8, .74, .64), (sx * 5.35, 0, 0))
        k.hop((sx * 1.55 - .17, -.45, .7), (sx * 1.55 + .17, -.43, 2.7), 'son', .01, lin('#7a2417')); k.hop((sx * 1.55 - .17, .43, .7), (sx * 1.55 + .17, .45, 2.7), 'son', .01, lin('#7a2417'))
    G = np.linspace(0, pi, 15); T_, D_ = [], []
    for y in (-.36, .36): k.tam(np.stack([np.stack([-1.13 * np.cos(G), G * 0 + y, 2.0 + 1.13 * np.sin(G) * .92], 1), np.stack([-1.13 * np.cos(G) * 1.0, G * 0 + y, np.full(15, 3.75)], 1)], 1), 'voi', None, (.86, .80, .70), lat=y > 0)
    k.tam(np.stack([np.stack([-1.13 * np.cos(G), G * 0 + y, 2.0 + 1.13 * np.sin(G) * .92], 1) for y in (-.36, 0, .36)], 1), 'voi', None, (.7, .64, .55), lat=True); k.hop((-2.05, -.45, 3.12), (2.05, .45, 4.35), 'voi', .03, (.88, .82, .72)); k.hop((-1.2, -.49, 3.42), (1.2, -.44, 4.05), 'son', .02, lin('#7a2417')); k.hop((-1.2, .44, 3.42), (1.2, .49, 4.05), 'son', .02, lin('#7a2417')); [k.tien([(0, 0), (.15, .004), (.17, .02), (.15, .03)], 'vang', 14, (1., .74, .32), (x, .485 * s_, 3.735), xoay(0, -90 * s_)) for x in (-.72, 0, .72) for s_ in (-1, 1)]
    for sg in (-1, 1): S, Q = np.meshgrid(np.linspace(-1, 1, 25), np.linspace(0, 1, 7), indexing='ij'); P = np.stack([S * (2.75 - 1.0 * Q), sg * (1.0 - 1.0 * Q), 4.35 + 1.05 * Q ** 1.3 + .42 * np.abs(S) ** 4 * (1 - Q)], -1); k.tam(P, 'ngoi', np.stack([P[..., 0] * .42, Q * .7], -1), (.86, .72, .60), lat=sg < 0); k.tam(P - A(0, 0, .12), 'voi', None, (.5, .46, .4), lat=sg > 0); k.tam(np.stack([P[:, 0], P[:, 0] - A(0, 0, .12)], 1), 'ngoi', None, (.7, .55, .45), lat=sg > 0)
    k.hop((-1.85, -.12, 5.36), (1.85, .12, 5.62), 'voi', .03, (.8, .74, .64)); [k.ong(duong([(sx * 1.7, 0, 5.55), (sx * 2.05, 0, 5.75), (sx * 2.15, 0, 6.1), (sx * 1.95, 0, 6.25)], 8), np.linspace(.12, .03, 8), 'voi', 7, mau=(.8, .74, .64)) for sx in (-1, 1)]
    for sx in (-1, 1):
        for sg in (-1, 1): k.ong(duong([(sx * 1.75, 0, 5.42), (sx * 2.3, sg * .55, 4.95), (sx * 2.78, sg * 1.02, 4.82), (sx * 3.05, sg * 1.2, 5.12), (sx * 2.98, sg * 1.16, 5.35)], 13), np.linspace(.09, .025, 13), 'voi', 6, mau=(.8, .74, .64))
    for sx in (-1, 1): longden(k, (sx * .78, .55, 2.55), .22, lin('#c0301c')); k.ong([(sx * .78, .55, 2.8), (sx * .78, .5, 3.2)], .008, 'toi', 4, False)
def gieng(k, l):
    k.tien([(1.05, -.2), (1.05, .10), (.98, .12), (.93, .16), (.92, .66), (.99, .70), (1.0, .80), (.95, .84), (.74, .84), (.70, .78), (.70, -.6)], 'da', 32, (.86, .86, .78), lap=6.0); k.tien([(0, -.5), (.72, -.5)][::-1], 'toi', 20, (.05, .07, .09))
    for sx in (-1, 1): k.hop((sx * 1.02 - .06, -.06, -.1), (sx * 1.02 + .06, .06, 2.15), 'gomoc', .012, (.7, .58, .46))
    k.ong([(-1.25, 0, 2.05), (1.25, 0, 2.05)], .055, 'gomoc', 8, mau=(.68, .56, .44)); k.ong([(-.2, 0, 2.05), (.2, 0, 2.05)], .10, 'tre', 10, mau=(.6, .48, .32)); k.ong([(.05, -.10, 2.05), (.05, -.11, 1.2), (.07, -.10, 1.02)], .009, 'vai', 5, False, (.6, .5, .36)); k.tien([(.11, 0), (.14, .24), (.15, .25), (.13, .24), (.10, .02)], 'gomoc', 14, (.62, .48, .36), (.07, -.10, .74)); k.ong([(-.07, -.10, .97), (.07, -.10, 1.04), (.21, -.10, .97)], .007, 'toi', 4, False)
    for sg in (-1, 1): k.tam(np.array([[(x, sg * .72 * (1 - q), 2.22 + .55 * q) for q in (0, .5, 1)] for x in np.linspace(-1.35, 1.35, 7)]), 'ra', None, (.7, .6, .46), lat=sg < 0); k.tam(np.array([[(x, sg * .72 * (1 - q), 2.13 + .55 * q) for q in (0, .5, 1)] for x in np.linspace(-1.35, 1.35, 7)]), 'ra', None, (.35, .3, .24), lat=sg > 0)
    u0, v0, u1, v1 = LA.uv('rom')
    for sg in (-1, 1):
        for i in range(2): x0 = -1.35 + i * 1.35; l.them([(x0, sg * .73, 2.24), (x0 + 1.35, sg * .73, 2.24), (x0 + 1.35, sg * .78, 1.98), (x0, sg * .78, 1.98)], [(0, 1, 2, 3)], 'la', [(u0, v0), (u1, v0), (u1, v0 + .7 * (v1 - v0)), (u0, v0 + .7 * (v1 - v0))], np.broadcast_to(A(0, sg, .3), (4, 3)), (.85, .78, .66), A(0, 0, .2, .2))
    chum(k, (1.55, -.7, 0), 1., 0); chum(k, (1.95, -.2, 0), .8, 1)
def mieu(k, l):
    k.hop((-.55, -.45, -.1), (.55, .45, .75), 'da', .03, (.8, .8, .72)); k.hop((-.62, -.52, .72), (.62, .52, .82), 'datron', .015, (.8, .78, .7)); [k.hop((x - .05, y - .05, .82), (x + .05, y + .05, 1.45), 'son', .01, lin('#8a2015')) for x in (-.42, .42) for y in (-.34, .34)]; k.hop((-.42, .30, .82), (.42, .36, 1.45), 'voi', .01, (.7, .6, .45)); [k.hop((sx * .42 - .02, -.3, .82), (sx * .42 + .02, .33, 1.45), 'voi', .01, (.7, .6, .45)) for sx in (-1, 1)]
    for sg in (-1, 1): S, Q = np.meshgrid(np.linspace(-1, 1, 13), np.linspace(0, 1, 5), indexing='ij'); P = np.stack([S * (.86 - .3 * Q), sg * .66 * (1 - Q), 1.43 + .5 * Q ** 1.3 + .2 * np.abs(S) ** 4 * (1 - Q)], -1); k.tam(P, 'ngoi', np.stack([P[..., 0] * .8, Q * .5], -1), (.95, .70, .55), lat=sg < 0); k.tam(P - A(0, 0, .05), 'golim', None, (.5, .4, .35), lat=sg > 0)
    k.ong([(-.6, 0, 1.95), (.6, 0, 1.95)], .05, 'voi', 7, mau=(.8, .7, .6)); k.tien([(.09, .82), (.11, .90), (.10, .98), (.12, 1.0), (.08, .97)], 'sanh', 14, (.45, .40, .34), (0, -.12, 0)); [k.ong([(x, -.12 + y, .96), (x * 1.6, -.12 + y * 1.6, 1.22)], .004, 'son', 4, True, lin('#a02c1c')) for x, y in ((0, 0), (.03, .02), (-.03, .01))]; [k.tien([(.022, .82), (.022, .95), (0, .955)], 'son', 8, lin('#b03a24'), (x, -.2, 0)) for x in (-.25, .25)]; [k.tien([(.008, .96), (.011, .985), (0, 1.02)], 'den', 6, (1, .6, .25), (x, -.2, 0)) for x in (-.25, .25)]; den(k, 'nen', (0, -.2, 1.02), .05, .55)
def cotden(k, l, mau):
    k.ong([(0, 0, -.2), (.02, 0, 1.3), (0, 0, 2.75), (.03, 0, 3.05)], (.06, .055, .05, .045), 'tre', 9, mau=(.6, .5, .32)); k.ong(duong([(0, 0, 2.6), (.30, 0, 2.86), (.62, 0, 2.84), (.80, 0, 2.72)], 9), (.028,) * 8 + (.016,), 'tre', 6, mau=(.6, .5, .32)); k.ong([(.79, 0, 2.72), (.79, 0, 2.50)], .006, 'toi', 4, False); longden(k, (.79, 0, 2.22), .26, mau); k.ong([(math.cos(g) * .062, math.sin(g) * .062, 2.62 + .03 * math.sin(g * 5)) for g in np.linspace(0, 12, 26)], .012, 'vai', 4, False, (.5, .42, .3))
def hangrao(k, P, hat=0, cao=1.05):
    r = RS(hat); P = np.asarray(P, 'f8')
    for p, q in zip(P, P[1:]):
        d = q - p; L_ = np.linalg.norm(d); d /= L_; n = int(L_ / .13)
        for i in range(n + 1): c = p + d * L_ * i / n; h = cao * r.uniform(.86, 1.08); k.ong([(c[0], c[1], -.1), (c[0] + r.normal(0, .02), c[1] + r.normal(0, .02), h)], .017, 'tre', 5, True, A(.62, .52, .34) * r.uniform(.75, 1.1))
        for z in (.32, cao * .74): k.ong([(*(p - d * .1), z), (*(q + d * .1), z + r.uniform(-.03, .03))], .022, 'tre', 5, mau=(.58, .48, .31))
        k.ong([(p[0], p[1], -.2), (p[0], p[1], cao * 1.18)], .042, 'tre', 7, mau=(.56, .47, .3))
def dongrom(k, l, hat=1, s=1.):
    r = RS(hat); H = [(1.75, 0), (1.95, .5), (1.92, 1.1), (1.70, 1.8), (1.30, 2.5), (.78, 3.05), (.30, 3.35), (.08, 3.5)]; g = np.linspace(0, 2 * pi, 33); V = np.array([[(q * math.cos(b), q * math.sin(b), z) for b in g] for q, z in H]) * s; nh = nhieu(V, .5, hat); nh[:, -1] = nh[:, 0]; V[..., :2] *= (1 + .085 * nh)[..., None]; k.tam(V, 'ra', None, (.9 + .2 * nh)[..., None] * A(1.15, .98, .66)); k.ong([(0, 0, 3.0 * s), (.03, 0, 4.1 * s)], .04, 'tre', 6, mau=(.6, .5, .32)); u0, v0, u1, v1 = LA.uv('rom')
    for z0, h in ((.52, .62), (1.25, .55), (1.98, .50), (2.65, .42)):   # rơm phủ từng tầng, mép dưới tơi ra
        q = np.interp(z0, [v[1] for v in H], [v[0] for v in H]) * s; n_ = 22; du = r.rand(n_ + 1) * .05
        for i in range(n_):
            a0, a1 = i / n_ * 2 * pi, (i + 1) / n_ * 2 * pi; g0, g1 = (A(math.cos(b), math.sin(b), 0) for b in (a0, a1)); q0, q1 = q * (1.0 + du[i]), q * (1.0 + du[(i + 1) % n_]); u = r.uniform(0, .62) * (u1 - u0); f = .20 * (u1 - u0); l.them([g0 * q0 * .97 + A(0, 0, z0 * s), g1 * q1 * .97 + A(0, 0, z0 * s), g1 * q1 * 1.10 + A(0, 0, (z0 - h) * s), g0 * q0 * 1.10 + A(0, 0, (z0 - h) * s)], [(0, 1, 2, 3)], 'la', [(u0 + u, v0), (u0 + u + f, v0), (u0 + u + f, v0 + .8 * (v1 - v0)), (u0 + u, v0 + .8 * (v1 - v0))], [chuan(g0 + (0, 0, .4)), chuan(g1 + (0, 0, .4)), chuan(g1 + (0, 0, .2)), chuan(g0 + (0, 0, .2))], A(1.35, 1.18, .80) * r.uniform(.9, 1.1), A(0, 0, .12, .12))
# ───────── cây
def the4(l, c, d, n, w, h, o, mau, gio=.5, goc=0.):
    """Thẻ lá có gốc ở c, vươn theo d, mặt hướng n; gốc cành ở mép trái ô ảnh."""
    d = chuan(A(*d)); n = A(*n) - d * (A(*n) @ d); n = chuan(n); m = np.cross(n, d); u0, v0, u1, v1 = LA.uv(o); c = A(*c); P = [c - m * h * (.5 + goc), c + d * w - m * h * (.5 + goc), c + d * w + m * h * (.5 - goc), c + m * h * (.5 - goc)]; l.them(P, [(0, 1, 2, 3)], 'la', [(u0, v1), (u1, v1), (u1, v0), (u0, v0)], np.broadcast_to(n, (4, 3)), mau, gio * A(.15, 1, 1, .15))
def buitre(k, l, hat=1, so=13, cao=9.):
    r = RS(hat)
    for i in range(so):
        a = r.rand() * 2 * pi; q = r.rand() ** .5 * .95; p = A(math.cos(a) * q, math.sin(a) * q, -.1); H = cao * r.uniform(.72, 1.08); ng = r.uniform(.06, .26); d = A(math.cos(a + r.normal(0, .6)), math.sin(a + r.normal(0, .6)), 0); T_ = np.linspace(0, 1, 9); P = p + d * (ng * H * T_ ** 2.4)[:, None] + A(0, 0, 1) * (H * (T_ - .10 * ng * T_ ** 3))[:, None]; R_ = .048 * (1 - T_ * .82); m = A(.42, .46, .20) * r.uniform(.65, 1.15); k.ong(P, R_, 'tre', 6, False, m * (1 - .15 * T_)[:, None], .35 * T_ ** 2)
        for j in range(r.randint(14, 20)):
            t_ = r.uniform(.30, 1.) ** .8; c = A(*[np.interp(t_, T_, P[:, x]) for x in range(3)]); b = r.rand() * 2 * pi; dd = A(math.cos(b), math.sin(b), r.uniform(-.15, .45)); w = r.uniform(1.2, 2.1) * (1.1 - .35 * t_); the4(l, c, dd, (r.normal(0, .5), r.normal(0, .5), 1.) if r.rand() < .5 else (-dd[1], dd[0], r.normal(0, .3)), w, w, r.choice(['tre1', 'tre2']), A(.95, 1., .8) * r.uniform(.6, 1.15), .35 + .6 * t_, -.12)
def cau(k, l, hat=1, cao=7.5):
    r = RS(hat); ng = r.uniform(-.5, .5, 2); T_ = np.linspace(0, 1, 26); P = np.stack([ng[0] * T_ ** 1.8, ng[1] * T_ ** 1.8, -.1 + cao * T_], 1); R_ = .115 - .035 * T_ + .05 * np.clip(1 - T_ * 14, 0, 1) + .005 * (np.arange(26) % 2); k.ong(P, R_, 'vocau', 9, False, (A(.8, .78, .70) * (1 - .12 * (np.arange(26) % 2))[:, None]), .22 * T_ ** 2); e = P[-1]; k.ong([e, e + (0, 0, .35), e + (0, 0, .85), e + (0, 0, 1.0)], (.085, .11, .07, .03), 'tre', 9, mau=(.30, .42, .14), gio=.22)
    for i in range(11):
        a = i * 2.4 + r.uniform(-.2, .2); up = r.uniform(.05, 1.0) if i > 3 else r.uniform(1.1, 1.9); L_ = r.uniform(1.7, 2.1); d0 = chuan(A(math.cos(a), math.sin(a), up)); n = 6; u0, v0, u1, v1 = LA.uv('cau'); s_ = A(-math.sin(a), math.cos(a), 0); V, U, G_ = [], [], []; p = e + (0, 0, .85); hd = d0.copy()
        for j in range(n + 1):
            t_ = j / n; w = .52; V.append([p - s_ * w + A(0, 0, -.10 * w), p, p + s_ * w + A(0, 0, -.10 * w)]); U.append([(u0 + (u1 - u0) * t_, v1), (u0 + (u1 - u0) * t_, (v0 + v1) / 2), (u0 + (u1 - u0) * t_, v0)]); G_.append([.3 + .7 * t_] * 3); hd = chuan(hd + A(0, 0, -.34 - .16 * t_)); p = p + hd * L_ / n
        l.tam(np.array(V), 'la', np.array(U), A(.92, 1., .85) * r.uniform(.75, 1.1), np.array(G_))
    if r.rand() < .7:
        for i in range(26): b = r.rand() * 2 * pi; q = r.uniform(.12, .30); k.tien([(0, -.035), (.025, -.015), (.024, .015), (0, .035)], 'sanh', 6, (.42, .34, .07) if i % 3 else (.60, .30, .06), e + (math.cos(b) * q, math.sin(b) * q, .10 - r.uniform(0, .35)))
def cchuoi(k, l, hat=1, cao=2.4):
    r = RS(hat)
    for g in range(r.randint(2, 4)):
        p = A(r.uniform(-.7, .7), r.uniform(-.7, .7), -.1); H = cao * r.uniform(.55, 1.1); ng = r.uniform(-.2, .2, 2); T_ = np.linspace(0, 1, 7); P = p + np.stack([ng[0] * T_, ng[1] * T_, H * T_], 1); k.ong(P, .13 * (1 - .45 * T_), 'tre', 8, False, A(.34, .42, .17) * (1 - .3 * np.abs(np.sin(T_ * 7)))[:, None], .1 * T_); e = P[-1]
        for i in range(r.randint(6, 9)):
            a = i * 2.4 + r.uniform(-.3, .3); L_ = r.uniform(1.6, 2.3) * (.7 + .3 * H / cao); hd = chuan(A(math.cos(a), math.sin(a), r.uniform(1.0, 2.4))); s_ = A(-math.sin(a), math.cos(a), 0); n = 7; u0, v0, u1, v1 = LA.uv('chuoi1' if r.rand() < .45 else 'chuoi2'); V, U, G_ = [], [], []; q = e.copy()
            for j in range(n + 1): t_ = j / n; w = .52 * L_ / 2.; V.append([q - s_ * w + A(0, 0, -.18 * w), q, q + s_ * w + A(0, 0, -.18 * w)]); U.append([(u0 + (u1 - u0) * t_, v1), (u0 + (u1 - u0) * t_, (v0 + v1) / 2), (u0 + (u1 - u0) * t_, v0)]); G_.append([.15 + .6 * t_] * 3); hd = chuan(hd + A(0, 0, -.30 - .22 * t_)); q = q + hd * L_ / n
            l.tam(np.array(V), 'la', np.array(U), A(.95, 1., .8) * r.uniform(.75, 1.15), np.array(G_))
def cayda(k, l):
    """Cây đa cổ thụ: thân và rễ phụ gộp thành khối liền bằng hàm khoảng cách rồi bọc lưới."""
    from skimage.measure import marching_cubes
    r = RS(12); S = []
    def day(P, R_, n=14): P = duong(P, n); R_ = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(R_)), R_); S.extend(zip(P[:-1], P[1:], R_[:-1], R_[1:])); return P
    canh = []
    for i in range(11): a = i * 2 * pi / 11 + r.uniform(-.2, .2); b = a + r.uniform(.4, 1.1); q = r.uniform(1.5, 2.5); day([(math.cos(a) * q, math.sin(a) * q, -.35), (math.cos(a + .1) * q * .62, math.sin(a + .1) * q * .62, .22), (math.cos(a + .3) * .72, math.sin(a + .3) * .72, 1.3), (math.cos(b) * .62, math.sin(b) * .62, 2.9), (math.cos(b + .3) * .75, math.sin(b + .3) * .75, 4.4)], (.13, .22, .30, .30, .34))
    for i in range(9):
        a = i * 2 * pi / 9 + r.uniform(-.25, .25); L_ = r.uniform(4.6, 7.2); z = r.uniform(6.2, 8.8); P = day([(math.cos(a) * .4, math.sin(a) * .4, 3.6), (math.cos(a) * 1.5, math.sin(a) * 1.5, 5.0), (math.cos(a + .1) * L_ * .55, math.sin(a + .1) * L_ * .55, z - .9), (math.cos(a + .18) * L_, math.sin(a + .18) * L_, z)], (.42, .33, .20, .09), 16); canh.append(P)
        if r.rand() < .85: j = r.randint(6, 11); c = P[j]; g = c * A(1.02, 1.02, 0) + A(r.uniform(-.2, .2), r.uniform(-.2, .2), -.3); day([c, c * .6 + g * .4 + A(r.uniform(-.1, .1), r.uniform(-.1, .1), 0), c * .2 + g * .8, g], (.10, .075, .085, .16), 12)
    A0, A1, R0, R1 = (np.array(x, 'f8') for x in zip(*S)); b = .085; lo, hi = A(-6.8, -6.8, -.35), A(6.8, 6.8, 9.0); n = ((hi - lo) / b).astype(int) + 1; D_ = np.full(n, 9., 'f4'); ks = .16; tich = np.zeros(n, 'f4')
    for p, q, r0, r1 in zip(A0, A1, R0, R1):
        i0 = np.maximum(((np.minimum(p, q) - max(r0, r1) - .45 - lo) / b).astype(int), 0); i1 = np.minimum(((np.maximum(p, q) + max(r0, r1) + .45 - lo) / b).astype(int) + 1, n); X = np.stack(np.meshgrid(*[lo[j] + np.arange(i0[j], i1[j]) * b for j in range(3)], indexing='ij'), -1); d = q - p; t_ = np.clip(((X - p) @ d) / (d @ d), 0, 1); e = np.linalg.norm(X - p - t_[..., None] * d, axis=-1) - (r0 + (r1 - r0) * t_); sl = tuple(slice(*z) for z in zip(i0, i1)); tich[sl] += np.exp(-np.clip(e, -.6, 2) / (ks * .5))
    D_ = -ks * .5 * np.log(np.maximum(tich, 1e-12)); X = np.stack(np.meshgrid(*[lo[j] + np.arange(n[j]) * b for j in range(3)], indexing='ij'), -1); D_ += .05 * nhieu(X * A(1, 1, .35), .42, 5, 2); V, F, _, _ = marching_cubes(D_, 0., spacing=(b,) * 3); V = V + lo; import bpy; me = bpy.data.meshes.new('d'); me.from_pydata([tuple(v) for v in V], [], [tuple(f) for f in F]); o = bpy.data.objects.new('d', me); bpy.context.scene.collection.objects.link(o); m = o.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, 15000 / len(F)); dg = bpy.context.evaluated_depsgraph_get(); e = o.evaluated_get(dg).to_mesh(); V = np.array([v.co for v in e.vertices]); F = np.array([p.vertices[:] for p in e.polygons]); print('cây đa', len(F), 'mặt')
    N = phap(V, F); goc_ = np.arctan2(V[:, 1], V[:, 0]); U = np.stack([goc_ * 1.4, V[:, 2]], 1); u3 = U[F]; xa = u3[..., 0].max(1) - u3[..., 0].min(1) > 4; F1 = F[~xa]; k.them(V, F1, 'vocay', U, N, (A(.86, .80, .72) * (.8 + .35 * nhieu(V, .7, 2))[:, None])); W = F[xa].ravel(); U2 = U[W].copy(); U2[:, 0] = np.where(U2[:, 0] < 0, U2[:, 0] + 2 * pi * 1.4, U2[:, 0]); k.them(V[W], np.arange(len(W)).reshape(-1, 3), 'vocay', U2, N[W], (A(.86, .80, .72) * (.8 + .35 * nhieu(V[W], .7, 2))[:, None]))
    for P in canh:   # cành con và chùm lá
        for j in range(5, 16):
            for q in range(r.randint(2, 4)):
                c = P[j]; d = chuan(A(*r.normal(0, 1, 3)) + chuan(c * A(1, 1, 0)) * .9 + A(0, 0, .5)); L_ = r.uniform(.9, 2.); e = c + d * L_; k.ong([c, c + d * L_ * .5 + A(0, 0, .1), e], (.05, .035, .015), 'vocay', 5, False, (.7, .64, .56), A(.05, .15, .3))
                for z in range(r.randint(4, 8)): o = c + d * L_ * r.uniform(.40, 1.25) + r.normal(0, .42, 3); no = chuan(chuan(o - A(0, 0, 5.5)) + r.normal(0, .5, 3)); s_ = r.uniform(1.2, 2.1); m1 = chuan(np.cross(no, A(*r.normal(0, 1, 3)))); m2 = np.cross(no, m1); u = LA.uv(r.choice(['da1', 'da2'])); l.them([o - m1 * s_ / 2 - m2 * s_ / 2, o + m1 * s_ / 2 - m2 * s_ / 2, o + m1 * s_ / 2 + m2 * s_ / 2, o - m1 * s_ / 2 + m2 * s_ / 2], [(0, 1, 2, 3)], 'la', [(u[0], u[3]), (u[2], u[3]), (u[2], u[1]), (u[0], u[1])], np.broadcast_to(no, (4, 3)), A(.95, 1., .9) * r.uniform(.7, 1.15), .35)
    for i in range(46): P = canh[r.randint(9)]; c = P[r.randint(5, 15)] + r.normal(0, .15, 3); h = r.uniform(1., 3.2); k.ong([c, c - (r.uniform(-.1, .1), 0, h * .5), c - (r.uniform(-.12, .12), r.uniform(-.1, .1), h)], (.014, .010, .004), 'vocay', 4, False, (.6, .5, .4), A(0, .3, .8))
# ───────── ao sen, lặt vặt
def ao(k, l, bk=(6.2, 8.6)):
    r = RS(6)
    for i in range(64):
        a = r.rand() * 2 * pi; q = r.rand() ** .5 * .93; x, y = math.cos(a) * q * bk[0], math.sin(a) * q * bk[1]
        if x > bk[0] * .15 and abs(y) < 2.2: continue
        cao = r.uniform(.15, .75) if r.rand() < .45 else .02; s_ = r.uniform(.45, .95); g = r.rand() * 6.28; u0, v0, u1, v1 = LA.uv('sen'); uc, vc = (u0 + u1) / 2, (v0 + v1) / 2; ng = r.normal(0, .16, 2) if cao > .1 else (0, 0); V = [(x, y, -.42 + cao - .05 * (cao > .1))]; U = [(uc, vc)]; n = 12; m = 2
        for j in range(1, m + 1):
            for t_ in range(n): b = t_ * 2 * pi / n; q_ = s_ / 2 * j / m; dx, dy = math.cos(b) * q_, math.sin(b) * q_; V.append((x + dx, y + dy, -.42 + cao + dx * ng[0] + dy * ng[1] + (.05 * (j / m) ** 2 * (cao > .1)))); U.append((uc + math.cos(b + g) * (u1 - u0) / 2 * j / m, vc + math.sin(b + g) * (v1 - v0) / 2 * j / m))
        F = [(0, 1 + i_, 1 + (i_ + 1) % n) for i_ in range(n)]; F2 = [(1 + i_, 1 + n + i_, 1 + n + (i_ + 1) % n, 1 + (i_ + 1) % n) for i_ in range(n)]; l.them(V, np.concatenate([tamgiac(F), tamgiac(F2)]), 'la', U, np.broadcast_to(chuan(A(-ng[0], -ng[1], 1)), (len(V), 3)), A(.9, 1., .95) * r.uniform(.75, 1.1), .12 if cao > .1 else .02)
        if cao > .1: k.ong([(x, y, -.6), (x, y, -.44 + cao)], .009, 'tre', 4, False, (.25, .34, .12), A(0, .12))
        if cao > .4 and r.rand() < .6: hoasen(k, (x + .25, y + .1, -.42 + cao + .32), r.uniform(.8, 1.2), r)
    for x in (5.0, 6.6):   # cầu ao
        for y in (-.7, .7): k.ong([(x, y, -1.2), (x, y, .12)], .06, 'gomoc', 7, mau=(.6, .5, .4))
    for i in range(9): k.hop((4.5 + i * .30, -.95, .06), (4.76 + i * .30, .95, .115), 'van', .01, A(.72, .62, .52) * r.uniform(.8, 1.15))
def hoasen(k, o, s_, r):
    o = A(*o); k.ong([o - (0, 0, .75), o], .008, 'tre', 4, False, (.25, .34, .12))
    for lop, (n, up, L_) in enumerate(((7, 1.3, .15), (7, .6, .16))):
        for i in range(n): a = i * 2 * pi / n + lop * .45; d = chuan(A(math.cos(a), math.sin(a), up)); m = A(-math.sin(a), math.cos(a), 0) * .042 * s_; P = [o, o + d * L_ * .5 * s_ - m, o + d * L_ * s_ + A(0, 0, .02), o + d * L_ * .5 * s_ + m]; c = [(1., .86, .84), (.96, .52, .60), (.92, .34, .48), (.96, .52, .60)]; k.them(P, [(0, 1, 2, 3)], 'vai', [(0, 0), (.1, 0), (.1, .1), (0, .1)], None, c); k.them(P, [(3, 2, 1, 0)], 'vai', [(0, 0), (.1, 0), (.1, .1), (0, .1)], None, c)
    k.tien([(0, 0), (.03, .02), (.04, .055), (0, .06)], 'vai', 8, (.85, .70, .16), o)
def cui(k, hat=0):
    """Đống củi xếp."""
    r = RS(hat)
    for h in range(4):
        for i in range(8 - h): q = r.uniform(.045, .075); y = (i - (7 - h) / 2) * .15; k.ong([(-.42 + r.uniform(-.05, .05), y, .08 + h * .125), (.42 + r.uniform(-.05, .05), y + r.uniform(-.02, .02), .08 + h * .125)], q, 'gomoc', 7, mau=A(.72, .56, .42) * r.uniform(.7, 1.1))
def coi(k):
    k.tien([(.26, 0), (.30, .10), (.24, .22), (.30, .42), (.34, .50), (.30, .52), (.20, .36), (0, .30)], 'datron', 16, (.62, .60, .56)); k.ong([(.05, 0, .36), (.30, .05, 1.25)], (.05, .035), 'gomoc', 8, mau=(.7, .56, .42))
def xebo(k):
    for sx in (-1, 1):
        m = xoay(0, 0, 90); k.ong([(sx * .72, math.cos(g) * .55, .55 + math.sin(g) * .55) for g in np.linspace(0, 2 * pi, 25)], .045, 'gomoc', 6, False, (.62, .48, .36)); [k.ong([(sx * .72, 0, .55), (sx * .72, math.cos(g) * .54, .55 + math.sin(g) * .54)], .022, 'gomoc', 5, False, (.64, .5, .38)) for g in np.linspace(0, 2 * pi, 10, endpoint=False)]; k.ong([(sx * .80, 0, .55), (sx * .62, 0, .55)], .08, 'gomoc', 8, mau=(.5, .4, .3)); k.ong([(sx * .38, -1.0, .74), (sx * .36, 1.0, .78), (sx * .30, 2.35, .52)], .04, 'gomoc', 6, mau=(.66, .52, .4))
    k.ong([(-.72, 0, .55), (.72, 0, .55)], .035, 'gomoc', 6, mau=(.5, .4, .3)); [k.hop((-.52, y, .78), (.52, y + .2, .82), 'van', .006, (.7, .58, .46)) for y in np.arange(-1., .95, .215)]; [k.hop((sx * .52 - .02, -1., .82), (sx * .52 + .02, .95, 1.08), 'van', .006, (.7, .58, .46)) for sx in (-1, 1)]; k.ong([(-.42, 2.3, .54), (.42, 2.3, .54)], .035, 'gomoc', 6, mau=(.66, .52, .4))
# ───────── mặt bằng
NHA = [((-15.0, 9.6), 118, 1, 'bun', True), ((15.6, -5.2), -68, 2, 'liep', True), ((-13.2, -12.4), 42, 3, 'liep', True), ((9.6, -17.0), -24, 4, 'bun', False), ((23.5, 14.5), -118, 5, 'bun', True), ((-24.5, 14.0), 122, 6, 'liep', True)]
CO = dict(dinh=(0, 19.2), da=(13.4, 7.6), gieng=(-8.9, 6.9), ao=(-20.6, -1.6), cong=(0, -21.5))
def tat_ca():
    k, l = Kho(), Kho()
    with k.dat((*CO['dinh'], 0)), l.dat((*CO['dinh'], 0)): dinh(k, l)
    for (x, y), g, h, v, s_ in NHA:
        with k.dat((x, y, 0), xoay(g)), l.dat((x, y, 0), xoay(g)): nha(k, l, h, kieu=v, sang=s_, a=2.9 if h % 3 else 3.3)
    for t_, f, g in (('cong', cong, 0), ('gieng', gieng, 25)):
        with k.dat((*CO[t_], 0), xoay(g)), l.dat((*CO[t_], 0), xoay(g)): f(k, l)
    with k.dat((*CO['da'], 0)), l.dat((*CO['da'], 0)): cayda(k, l)
    with k.dat((10.7, 5.6, 0), xoay(-62)): mieu(k, l)
    with k.dat((*CO['ao'], 0)), l.dat((*CO['ao'], 0)): ao(k, l)
    for (x, y), g, m in (((-8.6, -7.9), 40, '#c0301c'), ((8.6, -7.9), 140, '#c97a20'), ((-8.8, 10.6), -40, '#c97a20'), ((8.3, 11.0), -140, '#c0301c')):
        with k.dat((x, y, 0), xoay(g)): cotden(k, l, lin(m))
    for (x, y), h, s_ in (((18.6, 1.6), 1, 1.05), ((-15.2, -7.0), 2, .85)):
        with k.dat((x, y, 0)), l.dat((x, y, 0)): dongrom(k, l, h, s_)
    for i, (x, y, h) in enumerate(((-11.6, 12.6, 8.6), (11.0, 13.4, 9.2), (-12.6, 13.6, 7.2), (12.2, -8.6, 8.), (-10.4, -10.2, 7.4), (3.4, -19.4, 8.8), (-3.9, -19.2, 7.9), (19.4, -9.4, 9.), (-18.4, 11.6, 8.6), (16.8, 15.0, 7.6))):
        with k.dat((x, y, 0)), l.dat((x, y, 0)): cau(k, l, i + 1, h)
    for i, (x, y) in enumerate(((-11.6, 5.4), (18.9, -4.2), (13.0, -9.2), (-16.6, -13.6), (-11.2, -15.6), (13.4, -18.2), (-17.6, 7.2), (6.6, -20.2), (20.2, 11.6))):
        with k.dat((x, y, 0)), l.dat((x, y, 0)): cchuoi(k, l, i + 1, 2.2 + .3 * (i % 3))
    r = RS(3); n = 0
    for g in np.arange(0, 360, 8.2):
        a = math.radians(g + r.uniform(-2, 2)); q = r.uniform(27, 33); x, y = math.sin(a) * q, math.cos(a) * q
        if 246 < g < 286 or abs(x) < 6 and y > 0 or abs(x) < 3.4 and y < 0: continue
        with k.dat((x, y, 0)), l.dat((x, y, 0)): buitre(k, l, 50 + n, 11, r.uniform(8.5, 11.5)); n += 1
    for i, (x, y) in enumerate(((-7.2, -20.4), (17.6, -13.4), (20.6, 5.4), (-19.6, 10.4), (-12.8, 21.5), (13.6, 21.8))):
        with k.dat((x, y, 0)), l.dat((x, y, 0)): buitre(k, l, 90 + i, 15, 9.5)
    hangrao(k, [(-3.0, -18.6), (-5.6, -16.6), (-8.4, -15.4)], 1); hangrao(k, [(3.0, -18.6), (4.6, -14.2), (7.2, -12.6)], 2); hangrao(k, [(-12.4, -5.0), (-13.6, -2.6), (-13.8, .8)], 3); hangrao(k, [(13.6, -1.8), (16.2, -1.4)], 4); hangrao(k, [(-10.6, 11.2), (-12.6, 10.6)], 5)
    for f, p, g in ((cui, (11.9, -6.4, 0), 20), (cui, (-11.4, -9.2, 0), 70), (coi, (-10.9, 8.9, 0), 0), (coi, (12.4, -4.0, 0), 80), (xebo, (-11.9, -6.2, 0), 205), (xebo, (18.2, 5.2, 0), 60)):
        with k.dat(p, xoay(g)): f(k)
    return k, l
if __name__ == '__main__':
    k, l = tat_ca(); g, h = k.gop(), l.gop(); np.savez(TAM + 'g_lang.npz', **g); np.savez(TAM + 'g_la.npz', **h); np.save(TAM + 'den.npy', np.array(DEN, dtype=object)); print('khối', len(g['P']), 'đỉnh', len(g['T']), 'mặt; lá', len(h['P']), 'đỉnh', len(h['T']), 'mặt; đèn', len(DEN)); c = np.bincount(g['V'][g['T'][:, 0]], minlength=len(VL)); print({VL[i]: int(c[i]) for i in range(len(VL)) if c[i]})
