// Giải nén deflate bằng tay, chỉ dùng khi trình duyệt không có sẵn (iPhone trước iOS 16.4, trình duyệt cũ nằm trong ứng dụng khác).
const thu = (C) => { try { new C('deflate-raw'); return true; } catch (e) { return false; } };
export const coNen = thu(self.CompressionStream), coBung = thu(self.DecompressionStream);
const DAI = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], DAI_B = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
const XA = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], XA_B = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13], THU = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
/** Bảng tra thẳng 15 bit: mỗi ô là (ký hiệu << 4 | số bit). */
function bang(L) { const dem = new Uint16Array(16), ke = new Uint16Array(16); for (const l of L) dem[l]++; dem[0] = 0; let c = 0, cao = 1; for (let i = 1; i < 16; i++) { c = (c + dem[i - 1]) << 1; ke[i] = c; if (dem[i]) cao = i; } const B = new Uint16Array(1 << cao); for (let k = 0; k < L.length; k++) { const l = L[k]; if (!l) continue; let m = ke[l]++, r = 0; for (let i = 0; i < l; i++) { r = (r << 1) | (m & 1); m >>= 1; } for (; r < B.length; r += 1 << l) B[r] = (k << 4) | l; } return { B, m: B.length - 1 }; }
let CO;
export function bungTho(u) {
  let o = new Uint8Array(Math.max(1024, u.length * 5)), n = 0, i = 0, b = 0, c = 0; const can = (k) => { while (c < k) { b |= (u[i++] || 0) << c; c += 8; } }, bit = (k) => { if (!k) return 0; can(k); const v = b & ((1 << k) - 1); b >>>= k; c -= k; return v; }, ma = (T) => { can(15); const e = T.B[b & T.m]; b >>>= e & 15; c -= e & 15; return e >> 4; }, cho = (k) => { if (n + k > o.length) { const t = new Uint8Array(Math.max(o.length * 2, n + k)); t.set(o); o = t; } };
  for (let het = 0; !het; ) {
    het = bit(1); const loai = bit(2); if (loai === 0) { i -= c >> 3; b = c = 0; const l = u[i] | (u[i + 1] << 8); i += 4; cho(l); o.set(u.subarray(i, i + l), n); n += l; i += l; continue; } let TL, TX;
    if (loai === 1) { CO ||= [bang([...Array(288)].map((_, k) => (k < 144 ? 8 : k < 256 ? 9 : k < 280 ? 7 : 8))), bang(Array(30).fill(5))]; [TL, TX] = CO; } else { const a = bit(5) + 257, d = bit(5) + 1, e = bit(4) + 4, T = new Uint8Array(19); for (let k = 0; k < e; k++) T[THU[k]] = bit(3); const Q = bang(T), L = new Uint8Array(a + d); for (let k = 0; k < a + d; ) { const s = ma(Q); if (s < 16) L[k++] = s; else { const v = s === 16 ? L[k - 1] : 0; let r = s === 16 ? 3 + bit(2) : s === 17 ? 3 + bit(3) : 11 + bit(7); while (r--) L[k++] = v; } } TL = bang(L.subarray(0, a)); TX = bang(L.subarray(a)); }
    for (;;) { const s = ma(TL); if (s < 256) { if (n >= o.length) cho(1); o[n++] = s; } else if (s === 256) break; else { const l = DAI[s - 257] + bit(DAI_B[s - 257]), x = ma(TX), d = XA[x] + bit(XA_B[x]); cho(l); for (let k = 0; k < l; k++, n++) o[n] = o[n - d]; } }
  }
  return o.slice(0, n);
}
