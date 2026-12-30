// Lõi luật một ván. Chạy ở máy chủ phòng; mọi trạng thái nằm trong this.s (dữ liệu thuần, lưu và nạp lại được). Mỗi người chỉ nhận phần được phép biết qua xem(id).
import { VAI, PHE, laSoi, laBay, DOC_HANH } from './vai.js';

/** Số giây tối đa của từng bước. vai: một lượt thức ban đêm, vai nào cũng bằng nhau; làm xong sớm thì ngủ lại ngay. truyen: Trưởng Làng vừa chết chọn người thay mình. */
export const GIO = { chiabai: 14, xuongdem: 5, vai: 20, thosan: 16, truyen: 10, dao: 18, bom: 6, bautruong: 40, bophieu: 150, phanxu: 15, trangtroi: 9, hanhhinh: 10 };
/** Thứ tự gọi vai ban đêm, mỗi lượt một vai. Muốn đổi trình tự thì đổi chỗ các dòng ở đây. dau: chỉ đêm đầu; tu: từ đêm thứ mấy; chan: chỉ đêm chẵn; vai: lá bài nổi lên khi tên bước khác tên vai. */
export const THU_TU = [
  { b: 'ketrom', dau: true }, { b: 'tinhyeu', dau: true }, { b: 'tinhnhan', dau: true, vai: 'tinhyeu' },
  { b: 'baove' }, { b: 'tientri' }, { b: 'goihon', tu: 2 }, { b: 'badong', chan: true },
  { b: 'soime', tu: 2 }, { b: 'soi' }, { b: 'soiden' }, { b: 'soitrang', chan: true },
  { b: 'satthu' }, { b: 'phonghoa' }, { b: 'phuthuy' }, { b: 'datbom' }, { b: 'qua' }, { b: 'doctai', tu: 2 },
];
const LUOT = new Map(THU_TU.map((t) => [t.b, t]));
/** Những lá bài nổi lên ở bước này. Lượt bầy sói thì cả bầy cùng thức. */
export const laNoi = (b, bai) => (b === 'soi' ? [...new Set(bai.filter(laBay))] : LUOT.has(b) ? [LUOT.get(b).vai || b] : []);
/** Phiếu của Trưởng Làng khi làng xử tội; quạ đậu thì mang sẵn chừng này phiếu. */
export const PHIEU_TRUONG = 1.5, PHIEU_QUA = 2;
/** Bầy sói chỉ cùng một người thì sau chừng này mili giây là chốt và đi ngủ, ai lỡ tay còn kịp đổi. Con nào cũng chỉ rồi mà mỗi con một ý thì chờ lâu hơn. */
export const CHOT_BAY = 1300, CHOT_LECH = 8000;
const bo = (a, x) => { const i = a.indexOf(x); if (i >= 0) a.splice(i, 1); };

