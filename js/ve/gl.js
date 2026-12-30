// Vài hàm nhỏ quanh WebGL2: tạo khung vẽ, dịch shader, nạp ảnh, ma trận.
import { bungTho, coBung } from '../bung.js';
export function taoGl(cv) {
  const gl = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, preserveDrawingBuffer: !!self.GIU_KHUNG, stencil: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const x = gl.getExtension('EXT_texture_filter_anisotropic');
  gl.ani = x ? [x.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT))] : null;
  gl.getExtension('OES_texture_float_linear');
  gl.nua = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')); // vẽ được vào ảnh 16 bit không
  gl.ssong = gl.getExtension('KHR_parallel_shader_compile');
  return gl;
}

/** Dịch một cặp shader. ts: tên các thuộc tính theo thứ tự vị trí. Trả về { p, u, xem }. */
export function dich(gl, ten, vs, fs, ts) {
  const p = gl.createProgram(), h = [];
  for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const k = gl.createShader(t); gl.shaderSource(k, s); gl.compileShader(k); gl.attachShader(p, k); h.push(k); }
  ts.forEach((n, i) => gl.bindAttribLocation(p, i, n));
  gl.linkProgram(p);
  const c = {};
  return {
    p,
    /** Card đã dịch xong chưa (hỏi không chặn trang; trình duyệt cũ không hỏi được thì coi như xong). */
    xong: () => !gl.ssong || gl.getProgramParameter(p, gl.ssong.COMPLETION_STATUS_KHR),
    /** Gọi sau khi mọi shader đã gửi đi, để trình duyệt dịch song song. */
    xem() { if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error('shader ' + ten + ': ' + h.map((k) => gl.getShaderInfoLog(k)).join('\n') + gl.getProgramInfoLog(p)); },
    u: (n) => (n in c ? c[n] : (c[n] = gl.getUniformLocation(p, n))),
  };
}

/** Nhường một nhịp cho trang kịp vẽ. */
export const nghi = (ms = 0) => new Promise((r) => setTimeout(r, ms));
/** Chờ card đồ họa làm xong những gì đã gửi, không chặn trang. */
export const choCard = (gl) => new Promise((r) => { const s = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); const xem = () => { if (s && gl.clientWaitSync(s, 0, 0) === gl.TIMEOUT_EXPIRED) return setTimeout(xem, 2); s && gl.deleteSync(s); r(); }; setTimeout(xem, 0); });

