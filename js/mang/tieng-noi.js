// Nói chuyện bằng giọng. Các máy nối thẳng với nhau từng đôi (WebRTC), không đi qua chủ phòng. Luật ván quyết định ai nghe được ai: ban đêm bầy sói chỉ nói với nhau, người chết chỉ nói với người chết.
import { laBay } from '../luat/vai.js';
const DO = { iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }] }, gio = () => performance.now();
export class TiengNoi {
  constructor(app) { this.app = app; this.bat = false; this.doi_ = new Map(); this.coMic = new Map(); this.lucBao = -1e9; this.nghe_ = new Set(); }
  static duoc(p) { return !!(p?.mic && navigator.mediaDevices?.getUserMedia && self.RTCPeerConnection); }
  /** Gắn vào phòng đang mở; đổi chủ phòng thì gắn lại, các đường nối giữ nguyên. */
  gan(p) { if (this.p === p) return; this.p = p; p.nghePhu = (o) => this._nghe(o); if (!this.h) this.h = setInterval(() => this._nhip(), 250); }
  async batTat() { if (this.bat) { this.bat = false; for (const t of this.luong?.getTracks() || []) t.stop(); this.luong = null; } else { let l; try { l = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); } catch (e) { this.app.chu.thongBao(e?.name === 'NotFoundError' ? 'Máy này chưa có mic. Bạn vẫn nghe được mọi người.' : 'Chưa được phép dùng mic. Bạn bật quyền mic cho trang rồi bấm lại nhé.', 4200); return; } this.luong = l; this.bat = true; this._do(this, l); } this.lucBao = -1e9; this._nhip(); this.app.veMic?.(); }
  /** Rời phòng: cúp hết. */
  dung() { clearInterval(this.h); this.h = null; this.bat = false; for (const t of this.luong?.getTracks() || []) t.stop(); this.luong = null; for (const k of [...this.doi_.keys()]) this._cup(k); this.coMic.clear(); if (this.p) this.p.nghePhu = null; this.p = null; }
  /** Những ai được nghe mình lúc này. */
  nguoiNghe() {
    const a = this.app, x = a.dangChoi ? a.ban?.x : null, L = this.p.ds.filter((q) => q.id !== this.p.id && q.noi).map((q) => q.id); if (!x) return new Set(L); const k = x.kenh?.[0], trong = new Map(x.nguoi.map((n) => [n.id, n])), loc = (f) => new Set(L.filter((i) => trong.has(i) && f(trong.get(i))));
    if (k === 'lang') return loc((n) => n.id !== x.me); if (k === 'soi') return loc((n) => n.song && n.vai && laBay(n.vai)); if (k === 'chet') return loc((n) => !n.song); if (k === 'yeu') return loc((n) => x.yeu?.includes(n.id)); return new Set();
  }
  get duocNoi() { return !this.app.dangChoi || !!this.app.ban?.x?.kenh?.length; }
  _nhip() {
    const p = this.p, t = gio(); if (!p) return; if (!p.song) { if (this.app.phong && this.app.phong !== p) this.gan(this.app.phong); else this.dung(); return; } if (t - this.lucBao > 3000) { this.lucBao = t; p.duong.phat({ c: 't', f: p.id, m: this.bat ? 1 : 0 }); }
    const co = new Set(p.ds.filter((q) => q.id !== p.id && q.noi).map((q) => q.id)), nghe = (this.nghe_ = this.nguoiNghe()), rap = this.bat ? this.luong?.getAudioTracks()[0] || null : null; for (const k of [...this.doi_.keys()]) if (!co.has(k)) this._cup(k);
    for (const q of p.ds) { if (!co.has(q.id)) continue; const c = this.doi_.get(q.id), can = this.bat || this.coMic.get(q.id); if (can && p.id < q.id && (!c || (c.tt !== 'noi' && t - c.luc > 7000) || c.hong)) this._goi(q); const d = this.doi_.get(q.id); if (d?.gui) { const r = rap && nghe.has(q.id) ? rap : null; if (d.rap !== r) { d.rap = r; d.gui.replaceTrack(r).catch(() => { d.rap = undefined; }); } } }
    // ai đang phát ra tiếng
    const kt = (id, c) => { if (!c?.do) return; c.do.getByteTimeDomainData(c.so); let s = 0; for (const v of c.so) s += (v - 128) ** 2; const m = Math.sqrt(s / c.so.length) / 128; c.muc = Math.max(m, (c.muc || 0) * 0.72); if (c.muc > 0.028) this.app.dangNoi?.(id, Math.min(1, c.muc * 6)); }; if (this.bat && nghe.size) kt(p.id, this); for (const [id, c] of this.doi_) kt(id, c);
  }
  _tao(q) { this._cup(q.id); const pc = new RTCPeerConnection(DO), c = { pc, luc: gio(), tt: 'cho', q }; this.doi_.set(q.id, c); pc.ontrack = (e) => { const l = new MediaStream([e.track]); c.loa = new Audio(); c.loa.autoplay = true; c.loa.srcObject = l; c.loa.play().catch(() => addEventListener('pointerdown', () => c.loa?.play().catch(() => 0), { once: true })); this._do(c, l); }; pc.onconnectionstatechange = () => { if (pc.connectionState === 'connected') c.tt = 'noi'; if (pc.connectionState === 'failed') { c.hong = true; c.tt = 'hong'; } if (pc.connectionState === 'disconnected') setTimeout(() => { if (pc.connectionState === 'disconnected') c.hong = true; }, 5000); }; return c; }
  /** Đo độ lớn của một luồng tiếng, không phát ra loa. */
  _do(c, l) { try { const a = this.app.am?.c || (this.ctx ||= new AudioContext()), s = a.createMediaStreamSource(l), d = a.createAnalyser(); d.fftSize = 512; s.connect(d); c.do = d; c.so = new Uint8Array(d.fftSize); c.nguon = s; } catch (e) { /* không đo được thì thôi */ } }
  _cho(pc) { return new Promise((r) => { if (pc.iceGatheringState === 'complete') return r(); const h = setTimeout(r, 2200); pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(h); r(); } }); }); }
  async _goi(q) { const c = this._tao(q); try { const v = c.pc.addTransceiver('audio', { direction: 'sendrecv' }); c.gui = v.sender; await c.pc.setLocalDescription(await c.pc.createOffer()); await this._cho(c.pc); if (this.doi_.get(q.id) === c) await this._bao(q, { o: c.pc.localDescription.sdp }); } catch (e) { c.hong = true; } }
  _bao(q, o) { return this.p.rieng('t', q.id, q.cong, o, { f: this.p.id }); }
  async _nghe(o) {
    const p = this.p; if (!p) return; if (o.m !== undefined && !o.z) { this.coMic.set(o.f, !!o.m); return; } if (o.i !== p.id || !o.z) return; const q = p.ds.find((x) => x.id === o.f); if (!q) return; const u = await p._mo(o, q.cong); if (!u) return;
    try { if (typeof u.o === 'string') { const c = this._tao(q); await c.pc.setRemoteDescription({ type: 'offer', sdp: u.o }); const v = c.pc.getTransceivers()[0]; v.direction = 'sendrecv'; c.gui = v.sender; await c.pc.setLocalDescription(await c.pc.createAnswer()); await this._cho(c.pc); await this._bao(q, { a: c.pc.localDescription.sdp }); } else if (typeof u.a === 'string') { const c = this.doi_.get(q.id); if (c && c.pc.signalingState === 'have-local-offer') await c.pc.setRemoteDescription({ type: 'answer', sdp: u.a }); } } catch (e) { console.warn('tiếng nói', e); }
  }
  _cup(id) { const c = this.doi_.get(id); if (!c) return; this.doi_.delete(id); try { c.pc.close(); c.nguon?.disconnect(); if (c.loa) c.loa.srcObject = null; } catch (e) { /* đã đóng */ } }
}
