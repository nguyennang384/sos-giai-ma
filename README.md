# SOS Giải Mã

Đọc vị ý ngầm sau tin nhắn. Giữ cái đầu lạnh và lòng tự trọng.

App tĩnh 1 file (`index.html`), chạy hoàn toàn trên trình duyệt, không backend, không thu thập tin nhắn.

## AI Gemini (tuỳ chọn)
- `api/decode.js` là serverless function trên Vercel, gọi Google Gemini. API key chỉ nằm trên server (biến `GEMINI_API_KEY`), trình duyệt không bao giờ thấy.
- Có key: app hiện nút "🤖 Bật Gemini". Kết quả offline hiện ngay, Gemini phân tích kỹ rồi thay vào.
- Không có key / lỗi / hết quota / timeout 12s: tự dùng bộ giải mã offline. Giới hạn 12 lượt/phút/IP.
- Đổi model bằng biến `GEMINI_MODEL` (mặc định `gemini-2.5-flash`).

## Deploy Vercel
Import repo tại vercel.com/new → Framework Preset: **Other** → Build command: để trống → Output directory: `.` → Deploy.

## Phát triển
- Sửa trong `src/`, chạy `bash src/build.sh` (tạo `index.html` bản Artifact và `github-pages/index.html`), rồi chép `github-pages/index.html` ra `index.html` ở gốc.
- Test: `npm test` (unit + API) và `npm run test:e2e` (cần Playwright).
- Báo cáo QA: `qa_output/QA_AUDIT_REPORT.md`.