export class Van {
  /** nguoi: [{id, ten, mat, may}] theo thứ tự ghế; bo: danh sách vai; tuy: { gio: {...}, loVai, honBiet }; hat: số gieo. */
  constructor({ nguoi, bo: bai, tuy = {}, hat = (Math.random() * 2 ** 31) | 0, s } = {}) {
    if (s) { this.s = s; return; }
    this.s = { v: 1, hat, bai: [...bai], tuy: { loVai: false, ...tuy, gio: { ...GIO, ...tuy.gio } }, ngay: 0, dem: false, buoc: 'cho', moc: 0, het: 0, it: 0, hang: [], xong: {}, nguoi: nguoi.map((n) => ({ id: n.id, ten: n.ten, mat: n.mat, may: !!n.may, song: true, vai: null, goc: null, lo: false })), truong: null, yeu: null, mai: null, du: [], phieu: {}, qua: null, d: {}, thuoc: { cuu: true, doc: true }, lay: true, suong: true, dao: 1, henDao: false, bom: 1, tayBom: null, dau: [], phi: [], daPhi: false, me: null, nen: null, soiRa: {}, cheCu: null, nhiem: null, ket: null, rieng: [], to: null, bien: [], sb: 0, suongMu: false, chot: 0 };
    this.s.honBiet = !!tuy.honBiet; // người chết có được xem hết vai không; mặc định là không, tới hết ván mới lật bài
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
  nhip(now) { const s = this.s; this._gio = now; if (s.buoc === 'cho' || s.buoc === 'het') return; if (s.buoc === 'soi') this._heMat(now); if (s.buoc === 'bophieu' && !s.chot && this._duPhieu()) { s.chot = now; if (s.het - now > 10000) { s.het = now + 10000; this.bien({ k: 'chot' }); } } if (now >= s.het || (now >= s.it && this._du())) this._ra(now); }
  _tiep(now) { const s = this.s; for (let k = 0; k < 80; k++) { const b = s.hang.shift(); if (!b) { s.hang.push('xuongdem'); continue; } const [ten, ai] = typeof b === 'string' ? [b] : b; if (this._vao(ten, ai, now)) return; } }
  /** Đêm nay có gọi vai này không. Lá nào có trong bộ bài thì vẫn gọi, dù người giữ đã chết hay lá đang nằm dư, để không ai đoán được; chỉ bỏ khi cả làng đã biết mặt người giữ. */
  _goi(t) {
    const s = this.s, v = t.vai || t.b, co = t.b === 'soi' ? laBay : (x) => x === v; if (!s.bai.some(co) || (t.dau && s.ngay > 1) || (t.tu && s.ngay < t.tu) || (t.chan && s.ngay % 2)) return false;
    const giu = s.nguoi.filter((n) => co(n.goc) || co(n.vai)); return !giu.length || giu.some((n) => !n.lo);
  }
  /** Vào một bước. Trả về false nếu bước này không cần dừng lại. */
  _vao(b, ai, now) {
    const s = this.s, G = s.tuy.gio; s.ai = ai ?? null;
    if (LUOT.has(b)) { // một vai thức dậy; người thật sự có việc hay không thì đồng hồ vẫn như nhau
      if (b === 'badong') { const ch = s.nguoi.filter((n) => !n.song); if (this.vai('badong') && ch.length) { s.d.hon = this.chon(ch).id; this.bien({ k: 'goihon', id: s.d.hon }, [this.vai('badong').id, s.d.hon]); } }
      this._dat(b, now, G[b] ?? G.vai, 1); const that = s.nguoi.some((n) => this.viec(n.id).length), dong = s.nguoi.filter((n) => !n.may).length > 1; s.it = now + (that ? 3500 + this.rand() * (b === 'soi' ? 1 : 1000) : (b === 'tientri' ? 7 : 3.5) * 1000 + this.rand() * 4500 + (dong && this.rand() < 0.35 ? this.rand() * 6000 : 0)); this.bien({ k: 'goi', b }); return true;
    }
    switch (b) {
      case 'chiabai': this._dat(b, now, G.chiabai, 4); return true;
      case 'xuongdem': { s.ngay++; s.dem = true; s.d = { can: {}, he: 0, thay: {} }; s.qua = s.nen = s.me = s.to = null; s.phieu = {}; s.suongMu = false; s.daPhi = false; s.hang = [...THU_TU.filter((t) => this._goi(t)).map((t) => t.b), 'rang']; this._dat(b, now, G.xuongdem, G.xuongdem); this.bien({ k: 'dem' }); return true; }
      case 'rang': { const L = this._rang(); this._dat(b, now, 6.5 + L * 5, 99); return true; }
      case 'thosan': { const n = this.ng(ai); if (!n || !this.idSong().length) return false; this._dat(b, now, G.thosan, 2); this.bien({ k: 'thosan', id: ai }); return true; }
      case 'truyen': if (!this.idSong().length) return false; this._dat(b, now, G.truyen, 2); this.bien({ k: 'truyen', id: ai }); return true;
      case 'xet': return this._xet(now);
      case 'cho': this._choGam(); return false;
      case 'dao': { const n = this.vai('doctai'); if (!n || !s.henDao) return false; s.henDao = false; n.lo = true; this._dat(b, now, G.dao, 2); s.ai = n.id; this.bien({ k: 'daochinh', id: n.id }); return true; }
      case 'bom': { const t = s.tayBom; if (!t) return false; if (!this.ng(t.id).song) { s.tayBom = null; return false; } if (!t.moi) { t.moi = true; this.bien({ k: 'bom', id: t.id }); } this._dat(b, now, G.bom, 0.4); s.ai = t.id; return true; }
      case 'bautruong': if (s.truong || this.song.length < 3) return false; s.phieu = {}; this._dat(b, now, G.bautruong, 5); this.bien({ k: 'bautruong' }); return true;
      case 'bophieu': s.phieu = {}; s.chot = 0; this._dat(b, now, G.bophieu, 1e6); this.bien({ k: 'bophieu' }); return true;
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
      case 'soi': this._chotCan(); s.hang.unshift(['dung', 2.6]); break; // nghỉ một nhịp cho bầy thấy mình cắn ai
      case 'thosan': if (!s.xong[s.ai]) this.bien({ k: 'khongban', id: s.ai }); break;
      case 'truyen': { const da = s.xong[s.ai]; if (!da) { s.truong = null; this.bien({ k: 'khongtruyen', id: s.ai }); } s.hang.unshift(['dung', da ? 3.8 : 1.6]); break; } // nghỉ một nhịp cho làng thấy bục đổi chủ
      case 'dao': if (!s.xong[s.ai]) this._ban(this.ng(s.ai), this.chon(this.idSong([s.ai])), 'dao'); break;
      case 'bom': this._chuyenBom(s.ai); break;
      case 'bautruong': this._chotTruong(); break;
      case 'bophieu': this._chotPhieu(); break;
      case 'phanxu': if (!s.xong[s.truong]) { s.to = null; this.bien({ k: 'khongxu' }); s.hang = ['ngayqua', ...s.hang.filter((b) => b !== 'trangtroi' && b !== 'hanhhinh')]; } break;
    }
    if (s.buoc === 'bophieu' || s.buoc === 'phanxu') s.me = null;
    this._tiep(now);
  }
  /** Ai được bỏ phiếu cũng đã chỉ tay chưa. Đủ rồi thì chỉ còn mười giây để đổi ý. */
  _duPhieu() { const s = this.s; return this.song.every((n) => n.id === s.me || s.phieu[n.id] !== undefined); }
  /** Mọi người cần làm việc trong bước này đã làm xong chưa. */
  _du() {
    const s = this.s, x = s.xong; switch (s.buoc) {
      case 'chiabai': return s.nguoi.every((n) => n.may || x[n.id]);
      case 'soi': { const b = this.bay(), c = s.d.can; if (!b.length || !this.viec(b[0]).some((v) => v.k === 'can' && v.chon.length)) return true; return b.every((i) => c[i]) && this._gio - (s.d.canLuc || 0) >= (new Set(b.map((i) => c[i])).size === 1 ? CHOT_BAY : CHOT_LECH); }
      case 'bautruong': return this._duPhieu() && this._gio - (s.luotPhieu || 0) > 2500;
      case 'thosan': case 'truyen': case 'dao': case 'bom': return !!x[s.ai];
      case 'phanxu': return !!x[s.truong];
    } return LUOT.has(s.buoc) && s.nguoi.every((n) => x[n.id] || !this.viec(n.id).some((v) => v.dem));
  }
  // ───────── đêm
  _trom(n, i) { const s = this.s; s.xong[n.id] = true; if (i < 0) { this.bien({ k: 'trom', id: n.id, i: -1 }, [n.id]); return; } n.vai = s.du[i]; s.du[i] = 'ketrom'; s.it = Math.max(s.it, (this._gio || 0) + 3200); s.het = Math.max(s.het, s.it); this.bien({ k: 'trom', id: n.id, i, vai: n.vai }, [n.id]); if (n.vai === 'thaotung' && !s.nhiem) this._nhiem(n); if (laBay(n.vai)) this.bien({ k: 'nhapbay', id: n.id }, this.bay()); }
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
    this.bien({ k: 'rang', so: L.length }); s.hang = ['xet', 'cho', 'dao', 'xet', 'bom', 'xet', 'bautruong', 'bophieu']; this._yen = true; const chet = this._giet(L); this._yen = false; if (s.me && !this.ng(s.me).song) s.me = null; if (s.qua && !this.ng(s.qua).song) s.qua = null; if (s.me) this.bien({ k: 'meman', id: s.me }); if (s.qua) this.bien({ k: 'quadau', id: s.qua }); if (s.nen && this.ng(s.nen.id).song && this.vai('badong')) this.bien({ k: 'nen', id: s.nen.id }, [this.vai('badong').id]); return chet;
  }
  /** Cho chết một loạt, kéo theo người yêu, xếp việc của Thợ Săn và Trưởng Làng. Trả về số người chết. */
  _giet(ds) {
    const s = this.s, viec = [], hang = [...ds]; let dem = 0, truong = null; while (hang.length) { const [id, vi] = hang.shift(), n = this.ng(id); if (!n.song) continue; n.song = false; n.vi = vi; n.ngay = s.ngay; dem++; if (s.tuy.loVai) n.lo = true; this.bien({ k: 'chet', id, vi, vai: s.tuy.loVai ? n.vai : null }); bo(s.dau, id); if (s.yeu?.includes(id)) hang.push([s.yeu[0] === id ? s.yeu[1] : s.yeu[0], 'tim']); if (n.vai === 'thosan') viec.push(['thosan', id]); if (s.truong === id) truong = id; }
    if (truong) viec.push(['truyen', truong]); if (dem && s.buoc !== 'xuongdem' && !this._yen) viec.unshift(['dung', 3.2 + dem]); s.hang.unshift(...viec); return dem;
  }
  _choGam() { const s = this.s, t = this.vai('thuancho'); if (!t) return; const L = s.nguoi, i = L.indexOf(t), ke = (h) => { for (let k = 1; k < L.length; k++) { const n = L[(i + h * k + L.length * k) % L.length]; if (n.song) return n; } return null; }, k = [ke(1), ke(-1)].filter((n) => n && n !== t); const g = k.some((n) => laSoi(n.vai)); if (g) this.bien({ k: 'chogam' }); this.bien({ k: 'choyen', gam: g, ke: [...new Set(k.map((n) => n.id))] }, [t.id]); }
  // ───────── ngày
  _ban(n, id, vi) { const s = this.s, t = this.ng(id), soi = laSoi(t.vai); s.xong[n.id] = true; this.bien({ k: 'ban', id: n.id, ai: id, vi }); if (vi === 'dao') { this._giet(soi ? [[id, 'sung']] : [[id, 'sung'], [n.id, 'dao0']]); if (soi && n.song) { const cu = s.truong; s.truong = n.id; s.hang = s.hang.filter((b) => !(Array.isArray(b) && b[0] === 'truyen')); this.bien({ k: 'truong', id: n.id, cu, dao: true }); this._soatNhiem('truong', n.id); } } else this._giet([[id, 'sung']]); }
  _chuyenBom(tu, den) { const s = this.s, t = s.tayBom; t.con--; if (t.con <= 0) { const n = this.ng(t.id); this.bien({ k: 'no', id: t.id }); s.tayBom = null; const b = this.vai('datbom'); if (b && b !== n && (VAI[n.vai].phe === 'soi' || DOC_HANH.has(n.vai))) { s.bom++; this.bien({ k: 'thembom' }, [b.id]); } this._giet([[n.id, 'bom']]); return; } if (den) { t.tu = tu; t.id = den; this.bien({ k: 'nem', id: tu, ai: den }); } else this.bien({ k: 'giubom', id: tu }); s.hang.unshift('bom'); }
  dem(phieu = this.s.phieu, bau = false) { const s = this.s, d = {}; for (const i in phieu) { const n = this.ng(i); if (!n?.song || !phieu[i]) continue; d[phieu[i]] = (d[phieu[i]] || 0) + (!bau && s.truong === n.id ? PHIEU_TRUONG : 1); } if (!bau && s.qua && this.ng(s.qua).song) d[s.qua] = (d[s.qua] || 0) + PHIEU_QUA; return d; }
  _nhat(d) { let m = 0; for (const i in d) m = Math.max(m, d[i]); return m ? Object.keys(d).filter((i) => d[i] === m) : []; }
  _chotTruong() { const s = this.s, d = this.dem(s.phieu, true), L = this._nhat(d); if (!L.length) { this.bien({ k: 'khongtruong' }); return; } const id = this.chon(L); s.truong = id; this.bien({ k: 'truong', id, phieu: { ...s.phieu }, so: d[id], hoa: L.length > 1 }); this._soatNhiem('truong', id); }
  _chotPhieu() { const s = this.s, d = this.dem(), L = this._nhat(d); this.bien({ k: 'kiem', phieu: { ...s.phieu }, dem: d, qua: s.qua, suong: s.suongMu }); s.suongMu = false; s.hoa = null; if (!L.length) { this.bien({ k: 'khongxu' }); s.hang = ['ngayqua', 'xuongdem']; return; } if (L.length > 1) { const t = s.truong && this.ng(s.truong); if (!t?.song || s.me === t.id) { this.bien({ k: 'khongxu', hoa: L }); s.hang = ['ngayqua', 'xuongdem']; return; } s.hoa = L; s.hang = ['phanxu', 'trangtroi', 'hanhhinh', 'xet', 'xuongdem']; return; } s.to = L[0]; s.hang = ['trangtroi', 'hanhhinh', 'xet', 'xuongdem']; }
  _xu(n) { const s = this.s, lo = s.tuy.loVai; this.bien({ k: 'xu', id: n.id, ...(lo ? { vai: n.vai, phe: laSoi(n.vai) ? 'soi' : VAI[n.vai].phe } : {}) }); if (lo) n.lo = true; if (n.vai === 'thienthan' && s.ngay === 1) this._rieng(n.id, 'thienthan'); this._soatNhiem('xu', n.id); this._yen = true; this._giet([[n.id, 'xu']]); this._yen = false; this._ngayQua(); }
  _rieng(id, v) { const s = this.s; if (s.rieng.some((q) => q.id === id)) return; s.rieng.push({ id, vai: v }); this.bien({ k: 'thangrieng', id, vai: v }, s.tuy.loVai ? null : [id]); }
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
    if (s.buoc === 'badong' && s.d.hon === id && !x) { them('nen', this.idSong(), 1, { dem: true }); return V; } if (!n.song || (LUOT.has(s.buoc) && x)) return V; const D = { dem: true }, B = { boqua: true, dem: true };
    if (s.buoc === 'tinhnhan') { if (s.yeu?.includes(id)) V.push({ k: 'xong', chon: [], so: 0, ...D }); return V; }
    if (LUOT.has(s.buoc) && s.buoc !== 'soi' && s.buoc !== v) return V;
    switch (s.buoc) {
      case 'ketrom': V.push({ k: 'trom', la: [...s.du], so: 0, chon: [], buoc: s.du.every((q) => laBay(q)), ...D }); break;
      case 'tinhyeu': them('yeu', this.idSong(), 2, B); break;
      case 'baove': them('che', this.idSong([s.cheCu]), 1, B); break;
      case 'tientri': { const c = khac.filter((i) => !s.soiRa[i]); if (c.length) them('soi', c, 1, B); break; }
      case 'goihon': if (s.nguoi.some((q) => !q.song)) V.push({ k: 'xong', chon: [], so: 0, ...D }); break;
      case 'soime': them('me', this.idSong(this.bay()), 1, B); break;
      case 'soi': if (laBay(v)) them('can', this.idSong(this.bay()).filter((i) => this.ng(i).vai !== 'satthu'), 1, { da: s.d.can[id], doi: true }); if (v === 'cobe') V.push({ k: 'he', chon: [], so: 0, da: !!s.d.he }); break;
      case 'soiden': if (s.lay && s.d.nan) them('lay', [], 0, { ai: s.d.nan, ...B }); break;
      case 'soitrang': them('xe', khac.filter((i) => i !== s.d.nan), 1, B); break;
      case 'satthu': them('giet', khac, 1, B); break;
      case 'phonghoa': { const c = khac.filter((i) => !s.dau.includes(i)); if (c.length) them('dau', c, 2, B); if (s.dau.length) them('dot', [], 0, D); break; }
      case 'phuthuy': if (s.thuoc.cuu && s.d.nan && !s.d.cuu) them('cuu', [], 0, { ai: s.d.nan }); if (s.thuoc.doc && !s.d.doc) them('doc', khac, 1); if (s.thuoc.cuu || s.thuoc.doc) V.push({ k: 'xong', chon: [], so: 0, ...D }); break;
      case 'datbom': if (s.bom > 0) them('bom', khac, 1, B); break;
      case 'qua': them('qua', khac, 1, B); break;
      case 'doctai': if (s.dao > 0) them('dao', [], 0, B); break;
      case 'dao': if (s.ai === id && !x) them('ban', khac, 1, D); break; case 'bom': if (s.ai === id && !x) { let c = khac.filter((i) => i !== s.tayBom.tu); if (!c.length) c = khac; them('nem', c, 1, D); } break;
      case 'bautruong': if (s.me !== id) them('phieu', this.idSong(), 1, { da: s.phieu[id], doi: true, boqua: true }); break;
      case 'bophieu': if (s.me !== id) them('phieu', khac, 1, { da: s.phieu[id], doi: true, boqua: true }); if (v === 'soisuong' && s.suong) V.push({ k: 'suong', chon: [], so: 0 }); if (v === 'ninja' && !s.daPhi && s.me !== id) them('phi', khac, 1, { boqua: true }); break;
      case 'phanxu': if (s.truong === id && !x) them('xu', [...s.hoa], 1, D); break;
    } return V;
  }
  /** Nhận một việc. Trả về true nếu hợp lệ. a: { k, id | ids | i | b }; id rỗng nghĩa là bỏ qua. */
  lam(id, a, now) {
    const s = this.s, n = this.ng(id), q = n && this.viec(id).find((v) => v.k === a.k || (a.k === 'thoi' && v.boqua && v.dem)); if (!q) return false; const d = s.d, xong = () => (s.xong[id] = true), ok = (i) => q.chon.includes(i); if (a.k === 'thoi') { xong(); if (s.buoc === 'thosan') this.bien({ k: 'khongban', id }); return true; } const bqua = q.boqua && !a.id && !a.ids; if (q.so === 1 && !bqua && !ok(a.id)) return false;
    switch (a.k) {
      case 'xong': xong(); break; case 'trom': if (!(a.i >= -1 && a.i < s.du.length) || (a.i < 0 && q.buoc)) return false; this._trom(n, a.i); break;
      case 'yeu': { const L = [...new Set(a.ids || [])].filter(ok); if (L.length === 1) L.push(id); if (new Set(L).size === 2) this._yeu(n, L.slice(0, 2)); else xong(); break; }
      case 'che': d.che = a.id || null; xong(); break; case 'soi': xong(); if (a.id) { const v = this.ng(a.id).vai; s.soiRa[a.id] = v; this.bien({ k: 'soi', id: a.id, vai: v }, [id]); s.it = Math.max(s.it, now + 4600); s.het = Math.max(s.het, s.it); } break; case 'qua': d.qua = a.id || null; xong(); break;
      case 'bom': xong(); if (a.id) { d.bom = a.id; d.kim = 2 + Math.floor(this.rand() * Math.max(3, Math.min(7, this.song.length))); s.bom--; this.bien({ k: 'datbom', id: a.id, kim: d.kim }, [id]); } break; case 'dao': s.henDao = true; s.dao--; xong(); break;
      case 'me': d.me = a.id || null; xong(); break; case 'giet': d.giet = a.id || null; xong(); break; case 'dau': { const L = [...new Set(a.ids || (a.id ? [a.id] : []))].filter(ok).slice(0, 2); s.dau.push(...L); xong(); break; } case 'dot': d.dot = true; xong(); break;
      case 'nen': d.nen = a.id; xong(); break; case 'can': if (d.can[id] === a.id) break; d.can[id] = a.id; d.canLuc = now; this.bien({ k: 'ngam', id, ai: a.id }, this.bay()); break; case 'he': d.he = a.b ? now : 0; break;
      case 'lay': if (a.b) { d.lay = true; s.lay = false; this.bien({ k: 'truyenmau', id: d.nan }, this.bay()); } xong(); break; case 'xe': d.xe = a.id || null; if (s.xong[id] !== true) xong(); break;
      case 'cuu': d.cuu = true; s.thuoc.cuu = false; if (!s.thuoc.doc) xong(); break; case 'doc': d.doc = a.id; s.thuoc.doc = false; if (!s.thuoc.cuu || !d.nan || d.cuu) xong(); break;
      case 'ban': if (bqua) { xong(); this.bien({ k: 'khongban', id }); } else this._ban(n, a.id, s.buoc === 'dao' ? 'dao' : 'san'); break; case 'truyen': s.truong = a.id; xong(); this.bien({ k: 'truong', id: a.id, cu: id }); break;
      case 'nem': xong(); this._chuyenBom(id, a.id); s.buoc = 'bomnem'; s.het = now + 750; s.it = s.het; break;
      case 'phieu': { const m = a.id || 0; if (s.phieu[id] === m) break; s.phieu[id] = m; s.luotPhieu = now; this.bien({ k: 'phieu', id, ai: m, b: s.buoc }, s.suongMu ? [id] : null); break; }
      case 'suong': s.suong = false; s.suongMu = true; this.bien({ k: 'suong' }); break;
      case 'phi': if (a.id) { s.daPhi = true; s.phi.push([a.id, id]); this.bien({ k: 'phi', id: a.id }, [id]); this.bien({ k: 'vut', id }); } break; case 'xu': s.to = a.id; xong(); this.bien({ k: 'quyet', id, ai: a.id }); break;
      default: return false;
    } return true;
  }
  /** Những khung chat người này có: làng thì ai cũng có, sói khi thuộc bầy, tình nhân khi được se duyên, cõi âm khi đã chết hoặc là Thầy Gọi Hồn. */
  khung(id) { const s = this.s, n = this.ng(id); return !n ? [] : ['lang', ...(laBay(n.vai) ? ['soi'] : []), ...(s.yeu?.includes(id) ? ['yeu'] : []), ...(!n.song || n.vai === 'goihon' ? ['chet'] : [])]; }
  /** Những khung đang được gõ lúc này. Bầy sói và đôi tình nhân nhắn riêng lúc nào cũng được khi còn sống. */
  kenh(id) {
    const s = this.s, n = this.ng(id), K = []; if (!n) return K; if (s.buoc === 'cho' || s.buoc === 'het') return ['lang']; if (!n.song) return s.buoc === 'trangtroi' && s.to === id ? ['lang'] : ['chet'];
    if (!s.dem && s.me === id && s.buoc !== 'rang') return K; if (!s.dem && s.buoc !== 'rang' && s.buoc !== 'hanhhinh' && (s.buoc !== 'trangtroi' || s.to === id)) K.push('lang');
    if (laBay(n.vai)) K.push('soi'); if (s.yeu?.includes(id) && s.yeu.every((i) => this.ng(i).song)) K.push('yeu'); if (s.dem && n.vai === 'goihon') K.push('chet'); return K;
  }
  /** Kênh giọng nói lúc này: ngày cả làng nghe, tới lượt bầy thì bầy nghe, lượt tình nhân thì hai người nghe, người chết nghe nhau. */
  tieng(id) { const s = this.s, n = this.ng(id), K = this.kenh(id); if (!n) return null; if (!n.song) return K[0] || null; if (!s.dem) return K.includes('lang') ? 'lang' : null; if (s.buoc === 'soi' && K.includes('soi')) return 'soi'; if (s.buoc === 'tinhnhan' && K.includes('yeu')) return 'yeu'; return K.includes('chet') ? 'chet' : null; }
  noi(id, kenh, chu) {
    const s = this.s; chu = String(chu || '').replace(/\s+/g, ' ').trim().slice(0, 240); if (!chu || !this.kenh(id).includes(kenh)) return false; const chet = s.nguoi.filter((n) => !n.song).map((n) => n.id), cho = kenh === 'lang' ? (s.me ? s.nguoi.filter((n) => n.id !== s.me).map((n) => n.id) : null) : kenh === 'soi' ? [...this.bay(), ...(s.honBiet ? chet : [])] : kenh === 'yeu' ? [...s.yeu] : [...chet, ...(s.dem && this.vai('goihon') ? [this.vai('goihon').id] : [])]; this.bien({ k: 'noi', id, kenh, chu }, cho); return true;
  }
  /** Phần ván đấu mà người này được thấy. tu: đã nhận tới biến cố số mấy. */
  xem(id, tu = 0) {
    const s = this.s, n = this.ng(id), het = s.buoc === 'het', hon = n && !n.song && s.honBiet, bay = n && laBay(n.vai), me = s.me === id && !s.dem && s.buoc !== 'rang', biet = (q) => q.id === id || q.lo || het || hon, R = { toi: id, ngay: s.ngay, dem: s.dem, buoc: s.buoc, moc: s.moc, het: s.het, ai: s.ai, sb: s.sb, truong: s.truong, qua: s.qua, me: s.me, to: s.to, bai: s.bai, loVai: s.tuy.loVai, suongMu: s.suongMu, ket: s.ket, rieng: het ? s.rieng : s.rieng.filter((r) => r.id === id || s.tuy.loVai), tu: s.buoc === 'bophieu' && s.chot ? s.chot : s.moc, goi: laNoi(s.buoc, s.bai), bom: s.tayBom && !s.dem ? { id: s.tayBom.id } : null, mu: me };
    R.nguoi = s.nguoi.map((q) => { const o = { id: q.id, ten: q.ten, mat: q.mat, may: q.may, song: q.song, vi: q.vi }; if (biet(q)) { o.vai = q.vai; o.goc = q.goc; } else if (bay && laBay(q.vai)) o.vai = q.vai === 'soitrang' ? 'soi' : q.vai; else if (bay && q.vai === 'satthu') o.vai = 'satthu'; if (s.soiRa[q.id] && n?.goc && n.vai === 'tientri') o.soi = s.soiRa[q.id]; return o; });
    if (!s.dem && (s.buoc === 'bophieu' || s.buoc === 'bautruong' || s.buoc === 'phanxu')) R.phieu = me ? {} : s.suongMu ? (s.phieu[id] !== undefined ? { [id]: s.phieu[id] } : {}) : { ...s.phieu };
    if (n) { R.vai = n.vai; R.song = n.song; R.viec = this.viec(id); R.kenh = this.kenh(id); R.khung = this.khung(id); R.tieng = this.tieng(id); const y = s.yeu; if (y?.includes(id) || s.mai === id || hon || het) R.yeu = y; if (n.vai === 'phuthuy') R.thuoc = { ...s.thuoc }; if (n.vai === 'phonghoa') R.dau = [...s.dau]; if (n.vai === 'badong' && s.nen && !s.dem) R.nen = s.nen.id; if (n.vai === 'thaotung' || (n.goc === 'thaotung' && s.nhiem?.xong)) R.nhiem = s.nhiem; if (n.vai === 'datbom') R.khoBom = s.bom; if (n.vai === 'doctai') R.dao = s.dao; if (n.vai === 'soiden') R.lay = s.lay; if (n.vai === 'soisuong') R.suong = s.suong; if (bay && n.song && s.buoc === 'soi') R.can = { ...s.d.can }; if ((bay && n.song && ['soiden', 'soitrang'].includes(s.buoc)) || (n.vai === 'phuthuy' && n.song && s.buoc === 'phuthuy' && s.thuoc.cuu)) R.nan = s.d.nan || null; if (n.vai === 'baove') R.cheCu = s.cheCu; }
    R.bien = s.bien.filter((e) => e.i > tu && (!e.cho || e.cho.includes(id) || (hon && ['ngam', 'can', 'soi'].includes(e.k))) && !(me && !['chet', 'dem'].includes(e.k))).map(({ cho, ...e }) => e); return R;
  }
}
export { PHE };
