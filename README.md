# Ma Sói

Trò chơi Ma Sói 3D chạy thẳng trên trình duyệt, cho máy tính và điện thoại. Sân đình làng Việt trong đêm, mười hai người đeo mặt nạ con giáp ngồi quanh đống lửa, 24 vai theo luật Ma Sói kiểu mới. Người chơi ngồi trong vòng và nhìn bằng mắt của chính mình. Chơi một mình với máy, hoặc mở phòng rồi gửi link cho bạn bè.

**Chơi ngay: https://kinaep2005-code.github.io/ma-soi/**

Trang này chạy bằng GitHub Pages từ nhánh `main`, đẩy bản mới lên là một hai phút sau link tự đổi theo.

## Mở trang

Trang tĩnh, không cần cài hay đóng gói. Cần một máy chủ tệp vì trình duyệt không nạp mô-đun từ `file://`:

```bash
node cong-cu/may-chu.cjs 8080
```

Rồi mở http://127.0.0.1:8080/. Đưa lên GitHub Pages hay máy chủ tĩnh nào cũng chạy nguyên như vậy. Phòng chơi chung và mic cần trang chạy bằng https.

## Rủ bạn vào chơi

1. Chủ phòng bấm **Tạo phòng**, rồi **Chép link mời** (trên điện thoại là **Gửi link mời**, mở thẳng bảng chia sẻ của máy).
2. Bạn bè mở link, gõ tên rồi bấm **Vào**. Ai không có link thì bấm **Vào phòng** và gõ mã 5 ký tự.
3. Đủ mặt thì chủ phòng bấm **Chia bài**. Ghế trống có máy ngồi thay, tối đa 12 người.

Link chính là phòng: người tạo phòng đang ở ứng dụng khác hay đã lỡ đóng trang thì bạn bè vẫn vào được và gặp nhau, ai tới trước giữ phòng hộ. Chủ phòng quay lại trang, hoặc mở lại đúng link đó, là cầm lại phòng. Đang ở trong phòng thì địa chỉ trên thanh trình duyệt cũng là link mời.

Mở bằng link mời thì bảng vào phòng hiện ngay, gõ tên và ngồi chờ trong sảnh được luôn, cảnh 3D (chừng 12 MB) tải tiếp phía sau. Cả phòng thấy ai còn đang tải; chủ phòng lỡ chia bài sớm thì người đó tải xong là vào thẳng ván. Mạng đứt giữa tệp thì tự tải lại.

Ảnh hiện ra khi dán link vào Zalo hay Messenger là `assets/anh-moi.jpg`, tên và câu giới thiệu nằm ở các thẻ `og:` trong `index.html`. Đổi địa chỉ trang thì sửa luôn địa chỉ trong các thẻ đó.

## Góc nhìn

Vào ván là ngồi ngay tại chỗ của mình, thấy hai bàn tay mình và cả làng quanh đống lửa.

- Kéo chuột, kéo ngón tay hoặc bấm phím mũi tên để ngó quanh. Có chuyện thì đầu tự ngoảnh sang rồi nhìn lại vào giữa; đang tự ngó chỗ khác thì những chuyện nhỏ không kéo về.
- Người ngồi ngoài tầm mắt hiện thành mặt nạ ở hai mép màn hình, chạm vào là chọn họ và quay sang nhìn.
- Nút máy ảnh ở góc trên đổi sang nhìn toàn cảnh, bấm lần nữa thì về lại mắt mình.
- Chết thì mắt nhắm lại, hồn rời khỏi xác rồi bay lên xem tiếp cả ván.

## Các vai

| Phe | Vai |
|---|---|
| Làng | Dân Làng, Tiên Tri, Phù Thủy, Kẻ Độc Tài, Bảo Vệ, Người Dắt Chó, Thần Tình Yêu, Kẻ Sai Quạ, Thợ Săn, Thầy Gọi Hồn, Bà Đồng, Cô Bé Hé Mắt, Kẻ Đặt Bom, Kẻ Trộm |
| Sói | Ma Sói, Sói Đen, Sói Sương Mù, Sói Gây Mê |
| Chơi một mình | Sói Trắng, Sát Thủ, Kẻ Phóng Hỏa, Thiên Thần, Kẻ Thao Túng, Ninja |

Trưởng Làng do cả làng bầu, phiếu tính 1,5 và được ngồi trên bục sơn son thếp vàng. Luật từng vai nằm trong Sổ vai của trò chơi và ở `js/luat/vai.js`.

## Một ngày một đêm

