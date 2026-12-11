# Diễn tập lỗi cấu hình cơ sở dữ liệu

**Môi trường** Bản build production chạy cục bộ, trên hai file SQLite tạm.

| Bước | Quan sát |
| --- | --- |
| Trước sự cố | Trang chủ và `/health` đều trả HTTP 200 khi dùng cơ sở dữ liệu đã chạy migration. |
| Tạo sự cố | Đổi `DATABASE_URL` sang file trống. `/health` trả HTTP 503 với trạng thái cơ sở dữ liệu không khả dụng. |
| Khôi phục | Khởi động lại với URL ban đầu. `/health` trả 200. Đăng ký và tạo buổi qua API trả 201. |

Nguyên nhân là máy chủ trỏ đến file SQLite chưa có bảng cần thiết. Kết nối SQLite có thể tạo một file mới, nên health check thử đọc bảng buổi ôn. Khi triển khai, cần kiểm tra migration và URL dữ liệu trước khi mở lưu lượng. Lần diễn tập này dùng dữ liệu tạm trên máy phát triển.
