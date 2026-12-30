// Ghép mọi phần: tải cảnh, màn mở đầu, màn chính, ván chơi với máy, phòng chơi chung.
import { San } from './ve/san.js';
import { CON } from './ve/dan.js';
import { Dien } from './ve/dien.js';
import { Am } from './am/am.js';
import { MoDau, phimMoDau } from './gd/mo-dau.js';
import { Menu, luu } from './gd/menu.js';
import { BanChoi } from './gd/ban-choi.js';
import { Chu, $, $$, an, tron, oVai, anhMat, tenVai, phe, hinh } from './gd/ui.js';
import { Ban } from './may/ban.js';
import { GIAP } from './may/giap.js';
import { VAI } from './luat/vai.js';
import { chuyenXem, TOC } from './mang/van-chung.js';
const GOC = new URL('..', import.meta.url).href; self.GOC = GOC;
const dt = matchMedia('(pointer:coarse)').matches, nhe = dt || (navigator.hardwareConcurrency || 8) <= 4 || new URLSearchParams(location.search).has('nhe');
const app = (self.APP = { phong: null, van: null, dangChoi: false });
app.am = new Am(); app.chu = new Chu();
const goc = $('.goc');
/** Nhìn sân từ phía cổng, dùng cho màn mở đầu và màn chính. */
const gMenu = (dien) => (t, tl) => { const R = dien.dan.vien, D = R + (tl < 0.9 ? 6.4 : 3.6), a = 0.42 + 0.05 * Math.sin(t * 0.12); return { mat: [Math.sin(a) * D, tl < 0.9 ? 3.1 : 1.72, Math.cos(a) * D], toi: [0, 0.62, 0], fov: tl < 0.9 ? 47 : 41 }; };
function veGoc() {
  const c = app.dangChoi; goc.innerHTML = (c ? tron(app.dien?.goc === 'toan' ? 'mat' : 'cam', app.dien?.goc === 'toan' ? 'Nhìn bằng mắt mình' : 'Nhìn toàn cảnh', 'data-v="cam"') : '') + tron('so', 'Sổ vai', 'data-v="so"') + tron(app.am.bat ? 'loa' : 'im', app.am.bat ? 'Tắt tiếng' : 'Bật tiếng', 'data-v="tieng"') + (c ? tron('thoat', 'Rời ván', 'data-v="thoat"') : '');
}
goc.addEventListener('click', (e) => { const b = e.target.closest('[data-v]'); if (!b) return; ({ so: () => app.menu?.moSo(app.ban?.x?.vai || 'tientri'), tieng: () => { app.am.datBat(!app.am.bat); veGoc(); }, cam: () => { app.dien.goc = app.dien.goc === 'toan' ? 'minh' : 'toan'; app.dien.veToan(900); veGoc(); }, thoat: () => hoiThoat() })[b.dataset.v](); });
/** Hỏi lại trước khi bỏ ván dở. Dùng hộp của trang, vì hộp hỏi của trình duyệt bị chặn khi trang nằm trong khung. */
function hoiThoat() { if (!app.dangChoi || app.ban?.x?.buoc === 'het') return veMenu(); const d = $('#hoi'), p = app.phong; d.innerHTML = `<h2>Rời ván này?</h2><p>${!p ? 'Ván đang chơi sẽ bị bỏ.' : p.chu ? 'Người kế tiếp trong phòng sẽ cầm ván, máy chơi thay bạn.' : 'Máy sẽ chơi thay bạn tới hết ván.'}</p><div class="nuts"><button type="button" class="nut" data-v="o" autofocus>Chơi tiếp</button><button type="button" class="nut do" data-v="di">Rời ván</button></div>`; d.onclick = (e) => { const v = e.target === d ? 'o' : e.target.closest('[data-v]')?.dataset.v; if (!v) return; d.close(); app.am.bam(); if (v === 'di') veMenu(); }; if (!d.open) d.showModal(); }
// ───────── khởi động
let mo; const SAN0 = 2.15 + 0.115 * 12;
async function batDau() {
  const gT = (t, tl) => Dien.prototype.gToan.call({ R: SAN0 })(t, tl); mo = new MoDau($('#mo'), gT, SAN0); let san; try { san = app.san = new San($('#canh'), { nhe }); } catch (e) { return khongChay(e); } app.dien = new Dien(san, app.am, null); self.SAN_ = san;
  san.mat = () => { app.chu.thongBao('Card đồ họa vừa bị ngắt, đang tải lại…', 6000); setTimeout(() => location.reload(), 1500); }; const nap = san.nap(GOC, (k) => { mo.tienDo(k); app.tai = Math.min(99, Math.round(k * 100)); }); app.menu = new Menu(app); veGoc();
  // mở bằng link mời: gõ tên, vào phòng, chờ trong sảnh được ngay, làng tải tiếp phía sau
  const som = !!maTrongLink(); if (som) { document.documentElement.classList.add('som'); mo.anSo = () => app.menu.kieu === 'phong' && app.menu.lap.classList.contains('hien'); moLienKet(); } try { await nap; } catch (e) { return khongChay(e); }
  mo.tienDo(1); app.dien.x = null; await choDu(); app.daNap = true; app.tai = 100; xepMenu(); if (app.phong) { app._xp = ''; app.xepPhong(); }
  if (app.choVan) { const [v] = app.choVan; app.choVan = null; mo.xong(); san.may.sang(gMenu(app.dien), 0, 'menu'); san.batDau(); app.sanSang = true; app.vaoVan(v, true); return; } // chủ phòng đã chia bài trong lúc mình còn tải: vào thẳng ván
  let daXem = null; try { daXem = sessionStorage.getItem('ma-soi-mo'); sessionStorage.setItem('ma-soi-mo', '1'); } catch (e) { /* kho riêng tư */ }
  const it = matchMedia('(prefers-reduced-motion:reduce)').matches, bq = $('#bo-qua'); const p = phimMoDau(san, app.dien, app.am, { ngan: !!daXem || it || !!maTrongLink(), dau: mo, menu: (ms) => { bq.hidden = true; removeEventListener('pointerdown', bo); removeEventListener('keydown', bo); if (!app.dangChoi) nhinMenu(ms); setTimeout(() => app.dangChoi || app.menu.lap.classList.contains('hien') || app.menu.hien(true), ms * 0.45); /* mở bằng link mời thì bảng vào phòng đã hiện sẵn */ app.sanSang = true; if (!som) moLienKet(); } }); const bo = (e) => { app.am.khoi(); if (e?.type === 'keydown' && ['Tab', 'Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) return; p.boQua(); }; if (!som) { bq.hidden = false; setTimeout(() => bq.classList.add('hien'), 1500); } setTimeout(() => { addEventListener('pointerdown', bo); addEventListener('keydown', bo); }, 300); app.boQua = bo;
}
const choDu = () => new Promise((r) => { const f = () => (mo.hien > 0.985 ? r() : setTimeout(f, 40)); f(); });
function khongChay(e) { console.error(e); mo?.xong(); document.body.insertAdjacentHTML('beforeend', '<div style="position:fixed;inset:0;display:grid;place-items:center;text-align:center;padding:28px;z-index:60"><p style="max-width:34ch;font-size:18px">Máy hoặc trình duyệt này chưa mở được cảnh 3D. Bạn thử bật tăng tốc đồ họa, hoặc mở bằng Chrome, Edge, Safari bản mới nhé.</p></div>'); }
/** Mười hai con giáp ngồi đủ quanh lửa ở màn chính; người của mình ngồi đối diện máy quay. */
function xepMenu() { const i = CON.indexOf(app.menu.mat); app.dien.x = null; app.dien.don(); app.san.dan.ng = []; app.san.dan.xep(CON.map((c) => ({ id: c, mat: c })), (i + 5) % 12); for (const n of app.san.dan.ng) { n.nhin([0, 0.6, 0]); n.ngay(); } }
/** Trong phòng chờ: đúng những người đã vào phòng ngồi quanh lửa, ai mới tới thì giơ tay chào. */
app.xepPhong = () => { if (!app.daNap) return; const L = app.phong?.ds || [], k = L.map((q) => q.id + q.mat).join(); if (!L.length || app.dangChoi || k === app._xp) return; const cu = new Set((app._xp0 || []).map((q) => q.id)); app._xp = k; app._xp0 = L; const D = app.san.dan, i = Math.max(0, L.findIndex((q) => q.id === app.phong.toi)); D.ng = []; app.dien.x = null; app.dien.don(); D.xep(L.map((q) => ({ id: q.id, mat: q.mat })), (i + Math.floor(L.length / 2)) % L.length); for (const n of D.ng) { n.nhin([0, 0.6, 0]); n.ngay(); if (!cu.has(n.id)) setTimeout(() => n.lam('gio', 1.8), 350); } };
function nhinMenu(ms = 1600) { app.san.may.sang(gMenu(app.dien), ms, 'menu'); app.san.che = app.menu.che(); }
app.nhinMat = (m) => { if (!app.daNap) return; const co = app.phong && app.san.dan.tim(app.phong.toi); if (co && co.con !== m) { app._xp = ''; const q = app.phong.ds.find((x) => x.id === app.phong.toi); if (q) q.mat = m; app.xepPhong(); } const n = app.san.dan.tim(app.phong ? app.phong.toi : m); if (!n) return; const id = n.id; for (const q of app.san.dan.ng) if (q !== n) q.nhin(n.matDau()); const g = app.dien.gCan(id, { xa: 1.9, cao: 0.98 }); app.san.may.sang(g, 1100, 'mat'); setTimeout(() => { n.nhin(app.san.may.mat0 || [0, 1, 0]); n.lam(['gat', 'gio', 'nhun', 'vo'][(Math.random() * 4) | 0], 1.4); }, 700); app.am.giong(m, 0.9, m); };
app.thoiNhin = () => { if (!app.dangChoi && app.daNap) nhinMenu(1300); };
// màn chính: thỉnh thoảng có người cựa quậy, nhìn nhau
setInterval(() => { if (app.dangChoi || !app.sanSang || document.hidden) return; const L = app.san.dan.ng, n = L[(Math.random() * L.length) | 0]; if (!n || app.san.may.ten === 'mat') return; const q = L[(Math.random() * L.length) | 0]; n.nhin(q === n ? [0, 0.6, 0] : q.matDau()); if (Math.random() < 0.35) n.lam(['gat', 'lac', 'nhun', 'nghi', 'cuoi'][(Math.random() * 5) | 0], 1.6 + Math.random()); if (Math.random() < 0.25) { n.noi(1.8, 0); app.am.giong(n.id, 1.4, n.con); } }, 900);
// ───────── ván
app.roiPhong = () => { const p = app.phong; app.phong = null; app.boLienKet(); app.mic?.dung(); p?.roi?.(); app.choVan = null; if (p && !app.dangChoi && app.daNap) { app._xp = ''; app._xp0 = null; xepMenu(); } };
/** Hết ván trong phòng: mọi người về lại phòng chờ, vẫn ngồi chung. */
app.veSanh = () => { app.choVan = null; if (!app.daNap) return app.menu.moLap('phong'); veNen(); app._xp = ''; app.menu.moLap('phong'); };
function veMenu() { app.van?.dong?.(); app.roiPhong(); veNen(); app.menu.hien(true); }
function veNen() { if (!app.daNap) return; app.van = null; app.dangChoi = false; app.dien.thoiDien(); app.ban?.dong(); $('#ket').classList.remove('hien'); app.am.tich(false); app.am.dem(true); app.san.gio.sang('dem', 1500); app.san.toi('mi', 0, 0.6); app.san.toi('xam', 0, 0.6); xepMenu(); nhinMenu(0); veGoc(); }
function taoBan() { if (app.ban) return app.ban; const b = (app.ban = new BanChoi({ gui: (a) => app.van?.lam(a), noi: (k, c) => app.van?.noi(k, c), dien: app.dien, san: app.san, am: app.am, chu: app.chu })); b.layMic = () => app.mic; b.moSo = (v) => app.menu.moSo(v); b.xongVan = (e) => hienKet(e); addEventListener('resize', () => app.dangChoi && b._che()); return b; }
/** Vào bàn: x là phần nhìn thấy đầu tiên. */
app.vaoVan = (van, giua = false) => { if (!app.daNap) { const moi = !app.choVan; app.choVan = [van]; if (moi) app.menu.veLap(); return; } if (!app.sanSang) app.boQua?.(); app.van = van; app.dangChoi = true; app.menu.hien(false); app.menu.lap.classList.remove('hien'); app.menu.cm.classList.remove('hien'); $('#ket').classList.remove('hien'); veGoc(); const b = taoBan(), x = van.xem(0); app.dien.x = null; b.mo(x); app.dien.vao(x); app.dien.ui = b._uiDien(); if (giua) { b.ke(x); b.x = null; app.dien.sb = x.sb; } app.nhip(); };
/** Ván chung không chờ ai: rời tab một lúc rồi quay lại thì vào thẳng cảnh hiện tại, không diễn bù. */
let lucAn = 0; document.addEventListener('visibilitychange', () => { if (document.hidden) lucAn = performance.now(); else if (app.phong && app.van && app.dangChoi && performance.now() - lucAn > 4000 && app.ban?.x?.buoc !== 'het') app.vaoVan(app.van, true); });
app.veMic = () => { if (app.dangChoi) app.ban?.x && app.ban._veGo(); else app.menu.veLap(); };
app.dangNoi = (id, muc) => { if (app.dangChoi) return app.dien.giong(id, muc); if (app.daNap) app.san.dan.tim(id)?.noi(0.7, 0); const e = $(`.ghe [data-id="${CSS.escape(id)}"]`, app.menu.lap); if (e) { e.classList.add('noi'); clearTimeout(e._t); e._t = setTimeout(() => e.classList.remove('noi'), 500); } };
async function ganMic() { const { TiengNoi } = await import('./mang/tieng-noi.js'); if (!TiengNoi.duoc(app.phong)) return; app.mic ||= new TiengNoi(app); app.mic.gan(app.phong); app.veMic(); }
app.nhip = () => { const v = app.van; if (!v) return; v.nhip?.(); const x = v.xem(app.dien.sb); if (!x) return; app.dien.nhan(x); app.ban.nhan(x); };
setInterval(() => app.van && app.nhip(), 120);
app.batDau = () => { if (app.phong) return app.phong.batDau(); const m = app.menu; const dung = CON.indexOf(m.mat), khac = [...Array(12).keys()].filter((i) => i !== dung).sort(() => Math.random() - 0.5).slice(0, m.n - 1), nguoi = [{ id: 'toi', ten: m.tenDung, mat: dung, may: false }, ...khac.map((i) => ({ id: GIAP[i].ma + '_m', ten: GIAP[i].ten, mat: i, may: true }))].sort(() => Math.random() - 0.5); app.vaoVan(new VanMay({ nguoi, bo: m.bo, tuy: { gio: TOC[m.toc] } })); };
/** Ván chạy ngay trên máy này. */
class VanMay {
  constructor(o) { this.o = o; this.b = new Ban(o); this.toc = 1; this.t0 = performance.now(); this.g0 = 1000; this.b.batDau(this.gio); }
  get gio() { return this.g0 + (performance.now() - this.t0) * this.toc; }
  datToc(k) { this.g0 = this.gio; this.t0 = performance.now(); this.toc = k; }
  nhip() { if (document.hidden) { this.datToc(this.toc); return; } this.b.nhip(this.gio); }
  xem(tu) { return chuyenXem(this.b.g.xem('toi', tu), this.gio, this.toc); }
  lam(a) { const ok = this.b.lam('toi', a); setTimeout(app.nhip, 0); return ok; }
  noi(k, c) { const ok = this.b.noi('toi', k, c); setTimeout(app.nhip, 0); return ok; }
  dong() {}
}
app.VanMay = VanMay;
// ───────── kết ván
const THANG = { lang: ['Làng thắng', 'Không còn con sói nào'], soi: ['Sói thắng', 'Bầy sói đã nuốt trọn ngôi làng'], yeu: ['Đôi tình nhân thắng', 'Cuối cùng chỉ còn lại họ'], hoa: ['Không ai còn sống', 'Lửa tàn, sân vắng'], soitrang: ['Sói Trắng thắng', 'Kẻ cuối cùng còn đứng'], satthu: ['Sát Thủ thắng', 'Không còn ai để giết'], phonghoa: ['Kẻ Phóng Hỏa thắng', 'Ngôi làng chỉ còn tro'] };
function hienKet(e) {
  const x = app.ban.x, k = $('#ket'), [a, b] = THANG[e.phe] || ['Kết thúc', ''], toi = e.ids.includes(x.toi); const chu = app.phong && !app.phong.chu; k.innerHTML = `<h2>${a}</h2><p style="margin:10px 0 0;font-size:18px;font-weight:500">${toi ? 'Bạn thắng' : 'Bạn thua'}. ${b}.</p><div class="ds">${x.nguoi.map((n) => `<div class="p-${phe(n.vai)}${e.ids.includes(n.id) ? ' thang' : ''}${n.song ? '' : ' mat'}">${oVai(n.vai)}<img src="${anhMat(n.mat)}" alt="">${an(n.ten)}<small>${tenVai(n.vai)}</small></div>`).join('')}</div><div class="nuts" style="display:flex;gap:10px"><button type="button" class="nut" data-v="ve">Về màn chính</button>${chu ? '<span class="cho-chu">Chờ chủ phòng mở ván mới</span>' : '<button type="button" class="nut chinh" data-v="lai">Chơi ván nữa</button>'}</div>`; k.classList.add('hien'); $('#van').classList.add('tan'); app.san.che = {}; document.documentElement.style.setProperty('--phu', '0px'); $('.viec').hidden = true; app.chu.tat(); k.onclick = (q) => { const v = q.target.closest('[data-v]')?.dataset.v; if (v === 've') veMenu(); if (v === 'lai') { k.classList.remove('hien'); app.ban.dong(); app.phong ? app.phong.vanNua() : app.batDau(); } }; void VAI;
}
app.hienKet = hienKet; app.veMenu = veMenu;
// ───────── phòng chơi chung
app.taoPhong = async () => { const { PhongChu } = await import('./mang/phong.js'); app.menu.loi = ''; try { app.phong = new PhongChu(app); app.menu.moLap('phong'); await app.phong.mo(); datLienKet(); app.menu.veLap(); ganMic(); } catch (e) { console.error(e); app.phong = null; app.menu.hien(true); app.chu.thongBao(e.message || 'Chưa mở được phòng, bạn thử lại nhé.', 5000); } };
app.vaoPhong = async (ma) => { const { PhongKhach } = await import('./mang/phong.js'); app.menu.baoLoi('Đang vào phòng…'); try { const p = await new PhongKhach(app, ma).vao(11000, 5200); if (!app.dangChoi && (app.menu.kieu !== 'vao' || !app.menu.lap.classList.contains('hien'))) { p.roi(); return; } /* đóng bảng trong lúc đang nối thì thôi */ app.phong = p; app.menu.loi = app.menu.maMoi = ''; datLienKet(); if (!app.dangChoi) app.menu.moLap('phong'); if (p.chu && p.ky === 1) app.chu.thongBao('Bạn tới đầu tiên, chờ mọi người vào nhé', 3600); ganMic(); } catch (e) { app.phong = null; app.menu.baoLoi(e.message || 'Chưa vào được phòng.'); } };
app.doiMinh = () => app.phong?.doiMinh?.();
/** Mã phòng nằm trong đường dẫn đang mở, nếu có. */
function maTrongLink() { const m = new URLSearchParams(location.search).get('phong') || new URLSearchParams(location.hash.slice(1)).get('phong'); return /^[a-z0-9]{5}$/i.test(m || '') ? m.toUpperCase() : ''; }
async function moLienKet() { const m = maTrongLink(); let cu = ''; try { cu = JSON.parse(sessionStorage.getItem('ma-soi-phong'))?.ma || ''; } catch (e) { /* kho riêng tư */ } if ((!m || cu === m) && (await vaoLai())) return; if (!m) return; app.menu.maMoi = m; app.menu.moLap('vao'); if (app.menu.ten) app.vaoPhong(m); }
/** Đang ở trong phòng thì địa chỉ trang chính là link mời: chép ở thanh địa chỉ hay bấm chia sẻ của trình duyệt đều đúng. */
const doiDuong = (ma) => { const q = new URLSearchParams(location.search); if (ma) q.set('phong', ma); else if (!maTrongLink()) return; else q.delete('phong'); try { history.replaceState(null, '', location.pathname + (q.size ?? [...q].length ? '?' + q : '')); } catch (e) { /* trang nằm trong khung */ } };
const datLienKet = () => { if (app.phong && app.phong.duong?.ten !== 'trang') doiDuong(app.phong.ma); };
app.boLienKet = () => doiDuong('');
addEventListener('hashchange', () => { if (app.sanSang && !app.dangChoi && !app.phong && maTrongLink()) moLienKet(); });
/** Đang chơi hoặc đang chờ trong phòng thì đừng để điện thoại tự tắt màn hình: tắt là rớt khỏi phòng. */
let den = null; const giuDen = async () => { const can = (app.phong || app.dangChoi) && !document.hidden; if (!can) { if (den && !app.phong && !app.dangChoi) { den.release().catch(() => 0); den = null; } return; } if (den || !navigator.wakeLock) return; try { den = await navigator.wakeLock.request('screen'); den.addEventListener('release', () => { den = null; }); } catch (e) { den = null; } };
setInterval(giuDen, 4000); document.addEventListener('visibilitychange', giuDen);
/** Lỡ tải lại trang khi đang trong phòng: tự vào lại đúng ghế. */
async function vaoLai() { try { if (!sessionStorage.getItem('ma-soi-phong')) return false; } catch (e) { return false; } app.chu.thongBao('Đang vào lại phòng…', 5000); try { const { phongCu } = await import('./mang/phong.js'), p = await phongCu(app); if (!p) return false; app.phong = p; datLienKet(); if (p.chu && p.van && !app.dangChoi) app.vaoVan(p.van, true); else if (!app.dangChoi) app.menu.moLap('phong'); ganMic(); return true; } catch (e) { if (!maTrongLink()) app.chu.thongBao(e.message || 'Phòng cũ không còn nữa.', 4000); return false; } }
// ───────── chạm, kéo trên cảnh 3D
const cv = $('#canh'); let nhan = null; const ngon = new Map();
const an_ = (e, id = null) => { app.am.khoi(); if (!app.sanSang) return; cv.setPointerCapture(e.pointerId); ngon.set(e.pointerId, [e.clientX, e.clientY]); if (ngon.size === 1) { nhan = { x: e.clientX, y: e.clientY, px: e.clientX, py: e.clientY, t: e.timeStamp, k: [...app.san.may.keo], di: 0, id }; app.san.may.dauV = [0, 0]; } else { nhan = null; const [a, b] = [...ngon.values()]; app._chum = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), p: app.san.may.phong }; } };
cv.addEventListener('pointerdown', (e) => an_(e));
// bảng tên và mặt nạ ở mép nằm đè lên cảnh: đặt tay lên đó vẫn kéo được để ngó quanh, còn chạm rồi nhả thì là chọn người đó
for (const q of ['#nhan', '#van']) $(q).addEventListener('pointerdown', (e) => { const n = e.target.closest('[data-ng]'); if (n && app.dangChoi && app.san?.may.nhat && (q === '#nhan' || !app.ban.doc)) an_(e, n.dataset.ng); });
cv.addEventListener('pointermove', (e) => { if (!app.san) return; if (ngon.has(e.pointerId)) ngon.set(e.pointerId, [e.clientX, e.clientY]); if (ngon.size === 2 && app._chum) { const [a, b] = [...ngon.values()]; app.san.may.phong = Math.min(1.8, Math.max(0.8, app._chum.p * Math.hypot(a[0] - b[0], a[1] - b[1]) / app._chum.d)); return; } if (!nhan) { if (e.pointerType === 'mouse') cv.style.cursor = app.dangChoi && app.ban?.dangChon && app.san.chon(e.clientX, e.clientY) ? 'pointer' : app.sanSang && !app.dangChoi && app.san.chon(e.clientX, e.clientY) ? 'pointer' : app.san.may.nhat ? 'grab' : ''; return; } const dx = e.clientX - nhan.x, dy = e.clientY - nhan.y; nhan.di = Math.max(nhan.di, Math.hypot(dx, dy)); if (nhan.di > 8) { const m = app.san.may; m.dangKeo = true; if (m.nhat) { cv.style.cursor = 'grabbing'; const k = 1.35 / (m.kf * cv.clientHeight), s = Math.max(0.004, (e.timeStamp - nhan.t) / 1000); m.quayDau(-(e.clientX - nhan.px) * k, (e.clientY - nhan.py) * k, s); nhan.px = e.clientX; nhan.py = e.clientY; nhan.t = e.timeStamp; return; } m.keo[0] = nhan.k[0] - dx * 0.0052; m.keo[1] = Math.min(0.9, Math.max(-0.5, nhan.k[1] + dy * 0.0036)); } });
const tha = (e) => { ngon.delete(e.pointerId); if (ngon.size < 2) app._chum = null; if (!nhan) return; const m = app.san.may; if (nhan.di <= 8 && e.type === 'pointerup') { const n = nhan.id ? { id: nhan.id } : app.san.chon(e.clientX, e.clientY); if (nhan.id) app.ban.chamLuc = performance.now(); if (!n && app.dangChoi) app.ban.chamSan(e.clientX, e.clientY); if (n) { if (app.dangChoi) app.ban.cham(n.id); else if (!app.menu.lap.classList.contains('hien')) { if (!app.menu.cm.classList.contains('hien')) app.menu.moMat(); app.menu.datMat(n.id); } } } if (m.nhat && nhan.di > 8) { m.tuNhin = performance.now(); if (e.timeStamp - nhan.t > 90) m.dauV = [0, 0]; } m.dangKeo = false; m.giuKeo = 2.6; nhan = null; };
cv.addEventListener('pointerup', tha); cv.addEventListener('pointercancel', tha); cv.addEventListener('wheel', (e) => { if (!app.san) return; const m = app.san.may; m.phong = Math.min(1.8, Math.max(0.8, m.phong * (1 - e.deltaY * 0.0012))); }, { passive: true });
/** Phím mũi tên: ngó sang hai bên, ngửa lên, cúi xuống. */
addEventListener('keydown', (e) => { const m = app.san?.may, d = { ArrowLeft: [-0.42, 0], ArrowRight: [0.42, 0], ArrowUp: [0, 0.18], ArrowDown: [0, -0.18] }[e.key]; if (!d || !m?.nhat || !app.dangChoi || e.target.closest?.('input, [role=tablist], .so')) return; e.preventDefault(); m.tuNhin = performance.now(); const a = m.ngo ? m.ngo.b : m.dau; m.ngoanh(a[0] + d[0], a[1] + d[1], 0.42); });
/** Đang ẩn chat thì phím Enter mở ra để gõ luôn. */
addEventListener('keydown', (e) => { if (e.key !== 'Enter' || !app.dangChoi || !app.ban?.anChat || ![document.body, $('#canh')].includes(document.activeElement)) return; e.preventDefault(); app.ban.anHienChat(false, true); });
addEventListener('keydown', (e) => { if (e.key !== 'Escape') return; if (app.menu?.so.classList.contains('hien')) app.menu.dongSo(); else if ($('#chia').dataset.kieu === 'xem') app.ban._dongChia(); else if (app.menu?.cm.classList.contains('hien')) app.menu.dongMat(); else if (app.menu?.lap.classList.contains('hien')) app.menu.dongLap(); });
addEventListener('resize', () => { if (!app.dangChoi && app.menu && app.san && !app.menu.cm.classList.contains('hien')) app.san.che = app.menu.che(); }); void luu; void $$;
batDau();
