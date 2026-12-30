"""Dáng người từ khối MakeHuman (CC0): đọc lưới gốc, trộn các bản dáng, trả về đỉnh, mặt, UV, khớp xương.

MH = thư mục makehuman/data của kho github.com/makehumancommunity/makehuman
"""
import gzip, itertools, json, os, sys
import numpy as np

MH = os.environ.get('MH', '')


def doc_obj(p):
    """Lưới gốc: đỉnh, UV, danh sách mặt theo nhóm [(tên nhóm, [(chỉ số đỉnh...)], [(chỉ số uv...)])]."""
    V, T, N, ten = [], [], {}, None
    for l in open(p):
        if l.startswith('v '): V.append([float(x) for x in l.split()[1:4]])
        elif l.startswith('vt '): T.append([float(x) for x in l.split()[1:3]])
        elif l.startswith('g '): ten = l.split()[1]; N.setdefault(ten, ([], []))
        elif l.startswith('f '):
            a = [x.split('/') for x in l.split()[1:]]
            N[ten][0].append([int(x[0]) - 1 for x in a]); N[ten][1].append([int(x[1]) - 1 for x in a] if len(a[0]) > 1 and a[0][1] else [0] * len(a))
    return np.array(V, 'f8'), np.array(T, 'f8'), N


_nho = {}
def dich(ten):
    """Một bản dáng: (chỉ số đỉnh, độ dời)."""
    if ten not in _nho:
        p = MH + '/targets/' + ten + '.target'; f = open(p) if os.path.exists(p) else gzip.open(p + '.gz', 'rt'); a = [l.split() for l in f if l.strip() and l[0] != '#']
        _nho[ten] = np.array([int(x[0]) for x in a], 'i8'), np.array([[float(y) for y in x[1:4]] for x in a], 'f8').reshape(-1, 3)
    return _nho[ten]


def them(V, ten, w):
    if abs(w) < 1e-5: return
    i, d = dich(ten)
    if len(i): V[i] += d * w


def vi_mo(tuoi=.72, co=.6, can=1., cao=.5, ti_le=.5, giong=(.7, .1, .2)):
    """Hệ số các bản dáng lớn cho một người đàn ông (theo cách MakeHuman nhân các hệ số)."""
    ba = lambda x, a, b, c: {a: max(0, 1 - 2 * x), b: 1 - abs(2 * x - 1), c: max(0, 2 * x - 1)}
    T = {'young': 1 - (tuoi - .5) * 2, 'old': (tuoi - .5) * 2}; C = ba(co, 'minmuscle', 'averagemuscle', 'maxmuscle'); W = ba(can, 'minweight', 'averageweight', 'maxweight')
    H = ba(cao, 'minheight', None, 'maxheight'); P = ba(ti_le, 'uncommonproportions', None, 'idealproportions'); L = []
    for t, a in T.items():
        for r, b in zip(('caucasian', 'african', 'asian'), giong): L.append((f'macrodetails/{r}-male-{t}', a * b))
        for (c, d), (w, e) in itertools.product(C.items(), W.items()):
            L.append((f'macrodetails/universal-male-{t}-{c}-{w}', a * d * e))
            for h, g in H.items(): h and L.append((f'macrodetails/height/male-{t}-{c}-{w}-{h}', a * d * e * g))
            for q, g in P.items(): q and L.append((f'macrodetails/proportions/male-{t}-{c}-{w}-{q}', a * d * e * g))
    return [(a, b) for a, b in L if b > 1e-4]


def dung(lon, nho):
    """lon: tham số vi_mo; nho: {tên bản dáng: hệ số}, tên có '*' thì áp cho cả hai bên l/r. Trả về đỉnh (mét, z lên, mặt nhìn về -y)."""
    V, T, N = doc_obj(MH + '/3dobjs/base.obj'); goc = V.copy()
    for t, w in vi_mo(**lon): them(V, t, w)
    for t, w in nho.items():
        for s in (('l', 'r') if '*' in t else ('',)): them(V, t.replace('*', s), w)
    V = V * .1; V = np.stack([V[:, 0], -V[:, 2], V[:, 1]], 1); return V, T, N


def khop(V):
    """Khớp xương của bộ xương mặc định: {tên: (đầu, đuôi, cha)}."""
    d = json.load(open(MH + '/rigs/default.mhskel')); J = {k: V[np.array(i)].mean(0) for k, i in d['joints'].items()}
    return {k: (J[b['head']], J[b['tail']], b['parent']) for k, b in d['bones'].items()}


def trong_so():
    """{xương: (chỉ số đỉnh, trọng số)} cho lưới gốc."""
    d = json.load(open(MH + '/rigs/default_weights.mhw'))['weights']
    return {k: (np.array([x[0] for x in v], 'i8'), np.array([x[1] for x in v], 'f8')) for k, v in d.items()}
