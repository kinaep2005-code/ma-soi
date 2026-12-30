// Đường nối phòng chơi khi trang đặt ở web riêng: dựng vài máy chủ MQTT nhỏ ngay trên máy rồi cho chúng chết, sống lại, chặn bớt người.
// node cong-cu/kt-duong.mjs ; thử với máy chủ thật: THAT=1 node cong-cu/kt-duong.mjs
import { MayChu } from './may-chu-mqtt.mjs';
globalThis.self = globalThis; globalThis.location = { search: '', origin: '', pathname: '/' };
const { moDuong, vaoDuong, MAY_CHU, taoMa } = await import('../js/mang/duong.js');
let sai = 0; const dung = (t, d, n = '') => { if (!d) { sai++; console.log('  SAI', t, n); } else console.log('  được', t, n); }, ngu = (ms) => new Promise((r) => setTimeout(r, ms)), cho = async (f, ms = 4000) => { const t = Date.now(); while (Date.now() - t < ms) { if (f()) return true; await ngu(15); } return false; };
const nghe = (d) => { const L = []; d.nghe = (o) => L.push(o.so); return L; };
if (process.env.THAT) { // thử từng máy chủ thật rồi thử cả ba cùng lúc
  for (const u of MAY_CHU) { self.MAY_CHU_THU = [u]; const t = Date.now(); try { const a = await moDuong(), b = await vaoDuong(a.ma), L = nghe(b), M = nghe(a); for (let i = 0; i < 20; i++) { a.phat({ so: i }); await ngu(40); } b.phat({ so: 99 }); await cho(() => L.length >= 20 && M.length, 6000); dung(`${new URL(u).host}`, L.length === 20 && M[0] === 99, `mở ${Date.now() - t} ms, nhận ${L.length}/20`); await a.dong(); await b.dong(); } catch (e) { dung(new URL(u).host, false, e.message); } }
  self.MAY_CHU_THU = null; await ngu(500); process.exit(sai ? 1 : 0);
}
const P = 9310 + (process.pid % 300) * 4, M = [0, 1, 2].map((i) => new MayChu(P + i)); for (const m of M) await m.bat(); const U = M.map((m) => m.url); self.MAY_CHU_THU = U;
{ const ma = new Set(Array.from({ length: 4000 }, taoMa)); dung('mã phòng năm ký tự, không chữ dễ nhầm', [...ma].every((x) => /^[A-HJKMNP-Z2-9]{5}$/.test(x)) && ma.size > 3990); }
// 1. cả ba cùng sống: nhận đủ, đúng thứ tự, không trùng
const a = await moDuong(), b = await vaoDuong(a.ma), La = nghe(a), Lb = nghe(b); await cho(() => a.soNoi === 3 && b.soNoi === 3); dung('nối tới cả ba máy chủ', a.soNoi === 3 && b.soNoi === 3); for (let i = 0; i < 60; i++) { a.phat({ so: i }); if (i % 3 === 0) b.phat({ so: 1000 + i }); await ngu(8); } await cho(() => Lb.length >= 60 && La.length >= 20); await ngu(150); dung('nhận đủ và không trùng', Lb.join() === [...Array(60).keys()].join() && La.length === 20, `${Lb.length}/60, ${La.length}/20`); dung('gói đi qua cả ba nơi', M.every((m) => m.qua > 5), M.map((m) => m.qua).join());
// 2. một máy chủ chết giữa chừng: không mất câu nào
Lb.length = 0; for (let i = 0; i < 80; i++) { a.phat({ so: i }); if (i === 25) await M[0].tat(); if (i === 50) await M[2].tat(); await ngu(10); } await cho(() => Lb.length >= 80); await ngu(100); dung('hai máy chủ chết giữa chừng vẫn đủ', Lb.join() === [...Array(80).keys()].join(), `${Lb.length}/80`); dung('chỉ còn một máy chủ', a.soNoi === 1 && b.soNoi === 1);
// 3. sống lại thì tự nối lại, rồi cái cuối chết vẫn chơi tiếp
await M[0].bat(); dung('tự nối lại máy chủ vừa sống', await cho(() => a.soNoi === 2 && b.soNoi === 2, 9000), `${a.soNoi} và ${b.soNoi}`); await M[1].tat(); Lb.length = 0; for (let i = 0; i < 20; i++) { a.phat({ so: i }); await ngu(10); } await cho(() => Lb.length >= 20); dung('chạy tiếp qua máy chủ vừa nối lại', Lb.length === 20, `${Lb.length}/20`); await a.dong(); await b.dong(); await ngu(400);
// 4. mỗi khách chỉ vào được một máy chủ khác nhau, chủ phòng vào được cả hai
await M[1].bat(); self.MAY_CHU_THU = [U[0], U[1]]; const c = await moDuong(); await cho(() => c.soNoi === 2); self.MAY_CHU_THU = [U[0]]; const k1 = await vaoDuong(c.ma); self.MAY_CHU_THU = [U[1]]; const k2 = await vaoDuong(c.ma), L1 = nghe(k1), L2 = nghe(k2), Lc = nghe(c); for (let i = 0; i < 10; i++) { c.phat({ so: i }); await ngu(10); } k1.phat({ so: 501 }); k2.phat({ so: 502 }); await cho(() => L1.length >= 10 && L2.length >= 10 && Lc.length >= 2); dung('hai khách ở hai máy chủ khác nhau đều chơi được với chủ phòng', L1.filter((x) => x < 100).length === 10 && L2.filter((x) => x < 100).length === 10 && Lc.sort().join() === '501,502', `${L1.length}, ${L2.length}, ${Lc}`); for (const d of [c, k1, k2]) await d.dong(); await ngu(400);
// 5. vài máy chủ hỏng từ đầu vẫn mở phòng nhanh; hỏng hết thì báo lỗi rõ ràng
self.MAY_CHU_THU = U; let t = Date.now(); const d = await moDuong(); dung('một máy chủ hỏng vẫn mở phòng nhanh', Date.now() - t < 900, `${Date.now() - t} ms`); await d.dong(); await ngu(350); await M[0].tat(); await M[1].tat(); t = Date.now(); let loi = ''; try { await moDuong(); } catch (e) { loi = e.message; } dung('hỏng hết thì báo cho người chơi', /mạng|máy chủ/i.test(loi) && Date.now() - t < 9500, `"${loi}" sau ${Date.now() - t} ms`);
// 6. máy chủ nhận nối mà im lặng: không treo quá chín giây
self.MAY_CHU_THU = [U[0], U[1]]; await M[0].bat(); M[0].gui = () => 0; await M[1].bat(); t = Date.now(); const e = await moDuong(); dung('một máy chủ im lặng thì dùng cái kia', Date.now() - t < 900, `${Date.now() - t} ms`); await e.dong(); await ngu(350);
console.log(`đường nối: ${sai ? sai + ' lỗi' : 'đạt'}`); process.exit(sai ? 1 : 0);
