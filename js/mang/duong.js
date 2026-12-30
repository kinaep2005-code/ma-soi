// Đường truyền của phòng chơi chung. Mỗi đường chỉ biết phát gói nhỏ cho cả phòng và nghe gói của người khác. Gói có thể rớt hoặc tới trễ, lớp trên (phong.js) tự gửi lại.
//  DuongTrang : trang mở trong Claude, đi qua khả năng "room" của trang.
//  DuongMay   : trang đặt ở web riêng, đi qua vài máy chủ MQTT cùng lúc; mọi gói đều mã hóa trước khi rời máy.
//  DuongTab   : các tab trên cùng một máy, để thử.
import { khoaPhong, donNhan, goiKin, moKin } from './ma-hoa.js';
/** Máy chủ trung chuyển công cộng, ai cũng dùng chung nên chỉ hợp để chơi vui. Mở cho đông người thì thay bằng máy chủ MQTT của mình.
 *  Ai trong phòng cũng nối tới tất cả, gói gửi đi khắp nơi rồi bỏ bản trùng, nên chỉ cần hai người có chung một máy chủ còn sống là thấy nhau. Cái cuối đi cổng 443, mạng công ty hay trường học thường không chặn. */
export const MAY_CHU = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://mqtt.eclipseprojects.io:443/mqtt'];
const CHU = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
/** Mã phòng 5 ký tự, bỏ những chữ dễ đọc nhầm. */
export const taoMa = () => [...crypto.getRandomValues(new Uint32Array(5))].map((x) => CHU[x % CHU.length]).join('');
export const suaMa = (t) => String(t || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
export const hanGio = (p, ms, loi) => new Promise((ok, hong) => { const h = setTimeout(() => (loi === undefined ? ok(null) : hong(new Error(loi))), ms); p.then((v) => { clearTimeout(h); ok(v); }, (e) => { clearTimeout(h); hong(e); }); });

let trang; /** Xin khả năng phòng của trang; gọi sớm vì có khi phải chờ lâu mới có câu trả lời. */
export const layTrang = () => (trang ||= self.claude?.use ? Promise.resolve(self.claude.use('room')).catch(() => null) : Promise.resolve(null));
export const trongClaude = () => !!self.claude?.use;

class DuongTrang {
  constructor(ma) { this.ten = 'trang'; this.ma = ma; this.toiDa = 3000; this.cho = []; this.so = 0; this.da = new Map(); this.do_ = new TextEncoder(); }
  async mo() {
    const R = await hanGio(layTrang(), 20000); if (!R) throw new Error('Phòng chơi chung cần đăng nhập Claude và được mời vào trang này. Bạn vẫn chơi với máy được.');
    this.goc = R; try { this.P = await R.join('ma-soi-' + this.ma.toLowerCase()); } catch (e) { if (['revoked', 'not_granted', 'capability_disabled', 'capability_removed'].includes(e?.code)) throw new Error('Trang này chưa cho mở phòng chơi chung.'); this.P = R; }
    this.bo = this.P.onPeers((c) => this._doc(c.peers), () => this.mat?.()); this.hen = setInterval(() => this._day(), 80);
  }
  phat(o) { const s = JSON.stringify(o); this.cho.push([s, this.do_.encode(JSON.stringify(s)).length]); }
  /** Gom các gói đang chờ vào một lần gửi. Dùng phần "đang có mặt" vì ai mở trang cũng được phép gửi, kể cả người chỉ có quyền xem. */
  _day() { this._doc(this.P.peers()); if (!this.cho.length) return; const L = []; let d = 0; while (this.cho.length && (!L.length || d + this.cho[0][1] < 3950)) { const [s, n] = this.cho.shift(); d += n; L.push(s); } this.P.presence({ ms: [this.ma, ++this.so, `[${L.join(',')}]`] }).catch((e) => { if (e?.code === 'invalid_argument') console.error('gói quá lớn', d); }); }
  _doc(D) { if (D === this._D) return; this._D = D; for (const p of D) { if (p.sameTab) continue; const m = p.presence?.ms; if (!Array.isArray(m) || m[0] !== this.ma || typeof m[2] !== 'string' || this.da.get(p.peer) === m[1]) continue; this.da.set(p.peer, m[1]); let L; try { L = JSON.parse(m[2]); } catch (e) { continue; } if (Array.isArray(L)) for (const o of L) if (o && typeof o === 'object') this.nghe?.(o); } }
  dong() { clearInterval(this.hen); this.bo?.(); try { this._day(); } catch (e) { /* đã đóng */ } const P = this.P; setTimeout(() => { if (P === this.goc) P?.presence({ ms: null }).catch(() => 0); else P?.leave?.().catch(() => 0); }, 400); }
}

// ───────── MQTT 3.1.1 vừa đủ dùng: nối, đăng ký một kênh, phát và nhận
const MH = new TextEncoder(), ch = (t) => { const b = MH.encode(t); return [b.length >> 8, b.length & 255, ...b]; };
const goi = (loai, than) => { let n = than.length; const d = [loai]; do { let b = n % 128; n = Math.floor(n / 128); if (n) b |= 128; d.push(b); } while (n); const r = new Uint8Array(d.length + than.length); r.set(d); r.set(than, d.length); return r; };
const gio = () => performance.now();
/** Một đường nối tới một máy chủ, đứt thì tự nối lại. nhan: nhận phần thân của gói; doi: báo khi nối được hoặc đứt. */
class Ong {
  constructor(url, kenh, nhan, doi) { Object.assign(this, { url, kenh, nhan, doi, dem: new Uint8Array(0), lan: 0, lai: Infinity, gui0: 0, luc0: 0, song: false, het: false }); }
  noi() {
    this.lai = Infinity; this.luc0 = gio(); return new Promise((ok, hong) => {
      let w; try { w = this.w = new WebSocket(this.url, 'mqtt'); } catch (e) { this._hen(); hong(e); return; } w.binaryType = 'arraybuffer'; this.dem = new Uint8Array(0); const h = setTimeout(() => { hong(new Error('Máy chủ phòng chơi không trả lời.')); w.close(); }, 9000);
      w.onopen = () => w.send(goi(0x10, [...ch('MQTT'), 4, 2, 0, 60, ...ch('ms' + donNhan(9))]));
      w.onmessage = (e) => { if (this.w !== w) return; this.gui0 = 0; const m = new Uint8Array(e.data), t = new Uint8Array(this.dem.length + m.length); t.set(this.dem); t.set(m, this.dem.length); this.dem = t; this._tach((loai, p) => { if (loai === 2) { if (p[1]) { clearTimeout(h); hong(new Error('Máy chủ phòng chơi từ chối.')); w.close(); } else w.send(goi(0x82, [0, 1, ...ch(this.kenh), 0])); } else if (loai === 9) { clearTimeout(h); this.lan = 0; this.song = true; ok(this); this.doi?.(); } else if (loai === 3) { const n = (p[0] << 8) | p[1]; this.nhan(p.slice(2 + n)); } }); };
      w.onerror = () => { clearTimeout(h); hong(new Error('Không nối được tới máy chủ phòng chơi. Bạn xem lại mạng nhé.')); };
      w.onclose = () => { clearTimeout(h); if (this.w !== w) return; this._tat(); hong(new Error('Máy chủ phòng chơi ngắt kết nối.')); this._hen(); };
    });
  }
  _tat() { this.gui0 = 0; if (this.song) { this.song = false; this.doi?.(); } }
  _hen() { if (!this.het) this.lai = gio() + Math.min(12000, 900 * 2 ** this.lan++); }
  /** Tới hẹn thì nối lại; gửi đi mà chín giây không có gì dội về là đường đã chết dù trình duyệt chưa hay. */
  nhip(t) { if (this.het) return; if (!this.song && t >= this.lai) this.noi().catch(() => 0); else if (this.song && this.gui0 && t - this.gui0 > 9000) this.lamMoi(); }
  /** Bỏ đường cũ, nối lại ngay. */
  lamMoi() { if (this.het) return; const w = this.w; this.w = null; this._tat(); this.lan = 0; try { w?.close(); } catch (e) { /* đã đóng */ } this.noi().catch(() => 0); }
  _tach(f) { for (;;) { const d = this.dem; if (d.length < 2) return; let n = 0, k = 1, i = 1, b; do { if (i >= d.length) return; b = d[i++]; n += (b & 127) * k; k *= 128; } while (b & 128 && i < 5); if (d.length < i + n) return; const p = d.slice(i, i + n), loai = d[0] >> 4; this.dem = d.slice(i + n); f(loai, p); } }
  gui(b) { if (this.song && this.w?.readyState === 1) { this.gui0 ||= gio(); this.w.send(b); return true; } return false; }
  dong() { this.het = true; setTimeout(() => this.w?.close(), 300); }
}
class DuongMay {
  constructor(ma, ds = MAY_CHU) { Object.assign(this, { ten: 'may', ma, toiDa: 7000, ds, cho: [], minh: donNhan(6), da: new Set(), ong: [], lucNhip: gio(), lucThu: gio() }); }
  /** Xong ngay khi có một máy chủ nhận; những cái còn lại cứ nối tiếp phía sau. Hỏng hết mới báo lỗi. */
  async mo() {
    const k = await khoaPhong(this.ma); this.khoa = k.khoa; this.dau = ch('ma-soi/' + k.kenh); this.ong = this.ds.map((u) => new Ong(u, 'ma-soi/' + k.kenh, (p) => this._nhan(p), () => { if (this.soNoi) this._daNoi?.(); this.doi?.(); }));
    this.hen = setInterval(() => this.nhip(), 300); const tinh = () => { if (!self.document?.hidden) this.tinh(); }; this.bo = [[self.document, 'visibilitychange'], [self, 'pageshow'], [self, 'online']].filter(([d]) => d?.addEventListener).map(([d, e]) => { d.addEventListener(e, tinh); return () => d.removeEventListener(e, tinh); });
    await new Promise((ok, hong) => { this._daNoi = ok; let con = this.ong.length; for (const o of this.ong) o.noi().catch((e) => { if (!--con && !this.soNoi) hong(e); }); });
  }
  /** Số máy chủ đang nối được. */
  get soNoi() { return this.ong.filter((o) => o.song).length; }
  /** Gọi đều tay, kể cả khi trang nằm sau: nhịp lấy từ thợ chạy nền của phòng nên trình duyệt không bóp lại. */
  nhip() { const t = gio(), nghi = t - this.lucNhip; this.lucNhip = t; if (nghi > 4000) { for (const o of this.ong) if (t - o.luc0 > 1500) o.lamMoi(); return; } /* vừa ngủ dậy: đường cũ thường đã chết mà trình duyệt chưa hay */ if (t - this.lucThu > 20000) { this.lucThu = t; for (const o of this.ong) o.gui(goi(0xc0, [])); } for (const o of this.ong) o.nhip(t); if (this.cho.length) this._day(); }
  /** Trang vừa hiện lại hoặc mạng vừa có lại. Điện thoại đóng băng trang khi chuyển sang ứng dụng khác, lúc về thì đường cũ thường đã chết: nối lại ngay, khỏi đợi tới hẹn. */
  tinh() { this.nhip(); const t = gio(); for (const o of this.ong) if (!o.song && t - o.luc0 > 1500) o.lamMoi(); }
  /** Cùng một gói tới qua mấy đường: 12 byte đầu là số ngẫu nhiên riêng của gói, đã thấy rồi thì bỏ, khỏi mở khóa lại. */
  _moi(p) { const k = String.fromCharCode(...p.subarray(0, 12)); if (this.da.has(k)) return false; this.da.add(k); if (this.da.size > 900) for (const c of this.da) { this.da.delete(c); if (this.da.size <= 600) break; } return true; }
  async _nhan(p) { if (p.length < 29 || !this._moi(p)) return; let L; try { L = await moKin(this.khoa, p); } catch (e) { return; } if (L?.t === this.minh || !Array.isArray(L?.l)) return; for (const o of L.l) if (o && typeof o === 'object') this.nghe?.(o); }
  /** Gom vài gói gần nhau vào một lần gửi. Trang nằm sau thì gửi luôn, vì hẹn giờ ở đó bị bóp tới cả phút. */
  phat(o) { this.cho.push(o); const n = this.soNoi ? 200 : 40; if (this.cho.length > n) this.cho.splice(0, this.cho.length - n); if (this.sap) return; this.sap = true; const f = () => { this.sap = false; this._day(); }; if (self.document?.hidden) queueMicrotask(f); else setTimeout(f, 45); }
  async _day() { if (!this.cho.length || !this.soNoi || this.ban) return; const L = []; let d = 0; while (this.cho.length && (!L.length || d < this.toiDa)) { const o = this.cho.shift(); d += JSON.stringify(o).length; L.push(o); } this.ban = true; try { const z = await goiKin(this.khoa, { t: this.minh, l: L }), k = this.dau, b = new Uint8Array(k.length + z.length); b.set(k); b.set(z, k.length); this._moi(z); const g = goi(0x30, b); for (const o of this.ong) o.gui(g); } finally { this.ban = false; } if (this.cho.length) await this._day(); }
  async dong() { clearInterval(this.hen); for (const f of this.bo || []) f(); this.ban = false; await this._day().catch(() => 0); for (const o of this.ong) o.dong(); }
}
class DuongTab {
  constructor(ma) { this.ten = 'tab'; this.ma = ma; this.toiDa = 3000; }
  async mo() { this.b = new BroadcastChannel('ma-soi-' + this.ma); this.b.onmessage = (e) => this.nghe?.(JSON.parse(e.data)); }
  phat(o) { this.b.postMessage(JSON.stringify(o)); } dong() { setTimeout(() => this.b.close(), 200); }
}
const thu = () => new URLSearchParams(self.location?.search || '').get('duong');
/** Chủ phòng: mở một phòng mới. Trả về đường đã nối, kèm mã phòng. */
export async function moDuong() {
  if (thu() === 'tab') { const d = new DuongTab(taoMa()); await d.mo(); return d; } if (trongClaude()) { const d = new DuongTrang(taoMa()); await d.mo(); return d; }
  const d = new DuongMay(taoMa(), self.MAY_CHU_THU || MAY_CHU); try { await d.mo(); return d; } catch (e) { d.dong(); throw e; }
}
/** Khách: nối vào phòng theo mã. */
export async function vaoDuong(ma) { const d = thu() === 'tab' ? new DuongTab(ma) : trongClaude() ? new DuongTrang(ma) : new DuongMay(ma, self.MAY_CHU_THU || MAY_CHU); try { await d.mo(); return d; } catch (e) { d.dong(); throw e; } }
