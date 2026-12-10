# Báo cáo cuối kỳ StudyMatch

**Nhóm LTKND · The Modern AI Software Developer**

## 1. Vấn đề và người dùng

StudyMatch hướng đến sinh viên FPT năm nhất và năm hai cần tìm buổi ôn các môn như PRO192 và CSD201. Nhóm nhận thấy qua trải nghiệm sinh viên rằng bài tìm nhóm dễ bị trôi trong Facebook và Zalo, còn thông tin về giờ, địa điểm và nội dung ôn thường nằm ở nhiều tin nhắn. Đây là nhận định từ [đề xuất ban đầu của nhóm](../../docs/problem-statement.md).

## 2. Sản phẩm

StudyMatch tập trung lịch ôn trong một danh sách có bộ lọc theo mã môn. Người tổ chức có thể tạo, sửa hoặc xóa buổi ôn. Mỗi buổi có thông tin giờ, hình thức, phòng hoặc đường dẫn họp. Checklist trong phần chi tiết cho phép thêm chủ đề, đánh dấu hoàn thành và theo dõi số mục đã ôn. Tiến độ được lưu qua lần tải lại trang.

Phạm vi nghiệm thu và các tình huống kiểm tra được ghi trong [đặc tả sản phẩm](PRD.md). [Kịch bản demo](demo-day.md) mô tả luồng thao tác từ tạo buổi đến kiểm tra tiến độ.

![Buổi ôn PRO192 với một trong hai chủ đề đã hoàn thành](demo.png)

## 3. Kiến trúc

```text
React + Vite  →  REST API Express + Zod  →  Prisma  →  SQLite
                                                       │
                                        StudySession 1 ── N ChecklistItem
```

Express kiểm tra đầu vào trước khi dùng Prisma ghi dữ liệu. API lưu giờ theo UTC và giao diện hiển thị theo múi giờ thiết bị. Mỗi chủ đề có ID và trạng thái riêng. Cập nhật một chủ đề dùng cả ID buổi và ID chủ đề, nên thao tác đó chỉ ghi một mục. Xóa buổi dọn các mục con bằng khóa ngoại.

## 4. Cách dùng coding agent

Bản Final kế thừa PRD, mã nguồn và bài kiểm thử từ Lab 02. Codex đọc quy ước trong `CLAUDE.md`, đối chiếu đặc tả, thêm migration, API và giao diện checklist rồi chạy lại các bước kiểm tra. Kịch bản kiểm thử bao gồm việc sửa thông tin buổi sau khi checklist đã có tiến độ, vì đây là tình huống dễ bỏ sót trong luồng demo. Tính năng chạy bằng dữ liệu SQLite và nội dung do người dùng nhập.

## 5. Kiểm thử và bảo mật

Bài kiểm thử tích hợp gọi API trên SQLite tạm. Các tình huống gồm tạo, xem, sửa và xóa buổi, sắp xếp theo giờ, từ chối dữ liệu sai, thêm chủ đề, cập nhật trạng thái, từ chối cập nhật chủ đề qua buổi khác và kiểm tra xóa dây chuyền. Các lệnh chất lượng nằm trong [README](../README.md).

`npm test` đạt 2/2 mục, `npm run lint` và `npm run build` đều thành công. Kiểm tra bằng Playwright xác nhận có thể tạo buổi, lọc theo môn và đọc lại tiến độ sau khi tải lại trang. Giao diện đã được kiểm tra ở chiều rộng 375 px. Nhánh Lab 04 có tài liệu CI riêng của nhóm. Bộ kiểm tra của Final được chạy cục bộ. [Ghi chú Lab 04](https://github.com/Loc20904/Course_4_AI_Team_LTKND/blob/196e9d1eb8f8d7eebe251c64e58b9f39b4640d34/docs/lab04-notes.md)

Ứng dụng giới hạn kích thước JSON, kiểm tra mã môn và chỉ chấp nhận URL họp HTTP(S). Đây là workspace demo dùng chung và quyền tạo, sửa, xóa dành cho người có thể mở ứng dụng. Tài khoản, phân quyền và đánh giá bảo mật trước khi mở cho người dùng thực nằm trong phạm vi phát triển tiếp.

## 6. Chạy và vận hành

Ứng dụng chạy demo tại `http://127.0.0.1:5173`. [README](../README.md) hướng dẫn cài, áp dụng migration và khởi động. Khi lưu thất bại, kiểm tra log API, biến `DATABASE_URL`, cổng API và trạng thái migration. Bản Final được bàn giao dưới dạng mã nguồn trên Git, với môi trường chạy cục bộ.

## 7. Vai trò nhóm

| Thành viên | Vai trò đã ghi trong đề xuất ban đầu |
| --- | --- |
| Nguyễn Thành Lộc | Phụ trách sản phẩm và đặc tả |
| Võ Thành Nhiệm | Phụ trách kỹ thuật |
| Lê Trí Trung | Phụ trách QA và kiểm thử |
| Võ Quang Đăng Khoa | Phụ trách bảo mật và DevOps |
| Nguyễn Thị Khánh Dương | Rà soát |

Bảng ghi vai trò khởi đầu theo tài liệu nhóm. Đóng góp thực tế của mỗi thành viên cần đối chiếu với lịch sử commit, PR và phần việc họ trực tiếp thực hiện.

## 8. Bài học và hướng phát triển

Bắt đầu từ một luồng demo ngắn giúp nhóm xác định phần cần kiểm thử trước. Riêng checklist, thao tác sửa buổi và cập nhật chủ đề được kiểm tra cùng nhau để phát hiện mất dữ liệu. Bước tiếp theo là xác thực email FPT, giới hạn quyền chỉnh sửa và thử nghiệm với một nhóm sinh viên. Khi đã có tài liệu môn học và quy trình kiểm duyệt câu hỏi, nhóm có thể thử tính năng gợi ý bài luyện tập.