/** Số byte đã về, để màn chờ chạy đều theo mạng thật. */
export const TAI = { nhan: 0, bao: null, dang: 0, hang: [] };
/** Mỗi lúc chỉ tải bốn tệp nặng, chừa đường cho ảnh mặt nạ, phông chữ và phòng chơi. */
const muon = () => (TAI.dang < 4 ? (TAI.dang++, Promise.resolve()) : new Promise((r) => TAI.hang.push(r))), tra = () => { const r = TAI.hang.shift(); r ? r() : TAI.dang--; };
/** Tải trọn một tệp. Mạng điện thoại hay đứt giữa chừng: đứt lúc nào cũng tải lại, tới năm lần. */
async function lay(url) { await muon(); try { return await layMot(url); } finally { tra(); } }
async function layMot(url) {
  for (let i = 0; ; i++) {
    let n = 0; const co = (k) => { n += k; TAI.nhan += k; TAI.bao?.(); };
    try { const r = await fetch(url, { priority: 'low' }); if (!r.ok) throw new Error(url + ' ' + r.status); let b; if (r.body?.getReader) { const L = [], d = r.body.getReader(); for (;;) { const { done, value } = await d.read(); if (done) break; L.push(value); co(value.length); } b = new Blob(L, { type: r.headers.get('content-type') || '' }); } else { b = await r.blob(); co(b.size); } return new Response(b); } catch (e) { co(-n); if (i >= 4) throw e; await nghi(500 * 2 ** i); }
  }
}
export async function docAnh(url, rong = 0) {
  const r = await lay(url);
  const b = await r.blob(), o = { premultiplyAlpha: 'none', colorSpaceConversion: 'none' };
  if (rong) Object.assign(o, { resizeWidth: rong, resizeQuality: 'high' });
  let im; if (self.createImageBitmap) try { im = await createImageBitmap(b, o); } catch (e) { /* trình duyệt cũ: dùng cách dưới */ }
  if (!im) { im = new Image(); im.src = URL.createObjectURL(b); await im.decode(); }
  if (rong && im.width > rong) { const c = document.createElement('canvas'); c.width = rong; c.height = Math.round((im.height * rong) / im.width); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return c; }
  return im;
}
export function loc(gl, T, { lap = false, mip = true, ani = false, gan = false, toi = 0 } = {}) {
  if (toi) gl.texParameteri(T, gl.TEXTURE_MAX_LEVEL, toi);
  if (mip) gl.generateMipmap(T);
  gl.texParameteri(T, gl.TEXTURE_MIN_FILTER, gan ? gl.NEAREST : mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
  gl.texParameteri(T, gl.TEXTURE_MAG_FILTER, gan ? gl.NEAREST : gl.LINEAR);
  gl.texParameteri(T, gl.TEXTURE_WRAP_S, lap ? gl.REPEAT : gl.CLAMP_TO_EDGE);
  gl.texParameteri(T, gl.TEXTURE_WRAP_T, lap ? gl.REPEAT : gl.CLAMP_TO_EDGE);
  if (ani && gl.ani) gl.texParameterf(T, gl.ani[0], Math.min(gl.ani[1], ani === true ? 8 : ani));
}
const nap = (gl) => { gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); };
/** Ảnh -> texture. srgb: ảnh màu; mot kiểu lọc theo loc(). */
export async function anh(gl, url, { rong = 0, ...k } = {}) { return tuAnh(gl, await docAnh(url, rong), k); }
export function tuAnh(gl, im, { srgb = false, ...k } = {}) {
  const t = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); nap(gl);
  gl.texImage2D(gl.TEXTURE_2D, 0, srgb ? gl.SRGB8_ALPHA8 : gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, im);
  loc(gl, gl.TEXTURE_2D, k); t.w = im.width; t.h = im.height; im.close && im.close();
  return t;
}
/** Chữ base64 -> byte. Trình duyệt cũ thì giải từng khúc, xen nhịp nghỉ cho cảnh đang chạy khỏi khựng. */
async function tuChu(s) {
  if (Uint8Array.fromBase64) return Uint8Array.fromBase64(s);
  const n = 1 << 18, z = new Uint8Array((s.length / 4) * 3 - (s.endsWith('==') ? 2 : s.endsWith('=') ? 1 : 0));
  for (let i = 0, o = 0; i < s.length; i += n) { const t = atob(s.slice(i, i + n)); for (let j = 0; j < t.length; j++) z[o++] = t.charCodeAt(j); await nghi(); }
  return z;
}
/** Tệp lưới .json: { d: base64 của deflate-raw(u32 độ dài mô tả, mô tả JSON, các mảng) }. Trả về { mt, m: { tên: mảng } }. */
export async function docBin(url) {
  const r = await lay(url), z = await tuChu((await r.json()).d);
  const b = coBung ? await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer() : bungTho(new Uint8Array(z)).buffer, n = new DataView(b).getUint32(0, true), mt = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), m = {}, L = { u1: Uint8Array, i1: Int8Array, u2: Uint16Array, i2: Int16Array, f2: Uint16Array, u4: Uint32Array, i4: Int32Array, f4: Float32Array };
  for (const k in mt.mang) { const [o, c, t] = mt.mang[k]; m[k] = new L[t](b, 4 + n + o, c); }
  return { mt, m };
}
/** Tạo VAO. tt: [[vị trí, bộ đệm, số phần, kiểu, chuẩn hoá, bước, lệch, nguyên?, chia?]...], i: chỉ số. */
export function luoi(gl, tt, i) {
  const v = gl.createVertexArray(); gl.bindVertexArray(v);
  for (const [l, b, n, k, ch, bu, le, ng, chia] of tt) { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(l); ng ? gl.vertexAttribIPointer(l, n, k, bu, le) : gl.vertexAttribPointer(l, n, k, ch, bu, le); if (chia) gl.vertexAttribDivisor(l, chia); }
  if (i) { const b = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, i, gl.STATIC_DRAW); }
  gl.bindVertexArray(null); return v;
}
export const dem = (gl, d, k) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, k || gl.STATIC_DRAW); return b; };
export const gan = (gl, o, t, k) => { gl.activeTexture(gl.TEXTURE0 + o); gl.bindTexture(k || gl.TEXTURE_2D, t); };

