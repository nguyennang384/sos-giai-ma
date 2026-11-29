# QA AUDIT REPORT · SOS Giải Mã (Mobile Web)

- **Ngày:** 29/11/2026
- **Đối tượng:** `index.html` (bản Artifact) và `github-pages/index.html` (bản hosting tĩnh), mã nguồn tách lớp ở `src/`
- **Nền tảng:** Mobile Web, chạy thuần client (HTML/CSS/JS, không backend, không tài khoản, không API)
- **Thiết bị giả lập:** Chromium mobile (Playwright), viewport 375×812 và 430×932, sáng + tối. Thêm 320×568 (màn nhỏ nhất) và 820×1180 (tablet)

## Tổng kết

| Chỉ số | Kết quả |
|---|---|
| Unit test (`unit.test.js`) | **36/36 pass** |
| E2E test (`e2e.test.js`) | **91/91 pass** |
| Lỗi JS trong suốt các phiên test | 0 |
| Thời gian giải mã 1 tin | ~12 ms (yêu cầu < 100 ms) |
| Ảnh xuất | PNG 1080×1920 (đúng 9:16) |
| Lỗi tìm thấy và đã sửa | 11 |

**Bảng 100 tiêu chí:**

| Trạng thái | Số tiêu chí |
|---|---|
| Pass | 49 |
| Fixed | 10 (11 lỗi, 2 lỗi cùng thuộc TC28) |
| Manual | 5 |
| N/A | 36 |

- **Manual** là tiêu chí cần kiểm trên máy thật, không tự động hoá được.
- **N/A** nhiều vì app không có đăng nhập, API, push, thanh toán hay quyền phần cứng. Ghi thật, không tô điểm.

## Lỗi đã sửa

Định dạng: `[Mã lỗi] → File:dòng → Nguyên nhân → Cách sửa`

- **BUG-01 (TC33) → `src/head.html:39, 51, 122, 180`**
  - Nguyên nhân: chip 38px, nút copy/đổi câu 36px, pill Rút quẻ 36px và nút theme 40px đều dưới mức vùng chạm tối thiểu 44px.
  - Cách sửa: nâng `min-height` lên 44px cho cả 4 loại. Test E2E quét mọi nút hiển thị.
- **BUG-02 (TC28) → `src/head.html:151`**
  - Nguyên nhân: con dấu trên thẻ 9:16 dùng `position:absolute`, nên đè lên dòng "Dịch sang tiếng người" khi câu dài 3 dòng.
  - Cách sửa: đưa con dấu vào luồng flex (`align-self:flex-end`), để nó nằm ở khoảng trống giữa thẻ.
- **BUG-03 (TC28) → `src/head.html:118`**
  - Nguyên nhân: ở 375px, 2 nút "Đổi câu"/"Copy" ép câu trả lời còn khoảng 4 chữ mỗi dòng.
  - Cách sửa: chữ chiếm 100% hàng, nút xuống hàng dưới, căn phải.
- **BUG-04 (TC24) → `src/head.html:36`, `src/body.html:2`**
  - Nguyên nhân: tagline bị ép 3 dòng cạnh nút Rút quẻ, header cao 108px.
  - Cách sửa: tagline xuống một hàng riêng, full width.
- **BUG-05 (TC24) → `src/head.html:48`**
  - Nguyên nhân: các chip "Mình – Bạn" và "Lạnh như tiền" bị cắt, phải vuốt ngang mới thấy, người dùng không biết là còn lựa chọn.
  - Cách sửa: thanh thiết lập tự xuống dòng (`flex-wrap`).
- **BUG-06 (TC25) → `src/head.html:92`**
  - Nguyên nhân: ở chế độ tối, đèn tín hiệu lấy nền `var(--ink)` nên thành viên kem sáng, đèn đỏ khó nhìn.
  - Cách sửa: nền đèn cố định #111 ở cả 2 theme.
- **BUG-07 (TC23) → `src/head.html:87`**
  - Nguyên nhân: tự cuộn tới kết quả làm con dấu bị header sticky che.
  - Cách sửa: `scroll-margin-top:130px`, và `padding-top:74px` cho phần đầu kết quả dưới 420px.
