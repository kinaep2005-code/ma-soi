// Bộ não của một máy: chỉ dựa vào phần ván đấu mà người ngồi ghế đó được thấy. Giữ mức nghi ngờ từng người, chọn việc ban đêm, bỏ phiếu và tìm lời để nói.
import { VAI, laBay, laSoi, DOC_HANH } from '../luat/vai.js'; import { GIAP } from './giap.js'; import { hieu } from './hieu.js';
const xau = (v) => !!v && (VAI[v].phe === 'soi' || DOC_HANH.has(v)), kep = (a, b, c) => Math.max(b, Math.min(c, a));
export class Nao {
  constructor(id, mat, rand) { Object.assign(this, { id, g: GIAP[mat], rand, nghi: {}, biet: {}, khai: {}, tinKhai: {}, phieuCu: {}, benhCua: {}, toCua: {}, noiGi: {}, biTo: 0, toToi: null, daKhai: null, dem: [], thay: null, nen: null, keCho: null, tranh: new Set(), ngay: 0, hon: null, xuCu: null, giaVai: null, sb: 0, chetDem: [], tim: [], conSoi: false }); }
  r(a = 1, b) { return b === undefined ? this.rand() * a : a + this.rand() * (b - a); }
  chon(a) { return a[Math.floor(this.rand() * a.length)]; }
  cong(id, d) { if (id === this.id) return; this.nghi[id] = kep((this.nghi[id] ?? 0) + d, -4, 5); }
  /** Cập nhật hiểu biết từ phần được thấy. Trả về các chuyện cần phản ứng. */
  nap(x) {
    this.x = x; const L = []; for (const n of x.nguoi) { if (n.id !== this.id && this.nghi[n.id] === undefined) this.nghi[n.id] = (this.rand() - 0.5) * 0.7; if (n.vai) this.biet[n.id] = n.vai; if (n.soi) this.biet[n.id] = n.soi; }
    this.toi = x.nguoi.find((n) => n.id === this.id); this.bay = laBay(x.vai); this.yeu = x.yeu?.includes(this.id) ? x.yeu.find((i) => i !== this.id) : null;
    for (const e of x.bien) switch (e.k) {
      case 'dem': this.chetDem = []; this.tim = []; this.nen = null; this.keCho = null; this.toToi = null; this.biTo = 0; for (const i in this.nghi) this.nghi[i] *= 0.93; break;
      case 'chet': if (e.vi === 'tim') this.tim.push(e.id); if (e.vi !== 'xu' && e.vi !== 'tim') this.chetDem.push(e.id); { // vai người chết không ai được biết; chỉ suy ra được từ cách chết: bầy sói không cắn đồng bọn, kẻ khai vai mạnh mà bị cắn thì nhiều phần là khai thật
        const v = e.vai || this.biet[e.id], lanh = v ? !xau(v) : e.vi === 'soi'; if (e.vai) this.biet[e.id] = e.vai; if (lanh && e.vi !== 'xu') for (const k in this.toCua) if (this.toCua[k] === e.id) this.cong(k, 0.25); const boi = this.khai[e.id], that = e.vai ? e.vai === boi : e.vi === 'soi' && !xau(boi); if (boi && that) for (const q of this.tinKhai[e.id] || []) this.cong(q.ai, (q.xau ? 2.6 : -2) * (e.vai ? 1 : 0.8)); if (e.vi === 'soi') this.conSoi = true; break; }
      case 'kiem': this.phieuCu = e.phieu || {}; break;
      case 'xu': { const v = e.vai || this.biet[e.id]; this.xuCu = { id: e.id, xau: v ? xau(v) : null }; this.conSoi = false; if (!v) break; const x2 = xau(v); for (const i in this.phieuCu) if (i !== e.id) this.cong(i, this.phieuCu[i] === e.id ? (x2 ? -0.55 : 0.3) : x2 ? 0.12 : 0); for (const i in this.benhCua) if (this.benhCua[i] === e.id && x2) this.cong(i, 0.9); for (const i in this.toCua) if (this.toCua[i] === e.id) this.cong(i, x2 ? -0.5 : 0.35); break; }
      case 'soi': this.biet[e.id] = e.vai; this.dem.push({ ai: e.id, vai: e.vai, ngay: x.ngay, noi: false }); break;
      case 'choyen': if (e.gam) { this.keCho = e.ke; const la = e.ke.filter((i) => !this.lanh(i)); for (const i of la) this.cong(i, la.length === 1 ? 3 : 1.3); } else for (const i of e.ke) this.cong(i, -1.8); break;
      case 'nen': this.nen = e.id; this.cong(e.id, 1.5); break; case 'thoang': this.cong(e.id, 0.8 + e.ro); if (e.ro > 0.6) this.thay = e.id; break; case 'anhmat': this.cobe = e.id; break;
      case 'vut': if (this.rand() < 0.07) { this.cong(e.id, 1.9); L.push({ k: 'thay', ai: e.id }); } break;
      case 'bom': case 'no': case 'chogam': case 'suong': case 'truong': case 'thosan': case 'daochinh': L.push(e); break;
      case 'noi': if (e.id === this.id) break; if (e.kenh === 'chet' && x.vai === 'goihon' && this.toi.song) { for (const y of e.y || hieu(e.chu, x.nguoi, e.id)) if (y.k === 'to') { this.cong(y.ai, 0.9); this.hon = y.ai; } break; } if (e.kenh === 'soi') { L.push({ ...e, k: 'noisoi', y: e.y || hieu(e.chu, x.nguoi, e.id) }); break; } if (e.kenh !== 'lang') break; this.noiGi[e.id] = (this.noiGi[e.id] || 0) + 1; for (const y of e.y || hieu(e.chu, x.nguoi, e.id)) { this._nghe(e.id, y); L.push({ k: 'nghe', tu: e.id, y }); } break;
    } return L;
  }
  lanh(id) { const v = this.biet[id]; return v ? !xau(v) : (this.nghi[id] ?? 0) < -1.2; }
  /** Mức tin lời một người, 0..1. */
  tin(id) { const v = this.biet[id]; if (v) return xau(v) ? 0.05 : 0.95; return kep(0.55 + this.g.tin * 0.3 - (this.nghi[id] ?? 0) * 0.28, 0.05, 0.95); }
  _nghe(tu, y) {
    const t = this.tin(tu); switch (y.k) {
      case 'to': this.toCua[tu] = y.ai; if (y.ai === this.id) { this.biTo++; this.toToi = tu; this.cong(tu, xau(this.x.vai) ? 0.35 : 0.55); } else { this.cong(y.ai, 0.16 * t + (y.manh ? 0.1 : 0)); if (this.lanh(y.ai)) this.cong(tu, 0.3); } break;
      case 'benh': this.benhCua[tu] = y.ai; if (y.ai !== this.id) this.cong(y.ai, -0.1 * t); else this.cong(tu, -0.25); if (xau(this.biet[y.ai])) this.cong(tu, 0.7); break;
      case 'khai': { const cung = y.vai === this.x.vai && VAI[y.vai].toida === 1, truoc = Object.keys(this.khai).find((i) => i !== tu && this.khai[i] === y.vai && this.x.nguoi.find((n) => n.id === i)?.song); this.khai[tu] = y.vai; if (cung) this.cong(tu, 3.4); else if (truoc && VAI[y.vai].toida === 1) { this.cong(tu, 0.9); this.cong(truoc, 0.6); } else this.cong(tu, -0.35 * t); this.tinKhai[tu] = [...(this.tinKhai[tu] || []), ...(y.kq || [])]; for (const q of y.kq || []) { if (q.ai === this.id) { if (q.xau !== xau(this.x.vai)) this.cong(tu, 3); continue; } const b = this.biet[q.ai]; if (b && xau(b) !== q.xau) this.cong(tu, 2.6); else if (!cung) this.cong(q.ai, (q.xau ? 2.3 : -1.7) * t); } break; }
    }
  }
  song(tru = true) { return this.x.nguoi.filter((n) => n.song && (!tru || n.id !== this.id)); }
  /** Điểm muốn loại một người ra khỏi làng, đã tính phe mình. */
  diem(id) { let d = this.nghi[id] ?? 0; const v = this.biet[id]; if (id === this.yeu) return -9; if (this.bay && this.x.vai !== 'soitrang') { if (v && laBay(v)) return -4 + (this.nghi[id] > 2.2 ? 2.6 : 0); if (this.khai[id] === 'tientri') d += 0.5; if (v && !xau(v) && v !== 'satthu') d -= 0.1; if (v === 'satthu') d += 2; return d; } if (v) d = xau(v) ? 4 : -3; return d; }
  xep(ids, them = () => 0, nhieu = 0.5) { return ids.map((i) => [i, this.diem(i) + them(i) + this.rand() * nhieu]).sort((a, b) => b[1] - a[1]); }
  /** Chọn cách làm một việc. Trả về hành động hoặc null (bỏ qua). */
  quyet(v) {
    const x = this.x, C = v.chon, vai = x.vai, bo = v.boqua && v.dem ? { k: 'thoi' } : null, song = this.song(), thay = (f) => C.filter(f), nhat = (ids, them, nh) => this.xep(ids, them, nh)[0]?.[0];
    switch (v.k) {
      case 'xong': return { k: 'xong' }; case 'trom': { const h = v.la.map((q, i) => [i, q === 'dan' ? -1 : VAI[q].phe === 'soi' ? 0.6 : VAI[q].phe === 'rieng' ? 0.4 : 0.9]).sort((a, b) => b[1] + this.r(0.6) - a[1] - this.r(0.6)); return { k: 'trom', i: h[0][1] < 0 && !v.buoc ? -1 : h[0][0] }; }
      case 'yeu': { const a = [...C].sort(() => this.rand() - 0.5).filter((i) => i !== this.id); if (this.rand() < 0.3) return { k: 'yeu', ids: [this.id, a[0]] }; return { k: 'yeu', ids: a.slice(0, 2) }; }
      case 'che': { const tt = thay((i) => this.khai[i] === 'tientri' && (this.nghi[i] ?? 0) < 1); if (tt.length && this.rand() < 0.85) return { k: 'che', id: this.chon(tt) }; if (x.truong && C.includes(x.truong) && x.truong !== this.id && this.rand() < 0.35) return { k: 'che', id: x.truong }; if (C.includes(this.id) && this.rand() < 0.35) return { k: 'che', id: this.id }; return { k: 'che', id: this.xep(C.filter((i) => i !== this.id), () => 0, 1.4).pop()?.[0] ?? C[0] }; }
      case 'soi': return C.length ? { k: 'soi', id: nhat(C, (i) => -Math.abs((this.nghi[i] ?? 0) - 0.8) * 0.4, 1.2) } : bo; case 'qua': return { k: 'qua', id: nhat(C, undefined, 0.8) }; case 'bom': return { k: 'bom', id: nhat(C, undefined, 1) };
      case 'dao': { const m = Math.max(...song.map((n) => this.diem(n.id))); return m > 1.9 || (x.ngay > 2 && m > 1.1 && this.rand() < 0.4) ? { k: 'dao' } : bo; } case 'me': return { k: 'me', id: nhat(C, (i) => (this.khai[i] ? 1.2 : 0) + (x.truong === i ? 0.8 : 0) + (this.noiGi[i] || 0) * 0.05 - this.diem(i), 1) };
      case 'giet': return { k: 'giet', id: nhat(C, (i) => (this.khai[i] ? 0.8 : 0) + (x.truong === i ? 0.5 : 0) + (this.toCua[i] === this.id ? 1 : 0) - this.diem(i) * 0.6, 1.2) }; case 'dau': { if (this.nenDot()) return null; const a = [...C].sort(() => this.rand() - 0.5); return { k: 'dau', ids: a.slice(0, 2) }; } case 'dot': return this.nenDot() ? { k: 'dot' } : null;
      case 'nen': return { k: 'nen', id: nhat(C, (i) => (xau(vai) ? -2 * this.diem(i) : 0), 0.6) }; case 'can': return { k: 'can', id: this.moi(C) };
      case 'lay': { const n = v.ai, gia = this.khai[n] || x.truong === n ? 0.9 : 0.35 + x.ngay * 0.15; return this.rand() < gia ? { k: 'lay', b: true } : bo; } case 'xe': { const bay = thay((i) => laBay(this.biet[i])), dan = thay((i) => !laBay(this.biet[i])); return { k: 'xe', id: bay.length && (bay.length >= dan.length - 1 || this.rand() < 0.45) ? this.chon(bay) : nhat(dan.length ? dan : C, (i) => (this.khai[i] ? 0.7 : 0) - this.diem(i), 1) }; }
      case 'cuu': { const n = v.ai; if (n === this.id || n === this.yeu) return { k: 'cuu' }; if (xau(this.biet[n]) || this.diem(n) > 1.4) return null; return this.rand() < (this.khai[n] ? 0.95 : x.ngay === 1 ? 0.55 : 0.75) ? { k: 'cuu' } : null; } case 'doc': { const a = this.xep(C, undefined, 0.2)[0]; return a && (a[1] > 2.1 || (x.ngay >= 3 && a[1] > 1.2)) ? { k: 'doc', id: a[0] } : null; }
      case 'ban': { const a = this.xep(C, undefined, 0.4)[0]; if (!a) return bo; if (v.boqua && a[1] < 0.45 && this.rand() < 0.6) return bo; return { k: 'ban', id: a[0] }; } case 'truyen': return { k: 'truyen', id: this.xep(C, undefined, 0.6).pop()[0] }; case 'nem': return { k: 'nem', id: nhat(C, undefined, 1.6) }; case 'xu': return { k: 'xu', id: nhat(C, undefined, 0.2) };
      case 'phi': return { k: 'phi', id: nhat(C, (i) => (this.khai[i] ? 0.8 : 0) + (x.truong === i ? 0.4 : 0) - this.diem(i) * 0.5, 1.2) };
    } return bo;
  }
  nenDot() { const d = this.x.dau?.length || 0, n = this.song().length; return d >= 4 || (d >= 2 && d >= n / 2) || (d >= n && d > 0); }
  /** Sói chọn mồi: kẻ khai vai mạnh, trưởng làng, kẻ đang tố đúng; tha cho người đang bị cả làng nghi. */
  moi(C) { const x = this.x, bay = x.nguoi.filter((n) => n.song && laBay(n.vai) && n.id !== this.id), can = x.can || {}, nguoi = bay.find((n) => !n.may && can[n.id]); if (nguoi) return can[nguoi.id]; const d = {}; for (const n of bay) if (can[n.id]) d[can[n.id]] = (d[can[n.id]] || 0) + 1; const nh = Object.keys(d).sort((a, b) => d[b] - d[a])[0]; if (nh && nh !== this.yeu) return nh; const M = this.xep(C.filter((i) => i !== this.yeu), (i) => (this.khai[i] === 'tientri' ? 2.4 : this.khai[i] ? 1.1 : 0) + (x.truong === i ? 0.7 : 0) + (laBay(this.biet[this.toCua[i]]) || this.toCua[i] === this.id ? 1.1 : 0) + (this.cobe === i ? 2 : 0) - this.diem(i) * 0.7, 1.3); return M[0]?.[0] ?? C[0]; }
  /** Phiếu xử hoặc phiếu bầu. dem: số phiếu hiện có từng người. */
  phieu(C, dem, bau) {
    const x = this.x; if (bau) { const a = this.xep(C, (i) => (this.muonChuc?.has(i) ? -0.55 : 0) + (i === this.id ? 0.9 - this.g.nong * 0.8 : 0) - (dem[i] || 0) * 0.12, 1).reverse(); if (this.bay && this.x.vai !== 'soitrang') { const m = C.filter((i) => laBay(this.biet[i])); if (m.length && this.rand() < 0.5) return this.chon(m); } return a[0][0]; }
    const a = this.xep(C, (i) => (dem[i] || 0) * (0.1 + this.g.tin * 0.16) + (x.qua === i ? 0.25 : 0), 0.45)[0]; if (!a) return 0; if (x.vai === 'thienthan' && x.ngay === 1) return a[0]; if (x.vai === 'thaotung' && x.nhiem?.k === 'xu' && C.includes(x.nhiem.ai)) return x.nhiem.ai; const nguong = x.ngay === 1 ? 0.45 : 0.25; return a[1] < nguong && this.rand() < 0.5 ? 0 : a[0];
  }
}
export { xau, laSoi };
