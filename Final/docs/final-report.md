# Báo cáo cuối kỳ StudyMatch

**Nhóm LTKND · The Modern AI Software Developer**

## 1. Vấn đề và người dùng

StudyMatch hướng đến sinh viên FPT năm nhất và năm hai cần tìm buổi ôn các môn như PRO192 và CSD201. Nhóm nhận thấy qua trải nghiệm sinh viên rằng bài tìm nhóm dễ bị trôi trong Facebook và Zalo, còn thông tin về giờ, địa điểm và nội dung ôn thường nằm ở nhiều tin nhắn. Đây là nhận định từ [đề xuất ban đầu của nhóm](../../docs/problem-statement.md).

## 2. Sản phẩm

StudyMatch tập trung lịch ôn trong một danh sách có bộ lọc theo mã môn, với thời gian, địa điểm và checklist của từng buổi. Khách có thể xem lịch. Sinh viên đăng ký và đăng nhập để tạo buổi. Chủ buổi có thể cập nhật hoặc xóa buổi, thêm, đổi tên, đánh dấu và xóa từng chủ đề. Tiến độ được lưu qua lần tải lại trang.

Chủ buổi có thể nhập mục tiêu ôn tập để nhận gợi ý từ OpenAI. Sau khi xem kết quả, chủ buổi chọn từng chủ đề để lưu vào checklist.

Phạm vi nghiệm thu và các tình huống kiểm tra được ghi trong [đặc tả sản phẩm](PRD.md). [Kịch bản demo](demo-day.md) mô tả luồng thao tác từ tạo buổi đến kiểm tra tiến độ.

![Tài khoản chủ buổi, checklist PRO192 và form gợi ý AI](demo.png)

## 3. Kiến trúc

```text
React + Vite → Express + Zod → Prisma → SQLite
                       │                  User 1 ── N StudySession
                       │                  StudySession 1 ── N ChecklistItem
                       └── OpenAI Responses API
```

Express kiểm tra dữ liệu, xác thực cookie và kiểm tra quyền chủ buổi. API lưu giờ theo UTC và giao diện hiển thị theo múi giờ thiết bị. Mỗi chủ đề có ID và trạng thái riêng. Cập nhật dùng cả ID buổi và ID chủ đề. Xóa buổi dọn các mục con bằng khóa ngoại. Dữ liệu cũ được giữ ở chế độ chỉ đọc vì các buổi đó chưa có tài khoản sở hữu.

## 4. Cách dùng coding agent

Bản Final kế thừa PRD, mã nguồn và bài kiểm thử từ Lab 02. Codex hỗ trợ lập kế hoạch, sửa API và giao diện rồi chạy lại các bước kiểm tra. Hai lệnh trong `.claude/commands` hướng dẫn kiểm tra bản Final và rà soát quyền truy cập. Ở bước kiểm thử, nhóm cần đối chiếu quyền trên API bằng hai tài khoản, vì việc ẩn nút trên giao diện chỉ kiểm soát những gì người dùng nhìn thấy.

Tính năng gợi ý dùng OpenAI Responses API với đầu ra JSON theo schema. API nhận mã môn, tiêu đề và mục tiêu. Người dùng quyết định chủ đề nào được ghi vào SQLite. [OpenAI Structured Outputs](https://developers.openai.com/api/docs/guides/structured-outputs?api-mode=responses)

## 5. Kiểm thử và bảo mật

Kiểm thử cục bộ đạt 12/12 với Vitest và Supertest, 1/1 với Playwright, lint và build đạt. Bài kiểm thử REST dùng SQLite tạm và xác nhận đăng ký, đăng nhập, CRUD, phân quyền và xử lý lỗi AI. Bài Playwright kiểm tra luồng chính ở chiều rộng 375 px bằng hai tài khoản. Bài kiểm thử AI dùng nhà cung cấp mô phỏng, bao gồm kiểm tra cấu trúc yêu cầu gửi tới OpenAI. Cuộc gọi thật sẽ được kiểm tra khi có khóa.

Mật khẩu dùng scrypt, token đăng nhập lưu dưới dạng băm và các thao tác ghi có kiểm tra chủ sở hữu ở backend. Vite đã được nâng cùng major sau khi chạy npm audit. Các phát hiện còn lại được ghi trong [báo cáo bảo mật](security-report.md).

## 6. Chạy và vận hành

Ứng dụng chạy dev tại `http://127.0.0.1:5173`. Bản production dùng Express phục vụ cả giao diện lẫn API, có `/health` và log JSON. Diễn tập cục bộ xác nhận health check báo 503 khi cấu hình trỏ sai cơ sở dữ liệu và về 200 sau khi khôi phục. URL công khai cần được xác nhận sau khi có dịch vụ hosting có lưu trữ bền vững. [README](../README.md) · [Runbook](runbook.md) · [Postmortem](postmortem-drill.md)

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

Kiểm tra với hai tài khoản giúp xác nhận quyền được thực thi ở cả giao diện và API. Bước tiếp theo là xác thực email FPT, thử nghiệm với một nhóm sinh viên và bổ sung tài liệu môn học được phép sử dụng để cải thiện chất lượng gợi ý.
