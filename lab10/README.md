# StudyMatch

StudyMatch là lịch ôn tập cho sinh viên FPT. Người dùng tạo buổi ôn, tìm theo mã môn, xem giờ và địa điểm, rồi đánh dấu các chủ đề đã ôn trong checklist của buổi đó.

## Chạy demo

Cần Node.js từ 22.12 và npm. Từ thư mục gốc của repo:

```powershell
cd lab10
npm ci
Copy-Item .env.example server/.env
npm run db:setup
npm run dev
```

Trên macOS hoặc Linux, thay lệnh `Copy-Item` bằng `cp .env.example server/.env`. Nếu đã có `server/.env`, giữ cấu hình hiện tại. Mở http://127.0.0.1:5173. API mặc định ở cổng 3000. Dùng Ctrl+C để tắt ứng dụng.

Tạo buổi `Ôn mảng và lớp Java` cho môn `PRO192`, chọn ngày giờ và nhập `Phòng 301`. Bấm **View**, thêm `Mảng một chiều` và `Lớp và đối tượng`, rồi đánh dấu một mục. Tải lại trang và mở lại buổi để xem tiến độ đã lưu.

## Kiểm tra

```bash
npm test
npm run lint
npm run build
```

Bài kiểm thử HTTP tự tạo SQLite tạm và áp dụng các migration. Dữ liệu demo nằm trong `server/prisma/dev.db` theo cấu hình mặc định.

## Tài liệu

- [Báo cáo cuối kỳ](docs/final-report.md)
- [Dàn ý và kịch bản thuyết trình](docs/demo-day.md)
- [Đặc tả sản phẩm](docs/PRD.md)
- [Quy ước làm việc với coding agent](CLAUDE.md)
