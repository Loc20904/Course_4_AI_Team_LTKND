# Vận hành StudyMatch

## Chạy trên máy

Theo [README](../README.md). Trong dev, Vite ở cổng 5173 và API mặc định ở cổng 3000. Nếu cổng đã bận, xác nhận tiến trình hiện tại trước khi mở một phiên mới. Dùng `GET /health` ở cổng API để kiểm tra kết nối và schema SQLite. HTTP 503 cho biết máy chủ chưa đọc được bảng buổi ôn.

## Triển khai một dịch vụ Node.js

1. Đặt thư mục gốc của dịch vụ là `Final` và dùng Node.js từ 22.12. Chạy `npm ci --include=dev` và `npm run build` khi build.
2. Cấu hình ổ lưu bền vững có quyền ghi. Đặt `DATABASE_URL` thành đường dẫn SQLite tuyệt đối trên ổ đó, ví dụ `file:/var/data/studymatch.db`. Giữ một instance cho SQLite.
3. Đặt các biến máy chủ `NODE_ENV=production`, `HOST=0.0.0.0` và `PORT` do nền tảng cung cấp. Chỉ đặt `TRUST_PROXY=1` khi xác nhận có đúng một reverse proxy đáng tin cậy trước Node. Thêm `OPENAI_API_KEY` vào kho biến bí mật của nền tảng khi bật AI.
4. Chạy `npm run db:setup && npm start` khi khởi động. Express phục vụ bản build React và REST API trên cùng origin. Truy cập qua HTTPS để trình duyệt gửi cookie đăng nhập bảo mật.
5. Kiểm tra URL công khai và `/health`. Trên điện thoại, đăng ký tài khoản thử, tạo buổi, đổi tên một chủ đề và tải lại trang. Kiểm tra log máy chủ nếu nhận lỗi. Ghi URL đã xác minh vào README và báo cáo.

Hướng dẫn này dùng SQLite trên ổ bền vững. Lab 09 mô tả PostgreSQL cho production. Nếu nhóm giữ cấu hình SQLite khi nộp, cần xác nhận với giảng viên.

## Khôi phục

- Kiểm tra log JSON, `/health`, biến môi trường và quyền ghi của ổ dữ liệu. Nếu AI lỗi, kiểm tra quyền model, khóa và hạn mức từ tài khoản nhà cung cấp.
- Nếu bản mới lỗi, quay về bản build trước tương thích schema. Sao lưu SQLite trước migration và khôi phục bản sao nếu cần quay lại schema cũ. Kiểm tra lại `/health`, đăng nhập và lưu một mục thử sau khi khôi phục.
