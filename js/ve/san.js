// Sân khấu: gom cảnh, người, sói, đồ vật, máy quay; giữ nhịp khung hình và độ nét vừa sức máy.
import { taoGl, choCard, TAI } from './gl.js';
import { Canh } from './canh.js';
import { DanLang } from './dan.js';
import { BaySoi } from './soi.js';
import { DoVat } from './do-vat.js';
import { MayQuay } from './may-quay.js';
import { Gio } from './khi-hau.js';
import { Nhip } from './nhip.js';
import { V, song, kep } from './toan.js';
/** Tổng số byte của các tệp cảnh (assets/), chỉ để tính phần trăm; kt-tep.mjs nhắc khi lệch. */
export const NANG = 12803247;
export const MP = [7, 4.2, 2.6, 1.65, 1.0, 0.6]; // triệu điểm vẽ mỗi khung theo từng nấc; màn hình ít điểm hơn thì vẽ đúng từng điểm của màn
export class San {
  constructor(cv, { nhe = false } = {}) {
    this.cv = cv; const gl = (this.gl = taoGl(cv)); if (!gl) throw new Error('khong-webgl'); if (!gl.nua && !gl.getExtension('EXT_color_buffer_float')) this.kem = true; this.nhe = nhe; this.canh = new Canh(gl, { nhe }); this.dan = new DanLang(this.canh); this.soi = new BaySoi(this.canh, this.dan); this.do = new DoVat(this.canh); this.may = new MayQuay(); this.gio = new Gio('dem'); this.nhip = new Nhip(() => {}, MP.length - 1); this.nhip.nac = nhe ? (matchMedia('(pointer:coarse)').matches ? 3 : 2) : 1; this.canh.vat.push(this.dan, this.soi, this.do); Object.assign(this, { G: { lua: 1, den: 1, gio: 1, mu: 0, mi: 0, do: 0, xam: 0, chop: 0, bongCao: 1, mauLua: null, mauNgon: [1, 1, 1], tan: 1, quang: 0.85, goc: 0.42, nhoeMo: 0 }, dich: {}, viec: [], tg: 0, chay: false, rung: 1, nghe: [], ti: 1, toc: 1 });
    cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.chay = false; this.mat?.(); });
  }
  async nap(goc, bao = () => {}) { const P = [0, 0, 0, 0], W = [0.80, 0.12, 0.03, 0.05], tinh = () => bao(0.88 * Math.min(1, TAI.nhan / NANG) + 0.12 * P.reduce((a, b, j) => a + b * W[j], 0)), g = (i) => (k) => { P[i] = k; tinh(); }; TAI.bao = tinh; await Promise.all([this.canh.nap(goc, g(0)), this.dan.nap(goc, g(1)), this.soi.nap(goc).then(() => g(2)(1)), this.do.nap(goc).then(() => g(3)(1))]); await choCard(this.gl); TAI.bao = null; }
  /** Đưa một số đo của khung hình tới đích trong s giây. */
  toi(k, v, s = 0.8) { if (s <= 0) { this.G[k] = v; delete this.dich[k]; } else this.dich[k] = { a: Array.isArray(this.G[k]) ? [...this.G[k]] : this.G[k], b: v, t: 0, s }; }
  co() { const d = Math.min(3, window.devicePixelRatio || 1), W = Math.max(2, Math.round(this.cv.clientWidth * d)), H = Math.max(2, Math.round(this.cv.clientHeight * d)); if (this.cv.width !== W || this.cv.height !== H) { this.cv.width = W; this.cv.height = H; } return [W, H]; }
  batDau() { if (this.chay) return; this.chay = true; let q = 0, cu = 0; const f = (n) => { if (!this.chay) return; q = requestAnimationFrame(f); const dt = this.nhip.tick(n, true); if (!dt) return; const that = Math.min(0.32, (n - (cu || n)) / 1000); cu = n; if (that < 0.06) return this.buoc(Math.min(dt, 0.05)); /* máy vẽ chậm: chia nhỏ quãng thật để cảnh vẫn chạy đúng giờ, không thành quay chậm */ const k = Math.ceil(that / 0.04), [W, H] = this.co(); for (let i = 1; i < k; i++) this.tien(that / k, W, H); this.buoc(that / k); }; q = requestAnimationFrame(f); }
  dung() { this.chay = false; }
  /** Một nhịp: tính rồi vẽ. */
  buoc(dt) { const [W, H] = this.co(); const K = this.tien(dt, W, H); this.ve(W, H, K); }
  /** Tính tiếp mọi thứ trong dt giây mà không vẽ. */
  tien(dt0, W = this.cv.width, H = this.cv.height) {
    const dt = dt0 * this.toc; this.tg += dt; for (const k in this.dich) { const d = this.dich[k]; d.t += dt; const u = kep(d.t / d.s, 0, 1), e = u * u * (3 - 2 * u); this.G[k] = Array.isArray(d.b) ? d.b.map((v, i) => d.a[i] + (v - d.a[i]) * e) : d.a + (d.b - d.a) * e; if (u >= 1) delete this.dich[k]; }
    const K = this.gio.nhip(dt); for (const f of [...this.nghe]) f(dt, this.tg); this.dan.nhip(dt); this.soi.nhip(dt); this.do.nhip(dt); for (const k of ['duoi', 'phai']) { const a = this.may[k] || 0, b = this.che?.[k] || 0; this.may[k] = Math.abs(b - a) < 0.001 ? b : a + (b - a) * (1 - Math.exp(-dt * 7)); } this.may.nhip(dt, (W * (1 - Math.abs(this.may.phai || 0))) / (H * (1 - (this.may.duoi || 0)))); return K;
  }
  ve(W, H, K = this.gio.o) {
    const t = this.tg, G = this.G, mp = MP[this.nhip.nac] * 1e6 * (this.nhe ? 0.8 : 1), ti = (this.ti = Math.min(1, Math.sqrt(mp / (W * H)))), w = Math.max(2, Math.round(W * ti)), h = Math.max(2, Math.round(H * ti)), vp = this.may.khung(W, H); const rung = 1 + 0.10 * Math.sin(t * 11.3) * Math.sin(t * 7.1) + 0.07 * Math.sin(t * 23.7 + 1) + 0.05 * Math.sin(t * 5.3);
    this.canh.ve({ ...G, w, h, W, H, vp, mat: this.may.mat, phai: this.may.x, len: this.may.y, kf: this.may.kf, tg: t, rung, lech: [0.05 * song(t * 5.1, 1), 0.05 * song(t * 4.7, 3)], mau: w * h > 4.5e6 || this.nhip.nac > 3 ? 2 : 4, net: ti < 0.98 ? 0.20 : 0.13 }, K);
  }
  /** Người ở dưới con trỏ (toạ độ màn hình), hoặc null. */
  chon(x, y) { const r = this.cv.getBoundingClientRect(), a = (x - r.left) / r.width, b = (y - r.top) / r.height; let nhat = null, d0 = 1; for (const n of this.dan.ng) { if (n.minhNhin || (n.an && !n.trangThai.mnRoi)) continue; const p = n.cho, t = this.may.chieu([p[0], p[1] + (n.an ? 0.18 : 0.95), p[2]]), g = this.may.chieu([p[0], p[1] + (n.an ? 0.05 : 0.45), p[2]]); if (!g[2]) continue; const co = (0.50 * this.may.kf * 2) / g[3] / 2, tl = r.width / r.height, dx = ((a - g[0]) * tl) / co, dy = b < t[1] ? (b - t[1]) / (co * 0.7) : b > g[1] ? (b - g[1]) / (co * 0.9) : 0, d = Math.hypot(dx, dy); if (d < d0 * (n.toi ? 0.7 : 1)) { d0 = d; nhat = n; } } return nhat; }
}
