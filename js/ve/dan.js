// Dân làng quanh lửa: giữ 12 người, dựng ma trận xương, vẽ áo, tay, mặt nạ, mắt và bóng của họ.
import { thoCam } from './tho-cam.js';
import { docBin, luoi, dem, gan, nghi, M4 } from './gl.js';
import { anhLop } from './canh.js';
import * as S from './nguoi-glsl.js';
import { Bo, Nguoi } from './nguoi.js';
import { V, muot } from './toan.js';
export const CON = ['ty', 'suu', 'dan', 'mao', 'thin', 'ran', 'ngo', 'mui', 'than', 'dau', 'tuat', 'hoi'];
const hx = (s) => [1, 3, 5].map((i) => { const c = parseInt(s.substr(i, 2), 16) / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
/** Mỗi con: màu áo choàng, màu hoa văn viền, kiểu dệt, màu mí, màu tròng mắt, đồng tử dọc. */
export const BO_ANH = {
  ty: ['#4a5058', '#c9a24a', 0, '#6b5c50', '#5a3216', 0], suu: ['#1d2738', '#b3322a', 1, '#24252c', '#4a2812', 0], dan: ['#a14a12', '#e0a83a', 2, '#b8600f', '#d08a1a', 0], mao: ['#7a2233', '#e8d3a4', 3, '#d9c9b4', '#3f9a5a', 1],
  thin: ['#12503c', '#e0b04a', 0, '#1a6044', '#e8b020', 1], ran: ['#46561c', '#d9b23a', 1, '#5f7c28', '#c8d03a', 1], ngo: ['#5a2414', '#2f6a9a', 2, '#6d2a12', '#6a3a16', 0], mui: ['#24506a', '#f0e6cf', 3, '#cdbf9f', '#c89a3a', 0],
  than: ['#6a4416', '#c22f22', 0, '#8a5630', '#7a4a1c', 0], dau: ['#8f1f18', '#f0c04a', 1, '#b3261b', '#e0801a', 0], tuat: ['#5a4630', '#4a9ac0', 2, '#7a481c', '#4a2a10', 0], hoi: ['#8a4a56', '#f3e3c3', 3, '#cf7a76', '#5a7a8a', 0],
};
export class DanLang {
  constructor(canh) { Object.assign(this, { canh, gl: canh.gl, ng: [], vien: 3.4 }); const { gl } = this; this.tx = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tx); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, 78, 14); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); this.so = new Float32Array(78 * 4 * 14); this.uA = new Float32Array(56); this.uV = new Float32Array(56); this.uT = new Float32Array(56); this.uG = new Float32Array(14); this.uK = new Float32Array(56); }
  async nap(goc, bao = () => {}) {
    const { gl, canh } = this, A = goc + 'assets/'; const dan = canh.sh('dan', S.DAN_V, S.DAN_F), danB = canh.sh('danB', S.DAN_BONG_V, S.BONG_F), mn = canh.sh('mn', S.MN_V, S.MN_F), mnB = canh.sh('mnB', S.MN_BONG_V, S.BONG_F), mat = canh.sh('mat', S.MAT_V, S.MAT_F); this.p = { dan, danB, mn, mnB, mat };
    const [D, N, im] = await Promise.all([docBin(A + 'dan.json'), docBin(A + 'mn.json'), anhLop(gl, A + 'mn.webp', 12, { srgb: true, rong: canh.nhe ? 512 : 0 })]); bao(0.7); this.bo = new Bo(D.mt); this.mn = im; const m = D.m, n = N.m;
    this.l = { v: luoi(gl, [[0, dem(gl, m.P), 4, gl.SHORT, true, 0, 0], [1, dem(gl, m.N), 4, gl.BYTE, true, 0, 0], [2, dem(gl, m.B), 4, gl.UNSIGNED_BYTE, true, 0, 0], [3, dem(gl, m.W), 4, gl.UNSIGNED_BYTE, true, 0, 0], [4, dem(gl, m.X), 4, gl.UNSIGNED_SHORT, true, 0, 0]], m.T), n: m.T.length }; this.lb = { v: luoi(gl, [[0, dem(gl, m.bP), 4, gl.SHORT, true, 0, 0], [2, dem(gl, m.bB), 4, gl.UNSIGNED_BYTE, true, 0, 0], [3, dem(gl, m.bW), 4, gl.UNSIGNED_BYTE, true, 0, 0]], m.bT), n: m.bT.length };
    this.ln = { v: luoi(gl, [[0, dem(gl, n.P), 4, gl.SHORT, true, 0, 0], [1, dem(gl, n.N), 4, gl.BYTE, true, 0, 0], [2, dem(gl, n.U), 2, gl.UNSIGNED_SHORT, true, 0, 0]], n.T), vb: luoi(gl, [[0, dem(gl, n.bP), 4, gl.SHORT, true, 0, 0]], n.bT) }; this.moc = Object.fromEntries(N.mt.moc.map((q, i) => [q.ten, { ...q, i }]));
    // cầu mắt
    const P = [], T = [], a = 20, b = 14; for (let i = 0; i <= b; i++) for (let j = 0; j <= a; j++) { const u = (i / b) * Math.PI, w = (j / a) * 2 * Math.PI; P.push(Math.sin(u) * Math.cos(w), Math.sin(u) * Math.sin(w), Math.cos(u)); } for (let i = 0; i < b; i++) for (let j = 0; j < a; j++) { const q = i * (a + 1) + j; T.push(q, q + a + 1, q + 1, q + 1, q + a + 1, q + a + 2); } this.le = { v: luoi(gl, [[0, dem(gl, new Float32Array(P)), 3, gl.FLOAT, false, 0, 0]], new Uint16Array(T)), n: T.length };
    for (const k in this.p) { while (!this.p[k].xong()) await nghi(8); this.p[k].sau(); await nghi(); } const g = (p, ...q) => { gl.useProgram(p.p); q.forEach(([x, k]) => gl.uniform1i(p.u(x), k)); }; g(dan, ['uX', 2], ['uVM', 0], ['uVP2', 1], ['uTc', 3]); this.tc = thoCam(gl); g(danB, ['uX', 2]); g(mn, ['uMn', 0]); bao(1);
  }
  /** Xếp chỗ: ds = [{ id, mat }], ghế của người xem ở phía trước mặt máy quay. dau: chỉ số ghế đặt ở góc 0; R0: vòng ngồi rộng chừng này mét, bỏ trống thì theo số người. */
  xep(ds, dau = 0, R0 = 0) {
    const n = ds.length, R = (this.vien = R0 || 2.15 + 0.115 * n), cu = new Map(this.ng.map((x) => [x.id, x])); this.ng = ds.map((q, i) => { const g = ((i - dau) / n) * 2 * Math.PI, x = cu.get(q.id)?.con === q.mat ? cu.get(q.id) : Object.assign(new Nguoi(this.bo, CON.indexOf(q.mat) + 1), { id: q.id, con: q.mat, trangThai: { sang: 0, sangMau: 0, mo: 0, xam: 0, chay: 0, nut: 0, nutSang: 0, mnRoi: null }, soi: 0 }); x.goc = g; x.dat([Math.sin(g) * R, 0, Math.cos(g) * R], g + Math.PI); x.tNhin ??= [0, 0.7, 0]; return x; }); return this.ng;
  }
  tim(id) { return this.ng.find((x) => x.id === id); }
  nhip(dt) {
    const { gl, so, ng } = this; ng.forEach((x, i) => { x.nhip(dt); so.set(x.M, i * 312); const b = BO_ANH[x.con], t = x.trangThai; b.a ??= hx(b[0]); b.v ??= hx(b[1]); this.uA.set([...b.a, b[2]], i * 4); this.uV.set([...b.v, t.chay], i * 4); this.uT.set([t.sang, t.mo, t.xam, t.sangMau], i * 4); this.uK.set([x.soi, x.long === 'trang' ? 2 : x.long === 'den' ? 1 : 0, 0, 0], i * 4); this.uG[i] = Math.atan2(x.cho[0], x.cho[2]); }); gan(gl, 2, this.tx); if (ng.length) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 78, 14, gl.RGBA, gl.FLOAT, so);
  }
  /** Ma trận mặt nạ trên mặt người, hoặc chỗ nó nằm khi đã rơi. */
  mMn(x) {
    if (x.trangThai.mnRoi) return x.trangThai.mnRoi; const k = x.soi || 0; if (k < 0.001) return x.mt('dau', this.bo.mat, 1.0); const e = muot(0.05, 0.75, k), a = -0.60 * e; // hóa sói: mặt nạ hất lên đỉnh đầu
    return M4.nhan(x.mt('dau', V.cong(this.bo.mat, [0, 0.205 * e, -0.085 * e])), new Float32Array([1, 0, 0, 0, 0, Math.cos(a), Math.sin(a), 0, 0, -Math.sin(a), Math.cos(a), 0, 0, 0, 0, 1]));
  }
  veBong(k, G) {
    const { gl, p, ng } = this; if (!ng.length) return; const hien = ng.filter((x) => x.trangThai.mo < 0.6 && !x.an); gl.useProgram(p.danB.p); gan(gl, 2, this.tx); gl.uniform1f(p.danB.u('uKieu'), k); gl.uniform1i(p.danB.u('uLe'), -1); gl.uniform1fv(p.danB.u('uGoc[0]'), this.uG); gl.bindVertexArray(this.lb.v); if (hien.length === ng.length) gl.drawElementsInstanced(gl.TRIANGLES, this.lb.n, gl.UNSIGNED_SHORT, 0, ng.length); else this._le(p.danB, hien, () => gl.drawElementsInstanced(gl.TRIANGLES, this.lb.n, gl.UNSIGNED_SHORT, 0, 1));
    gl.useProgram(p.mnB.p); gl.bindVertexArray(this.ln.vb); for (const x of hien) { const q = this.moc[x.con]; gl.uniformMatrix4fv(p.mnB.u('uM'), false, this.mMn(x)); gl.uniform2f(p.mnB.u('uKg'), k, Math.atan2(x.cho[0], x.cho[2])); gl.drawElements(gl.TRIANGLES, q.bso, gl.UNSIGNED_SHORT, q.bdau * 2); }
  }
  /** Vẽ lẻ vài người: chép xương của họ lên hàng đầu của ảnh xương phụ. */
  _le(p, ds, ve) { const { gl } = this; for (const x of ds) { const i = this.ng.indexOf(x); gl.uniform1i(p.u('uLe'), i); ve(x, i); } gl.uniform1i(p.u('uLe'), -1); }
  ve(G, K) {
    const { gl, p, ng, canh } = this; if (!ng.length) return; const hien = ng.filter((x) => x.trangThai.mo < 0.98 && !x.an);
    gl.useProgram(p.dan.p); gan(gl, 0, canh.T.vm, gl.TEXTURE_2D_ARRAY); gan(gl, 1, canh.T.vp, gl.TEXTURE_2D_ARRAY); gan(gl, 2, this.tx); gan(gl, 3, this.tc, gl.TEXTURE_2D_ARRAY); gl.uniform4fv(p.dan.u('uMauA[0]'), this.uA); gl.uniform4fv(p.dan.u('uMauV[0]'), this.uV); gl.uniform4fv(p.dan.u('uTr[0]'), this.uT); gl.uniform4fv(p.dan.u('uKh[0]'), this.uK); gl.uniform1i(p.dan.u('uMinh'), ng.findIndex((x) => x.minhNhin)); gl.bindVertexArray(this.l.v); if (hien.length === ng.length) { gl.uniform1i(p.dan.u('uLe'), -1); gl.drawElementsInstanced(gl.TRIANGLES, this.l.n, gl.UNSIGNED_SHORT, 0, ng.length); } else this._le(p.dan, hien, () => gl.drawElementsInstanced(gl.TRIANGLES, this.l.n, gl.UNSIGNED_SHORT, 0, 1));
    const u = p.mn.u; gl.useProgram(p.mn.p); gan(gl, 0, this.mn, gl.TEXTURE_2D_ARRAY); gl.bindVertexArray(this.ln.v); for (const x of ng) { const t = x.trangThai; if (x.minhNhin || (x.an && !t.mnRoi)) continue; const mo = t.mnRoi ? t.mnMo || 0 : t.mo; if (mo > 0.98) continue; const q = this.moc[x.con]; gl.uniformMatrix4fv(u('uM'), false, this.mMn(x)); gl.uniform4f(u('uL'), q.i, t.nut, mo, t.mnRoi ? 0 : t.chay); gl.uniform4f(u('uTr'), t.mnRoi ? 0 : t.sang, 0, t.xam, t.sangMau); gl.uniform3f(u('uCh'), t.nutSang, 0, 0); gl.drawElements(gl.TRIANGLES, q.so, gl.UNSIGNED_INT, q.dau * 4); }
    this.veMat(hien.filter((x) => x.soi < 0.98 && !x.trangThai.mnRoi && !x.minhNhin).map((x) => { const b = BO_ANH[x.con], q = this.moc[x.con]; b.m ??= hx(b[3]); b.t ??= hx(b[4]); return { M: x.mt('dau', this.bo.mat), x: q.mat[0] / 100, y: q.mat[1] / 100, z: 0.040, nghieng: (q.mat[4] * Math.PI) / 180, ly: x.liecMat[0], lp: x.liecMat[1], khep: x.khepMi, tron: b.t, sang: x.matSang || 0, mi: b.m, mo: Math.max(x.trangThai.mo, x.soi), doc: b[5], xam: x.trangThai.xam, ti: 1 }; }));
  }
  /** Vẽ những đôi mắt. Mỗi mục: ma trận đầu, chỗ mắt, độ nghiêng, liếc, khép mí, màu. */
  veMat(ds) {
    const { gl, p } = this, e = p.mat.u; if (!ds.length) return; gl.useProgram(p.mat.p); gl.bindVertexArray(this.le.v); for (const d of ds) { if (d.mo > 0.98) continue; gl.uniform4f(e('uMong'), ...d.tron, d.sang); gl.uniform3f(e('uMi'), ...d.mi); gl.uniform4f(e('uTr2'), d.mo, 0, d.doc, d.xam);
      for (const s of [1, -1]) { const M = M4.nhan(M4.nhan(d.M, doi(s * d.x, d.y, d.z, d.ti)), xoayNho(0.02, s * 0.16, s * d.nghieng)); gl.uniformMatrix4fv(e('uM'), false, M); for (const i of [0, 1, 2]) { gl.uniform4f(e('uQ'), d.ly - s * 0.16, d.lp, d.khep, i); gl.drawElements(gl.TRIANGLES, this.le.n, gl.UNSIGNED_SHORT, 0); } } }
  }
}
const doi = (x, y, z, t = 1) => new Float32Array([t, 0, 0, 0, 0, t, 0, 0, 0, 0, t, 0, x, y, z, 1]);
function xoayNho(x, y, z) { const a = Math.cos(x), b = Math.sin(x), c = Math.cos(y), d = Math.sin(y), e = Math.cos(z), f = Math.sin(z), Z = [e, f, 0, 0, -f, e, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], Y = [c, 0, -d, 0, 0, 1, 0, 0, d, 0, c, 0, 0, 0, 0, 1], X = [1, 0, 0, 0, 0, a, b, 0, 0, -b, a, 0, 0, 0, 0, 1]; return M4.nhan(Y, M4.nhan(X, Z)); }
