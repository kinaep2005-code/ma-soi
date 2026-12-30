// Máy chủ trung chuyển MQTT nhỏ xíu chạy ngay trên máy, chỉ để thử phòng chơi chung khi không có mạng.
import http from 'node:http'; import { createHash } from 'node:crypto';
/** Máy chủ MQTT 3.1.1 vừa đủ dùng, nói chuyện qua WebSocket. Đặt treo = true cho một đường thì đường đó còn mở mà câm hẳn. */
export class MayChu {
  constructor(cong) { this.cong = cong; this.url = `ws://127.0.0.1:${cong}/mqtt`; this.ds = new Set(); this.qua = 0; this.tu = null; }
  bat() { return new Promise((ok) => { this.s = http.createServer(); this.s.on('upgrade', (q, k) => this._vao(q, k)); this.s.listen(this.cong, '127.0.0.1', ok); }); }
  tat() { for (const c of this.ds) c.k.destroy(); this.ds.clear(); return new Promise((ok) => this.s.close(ok)); }
  _vao(q, k) {
    k.on('error', () => 0); if (this.tu) { k.destroy(); return; } k.write(`HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${createHash('sha1').update(q.headers['sec-websocket-key'] + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64')}\r\nSec-WebSocket-Protocol: mqtt\r\n\r\n`);
    const c = { k, kenh: new Set(), b: Buffer.alloc(0), m: Buffer.alloc(0) }; this.ds.add(c); k.on('close', () => this.ds.delete(c)); k.on('data', (d) => { if (c.treo) return; c.b = Buffer.concat([c.b, d]); for (;;) { const b = c.b; if (b.length < 6) return; let n = b[1] & 127, i = 2; if (n === 126) { n = b.readUInt16BE(2); i = 4; } else if (n === 127) { n = Number(b.readBigUInt64BE(2)); i = 10; } if (b.length < i + 4 + n) return; const mk = b.subarray(i, i + 4), t = Buffer.from(b.subarray(i + 4, i + 4 + n)); for (let j = 0; j < n; j++) t[j] ^= mk[j & 3]; c.b = b.subarray(i + 4 + n); if ((b[0] & 15) === 8) { k.end(); return; } if ((b[0] & 15) === 2) { c.m = Buffer.concat([c.m, t]); this._goi(c); } } });
  }
  gui(c, t) { const n = t.length, d = n < 126 ? Buffer.from([0x82, n]) : n < 65536 ? Buffer.from([0x82, 126, n >> 8, n & 255]) : null; if (!c.k.destroyed && !c.treo) c.k.write(Buffer.concat([d, t])); }
  _goi(c) { for (;;) { const m = c.m; if (m.length < 2) return; let n = 0, k = 1, i = 1, b; do { if (i >= m.length) return; b = m[i++]; n += (b & 127) * k; k *= 128; } while (b & 128); if (m.length < i + n) return; const p = m.subarray(i, i + n), ca = m.subarray(0, i + n), loai = m[0] >> 4; c.m = m.subarray(i + n); if (loai === 1) this.gui(c, Buffer.from([0x20, 2, 0, 0])); else if (loai === 8) { const l = p.readUInt16BE(2); c.kenh.add(p.subarray(4, 4 + l).toString()); this.gui(c, Buffer.from([0x90, 3, p[0], p[1], 0])); } else if (loai === 3) { this.qua++; const l = p.readUInt16BE(0), t = p.subarray(2, 2 + l).toString(); for (const q of this.ds) if (q.kenh.has(t)) this.gui(q, Buffer.from(ca)); } else if (loai === 12) this.gui(c, Buffer.from([0xd0, 0])); } }
}