- Đêm: từng vai được gọi dậy theo thứ tự, thẻ của vai đó nổi lên từ hàng thẻ ở dưới. Kẻ Trộm, Thần Tình Yêu, đôi tình nhân (ba lượt này chỉ có ở đêm đầu), Bảo Vệ, Tiên Tri, Thầy Gọi Hồn, Bà Đồng, Sói Gây Mê, bầy sói, Sói Đen, Sói Trắng, Sát Thủ, Kẻ Phóng Hỏa, Phù Thủy, Kẻ Đặt Bom, Kẻ Sai Quạ, Kẻ Độc Tài. Vai nào có trong bộ bài thì luôn được gọi, kể cả khi người giữ đã chết hay lá đó nằm dư, để không ai đoán ra.
- Mỗi vai có 20 giây ban đêm, làm xong sớm thì ngủ lại ngay để vai sau dậy. Bầy sói cùng chỉ một người thì hơn một giây sau là chốt và đi ngủ; sói máy luôn chỉ theo người chơi trong bầy.
- Ngày: báo tin đêm qua, bầu Trưởng Làng nếu chưa có, rồi vừa bàn vừa bỏ phiếu. Đủ phiếu thì còn mười giây để đổi ý. Trưởng Làng chết thì có mười giây trao chức cho người mình chọn; không kịp chọn thì làng bầu lại. Chạm vào đống lửa, hoặc chạm lại người đang chọn, là phiếu trắng.
- Người chết không bị lộ vai cho tới khi hết ván, chính người đã chết cũng không thấy vai của ai.
- Khung chat: Dân làng cho mọi người, Sói cho bầy sói, Tình nhân cho đôi được se duyên. Người đã chết và Thầy Gọi Hồn có thêm khung Cõi âm. Nút mũi tên ở góc khung chat để ẩn nó đi cho cảnh rộng ra; nút tròn ở góc dưới đếm tin chưa đọc, bấm vào hoặc nhấn Enter là mở lại.

## Muốn đổi gì thì sửa ở đâu

| Muốn đổi | Tệp |
|---|---|
| Tên, luật, bộ vai gợi ý theo số người | `js/luat/vai.js` |
| Thứ tự gọi ban đêm | `THU_TU` trong `js/luat/van.js` |
| Phiếu của Trưởng Làng, phiếu của con quạ | `PHIEU_TRUONG`, `PHIEU_QUA` trong `js/luat/van.js` |
| Bầy sói chỉ xong thì bao lâu sau đi ngủ | `CHOT_BAY`, `CHOT_LECH` trong `js/luat/van.js` |
| Thời gian từng bước, mỗi vai ban đêm bao nhiêu giây | `GIO` trong `js/luat/van.js` (`vai` là chung cho mọi vai); ba mức Nhanh, Vừa, Lâu ở `js/mang/van-chung.js` |
| Câu nói và tính nết của máy | `js/may/loi.js`, `js/may/giap.js`, `js/may/nao.js` |
| Biểu tượng trên lá bài | `js/gd/bieu-tuong.js` |
| Tầm mắt, độ rộng khung nhìn ở góc nhìn thứ nhất | `gMinh` trong `js/ve/dien.js` |
| Cổ quay, cúi, ngửa được bao nhiêu | `QUAY`, `CUI`, `NGUA` trong `js/ve/may-quay.js` |
| Máy chủ trung chuyển cho phòng chơi | `MAY_CHU` trong `js/mang/duong.js` |

## Cấu trúc

| Thư mục | Việc |
|---|---|
| `js/luat/` | lõi luật: một ván là dữ liệu thuần, mỗi người chỉ được xem phần của mình qua `xem(id)` |
| `js/may/` | máy chơi cùng: hiểu câu tiếng Việt, suy luận, nói chuyện; `ban.js` là chủ bàn |
| `js/mang/` | phòng chơi chung: đường truyền, mã hóa, đổi chủ phòng, nói bằng giọng |
| `js/ve/` | vẽ bằng WebGL2, không dùng thư viện ngoài; `dien.js` là đạo diễn, biến chuyện trong ván thành cảnh |
| `js/gd/` | màn mở đầu, sảnh, bàn chơi, sổ vai |
| `js/am/` | âm thanh tổng hợp, không có tệp tiếng nào |
| `js/bung.js` | giải nén bằng tay cho trình duyệt cũ không có sẵn |
| `dung-hinh-3d/` | mã Blender dựng làng, người, mặt nạ, sói, đồ vật, nướng ánh sáng |
| `cong-cu/` | máy chủ thử và các bài kiểm tra |