// ───────── vectơ, ma trận (cột trước)
export const cong = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], tru = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cham = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cheo = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dai = (a) => Math.hypot(a[0], a[1], a[2]), chuan = (a) => { const l = dai(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const M4 = {
  nhan(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; },
  phoiCanh(fy, ti, n, f) { const k = 1 / Math.tan(fy / 2), o = new Float32Array(16); o[0] = k / ti; o[5] = k; o[10] = (f + n) / (n - f); o[11] = -1; o[14] = (2 * f * n) / (n - f); return o; },
  vuong(l, r, b, t, n, f) { const o = new Float32Array(16); o[0] = 2 / (r - l); o[5] = 2 / (t - b); o[10] = -2 / (f - n); o[12] = -(r + l) / (r - l); o[13] = -(t + b) / (t - b); o[14] = -(f + n) / (f - n); o[15] = 1; return o; },
  /** Đặt ở (x, y, z), quay quanh trục đứng: trục dọc của vật hướng về (cos, sin) trên mặt đường. */
  quayY(g, x, y, z) { const c = Math.cos(g), s = Math.sin(g); return new Float32Array([c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0, x, y, z, 1]); },
  /** Ma trận nhìn từ mắt e với ba trục phải, lên, lùi. */
  truc(e, x, y, z) { return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -cham(x, e), -cham(y, e), -cham(z, e), 1]); },
  nhin(e, g, len = [0, 1, 0]) { const z = chuan(tru(e, g)), x = chuan(cheo(len, z)); return M4.truc(e, x, cheo(z, x), z); },
  nghich(m) {
    const [a, b, c, d, e, f, g, h, i, j, k, l, n, o, p, q] = m, A = a * f - b * e, B = a * g - c * e, C = a * h - d * e, D = b * g - c * f, E = b * h - d * f, F = c * h - d * g, G = i * o - j * n, H = i * p - k * n, I = i * q - l * n, J = j * p - k * o, K = j * q - l * o, L = k * q - l * p, t = 1 / (A * L - B * K + C * J + D * I - E * H + F * G);
    return new Float32Array([(f * L - g * K + h * J) * t, (c * K - b * L - d * J) * t, (o * F - p * E + q * D) * t, (k * E - j * F - l * D) * t, (g * I - e * L - h * H) * t, (a * L - c * I + d * H) * t, (p * C - n * F - q * B) * t, (i * F - k * C + l * B) * t, (e * K - f * I + h * G) * t, (b * I - a * K - d * G) * t, (n * E - o * C + q * A) * t, (j * C - i * E - l * A) * t, (f * H - e * J - g * G) * t, (a * J - b * H + c * G) * t, (o * B - n * D - p * A) * t, (i * D - j * B + k * A) * t]);
  },
};

// ───────── số thực 16 bit
const _f = new Float32Array(1), _u = new Uint32Array(_f.buffer);
/** Số thực -> nửa số thực (Uint16). */
export function nua(v) { _f[0] = v; const x = _u[0], s = (x >>> 16) & 0x8000; let e = ((x >>> 23) & 255) - 112, m = x & 0x7fffff; if (e <= 0) { if (e < -10) return s; m |= 0x800000; const t = 14 - e; return s | ((m + (1 << (t - 1))) >> t); } if (e >= 31) return s | 0x7bff; return s | (e << 10) | (m >> 13); }
export function tuNua(h) { const s = h & 0x8000 ? -1 : 1, e = (h >> 10) & 31, m = h & 1023; return e === 0 ? s * m * 5.960464477539063e-8 : s * (1 + m / 1024) * 2 ** (e - 15); }