- **BUG-08 (TC54–55) → `src/app.js` (khối `saveDraft`)**
  - Nguyên nhân: đang gõ dở mà app vào nền, bị kill hoặc reload thì mất tin nhắn.
  - Cách sửa: lưu nháp vào `sessionStorage` khi gõ và khi tab ẩn, khôi phục lúc mở lại. Có try/catch cho WebView chặn storage.
- **BUG-09 (TC35) → `src/app.js:173`**
  - Nguyên nhân: bấm đúp "Lưu ảnh" chạy html2canvas 2 lần, gây giật trên máy yếu.
  - Cách sửa: khoá nút trong lúc render, mở lại ở `finally`. Test xác nhận chỉ render 1 lần.
- **BUG-10 (TC40) → `lib.js` (kho câu `emoji`)**
  - Nguyên nhân: "thả tim" bị bắt vào nhóm Nhạt thay vì tín hiệu MXH "React = Seen cao cấp".
  - Cách sửa: bỏ từ khoá trùng ở câu cũ.
- **BUG-11 (TC30) → `src/head.html:195`**
  - Nguyên nhân: người bật "Giảm chuyển động" vẫn bị animation đập mộc và rung thẻ.
  - Cách sửa: `prefers-reduced-motion` tắt cả `animation`, không chỉ `transition`.

## Bảng 100 tiêu chí

### 1. Cài đặt, cập nhật & quyền (1–10)

| TC | Tiêu chí | KQ | Ghi chú |
|---|---|---|---|
| 1 | Manifest / plist | N/A | Web thuần, không cài đặt. Có `theme-color` và viewport-fit=cover ở bản GH Pages |
| 2 | Cài mới chạy được lần đầu | Pass | Lần đầu có giá trị mặc định cho mọi thiết lập (`app.js` dòng 8) |
| 3 | Cập nhật phiên bản giữ dữ liệu | Pass | Key `sos.v2` tách khỏi bản cũ, không đọc nhầm cấu trúc cũ |
| 4 | Xoá cache / dữ liệu | Pass | Xoá localStorage thì app về mặc định, không lỗi |
| 5 | Quyền Camera | N/A | Không dùng |
| 6 | Quyền GPS | N/A | Không dùng |
| 7 | Quyền Storage | Pass | Lưu ảnh qua capability `downloads` hoặc nhấn giữ, không xin quyền |
| 8 | Quyền Notification | N/A | Không dùng |
| 9 | Quyền Clipboard | Pass | Chỉ đọc khi bấm "Dán". Bị từ chối thì hướng dẫn nhấn giữ để dán (có test) |
| 10 | Rung (Vibration) | Pass | `navigator.vibrate` có kiểm tra tồn tại + try/catch, iOS bỏ qua an toàn |

### 2. Xác thực & tài khoản (11–22)

| TC | KQ | Ghi chú |
|---|---|---|
| 11–22 | N/A | App không có đăng nhập, OTP, token, đăng xuất hay xoá tài khoản. Không có dữ liệu định danh nào được thu thập |

### 3. Giao diện & tương thích màn hình (23–34)

| TC | Tiêu chí | KQ | Ghi chú |
|---|---|---|---|
| 23 | Safe Area (notch, Dynamic Island) | Fixed | env(safe-area-inset-*) cho header, lề, đáy, toast; BUG-07 |
| 24 | Responsive 4.7" → 6.7" | Fixed | 320, 375, 430 không tràn ngang (test); BUG-04, BUG-05 |
| 25 | Dark / Light mode | Fixed | Theo hệ thống + nút chuyển, nhớ lựa chọn; BUG-06 |
| 26 | Tablet | Pass | 820×1180, nội dung tối đa 760px, căn giữa (test) |
| 27 | Tràn chữ (text overflow) | Pass | Test quét mọi phần tử trong thẻ kết quả; `word-break` cho bong bóng chat |
| 28 | Bố cục thẻ ảnh 9:16 | Fixed | BUG-02, BUG-03 |
| 29 | Font fallback khi không tải được Google Fonts | Pass | Test chặn font, giao diện vẫn đúng với font hệ thống |
| 30 | Giảm chuyển động | Fixed | BUG-11 |
| 31 | Bàn phím ảo che nút | Manual | Ô nhập nằm trên nút Bóc trần, trang cuộn tự nhiên. Cần kiểm trên iOS Safari thật |
| 32 | Tương phản chữ | Pass | Chữ chính #1B1A17 trên #FAF9F6, chữ phụ #6B675E đạt AA |
| 33 | Vùng chạm ≥ 44px | Fixed | BUG-01 |
| 34 | Cỡ chữ ô nhập ≥ 16px (chống iOS tự zoom) | Pass | textarea 16px |

