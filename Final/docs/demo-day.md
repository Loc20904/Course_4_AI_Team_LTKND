# Dàn ý thuyết trình StudyMatch

**Thời lượng** 7 phút trình bày và 5 phút hỏi đáp.

| Thời gian | Ý trình bày | Nội dung trên màn hình |
| --- | --- | --- |
| 0:00–1:00 | Sinh viên cần tìm lịch ôn theo mã môn. Trong nhóm chat, lịch dễ bị trôi và các chủ đề cần ôn nằm rải rác. | Tên sản phẩm, đối tượng sinh viên FPT, ví dụ PRO192 và CSD201. |
| 1:00–4:00 | Đăng nhập, tạo buổi, lọc theo môn, sửa checklist, gọi AI và duyệt một gợi ý. Tải lại để kiểm tra tiến độ. | Ứng dụng StudyMatch. |
| 4:00–4:45 | React gọi Express để kiểm tra tài khoản và quyền chủ buổi. Prisma lưu dữ liệu, còn backend gọi OpenAI khi có yêu cầu gợi ý. | Sơ đồ kiến trúc trong báo cáo. |
| 4:45–5:45 | Nhóm đã có đề bài và mã Lab 02. Codex hỗ trợ mở rộng API, migration, giao diện và kiểm thử cho checklist. Nêu cách xác nhận tính năng bằng dữ liệu thật trong SQLite tạm. | Mở PRD và bài test checklist. |
| 5:45–6:30 | Giải thích kiểm tra đầu vào ở API và cách xác định mục theo cả ID buổi lẫn ID mục. | Đoạn xử lý PATCH, kết quả test. |
| 6:30–7:00 | Hướng phát triển là xác thực email FPT và mời thành viên vào buổi ôn. | Tóm tắt phạm vi và bước tiếp theo. |

## Dữ liệu mẫu và thứ tự thao tác

1. Đăng nhập bằng tài khoản demo đã đăng ký. Chuẩn bị một buổi `CSD201 – Ôn danh sách liên kết` để có dữ liệu khi lọc.
2. Tạo buổi `Ôn mảng và lớp Java` với mã `PRO192`, địa điểm `Phòng 301`, một thời điểm hợp lệ và hình thức **On campus**.
3. Gõ `pro192` vào **Filter by course**. Mở **View** và chỉ ra thời gian, địa điểm.
4. Thêm `Mảng một chiều`, đổi tên hoặc đánh dấu hoàn thành. Nhập `Luyện mảng và vòng lặp` vào **Review goal**, bấm **Suggest topics with AI** rồi chọn một mục bằng **Add to checklist**. Chuẩn bị khóa và thử trước. Nếu AI tạm gián đoạn, tiếp tục phần demo bằng nhập thủ công.
5. Tải lại trang, mở lại **View** và chỉ ra trạng thái đã lưu. Nếu còn thời gian, mở buổi trên trình duyệt riêng bằng tài khoản khác và cho thấy checklist chỉ đọc.

## Câu hỏi có thể gặp

- **Khi đánh dấu một mục, chuyện gì xảy ra?** React gửi trạng thái mới qua PATCH. API cập nhật đúng mục thuộc buổi đang xem. React hiển thị kết quả sau khi API trả về 204.
- **Vì sao cần kiểm tra đầu vào ở API?** Trình duyệt là một trong các nơi gọi API. Express vẫn cần kiểm tra kiểu dữ liệu, độ dài chủ đề và các ID trước khi ghi.
- **Dữ liệu tồn tại ở đâu sau khi tải lại?** Prisma đọc lại buổi và các mục từ SQLite. Thao tác tải lại có thể làm mất bộ lọc hiện tại vì bộ lọc nằm trong state React.
- **Nếu xóa buổi ôn thì sao?** Quan hệ khóa ngoại xóa các mục checklist thuộc buổi đó. Kiểm thử xác nhận các mục đã biến mất.
- **AI nhận dữ liệu gì?** Backend gửi mã môn, tiêu đề và mục tiêu đến OpenAI. Gợi ý chỉ vào checklist khi chủ buổi bấm lưu từng mục.
- **Vì sao tài khoản khác chỉ xem được?** Backend so sánh tài khoản từ cookie với chủ buổi đã lưu. API trả 403 cho tài khoản khác gọi thao tác ghi.
