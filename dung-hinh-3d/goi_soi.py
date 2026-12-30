"""Đóng gói sói: đầu (hàm há được) và thân bốn chân có xương. -> assets/soi.json"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, numpy as np; from goi import *; from khoi import chuan; from mathutils.bvhtree import BVHTree; from mathutils import Vector
TAM = os.environ['TAM']; H = chuan(np.random.RandomState(1).normal(0, 1, (44, 3)))
def khuat(P, N, T, xa, he=.3):
    b = BVHTree.FromPolygons(P.tolist(), T.tolist()); K = np.zeros(len(P))
    for i, (p, n) in enumerate(zip(P, N)): D = H * np.where(H @ n < 0, -1, 1)[:, None]; w = D @ n; K[i] = sum(wi for d, wi in zip(D, w) if b.ray_cast(Vector(p + n * he), Vector(d), xa)[0] is None) / w.sum()
    return K
def bon(W): i = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, i, 1); w = np.round(w / np.maximum(w.sum(1, keepdims=True), 1e-9) * 255); w[:, 0] += 255 - w.sum(1); return i.astype('u1'), w.astype('u1')
def goi(q, co, xa): P, N, T, M, L = (q[k] for k in ('P', 'N', 'T', 'M', 'L')); K = khuat(P, N, T, xa); o, T = xep_dinh(P, T); return o, dict(P=np.concatenate([np.round(web(P[o]) / co * 32767).astype('i2'), np.round(np.clip(L[o] / 8, 0, 1) * 32767).astype('i2')[:, None]], 1).ravel(), N=np.concatenate([i8(web(N[o])), u8(K[o])[:, None].astype('i1')], 1).ravel(), T=T.astype('u2').ravel()), M[o]
d, t = np.load(TAM + 'soi-dau.npz'), np.load(TAM + 'soi-than.npz'); od, a, md = goi(d, 30, 9.); ot, b, mt = goi(t, 120, 30.); g = lambda c: u8(np.clip(c, 0, 1) ** (1 / 2.2)); bi, bw = bon(t['W'][ot])
ghi_bin('soi.json', dict(coD=.30, coT=1.20, mat=[float(d['mat'][0]) / 100, float(d['mat'][1]) / 100, -float(d['y']) / 100], ham=web(np.array([0, -1.5, -3.6]) / 100), xuong=t['xuong'].tolist(), cha=t['cha'].tolist(), khop=[(web(j) / 100).round(4).tolist() for j in t['khop']]), {**{'d' + k: v for k, v in a.items()}, 'dM': np.concatenate([g(md), u8(d['X'][od])[:, None]], 1).ravel(), **{'t' + k: v for k, v in b.items()}, 'tM': np.concatenate([g(mt), np.zeros((len(mt), 1), 'u1')], 1).ravel(), 'tB': bi.ravel(), 'tW': bw.ravel()}); print('đầu', len(od), 'thân', len(ot))
