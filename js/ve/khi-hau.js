// Giờ trong ngày: mỗi mốc là một bộ ánh sáng, sương, trời; giữa hai mốc thì trộn. Số đo theo cảnh đã dựng trong Blender.
const M = {
  // đêm: trăng xanh lạnh, lửa ấm
  dem: { lua: 1.28, trang: [0.40, 0.50, 0.70], den: 1.25, ngay: [0, 0, 0], sang: 0, phoi: 1.45, troi: [0.034, 0.050, 0.088], dat: [0.020, 0.018, 0.018], suong: [0.0105, 0.0170, 0.034], day: 0.010, mu: [0.020, 0.9, 0], dinh: [0.0038, 0.0072, 0.020], sao: 1, chan: [0.018, 0.030, 0.062], may: 0.55, mauMay: [0.010, 0.015, 0.030], mauH: [0.26, 0.33, 0.46], huong: [-0.36, 0.50, -0.80], uot: 0.55, mt: 1, quang: 0 },
  // canh khuya, lúc bầy sói thức: tối hơn, sương dày, lửa rực
  khuya: { lua: 1.05, trang: [0.42, 0.42, 0.56], den: 0.5, ngay: [0, 0, 0], sang: 0, phoi: 1.25, troi: [0.030, 0.036, 0.066], dat: [0.018, 0.013, 0.013], suong: [0.014, 0.0145, 0.028], day: 0.016, mu: [0.050, 1.1, 0], dinh: [0.0040, 0.0055, 0.016], sao: 0.75, chan: [0.028, 0.026, 0.050], may: 0.8, mauMay: [0.012, 0.012, 0.024], mauH: [0.30, 0.29, 0.38], huong: [-0.36, 0.50, -0.80], uot: 0.6, mt: 1.12, quang: 0 },
  // rạng sáng: sương trắng, chân trời hửng hồng
  rang: { lua: 0.6, trang: [0.05, 0.06, 0.09], den: 0.55, ngay: [1.5, 0.90, 0.55], sang: 0.55, phoi: 1.0, troi: [0.24, 0.26, 0.34], dat: [0.10, 0.08, 0.07], suong: [0.30, 0.27, 0.29], day: 0.0060, mu: [0.045, 1.3, 0], dinh: [0.075, 0.115, 0.23], sao: 0.12, chan: [0.62, 0.40, 0.32], may: 0.75, mauMay: [0.30, 0.22, 0.24], mauH: [1.05, 0.68, 0.42], huong: [0.78, 0.46, -0.20], uot: 0.7, mt: 0.25, quang: 0.7 },
  // ban ngày: nắng sớm vàng, trời trong
  ngay: { lua: 0.10, trang: [0, 0, 0], den: 0.06, ngay: [6.2, 4.7, 3.0], sang: 1, phoi: 0.62, troi: [0.80, 1.02, 1.42], dat: [0.44, 0.36, 0.28], suong: [0.80, 0.86, 0.98], day: 0.0016, mu: [0.003, 1.2, 0], dinh: [0.16, 0.36, 0.86], sao: 0, chan: [1.02, 0.98, 0.94], may: 0.55, mauMay: [1.0, 0.95, 0.90], mauH: [3.7, 2.9, 2.0], huong: [0.78, 0.46, -0.20], uot: 0.32, mt: 0, quang: 1 },
  // chiều tà, lúc cả làng bỏ phiếu: nắng đỏ, lửa bắt đầu nổi
  chieu: { lua: 0.8, trang: [0.02, 0.02, 0.04], den: 0.70, ngay: [3.0, 1.30, 0.55], sang: 0.85, phoi: 0.92, troi: [0.30, 0.25, 0.34], dat: [0.15, 0.10, 0.08], suong: [0.42, 0.25, 0.22], day: 0.0036, mu: [0.010, 1.2, 0], dinh: [0.085, 0.11, 0.28], sao: 0.10, chan: [1.05, 0.46, 0.22], may: 0.85, mauMay: [0.62, 0.28, 0.24], mauH: [1.7, 0.80, 0.38], huong: [0.78, 0.46, -0.20], uot: 0.40, mt: 0.3, quang: 1 },
};
const tron = (a, b, k) => (Array.isArray(a) ? a.map((x, i) => x + (b[i] - x) * k) : a + (b - a) * k);
/** Trộn hai mốc. */
export function giua(a, b, k) {
  const A = typeof a === 'string' ? M[a] : a, B = typeof b === 'string' ? M[b] : b, o = {};
  for (const n in A) o[n] = tron(A[n], B[n], k);
  return o;
}
export const MOC = M;
/** Người giữ giờ: chuyển êm sang mốc mới trong ms. */
export class Gio {
  constructor(m = 'dem') { this.o = giua(m, m, 0); this.ten = m; this.tu = null; }
  sang(m, ms = 3000) { if (m === this.ten) return; this.ten = m; this.tu = { a: this.o, b: M[m], t: 0, ms }; }
  dat(m) { this.ten = m; this.tu = null; this.o = giua(m, m, 0); }
  nhip(dt) { const u = this.tu; if (!u) return this.o; u.t += dt * 1000; const k = Math.min(1, u.t / u.ms), e = k * k * (3 - 2 * k); this.o = giua(u.a, u.b, e); if (k >= 1) this.tu = null; return this.o; }
}
