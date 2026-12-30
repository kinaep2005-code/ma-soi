// Giữ khung hình đều tay lúc cảnh đang chạy. Đo nhịp thật của máy: màn quét nhanh mà theo không kịp thì vẽ cách khung cho đều; máy đuối thì lùi độ nét
// cho mượt ngay rồi leo dần lên mức vừa sức; lùi rồi mà không nhanh hơn thì trả lại vì chỗ nghẽn nằm ở nơi khác.
// Lúc cảnh đứng yên thì không theo nấc này: xem Yen ở cuối tệp.
export class Nhip {
  /** doi(): gọi mỗi khi nấc độ nét thay đổi; nấc 0 là nét nhất, day là nấc nhẹ nhất. */
  constructor(doi, day = 3) {
    Object.assign(this, { doi, day, nac: 0, thu: null, bo: 1, n: 0, q: [], tb: 1000 / 60, du: 0, man: 1000 / 60, last: 0, thoi: false, kip: 0, cho: 1, lau: 6000 });
    this.nghi(2500);
  }
  /** Đang tải ảnh hay chuyển cảnh thì chưa tính là máy yếu. */
  nghi(ms, giu = false) {
    this.tu = Math.max(this.tu || 0, performance.now() + ms);
    if (!giu) this.q.length = 0;
  }
  dat(i) {
    this.nac = i;
    this.doi();
    this.nghi(300);
  }
  /** Gọi mỗi khung của màn hình với mốc thời gian now (ms); dong: cảnh đang chạy, chỉ khung lúc này mới tính vào sức máy. Trả về số giây cần diễn tiếp, 0 là bỏ khung này. */
  tick(now, dong = true) {
    if (dong !== this.dong) {
      this.dong = dong;
      this.nghi(90, true);
    }
    if (++this.n % this.bo) return 0;
    const raw = now - (this.last || now - 1000 / 60);
    this.last = now;
    if (raw > 250 || raw <= 0) {
      this.nghi(800);
      this.du = 0;
      return this.tb / 1000;
    }
    if (now > this.tu && !this.thoi && dong) {
      this.q.push(raw);
      if (this.q.length >= (this.thu ? 40 : 70)) this.xet();
    }
    // chia đều phần lệch cho vài khung sau, để một khung trễ không làm hình nhảy cóc
    this.tb += (Math.min(raw, 50) - this.tb) * 0.1;
    this.du += raw - this.tb;
    const them = this.du * 0.16;
    this.du -= them;
    return Math.max(0.002, (this.tb + them) / 1000);
  }
  xet() {
    const s = this.q.slice().sort((a, b) => a - b),
      tb = s.reduce((a, b) => a + b, 0) / s.length;
    this.q.length = 0;
    this.man = Math.min(this.man, Math.max(6.5, s[Math.floor(s.length * 0.1)] / this.bo));
    // hụt nhịp là khi trung bình chậm hẳn, hoặc cứ mười mấy khung lại trễ một khung (mắt thấy ngay là giật nhẹ)
    const nhip = this.man * this.bo,
      cham = tb > nhip * 1.15 || s.filter((v) => v > nhip * 1.5).length > s.length * 0.07,
      thu = this.thu;
    this.thu = null;
    if (thu?.len) {
      // vừa thử nét lên một nấc: hụt thì lùi lại, lần sau đợi lâu hơn mới thử
      if (cham) {
        this.cho = Math.min(60, this.cho * 3);
        this.dat(thu.nac);
      }
    } else if (thu && tb > thu.tb * 0.95) {
      // lùi hết cỡ mà không nhanh hơn: chỗ nghẽn nằm nơi khác, trả lại độ nét rồi để yên một lúc
      this.dat(thu.nac);
      this.nghi((this.lau = Math.min(120000, this.lau * 2)));
    } else if (cham && this.bo === 1 && this.man < 12) {
      this.bo = 2;
      this.nghi(600);
    } else if (cham) {
      // hụt nhịp: lùi hẳn xuống mức nhẹ nhất cho mượt ngay (chỉ một nấc có khi chưa đủ qua một nhịp quét), rồi leo dần tới mức vừa sức
      this.kip = 0;
      if (this.nac < this.day) {
        this.thu = { tb, nac: this.nac, len: false };
        this.dat(this.day);
      }
    } else if (this.nac > 0 && ++this.kip >= this.cho) {
      this.kip = 0;
      this.thu = { tb, nac: this.nac, len: true };
      this.dat(this.nac - 1);
    }
  }
}

/** Lúc cảnh đứng yên: luôn vẽ ở mức nét nhất, nhưng chỉ vẽ tiếp khi card đồ họa đã xong khung trước và nghỉ đủ, nên máy yếu vẫn có hình đứng thật nét mà không ì. */
export class Yen {
  constructor(gl) {
    Object.assign(this, { gl, dau: null, gui: 0, xong: 0, gia: 0 });
  }
  /** Vừa gửi một khung đi vẽ. */
  danh(now) {
    const { gl } = this;
    this.bo();
    this.dau = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    this.gui = now;
  }
  bo() {
    if (this.dau) this.gl.deleteSync(this.dau);
    this.dau = null;
  }
  /** Card đã rảnh để vẽ khung kế chưa. gia: khung trước tốn chừng bao nhiêu ms. */
  ranh(now) {
    const { gl } = this;
    if (this.dau) {
      if (now - this.gui < 3000 && gl.clientWaitSync(this.dau, 0, 0) === gl.TIMEOUT_EXPIRED) return false;
      this.bo();
      this.xong = now;
      this.gia = now - this.gui;
    }
    return this.gia < 22 || now - this.xong >= Math.min(this.gia, 500);
  }
}
