"""Khử nhiễu ảnh bằng OpenImageDenoise có sẵn trong gói bpy (gọi thẳng thư viện, dùng được cho ảnh nướng)."""
import ctypes as C, glob, os
import numpy as np
_l = None
def _nap():
    global _l
    if _l: return _l
    import bpy; d = os.path.dirname(bpy.__file__)
    while d != '/' and not glob.glob(d + '/lib/libOpenImageDenoise.so*'): d = os.path.dirname(d)
    f = sorted(glob.glob(d + '/lib/libOpenImageDenoise.so*'))[0]; l = C.CDLL(f); P = C.c_void_p; S = C.c_size_t
    for n, r, a in (('oidnNewDevice', P, [C.c_int]), ('oidnCommitDevice', None, [P]), ('oidnNewFilter', P, [P, C.c_char_p]), ('oidnSetSharedFilterImage', None, [P, C.c_char_p, P, C.c_int, S, S, S, S, S]), ('oidnSetFilterBool', None, [P, C.c_char_p, C.c_bool]), ('oidnCommitFilter', None, [P]), ('oidnExecuteFilter', None, [P]), ('oidnGetDeviceError', C.c_int, [P, C.POINTER(C.c_char_p)]), ('oidnReleaseFilter', None, [P]), ('oidnReleaseDevice', None, [P])): q = getattr(l, n); q.restype = r; q.argtypes = a
    _l = l; return l
def khu(mau, nen=None, phap=None, hdr=True):
    """mau (h,w,3) tuyến tính; nen: màu gốc, phap: pháp tuyến (tuỳ chọn, giúp giữ vân)."""
    l = _nap(); a = np.ascontiguousarray(mau[..., :3], 'f4'); r = np.empty_like(a); h, w = a.shape[:2]; d = l.oidnNewDevice(1); l.oidnCommitDevice(d); f = l.oidnNewFilter(d, b'RT'); giu = [a, r]
    def dat(t, x): x = np.ascontiguousarray(x[..., :3], 'f4'); giu.append(x); l.oidnSetSharedFilterImage(f, t, x.ctypes.data, 3, w, h, 0, 0, 0)
    dat(b'color', a); l.oidnSetSharedFilterImage(f, b'output', r.ctypes.data, 3, w, h, 0, 0, 0)
    if nen is not None: dat(b'albedo', np.clip(nen, 0, 1)); phap is not None and dat(b'normal', phap)
    l.oidnSetFilterBool(f, b'hdr', hdr); l.oidnCommitFilter(f); l.oidnExecuteFilter(f); e = C.c_char_p(); k = l.oidnGetDeviceError(d, C.byref(e)); l.oidnReleaseFilter(f); l.oidnReleaseDevice(d)
    if k: raise RuntimeError(e.value)
    return r
