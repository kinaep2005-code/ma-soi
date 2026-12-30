// Máy quay: mỗi góc máy là một hàm theo thời gian; đổi góc thì trượt êm hoặc cắt thẳng; có rung tay nhẹ, giật khi nổ, và người xem kéo để nhìn quanh.
import { M4, chuan, cheo, tru } from './gl.js';
import { V, kep, muot, song } from './toan.js';
export class MayQuay {
  constructor() { Object.assign(this, { mat: [0, 0.6, 1.4], toi: [0, 0.5, 0], fov: 46, nghieng: 0, cu: null, goc: null, t: 0, trong: 0, rungM: 0, keo: [0, 0], keoV: [0, 0], dangKeo: false, giuKeo: 0, tl: 1.6, tay: 1, phong: 1 }); }
  /** Đặt góc máy mới. f(t, tl): { mat, toi, fov }; ms: thời gian trượt, 0 là cắt. */
  sang(f, ms = 1400, ten = '') { this.cu = ms > 0 && this.goc ? { mat: [...this.mat0], toi: [...this.toi0], fov: this.fov0 } : null; this.goc = f; this.ten = ten; this.t = 0; this.trong = ms / 1000; }
  giat(m) { this.rungM = Math.max(this.rungM, m); }
  nhip(dt, tl) {
    this.tl = tl; this.t += dt; this.gio = (this.gio || 0) + dt; const q = this.goc ? this.goc(this.t, tl) : { mat: this.mat, toi: this.toi, fov: this.fov }; let m = q.mat, g = q.toi, f = q.fov ?? 46; if (this.cu) { const k = this.trong ? kep(this.t / this.trong, 0, 1) : 1, e = k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2; // trượt theo cung quanh lửa, không cắt ngang đống lửa
      const a = this.cu.mat, r0 = Math.hypot(a[0], a[2]), r1 = Math.hypot(m[0], m[2]), g0 = Math.atan2(a[0], a[2]); let g1 = Math.atan2(m[0], m[2]); while (g1 - g0 > Math.PI) g1 -= 2 * Math.PI; while (g1 - g0 < -Math.PI) g1 += 2 * Math.PI; const gg = g0 + (g1 - g0) * e, rr = r0 + (r1 - r0) * e; m = q.thang ? V.tron(a, m, e) : [Math.sin(gg) * rr, a[1] + (m[1] - a[1]) * e, Math.cos(gg) * rr]; g = V.tron(this.cu.toi, g, e); f = this.cu.fov + (f - this.cu.fov) * e; if (k >= 1) this.cu = null; }
    this.mat0 = m; this.toi0 = g; this.fov0 = f;
    // người xem kéo nhìn quanh, thả tay một lúc thì từ từ về lại
    if (!this.dangKeo) { this.giuKeo -= dt; if (this.giuKeo < 0) { const k = Math.exp(-dt * 1.6); this.keo[0] *= k; this.keo[1] *= k; } } const t = this.gio, r = this.tay * 0.010, L = V.dai(V.tru(g, m)); let e = [m[0] + r * song(t * 0.7, 1), m[1] + r * song(t * 0.6, 4), m[2] + r * song(t * 0.65, 7)], n = [g[0] + r * 0.7 * song(t * 0.8, 2), g[1] + r * 0.7 * song(t * 0.75, 5), g[2] + r * 0.7 * song(t * 0.7, 8)]; const [kx, ky] = this.keo; if (Math.abs(kx) + Math.abs(ky) > 1e-4) { const d = V.tru(e, n), y = Math.atan2(d[0], d[2]) + kx, l = Math.hypot(d[0], d[2]), p = kep(Math.atan2(d[1], l) + ky, 0.02, 1.35), R = V.dai(d); e = [n[0] + Math.sin(y) * Math.cos(p) * R, Math.max(0.25, n[1] + Math.sin(p) * R), n[2] + Math.cos(y) * Math.cos(p) * R]; }
    if (this.rungM > 0.0005) { const w = this.rungM; this.rungM *= Math.exp(-dt * 5.5); e = V.cong(e, [Math.sin(t * 61) * w, Math.sin(t * 53 + 1) * w, Math.sin(t * 47 + 2) * w]); n = V.cong(n, [Math.sin(t * 57 + 3) * w, Math.sin(t * 49 + 4) * w, 0]); }
    e[1] = Math.max(e[1], 0.16); this.mat = e; this.toi = n; this.fov = f / this.phong; void L; return this;
  }
  /** Dựng ma trận. Phần màn hình bị bảng che (duoi, phai: 0..1) thì dồn hình vào chỗ còn trống. */
  khung(W, H) { const d = this.duoi || 0, ph = this.phai || 0, e = this.mat, z = chuan(tru(e, this.toi)); let x = chuan(cheo([0, 1, 0], z)); const y = cheo(z, x); this.x = x; this.y = y; this.z = z; const fy = 2 * Math.atan(Math.tan((this.fov * Math.PI) / 360) / (1 - d)); this.vp = M4.nhan(M4.phoiCanh(fy, W / H, 0.07, 1600), M4.truc(e, x, y, z)); const m = this.vp; for (let c = 0; c < 16; c += 4) { m[c] -= ph * m[c + 3]; m[c + 1] += d * m[c + 3]; } this.kf = 1 / Math.tan(fy / 2) / 2; return this.vp; }
  /** Điểm trong cảnh -> phần trăm màn hình [x, y, trước mặt không, xa]. */
  chieu(p) { const m = this.vp, w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; return [(m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w * 0.5 + 0.5, 0.5 - ((m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w) * 0.5, w > 0.1, w]; }
}
