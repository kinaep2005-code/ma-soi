// Lõi luật một ván. Chạy ở máy chủ phòng; mọi trạng thái nằm trong this.s (dữ liệu thuần, lưu và nạp lại được). Mỗi người chỉ nhận phần được phép biết qua xem(id).
import { VAI, PHE, laSoi, laBay, DOC_HANH } from './vai.js';

export const GIO = { chiabai: 14, xuongdem: 5, ketrom: 18, tinhyeu: 22, dem1: 28, soi: 28, dem2: 15, phuthuy: 22, thosan: 16, truyen: 14, dao: 18, bom: 6, bautruong: 30, banluan: 90, bophieu: 40, phanxu: 15, trangtroi: 9, hanhhinh: 10 };
const bo = (a, x) => { const i = a.indexOf(x); if (i >= 0) a.splice(i, 1); };

export class Van {
  /** nguoi: [{id, ten, mat, may}] theo thứ tự ghế; bo: danh sách vai; tuy: { gio: {...}, loVai, honBiet }; hat: số gieo. */
  constructor({ nguoi, bo: bai, tuy = {}, hat = (Math.random() * 2 ** 31) | 0, s } = {}) {
    if (s) { this.s = s; return; }
    this.s = { v: 1, hat, bai: [...bai], tuy: { loVai: true, ...tuy, gio: { ...GIO, ...tuy.gio } }, ngay: 0, dem: false, buoc: 'cho', moc: 0, het: 0, it: 0, hang: [], xong: {}, nguoi: nguoi.map((n) => ({ id: n.id, ten: n.ten, mat: n.mat, may: !!n.may, song: true, vai: null, goc: null, lo: false })), truong: null, yeu: null, mai: null, du: [], phieu: {}, qua: null, d: {}, thuoc: { cuu: true, doc: true }, lay: true, suong: true, dao: 1, henDao: false, bom: 1, tayBom: null, dau: [], phi: [], daPhi: false, me: null, nen: null, soiRa: {}, cheCu: null, nhiem: null, ket: null, rieng: [], to: null, bien: [], sb: 0, suongMu: false, boQua: {}, luot: {} };
    this.s.honBiet = tuy.honBiet ?? !bai.some((v) => v === 'goihon' || v === 'badong');
  }
  // ───────── tiện ích
  rand() { let t = (this.s.hat = (this.s.hat + 0x6d2b79f5) | 0); t = Math.imul(t ^ (t >>> 15), 1 | t); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  chon(a) { return a[Math.floor(this.rand() * a.length)]; }
  tron(a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(this.rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  ng(id) { return this.s.nguoi.find((n) => n.id === id); }
  get song() { return this.s.nguoi.filter((n) => n.song); }
  vai(v) { return this.s.nguoi.find((n) => n.song && n.vai === v); }
  idSong(tru = []) { return this.song.filter((n) => !tru.includes(n.id)).map((n) => n.id); }
  phe(n) { return VAI[n.vai].phe; }
  get tinhLech() { const y = this.s.yeu; if (!y) return false; const [a, b] = y.map((i) => this.ng(i)); return this.phe(a) !== this.phe(b) || DOC_HANH.has(a.vai) || DOC_HANH.has(b.vai); }
  /** Ghi một chuyện vừa xảy ra; cho: những ai được biết (bỏ trống là cả làng). */
  bien(e, cho = null) { const s = this.s; s.bien.push({ i: ++s.sb, n: s.ngay, ...e, cho }); if (s.bien.length > 900) s.bien.splice(0, 200); return s.sb; }
  bay(soi = true) { return this.song.filter((n) => laBay(n.vai)).map((n) => n.id); }
  // ───────── vòng bước
  batDau(now) { const s = this.s; const la = this.tron(s.bai); s.nguoi.forEach((n, i) => { n.vai = n.goc = la[i]; }); s.du = la.slice(s.nguoi.length); const t = s.nguoi.find((n) => n.vai === 'thaotung'); if (t) this._nhiem(t); s.hang = ['chiabai', 'xuongdem']; this.bien({ k: 'batdau' }); this._tiep(now); }
  _nhiem(t) { const s = this.s, ai = this.chon(s.nguoi.filter((n) => n.id !== t.id)).id, k = this.rand() < 0.45 ? 'truong' : 'xu'; s.nhiem = { k, ai, han: k === 'truong' ? 1 : 3, xong: false }; }
  _dat(b, now, giay, it = 3.5) { const s = this.s; Object.assign(s, { buoc: b, moc: now, het: now + giay * 1000, it: now + it * 1000, xong: {} }); }
  /** Gọi đều đặn (vài lần một giây) với giờ hiện tại, ms. */
  nhip(now) { const s = this.s; this._gio = now; if (s.buoc === 'cho' || s.buoc === 'het') return; if (s.buoc === 'soi') this._heMat(now); if (now >= s.het || (now >= s.it && this._du())) this._ra(now); }
  _tiep(now) { const s = this.s; for (let k = 0; k < 80; k++) { const b = s.hang.shift(); if (!b) { s.hang.push('xuongdem'); continue; } const [ten, ai] = typeof b === 'string' ? [b] : b; if (this._vao(ten, ai, now)) return; } }
  /** Vào một bước. Trả về false nếu bước này không cần dừng lại. */
  _vao(b, ai, now) {
    const s = this.s, G = s.tuy.gio, co = (...v) => this.song.some((n) => v.includes(n.vai)), giau = (...v) => s.bai.some((x) => v.includes(x)) && s.nguoi.some((n) => v.includes(n.goc) && (n.song || !n.lo)); s.ai = ai ?? null;
    switch (b) {
      case 'chiabai': this._dat(b, now, G.chiabai, 4); return true;
      case 'xuongdem': { s.ngay++; s.dem = true; s.d = { can: {}, he: 0, thay: {} }; s.qua = s.nen = s.me = s.to = null; s.phieu = {}; s.suongMu = false; s.daPhi = false; s.boQua = {}; const L = []; if (s.ngay === 1) { if (co('ketrom')) L.push('ketrom'); if (co('tinhyeu')) L.push('tinhyeu'); } L.push('dem1', 'soi', 'dem2', 'phuthuy', 'rang'); s.hang = L; this._dat(b, now, G.xuongdem, G.xuongdem); this.bien({ k: 'dem' }); return true; }
      case 'ketrom': if (!co('ketrom')) return false; this._dat(b, now, G.ketrom); this.bien({ k: 'goi', b }); return true;
      case 'tinhyeu': if (!co('tinhyeu')) return false; this._dat(b, now, G.tinhyeu); this.bien({ k: 'goi', b }); return true;
      case 'dem1': { this._dat(b, now, G.dem1, 5); this.bien({ k: 'goi', b }); const bd = this.vai('badong'), ch = s.nguoi.filter((n) => !n.song); if (bd && s.ngay % 2 === 0 && ch.length) { s.d.hon = this.chon(ch).id; this.bien({ k: 'goihon', id: s.d.hon }, [bd.id, s.d.hon]); } return true; }
      case 'soi': this._dat(b, now, G.soi, 6); this.bien({ k: 'goi', b }); return true;
      case 'dem2': { const den = this.vai('soiden'), tr = this.vai('soitrang'); const can = (den && s.lay && s.d.nan) || (tr && s.ngay % 2 === 0); if (!can && !giau('soiden', 'soitrang')) return false; this._dat(b, now, can ? G.dem2 : 4 + this.rand() * 4, 3); this.bien({ k: 'goi', b }); return true; }
      case 'phuthuy': { const p = this.vai('phuthuy'), can = p && (s.thuoc.cuu || s.thuoc.doc); if (!can && !giau('phuthuy')) return false; this._dat(b, now, can ? G.phuthuy : 4 + this.rand() * 4, 3); this.bien({ k: 'goi', b }); return true; }
      case 'rang': { const L = this._rang(); this._dat(b, now, 6.5 + L * 5, 99); return true; }
      case 'thosan': { const n = this.ng(ai); if (!n || !this.idSong().length) return false; this._dat(b, now, G.thosan, 2); this.bien({ k: 'thosan', id: ai }); return true; }
      case 'truyen': if (!this.idSong().length) return false; this._dat(b, now, G.truyen, 2); this.bien({ k: 'truyen', id: ai }); return true;
      case 'xet': return this._xet(now);
      case 'cho': this._choGam(); return false;
      case 'dao': { const n = this.vai('doctai'); if (!n || !s.henDao) return false; s.henDao = false; n.lo = true; this._dat(b, now, G.dao, 2); s.ai = n.id; this.bien({ k: 'daochinh', id: n.id }); return true; }
      case 'bom': { const t = s.tayBom; if (!t) return false; if (!this.ng(t.id).song) { s.tayBom = null; return false; } if (!t.moi) { t.moi = true; this.bien({ k: 'bom', id: t.id }); } this._dat(b, now, G.bom, 0.4); s.ai = t.id; return true; }
      case 'bautruong': if (s.truong || this.song.length < 3) return false; s.phieu = {}; this._dat(b, now, G.bautruong, 5); this.bien({ k: 'bautruong' }); return true;
      case 'banluan': s.boQua = {}; this._dat(b, now, G.banluan, 12); this.bien({ k: 'banluan' }); return true;
      case 'bophieu': s.phieu = {}; this._dat(b, now, G.bophieu, 7); this.bien({ k: 'bophieu' }); return true;
      case 'phanxu': this._dat(b, now, G.phanxu, 2); this.bien({ k: 'phanxu', id: s.truong, ds: s.hoa }); return true;
      case 'trangtroi': this._dat(b, now, G.trangtroi, G.trangtroi); this.bien({ k: 'trangtroi', id: s.to }); return true;
      case 'hanhhinh': { const n = this.ng(s.to); this._dat(b, now, G.hanhhinh, 99); this._xu(n); return true; }
      case 'dung': this._dat(b, now, ai, 99); return true;
      case 'ngayqua': this._ngayQua(); return false;
    }
    return false;
  }
  /** Xong bước: chốt kết quả rồi đi tiếp. */
  _ra(now) {
    const s = this.s; switch (s.buoc) {
      case 'ketrom': { const n = this.vai('ketrom'); if (n && !s.xong[n.id]) this._trom(n, s.du.every((v) => laBay(v)) ? 0 : -1); break; }
      case 'tinhyeu': { const n = this.vai('tinhyeu'); if (n && s.d.yeu1 && !s.yeu) this._yeu(n, [n.id, s.d.yeu1]); break; }
      case 'soi': this._chotCan(); break;
      case 'thosan': if (!s.xong[s.ai]) this.bien({ k: 'khongban', id: s.ai }); break;
      case 'truyen': if (!s.xong[s.ai]) { s.truong = null; this.bien({ k: 'khongtruyen', id: s.ai }); } break;
      case 'dao': if (!s.xong[s.ai]) this._ban(this.ng(s.ai), this.chon(this.idSong([s.ai])), 'dao'); break;
      case 'bom': this._chuyenBom(s.ai); break;
      case 'bautruong': this._chotTruong(); break;
      case 'bophieu': this._chotPhieu(); break;
      case 'phanxu': if (!s.xong[s.truong]) { s.to = null; this.bien({ k: 'khongxu' }); s.hang = ['ngayqua', ...s.hang.filter((b) => b !== 'trangtroi' && b !== 'hanhhinh')]; } break;
    }
    if (s.buoc === 'bophieu' || s.buoc === 'phanxu') s.me = null;
    this._tiep(now);
  }
  /** Mọi người cần làm việc trong bước này đã làm xong chưa. */
  _du() {
    const s = this.s, x = s.xong; switch (s.buoc) {
      case 'chiabai': return s.nguoi.every((n) => n.may || x[n.id]);
      case 'soi': { const b = this.bay(); return !b.length || !this.viec(b[0]).some((v) => v.k === 'can' && v.chon.length) || (b.every((i) => s.d.can[i]) && new Set(b.map((i) => s.d.can[i])).size === 1); }
      case 'bautruong': case 'bophieu': return this.song.every((n) => n.id === s.me || s.phieu[n.id] !== undefined) && this._gio - (s.luotPhieu || 0) > 2000;
      case 'banluan': return this.song.filter((n) => n.id !== s.me).every((n) => n.may || s.boQua[n.id]) && this.song.some((n) => !n.may);
      case 'thosan': case 'truyen': case 'dao': case 'bom': return !!x[s.ai];
      case 'phanxu': return !!x[s.truong];
      case 'ketrom': case 'tinhyeu': case 'dem1': case 'dem2': case 'phuthuy': return s.nguoi.every((n) => x[n.id] || !this.viec(n.id).some((v) => v.dem));
    } return false;
  }
  // ───────── đêm
  _trom(n, i) { const s = this.s; s.xong[n.id] = true; if (i < 0) { this.bien({ k: 'trom', id: n.id, i: -1 }, [n.id]); return; } n.vai = s.du[i]; s.du[i] = 'ketrom'; this.bien({ k: 'trom', id: n.id, i, vai: n.vai }, [n.id]); if (n.vai === 'thaotung' && !s.nhiem) this._nhiem(n); if (n.vai === 'tinhyeu' && !s.hang.includes('tinhyeu')) s.hang.unshift('tinhyeu'); if (laBay(n.vai)) this.bien({ k: 'nhapbay', id: n.id }, this.bay()); }
  _yeu(n, ids) { const s = this.s; s.yeu = ids; s.mai = n.id; s.xong[n.id] = true; this.bien({ k: 'yeu', ids }, [...new Set([...ids, n.id])]); }
  _chotCan() { const s = this.s, d = {}, c = s.d.can; let nhat = 0; for (const i in c) if (this.ng(i)?.song) d[c[i]] = (d[c[i]] || 0) + 1; for (const i in d) nhat = Math.max(nhat, d[i]); const L = Object.keys(d).filter((i) => d[i] === nhat); if (!L.length) { this.bien({ k: 'nhin' }, this.bay()); return; } const v = this.chon(L); s.d.nan = v; this.bien({ k: 'can', id: v }, this.bay()); }
  /** Cô Bé hé mắt: mỗi giây có cơ may thoáng thấy một con sói, và cơ may bị sói bắt gặp. */
  _heMat(now) { const s = this.s, c = this.vai('cobe'); if (!c || !s.d.he || now - s.d.he < 1000) return; s.d.he = now; const b = this.bay(); for (const i of b) if (this.rand() < 0.1) { s.d.thay[i] = (s.d.thay[i] || 0) + 1; this.bien({ k: 'thoang', id: i, ro: Math.min(1, s.d.thay[i] / 2) }, [c.id]); } if (this.rand() < 0.07) this.bien({ k: 'anhmat', id: c.id }, b); }
  _rang() {
    const s = this.s, d = s.d, L = [], che = d.che; s.dem = false; const them = (id, vi, boi) => { if (id && this.ng(id).song && !L.some((q) => q[0] === id)) L.push([id, vi, boi]); };
    if (d.nan && d.nan !== che && !d.cuu) { if (d.lay) { const n = this.ng(d.nan); n.vai = 'soi'; this.bien({ k: 'thanhsoi', id: n.id }, [n.id, ...this.bay()]); if (s.nhiem && n.goc === 'thaotung') s.nhiem = null; } else them(d.nan, 'soi'); }
    if (d.xe && d.xe !== che) them(d.xe, 'soitrang'); if (d.giet && d.giet !== che) them(d.giet, 'dao'); if (d.doc && d.doc !== che) them(d.doc, 'doc'); if (d.dot) { for (const i of [...s.dau]) if (i !== che) them(i, 'lua'); s.dau = []; }
    for (const [i, boi] of s.phi) if (this.ng(boi).song && !L.some((q) => q[0] === boi)) them(i, 'phi'); s.phi = []; s.cheCu = che || null;
    s.qua = d.qua && this.ng(d.qua).song ? d.qua : null; s.me = d.me && this.ng(d.me).song ? d.me : null; s.nen = d.nen ? { id: d.nen, boi: d.hon } : null; if (d.bom) s.tayBom = { id: d.bom, con: d.kim };
    this.bien({ k: 'rang', so: L.length }); s.hang = ['xet', 'cho', 'dao', 'xet', 'bom', 'xet', 'bautruong', 'banluan', 'bophieu']; this._yen = true; const chet = this._giet(L); this._yen = false; if (s.me && !this.ng(s.me).song) s.me = null; if (s.qua && !this.ng(s.qua).song) s.qua = null; if (s.me) this.bien({ k: 'meman', id: s.me }); if (s.qua) this.bien({ k: 'quadau', id: s.qua }); if (s.nen && this.ng(s.nen.id).song && this.vai('badong')) this.bien({ k: 'nen', id: s.nen.id }, [this.vai('badong').id]); return chet;
  }
  /** Cho chết một loạt, kéo theo người yêu, xếp việc của Thợ Săn và Trưởng Làng. Trả về số người chết. */
  _giet(ds) {
    const s = this.s, viec = [], hang = [...ds]; let dem = 0, truong = null; while (hang.length) { const [id, vi] = hang.shift(), n = this.ng(id); if (!n.song) continue; n.song = false; n.vi = vi; n.ngay = s.ngay; dem++; if (s.tuy.loVai) n.lo = true; this.bien({ k: 'chet', id, vi, vai: s.tuy.loVai ? n.vai : null }); bo(s.dau, id); if (s.yeu?.includes(id)) hang.push([s.yeu[0] === id ? s.yeu[1] : s.yeu[0], 'tim']); if (n.vai === 'thosan') viec.push(['thosan', id]); if (s.truong === id) truong = id; }
    if (truong) viec.push(['truyen', truong]); if (dem && s.buoc !== 'xuongdem' && !this._yen) viec.unshift(['dung', 3.2 + dem]); s.hang.unshift(...viec); return dem;
  }
  _choGam() { const s = this.s, t = this.vai('thuancho'); if (!t) return; const L = s.nguoi, i = L.indexOf(t), ke = (h) => { for (let k = 1; k < L.length; k++) { const n = L[(i + h * k + L.length * k) % L.length]; if (n.song) return n; } return null; }, k = [ke(1), ke(-1)].filter((n) => n && n !== t); const g = k.some((n) => laSoi(n.vai)); if (g) this.bien({ k: 'chogam' }); this.bien({ k: 'choyen', gam: g, ke: [...new Set(k.map((n) => n.id))] }, [t.id]); }
  // ───────── ngày
  _ban(n, id, vi) { const s = this.s, t = this.ng(id), soi = laSoi(t.vai); s.xong[n.id] = true; this.bien({ k: 'ban', id: n.id, ai: id, vi }); if (vi === 'dao') { this._giet(soi ? [[id, 'sung']] : [[id, 'sung'], [n.id, 'dao0']]); if (soi) { const cu = s.truong; s.truong = n.id; s.hang = s.hang.filter((b) => !(Array.isArray(b) && b[0] === 'truyen')); this.bien({ k: 'truong', id: n.id, cu, dao: true }); this._soatNhiem('truong', n.id); } } else this._giet([[id, 'sung']]); }
  _chuyenBom(tu, den) { const s = this.s, t = s.tayBom; t.con--; if (t.con <= 0) { const n = this.ng(t.id); this.bien({ k: 'no', id: t.id }); s.tayBom = null; const b = this.vai('datbom'); if (b && b !== n && (VAI[n.vai].phe === 'soi' || DOC_HANH.has(n.vai))) { s.bom++; this.bien({ k: 'thembom' }, [b.id]); } this._giet([[n.id, 'bom']]); return; } if (den) { t.tu = tu; t.id = den; this.bien({ k: 'nem', id: tu, ai: den }); } else this.bien({ k: 'giubom', id: tu }); s.hang.unshift('bom'); }
  dem(phieu = this.s.phieu, bau = false) { const s = this.s, d = {}; for (const i in phieu) { const n = this.ng(i); if (!n?.song || !phieu[i]) continue; d[phieu[i]] = (d[phieu[i]] || 0) + (!bau && s.truong === n.id ? 2 : 1); } if (!bau && s.qua && this.ng(s.qua).song) d[s.qua] = (d[s.qua] || 0) + 2; return d; }
  _nhat(d) { let m = 0; for (const i in d) m = Math.max(m, d[i]); return m ? Object.keys(d).filter((i) => d[i] === m) : []; }
  _chotTruong() { const s = this.s, d = this.dem(s.phieu, true), L = this._nhat(d); if (!L.length) { this.bien({ k: 'khongtruong' }); return; } const id = this.chon(L); s.truong = id; this.bien({ k: 'truong', id, phieu: { ...s.phieu }, so: d[id], hoa: L.length > 1 }); this._soatNhiem('truong', id); }
  _chotPhieu() { const s = this.s, d = this.dem(), L = this._nhat(d); this.bien({ k: 'kiem', phieu: { ...s.phieu }, dem: d, qua: s.qua, suong: s.suongMu }); s.suongMu = false; s.hoa = null; if (!L.length) { this.bien({ k: 'khongxu' }); s.hang = ['ngayqua', 'xuongdem']; return; } if (L.length > 1) { const t = s.truong && this.ng(s.truong); if (!t?.song || s.me === t.id) { this.bien({ k: 'khongxu', hoa: L }); s.hang = ['ngayqua', 'xuongdem']; return; } s.hoa = L; s.hang = ['phanxu', 'trangtroi', 'hanhhinh', 'xet', 'xuongdem']; return; } s.to = L[0]; s.hang = ['trangtroi', 'hanhhinh', 'xet', 'xuongdem']; }
  _xu(n) { const s = this.s; const phe = VAI[n.vai].phe; this.bien({ k: 'xu', id: n.id, vai: n.vai, phe: laSoi(n.vai) ? 'soi' : phe }); n.lo = true; if (n.vai === 'thienthan' && s.ngay === 1) this._rieng(n.id, 'thienthan'); this._soatNhiem('xu', n.id); this._yen = true; this._giet([[n.id, 'xu']]); this._yen = false; this._ngayQua(); }
  _rieng(id, v) { const s = this.s; if (s.rieng.some((q) => q.id === id)) return; s.rieng.push({ id, vai: v }); this.bien({ k: 'thangrieng', id, vai: v }); }
  _soatNhiem(k, ai) { const s = this.s, m = s.nhiem; if (!m || m.xong || m.k !== k || m.ai !== ai || s.ngay > m.han) return; m.xong = true; const n = s.nguoi.find((q) => q.goc === 'thaotung' || q.vai === 'thaotung'); if (n) this._rieng(n.id, 'thaotung'); }
  /** Hết buổi họp: Thiên Thần và Kẻ Thao Túng quá hạn thì thành dân. */
  _ngayQua() { const s = this.s; for (const n of this.song) { if (n.vai === 'thienthan') { n.vai = 'dan'; this.bien({ k: 'thanhdan', id: n.id, tu: 'thienthan' }, [n.id]); } if (n.vai === 'thaotung' && s.nhiem && !s.nhiem.xong && s.ngay >= s.nhiem.han) { n.vai = 'dan'; this.bien({ k: 'thanhdan', id: n.id, tu: 'thaotung' }, [n.id]); } } }
  // ───────── thắng thua
  _xet(now) { const t = this.thang(); if (!t) return false; const s = this.s; s.ket = t; s.buoc = 'het'; s.moc = now; s.het = 0; s.hang = []; s.dem = false; for (const n of s.nguoi) n.lo = true; this.bien({ k: 'het', ...t, rieng: s.rieng, vai: Object.fromEntries(s.nguoi.map((n) => [n.id, n.vai])) }); return true; }
  /** Ai thắng: { phe, ids } hoặc null nếu ván còn tiếp. */
  thang() {
    const s = this.s, L = this.song, ids = (f) => s.nguoi.filter(f).map((n) => n.id), goi = (phe, a) => ({ phe, ids: [...new Set([...a, ...s.rieng.map((r) => r.id)])] }), lech = this.tinhLech, doi = s.yeu && s.yeu.every((i) => this.ng(i).song); if (!L.length) return goi('hoa', []);
    if (doi && lech && L.every((n) => s.yeu.includes(n.id) || n.id === s.mai)) return goi('yeu', [...s.yeu, s.mai]);
    const soi = L.filter((n) => VAI[n.vai].phe === 'soi'), doc = L.filter((n) => DOC_HANH.has(n.vai)), kh = L.length - soi.length - doc.length, giu = doi && lech; // đôi khác phe còn sống thì chưa phe nào thắng được nếu họ còn đường đi tới cuối
    if (L.length === 1 && doc.length) return goi(doc[0].vai, [doc[0].id]); if (doc.length === 1 && L.length === 2 && !soi.length && !doi) return goi(doc[0].vai, [doc[0].id]);
    if (!soi.length && !doc.length) return goi('lang', ids((n) => VAI[n.vai].phe === 'lang'));
    if (!doc.length && soi.length >= kh && !giu) return goi('soi', [...ids((n) => VAI[n.vai].phe === 'soi'), ...(doi && !lech && soi.some((n) => s.yeu.includes(n.id)) ? [s.mai] : [])]); return null;
  }
  // ───────── việc của từng người
  /** Những việc người này được làm ngay lúc này: { k, chon: ids, so, dem (bước chờ việc này) }. */
  viec(id) {
    const s = this.s, n = this.ng(id), V = [], x = s.xong[id]; if (!n) return V; const them = (k, chon, so = 1, o = {}) => V.push({ k, chon, so, ...o }), v = n.vai, khac = this.idSong([id]);
    if (s.buoc === 'chiabai') { if (!x) them('xong', [], 0, { dem: true }); return V; }
    if (s.buoc === 'thosan' && s.ai === id && !x) { them('ban', this.idSong(), 1, { boqua: true, dem: true }); return V; } if (s.buoc === 'truyen' && s.ai === id && !x) { them('truyen', this.idSong(), 1, { dem: true }); return V; }
    if (s.buoc === 'dem1' && s.d.hon === id && !x) { them('nen', this.idSong(), 1, { dem: true }); return V; } if (!n.song) return V; const D = { dem: true };
    switch (s.buoc) {
      case 'ketrom': if (v === 'ketrom' && !x) V.push({ k: 'trom', la: [...s.du], so: 0, chon: [], buoc: s.du.every((q) => laBay(q)), ...D }); break;
      case 'tinhyeu': if (v === 'tinhyeu' && !x) them('yeu', this.idSong(), 2, { boqua: true, ...D }); break;
      case 'dem1': if (x) break;
        if (v === 'baove') them('che', this.idSong([s.cheCu]), 1, { boqua: true, ...D }); else if (v === 'tientri') them('soi', khac.filter((i) => !s.soiRa[i]), 1, { boqua: true, ...D }); else if (v === 'qua') them('qua', khac, 1, { boqua: true, ...D }); else if (v === 'datbom' && s.bom > 0) them('bom', khac, 1, { boqua: true, ...D });
        else if (v === 'doctai' && s.dao > 0 && s.ngay > 1) them('dao', [], 0, { boqua: true, ...D }); else if (v === 'soime' && s.ngay > 1) them('me', this.idSong(this.bay()), 1, { boqua: true, ...D }); else if (v === 'satthu') them('giet', khac, 1, { boqua: true, ...D }); else if (v === 'phonghoa') { const c = khac.filter((i) => !s.dau.includes(i)); if (c.length) them('dau', c, 2, { boqua: true, ...D }); if (s.dau.length) them('dot', [], 0, D); } break;
      case 'soi': if (laBay(v)) them('can', this.idSong(this.bay()).filter((i) => this.ng(i).vai !== 'satthu'), 1, { da: s.d.can[id], doi: true }); if (v === 'cobe') V.push({ k: 'he', chon: [], so: 0, da: !!s.d.he }); break;
      case 'dem2': if (x) break; if (v === 'soiden' && s.lay && s.d.nan) them('lay', [], 0, { ai: s.d.nan, boqua: true, ...D }); if (v === 'soitrang' && s.ngay % 2 === 0) them('xe', khac.filter((i) => i !== s.d.nan), 1, { boqua: true, ...D }); break;
      case 'phuthuy': if (v !== 'phuthuy' || x) break; if (s.thuoc.cuu && s.d.nan && !s.d.cuu) them('cuu', [], 0, { ai: s.d.nan }); if (s.thuoc.doc && !s.d.doc) them('doc', khac, 1); if (s.thuoc.cuu || s.thuoc.doc) V.push({ k: 'xong', chon: [], so: 0, ...D }); break;
      case 'dao': if (s.ai === id && !x) them('ban', khac, 1, D); break; case 'bom': if (s.ai === id && !x) { let c = khac.filter((i) => i !== s.tayBom.tu); if (!c.length) c = khac; them('nem', c, 1, D); } break;
      case 'bautruong': if (s.me !== id) them('phieu', this.idSong(), 1, { da: s.phieu[id], doi: true, boqua: true }); break;
      case 'banluan': if (v === 'ninja' && !s.daPhi && s.me !== id) them('phi', khac, 1, { boqua: true }); if (s.me !== id) V.push({ k: 'boqua', chon: [], so: 0, da: !!s.boQua[id] }); break;
      case 'bophieu': if (s.me !== id) them('phieu', khac, 1, { da: s.phieu[id], doi: true, boqua: true }); if (v === 'soisuong' && s.suong) V.push({ k: 'suong', chon: [], so: 0 }); break;
      case 'phanxu': if (s.truong === id && !x) them('xu', [...s.hoa], 1, D); break;
    } return V;
  }
  /** Nhận một việc. Trả về true nếu hợp lệ. a: { k, id | ids | i | b }; id rỗng nghĩa là bỏ qua. */
  lam(id, a, now) {
    const s = this.s, n = this.ng(id), q = n && this.viec(id).find((v) => v.k === a.k || (a.k === 'thoi' && v.boqua && v.dem)); if (!q) return false; const d = s.d, xong = () => (s.xong[id] = true), ok = (i) => q.chon.includes(i); if (a.k === 'thoi') { xong(); if (s.buoc === 'thosan') this.bien({ k: 'khongban', id }); return true; } const bqua = q.boqua && !a.id && !a.ids; if (q.so === 1 && !bqua && !ok(a.id)) return false;
    switch (a.k) {
      case 'xong': xong(); break; case 'trom': if (!(a.i >= -1 && a.i < s.du.length) || (a.i < 0 && q.buoc)) return false; this._trom(n, a.i); break;
      case 'yeu': { const L = [...new Set(a.ids || [])].filter(ok); if (L.length === 1) L.push(id); if (new Set(L).size === 2) this._yeu(n, L.slice(0, 2)); else xong(); break; }
      case 'che': d.che = a.id || null; xong(); break; case 'soi': xong(); if (a.id) { const v = this.ng(a.id).vai; s.soiRa[a.id] = v; this.bien({ k: 'soi', id: a.id, vai: v }, [id]); } break; case 'qua': d.qua = a.id || null; xong(); break;
      case 'bom': xong(); if (a.id) { d.bom = a.id; d.kim = 2 + Math.floor(this.rand() * Math.max(3, Math.min(7, this.song.length))); s.bom--; this.bien({ k: 'datbom', id: a.id, kim: d.kim }, [id]); } break; case 'dao': s.henDao = true; s.dao--; xong(); break;
      case 'me': d.me = a.id || null; xong(); break; case 'giet': d.giet = a.id || null; xong(); break; case 'dau': { const L = [...new Set(a.ids || (a.id ? [a.id] : []))].filter(ok).slice(0, 2); s.dau.push(...L); xong(); break; } case 'dot': d.dot = true; xong(); break;
      case 'nen': d.nen = a.id; xong(); break; case 'can': if (d.can[id] === a.id) break; d.can[id] = a.id; this.bien({ k: 'ngam', id, ai: a.id }, this.bay()); break; case 'he': d.he = a.b ? now : 0; break;
      case 'lay': if (a.b) { d.lay = true; s.lay = false; this.bien({ k: 'truyenmau', id: d.nan }, this.bay()); } xong(); break; case 'xe': d.xe = a.id || null; if (s.xong[id] !== true) xong(); break;
      case 'cuu': d.cuu = true; s.thuoc.cuu = false; if (!s.thuoc.doc) xong(); break; case 'doc': d.doc = a.id; s.thuoc.doc = false; if (!s.thuoc.cuu || !d.nan || d.cuu) xong(); break;
      case 'ban': if (bqua) { xong(); this.bien({ k: 'khongban', id }); } else this._ban(n, a.id, s.buoc === 'dao' ? 'dao' : 'san'); break; case 'truyen': s.truong = a.id; xong(); this.bien({ k: 'truong', id: a.id, cu: id }); break;
      case 'nem': xong(); this._chuyenBom(id, a.id); s.buoc = 'bomnem'; s.het = now + 750; s.it = s.het; break;
      case 'phieu': { const m = a.id || 0; if (s.phieu[id] === m) break; s.phieu[id] = m; s.luotPhieu = now; this.bien({ k: 'phieu', id, ai: m, b: s.buoc }, s.suongMu ? [id] : null); break; }
      case 'suong': s.suong = false; s.suongMu = true; this.bien({ k: 'suong' }); break; case 'boqua': s.boQua[id] = !!a.b; break;
      case 'phi': if (a.id) { s.daPhi = true; s.phi.push([a.id, id]); this.bien({ k: 'phi', id: a.id }, [id]); this.bien({ k: 'vut', id }); } break; case 'xu': s.to = a.id; xong(); this.bien({ k: 'quyet', id, ai: a.id }); break;
      default: return false;
    } return true;
  }
  /** Kênh chat người này được nói lúc này. */
  kenh(id) {
    const s = this.s, n = this.ng(id), K = []; if (!n) return K; if (s.buoc === 'cho' || s.buoc === 'het') return ['lang']; if (!n.song) return s.buoc === 'trangtroi' && s.to === id ? ['lang'] : ['chet'];
    if (s.dem) { if (laBay(n.vai) && ['dem1', 'soi', 'dem2'].includes(s.buoc)) K.push('soi'); if (s.yeu?.includes(id) && s.yeu.every((i) => this.ng(i).song)) K.push('yeu'); if (n.vai === 'goihon') K.push('chet'); } else if (s.buoc !== 'rang' && s.buoc !== 'hanhhinh' && s.me !== id && (s.buoc !== 'trangtroi' || s.to === id)) K.push('lang'); return K;
  }
  noi(id, kenh, chu) {
    const s = this.s; chu = String(chu || '').replace(/\s+/g, ' ').trim().slice(0, 240); if (!chu || !this.kenh(id).includes(kenh)) return false; const chet = s.nguoi.filter((n) => !n.song).map((n) => n.id), cho = kenh === 'lang' ? (s.me ? s.nguoi.filter((n) => n.id !== s.me).map((n) => n.id) : null) : kenh === 'soi' ? [...this.bay(), ...(s.honBiet ? chet : [])] : kenh === 'yeu' ? [...s.yeu] : [...chet, ...(s.dem && this.vai('goihon') ? [this.vai('goihon').id] : [])]; this.bien({ k: 'noi', id, kenh, chu }, cho); return true;
  }
  /** Phần ván đấu mà người này được thấy. tu: đã nhận tới biến cố số mấy. */
  xem(id, tu = 0) {
    const s = this.s, n = this.ng(id), het = s.buoc === 'het', hon = n && !n.song && s.honBiet, bay = n && laBay(n.vai) && n.song, me = s.me === id && !s.dem && s.buoc !== 'rang', biet = (q) => q.id === id || q.lo || het || hon, R = { toi: id, ngay: s.ngay, dem: s.dem, buoc: s.buoc, moc: s.moc, het: s.het, ai: s.ai, sb: s.sb, truong: s.truong, qua: s.qua, me: s.me, to: s.to, bai: s.bai, loVai: s.tuy.loVai, suongMu: s.suongMu, ket: s.ket, rieng: het ? s.rieng : s.rieng.filter((r) => r.id === id || r.vai === 'thienthan'), bom: s.tayBom && !s.dem ? { id: s.tayBom.id } : null, mu: me };
    R.nguoi = s.nguoi.map((q) => { const o = { id: q.id, ten: q.ten, mat: q.mat, may: q.may, song: q.song, vi: q.vi }; if (biet(q)) { o.vai = q.vai; o.goc = q.goc; } else if (bay && laBay(q.vai)) o.vai = q.vai === 'soitrang' ? 'soi' : q.vai; else if (bay && q.vai === 'satthu') o.vai = 'satthu'; if (s.soiRa[q.id] && n?.goc && n.vai === 'tientri') o.soi = s.soiRa[q.id]; return o; });
    if (!s.dem && (s.buoc === 'bophieu' || s.buoc === 'bautruong' || s.buoc === 'phanxu')) R.phieu = me ? {} : s.suongMu ? (s.phieu[id] !== undefined ? { [id]: s.phieu[id] } : {}) : { ...s.phieu };
    if (n) { R.vai = n.vai; R.song = n.song; R.viec = this.viec(id); R.kenh = this.kenh(id); const y = s.yeu; if (y?.includes(id) || s.mai === id || hon || het) R.yeu = y; if (n.vai === 'phuthuy') R.thuoc = { ...s.thuoc }; if (n.vai === 'phonghoa') R.dau = [...s.dau]; if (n.vai === 'badong' && s.nen && !s.dem) R.nen = s.nen.id; if (n.vai === 'thaotung' || (n.goc === 'thaotung' && s.nhiem?.xong)) R.nhiem = s.nhiem; if (n.vai === 'datbom') R.khoBom = s.bom; if (n.vai === 'doctai') R.dao = s.dao; if (n.vai === 'soiden') R.lay = s.lay; if (n.vai === 'soisuong') R.suong = s.suong; if (bay && s.buoc === 'soi') R.can = { ...s.d.can }; if ((bay && (s.buoc === 'dem2')) || (n.vai === 'phuthuy' && s.buoc === 'phuthuy' && s.thuoc.cuu)) R.nan = s.d.nan || null; if (n.vai === 'baove') R.cheCu = s.cheCu; }
    R.bien = s.bien.filter((e) => e.i > tu && (!e.cho || e.cho.includes(id) || (hon && ['ngam', 'can', 'soi'].includes(e.k))) && !(me && !['chet', 'dem'].includes(e.k))).map(({ cho, ...e }) => e); return R;
  }
}
export { PHE };
