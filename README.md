# SOS Giải Mã

Đọc vị ý ngầm sau tin nhắn. Giữ cái đầu lạnh và lòng tự trọng.

App tĩnh 1 file (`index.html`), chạy hoàn toàn trên trình duyệt, không backend, không thu thập tin nhắn.

## Deploy Vercel
Import repo tại vercel.com/new → Framework Preset: **Other** → Build command: để trống → Output directory: `.` → Deploy.

## Phát triển
- Sửa trong `src/`, chạy `bash src/build.sh` (tạo `index.html` bản Artifact và `github-pages/index.html`), rồi chép `github-pages/index.html` ra `index.html` ở gốc.
- Test: `node qa_output/TEST_SUITE_AUTOMATION/unit.test.js` và `node qa_output/TEST_SUITE_AUTOMATION/e2e.test.js` (cần Playwright).
- Báo cáo QA: `qa_output/QA_AUDIT_REPORT.md`.
