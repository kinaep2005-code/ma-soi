// Máy chủ tĩnh nhỏ để mở trang trên máy: node cong-cu/may-chu.cjs [cổng]  ->  http://127.0.0.1:8080/
const http = require('http'), fs = require('fs'), path = require('path'), GOC = path.join(__dirname, '..'), KIEU = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.webm': 'video/webm' };
const may = http.createServer((q, r) => {
  let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; const f = path.normalize(path.join(GOC, u)); if (!f.startsWith(GOC)) { r.writeHead(403); return r.end(); }
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } const h = { 'content-type': KIEU[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-cache', 'accept-ranges': 'bytes' }, m = /bytes=(\d+)-(\d*)/.exec(q.headers.range || ''); if (m) { const a = +m[1], b = m[2] ? +m[2] : d.length - 1; r.writeHead(206, { ...h, 'content-range': `bytes ${a}-${b}/${d.length}`, 'content-length': b - a + 1 }); return r.end(d.subarray(a, b + 1)); } r.writeHead(200, h); r.end(d); });
});
module.exports = (cong) => new Promise((ok) => may.listen(cong, '127.0.0.1', () => ok(may)));
if (require.main === module) { const c = +process.argv[2] || 8080; module.exports(c).then(() => console.log(`Mở http://127.0.0.1:${c}/`)); }
