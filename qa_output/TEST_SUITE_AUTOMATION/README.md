# Bộ test tự động SOS Giải Mã

| File | Loại | Số ca | Chạy |
|---|---|---|---|
| `unit.test.js` | Unit (Node thuần, không cần cài gì) | 36 | `node qa_output/TEST_SUITE_AUTOMATION/unit.test.js` |
| `e2e.test.js` | E2E Playwright, Chromium mobile | 90 | `node qa_output/TEST_SUITE_AUTOMATION/e2e.test.js` |

- E2E chạy trên 375×812 và 430×932, cả sáng lẫn tối, cộng 320×568 và tablet 820×1180.
- `vendor/h2c.js` là html2canvas 1.4.1 (MIT) dùng thay CDN khi test offline. Bản chạy thật vẫn tải từ cdnjs.
- Ảnh chụp kết quả lưu vào `qa_output/shots/`.
- Mã thoát khác 0 khi có ca fail, dùng được trong CI.
