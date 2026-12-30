// Một người ngồi quanh lửa: khung xương 26 đốt, tay tìm đích, mọi số đo chạy qua lò xo nên cử động có đà.
import { Q, V, kep, muot, song, ngau } from './toan.js';
// thứ tự các số đo có lò xo
const SO = { hong: 0, lung: 3, nguc: 6, co: 9, dau: 12, vai: 15, tay: [17, 32], goc: 47, xoay: 50, mi: 53, liec: 54 }, NS = 56, TAY = 15; // tay: chỗ cổ tay 3, hướng ngón 3, hướng lòng bàn 3, khuỷu 3, co ngón trỏ, ba ngón, cái
const HZ = new Float32Array(NS), DE = new Float32Array(NS); for (let i = 0; i < NS; i++) { HZ[i] = i < 9 ? 5.5 : i < 15 ? 8.5 : i < 17 ? 9 : i < 47 ? 9.5 : i < 53 ? 9 : i === 53 ? 26 : 34; DE[i] = i < 15 ? 0.72 : i < 47 ? 0.74 : i < 53 ? 0.6 : 1; }
export class Bo { // số đo chung của khung xương, đọc từ dan.json
  constructor(mt) { this.ten = mt.xuong; this.cha = mt.cha; this.j = mt.khop; this.mat = mt.mat; this.ix = Object.fromEntries(mt.xuong.map((k, i) => [k, i])); const g = (k) => this.j[this.ix[k]]; this.tay = ['.L', '.R'].map((t) => { const s = g('canh' + t), e = g('cang' + t), c = g('ban' + t), a = V.tru(e, s), b = V.tru(c, e), h = V.chuan(V.tru(g('ba1' + t), c)), ng = V.chuan(V.tru(g('cai1' + t), g('ba1' + t))), n = V.chuan(V.cheo(t === '.L' ? h : ng, t === '.L' ? ng : h)); // h: hướng ngón; n: hướng lòng bàn
      const x = V.chuan(V.cheo(n, h)), goc = Q.coso(x, h, V.cheo(x, h)); return { l1: V.dai(a), l2: V.dai(b), a: V.chuan(a), b: V.chuan(b), nguoc: Q.nguoc(goc), c, h, n, x, i: ['vai', 'canh', 'cang', 'ban', 'cai1', 'cai2', 'tro1', 'tro2', 'ba1', 'ba2'].map((k) => this.ix[k + t]), cong: this.cong(t) }; }); }
  cong(t) { const g = (k) => this.j[this.ix[k + t]], c = g('ban'), o = {}; for (const f of ['cai', 'tro', 'ba']) { const d = V.chuan(V.tru(g(f + '2'), g(f + '1'))), r = V.chuan(V.tru(g(f + '1'), c)), ng = V.chuan(V.tru(g('cai1'), g('ba1'))), h = V.chuan(V.tru(g('ba1'), c)), n = V.chuan(V.cheo(t === '.L' ? h : ng, t === '.L' ? ng : h)); o[f] = f === 'cai' ? V.chuan(V.cheo(d, V.cong(n, V.chuan(V.tru(g('ba1'), g('cai1'))), 0.8))) : V.chuan(V.cheo(V.chuan(V.cong(d, r)), n)); } return o; }
}
const TAY_NGHI = { // dáng tay lúc rảnh, toạ độ bên trái; bên phải lật gương
  suoi: { p: [0.200, 0.470, 0.425], h: [-0.02, 0.02, 1], n: [-0.10, -0.96, 0.30], k: [0.42, 0.30, 0.05], c: [0.15, 0.18, 0.1] }, // hơ tay bên lửa
  nhat: { p: [0.180, 0.575, 0.490], h: [-0.12, 0.66, 0.74], n: [-0.10, -0.70, 0.70], k: [0.42, 0.30, 0.05], c: [0.15, 0.18, 0.1] }, // như hơ tay, nhưng giơ cao hơn để tự mình nhìn thấy tay mình
  gac: { p: [0.255, 0.292, 0.335], h: [-0.35, -0.30, 0.88], n: [-0.1, -0.98, -0.2], k: [0.46, 0.30, 0.02], c: [0.35, 0.45, 0.25] }, // gác lên đùi
  dan: { p: [0.085, 0.262, 0.355], h: [-0.86, -0.12, 0.42], n: [-0.2, 0.55, -0.80], k: [0.44, 0.26, 0.02], c: [0.5, 0.6, 0.3] }, // đan vào nhau trước bụng
  thu: { p: [0.120, 0.420, 0.270], h: [-0.88, 0.30, 0.10], n: [0.02, -0.25, -0.95], k: [0.45, 0.30, 0.05], c: [0.75, 0.85, 0.6] }, // túm vạt áo
};
const lat = (v) => [-v[0], v[1], v[2]];
const _t = (d) => [...d.p, ...V.chuan(d.h), ...V.chuan(d.n), ...d.k, ...d.c];
const doiBen = (a, b) => (b ? [-a[0], a[1], a[2], -a[3], a[4], a[5], -a[6], a[7], a[8], -a[9], a[10], a[11], a[12], a[13], a[14]] : a);
export class Nguoi {
  constructor(bo, hat) {
    Object.assign(this, { bo, hat, r: ngau(hat * 7919 + 13), x: new Float32Array(NS), v: new Float32Array(NS), d: new Float32Array(NS), M: new Float32Array(26 * 12), cho: [0, 0, 0], quay: 0, tNhin: null, nghiT: ['suoi', 'gac'], doiT: 3 + hat, viec: [], noiTo: 0, noiTu: 0, ngu: 0, mi: 0, choMat: 0, liec: [0, 0], chopT: 2 + hat * 0.7, so: 0, song: true, an: 0, tuoi: 0, cui: 0, khi: 1 });
    this.nhipTho = 1.35 + this.r() * 0.35; this.dang = [this.r() - 0.5, this.r() - 0.5, this.r() - 0.5]; this.mau = [1, 1, 1]; this._dich(0); this.x.set(this.d); this._khung();
  }
  dat(cho, quay) { this.cho = cho; this.quay = quay; }
  /** Điểm trong thế giới -> toạ độ riêng của chỗ ngồi. */
  veRieng(p) { const c = Math.cos(-this.quay), s = Math.sin(-this.quay), x = p[0] - this.cho[0], z = p[2] - this.cho[2]; return [x * c + z * s, p[1] - this.cho[1], -x * s + z * c]; }
  raChung(p) { const c = Math.cos(this.quay), s = Math.sin(this.quay); return [p[0] * c + p[2] * s + this.cho[0], p[1] + this.cho[1], -p[0] * s + p[2] * c + this.cho[2]]; }
  nhin(p) { this.tNhin = p; }
  /** Cử chỉ: ten, kéo dài s giây, dich: điểm trong thế giới, manh. */
  lam(ten, s = 1.2, o = {}) { this.viec = this.viec.filter((v) => v.ten !== ten); this.viec.push({ ten, t: 0, s, ...o }); }
  thoi(ten) { for (const v of this.viec) if (v.ten === ten) v.t = Math.max(v.t, v.s - 0.35); }
  noi(s, kieu = 0) { this.noiTo = s; this.noiTu = 0; this.kieuNoi = kieu; this.nhipNoi = 4.2 + this.r() * 1.6; this.tayNoi = this.r() < 0.5 ? 0 : 1; }
  _dich(dt) {
    const d = this.d, t = this.tuoi, h = this.hat * 1.7, r = this.r, bo = this.bo; d.fill(0); const cg = (i, x, y = 0, z = 0) => { d[i] += x; d[i + 1] += y; d[i + 2] += z; }, ngu = this.ngu;
    // thở, đung đưa, đổi thế ngồi
    const tho = Math.sin(t * this.nhipTho * (1 - 0.35 * ngu) + h), sau = 1 + 0.9 * ngu; cg(SO.nguc, -0.020 * tho * sau, 0, 0); cg(SO.lung, 0.008 * tho * sau); cg(SO.co, 0.012 * tho * sau); d[SO.vai] += 0.016 * tho * sau; d[SO.vai + 1] += 0.016 * tho * sau; const k = 1 - 0.6 * ngu; cg(SO.lung, 0.020 * song(t * 0.31, h) * k + 0.05 * this.dang[0], 0.030 * song(t * 0.23, h + 2), 0.030 * song(t * 0.19, h + 4) + 0.04 * this.dang[1]); cg(SO.dau, 0.022 * song(t * 0.47, h + 1) * k, 0.035 * song(t * 0.37, h + 5) * k, 0.035 * song(t * 0.29, h + 7) + 0.05 * this.dang[2]);
    // tay lúc rảnh
    if ((this.doiT -= dt) < 0) { this.doiT = 7 + r() * 14; const K = ngu > 0.5 ? ['dan', 'gac'] : ['suoi', 'suoi', 'gac', 'dan', 'thu']; if (this.minhNhin && ngu < 0.5) this.nghiT = r() < 0.7 ? ['suoi', 'suoi'] : ['gac', 'gac']; else if (r() < 0.6) { const a = K[(r() * K.length) | 0]; this.nghiT = [a, a]; } else { const a = r() < 0.5 ? 0 : 1; this.nghiT[a] = K[(r() * K.length) | 0]; if (this.nghiT[1 - a] === 'dan') this.nghiT[1 - a] = 'gac'; } }
    const T = [0, 1].map((b) => { const a = _t(TAY_NGHI[this.nghiT[b] !== 'suoi' ? this.nghiT[b] : ngu > 0.5 ? 'gac' : this.minhNhin ? 'nhat' : 'suoi']); if (this.nghiT[b] === 'suoi') { a[0] += 0.018 * song(t * 0.8, h + b * 3); a[1] += 0.020 * song(t * 0.7, h + 1 + b * 2) + 0.02 * tho * 0.3; a[2] += 0.020 * song(t * 0.6, h + 2 + b); a[13] += 0.10 * song(t * 1.3, h + b); a[12] += 0.08 * song(t * 1.7, h + b + 1); } else a[1] += 0.004 * tho; return doiBen(a, b); });
    const datTay = (b, D, w) => { const g = doiBen(_t(D), b); for (let i = 0; i < TAY; i++) T[b][i] += (g[i] - T[b][i]) * w; }, datThang = (b, g, w) => { for (let i = 0; i < TAY; i++) T[b][i] += (g[i] - T[b][i]) * w; };
    // nhìn: mắt đi trước, đầu theo sau, vai theo chút ít
    let ly = 0, lp = 0.10; if (this.tNhin && this.song) { const p = this.veRieng(this.tNhin), e = [0, 0.86, 0.12], dx = p[0] - e[0], dy = p[1] - e[1], dz = p[2] - e[2]; ly = kep(Math.atan2(dx, dz), -1.75, 1.75); lp = kep(-Math.atan2(dy, Math.hypot(dx, dz)), -0.7, 0.8); } const kn = 1 - ngu; ly *= kn; lp = lp * kn; cg(SO.dau, lp * 0.55, ly * 0.46, -ly * 0.05); cg(SO.co, lp * 0.25, ly * 0.22); cg(SO.nguc, 0, ly * 0.15); cg(SO.lung, 0, ly * 0.09, -ly * 0.03);
    if ((this.choMat -= dt) < 0) { this.choMat = 0.35 + r() * 1.9; this.liec = [(r() - 0.5) * 0.24, (r() - 0.5) * 0.13]; } const dq = this.x[SO.dau + 1] + this.x[SO.co + 1] + this.x[SO.nguc + 1] + this.x[SO.lung + 1], dc = this.x[SO.dau] + this.x[SO.co] + this.x[SO.nguc] + this.x[SO.lung]; d[SO.liec] = kep(ly - dq + this.liec[0], -0.62, 0.62); d[SO.liec + 1] = kep(lp - dc + this.liec[1] + 0.05, -0.42, 0.42);
    // chớp mắt
    if ((this.chopT -= dt) < 0) { this.chopT = 1.4 + r() * 4.2; this.chop = 0.13; } if (this.chop > 0) this.chop -= dt; d[SO.mi] = Math.max(this.mi, this.chop > 0 ? 1 : 0, muot(0.1, 0.6, ngu), this.lim || 0); if (!this.song) d[SO.mi] = 1;
    // ngủ: gục đầu, vai xuôi
    if (ngu > 0) { cg(SO.dau, 0.42 * ngu, 0, 0.10 * this.dang[2] * ngu); cg(SO.co, 0.20 * ngu); cg(SO.nguc, 0.10 * ngu); cg(SO.lung, 0.07 * ngu); d[SO.vai] -= 0.03 * ngu; d[SO.vai + 1] -= 0.03 * ngu; }
    if (this.cui) { cg(SO.lung, 0.16 * this.cui); cg(SO.nguc, 0.12 * this.cui); cg(SO.dau, -0.16 * this.cui); }
    // nói: gật theo nhịp chữ, tay đưa đẩy
    if (this.noiTo > 0) { this.noiTu += dt; const u = this.noiTu, w = muot(0, 0.25, u) * muot(0, 0.4, this.noiTo - u), n = this.nhipNoi, g = Math.sin(u * n) * 0.6 + Math.sin(u * n * 1.73 + 1) * 0.4; if (u > this.noiTo) this.noiTo = 0; cg(SO.dau, (0.075 * g - 0.03) * w, 0.05 * Math.sin(u * n * 0.41 + h) * w, 0.05 * Math.sin(u * n * 0.53) * w); cg(SO.nguc, 0.035 * g * w - 0.04 * w, 0.05 * Math.sin(u * n * 0.35) * w, 0); cg(SO.lung, 0.05 * w); const b = this.tayNoi, y = 0.05 * g; datTay(b, { p: [0.235 + 0.05 * Math.sin(u * n * 0.45), 0.53 + y, 0.40 + 0.03 * Math.sin(u * n * 0.6)], h: [0.10, 0.42 + 0.35 * g, 0.9], n: [-0.55, 0.62, -0.2 + 0.3 * g], k: [0.46, 0.28, 0.0], c: [0.12, 0.28 + 0.12 * g, 0.05] }, w * 0.95); if (this.kieuNoi) datTay(1 - b, { p: [0.235, 0.52 - y, 0.38], h: [0.12, 0.40 - 0.3 * g, 0.9], n: [-0.5, 0.65, -0.2], k: [0.46, 0.28, 0], c: [0.12, 0.3, 0.05] }, w * 0.9); }
    // các cử chỉ một lần
    for (const v of this.viec) { v.t += dt; const u = v.t, s = v.s, w = muot(0, v.vao ?? 0.18, u) * muot(0, v.ra ?? 0.32, s - u), m = v.manh ?? 1, f = CU_CHI[v.ten]; if (f) f({ d, T, u, s, w, m, v, cg, datTay, datThang, me: this, t }); } this.viec = this.viec.filter((v) => v.t < v.s);
    for (const b of [0, 1]) d.set(T[b], SO.tay[b]);
  }
  nhip(dt, dtDai = dt) {
    dt = Math.min(dt, 0.05); this.tuoi += dt; this.cho[1] = this.cao || 0; this._dich(dt); const n = dt > 0.022 ? 2 : 1, e = dt / n, { x, v, d } = this;
    for (let k = 0; k < n; k++) for (let i = 0; i < NS; i++) { const w = HZ[i] * this.khi, a = w * w * (d[i] - x[i]) - 2 * DE[i] * w * v[i]; v[i] += a * e; x[i] += v[i] * e; }
    x[SO.mi] = kep(x[SO.mi], 0, 1); this._khung();
  }
  /** Đứng ngay ở tư thế đích, không chờ lò xo (dùng khi vừa mở cảnh). */
  ngay() { for (let i = 0; i < 3; i++) this._dich(0.001); this.x.set(this.d); this.v.fill(0); this._khung(); }
  _khung() {
    const { bo, x, M } = this, { j, cha } = bo, n = j.length, qw = (this.qw ??= []), tw = (this.tw ??= []), g3 = (i) => Q.goc(x[i], x[i + 1], x[i + 2]); // mỗi đốt: quay qw, dời tw sao cho p' = qw·p + tw
    const goc = Q.nhan(Q.truc(0, 1, 0, this.quay), g3(SO.xoay)), go = this.raChung([x[SO.goc], x[SO.goc + 1], x[SO.goc + 2]]); qw[0] = goc; tw[0] = go;
    const noi = (i, q) => { const c = cha[i], w = Q.nhan(qw[c], q), p = V.cong(Q.quay(qw[c], j[i]), tw[c]); qw[i] = w; tw[i] = V.tru(p, Q.quay(w, j[i])); return p; }, dat = (i, w) => { const c = cha[i], p = V.cong(Q.quay(qw[c], j[i]), tw[c]); qw[i] = w; tw[i] = V.tru(p, Q.quay(w, j[i])); return p; };
    noi(1, g3(SO.hong)); noi(2, g3(SO.lung)); noi(3, g3(SO.nguc)); noi(4, g3(SO.co)); noi(5, g3(SO.dau));
    for (let b = 0; b < 2; b++) {
      const T = bo.tay[b], o = SO.tay[b], I = T.i, s = b ? -1 : 1; noi(I[0], Q.goc(0, 0, s * x[SO.vai + b])); const c = cha[I[1]], S = V.cong(Q.quay(qw[c], j[I[1]]), tw[c]);
      const vg = (i) => Q.quay(goc, [x[o + i], x[o + i + 1], x[o + i + 2]]); let D = V.cong(vg(0), go), h = V.chuan(vg(3)), nn = V.chuan(vg(6)); const K = V.cong(vg(9), go); let u = V.tru(D, S), l = V.dai(u); const mx = (T.l1 + T.l2) * 0.995; if (l > mx) { u = V.chuan(u).map((a) => a * mx); D = V.cong(S, u); l = mx; } l = Math.max(l, Math.abs(T.l1 - T.l2) + 0.03); const ud = V.chuan(u), co = kep((T.l1 * T.l1 + l * l - T.l2 * T.l2) / (2 * T.l1 * l), -1, 1), si = Math.sqrt(1 - co * co); let pk = V.tru(K, S); pk = V.chuan(V.cong(pk, ud, -V.cham(pk, ud))); const E = V.cong(V.cong(S, ud, co * T.l1), pk, si * T.l1);
      const q1 = Q.nhan(Q.tu(Q.quay(qw[c], T.a), V.chuan(V.tru(E, S))), qw[c]); dat(I[1], q1); const q2 = Q.nhan(Q.tu(Q.quay(q1, T.b), V.chuan(V.tru(D, E))), q1); dat(I[2], q2);
      nn = V.chuan(V.cong(nn, h, -V.cham(nn, h))); const xx = V.chuan(V.cheo(nn, h)), q3 = Q.nhan(Q.coso(xx, h, V.cheo(xx, h)), T.nguoc); dat(I[3], q3); // cẳng tay xoắn theo bàn tay một phần cho cổ tay khỏi gãy
      const ct = Q.tron(q2, Q.nhan(Q.tu(Q.quay(q3, T.b), V.chuan(V.tru(D, E))), q3), 0.42); dat(I[2], ct); dat(I[3], q3);
      const cg = [x[o + 12], x[o + 13], x[o + 14]]; const ng = (i1, i2, tr, g, k2) => { noi(i1, Q.truc(...tr, g)); noi(i2, Q.truc(...tr, g * k2)); }; ng(I[4], I[5], T.cong.cai, cg[2] * 0.7, 1.1); ng(I[6], I[7], T.cong.tro, cg[0] * (cg[0] > 0 ? 0.82 : 0.6), 1.6); ng(I[8], I[9], T.cong.ba, cg[1] * (cg[1] > 0 ? 0.82 : 0.6), 1.6);
    }
    for (let i = 0; i < n; i++) { const [a, b, c, w] = qw[i], t = tw[i], o = i * 12; M[o] = 1 - 2 * (b * b + c * c); M[o + 1] = 2 * (a * b - c * w); M[o + 2] = 2 * (a * c + b * w); M[o + 3] = t[0]; M[o + 4] = 2 * (a * b + c * w); M[o + 5] = 1 - 2 * (a * a + c * c); M[o + 6] = 2 * (b * c - a * w); M[o + 7] = t[1]; M[o + 8] = 2 * (a * c - b * w); M[o + 9] = 2 * (b * c + a * w); M[o + 10] = 1 - 2 * (a * a + b * b); M[o + 11] = t[2]; }
  }
  /** Ma trận 4x4 (cột trước) của một đốt, đã dời gốc về điểm p (toạ độ khung gốc). */
  mt(ten, p = [0, 0, 0], ti = 1) { const i = this.bo.ix[ten], M = this.M, o = i * 12, r = new Float32Array(16); for (let c = 0; c < 3; c++) for (let h = 0; h < 3; h++) r[c * 4 + h] = M[o + h * 4 + c] * ti; for (let h = 0; h < 3; h++) r[12 + h] = M[o + h * 4] * p[0] + M[o + h * 4 + 1] * p[1] + M[o + h * 4 + 2] * p[2] + M[o + h * 4 + 3]; r[15] = 1; return r; }
  diem(ten, p) { const i = this.bo.ix[ten]; return V.cong(Q.quay(this.qw[i], p), this.tw[i]); }
  matDau() { return this.diem('dau', this.bo.mat); }
  get liecMat() { return [this.x[SO.liec], this.x[SO.liec + 1]]; }
  get khepMi() { return this.x[SO.mi]; }
}
// ───────── thư viện cử chỉ. w: độ vào thế 0..1; u: giây đã qua
const huongTay = (me, v, b) => { const p = me.veRieng(v.dich || [0, 1, 0]), s = [b ? -0.2 : 0.2, 0.61, 0.06], h = V.chuan(V.tru(p, s)); return { h, s }; };
const benGan = (me, v) => (v.ben ??= me.veRieng(v.dich || [0, 1, 0])[0] > 0 ? 0 : 1);
/** Chỉ tay nhìn từ mắt mình: tay giơ lên ngang tầm nhìn, đầu ngón trỏ nhắm đúng vào người bị chỉ. */
const chiNhat = (me, v, u, w, datThang) => { const b = benGan(me, v), g = b ? -1 : 1, p = me.veRieng(v.dich || [0, 1, 0]), a = kep(Math.atan2(p[0], p[2]), -1.9, 1.9), s = [g * 0.2, 0.61, 0.06], d = V.chuan([Math.sin(a) * 0.90 - g * 0.10 * Math.cos(a), 0.40, Math.cos(a) * 0.90 + g * 0.10 * Math.sin(a)]), D = V.cong(s, d, 0.47 + 0.02 * Math.sin(u * 7) * muot(0.3, 0.6, u) - 0.12 * (1 - muot(0, 0.22, u))), h = V.chuan(V.tru(p, D)), nn = V.chuan([-g * 0.55 * Math.cos(a), -0.80, g * 0.55 * Math.sin(a)]); datThang(b, [...D, ...h, ...V.chuan(V.cong(nn, h, -V.cham(nn, h))), g * 0.46 * Math.cos(a), 0.34, -g * 0.46 * Math.sin(a) + 0.04, -0.62, 0.95, 0.75], w); };
export const CU_CHI = {
  gat: ({ cg, u, w, m }) => { cg(SO.dau, 0.20 * m * Math.sin(u * 9.5) * w + 0.06 * w); cg(SO.co, 0.05 * m * Math.sin(u * 9.5 - 0.4) * w); },
  lac: ({ cg, u, w, m }) => { cg(SO.dau, 0.03 * w, 0.30 * m * Math.sin(u * 9.0) * w, 0.04 * Math.sin(u * 9 + 1) * w); cg(SO.co, 0, 0.08 * m * Math.sin(u * 9 - 0.4) * w); },
  nhun: ({ d, cg, w, datTay }) => { d[SO.vai] += 0.26 * w; d[SO.vai + 1] += 0.26 * w; cg(SO.dau, 0.03 * w, 0, 0.16 * w); for (const b of [0, 1]) datTay(b, { p: [0.33, 0.50, 0.30], h: [0.62, 0.25, 0.74], n: [-0.15, 0.95, -0.25], k: [0.44, 0.26, -0.05], c: [-0.35, -0.2, -0.2] }, w); },
  // chỉ tay: vươn thẳng, ngón trỏ duỗi, người đổ theo
  chi: ({ me, v, u, w, cg, datThang }) => { if (me.minhNhin) return chiNhat(me, v, u, w, datThang); const b = benGan(me, v), { h, s } = huongTay(me, v, b), da = 0.44 + 0.03 * Math.sin(u * 7) * muot(0.3, 0.6, u), g = b ? -1 : 1, p = V.cong(s, h, da), nn = V.chuan([-g * 0.55, -0.80, 0]), z = V.cong(p, h, 0); const lui = 1 - muot(0, 0.22, u); datThang(b, [z[0] - h[0] * 0.10 * lui, z[1] + 0.05 * lui, z[2] - h[2] * 0.10 * lui, ...h, ...V.chuan(V.cong(nn, h, -V.cham(nn, h))), g * 0.44, 0.30, 0.06, -0.62, 0.95, 0.75], w); cg(SO.lung, 0.10 * w, 0.10 * h[0] * w); cg(SO.nguc, 0.07 * w, 0.26 * h[0] * w); },
  // giơ tay bỏ phiếu
  gio: ({ w, datTay, v, cg, u }) => { const b = v.ben ?? 1; datTay(b, { p: [0.27, 0.93 + 0.012 * Math.sin(u * 5), 0.16], h: [0.04, 1, 0.08], n: [-0.1, 0.05, 1], k: [0.50, 0.55, 0.10], c: [-0.5, -0.5, -0.2] }, w); cg(SO.nguc, -0.04 * w, 0, (b ? 1 : -1) * 0.07 * w); },
  nghi: ({ w, datTay, cg, v, u }) => { const b = v.ben ?? 1; datTay(b, { p: [0.075, 0.672 + 0.006 * Math.sin(u * 2.2), 0.300], h: [-0.35, 0.88, 0.05], n: [-0.45, 0.1, -0.88], k: [0.34, 0.24, 0.16], c: [0.18 + 0.12 * Math.sin(u * 3.1), 0.95, 0.5] }, w); datTay(1 - b, { p: [0.02, 0.41, 0.31], h: [-0.96, 0.05, 0.16], n: [0, -0.2, -0.96], k: [0.42, 0.24, 0.05], c: [0.4, 0.5, 0.3] }, w); cg(SO.dau, 0.10 * w, 0, (b ? 1 : -1) * -0.09 * w); },
  giat: ({ w, cg, d, datTay, u }) => { const g = Math.exp(-u * 1.2); cg(SO.lung, -0.20 * w * g); cg(SO.nguc, -0.16 * w * g); cg(SO.dau, -0.12 * w * g); d[SO.goc + 1] += 0.035 * w * Math.exp(-u * 7); d[SO.vai] += 0.2 * w; d[SO.vai + 1] += 0.2 * w; for (const b of [0, 1]) datTay(b, { p: [0.20, 0.66, 0.34], h: [0.05, 0.9, 0.35], n: [-0.1, -0.2, 1], k: [0.46, 0.34, 0], c: [-0.5, -0.45, -0.3] }, w); },
  cuoi: ({ w, cg, u, d }) => { const g = Math.abs(Math.sin(u * 8.5)); cg(SO.dau, -0.17 * w + 0.05 * g * w); cg(SO.nguc, (-0.07 + 0.07 * g) * w); d[SO.vai] += (0.06 + 0.08 * g) * w; d[SO.vai + 1] += (0.06 + 0.08 * g) * w; d[SO.mi] = Math.max(d[SO.mi], 0.42 * w); },
  gian: ({ w, cg, u, datTay, d }) => { const g = Math.abs(Math.sin(u * 5.2)); cg(SO.lung, 0.16 * w); cg(SO.nguc, 0.10 * w); cg(SO.dau, -0.10 * w, 0.03 * Math.sin(u * 31) * w); for (const b of [0, 1]) datTay(b, { p: [0.21, 0.42 + 0.14 * g, 0.40], h: [-0.25, -0.05, 0.96], n: [-0.96, -0.2, -0.2], k: [0.48, 0.34, 0], c: [1, 1, 0.9] }, w); d[SO.mi] = Math.max(d[SO.mi], 0.30 * w); },
  cheMat: ({ w, cg, datTay, u }) => { for (const b of [0, 1]) datTay(b, { p: [0.095, 0.70, 0.345], h: [-0.42, 0.90, 0.02], n: [-0.1, 0.02, -1], k: [0.40, 0.36, 0.14], c: [0.12, 0.14, 0.1] }, w); cg(SO.dau, 0.22 * w + 0.02 * Math.sin(u * 17) * w); cg(SO.lung, 0.10 * w); },
  khoc: ({ w, cg, datTay, u }) => { const g = Math.sin(u * 7.4); for (const b of [0, 1]) datTay(b, { p: [0.090, 0.685, 0.340], h: [-0.45, 0.88, 0.02], n: [-0.1, 0.02, -1], k: [0.40, 0.34, 0.14], c: [0.15, 0.2, 0.1] }, w); cg(SO.dau, (0.34 + 0.05 * g) * w); cg(SO.nguc, (0.10 + 0.04 * g) * w); },
  // hai tay chắp vái
  vai: ({ w, cg, datTay, u }) => { const g = 0.5 - 0.5 * Math.cos(u * 3.4); for (const b of [0, 1]) datTay(b, { p: [0.022, 0.60 - 0.06 * g, 0.34 + 0.05 * g], h: [-0.05, 0.94, 0.33], n: [-1, 0, 0], k: [0.42, 0.34, 0.02], c: [-0.6, -0.6, -0.1] }, w); cg(SO.dau, (0.12 + 0.28 * g) * w); cg(SO.lung, (0.05 + 0.16 * g) * w); },
  // mở nhìn trong bát nước, ngẩng tay trên bát
  soi: ({ w, cg, datTay, u }) => { for (const b of [0, 1]) datTay(b, { p: [0.13 + 0.05 * Math.sin(u * 2 + b * 3), 0.50 + 0.02 * Math.sin(u * 2.6 + b), 0.42 + 0.05 * Math.cos(u * 2 + b * 3)], h: [-0.35, 0.05, 0.93], n: [-0.1, -1, 0], k: [0.46, 0.36, 0.02], c: [0.12, 0.16, 0.1] }, w); cg(SO.dau, 0.20 * w); cg(SO.lung, 0.10 * w); },
  // cầm đồ giơ ra (lọ thuốc, dao găm, mồi lửa)
  cam: ({ w, datTay, v, cg, u }) => { const b = v.ben ?? 1; datTay(b, { p: [0.19, 0.63 + 0.012 * Math.sin(u * 3), 0.42], h: [-0.35, 0.30, 0.88], n: [-0.94, 0.05, -0.30], k: [0.46, 0.34, 0.0], c: [0.8, 0.8, 0.7] }, w); cg(SO.nguc, 0, (b ? 1 : -1) * 0.05 * w); },
  // vung tay ném: lấy đà ra sau rồi quăng tới đích
  nem: ({ me, v, u, s, w, datThang, cg }) => { const b = v.ben ?? 1, g = b ? -1 : 1, { h } = huongTay(me, v, b), da = muot(0, 0.42, u), qu = muot(0.50, 0.64, u), a = [g * 0.33, 0.86, -0.06], z = V.cong([g * 0.18, 0.66, 0.08], h, 0.46), p = V.tron(a, z, qu); datThang(b, [...p, ...V.chuan(V.tron([g * 0.05, 1, -0.25], h, qu)), ...V.chuan(V.tron([0, 0.2, 1], [0, -1, 0.1], qu)), g * 0.52, 0.60, -0.05, 0.7 * (1 - qu), 0.75 * (1 - qu), 0.6 * (1 - qu)], w * Math.max(da, 0.2)); cg(SO.nguc, (-0.12 * da + 0.30 * qu) * w, -g * (0.35 * da - 0.62 * qu) * w); cg(SO.lung, (-0.06 * da + 0.20 * qu) * w); },
  // giương súng: hai tay nâng, ngắm rồi giật
  giuong: ({ me, v, u, w, datThang, cg }) => { const { h } = huongTay(me, v, 1), gi = v.ban ? Math.exp(-(u - v.ban) * 9) * (u > v.ban ? 1 : 0) : 0, x = V.chuan(V.cheo([0, 1, 0], h)), len = [0.012 * Math.sin(u * 1.7), 0.010 * Math.sin(u * 2.3), 0], g = V.cong([-0.115, 0.735, 0.13], len), sau = V.cong(V.cong(g, h, 0.17 - 0.09 * gi), x, 0), tr = V.cong(V.cong(g, h, 0.385 - 0.09 * gi), [0.02, -0.020 + 0.03 * gi, 0]); datThang(1, [sau[0], sau[1] - 0.05, sau[2], ...V.chuan(V.cong(h, [0, 0.35, 0])), ...V.chuan([0.96, 0, 0.1]), -0.42, 0.42, -0.05, 0.55, 0.9, 0.7], w); datThang(0, [tr[0], tr[1] - 0.05, tr[2], ...V.chuan(V.cong(h, [-0.25, 0.25, 0])), ...V.chuan([-0.25, 0.95, 0]), 0.36, 0.28, 0.16, 0.6, 0.6, 0.4], w); cg(SO.dau, -0.02, 0, -0.16 * w); cg(SO.nguc, (-0.02 - 0.16 * gi) * w, 0.12 * w); },
  // uống cạn chén
  uong: ({ w, datTay, u, cg }) => { const g = muot(0.35, 0.8, u) * muot(0, 0.4, 1.9 - u); datTay(1, { p: [0.095, 0.58 + 0.10 * g, 0.385 - 0.02 * g], h: [-0.62, 0.45, 0.35], n: [-0.6, 0.1, -0.7], k: [0.46, 0.40, 0.04], c: [0.7, 0.75, 0.5] }, w); cg(SO.dau, -0.30 * g * w); cg(SO.nguc, -0.08 * g * w); },
  vo: ({ w, datTay, u }) => { const g = Math.abs(Math.sin(u * 9)); for (const b of [0, 1]) datTay(b, { p: [0.03 + 0.10 * g, 0.57, 0.40], h: [-0.15, 0.55, 0.82], n: [-1, 0.05, 0], k: [0.46, 0.30, 0], c: [-0.5, -0.5, -0.1] }, w); },
  // gảy chòm lửa ra (người giữ chức trưởng làng, người gọi hồn...)
  dang: ({ w, datTay, u, cg }) => { for (const b of [0, 1]) datTay(b, { p: [0.36, 0.78 + 0.02 * Math.sin(u * 3 + b), 0.22], h: [0.35, 0.85, 0.40], n: [-0.25, 0.45, 0.85], k: [0.48, 0.36, -0.05], c: [-0.45, -0.35, -0.3] }, w); cg(SO.dau, -0.22 * w); cg(SO.nguc, -0.10 * w); },
  om: ({ me, w, datTay, u, cg }) => { const cao = me.minhNhin ? 0.19 : 0; for (const b of [0, 1]) datTay(b, { p: [0.052, 0.455 + cao + 0.008 * Math.sin(u * 19), 0.40 + cao * 0.45], h: [-0.55, 0.25, 0.8], n: [-0.8, 0.35, -0.2], k: [0.46, 0.30, 0], c: [0.45, 0.5, 0.3] }, w); cg(SO.dau, 0.22 * w); cg(SO.lung, 0.05 * w); },
  // gục xuống: nghiêng đổ sang bên rồi nằm yên
  nga: ({ d, cg, u, v, datTay, w }) => { const g = v.ben ? -1 : 1, r = Math.min(1, u / 0.75), e = r * r, n = u > 0.75 ? Math.exp(-(u - 0.75) * 6) * Math.cos((u - 0.75) * 15) * 0.05 : 0; d[SO.xoay + 2] += -g * (1.36 * e - n); d[SO.goc] += g * 0.30 * e; d[SO.goc + 1] += 0.045 * e; cg(SO.dau, 0.28 * e, 0, -g * 0.22 * e); cg(SO.lung, 0.16 * e, 0, -g * 0.10 * e); datTay(0, { p: [0.22, 0.42, 0.40], h: [0.1, -0.2, 1], n: [-0.3, -0.9, 0.2], k: [0.4, 0.25, 0.1], c: [0.35, 0.4, 0.2] }, e); datTay(1, { p: [0.20, 0.50, 0.36], h: [-0.2, 0.1, 1], n: [-0.3, -0.9, 0.2], k: [0.4, 0.3, 0.1], c: [0.35, 0.4, 0.2] }, e); d[SO.mi] = 1; },
};
export { SO };
