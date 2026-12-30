"""Đóng gói lưới cho trang: mô tả JSON và các mảng, nén deflate, bọc base64 trong tệp .json."""
import os, json, zlib, base64, struct, numpy as np
RA = os.path.dirname(os.path.abspath(__file__)) + '/../assets/'
def ghi_bin(ten, mo_ta, mang):
    d, b = {}, b''
    for k, a in mang.items(): a = np.ascontiguousarray(a); b += b'\0' * (-len(b) % 4); d[k] = [len(b), a.size, a.dtype.str[1:]]; b += a.tobytes()
    j = json.dumps(dict(mo_ta, mang=d), separators=(',', ':'), default=lambda v: v.tolist() if hasattr(v, 'tolist') else float(v)).encode(); j += b' ' * (-len(j) % 4); n = zlib.compressobj(9, zlib.DEFLATED, -15); z = n.compress(struct.pack('<I', len(j)) + j + b) + n.flush(); os.makedirs(os.path.dirname(RA + ten) or '.', exist_ok=True); open(RA + ten, 'w').write('{"d":"' + base64.b64encode(z).decode() + '"}\n'); print(ten, round(len(b) / 1024), 'KB ->', round(len(z) * 4 / 3 / 1024), 'KB')
def web(P): """Z lên của Blender -> Y lên của trang."""; return np.stack([P[..., 0], P[..., 2], -P[..., 1]], -1)
def i8(N): return np.clip(np.round(N * 127), -127, 127).astype('i1')
def u8(x): return np.clip(np.round(np.asarray(x) * 255), 0, 255).astype('u1')
def xep_dinh(P, T):
    """Đánh số lại đỉnh theo thứ tự dùng (nén tốt hơn, card đọc nhanh hơn). Trả về thứ tự mới và mặt mới."""
    m = -np.ones(len(P), 'i8'); f = T.ravel(); u, i = np.unique(f, return_index=True); o = u[np.argsort(i)]; m[o] = np.arange(len(o)); return o, m[f].reshape(-1, 3)
