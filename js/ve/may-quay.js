// Máy quay: hai kiểu. Nhìn bằng mắt nhân vật (góc trả về có nhat: true): mắt đặt tại chỗ ngồi, người chơi tự quay đầu, chuyện xảy ra thì đầu ngoảnh theo.
// Nhìn từ ngoài: mỗi góc máy là một hàm theo thời gian; đổi góc thì trượt êm hoặc cắt thẳng; có rung tay nhẹ, giật khi nổ, và người xem kéo để nhìn quanh.
import { M4, chuan, cheo, tru } from './gl.js';
import { V, kep, muot, song } from './toan.js';
/** Cổ quay ngang được chừng này về mỗi bên, cúi và ngửa được chừng này (radian). */
const QUAY = 2.05, CUI = 0.62, NGUA = 0.80;
export class MayQuay {
  constructor() { Object.assign(this, { mat: [0, 0.6, 1.4], toi: [0, 0.5, 0], fov: 46, nghieng: 0, cu: null, goc: null, t: 0, trong: 0, rungM: 0, keo: [0, 0], keoV: [0, 0], dangKeo: false, giuKeo: 0, tl: 1.6, tay: 1, phong: 1, dau: [0, 0], dauV: [0, 0], ngo: null, tuNhin: -1e9, nghiengDich: 0, nhat: false }); }
  /** Đặt góc máy mới. f(t, tl): { mat, toi, fov }; ms: thời gian trượt, 0 là cắt. */
  sang(f, ms = 1400, ten = '') { this.cu = ms > 0 && this.goc ? { mat: [...this.mat0], toi: [...this.toi0], fov: this.fov0 } : null; this.goc = f; this.ten = ten; this.t = 0; this.trong = ms / 1000; }
  giat(m) { this.rungM = Math.max(this.rungM, m); }
  /** Ngoảnh đầu tới một hướng (so với hướng nhìn vào lửa) trong s giây, êm lúc đi lẫn lúc dừng. */
  ngoanh(ngang, doc, s = 0.9) { const a = [...this.dau], b = [kep(ngang, -QUAY, QUAY), kep(doc, -CUI, NGUA)], xa = Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]); if (xa < 0.004) return; this.dauV = [0, 0]; this.ngo = { a, b, t: 0, s: s * (0.55 + 0.45 * Math.min(1, xa / 0.9)) }; }
  /** Người chơi kéo để quay đầu: d là góc thêm vào. */
  quayDau(ngang, doc, dt = 0) { this.ngo = null; this.tuNhin = performance.now(); const c = [...this.dau]; this.dau = [kep(c[0] + ngang, -QUAY, QUAY), kep(c[1] + doc, -CUI, NGUA)]; if (dt > 0) this.dauV = [this.dauV[0] * 0.6 + ((this.dau[0] - c[0]) / dt) * 0.4, this.dauV[1] * 0.6 + ((this.dau[1] - c[1]) / dt) * 0.4]; }
  nhip(dt, tl) {
    this.tl = tl; this.t += dt; this.gio = (this.gio || 0) + dt; const q = this.goc ? this.goc(this.t, tl) : { mat: this.mat, toi: this.toi, fov: this.fov }; this.nhat = !!q.nhat; this.nghieng += (this.nghiengDich - this.nghieng) * (1 - Math.exp(-dt * 4)); let m = q.mat, g = q.toi, f = q.fov ?? 46;
    if (q.nhat) { // đầu ngoảnh theo chuyện đang xảy ra, hoặc trôi nốt theo đà kéo tay
      if (this.ngo) { const n = this.ngo; n.t += dt; const u = kep(n.t / n.s, 0, 1), e = u * u * u * (u * (u * 6 - 15) + 10); this.dau = [n.a[0] + (n.b[0] - n.a[0]) * e, n.a[1] + (n.b[1] - n.a[1]) * e]; if (u >= 1) this.ngo = null; } else if (!this.dangKeo && Math.abs(this.dauV[0]) + Math.abs(this.dauV[1]) > 0.002) { const k = Math.exp(-dt * 5); this.dau = [kep(this.dau[0] + this.dauV[0] * dt, -QUAY, QUAY), kep(this.dau[1] + this.dauV[1] * dt, -CUI, NGUA)]; this.dauV = [this.dauV[0] * k, this.dauV[1] * k]; }
      const y = q.huong[0] - this.dau[0], p = q.huong[1] + this.dau[1]; g = V.cong(m, [Math.sin(y) * Math.cos(p) * 3, Math.sin(p) * 3, Math.cos(y) * Math.cos(p) * 3]); } if (this.cu) { const k = this.trong ? kep(this.t / this.trong, 0, 1) : 1, e = k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2; // trượt theo cung quanh lửa, không cắt ngang đống lửa
      const a = this.cu.mat, r0 = Math.hypot(a[0], a[2]), r1 = Math.hypot(m[0], m[2]), g0 = Math.atan2(a[0], a[2]); let g1 = Math.atan2(m[0], m[2]); while (g1 - g0 > Math.PI) g1 -= 2 * Math.PI; while (g1 - g0 < -Math.PI) g1 += 2 * Math.PI; const gg = g0 + (g1 - g0) * e, rr = r0 + (r1 - r0) * e; m = q.thang ? V.tron(a, m, e) : [Math.sin(gg) * rr, a[1] + (m[1] - a[1]) * e, Math.cos(gg) * rr]; g = V.tron(this.cu.toi, g, e); f = this.cu.fov + (f - this.cu.fov) * e; if (k >= 1) this.cu = null; }
    this.mat0 = m; this.toi0 = g; this.fov0 = f;
    // người xem kéo nhìn quanh, thả tay một lúc thì từ từ về lại
    if (!this.dangKeo) { this.giuKeo -= dt; if (this.giuKeo < 0) { const k = Math.exp(-dt * 1.6); this.keo[0] *= k; this.keo[1] *= k; } } const t = this.gio, r = this.tay * 0.010, L = V.dai(V.tru(g, m)); let e = [m[0] + r * song(t * 0.7, 1), m[1] + r * song(t * 0.6, 4), m[2] + r * song(t * 0.65, 7)], n = [g[0] + r * 0.7 * song(t * 0.8, 2), g[1] + r * 0.7 * song(t * 0.75, 5), g[2] + r * 0.7 * song(t * 0.7, 8)]; const [kx, ky] = this.keo; if (!q.nhat && Math.abs(kx) + Math.abs(ky) > 1e-4) { const d = V.tru(e, n), y = Math.atan2(d[0], d[2]) + kx, l = Math.hypot(d[0], d[2]), p = kep(Math.atan2(d[1], l) + ky, 0.02, 1.35), R = V.dai(d); e = [n[0] + Math.sin(y) * Math.cos(p) * R, Math.max(0.25, n[1] + Math.sin(p) * R), n[2] + Math.cos(y) * Math.cos(p) * R]; }
    if (this.rungM > 0.0005) { const w = this.rungM; this.rungM *= Math.exp(-dt * 5.5); e = V.cong(e, [Math.sin(t * 61) * w, Math.sin(t * 53 + 1) * w, Math.sin(t * 47 + 2) * w]); n = V.cong(n, [Math.sin(t * 57 + 3) * w, Math.sin(t * 49 + 4) * w, 0]); }
    e[1] = Math.max(e[1], 0.16); this.mat = e; this.toi = n; this.fov = f / this.phong; void L; return this;
  }
  /** Dựng ma trận. Phần màn hình bị bảng che (duoi, phai: 0..1) thì dồn hình vào chỗ còn trống. */
  khung(W, H) { const d = this.duoi || 0, ph = this.phai || 0, e = this.mat, z = chuan(tru(e, this.toi)); let x = chuan(cheo([0, 1, 0], z)); let y = cheo(z, x); if (Math.abs(this.nghieng) > 1e-4) { const c = Math.cos(this.nghieng), s = Math.sin(this.nghieng), a = x; x = V.cong(a.map((v) => v * c), y, s); y = V.cong(y.map((v) => v * c), a, -s); } this.x = x; this.y = y; this.z = z; const fy = 2 * Math.atan(Math.tan((this.fov * Math.PI) / 360) / (1 - d)); this.vp = M4.nhan(M4.phoiCanh(fy, W / H, 0.07, 1600), M4.truc(e, x, y, z)); const m = this.vp; for (let c = 0; c < 16; c += 4) { m[c] -= ph * m[c + 3]; m[c + 1] += d * m[c + 3]; } this.kf = 1 / Math.tan(fy / 2) / 2; return this.vp; }
  /** Điểm trong cảnh -> phần trăm màn hình [x, y, trước mặt không, xa]. */
  chieu(p) { const m = this.vp, w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; return [(m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w * 0.5 + 0.5, 0.5 - ((m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w) * 0.5, w > 0.1, w]; }
}
