// Những mảnh giao diện dùng chung: nút, biểu tượng, lá bài, chữ lớn, thông báo.
import { bieuTuong } from './bieu-tuong.js';
import { VAI, PHE } from '../luat/vai.js';
export const $ = (s, g = document) => g.querySelector(s), $$ = (s, g = document) => [...g.querySelectorAll(s)];
export const tao = (the, lop = '', trong = '') => { const e = document.createElement(the); if (lop) e.className = lop; if (trong) e.innerHTML = trong; return e; };
export const an = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const D = { mat: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="3"/>', lua: '<path d="M12 21c-3.900 0-6.500-2.500-6.500-6 0-2.800 1.700-4.400 3-6.200C9.700 7.100 10.300 5.300 10 3c2.600 1 4.300 3 4.700 5.600.6-.5 1-1.200 1.200-2 1.700 1.800 2.600 4.400 2.600 7.400 0 4.200-2.600 7-6.500 7z"/><path d="M12 21c-1.700 0-2.900-1.200-2.900-2.900 0-1.900 1.500-2.800 2.400-4.600 1.900 1.200 3.400 2.600 3.400 4.600 0 1.700-1.200 2.900-2.900 2.900z"/>', so: '<path d="M5 4.500h10a3 3 0 0 1 3 3V20H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h10M9 8.500h5"/>', cam: '<path d="M3 8.500h3.500L8 6h8l1.500 2.500H21V19H3z"/><circle cx="12" cy="13.200" r="3.600"/>', loa: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11"/>', im: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5"/>', thoat: '<path d="M14 4.500H6v15h8M10.500 12H21M17.500 8.500 21 12l-3.500 3.500"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', gui: '<path d="M4.500 12h14M12.500 6l6 6-6 6"/>', mic: '<path d="M12 3.500a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0v-5a3 3 0 0 1 3-3zM5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/>', chep: '<path d="M9 9h10v11H9zM5 15V4h10"/>', chat: '<path d="M5.500 5h13A2 2 0 0 1 20.500 7v8a2 2 0 0 1-2 2h-6.300L8 20.500V17H5.500a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"/><path d="M8 9.700h8M8 12.700h5"/>', thu: '<path d="M9 5.500 15.500 12 9 18.500"/>', tua: '<path d="M4 6l7 6-7 6zM12.500 6l7 6-7 6z"/>', may: '<path d="M6 9h12v9H6zM12 9V5M9.500 13v1.500M14.500 13v1.500"/>' };
export const hinh = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${D[k]}</svg>`;
export const tron = (k, ten, them = '') => `<button class="tron" type="button" aria-label="${ten}" title="${ten}" ${them}>${hinh(k)}</button>`;
export const phe = (v) => (v === 'truong' ? 'truong' : VAI[v]?.phe || 'lang'), tenVai = (v) => (v === 'truong' ? 'Trưởng Làng' : VAI[v]?.ten || '');
export const oVai = (v) => `<span class="o-vai p-${phe(v)}">${bieuTuong(v)}</span>`;
export const TEN_PHE = { lang: 'Phe Làng', soi: 'Phe Sói', rieng: 'Chơi một mình', truong: 'Chức của làng' };
/** Lá bài hai mặt. up: đang úp. */
export const laBai = (v, up = false, nut = false) => `<${nut ? 'button type="button"' : 'div'} class="la p-${phe(v)}${up ? ' up' : ''}" data-vai="${v}"><i><span class="t">${bieuTuong(v)}<b>${tenVai(v)}</b><em>${TEN_PHE[phe(v)]}</em></span><span class="s">${bieuTuong('soi')}</span></i></${nut ? 'button' : 'div'}>`;
export const anhMat = (m) => `${self.GOC || ''}assets/mat/${m}.webp`;
/** Chữ lớn giữa màn hình, phán quyết, tin riêng, lời kể lúc nhắm mắt. */
export class Chu {
  constructor() { this.g = $('#chu'); this.g.innerHTML = '<div class="to" role="status"></div><div class="phan"></div>'; this.to = $('.to', this.g); this.phan = $('.phan', this.g); this.dem = $('#dem'); this.rieng = $('#rieng'); this.tb = $('#thongbao'); this.h = {}; }
  _hen(k, e, ms) { clearTimeout(this.h[k]); e.classList.add('hien'); this.h[k] = setTimeout(() => e.classList.remove('hien'), ms); }
  tieuDe(t, s = '', ms = 2600, k = '') { const m = { dem: '#6f9bff', rang: '#ffc48a', soi: '#ff4a2a', chet: '#ff5a3c', truong: '#ffc04a', ngay: '#ffd890', chieu: '#ff8a3a' }[k] || '#ff9a3a'; this.to.style.setProperty('--mc', m); this.to.innerHTML = `<b>${an(t)}</b>${s ? `<span>${an(s)}</span>` : ''}`; this._hen('to', this.to, ms); }
  phanQuyet(html, vai, ms = 5000) { this.to.classList.remove('hien'); this.phan.innerHTML = laBai(vai, true) + `<p role="status">${html}</p>`; this._hen('phan', this.phan, ms); setTimeout(() => $('.la', this.phan)?.classList.remove('up'), 420); }
  riengTin(html, vai, ms = 5200) { this.rieng.innerHTML = (vai ? oVai(vai) : '') + `<span>${html}</span>`; this._hen('rieng', this.rieng, ms); }
  keDem(t) { this.dem.innerHTML = `<p>${an(t)}</p>`; }
  thongBao(t, ms = 2600) { this.tb.textContent = t; this._hen('tb', this.tb, ms); }
  tat() { for (const e of [this.to, this.phan, this.rieng, this.dem]) e.classList.remove('hien'); }
}
export { PHE, VAI };
