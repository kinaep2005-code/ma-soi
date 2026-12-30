// Quaternion [x, y, z, w] và vài phép với vectơ, dùng cho khung xương.
export const Q = {
  nhan: (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]],
  nguoc: (a) => [-a[0], -a[1], -a[2], a[3]],
  truc: (x, y, z, g) => { const l = Math.hypot(x, y, z) || 1, s = Math.sin(g / 2) / l; return [x * s, y * s, z * s, Math.cos(g / 2)]; },
  /** Ba góc nhỏ: cúi (x), quay (y), nghiêng (z). */
  goc: (x, y, z) => { const a = Math.sin(x / 2), b = Math.cos(x / 2), c = Math.sin(y / 2), d = Math.cos(y / 2), e = Math.sin(z / 2), f = Math.cos(z / 2); return [a * d * f + b * c * e, b * c * f - a * d * e, b * d * e + a * c * f, b * d * f - a * c * e]; },
  quay: (q, v) => { const [x, y, z, w] = q, [a, b, c] = v, i = 2 * (y * c - z * b), j = 2 * (z * a - x * c), k = 2 * (x * b - y * a); return [a + w * i + y * k - z * j, b + w * j + z * i - x * k, c + w * k + x * j - y * i]; },
  /** Phép quay ngắn nhất đưa hướng a về hướng b (đã chuẩn hoá). */
  tu: (a, b) => { const d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; if (d < -0.9995) return Q.truc(...(Math.abs(a[0]) < 0.8 ? [0, -a[2], a[1]] : [a[2], 0, -a[0]]), Math.PI); const q = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0], 1 + d], l = Math.hypot(...q); return q.map((v) => v / l); },
  /** Từ ba trục cột. */
  coso: (x, y, z) => { const t = x[0] + y[1] + z[2]; let q; if (t > 0) { const s = Math.sqrt(t + 1) * 2; q = [(y[2] - z[1]) / s, (z[0] - x[2]) / s, (x[1] - y[0]) / s, s / 4]; } else if (x[0] > y[1] && x[0] > z[2]) { const s = Math.sqrt(1 + x[0] - y[1] - z[2]) * 2; q = [s / 4, (y[0] + x[1]) / s, (z[0] + x[2]) / s, (y[2] - z[1]) / s]; } else if (y[1] > z[2]) { const s = Math.sqrt(1 + y[1] - x[0] - z[2]) * 2; q = [(y[0] + x[1]) / s, s / 4, (z[1] + y[2]) / s, (z[0] - x[2]) / s]; } else { const s = Math.sqrt(1 + z[2] - x[0] - y[1]) * 2; q = [(z[0] + x[2]) / s, (z[1] + y[2]) / s, s / 4, (x[1] - y[0]) / s]; } return q; },
  tron: (a, b, k) => { const d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3], s = d < 0 ? -1 : 1, q = a.map((v, i) => v + (b[i] * s - v) * k), l = Math.hypot(...q); return q.map((v) => v / l); },
};
export const V = { cong: (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], tru: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cham: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cheo: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dai: (a) => Math.hypot(a[0], a[1], a[2]), chuan: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, tron: (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k] };
export const kep = (x, a, b) => Math.min(b, Math.max(a, x)), muot = (a, b, x) => { const t = kep((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/** Số ngẫu nhiên có gieo hạt. */
export const ngau = (h) => () => ((h = Math.imul(h ^ (h >>> 15), 2246822519) + 0x9e3779b9), ((h ^ (h >>> 13)) >>> 0) / 4294967296);
/** Nhiễu trơn một chiều quanh 0. */
export const song = (t, h = 0) => Math.sin(t * 1.0 + h) * 0.5 + Math.sin(t * 2.17 + h * 1.7) * 0.3 + Math.sin(t * 3.73 + h * 2.9) * 0.2;
