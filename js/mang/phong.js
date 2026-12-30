// Phòng chơi chung. Máy của chủ phòng giữ ván và chỉ gửi cho từng người phần họ được biết, khóa riêng cho đúng người đó.
// Đồng bộ theo trạng thái: mỗi gói là phần khác so với bản mới nhất người kia báo đã nhận, nên rớt gói chỉ cần gửi lại phần mới nhất.
// Chủ phòng rời đi thì người kế tiếp cầm ván: bản lưu ván đã khóa nằm ở người kế, chìa nằm ở những người còn lại.
import { moDuong, vaoDuong, suaMa, hanGio } from './duong.js';
import { capKhoa, khoaDoi, khoaLe, khoaTu, goiKin, moKin, sang64, tu64, donNhan } from './ma-hoa.js';
import { chuyenXem, TOC } from './van-chung.js';
import { Ban } from '../may/ban.js';
import { GIAP } from '../may/giap.js';
import { Van } from '../luat/van.js';
import { boGoiY, VAI } from '../luat/vai.js';
const CON = GIAP.map((g) => g.ma), GIU = 'ma-soi-phong', gio = () => performance.now(), J = JSON.stringify;
const kho = { lay() { try { return JSON.parse(sessionStorage.getItem(GIU)); } catch (e) { return null; } }, ghi(o) { try { sessionStorage.setItem(GIU, J({ ...o, luc: Date.now() })); } catch (e) { /* kho riêng tư */ } }, xoa() { try { sessionStorage.removeItem(GIU); } catch (e) { /* kho riêng tư */ } } };
/** Mỗi ghế chỉ một tab ngồi: nhân đôi tab thì bản sao phải lấy ghế mới, tải lại trang thì được ngồi lại. */
let tha = null; const thaGhe = () => { tha?.(); tha = null; };
async function giuGhe(id) { if (!self.navigator?.locks) return true; thaGhe(); for (let k = 0; k < 4; k++) { const ok = await new Promise((r) => navigator.locks.request('ma-soi-ghe-' + id, { ifAvailable: true }, (l) => { r(!!l); return l ? new Promise((x) => { tha = x; }) : undefined; }).catch(() => r(true))); if (ok) return true; await new Promise((r) => setTimeout(r, 180)); } return false; }
/** Nhịp vẫn chạy khi tab nằm sau: trình duyệt bóp nhịp của trang, nhưng không bóp nhịp của thợ chạy nền. */
export function nhipNen(f, ms) { let w, h; try { w = new Worker(URL.createObjectURL(new Blob([`setInterval(()=>postMessage(0),${ms})`], { type: 'text/javascript' }))); w.onmessage = f; w.onerror = () => { w = null; h ||= setInterval(f, ms); }; } catch (e) { h = setInterval(f, ms); } return () => { w?.terminate(); clearInterval(h); }; }
const sachTen = (t) => String(t ?? '').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u2069\ufeff]/g, '').replace(/\s+/g, ' ').trim().slice(0, 14) || 'Khách';
export const MAT_MANG = 9000;
/** Nấc của người cầm phòng: nấc cao hơn thì được giữ phòng. Giữ hộ < chủ thật < đang có ván. */
const GIU_HO = 1, CHU_THAT = 2, CO_VAN = 3, CUA_MINH = 'ma-soi-phong-cua-minh';
/** Nhớ những phòng máy này đã tạo (trong một ngày): lỡ đóng trang rồi mở lại bằng link mời thì vẫn là chủ phòng. */
const cuaMinh = { doc() { try { return (JSON.parse(localStorage.getItem(CUA_MINH)) || []).filter((x) => Date.now() - x[1] < 864e5); } catch (e) { return []; } }, co(ma) { return this.doc().some((x) => x[0] === ma); }, them(ma) { try { localStorage.setItem(CUA_MINH, J([[ma, Date.now()], ...this.doc().filter((x) => x[0] !== ma)].slice(0, 8))); } catch (e) { /* kho riêng tư */ } } };

