"""Ảnh vân cho trang: 18 lớp xếp dọc, 512 điểm. van-mau.webp: màu gốc đã nhân sắc; van-phap.webp: R,G pháp tuyến, B nhám. Nền sân dùng ảnh 1024 riêng: san-mau.webp, san-phap.webp (gạch, đất, cỏ)."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np; from PIL import Image; from canh import VAN; from goi import RA
NG = os.environ['NGUON']; LOP = ['gachta', 'bun', 'liep', 'tre', 'ra', 'ngoi', 'golim', 'van', 'gomoc', 'voi', 'da', 'vocay', 'vocau', 'datron', 'vai', 'dat', 'gach', 'co']
def lin(a): return np.where(a <= .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4)
def ra(a): return np.where(a <= .0031308, a * 12.92, 1.055 * np.maximum(a, 1e-9) ** (1 / 2.4) - .055)
def lop(k, n):
    f, co, sac = VAN[k]; m = Image.open(NG + f'van/{f}-mau.jpg').convert('RGB').resize((n, n), Image.LANCZOS); m = np.clip(ra(np.clip(lin(np.asarray(m) / 255.) * sac, 0, 1)), 0, 1); p = np.asarray(Image.open(NG + f'van/{f}-phap.jpg').convert('RGB').resize((n, n), Image.LANCZOS)) / 255.; r = np.asarray(Image.open(NG + f'van/{f}-nham.jpg').convert('L').resize((n, n), Image.LANCZOS)) / 255.; return m, np.dstack([p[..., :2], r])
def ghep(ten, ds, n, qm, qp):
    M, P = zip(*[lop(k, n) for k in ds]); Image.fromarray((np.concatenate(M) * 255 + .5).astype('u1')).save(RA + f'{ten}-mau.webp', quality=qm, method=6); Image.fromarray((np.concatenate(P) * 255 + .5).astype('u1')).save(RA + f'{ten}-phap.webp', quality=qp, method=6); print(ten, len(ds), [round(os.path.getsize(RA + f'{ten}-{x}.webp') / 1024) for x in ('mau', 'phap')], 'KB'); return [(m.mean((0, 1)) if 0 else lin(m).mean((0, 1))) for m in M]
def mem(im):
    """Lá bị cắt thẳng ở mép ô thì cho mép tan so le, nhìn xa không thấy đường cắt."""
    from scipy.ndimage import gaussian_filter; a = np.asarray(im).copy(); r = np.random.RandomState(3); n = gaussian_filter(r.rand(2048, 2048), 7); n = (n - n.min()) / (n.max() - n.min()); y, x = np.mgrid[0:2048, 0:2048]
    for x0, y0, w, h, canh in ((0, 0, 512, 512, 'pdt'), (512, 0, 512, 512, 'pdt'), (0, 512, 1024, 512, 'p'), (1024, 1536, 512, 512, 'pt'), (0, 1536, 512, 512, 'pt'), (512, 1536, 512, 512, 'pt'), (1024, 0, 512, 512, 'pt'), (1536, 0, 512, 512, 'pt')):
        s = np.s_[y0:y0 + h, x0:x0 + w]; d = np.full((h, w), 1e3); X, Y = x[s] - x0, y[s] - y0
        if 'p' in canh: d = np.minimum(d, w - 1 - X)
        if 't' in canh: d = np.minimum(d, X + 30 * (x0 < 1024 and y0 == 0))
        if 'd' in canh: d = np.minimum(d, h - 1 - Y)
        a[s][..., 3] = (a[s][..., 3] * np.clip((d - 5 - 70 * np.maximum(n[s] - .35, 0)) / 4, 0, 1)).astype('u1')
    return Image.fromarray(a)
if __name__ == '__main__':
    if len(sys.argv) < 2: ghep('van', LOP[:15], 512, 82, 84); ghep('san', ['gach', 'dat', 'co'], 1024, 84, 86)
    for k in ('mau', 'phap'): im = mem(Image.open(os.environ['TAM'] + f'la-{k}.png').convert('RGBA')); im.save(RA + f'la-{k}.webp', quality=84, method=6, alpha_quality=80); print('la', k, im.size, round(os.path.getsize(RA + f'la-{k}.webp') / 1024), 'KB')
