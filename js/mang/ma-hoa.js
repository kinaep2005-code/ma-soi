// Khóa và mã hóa. Cả phòng dùng chung một đường phát, nên phần riêng của ai (vai, việc ban đêm) được khóa bằng khóa chung giữa chủ phòng và đúng người đó.
import { bungTho, coBung, coNen } from '../bung.js';
const S = () => { if (!self.crypto?.subtle) throw new Error('Trình duyệt chỉ cho mở phòng khi trang chạy bằng https.'); return crypto.subtle; };
const DUNG = new TextEncoder(), GIAI = new TextDecoder();
export const sang64 = (u) => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };
export const tu64 = (t) => Uint8Array.from(atob(t), (c) => c.charCodeAt(0));
export const donNhan = (n = 8) => [...crypto.getRandomValues(new Uint8Array(n))].map((x) => 'abcdefghjkmnpqrstuvwxyz23456789'[x % 31]).join('');
const day = async (u, D) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(D)).arrayBuffer());
const nen = async (t) => { const u = DUNG.encode(t); if (u.length < 90 || !coNen) return [0, u]; const z = await day(u, new CompressionStream('deflate-raw')); return z.length < u.length ? [1, z] : [0, u]; };
const bung = async (k, u) => GIAI.decode(!k ? u : coBung ? await day(u, new DecompressionStream('deflate-raw')) : bungTho(u));
/** Nén rồi khóa một món dữ liệu, ra dãy byte: 12 byte mở đầu + phần đã khóa. */
export async function goiKin(khoa, o) { const [k, z] = await nen(JSON.stringify(o)), b = new Uint8Array(z.length + 1); b[0] = k; b.set(z, 1); const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await S().encrypt({ name: 'AES-GCM', iv }, khoa, b)), r = new Uint8Array(12 + c.length); r.set(iv); r.set(c, 12); return r; }
export async function moKin(khoa, r) { const b = new Uint8Array(await S().decrypt({ name: 'AES-GCM', iv: r.subarray(0, 12) }, khoa, r.subarray(12))); return JSON.parse(await bung(b[0], b.subarray(1))); }
/** Khóa của cả phòng, tính từ mã phòng: giấu tên và lời chào khỏi máy chủ trung chuyển. */
export async function khoaPhong(ma) { const g = await S().importKey('raw', DUNG.encode('ma-soi:' + ma), 'PBKDF2', false, ['deriveBits']), b = new Uint8Array(await S().deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: DUNG.encode('san-dinh-dem-trang'), iterations: 120000 }, g, 384)); return { khoa: await S().importKey('raw', b.subarray(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']), kenh: [...b.subarray(32, 44)].map((x) => x.toString(16).padStart(2, '0')).join('') }; }
const EC = { name: 'ECDH', namedCurve: 'P-256' };
/** Cặp khóa của một người; giữ trong phiên để tải lại trang vẫn là người đó. */
export async function capKhoa(cu) { if (cu) try { return { rieng: await S().importKey('jwk', cu.jwk, EC, false, ['deriveBits']), cong: cu.cong, jwk: cu.jwk }; } catch (e) { /* tạo mới */ } const k = await S().generateKey(EC, true, ['deriveBits']); return { rieng: k.privateKey, cong: sang64(new Uint8Array(await S().exportKey('raw', k.publicKey))), jwk: await S().exportKey('jwk', k.privateKey) }; }
export async function khoaDoi(rieng, cong) { const q = await S().importKey('raw', tu64(cong), EC, false, []), b = await S().deriveBits({ name: 'ECDH', public: q }, rieng, 256); return S().importKey('raw', await S().digest('SHA-256', b), 'AES-GCM', false, ['encrypt', 'decrypt']); }
export async function khoaLe() { const b = crypto.getRandomValues(new Uint8Array(32)); return [sang64(b), await S().importKey('raw', b, 'AES-GCM', false, ['encrypt', 'decrypt'])]; }
export const khoaTu = (t) => S().importKey('raw', tu64(t), 'AES-GCM', false, ['encrypt', 'decrypt']);