### 4. Cử chỉ & tương tác (35–42)

| TC | Tiêu chí | KQ | Ghi chú |
|---|---|---|---|
| 35 | Chống bấm đúp nút nặng | Fixed | BUG-09 |
| 36 | Bấm đúp nút nhẹ (Giải mã, Đổi câu) | Pass | Idempotent, render lại cùng kết quả |
| 37 | Nút Back / Esc đóng popup | Pass | Esc, chạm nền và nút X đều đóng, mở lại cuộn trang (test) |
| 38 | Swipe back | Manual | Trang đơn, không có route; cần kiểm trong WebView TikTok/IG |
| 39 | Nhập rỗng | Pass | Nhắc "Ném tin nhắn của họ vào trước đã" (test) |
| 40 | Emoji & ký tự đặc biệt | Fixed | Test emoji + ký tự lạ; BUG-10 |
| 41 | Chèn HTML / XSS | Pass | Mọi dữ liệu người dùng qua `esc()` hoặc `textContent` (test chèn `<img onerror>`) |
| 42 | Sửa chữ trên thẻ (contenteditable) | Pass | Enter không xuống dòng, tối đa 90 ký tự, xuất ảnh giữ chữ đã sửa (test) |

### 5. Mạng & ngoại tuyến (43–52)

| TC | Tiêu chí | KQ | Ghi chú |
|---|---|---|---|
| 43 | Chạy khi mất mạng | Pass | Toàn bộ giải mã chạy client, test bật offline |
| 44 | Thư viện ảnh không tải được | Pass | Báo "cần mạng, hãy chụp màn hình thẻ", nút mở lại (test) |
| 45 | Timeout | N/A | Không gọi API |
| 46 | Retry | Pass | Bấm Lưu ảnh lại sẽ thử tải thư viện lại |
| 47–50 | HTTP 401 / 404 / 500 / 502 | N/A | Không có backend |
| 51 | Trạng thái loading | Pass | "Đang in thẻ…" và nút khoá trong lúc tạo ảnh |
| 52 | Đồng bộ cache / offline | N/A | Không có dữ liệu máy chủ |

### 6. Gián đoạn & vòng đời (53–62)

| TC | Tiêu chí | KQ | Ghi chú |
|---|---|---|---|
| 53 | Lưu thiết lập khi tắt app | Pass | Giọng văn, vai, xưng hô, thái độ, chế độ, tag đều được nhớ (test) |
| 54 | Giữ tin nhắn gõ dở | Fixed | BUG-08 (test) |
| 55 | Vào nền rồi quay lại | Fixed | Lưu nháp ở `visibilitychange` |
| 56 | Storage bị chặn (ẩn danh, WebView) | Pass | Mọi truy cập storage có try/catch; test giả lập localStorage ném lỗi |
| 57 | Xoay màn hình | Pass | Thẻ xem trước tự co theo `resize` |
| 58 | Cuộc gọi đến / ngắt quãng | Manual | Không có tác vụ dài ngoài tạo ảnh (~1s) |
| 59 | Đổi múi giờ | Pass | Ngày trên thẻ và quẻ dùng giờ máy, không lệch |
| 60 | Quẻ theo ngày | Pass | Mở lần đầu trong ngày ra cùng 1 quẻ, "Rút quẻ khác" thì ngẫu nhiên, không lặp liền |
| 61 | Đổi thiết lập khi đang xem kết quả | Pass | Kết quả tính lại ngay, không mất chỗ |
| 62 | Đổi vai khi đang xem câu riêng của giới kia | Pass | Ẩn kết quả, không hiện câu sai giới |

### 7. Thông báo đẩy & deep link (63–70)

| TC | KQ | Ghi chú |
|---|---|---|
| 63–70 | N/A | Không có push. Không có deep link: một trang, mở thẳng URL |

### 8. Phần cứng & thanh toán (71–80)

