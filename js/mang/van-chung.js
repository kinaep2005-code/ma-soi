// Phần dùng chung giữa ván trên máy và ván qua mạng.
import { GIAP } from '../may/giap.js';
export const TOC = { nhanh: { banluan: 55, bophieu: 28, bautruong: 22 }, vua: { banluan: 100, bophieu: 38, bautruong: 30 }, cham: { banluan: 180, bophieu: 60, bautruong: 45 } };
/** Đổi số thứ tự mặt nạ ra tên con giáp và kèm thời gian còn lại, để máy nào cũng hiển thị đúng. */
export function chuyenXem(x, gio, toc = 1) { x.nguoi = x.nguoi.map((n) => ({ ...n, mat: GIAP[n.mat]?.ma || n.mat })); x.con = x.het ? Math.max(0, x.het - gio) : 0; x.tong = Math.max(1, x.het - x.moc); x.luc = performance.now(); x.toc = toc; return x; }
