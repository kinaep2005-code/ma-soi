// Phần dùng chung giữa ván trên máy và ván qua mạng.
import { GIAP } from '../may/giap.js';
/** Buổi bỏ phiếu xử tội: vừa nói vừa bỏ phiếu. Đủ phiếu thì rút còn mười giây. */
export const TOC = { nhanh: { bophieu: 80, bautruong: 25 }, vua: { bophieu: 150, bautruong: 40 }, cham: { bophieu: 240, bautruong: 60 } };
/** Đổi số thứ tự mặt nạ ra tên con giáp và kèm thời gian còn lại, để máy nào cũng hiển thị đúng. */
export function chuyenXem(x, gio, toc = 1) { x.nguoi = x.nguoi.map((n) => ({ ...n, mat: GIAP[n.mat]?.ma || n.mat })); x.con = x.het ? Math.max(0, x.het - gio) : 0; x.tong = Math.max(1, x.het - (x.tu || x.moc)); x.luc = performance.now(); x.toc = toc; return x; }