| TC | Tiêu chí | KQ | Ghi chú |
|---|---|---|---|
| 71 | Quyền bị từ chối → hướng dẫn | Pass | Clipboard bị chặn thì hướng dẫn nhấn giữ để dán |
| 72 | Lưu ảnh trong WebView TikTok / IG / Messenger | Pass | Ảnh hiện dạng `<img>` thật trong popup + hướng dẫn "Nhấn giữ 2 giây" (test) |
| 73 | Nút Tải xuống trên Chrome / Safari | Pass | Dùng capability `downloads` trong Claude, ngoài đó dùng `<a download>` |
| 74 | Chia sẻ thẳng (Web Share) | Pass | Nút "Chia sẻ" chỉ hiện khi `navigator.canShare` hỗ trợ file |
| 75 | Kiểm tra lưu ảnh trên iOS Safari | Manual | Cần kiểm trên máy thật |
| 76 | Kiểm tra rung trên Android | Manual | Cần kiểm trên máy thật |
| 77–80 | Camera / QR / GPS / cổng thanh toán | N/A | Không dùng |

### 9. Hiệu năng & tài nguyên (81–90)

| TC | Tiêu chí | KQ | Ghi chú |
|---|---|---|---|
| 81 | Phản hồi ≤ 100ms | Pass | Đo được ~12ms (test) |
| 82 | Rò rỉ listener | Pass | Dùng event delegation; 50 lần giải mã, số node DOM ổn định (test) |
| 83 | Timer không dọn | Pass | Chỉ có timeout của toast (được clear) và animation một lần |
| 84 | Re-render thừa | Pass | Đổi câu chỉ render lại khối 3 câu trả lời |
| 85 | Danh sách dài | Pass | Kho 64–67 câu, render 1 lần, không cần ảo hoá |
| 86 | Tải lười thư viện nặng | Pass | html2canvas (~200KB) chỉ tải khi bấm Lưu ảnh |
| 87 | Kích thước trang | Pass | ~125KB, 1 file, không framework |
| 88 | Ảnh xuất không giữ trong bộ nhớ thừa | Pass | Clone ẩn được xoá ngay sau render, cả khi lỗi |
| 89 | Nghẽn luồng UI | Pass | Không có vòng lặp nặng. Tạo ảnh ~1s, có trạng thái chờ |
| 90 | Font chặn hiển thị | Pass | `display=swap` |

### 10. Bảo mật & quyền riêng tư (91–100)

| TC | Tiêu chí | KQ | Ghi chú |
|---|---|---|---|
| 91 | Không lưu mật khẩu / token | N/A | Không có |
| 92 | Không gửi tin nhắn ra ngoài | Pass | Tin nhắn chỉ xử lý trong trình duyệt, không có request nào mang nội dung |
| 93 | Nháp chỉ ở phiên hiện tại | Pass | Dùng `sessionStorage`, tự xoá khi đóng tab |
| 94 | console.log nhạy cảm | Pass | Không có console.log trong mã |
| 95 | XSS | Pass | Xem TC41 |
| 96 | Script bên thứ 3 | Pass | Chỉ html2canvas từ cdnjs, ghim phiên bản 1.4.1 |
| 97 | HTTPS | Pass | Mọi tài nguyên ngoài đều HTTPS |
| 98 | Che màn hình đa nhiệm | N/A | Web không kiểm soát được |
| 99 | Nội dung an toàn | Pass | Cờ đỏ (vay tiền, kiểm soát, đe doạ) hiện cảnh báo + 113/111. Giọng mỏ hỗn được test không có từ lăng mạ |
| 100 | Đạo đức nội dung | Pass | Không dạy thao túng, ép, năn nỉ, làm ghen. Mọi kịch bản Mode B đều không trách móc, không hỏi "sao không rep" |

## Rủi ro còn lại (cần kiểm trên máy thật)

1. **Đọc clipboard trên iOS Safari:** sẽ hiện popup "Dán" của hệ thống. Trong WebView IG/TikTok có thể bị chặn hẳn, khi đó app hướng dẫn nhấn giữ để dán.
2. **Nhấn giữ lưu ảnh trong WebView Messenger:** một số bản Android có thể chỉ cho "Mở ảnh". Ảnh vẫn hiện để chụp màn hình được.
3. **Phân tích dựa trên từ khoá:** câu mỉa mai, tiếng lóng mới hoặc teencode có thể rơi vào "câu lạ". Có 3 nút sắc thái để đỡ trường hợp này.
