"""Đống lửa: tự giải dòng khí nóng 3D (lực nổi, giãn nở khi cháy, nguội theo bức xạ, xoáy), rồi chiếu thành ảnh.
lua.py chay : -> TAM/lua.npz ; lua.py goi : ghép vòng lặp 64 khung -> assets/lua.webp (8x8 ô; R: độ sáng, G: nhiệt, B: khói)."""
import sys, os, math, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import numpy as np
from scipy.ndimage import map_coordinates, gaussian_filter, zoom; from scipy.fft import rfftn, irfftn; from concurrent.futures import ThreadPoolExecutor
TAM = os.environ['TAM']; W = int(os.environ.get('LUONG', 3)); NX, NY, NZ = 72, 72, 128; H = 1.5 / NX; WARM, N, TRON = int(os.environ.get('WARM', 40)), int(os.environ.get('SO', 64)), 12
NG = [float(x) for x in os.environ.get('NG', '2.2,2.6,1.5,24,16,.04,1.5').split(',')]   # nguội: bậc nhất, bậc hai, đều; lực nổi; nhiễu; xoáy; giãn nở
def chay():
    ex = ThreadPoolExecutor(W); G = np.meshgrid(*[np.arange(n, dtype='f4') for n in (NX, NY, NZ)], indexing='ij'); kx, ky, kz = np.meshgrid(np.fft.fftfreq(NX) * 2 * np.pi, np.fft.fftfreq(NY) * 2 * np.pi, np.fft.rfftfreq(NZ) * 2 * np.pi, indexing='ij'); k2 = kx ** 2 + ky ** 2 + kz ** 2; k2[0, 0, 0] = 1; K = (kx.astype('f4'), ky.astype('f4'), kz.astype('f4')); rng = np.random.default_rng(6)
    V = [np.zeros((NX, NY, NZ), 'f4') for _ in range(3)]; T = np.zeros_like(V[0]); F = np.zeros_like(T); S = np.zeros_like(T); X, Y, Z = (G[0] - NX / 2) * H, (G[1] - NY / 2) * H, G[2] * H; R = np.sqrt(X * X + Y * Y)
    # vùng đệm: khí thoát tự do ở bốn phía và trên đỉnh
    b = lambda i, n, w: np.clip(np.minimum(i, n - 1 - i) / w, 0, 1); dem = b(G[0], NX, 7) * b(G[1], NY, 7) * np.clip((NZ - 1 - G[2]) / 14, 0, 1); dem = dem ** .35; san = np.clip(G[2] / 2.5, 0, 1)
    def adv(f, B, mac=True):
        f1 = map_coordinates(f, B, order=1, mode='nearest', prefilter=False)
        if not mac: return f1
        Q = [2 * g - q for g, q in zip(G, B)]; f0 = map_coordinates(f1, Q, order=1, mode='nearest', prefilter=False); g = f1 + .5 * (f - f0); lo, hi = np.minimum(f1 * .72, f1 - .06), np.maximum(f1 * 1.28, f1 + .06); return np.clip(g, lo, hi)
    cho = [(q * math.cos(a), q * math.sin(a), rng.uniform(.040, .066), rng.uniform(0, 7), rng.uniform(1.6, 3.6)) for q, a in [(.27 * math.sqrt((i + .5) / 15), i * 2.39996) for i in range(15)]]; ra = []; dt = 1 / 60; t0 = time.time()
    for i in range((WARM + N + TRON) * 2):
        t = i * dt; src = np.zeros_like(T)
        for x, y, r, p, w in cho: a = 1.5 * np.clip(.42 + .75 * math.sin(t * w * 2.6 + p) * math.cos(t * w * .9 + 2 * p) + .25 * math.sin(t * 9 + 3 * p), 0, 1) * (1.25 - 1.6 * math.hypot(x, y)); jx, jy = .03 * math.sin(t * 5.1 + p), .03 * math.cos(t * 4.3 + 2 * p); src += a * np.exp(-((X - x - jx) ** 2 + (Y - y - jy) ** 2) / r ** 2 - ((Z - .10) / .055) ** 2)
        F = np.minimum(F + src * .75, 1.4); chay_ = np.minimum(F, F * 2.6 * dt * 6 + .012 * (F > .02)) ; F -= chay_; T = np.minimum(T + chay_ * 1.5, 1.35); S += chay_ * .35
        T = np.maximum(T - dt * (NG[0] * T + NG[1] * T * T + NG[2]), 0); S *= .985
        nh = [gaussian_filter(rng.standard_normal(T.shape).astype('f4'), 2.2) for _ in range(2)] if i % 2 == 0 else nh
        V[2] += dt * NG[3] * T; gio = .10 * math.sin(t * 1.9) + .10 * math.sin(t * 4.1 + 1); V[0] += dt * (gio + nh[0] * NG[4] * np.minimum(T, 1)); V[1] += dt * nh[1] * NG[4] * np.minimum(T, 1)
        # giữ xoáy nhỏ
        g = lambda f, a: (np.roll(f, -1, a) - np.roll(f, 1, a)) * .5; w_ = (g(V[2], 1) - g(V[1], 2), g(V[0], 2) - g(V[2], 0), g(V[1], 0) - g(V[0], 1)); m = np.sqrt(sum(q * q for q in w_)) + 1e-5; n_ = [g(m, a) for a in range(3)]; l = np.sqrt(sum(q * q for q in n_)) + 1e-4; n_ = [q / l for q in n_]; e = NG[5]; V[0] += e * dt * 60 * .06 * (n_[1] * w_[2] - n_[2] * w_[1]); V[1] += e * dt * 60 * .06 * (n_[2] * w_[0] - n_[0] * w_[2]); V[2] += e * dt * 60 * .06 * (n_[0] * w_[1] - n_[1] * w_[0])
        V = [v * dem for v in V]; V[2] *= san; f = [rfftn(v, workers=W) for v in V]; D = rfftn((chay_ * NG[6]).astype('f4'), workers=W) * H; q = (sum(k * a for k, a in zip(K, f)) * 1j - D) / -k2; q[0, 0, 0] = 0; V = [irfftn(a - 1j * k * q * 1, s=T.shape, workers=W).astype('f4') for k, a in zip(K, f)]
        c = dt / H; B = [G[a] - V[a] * c for a in range(3)]; r_ = list(ex.map(lambda h: adv(h[0], B, h[1]), [(V[0], True), (V[1], True), (V[2], True), (T, True), (F, False), (S, False)])); V = r_[:3]; T, F, S = (np.maximum(q, 0) for q in r_[3:]); T *= dem; S *= dem
        if i % 2 and i // 2 >= WARM:
            # chiếu theo trục y, có che khuất
            T2 = np.clip(T, 0, 2); sang = np.clip((T2 - .08 - .40 * np.clip((Z - .30) / 1.7, 0, 1) ** 1.1) / .40, 0, 1) ** 1.25 * (1 - .62 * np.clip((T2 - .62) / .55, 0, 1)) * (1 - .5 * np.clip(F * 1.4, 0, 1)); kh = np.clip(S, 0, 1) * np.clip(1 - T2 * 1.2, 0, 1); al = 1 - np.exp(-(sang * 9 + kh * 2.0) * H * 1.6); tr = np.cumprod(1 - al, 1); tr = np.concatenate([np.ones_like(tr[:, :1]), tr[:, :-1]], 1); L = (sang * tr).sum(1) * H * 4.4; nh_ = (sang * T2).sum(1) / np.maximum(sang.sum(1), 1e-4); ra.append(np.stack([L, nh_, (kh * tr).sum(1) * H * 4], 0).astype('f4'))
        if i % 40 == 39: print(i + 1, round(time.time() - t0), 's  v', round(float(np.abs(V[2]).max()), 2), 'T', round(float(T.max()), 2), flush=True)
    np.savez_compressed(TAM + os.environ.get('RA', 'lua.npz'), A=np.array(ra)); print('XONG lửa', np.array(ra).shape, round(time.time() - t0), 's')
