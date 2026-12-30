// Đường truyền của phòng chơi chung. Mỗi đường chỉ biết phát gói nhỏ cho cả phòng và nghe gói của người khác. Gói có thể rớt hoặc tới trễ, lớp trên (phong.js) tự gửi lại.
//  DuongTrang : trang mở trong Claude, đi qua khả năng "room" của trang.
//  DuongMay   : trang đặt ở web riêng, đi qua máy chủ MQTT; mọi gói đều mã hóa trước khi rời máy.
//  DuongTab   : các tab trên cùng một máy, để thử.
import { khoaPhong, donNhan, goiKin, moKin } from './ma-hoa.js';
/** Máy chủ trung chuyển công cộng, ai cũng dùng chung nên chỉ hợp để chơi vui. Mở cho đông người thì thay bằng máy chủ MQTT của mình. Thứ tự này gắn với chữ đầu của mã phòng, đừng đảo. */
export const MAY_CHU = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
const CHU = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const boc = (n) => { const a = crypto.getRandomValues(new Uint32Array(n)); return [...a]; };
/** Mã phòng 5 ký tự, bỏ những chữ dễ đọc nhầm. Chữ đầu cho biết dùng máy chủ nào. */
export function taoMa(may = 0, so = MAY_CHU.length) { const r = boc(6), dau = [...CHU].filter((_, i) => i % so === may); return dau[r[5] % dau.length] + r.slice(0, 4).map((x) => CHU[x % CHU.length]).join(''); }
export const mayCua = (ma, so = MAY_CHU.length) => Math.max(0, CHU.indexOf(ma[0])) % so;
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
class DuongMay {
  constructor(ma, ds = MAY_CHU) { this.ten = 'may'; this.ma = ma; this.toiDa = 7000; this.url = ds[mayCua(ma, ds.length)]; this.dem = new Uint8Array(0); this.cho = []; this.minh = donNhan(6); this.lan = 0; }
  async mo() { const k = await khoaPhong(this.ma); this.khoa = k.khoa; this.kenh = 'ma-soi/' + k.kenh; await this._noi(); this.hen = setInterval(() => this._day(), 60); this.nhip = setInterval(() => this.w?.readyState === 1 && this.w.send(goi(0xc0, [])), 25000); }
  _noi() {
    return new Promise((ok, hong) => {
      const w = (this.w = new WebSocket(this.url, 'mqtt')); w.binaryType = 'arraybuffer'; this.dem = new Uint8Array(0); const h = setTimeout(() => { hong(new Error('Máy chủ phòng chơi không trả lời.')); w.close(); }, 9000);
      w.onopen = () => w.send(goi(0x10, [...ch('MQTT'), 4, 2, 0, 60, ...ch('ms' + donNhan(9))]));
      w.onmessage = (e) => { const m = new Uint8Array(e.data), t = new Uint8Array(this.dem.length + m.length); t.set(this.dem); t.set(m, this.dem.length); this.dem = t; this._tach((loai, p) => { if (loai === 2) { if (p[1]) { clearTimeout(h); hong(new Error('Máy chủ phòng chơi từ chối.')); w.close(); } else w.send(goi(0x82, [0, 1, ...ch(this.kenh), 0])); } else if (loai === 9) { clearTimeout(h); this.lan = 0; this.song = true; ok(); } else if (loai === 3) { const n = (p[0] << 8) | p[1]; this._nhan(p.slice(2 + n)); } }); };
      w.onerror = () => { clearTimeout(h); hong(new Error('Không nối được tới máy chủ phòng chơi. Bạn xem lại mạng nhé.')); };
      w.onclose = () => { clearTimeout(h); const da = this.song; this.song = false; if (this.het || !da) return; setTimeout(() => this._thuLai(), 800); };
    });
  }
  _thuLai() { if (this.het) return; this._noi().catch(() => setTimeout(() => this._thuLai(), Math.min(8000, 1000 * 2 ** this.lan++))); }
  _tach(f) { for (;;) { const d = this.dem; if (d.length < 2) return; let n = 0, k = 1, i = 1, b; do { if (i >= d.length) return; b = d[i++]; n += (b & 127) * k; k *= 128; } while (b & 128 && i < 5); if (d.length < i + n) return; const p = d.slice(i, i + n), loai = d[0] >> 4; this.dem = d.slice(i + n); f(loai, p); } }
  async _nhan(p) { let L; try { L = await moKin(this.khoa, p); } catch (e) { return; } if (L?.t === this.minh || !Array.isArray(L?.l)) return; for (const o of L.l) if (o && typeof o === 'object') this.nghe?.(o); }
  phat(o) { this.cho.push(o); if (this.cho.length > 200) this.cho.splice(0, 100); }
  async _day() { if (!this.cho.length || this.w?.readyState !== 1 || !this.song || this.ban) return; const L = []; let d = 0; while (this.cho.length && (!L.length || d < this.toiDa)) { const o = this.cho.shift(); d += JSON.stringify(o).length; L.push(o); } this.ban = true; try { const z = await goiKin(this.khoa, { t: this.minh, l: L }), k = ch(this.kenh), b = new Uint8Array(k.length + z.length); b.set(k); b.set(z, k.length); if (this.w.readyState === 1) this.w.send(goi(0x30, b)); } finally { this.ban = false; } }
  async dong() { clearInterval(this.hen); clearInterval(this.nhip); this.ban = false; await this._day().catch(() => 0); this.het = true; setTimeout(() => this.w?.close(), 300); }
}
class DuongTab {
  constructor(ma) { this.ten = 'tab'; this.ma = ma; this.toiDa = 3000; }
  async mo() { this.b = new BroadcastChannel('ma-soi-' + this.ma); this.b.onmessage = (e) => this.nghe?.(JSON.parse(e.data)); }
  phat(o) { this.b.postMessage(JSON.stringify(o)); } dong() { setTimeout(() => this.b.close(), 200); }
}
const thu = () => new URLSearchParams(self.location?.search || '').get('duong');
/** Chủ phòng: mở một phòng mới, lần lượt thử các máy chủ. Trả về đường đã nối, kèm mã phòng. */
export async function moDuong() {
  if (thu() === 'tab') { const d = new DuongTab(taoMa()); await d.mo(); return d; } if (trongClaude()) { const d = new DuongTrang(taoMa()); await d.mo(); return d; }
  const ds = self.MAY_CHU_THU || MAY_CHU; let loi; for (let i = 0; i < ds.length; i++) { const d = new DuongMay(taoMa(i, ds.length), ds); try { await d.mo(); return d; } catch (e) { d.dong(); loi = e; } } throw loi;
}
/** Khách: nối vào phòng theo mã. */
export async function vaoDuong(ma) { const d = thu() === 'tab' ? new DuongTab(ma) : trongClaude() ? new DuongTrang(ma) : new DuongMay(ma, self.MAY_CHU_THU || MAY_CHU); await d.mo(); return d; }
