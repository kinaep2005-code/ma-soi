// Dệt sẵn bốn kiểu hoa văn thổ cẩm viền áo thành một chồng ảnh có đủ cỡ thu nhỏ, để nhìn gần thấy mũi chỉ mà nhìn xa không răng cưa.
// Mỗi ảnh là một nhịp hoa văn 17 mũi, lặp theo chiều dọc mép. R: sợi màu, G: sợi ngà, B: hai dây xoắn viền hai bên (0,5 sợi tối, 1 sợi sáng), A: độ nổi.
const buoc = (e, v) => (v >= e ? 1 : 0), le = (v) => v - Math.floor(v), { abs, max, min, floor, sqrt } = Math;
/** Ô (cx, cy) của kiểu k có sợi màu không; tọa độ từ -0,5 tới 0,5. */
function hoa(k, cx, cy) { const d = abs(cx) + abs(cy), v = max(abs(cx), abs(cy)); if (k === 0) return min(1, buoc(abs(d - 0.36), 0.075) + buoc(d, 0.13)); if (k === 1) return buoc(abs(abs(cy) - abs(le(cx * 2) - 0.5) * 0.8), 0.1); if (k === 2) return min(1, buoc(abs(v - 0.34), 0.06) + buoc(v, 0.14)); return min(1, buoc(min(abs(cx), abs(cy)), 0.055) * buoc(d, 0.46) + buoc(abs(d - 0.44), 0.05)); }
export function thoCam(gl, W = 255, H = 192) {
  const S = 2, D = new Uint8Array(W * H * 16), day = [[0.35, 1.05], [4.95, 5.65]]; let o = 0;
  for (let k = 0; k < 4; k++) for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    let r = 0, g = 0, b = 0, a = 0; for (let q = 0; q < S * S; q++) {
      const x = (i + ((q % S) + 0.5) / S) / W, y = ((j + (floor(q / S) + 0.5) / S) / H) * 6; let cao = 0.42;
      if (y >= 1.35 && y <= 4.65) { const u = (x - 0.5) * 17, v = ((y - 3) / 3.3) * 13, cx = (floor(u) + 0.5) / 17, cy = (floor(v) + 0.5) / 13, m = hoa(k, cx, cy), nga = m ? 0 : buoc(0.86, le((abs(cx) + abs(cy)) * 3.1 + k * 0.3)) * 0.75, fu = le(u) * 2 - 1, fv = le(v) * 2 - 1; r += m; g += nga; const tron = sqrt(max(0, 1 - fu * fu * 0.72)) * sqrt(max(0, 1 - fv * fv * 0.72)); cao = (0.30 + 0.70 * tron) * (0.88 + 0.12 * Math.sin((le(u) + le(v)) * 12.6)) * (m || nga ? 1 : 0.62); }
      else for (const [p, n] of day) if (y >= p && y <= n) { const c = ((y - p) / (n - p)) * 2 - 1, f = le(x * 8 + c * 0.42), xoan = 1 - abs(f * 2 - 1); b += 0.5 + 0.5 * buoc(0.5, le(x * 4 + c * 0.21)); cao = sqrt(max(0, 1 - c * c * 0.9)) * (0.55 + 0.45 * sqrt(xoan)); }
      a += cao;
    } const n = 255 / (S * S); D[o++] = r * n; D[o++] = g * n; D[o++] = b * n; D[o++] = min(255, a * n);
  }
  const T = gl.TEXTURE_2D_ARRAY, t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(T, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage3D(T, 0, gl.RGBA8, W, H, 4, 0, gl.RGBA, gl.UNSIGNED_BYTE, D); gl.generateMipmap(T); gl.texParameteri(T, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(T, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(T, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(T, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); if (gl.ani) gl.texParameterf(T, gl.ani[0], gl.ani[1]); return t;
}
