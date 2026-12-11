# StudyMatch

StudyMatch là lịch ôn tập cho sinh viên FPT. Khách có thể xem và lọc buổi theo mã môn. Sau khi đăng ký, sinh viên có thể tạo buổi, quản lý checklist của mình và nhờ AI gợi ý chủ đề.

## Chạy demo

Cần Node.js từ 22.12 và npm. Từ thư mục gốc của repo:

```powershell
cd Final
npm ci
if (-not (Test-Path server/.env)) { Copy-Item .env.example server/.env }
npm run db:setup
npm run dev
```

Trên macOS hoặc Linux, dùng `test -f server/.env || cp .env.example server/.env` để tạo file cấu hình nếu cần. Mở http://127.0.0.1:5173. API mặc định ở cổng 3000. Dùng Ctrl+C để tắt ứng dụng.

Chọn **Create account**, đăng ký bằng email mẫu và mật khẩu từ 8 ký tự. Tạo buổi `Ôn mảng và lớp Java` cho môn `PRO192` và chọn ngày giờ, địa điểm. Bấm **View**, thêm một chủ đề, đổi tên bằng **Rename topic**, đánh dấu hoặc xóa bằng **Delete topic**. Tải lại trang để xem tiến độ đã lưu. Các buổi chuyển từ phiên bản cũ vẫn xem được và ở chế độ chỉ đọc.

## Bật gợi ý AI

Trong `Final/server/.env`, đặt `OPENAI_API_KEY` bằng khóa OpenAI của bạn. `OPENAI_MODEL` mặc định là `gpt-4.1-mini` và có thể đổi sang model hỗ trợ Structured Outputs. Khởi động lại máy chủ và mở một buổi do bạn tạo. Nhập mục tiêu vào **Review goal**, bấm **Suggest topics with AI**, sau đó dùng **Add to checklist** để lưu chủ đề muốn ôn. Khi API chưa có khóa, bạn vẫn có thể tự thêm và quản lý chủ đề.

## Kiểm tra

```bash
npm test
npm run lint
npm run build
npx playwright install chromium
npm run test:e2e
```

Cả bài test HTTP và E2E đều dùng SQLite tạm. E2E mô phỏng phản hồi từ LLM. Dữ liệu bạn nhập khi chạy dev nằm trong `server/prisma/dev.db` theo cấu hình mặc định.

## Tài liệu

- [Báo cáo cuối kỳ](docs/final-report.md)
- [Dàn ý và kịch bản thuyết trình](docs/demo-day.md)
- [Đặc tả sản phẩm](docs/PRD.md)
- [Quy ước làm việc với coding agent](CLAUDE.md)
- [Runbook triển khai và vận hành](docs/runbook.md)
- [Báo cáo bảo mật](docs/security-report.md)
- [Postmortem diễn tập](docs/postmortem-drill.md)
