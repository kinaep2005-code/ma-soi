# Ma Sói: tài liệu thiết kế

Game ma sói 3D trên web, máy tính và điện thoại. Luật theo thể loại quen thuộc quanh đống lửa (tham khảo các trò ma sói trực tuyến), tên, hình, nhân vật, lời thoại tự làm.

## Bối cảnh
Sân đình một làng Việt đêm trăng: đình làng, cây đa, giếng, cổng làng, lũy tre, nhà tranh, ao nước. Giữa sân là đống lửa. Tối đa 12 người ngồi thành vòng, mỗi người đeo một mặt nạ giấy bồi con giáp:
Tý (chuột), Sửu (trâu), Dần (cọp), Mão (mèo), Thìn (rồng), Tỵ (rắn), Ngọ (ngựa), Mùi (dê), Thân (khỉ), Dậu (gà), Tuất (chó), Hợi (heo).

## Nét riêng về hình
- Bóng của vòng người do lửa hắt lên tường nhà, mái đình; tới lượt sói thì bóng của kẻ là sói hóa thành bóng sói.
- Đống lửa là quan tòa: người bị cả làng kết tội thì lửa bùng lên cuốn đi. Lửa không đổi màu và cả làng không ai biết vai của người đó cho tới khi hết ván.
- Ban đêm mí mắt khép lại, chỉ nghe tiếng; tới lượt mình thì mở mắt.
- Màn bắt đầu: một đốm than bay lên theo phần đã tải, nhóm thành lửa, ánh sáng lan ra lộ dần từng chiếc mặt nạ, máy quay lùi lên thấy cả sân đình, trăng, sói tru.

## Phe và vai (24)
Làng: Dân Làng, Tiên Tri, Phù Thủy, Kẻ Độc Tài, Bảo Vệ, Người Dắt Chó, Thần Tình Yêu, Kẻ Sai Quạ, Thợ Săn, Thầy Gọi Hồn, Bà Đồng, Cô Bé Hé Mắt, Kẻ Đặt Bom, Kẻ Trộm.
Sói: Ma Sói, Sói Đen, Sói Sương Mù, Sói Gây Mê.
Chơi một mình: Sói Trắng, Sát Thủ, Kẻ Phóng Hỏa, Thiên Thần, Kẻ Thao Túng, Ninja.
Chức Trưởng Làng do làng bầu.

## Một vòng
Chia bài. Đêm: từng vai được gọi dậy một lượt theo `THU_TU` trong `js/luat/van.js`, thẻ của vai đó nổi lên; vai có trong bộ bài thì luôn được gọi dù người giữ đã chết, để không lộ.
Ngày: báo người chết, Thợ Săn bắn, trao chức, chó gầm, đảo chính, truyền bom, bầu Trưởng Làng (ngày đầu), vừa bàn vừa bỏ phiếu, hòa phiếu thì Trưởng Làng quyết, lời cuối, lửa phán xét.

## Chữ trên màn hình
Không đè chữ dẫn lên cảnh. Góc trên ghi đang làm gì và còn bao lâu, khung chat ghi lại từng chuyện; bỏ phiếu và cắn thì chạm thẳng vào người, việc cần chốt chỉ hiện nút.