class Phong {
  constructor(app) { this.app = app; this.ds = []; this._kh = new Map(); this.manh = new Map(); this.ky = 0; this.song = true; this.chuoi = Promise.resolve(); this.nghePhu = null; }
  get toi() { return this.id; }
  /** Nối lớp này vào một đường truyền; gói tới được xử lý lần lượt. */
  _gan(d) { this.duong = d; this.ma = d.ma; d.nghe = (o) => { if (this.song) this.chuoi = this.chuoi.then(() => this.song && this._nghe(o)).catch((e) => { if (self.SOI_MANG) console.warn('gói hỏng', o?.c, e); }); }; d.doi = () => { clearTimeout(this.hm); this.hm = setTimeout(() => this.song && this._mang(), d.soNoi === 0 ? 1600 : 0); }; this._mang(); }
  /** Mất hẳn mạng thì báo, có lại thì thôi. */
  _mang() { const m = this.duong.soNoi === 0; if (m === !!this.matMang) return; this.matMang = m; if (!this.app.dangChoi) this.app.menu.veLap(); else if (m) this.app.chu.thongBao('Mất mạng, đang nối lại…', 4000); }
  khoa(cong) { let k = this._kh.get(cong); if (!k) this._kh.set(cong, (k = khoaDoi(this.k.rieng, cong))); return k; }
  /** Gửi riêng cho một người; dài quá thì cắt khúc. Trả về các khúc để gửi lại y nguyên khi cần. */
  async rieng(c, id, cong, o, them = {}) { const z = sang64(await goiKin(await this.khoa(cong), o)), L = this.duong.toiDa - 260, n = Math.ceil(z.length / L), q = donNhan(5), K = n < 2 ? [{ c, i: id, z, ...them }] : [...Array(n).keys()].map((k) => ({ c, i: id, z: z.slice(k * L, (k + 1) * L), q: [q, k, n], ...them })); for (const g of K) this.duong.phat(g); return K; }
  async _mo(o, cong) { let z = o.z; if (o.q) { const [q, k, n] = o.q; if (!(n > 1 && n < 40 && k >= 0 && k < n)) return null; let m = this.manh.get(q); if (!m) { this.manh.set(q, (m = { L: [], co: 0 })); if (this.manh.size > 24) this.manh.delete(this.manh.keys().next().value); } if (m.L[k] === undefined) { m.L[k] = z; m.co++; } if (m.co < n) return null; this.manh.delete(q); z = m.L.join(''); } return moKin(await this.khoa(cong), tu64(z)); }
  daDung(mat) { return this.ds.some((q) => q.id !== this.id && q.mat === mat); }
  get mic() { return this.duong?.ten !== 'trang'; }
  /** Chép lời mời: trang riêng thì chép cả đường dẫn, trong Claude thì chép mã. */
  async chep() { const l = this.duong.ten === 'trang' ? this.ma : `${location.origin}${location.pathname}?phong=${this.ma}`; if (this.duong.ten !== 'trang' && navigator.share && matchMedia('(pointer:coarse)').matches) try { await navigator.share({ title: 'Ma Sói', text: `Vào làng chơi Ma Sói với mình nhé, phòng ${this.ma}`, url: l }); return; } catch (e) { if (e?.name === 'AbortError') return; } let ok = false; try { await navigator.clipboard.writeText(l); ok = true; } catch (e) { const t = document.createElement('textarea'); t.value = l; t.style.cssText = 'position:fixed;opacity:0'; document.body.append(t); t.select(); try { ok = document.execCommand('copy'); } catch (x) { ok = false; } t.remove(); } this.app.chu.thongBao(ok ? (this.duong.ten === 'trang' ? `Đã chép mã ${this.ma}` : 'Đã chép link mời, gửi cho bạn bè nhé') : `Mã phòng là ${this.ma}`, 2600); }
  _nghi() { this.song = false; this.dungNhip?.(); this.dungNhip = null; }
  _chay(ms) { this.dungNhip = nhipNen(() => { if (this.song) try { this.duong.nhip?.(); this._nhip(gio()); } catch (e) { console.error(e); } }, ms); }
}

