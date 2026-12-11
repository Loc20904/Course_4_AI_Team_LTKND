# Báo cáo bảo mật StudyMatch

## Kiểm soát trong ứng dụng

- Mật khẩu được băm bằng scrypt với salt riêng. Cookie đăng nhập dùng HttpOnly và SameSite=Lax, thêm Secure khi chạy production. SQLite lưu mã băm token, hạn dùng và ID tài khoản. Đăng xuất thu hồi token.
- Backend kiểm tra quyền chủ buổi trên tất cả thao tác ghi, bao gồm checklist và AI. Test REST kiểm tra khách nhận 401, tài khoản khác nhận 403, và thao tác dùng sai ID buổi nhận 404.
- Dữ liệu vào và cấu trúc phản hồi AI được kiểm tra bằng Zod. Đăng ký và đăng nhập có giới hạn theo IP. Gợi ý AI có khoảng chờ 30 giây theo tài khoản.
- Khóa OpenAI chỉ được đọc ở backend. Lời gọi gửi mã môn, tiêu đề buổi và mục tiêu. Người dùng duyệt chủ đề trước khi lưu.

## Kết quả quét phụ thuộc

`npm audit` ban đầu báo 5 mục mức cao. Vite đã được cập nhật trong nhánh 7 để xử lý nhóm cảnh báo của Vite. Lần quét sau cập nhật báo 4 mục mức cao trong chuỗi Prisma CLI/config, gồm phụ thuộc deepmerge-ts và effect. Bản này giữ Prisma 6 để bảo toàn migration SQLite và ghi nhận việc nâng Prisma là đầu việc riêng. Các phát hiện này vẫn được tính trong npm audit của dự án. [Hướng dẫn npm audit](https://docs.npmjs.com/cli/v11/commands/npm-audit)
