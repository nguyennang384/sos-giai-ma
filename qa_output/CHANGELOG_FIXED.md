# CHANGELOG · SOS Giải Mã

## v4.1 · 30/11/2026
- Bỏ Kho câu kinh điển (danh sách 64 câu). Bộ giải mã vẫn dùng toàn bộ kho câu ở nền.
- Giữ 6 nút chọn nhanh tín hiệu MXH ngay dưới ô nhập.
- Nối Gemini: `api/decode.js` (Vercel serverless), key ở biến môi trường, trả JSON khớp giao diện (đèn, %, dịch 2 giọng, con dấu, 3×3 câu trả lời).
- Dự phòng offline khi không có key, lỗi, hết quota, timeout. Giới hạn tần suất theo IP. Nút bật/tắt Gemini, ghi rõ tin nhắn sẽ gửi tới Google khi bật.
- Test: thêm `api.test.js` (15 ca) và 9 ca E2E cho luồng AI. Tổng: 36 unit + 15 API + 100 E2E pass.

## v4.0 · 29/11/2026 · Viết lại thành app SOS độc lập + QA mobile

### Đã bỏ
- Tab Chấm điểm (form 20 câu), tab Danh mục, toàn bộ engine tính điểm cũ.

### Tính năng mới

**Thanh thiết lập 1 chạm:**
- Giọng văn: Mỏ hỗn / Điềm tĩnh.
- Vai vế: Nam↔Nữ.
- 4 kiểu xưng hô.
- Thái độ dạo này: Nhiệt tình vãi 🔥 / Bình bình 😐 / Lạnh như tiền 🧊.
- Mọi phân tích và câu trả lời tự đảo xưng hô và chỉnh % theo thiết lập.

**Chế độ A, Họ vừa nhắn gì?:**
- Nút "📋 Dán đoạn chat vừa copy" kèm bộ lọc giờ, ngày, nick và "Đã xem".
- Phân loại 7 nhóm tâm lý, thêm Tín hiệu MXH và Cờ đỏ an toàn.
- Câu lạ thì hiện 3 nút sắc thái.

**Kho câu kinh điển:**
- 64 câu cho Nam đọc tin Nữ, 67 câu cho Nữ đọc tin Nam.
- Có câu riêng theo giới, ví dụ "Tối nay qua nhà anh xem phim không?" hay "Đợi anh ổn định sự nghiệp đã".
- 6 tín hiệu MXH: React = Seen cao cấp, không rep vẫn up story, chỉ gửi streak/Reel, Close Friends, luôn xem story đầu, thu hồi tin nhắn.

**Chế độ B, Họ im lặng rồi!:**
- 4 tình huống, mỗi tình huống có lý do kèm %, sự thật, test 48h, 3 tin phá băng không mất giá và điểm dừng.

**Thẻ kết quả:**
- Đèn Xanh/Vàng/Đỏ kèm % mức ưu tiên.
- Dòng "Dịch sang tiếng người" theo giọng văn đang chọn.
- Con dấu đập xuống (scale 2.5→1, nghiêng −12°, rung thẻ 0.2s, rung máy 40ms).
- Nghĩa đen, Sự thật phũ phàng, Bài test 48h.

**Chọn vũ khí đáp trả:**
- Thảo mai thanh lịch 😇, Lầy lội phá băng 🤡, Ngầu đét giữ giá 🧊.
- Mỗi kiểu có 3 biến thể, nút ↻ Đổi câu và nút Copy.

**Thẻ meme 9:16:**
- Bong bóng chat (hoặc thông báo hệ thống cho tín hiệu MXH), dòng dịch cỡ lớn, con dấu.
- Ô tick Đẩy tới đi / Quay xe gấp.
- Bấm vào chữ để tự chế nội dung, đổi được nền sáng/tối.
- Xuất PNG 1080×1920 ra popup "Nhấn giữ 2 giây để lưu", có thêm nút Tải xuống và Chia sẻ.

**🔮 Rút quẻ hôm nay:**
- 20 thông điệp, lật thẻ 3D, mỗi ngày một quẻ, có nút rút lại và copy.

### Sửa lỗi qua QA
Có 11 lỗi, chi tiết ở `QA_AUDIT_REPORT.md`:
- Vùng chạm 44px.
- Con dấu đè chữ.
- Nút ép chữ.
- Header chật.
- Chip bị cắt.
- Đèn ở chế độ tối.
- Header che kết quả.
- Mất tin gõ dở.
- Bấm đúp tạo ảnh.
- Trùng từ khoá "thả tim".
- Giảm chuyển động.

### File đã thay đổi

| File | Thay đổi |
|---|---|
| `src/lib.js` | Mới: kho câu, phân loại, lọc rác chat, thái độ, câu dịch, con dấu, MXH, Mode B, quẻ |
| `src/app.js` | Mới: toàn bộ giao diện và tương tác |
| `src/head.html` | Mới: token màu sáng/tối, layout mobile, thẻ 9:16, animation |
| `src/body.html` | Mới: cấu trúc 1 màn hình |
| `src/build.sh` | Mới: ghép ra 2 bản phát hành |
| `index.html` | Bản Artifact (claude.ai) |
| `github-pages/index.html` | Bản tài liệu đầy đủ cho GitHub Pages |

## Triển khai

1. Sửa trong `src/`, rồi chạy `bash src/build.sh`.
2. Chạy test:
   - `node qa_output/TEST_SUITE_AUTOMATION/unit.test.js`
   - `node qa_output/TEST_SUITE_AUTOMATION/e2e.test.js` (cần Playwright)
3. GitHub Pages:
   - Đưa `github-pages/index.html` lên nhánh `main` (thư mục gốc hoặc `/docs`).
   - Vào Settings → Pages, chọn nhánh đó.
   - Không cần build server.
