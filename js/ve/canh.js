// Cảnh sân đình: nạp mọi thứ, giữ khung vẽ, vẽ từng lớp rồi chỉnh khung cuối.
import { dich, docBin, docAnh, luoi, dem, gan, M4, nghi, choCard, loc } from './gl.js';
import * as S from './canh-glsl.js';
import { DAU } from './glsl.js';
import { CUOI_F, NHOE_F } from './cuoi-glsl.js';
export const MAU_LUA = [1, 0.42, 0.12], MAU_DEN = [1, 0.50, 0.17];

/** Ảnh nhiễu liền mạch 256 điểm, bốn kênh khác nhau, dùng cho mây, sương, vũng nước. */
function anhNhieu(gl) {
  const n = 256, o = new Uint8Array(n * n * 4); let h = 1234567; const r = () => ((h = Math.imul(h ^ (h >>> 15), 2246822519) + 0x9e3779b9) >>> 0) / 4294967296;
  for (let k = 0; k < 4; k++) {
    const F = new Float32Array(n * n); let bi = 0.5;
    for (let c = 4 + k * 2; c <= 128; c *= 2, bi *= 0.56) { const g = Float32Array.from({ length: c * c }, r); for (let y = 0; y < n; y++) { const v = (y * c) / n, j = v | 0, f = v - j, q = f * f * (3 - 2 * f), a = j * c, b = ((j + 1) % c) * c; for (let x = 0; x < n; x++) { const u = (x * c) / n, i = u | 0, e = u - i, p = e * e * (3 - 2 * e), i2 = (i + 1) % c; F[y * n + x] += bi * ((g[a + i] * (1 - p) + g[a + i2] * p) * (1 - q) + (g[b + i] * (1 - p) + g[b + i2] * p) * q); } } }
    let lo = 9, hi = -9; for (const v of F) { if (v < lo) lo = v; if (v > hi) hi = v; } for (let i = 0; i < F.length; i++) o[i * 4 + k] = ((F[i] - lo) / (hi - lo)) * 255;
  }
  const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, n, n, 0, gl.RGBA, gl.UNSIGNED_BYTE, o); loc(gl, gl.TEXTURE_2D, { lap: true }); return t;
}
/** Dải ảnh xếp dọc -> texture nhiều lớp. */
export async function anhLop(gl, url, lop, { srgb = false, ani = 8, rong = 0 } = {}) {
  const im = await docAnh(url, rong), n = im.width, T = gl.TEXTURE_2D_ARRAY, t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(T, t);
  gl.texStorage3D(T, Math.floor(Math.log2(n)) + 1, srgb ? gl.SRGB8_ALPHA8 : gl.RGBA8, n, n, lop); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: false }); c.width = c.height = n;
  for (let i = 0; i < lop; i++) { x.globalCompositeOperation = 'copy'; x.drawImage(im, 0, i * n, n, n, 0, 0, n, n); gl.bindTexture(T, t); gl.texSubImage3D(T, 0, 0, 0, i, n, n, 1, gl.RGBA, gl.UNSIGNED_BYTE, c); if (i % 3 === 2) await nghi(); }
  gl.bindTexture(T, t); gl.generateMipmap(T); gl.texParameteri(T, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(T, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(T, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(T, gl.TEXTURE_WRAP_T, gl.REPEAT); if (gl.ani && ani) gl.texParameterf(T, gl.ani[0], Math.min(gl.ani[1], ani)); im.close && im.close(); return t;
}
export async function anh2(gl, url, { srgb = false, kenh = 4, ...k } = {}) {
  const im = await docAnh(url, k.rong || 0), t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  if (kenh === 1) gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, im); else gl.texImage2D(gl.TEXTURE_2D, 0, srgb ? gl.SRGB8_ALPHA8 : gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); loc(gl, gl.TEXTURE_2D, k); t.w = im.width; t.h = im.height; im.close && im.close(); return t;
}

/** Những ngọn nhỏ liếm quanh đống củi, bên ngọn chính. nh: lệch nhịp cho mỗi ngọn cháy một kiểu. */
const NGON_NHO = [{ x: 0.17, y: 0.085, z: 0.13, cao: 1.02, rong: 0.74, nh: 3 }, { x: -0.18, y: 0.085, z: 0.10, cao: 0.86, rong: 0.70, nh: 8 }, { x: 0.05, y: 0.085, z: -0.20, cao: 1.10, rong: 0.76, nh: 13 }, { x: -0.10, y: 0.125, z: -0.13, cao: 0.94, rong: 0.62, nh: 6 }, { x: 0.01, y: 0.075, z: 0.22, cao: 0.70, rong: 0.60, nh: 11 }];
export class Canh {
  constructor(gl, { nhe = false } = {}) {
    Object.assign(this, { gl, nhe, kho: [], F: null, vat: [], bl: 0, gocLua: [0, 0.8, 0] });
    this.ubo = gl.createBuffer(); this.so = new Float32Array(16 * 2 + 4 * 14); gl.bindBuffer(gl.UNIFORM_BUFFER, this.ubo); gl.bufferData(gl.UNIFORM_BUFFER, this.so.byteLength, gl.DYNAMIC_DRAW); gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, this.ubo);
    this.rong = gl.createVertexArray(); this.nh = anhNhieu(gl);
    // bản đồ bóng: BL cuộn quanh lửa, BH theo hướng trăng hoặc nắng
    this.bl = this._bong(nhe ? 1536 : 2048, nhe ? 160 : 224, true); this.bh = this._bong(nhe ? 768 : 1280, nhe ? 768 : 1280, false);
  }
  _bong(w, h, vong) { const { gl } = this, t = gl.createTexture(), f = gl.createFramebuffer(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, w, h); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, vong ? gl.REPEAT : gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, a, b); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.clear(gl.DEPTH_BUFFER_BIT); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return { t, f, w, h }; }
  /** Dịch một cặp shader, gắn khối tham số chung và các ảnh cố định. */
  sh(ten, v, f, ts = []) { const { gl } = this, p = dich(gl, ten, v, f, ts); this.kho.push({ ...p, ten }); p.sau = () => { p.xem(); const b = gl.getUniformBlockIndex(p.p, 'Chung'); if (b !== gl.INVALID_INDEX) gl.uniformBlockBinding(p.p, b, 0); gl.useProgram(p.p); for (const [n, k] of [['uBL', 14], ['uBH', 13], ['uNh', 12]]) { const u = p.u(n); if (u) gl.uniform1i(u, k); } }; return p; }
  /** Nạp cảnh. bao(phần xong 0..1). */
  async nap(goc, bao = () => {}) {
    const { gl } = this, A = goc + 'assets/'; let xong = 0; const P = []; const them = (w, p) => { P.push(w); return p.then((r) => { xong += w; bao(xong / tong); return r; }); }; let tong = 1;
    const khoi = this.sh('khoi', S.KHOI_V, S.KHOI_F), nen = this.sh('nen', S.NEN_V, S.NEN_F), la = this.sh('la', S.LA_V, S.LA_F), troi = this.sh('troi', S.PHU_V, S.TROI_F), lua = this.sh('lua', S.LUA_V, S.LUA_F), quang = this.sh('quang', S.QUANG_V, S.QUANG_F), hat = this.sh('hat', S.HAT_V, S.HAT_F), cuoi = this.sh('cuoi', S.PHU_V, DAU + CUOI_F), nhoe = this.sh('nhoe', S.PHU_V, DAU + NHOE_F);
    Object.assign(this, { p: { khoi, nen, la, troi, lua, quang, hat, cuoi, nhoe } });
    const N = this.nhe, max = gl.getParameter(gl.MAX_TEXTURE_SIZE), V = [them(26, docBin(A + 'lang.json')), them(9, docBin(A + 'la.json')), them(2, docBin(A + 'nen.json')), them(7, anhLop(gl, A + 'van-mau.webp', 15, { srgb: true, rong: N ? 512 : 0 })), them(6, anhLop(gl, A + 'van-phap.webp', 15, { rong: N ? 512 : 0 })), them(8, anhLop(gl, A + 'san-mau.webp', 3, { srgb: true, rong: N ? 1024 : 0 })), them(12, anhLop(gl, A + 'san-phap.webp', 3, { rong: N ? 1024 : 0 })), them(5, anh2(gl, A + 'la-mau.webp', { srgb: true, ani: true })), them(4, anh2(gl, A + 'la-phap.webp')), them(2, anh2(gl, A + 'nen-sang.webp', { mip: false })), them(1, anh2(gl, A + 'nen-mask.webp')), them(3, anh2(gl, A + 'nui.webp', { rong: max < 8192 ? 4096 : 0, mip: false })), them(2, anh2(gl, A + 'lua.webp', { mip: false }))]; tong = P.reduce((a, b) => a + b, 0);
    const [L, C, D, vm, vp, sm, sp, lm, lp, ns, nm, nui, la_] = await Promise.all(V); this.T = { vm, vp, sm, sp, lm, lp, ns, nm, nui, lua: la_ }; gl.bindTexture(gl.TEXTURE_2D, nui); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    const tinh = ({ m }) => { const b = [dem(gl, m.P), dem(gl, m.N), dem(gl, m.C), dem(gl, m.U), dem(gl, m.S)]; return { v: luoi(gl, [[0, b[0], 4, gl.SHORT, true, 0, 0], [1, b[1], 4, gl.BYTE, true, 0, 0], [2, b[2], 4, gl.UNSIGNED_BYTE, true, 0, 0], [3, b[3], 2, gl.HALF_FLOAT, false, 0, 0], [4, b[4], 4, gl.UNSIGNED_BYTE, true, 0, 0]], m.T), n: m.T.length }; };
    this.lang = tinh(L); await nghi(); this.cay = tinh(C); await nghi(); this.dat = { v: luoi(gl, [[0, dem(gl, D.m.P), 3, gl.FLOAT, false, 0, 0], [1, dem(gl, D.m.N), 4, gl.BYTE, true, 0, 0]], D.m.T), n: D.m.T.length };
    const Q = D.mt.den.map(([k, x, y, z, q]) => [x, y, z, { long: 1.5, nen: 0.42, nha: 1.5, trong: 2.6 }[k] * Math.sqrt(q || 1)]); this.dnh = { v: luoi(gl, [[0, dem(gl, new Float32Array(Q.flat())), 4, gl.FLOAT, false, 0, 0, false, 1]]), n: Q.length };
    for (const k in this.p) { while (!this.p[k].xong()) await nghi(8); this.p[k].sau(); await nghi(); }
    const g = (p, ...a) => { gl.useProgram(p.p); a.forEach(([n, k]) => gl.uniform1i(p.u(n), k)); }; g(khoi, ['uVM', 0], ['uVP2', 1]); g(nen, ['uVM', 0], ['uVP2', 1], ['uMa', 2], ['uLM', 3]); g(la, ['uLa', 0], ['uLaP', 1]); g(troi, ['uNui', 0]); g(lua, ['uT', 0]); g(cuoi, ['uA', 0], ['uB', 1]); g(nhoe, ['uA', 0]);
  }
  /** Khung vẽ: ảnh nhiều mẫu -> ảnh thường -> ba tầng nhòe cho quầng sáng. */
  _khung(w, h, mau) {
    if (this.F && this.F.w === w && this.F.h === h && this.F.mau === mau) return this.F; const { gl } = this, F = (this.F = this._xoaKhung() || { w, h, mau });
    const rb = (k) => { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, mau, k, w, h); return r; }; F.ms = gl.createFramebuffer(); F.r1 = rb(gl.RGBA8); F.r2 = rb(gl.DEPTH_COMPONENT24); gl.bindFramebuffer(gl.FRAMEBUFFER, F.ms); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, F.r1); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, F.r2);
    const tx = (a, b) => { const t = gl.createTexture(), f = gl.createFramebuffer(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, a, b); loc(gl, gl.TEXTURE_2D, { mip: false }); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w: a, h: b }; }; F.a = tx(w, h); F.b = []; let a = w, b = h; for (let i = 0; i < 5; i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); F.b.push(tx(a, b)); } F.c = F.b.slice(0, 4).map((q) => tx(q.w, q.h)); return F;
  }
  _xoaKhung() { const { gl, F } = this; if (!F) return null; gl.deleteFramebuffer(F.ms); gl.deleteRenderbuffer(F.r1); gl.deleteRenderbuffer(F.r2); for (const q of [F.a, ...F.b, ...F.c]) { gl.deleteTexture(q.t); gl.deleteFramebuffer(q.f); } this.F = null; return null; }
  /** Ghi khối tham số chung. K: khí hậu, G: khung hình. */
  _so(G, K) {
    const s = this.so, { gl } = this, v = (i, a, w) => { s[32 + i * 4] = a[0]; s[33 + i * 4] = a[1]; s[34 + i * 4] = a[2]; s[35 + i * 4] = w; }; s.set(G.vp, 0); s.set(this.vpb || M4.vuong(-1, 1, -1, 1, 0, 1), 16); const lua = K.lua * (G.lua ?? 1), f = G.rung ?? 1, m = G.mauLua || MAU_LUA;
    v(0, G.mat, G.tg); v(1, [this.gocLua[0] + (G.lech?.[0] || 0), this.gocLua[1], this.gocLua[2] + (G.lech?.[1] || 0)], lua * f); v(2, m, G.bongCao || 1); v(3, K.trang, K.den * (G.den ?? 1)); v(4, MAU_DEN, K.sang); v(5, K.ngay, K.phoi * (G.phoi ?? 1)); v(6, K.troi, K.uot); v(7, K.dat, G.gio ?? 1); v(8, K.suong, K.day); v(9, [K.mu[0], K.mu[1], 0], G.mu ?? 0); v(10, K.huong, 0.9); v(11, K.mauH, G.chop || 0); v(12, [0, 0, 0], 0); v(13, [0, 0, 0], 0);
    gl.bindBuffer(gl.UNIFORM_BUFFER, this.ubo); gl.bufferSubData(gl.UNIFORM_BUFFER, 0, s);
  }
  _tam(p) { const { gl } = this; gl.bindVertexArray(this.rong); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  /** Vẽ một khung. G: { w, h: khổ vẽ; W, H: khổ màn hình; vp, mat, phai, len, tg, ... }, K: khí hậu. */
  ve(G, K) {
    const { gl, p, T } = this, F = this._khung(G.w, G.h, G.mau || 4); this._so(G, K); gan(gl, 12, this.nh); gan(gl, 13, this.bh.t); gan(gl, 14, this.bl.t); this._veBong(G, K);
    gl.bindFramebuffer(gl.FRAMEBUFFER, F.ms); gl.viewport(0, 0, G.w, G.h); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(gl.LEQUAL); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    for (const x of this.vat) x.ve && x.ve(G, K);
    gl.useProgram(p.khoi.p); gan(gl, 0, T.vm, gl.TEXTURE_2D_ARRAY); gan(gl, 1, T.vp, gl.TEXTURE_2D_ARRAY); gl.bindVertexArray(this.lang.v); gl.drawElements(gl.TRIANGLES, this.lang.n, gl.UNSIGNED_INT, 0);
    gl.useProgram(p.nen.p); gan(gl, 0, T.sm, gl.TEXTURE_2D_ARRAY); gan(gl, 1, T.sp, gl.TEXTURE_2D_ARRAY); gan(gl, 2, T.nm); gan(gl, 3, T.ns); gl.bindVertexArray(this.dat.v); gl.drawElements(gl.TRIANGLES, this.dat.n, gl.UNSIGNED_INT, 0);
    gl.useProgram(p.troi.p); gl.uniform1f(p.troi.u('uZ'), 0.999999); gl.uniformMatrix4fv(p.troi.u('uNg'), false, M4.nghich(G.vp)); gl.uniform4f(p.troi.u('uDinh'), ...K.dinh, K.sao); gl.uniform4f(p.troi.u('uChan'), ...K.chan, K.may); gl.uniform4f(p.troi.u('uTrg'), ...HUONG_TRANG, K.mt); gl.uniform4f(p.troi.u('uMay'), ...K.mauMay, K.quang); gan(gl, 0, T.nui); this._tam();
    gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); gl.useProgram(p.la.p); gan(gl, 0, T.lm); gan(gl, 1, T.lp); gl.bindVertexArray(this.cay.v); gl.drawElements(gl.TRIANGLES, this.cay.n, gl.UNSIGNED_INT, 0); for (const x of this.vat) x.veLa && x.veLa(G, K); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    // các lớp sáng cộng thêm
    gl.enable(gl.BLEND); gl.depthMask(false); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR); const lx = [G.phai[0], G.phai[1], G.phai[2]];
    if (K.den > 0.02) { gl.useProgram(p.quang.p); gl.uniform4f(p.quang.u('uX'), ...G.phai, 0); gl.uniform4f(p.quang.u('uY'), ...G.len, 0); gl.bindVertexArray(this.dnh.v); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.dnh.n); }
    for (const x of this.vat) x.veTrong && x.veTrong(G, K);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); { const manh = K.lua * (G.lua ?? 1), xa = NGON_NHO.slice(0, this.nhe ? 2 : 5).map((q) => ({ ...q, d: (q.x - G.mat[0]) ** 2 + (q.z - G.mat[2]) ** 2 })).sort((a, b) => b.d - a.d), dG = G.mat[0] ** 2 + G.mat[2] ** 2; let da = false; for (const q of xa) { if (!da && q.d < dG) { da = true; this.veLua(G, K, { x: 0, y: 0.11, z: 0, cao: 1.95, rong: 1.42, manh, mau: G.mauNgon, chan: 0.11 }); } this.veLua(G, K, { ...q, manh: manh * 0.85, mau: G.mauNgon, chan: 0.14, mot: true }); } if (!da) this.veLua(G, K, { x: 0, y: 0.11, z: 0, cao: 1.95, rong: 1.42, manh, mau: G.mauNgon, chan: 0.11 }); }
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR); gl.bindVertexArray(this.rong); gl.useProgram(p.hat.p); gl.uniform2f(p.hat.u('uMh'), G.w, G.h * G.kf); const hat = (l, n, k) => { gl.uniform4f(p.hat.u('uL'), l, n, k, 0); gl.drawArrays(gl.POINTS, 0, n); }; hat(0, this.nhe ? 60 : 110, G.tan ?? 1); if (K.sang < 0.5) hat(1, this.nhe ? 40 : 80, 1 - K.sang * 2); hat(2, this.nhe ? 90 : 220, 1);
    for (const x of this.vat) x.veSang && x.veSang(G, K);
    gl.depthMask(true); gl.disable(gl.BLEND); this._cuoi(G, K, F);
  }
  /** Một ngọn lửa: ba tấm ảnh xoay theo mắt, lệch khung nhau cho có chiều sâu. */
  veLua(G, K, { x, y, z, cao, rong, manh, mau = [1, 1, 1], chan = 0.05, nh = 0, mot = false }) {
    const { gl, p, T } = this; if (manh < 0.02) return; gl.useProgram(p.lua.p); gan(gl, 0, T.lua); gl.bindVertexArray(this.rong); const u = (n) => p.lua.u(n), d = [G.mat[0] - x, 0, G.mat[2] - z], l = Math.hypot(d[0], d[2]) || 1, ph = [d[2] / l, 0, -d[0] / l], ban = K.sang || 0 /* giữa ban ngày thì ngọn phải đậm hơn mới thấy */, c = cao * (0.62 + 0.38 * Math.min(1, manh + 0.35 * ban)), gio = Math.sin(G.tg * 0.7 + nh) * 0.10 * (G.gio ?? 1);
    gl.uniform3f(u('uPh'), ...ph); gl.uniform3f(u('uMauL'), ...mau); const don = this.nhe || mot, lop = don ? [[0, 0.02, 1, nh & 1]] : [[0.16, -0.12, 0.42, 1], [0, 0, 0.80, 0], [-0.14, 0.13, 0.40, 1]];
    lop.forEach(([t, e, k, lat], i) => { gl.uniform4f(u('uD'), x - (d[0] / l) * t + ph[0] * e, y, z - (d[2] / l) * t + ph[2] * e, rong * (i === 1 || don ? 1 : 0.8)); gl.uniform3f(u('uLe'), c * (i === 1 || don ? 1 : 0.82), gio, 0); gl.uniform4f(u('uK2'), (G.tg * 24 + i * 23 + nh * 17) % 64, k * Math.min(1.25, 0.35 + 0.32 * ban + manh), lat, chan); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); });
  }
  /** Bóng của người và vật di chuyển: quanh lửa, và theo hướng trăng hoặc nắng. */
  _veBong(G, K) {
    const { gl } = this, h = K.huong, l = Math.hypot(...h), d = h.map((x) => x / l), R = 7.2, V = M4.nhin([d[0] * 20, d[1] * 20, d[2] * 20], [0, 0.3, 0]); this.vpb = M4.nhan(M4.vuong(-R, R, -R * 0.75, R * 0.75, 8, 32), V); const s = this.so; s.set(this.vpb, 16); gl.bindBuffer(gl.UNIFORM_BUFFER, this.ubo); gl.bufferSubData(gl.UNIFORM_BUFFER, 64, s, 16, 16); const co = this.vat.filter((x) => x.veBong); if (!co.length) return;
    // không đọc ảnh bóng trong lúc đang vẽ vào nó
    gan(gl, 13, null); gan(gl, 14, null); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.BLEND); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2); for (const [b, k] of [[this.bl, 1], [this.bh, 0]]) { gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); gl.viewport(0, 0, b.w, b.h); gl.clear(gl.DEPTH_BUFFER_BIT); for (const x of co) x.veBong(k, G, K); } gl.disable(gl.POLYGON_OFFSET_FILL); gan(gl, 13, this.bh.t); gan(gl, 14, this.bl.t);
  }
  _cuoi(G, K, F) {
    const { gl, p } = this; gl.bindFramebuffer(gl.READ_FRAMEBUFFER, F.ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, F.a.f); gl.blitFramebuffer(0, 0, G.w, G.h, 0, 0, G.w, G.h, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    // thu nhỏ dần rồi phóng lên dần, cộng lại thành quầng mềm
    gl.useProgram(p.nhoe.p); gl.uniform1f(p.nhoe.u('uZ'), 0); let a = F.a; const di = (q, kieu, n) => { gl.bindFramebuffer(gl.FRAMEBUFFER, q.f); gl.viewport(0, 0, q.w, q.h); gan(gl, 0, a.t); gl.uniform4f(p.nhoe.u('uK'), 1 / a.w, 1 / a.h, kieu, n); this._tam(); a = q; }; F.b.forEach((q, i) => di(q, i ? 1 : 0, 0.64)); a = F.b[4]; for (let i = 3; i >= 0; i--) { gan(gl, 1, F.b[i].t); gl.uniform1i(p.nhoe.u('uB'), 1); di(F.c[i], 2, 0.72); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, G.W, G.H); gl.useProgram(p.cuoi.p); gl.uniform1f(p.cuoi.u('uZ'), 0); gan(gl, 0, F.a.t); gan(gl, 1, F.c[0].t); gl.uniform4f(p.cuoi.u('uC'), 1 / G.w, 1 / G.h, G.net ?? 0.14, G.quang ?? 0.85); gl.uniform4f(p.cuoi.u('uG'), G.goc ?? 0.42, G.tg % 7, 0.014, G.nhoeMo || 0); gl.uniform2f(p.cuoi.u('uK'), G.w, G.h); gl.uniform1f(p.cuoi.u('uTi'), G.w / G.W); gl.uniform4f(p.cuoi.u('uMi'), G.mi ?? 0, G.miMau || 0, G.do ?? 0, G.xam ?? 0); this._tam();
  }
}
export const HUONG_TRANG = (() => { const h = [-0.36, 0.50, -0.80], l = Math.hypot(...h); return h.map((x) => x / l); })();