## Phòng chơi chung

Máy của chủ phòng giữ ván và gửi cho từng người đúng phần họ được biết, khóa riêng bằng khóa của người đó. Chủ phòng rời đi thì người kế tiếp cầm ván; ai mất mạng thì máy chơi hộ, quay lại là lấy lại ghế. Điện thoại đóng băng trang khi chuyển sang ứng dụng khác, nên trang vừa hiện lại là nối mới ngay; trong lúc ở phòng hay đang chơi thì màn hình được giữ sáng.

- Mở trong Claude: đi qua khả năng `room` của trang, chỉ người đã đăng nhập và được mời mới vào được. Ở đây chưa bật mic.
- Đặt ở web riêng: đi qua ba máy chủ MQTT công cộng (EMQX, HiveMQ, Eclipse) cùng một lúc, mọi gói đều mã hóa trước khi rời máy. Gói gửi đi khắp nơi rồi bỏ bản trùng, nên một hai máy chủ hỏng giữa ván thì phòng vẫn sống, cái nào sống lại thì tự nối lại. Đây là máy chủ dùng thử chung của họ, chỉ hợp để chơi vui; mở cho đông người thì nên thay bằng máy chủ của mình.
- Nói bằng giọng nối thẳng giữa các máy (WebRTC), nên những người cùng phòng có thể thấy địa chỉ mạng của nhau. Hai mạng quá kín có thể không nối được tiếng, khi đó vẫn chat chữ bình thường.

## Kiểm tra

```bash
node cong-cu/kt-luat.mjs 300
```

```bash
node cong-cu/kt-may.mjs 120
```

```bash
node cong-cu/kt-mang.mjs
```

```bash
node cong-cu/kt-nhip.mjs
```

```bash
node cong-cu/kt-bung.mjs
```

```bash
node cong-cu/kt-tep.mjs
```

```bash
node cong-cu/kt-duong.mjs
```

`kt-duong.mjs` dựng mấy máy chủ trung chuyển nhỏ ngay trên máy rồi cho chúng chết và sống lại giữa chừng; thêm `THAT=1` ở trước để thử với máy chủ thật. `kt-moi.cjs` mở hai trình duyệt, bấm đúng cảnh rủ bạn bằng link từ đầu tới lúc chủ phòng thoát; thêm `VANG=1` thì chủ phòng đóng trang ngay sau khi gửi link, `CHAM=1` thì bạn dùng mạng yếu và chủ chia bài khi bạn còn đang tải. `kt-tep.mjs` nhắc khi danh sách tải trước trong `index.html` hay tổng dung lượng ghi trong mã lệch với tệp thật; thêm `sua` ở cuối để nó tự sửa.

`kt-trang.cjs` mở trang thật rồi tự chơi trọn ván với đủ 24 vai. Hai bài mở trình duyệt cần gói `playwright` và một máy chủ tệp đang chạy.

## Dựng lại phần 3D

Mỗi tệp trong `dung-hinh-3d/` tự ghi việc của nó ở dòng đầu. Cần Python có gói `bpy` (Blender 5), `numpy`, `scipy`, `Pillow`; đặt `NGUON` là nơi chứa vật liệu tải về, `TAM` là thư mục nháp. Thứ tự: `tai_nguon.py`, `lang.py`, `lat_mat.py`, `nen.py`, `la.py`, `nuong.py`, `goi_lang.py`, `goi_van.py`, `nui.py`, `lua.py`; rồi `dan.py`, `goi_dan.py`, `mat_na.py`, `goi_mn.py`, `chup_mat.py`, `soi.py`, `goi_soi.py`, `do_vat.py`, `buc.py`, `cui.py`; cuối cùng là `do_vat.py goi`.

## Nguồn miễn phí đã dùng

- Vật liệu gạch, vữa, gỗ, rơm, đá, đất, cỏ: [Poly Haven](https://polyhaven.com), giấy phép CC0.
- Dáng người gốc: khối cơ sở của [MakeHuman](http://www.makehumancommunity.org), CC0.
- Phông chữ Be Vietnam Pro và Grenze Gotisch, giấy phép OFL, kèm trong `assets/phong/`.
- Làng, mặt nạ, áo, sói, chó, quạ, đồ vật, lửa, biểu tượng vai và âm thanh do dự án này tự dựng. Trò chơi lấy cảm hứng từ thể loại Ma Sói, không dùng tên, hình hay âm thanh của trò chơi nào khác.