// ───────── chủ phòng
/** Ván do máy này giữ. */
class VanChu {
  constructor(p, o, luu) { this.p = p; this.toc = 1; this.t0 = gio(); if (luu) { const s = luu.s; s.sb += 1000; this.g0 = luu.gio + Math.min(Math.max(0, luu.qua || 0), Math.max(0, s.het - luu.gio - 6000)); this.b = new Ban({ van: new Van({ s }) }); this.b.now = this.g0; } else { this.g0 = 1000; this.b = new Ban(o); this.b.batDau(this.gio); } this.g = this.b.g; }
  get gio() { return this.g0 + (gio() - this.t0) * this.toc; }
  nhip() { this.b.nhip(this.gio); }
  xem(tu) { return chuyenXem(this.g.xem(this.p.id, tu), this.gio, this.toc); }
  _xong(ok) { setTimeout(this.p.app.nhip, 0); this.p._dongBo(gio()); return ok; }
  lam(a) { return this._xong(this.b.lam(this.p.id, a)); }
  noi(k, c) { return this._xong(this.b.noi(this.p.id, k, c)); }
  dong() {}
}
export class PhongChu extends Phong {
  constructor(app) { super(app); this.chu = true; this.soVan = 0; this.van = null; this.lucBao = -1e9; this.lucDp = -1e9; }
  async mo() { this.k = await capKhoa(); this.id = donNhan(8); await giuGhe(this.id); this._gan(await moDuong()); cuaMinh.them(this.ma); this._mot(CHU_THAT); }
  _mot(ky) { const m = this.app.menu; this.ky = ky; this.ds = [{ id: this.id, ten: sachTen(m.tenDung), mat: m.mat, cong: this.k.cong, chu: true, noi: true }]; this._chay(200); this._bao(); this._giu(); }
  /** Vào phòng mà không thấy ai cầm: mình cầm luôn, để ai bấm link cũng gặp nhau. ky: chủ thật quay lại thì cao hơn người giữ hộ. */
  nhanPhong({ k, id, duong }, ky) { this.k = k; this.id = id; this._gan(duong); this._mot(ky); return this; }
  /** Cầm phòng thay người khác, hoặc cầm lại sau khi tải lại trang. luu: { ds, ky, soVan, n, bo, toc, van } */
  tiep({ k, id, duong, luu }) {
    this.k = k; this.id = id; this.ky = luu.ky + 1; this.soVan = luu.soVan || 0; const m = this.app.menu; Object.assign(m, { n: luu.n, bo: luu.bo, toc: luu.toc }); const t = gio();
    this.ds = luu.ds.map((q) => ({ ...q, chu: q.id === id, noi: q.id === id || (q.noi && q.id !== luu.mat), luc: t, nen: null, cho: null })); this._gan(duong); this.duong.nghe && this._chay(200);
    if (luu.van) { this.van = new VanChu(this, null, luu.van); for (const q of this.ds) { this._ghe(q); q.lam = 0; if (this.van.g.ng(q.id)) this.van.b.thay(q.id, !q.noi); } } else this.ds = this.ds.filter((q) => q.noi); this._bao(); this._giu(); return this;
  }
  _ghe(q) { q.nen = { v: 0, x: {}, sb: 0 }; q.cho = new Map(); q.v = q.v || 0; q.vGui = 0; q.nd = ''; q.lucGui = -1e9; }
  _ten(t, id) { t = sachTen(t); const co = (s) => this.ds.some((q) => q.id !== id && q.ten.toLowerCase() === s.toLowerCase()); if (!co(t)) return t; for (let i = 2; ; i++) { const s = `${t.slice(0, 12)} ${i}`; if (!co(s)) return s; } }
  _mat(m, id, cu) { const co = (s) => this.ds.some((q) => q.id !== id && q.mat === s); if (CON.includes(m) && !co(m)) return m; if (cu && !co(cu)) return cu; const L = CON.filter((c) => !co(c)); return L[(Math.random() * L.length) | 0] || 'dan'; }
  async _nghe(o) {
    const t = gio(), q = this.ds.find((x) => x.id === o.i && !x.chu); if (this.nghePhu && o.c === 't') return this.nghePhu(o);
    if (o.c === 'c') { if (typeof o.i !== 'string' || typeof o.k !== 'string' || o.k.length > 100 || o.i === this.id) return; if (q) { if (q.cong !== o.k) return; const doi = q.ten0 !== o.t || q.mat0 !== o.m || !q.noi || o.v; q.luc = t; if (!doi) return; if (!q.noi) this._vaoLai(q); if (q.ten0 !== o.t) q.ten = this._ten(o.t, q.id); if (q.mat0 !== o.m) q.mat = this._mat(o.m, q.id, q.mat); q.ten0 = o.t; q.mat0 = o.m; } else { if (this.ds.length >= 12) { this.duong.phat({ c: 'n', i: o.i, l: 'day' }); return; } const m = { id: o.i, cong: o.k, noi: true, luc: t, ten0: o.t, mat0: o.m, lam: 0 }; m.ten = this._ten(o.t, m.id); m.mat = this._mat(o.m, m.id); this._ghe(m); this.ds.push(m); const M = this.app.menu; if (M.n < this.ds.length) { M.n = this.ds.length; M.bo = boGoiY(M.n); } this.app.am?.bam?.(); if (!this.van) this.app.chu.thongBao(`${m.ten} vừa vào phòng`, 2200); } this._bao(); this.app.menu.veLap(); this._giu(); return; }
    if (o.c === 'p') { if (o.h !== this.id && (o.e > this.ky || (o.e === this.ky && o.h < this.id))) this._nhuong(o); return; } if (!q) return;
    if (o.c === 'a') { q.luc = t; q.mi = o.m ? 1 : 0; q.dp = o.b; const tai = o.l >= 0 && o.l < 100 ? o.l | 0 : 100; if (tai !== (q.tai ?? 100)) { q.tai = tai; if (!this.van) this.app.menu.veLap(); } if (!q.noi) { this._vaoLai(q); this._bao(); this.app.menu.veLap(); } if (this.van && q.nen) { if (o.w !== this.soVan || !o.v) { if (q.nen.v && (o.w === this.soVan || o.w === 0)) this._ghe(q); } else { const s = q.cho.get(o.v); if (s && s.v > q.nen.v) { q.nen = s; for (const k of [...q.cho.keys()]) if (k <= s.v) q.cho.delete(k); } } this._dongBo(t); } return; }
    if (o.c === 'l') { q.luc = t; const m = await this._mo(o, q.cong); if (!m || !this.van || m.w !== this.soVan) return; if (q.phien !== m.p) { q.phien = m.p; q.lam = 0; } for (const a of m.l || []) { if (!(a.s > q.lam)) continue; q.lam = a.s; try { if (a.a) this.van.b.lam(q.id, a.a); else if (a.n) this.van.b.noi(q.id, a.n[0], a.n[1]); } catch (e) { console.warn('việc hỏng', e); } } this.app.nhip?.(); this._dongBo(t); return; }
    if (o.c === 'r') { q.roi = true; if (this.van && this.van.g.ng(q.id)) this._mat1(q); else this.ds = this.ds.filter((x) => x !== q); this._bao(); this.app.menu.veLap(); if (this.van || q.roi) this.app.chu.thongBao(`${q.ten} đã rời phòng`, 2200); }
  }
  _mat1(q) { q.noi = false; if (this.van?.g.ng(q.id)) this.van.b.thay(q.id, true); }
  _vaoLai(q) { q.noi = true; q.roi = false; if (this.van?.g.ng(q.id)) { this.van.b.thay(q.id, false); this._ghe(q); } }
  _nhip(t) {
    let doi = false; for (const q of this.ds) if (!q.chu && q.noi && t - q.luc > MAT_MANG) { this._mat1(q); doi = true; } if (!this.van) { const n = this.ds.length; this.ds = this.ds.filter((q) => q.chu || (!q.roi && t - q.luc < 26000)); doi ||= n !== this.ds.length; } if (doi) { this._bao(); this.app.menu.veLap(); this._giu(); }
    if (t - this.lucBao > (this.van ? 2300 : 1300)) this._bao(); if (this.van) { this.van.nhip(); this._dongBo(t); this._duPhong(t); if (document.hidden) this.app.nhip(); } if (t - (this.lucGiu || 0) > 5000) this._giu();
  }
  /** Bảng của cả phòng, ai cũng thấy: có những ai, bộ vai, đang chơi hay đang chờ. */
  _bao() { this.lucBao = gio(); const m = this.app.menu; this.duong.phat({ c: 'p', h: this.id, k: this.k.cong, e: this.ky, w: this.soVan, o: this.van ? 1 : 0, n: m.n, b: m.bo, q: m.toc, d: this.ds.map((q) => { const l = q.chu ? this.app.tai ?? 100 : q.tai ?? 100; return [q.id, q.ten, q.mat, q.cong, q.noi ? 1 : 0, ...(l < 100 ? [l] : [])]; }) }); }
  _ke() { return this.ds.filter((q) => !q.chu && q.noi && this.van?.g.ng(q.id)); }
  _dongBo(t) {
    if (!this.van) return; const g = this.van.g, gg = Math.round(this.van.gio), K = this._ke(); for (const q of K) {
      const x = g.xem(q.id, q.nen.sb), b = x.bien; delete x.bien; if (this.chiaDp && (K.length < 2 || q !== K[0])) x.kd = this.chiaDp[0]; const nd = J(x) + q.lam, moi = nd !== q.nd; if (!moi && !(q.vGui > q.nen.v && t - q.lucGui > 900)) continue;
      if (moi) { q.v++; q.cho.set(q.v, { v: q.v, x, sb: x.sb }); if (q.cho.size > 9) q.cho.delete(q.cho.keys().next().value); q.nd = nd; } const d = {}, bo = []; for (const k in x) if (J(x[k]) !== J(q.nen.x[k])) d[k] = x[k]; for (const k in q.nen.x) if (!(k in x)) bo.push(k); q.lucGui = t; q.vGui = q.v; this.rieng('x', q.id, q.cong, { e: this.ky, w: this.soVan, v: q.v, t: q.nen.v, g: gg, s: q.lam, p: q.phien, d, x: bo, b, c: this.van.toc }).catch((e) => console.error(e));
    }
  }
  /** Gửi bản lưu ván đã khóa cho người kế; chìa đi theo phần nhìn thấy của những người khác. */
  async _duPhong(t, gap = false) {
    const K = this._ke(); if (!K.length || !this.van || this.dangDp) return; const g = this.dpGoi; if (!gap && g && g.ke === K[0] && g.ke.dp !== g.n && t - g.luc > 700) { g.luc = t; for (const o of g.L) this.duong.phat(o); } const s = this.van.g.s, dau = K[0].id + s.buoc + s.moc, moi = dau !== this.dpDau; if (!gap && t - this.lucDp < (moi ? 900 : 7000)) return; if (!moi && !gap && s.sb === this.dpSb) return; this.dangDp = true;
    try { if (!this.chiaDp || this.dpKe !== K[0].id) this.chiaDp = await khoaLe(); this.dpKe = K[0].id; this.dpDau = dau; this.dpSb = s.sb; this.lucDp = t; const n = `${this.ky}.${(this.soDp = (this.soDp || 0) + 1)}`; this.dpGoi = { n, ke: K[0], luc: t, L: await this.rieng('b', K[0].id, K[0].cong, { z: sang64(await goiKin(this.chiaDp[1], this._luuVan())), e: this.ky, n }) }; } finally { this.dangDp = false; }
  }
  _luuVan() { const s = this.van.g.s; return { s: { ...s, bien: s.bien.slice(-320) }, gio: this.van.gio, w: this.soVan }; }
  /** Giữ trong phiên để lỡ tải lại trang thì cầm phòng tiếp. */
  _giu() { this.lucGiu = gio(); const m = this.app.menu; kho.ghi({ ma: this.ma, id: this.id, k: { jwk: this.k.jwk, cong: this.k.cong }, chu: true, luu: { ky: this.ky, soVan: this.soVan, n: m.n, bo: m.bo, toc: m.toc, ds: this.ds.map(({ id, ten, mat, cong, noi, chu, ten0, mat0 }) => ({ id, ten, mat, cong, noi, chu, ten0, mat0 })), van: this.van ? this._luuVan() : null } }); }
  capNhat() { this._bao(); this._giu(); }
  doiMinh() { const q = this.ds.find((x) => x.chu), m = this.app.menu; q.ten = this._ten(m.tenDung, q.id); q.mat = this._mat(m.mat, q.id, q.mat); this._bao(); this.app.menu.veLap(); }
  batDau() {
    const m = this.app.menu, L = this.ds.filter((q) => q.noi), dung = new Set(L.map((q) => CON.indexOf(q.mat))), ten = new Set(L.map((q) => q.ten.toLowerCase())), khac = [...GIAP.keys()].filter((i) => !dung.has(i)).sort((a, b) => ten.has(GIAP[a].ten.toLowerCase()) - ten.has(GIAP[b].ten.toLowerCase()) || Math.random() - 0.5).slice(0, Math.max(0, m.n - L.length));
    const nguoi = [...L.map((q) => ({ id: q.id, ten: q.ten, mat: CON.indexOf(q.mat), may: false })), ...khac.map((i) => ({ id: CON[i] + '_m', ten: ten.has(GIAP[i].ten.toLowerCase()) ? GIAP[i].ten + ' 2' : GIAP[i].ten, mat: i, may: true }))].sort(() => Math.random() - 0.5);
    this.ky = Math.max(this.ky, CO_VAN); this.soVan++; for (const q of this.ds) { this._ghe(q); q.lam = 0; } this.chiaDp = null; this.dpDau = ''; this.van = new VanChu(this, { nguoi, bo: m.bo, tuy: { gio: TOC[m.toc] } }); this.app.vaoVan(this.van); this._bao(); this._dongBo(gio()); this._giu();
  }
  vanNua() { this.van = null; this.ds = this.ds.filter((q) => q.chu || (q.noi && !q.roi)); this._bao(); this._giu(); this.app.veSanh(); }
  /** Có người khác đã cầm phòng trong lúc máy này đứng hình: lùi xuống làm khách, giữ nguyên ghế. */
  _nhuong(o) { const k = new PhongKhach(this.app, this.ma); Object.assign(k, { k: this.k, id: this.id, ds: this.ds, _kh: this._kh, daVao: !!this.van }); this._nghi(); k._gan(this.duong); if (this.app.phong === this) this.app.phong = k; if (this.van && this.app.dangChoi) { k.van = new VanXa(k, o.w); k.lucVan = gio(); this.app.van = k.van; } k._chay(280); k._giu(); k._nghe(o); }
  async roi() { if (!this.song) return; const co = this._ke().length; kho.xoa(); if (this.van && co) { await hanGio(this._duPhong(gio(), true), 800); const g = this.dpGoi; for (let k = 0; k < 10 && g && g.ke.dp !== g.n; k++) await new Promise((r) => setTimeout(r, 130)); } if (!this.song) return; for (let k = 0; k < 3; k++) { this.duong.phat({ c: 'r', i: this.id, h: 1 }); await new Promise((r) => setTimeout(r, 110)); } this._nghi(); thaGhe(); this.duong.dong(); }
}