def mau(S):
    from PIL import Image; L, T, K = S[..., 0], S[..., 1], S[..., 2]; c = np.stack([L * 3.2, L * 3.2 * (.16 + .62 * T), L * 3.2 * (.01 + .34 * T ** 2.4)], -1) + K[..., None] * .03; c = c / (1 + c * .75); return Image.fromarray((np.clip(c, 0, 1) ** (1 / 2.2) * 255).astype('u1'))
def xemthu():
    A = np.load(TAM + os.environ.get('RA', 'lua.npz'))['A'].transpose(0, 1, 3, 2)[:, :, ::-1]; q = np.stack([1 - np.exp(-A[:, 0] * 1.5), np.clip(A[:, 1] / 1.3, 0, 1), 1 - np.exp(-A[:, 2] * 1.2)], -1)[::max(1, len(A) // 14)][:14]; q = np.concatenate([np.concatenate(list(q[:7]), 1), np.concatenate(list(q[7:]), 1)], 0); mau(zoom(q, (2, 2, 1), order=1)).save(os.environ['ANH'] + sys.argv[2])
def goi():
    from PIL import Image; from goi import RA
    A = np.load(TAM + os.environ.get('RA', 'lua.npz'))['A'].transpose(0, 1, 3, 2)[:, :, ::-1]; n = N; L = [A[i] if i >= TRON else A[i] * (i / TRON) + A[n + i] * (1 - i / TRON) for i in range(n)]; L = np.array(L); L[:, 0] = 1 - np.exp(-L[:, 0] * 1.5); L[:, 1] = np.clip(L[:, 1] / 1.3, 0, 1); L[:, 2] = 1 - np.exp(-L[:, 2] * 1.2); w, h = 160, 284; S = np.zeros((h * 8, w * 8, 3), 'f4'); x = np.minimum(np.arange(w), w - 1 - np.arange(w)) / 10; y = np.arange(h) / 16; M = (np.clip(x, 0, 1)[None] * np.clip(y, 0, 1)[:, None])[..., None]
    for i, f in enumerate(L): q = np.stack([zoom(c, (h / NZ, w / NX), order=3) for c in f], -1)[:h, :w]; q[..., 1] = np.where(q[..., 0] > .02, q[..., 1], 0); q[..., 1] = np.maximum(q[..., 1], gaussian_filter(q[..., 1], 3)); q[..., 2] = gaussian_filter(q[..., 2], 2.5); S[i // 8 * h:(i // 8 + 1) * h, i % 8 * w:(i % 8 + 1) * w] = np.clip(q, 0, 1) * M
    im = Image.fromarray((S * 255 + .5).astype('u1')); im.save(RA + 'lua.webp', quality=86, method=6); print(im.size, os.path.getsize(RA + 'lua.webp') // 1024, 'KB'); mau(S[:h * 3]).save(os.environ['ANH'] + 'a.png')
if __name__ == '__main__': globals()[sys.argv[1]]()
