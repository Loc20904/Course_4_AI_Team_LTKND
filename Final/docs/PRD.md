# PRD – StudyMatch Final

Final kế thừa các tiêu chí M1 bên dưới và bổ sung quyền chủ buổi, CRUD checklist và gợi ý AI.

## Checklist theo buổi

- **Thêm chủ đề.** Từ phần chi tiết, nhập chủ đề từ 1 đến 120 ký tự. Sau khi lưu, mục xuất hiện ở cuối checklist với trạng thái chưa hoàn thành.
- **Cập nhật tiến độ.** Người dùng có thể đánh dấu hoặc bỏ đánh dấu. Bộ đếm cập nhật theo dữ liệu đã lưu. Mở lại buổi sau khi tải lại trang sẽ thấy tiến độ.
- **Đổi tên và xóa.** Chủ buổi có thể đổi tên một mục hoặc xóa từng mục. Đổi tên giữ nguyên trạng thái hoàn thành.
- **Bảo toàn dữ liệu.** Sửa tên hoặc thời gian của buổi giữ nguyên checklist. Xóa buổi sẽ xóa các mục thuộc buổi đó. Yêu cầu cập nhật mục qua ID buổi khác trả về 404.

## Tài khoản và quyền

- Khách xem và lọc buổi ôn. Tài khoản có thể đăng ký, đăng nhập, đăng xuất và tạo buổi.
- API lấy chủ buổi từ phiên đăng nhập. Chủ buổi được sửa, xóa, quản lý checklist và yêu cầu AI. Khách gọi API ghi nhận 401. Tài khoản khác nhận 403.
- Buổi được tạo trước khi có tính năng tài khoản giữ nguyên dữ liệu và ở chế độ chỉ đọc.

## Gợi ý AI

Chủ buổi nhập mục tiêu, sau đó nhận các chủ đề tiếng Việt từ OpenAI dựa trên mã môn, tiêu đề và mục tiêu. Chủ buổi chọn từng chủ đề để thêm. Nếu thiếu khóa hoặc nhà cung cấp bị lỗi, ứng dụng hiển thị thông báo và cho phép nhập thủ công.

## 1. Goal

Help first- and second-year FPT SE/IT students find course-specific exam review sessions and help student hosts keep the schedule current. See the [M0 problem statement](../../docs/problem-statement.md).

## 2. Users and roles

| Role | Need | M1 access |
|---|---|---|
| Student | Find a session for a course such as PRO192 or CSD201 | Browse and view details |
| Student host | Publish and maintain a review session | Create, edit and delete |

M1 uses a shared local workspace. These roles describe user intent. Everyone with access to the local app can exercise both flows.

## 3. User stories and acceptance criteria

### US-01 (Must) – Manage study sessions

As a student host, I want to create, view, edit and remove sessions so classmates can see current plans.

- **Given** a form with a title, course, start time, format and location, **when** I save it, **then** the saved session appears in the list and survives a page reload.
- **Given** a saved session, **when** I use Edit and save a new title, **then** the list shows the changed title and the same session ID returns it from the API.
- **Given** a saved session, **when** I confirm Delete, **then** it disappears from the list and a subsequent detail request returns 404.

### US-02 (Must) – Browse the study schedule

As a student, I want to see session times in order so I can choose a session that fits my schedule.

- **Given** three sessions created out of chronological order, **when** I open the schedule, **then** they appear from earliest to latest.
- **Given** an empty database, **when** I open the schedule, **then** I see “No study sessions yet.”

### US-03 (Must) – Filter by course

As a student, I want to narrow the schedule by course so I can focus on the exam I am preparing for.

- **Given** sessions for PRO192 and CSD201, **when** I enter `pro192` in the course filter, **then** the list contains only PRO192 sessions.
- **Given** an active course filter, **when** I clear the input, **then** the full schedule reappears.

### US-04 (Must) – Check attendance details

As a student, I want to confirm where and when a session takes place so I can decide whether to attend.

- **Given** an online session with a meeting URL, **when** I select View, **then** its detail shows the local start time, Online and the saved meeting URL.
- **Given** a campus session with a room, **when** I select View, **then** its detail shows On campus and the saved room.

### US-05 (Must) – Correct invalid submissions

As a host, I want clear validation messages so I can fix my submission before it changes the schedule.

- **Given** a title made of spaces, **when** I submit the form, **then** I see “Title is required” and no row is created.
- **Given** an existing session, **when** I send a PUT with an invalid course code, **then** I receive HTTP 400 with a string-valued `error` property and the persisted session is unchanged.

**Future** – Xác thực email FPT, mời thành viên tham gia và gợi ý bài luyện tập dựa trên tài liệu môn học.

## 4. Data model

| Entity | Fields | Relations |
|---|---|---|
| StudySession | id, title, courseCode, startsAt, format, location, createdAt, updatedAt | None in M1 |

Course codes use three letters followed by three digits. Times are stored as UTC instants and displayed in the device timezone. Online sessions use an HTTP(S) meeting URL. Campus sessions use a room or meeting point.

## 5. Main flow

Open the schedule, optionally filter by course, and select View for details. Use the session form to create or edit, or select Delete and confirm.

## 6. Non-functional requirements

- The schedule and form fit a 375 px viewport without horizontal scrolling.
- API errors use a JSON object with an `error` string.
- A clean database can be initialized using the committed migration.

## 7. Out of scope for M1

- Sign-in, FPT account verification, authorization and session membership.
- Shared checklists, resources, AI generation and mentor ratings.
- Payments, notifications, public hosting and PostgreSQL deployment.

## 8. Constraints

Deliver the local scaffold before Session 3 using npm workspaces, React/Vite, Express, TypeScript, Prisma/SQLite and Zod. The demo requires no paid services.

## 9. Open questions for the team

- Which courses and exam types should the pilot cover?
- Should enrollment require FPT email verification?
- Should joining be immediate or require host approval?

The scaffold assumes one local workspace, course codes in the format above and a meeting link or campus location. The team can confirm these decisions during PR review.