// ───────── khách
/** Ván do máy chủ phòng giữ; ở đây chỉ có phần mình được thấy. */
class VanXa {
  constructor(p, w) { Object.assign(this, { p, w, v: 0, x: null, moc: new Map([[0, {}]]), bien: [], lech: null, toc: 1, cho: [], s: 0, lucGui: -1e9 }); }
  get gio() { return gio() + (this.lech ?? 0); }
  /** Nhận một gói; trả về false nếu thiếu bản nền để ghép. */
  nhan(u) {
    const L = u.g - gio(); if (this.lech === null || this.toc !== (u.c || 1)) this.lech = L; else this.lech = Math.max(this.lech - 3, L); this.toc = u.c || 1; if (u.p === this.p.phien) this.cho = this.cho.filter((a) => a.s > u.s); if (u.v <= this.v) return true; const nen = this.moc.get(u.t); if (!nen) return false; const x = { ...nen, ...u.d }; for (const k of u.x || []) delete x[k];
    this.v = u.v; this.x = x; this.moc.set(u.v, x); if (u.t) for (const k of [...this.moc.keys()]) if (k && k < u.t) this.moc.delete(k); const da = new Set(this.bien.map((e) => e.i)); for (const e of u.b || []) if (!da.has(e.i)) this.bien.push(e); this.bien.sort((a, b) => a.i - b.i); return true;
  }
  xem(tu) { if (!this.x) return null; return chuyenXem({ ...this.x, bien: this.bien.filter((e) => e.i > tu) }, this.gio, 1); }
  nhip() {}
  lam(a) { this.cho.push({ s: ++this.s, a }); this._gui(); return true; }
  noi(k, c) { this.cho.push({ s: ++this.s, n: [k, c] }); this._gui(); return true; }
  _gui() { if (!this.cho.length || !this.p.hcong) return; this.lucGui = gio(); this.p.rieng('l', this.p.id, this.p.hcong, { w: this.w, p: this.p.phien, l: this.cho.slice(0, 12) }).catch((e) => console.error(e)); }
  dong() {}
}
export class PhongKhach extends Phong {
  constructor(app, ma) { super(app); this.chu = false; this.ma = suaMa(ma); this.phien = donNhan(5); this.van = null; this.daVao = false; this.lucP = gio(); this.lucA = this.lucC = -1e9; }
  /** Vào phòng theo mã. tuMo: chờ chừng này mà không ai trả lời thì tự cầm phòng. Trả về phòng để dùng tiếp: chính nó, hoặc phòng mình vừa cầm. */
  async vao(han = 11000, tuMo = 0) {
    const g = kho.lay(), cu = g?.ma === this.ma && (await giuGhe(g.id)) ? g : null; this.k = await capKhoa(cu?.k); this.id = cu?.id || donNhan(8); if (!cu) await giuGhe(this.id); const chu = tuMo && cuaMinh.co(this.ma), cho = new Promise((ok, hong) => { this.duocVao = ok; this.biTuChoi = hong; }); cho.catch(() => 0); this._gan(await vaoDuong(this.ma)); this._chay(280); this._chao();
    try {
      if (tuMo) { const t0 = gio(), het = chu ? 2200 : tuMo + Math.random() * 1200; while (gio() - t0 < het && !(this.hid && (!chu || this.ky >= CHU_THAT))) await Promise.race([cho, new Promise((r) => setTimeout(r, 120))]); if (!this.hid || (chu && this.ky < CHU_THAT)) { this._nghi(); return new PhongChu(this.app).nhanPhong(this, chu ? CHU_THAT : GIU_HO); } }
      await hanGio(cho, han, 'Phòng này chưa trả lời. Bạn thử lại nhé.');
    } catch (e) { this._nghi(); this.duong.dong(); throw e; } this._giu(); return this;
  }
  _giu() { this.lucGiu = gio(); kho.ghi({ ma: this.ma, id: this.id, k: { jwk: this.k.jwk, cong: this.k.cong }, chu: false }); }
  _chao() { this.lucC = gio(); const m = this.app.menu; this.duong.phat({ c: 'c', i: this.id, k: this.k.cong, t: sachTen(m.tenDung), m: m.mat }); }
  doiMinh() { this.lucDoi = gio(); clearTimeout(this.hc); this.hc = setTimeout(() => this.song && this._chao(), 180); }
  _a() { this.lucA = gio(); this.duong.phat({ c: 'a', i: this.id, w: this.van?.w || 0, v: this.van?.v || 0, m: this.app.mic?.bat ? 1 : 0, b: this.banLuu?.n, l: this.app.tai < 100 ? this.app.tai : undefined }); }
  async _nghe(o) {
    const t = gio(); if (o.c === 't') return this.nghePhu?.(o); if (o.c === 'n' && o.i === this.id) return this.biTuChoi?.(new Error(o.l === 'day' ? 'Phòng này đã đủ 12 người.' : 'Phòng này chưa nhận thêm người.'));
    if (o.c === 'r' && o.h && o.i === this.hid) { this.lucP = -1e9; this.keNgay = true; return; }
    if (o.c === 'p') {
      if (!Array.isArray(o.d) || !(o.e >= this.ky) || (o.e === this.ky && this.hid && o.h !== this.hid && o.h > this.hid)) return; const doiChu = this.hid !== o.h, moi = doiChu || this.ky !== o.e; this.ky = o.e; this.hid = o.h; this.hcong = o.k; this.lucP = t; this.keNgay = false; this.mat = null; this.dangVan = !!o.o;
      this.ds = o.d.slice(0, 12).map(([id, ten, mat, cong, noi, tai]) => ({ id: String(id), ten: sachTen(ten), mat: CON.includes(mat) ? mat : 'dan', cong, noi: !!noi, chu: id === o.h, tai: tai >= 0 && tai < 100 ? tai | 0 : 100 })); const toi = this.ds.find((q) => q.id === this.id); if (!toi) { if (t - this.lucC > 700) this._chao(); return; } this.duocVao?.();
      const m = this.app.menu; if (!this.app.dangChoi) { m.n = Math.min(12, Math.max(4, o.n | 0)); m.bo = Array.isArray(o.b) ? o.b.filter((v) => VAI[v]).slice(0, 14) : m.bo; m.toc = TOC[o.q] ? o.q : 'vua'; if (toi.mat !== m.mat && t - (this.lucDoi || -1e9) > 1600) { m.mat = toi.mat; m._veMinh(); } }
      if (moi) { this.banLuu = this.chia = null; if (this.van) { this.van.v = 0; this.van.lech = null; this.van.moc = new Map([[0, {}]]); this.bao = false; this._a(); this.van._gui(); if (doiChu) this.app.chu.thongBao(`${this.ds.find((q) => q.chu)?.ten || 'Người khác'} giờ là chủ phòng`, 2600); } } if (!o.o && (this.van || this.app.dangChoi)) { this.van = null; this.daVao = false; this.app.veSanh(); } if (!this.app.dangChoi) m.veLap(); return;
    }
    if (o.i !== this.id) return;
    if (o.c === 'x') { const u = await this._mo(o, this.hcong); if (!u || u.e !== this.ky) return; if (!this.van || this.van.w !== u.w) { if (this.van && u.w < this.van.w) return; if (u.t) { this._a(); return; } this.van = new VanXa(this, u.w); this.daVao = false; } this.lucP = t; if (!this.van.nhan(u)) { this.van.v = 0; this.van.moc = new Map([[0, {}]]); } this._a(); if (this.app.dangChoi && this.daVao) this.app.nhip(); else if (this.van.x) { this.daVao = true; this.app.vaoVan(this.van, this.van.x.buoc !== 'chiabai'); } return; }
    if (o.c === 'b') { const u = await this._mo(o, this.hcong); if (u && u.n !== this.banLuu?.n) this.banLuu = { ...u, luc: t }; if (u) this._a(); return; } if (o.c === 'h') { const q = this.ds.find((x) => x.id === o.f); if (q) { const u = await this._mo(o, q.cong); if (u?.K) this.chia = u.K; } }
  }
  _nhip(t) {
    if (t - this.lucA > 2100) this._a(); if (!this.hid && t - this.lucC > 900) this._chao(); if (this.van?.cho.length && t - this.van.lucGui > 800) this.van._gui(); if (t - (this.lucGiu || 0) > 8000 && this.hid) this._giu(); if (document.hidden && this.van) this.app.nhip();
    if (this.van && !this.van.x && this.lucVan && t - this.lucVan > 7000) { this.van = null; this.lucVan = 0; this.app.veSanh(); } // phòng đang có ván khác, không có ghế của mình: về sảnh chờ ván sau
    if (this.hid && (this.keNgay || t - this.lucP > MAT_MANG)) this._keNhiem(t); else if (this.hid && this.van && t - this.lucP > 5200 && !this.bao) { this.bao = true; this.app.chu.thongBao('Đang nối lại với chủ phòng…', 4000); } else if (t - this.lucP < 3000) this.bao = false;
  }
  /** Chủ phòng mất hút: người đứng kế trong danh sách cầm phòng, những người khác trao chìa mở bản lưu. */
  _keNhiem(t) {
    if (this.dangKe) return; this.mat ||= { t, bo: new Set([this.hid]), chia: -1e9 }; const M = this.mat, L = this.ds.filter((q) => !M.bo.has(q.id) && (q.noi || q.id === this.id)), ke = L[0]; if (!ke) return;
    if (ke.id !== this.id) { const K = this.van?.x?.kd; if (K && t - M.chia > 1000) { M.chia = t; this.rieng('h', ke.id, ke.cong, { K }, { f: this.id }).catch(() => 0); } if (t - M.t > 9000 * M.bo.size) M.bo.add(ke.id); return; }
    const K = this.chia || this.van?.x?.kd, du = !this.van || (this.banLuu && K && this.banLuu.e === this.ky); if (!du && t - M.t < 5000) return; this.dangKe = true; this._cam(du && this.van ? K : null).catch((e) => { console.error(e); this.dangKe = false; });
  }
  async _cam(K) { let van = null; if (K) try { van = await moKin(await khoaTu(K), tu64(this.banLuu.z)); van.qua = gio() - this.banLuu.luc; } catch (e) { console.warn('không mở được bản lưu', e); } if (!this.song) return; const m = this.app.menu, p = new PhongChu(this.app), co = !!this.van; this._nghi(); p.tiep({ k: this.k, id: this.id, duong: this.duong, luu: { ds: this.ds, ky: this.ky, soVan: van ? van.w : this.van?.w || 0, n: m.n, bo: m.bo, toc: m.toc, van, mat: this.hid } }); if (this.app.phong === this || !this.app.phong) this.app.phong = p; this.app.chu.thongBao(van ? 'Chủ phòng đã rời, bạn cầm ván tiếp' : 'Chủ phòng đã rời, giờ bạn là chủ phòng', 3400); if (van) { this.app.van = p.van; this.app.nhip(); } else if (co) this.app.veSanh(); else this.app.menu.veLap(); }
  async roi() { if (!this.song) return; kho.xoa(); this._nghi(); for (let k = 0; k < 2; k++) { this.duong.phat({ c: 'r', i: this.id }); await new Promise((r) => setTimeout(r, 110)); } thaGhe(); this.duong.dong(); }
}
/** Tải lại trang giữa chừng: vào lại đúng ghế cũ, hoặc cầm lại phòng của mình. */
export async function phongCu(app) {
  const g = kho.lay(); if (!g?.ma || Date.now() - g.luc > 15 * 60e3 || !(await giuGhe(g.id))) return null; const p = new PhongKhach(app, g.ma); try { return await p.vao(g.chu ? 4500 : 9000, g.chu ? 0 : 5500); } catch (e) { if (!g.chu || !g.luu) { kho.xoa(); throw e; } }
  const k = await capKhoa(g.k), duong = await vaoDuong(g.ma), luu = g.luu; if (luu.van) luu.van.qua = Date.now() - g.luc; const c = new PhongChu(app); c.tiep({ k, id: g.id, duong, luu }); return c;
}
export { kho, cuaMinh };
