# Problem Statement – LTKND

> One page maximum. Due end of Session 1 (M0). Commit as `docs/problem-statement.md`.

## Team

| Name                   | Student ID | Starting role          |
| ---------------------- | ---------- | ---------------------- |
| Nguyễn Thành Lộc       | DE180158   | Product/Spec owner     |
| Võ Thành Nhiệm         | DE18148    | Tech lead              |
| Lê Trí Trung           | DE190286   | QA/Test lead           |
| Võ Quang Đăng Khoa     | DE180127   | Security & DevOps lead |
| Nguyễn Thị Khánh Dương | DE180079   | Reviewer (5th member)  |

## 1. Who is the user?

First- and second-year FPT University students (SE/IT majors) preparing for practical and final exams in core courses such as **PRO192**, **CSD201**, and **OSG202**, along with senior students willing to host peer-tutoring or group review sessions.

## 2. What is their pain?

Today, students look for study partners or tutors in noisy Facebook and Zalo groups. Requests are quickly buried under memes, housing posts, and unrelated chatter. There is no way to filter by course code, exam type (PE/FE), or available time slots, and even when a group forms, they have no shared study plan or structured checklist—leading to wasted time and abandoned sessions.

## 3. Proposed solution

**StudyMatch** is a focused web app where FPT University students create and join course-specific study sessions filtered by course code, schedule, and format (online or on-campus). Each session provides a shared workspace with a structured topic checklist and resource links, plus a built-in AI study assistant that generates tailored review checklists and practice questions from the session's course and target topics.

## 4. Why now / why us?

As FPT students who have taken these courses, we know the exact exam pain points and course structures. The MVP—session matching, shared checklists, and LLM-generated practice questions—is well-scoped for a 9-week build using React, Node.js, SQLite/PostgreSQL, and a standard LLM API. Beyond Course 4, StudyMatch has a clear path into **EXE101** as a verified peer-tutoring marketplace with mentor ratings, paid micro-sessions, and campus-wide adoption.

## 5. First guess at the main user flow

1. Student signs in with their FPT account/email and selects target courses (e.g., `PRO192`, `CSD201`).
2. Student browses open study sessions filtered by course code and time slot, or creates a new session with a topic goal.
3. Host or participants use the AI assistant to generate a session checklist and sample practice questions.
4. Members join the session, check off topics together, and share notes/links in the session workspace.
5. After the session, members mark it complete and rate its helpfulness.

## 6. Risks and open questions

- **Low initial supply of peer mentors:** Why would strong students host sessions? We need to validate whether recognition (badges/leaderboard) or reciprocal study credit is enough before paid tutoring in EXE101.
- **AI-generated question accuracy:** LLM-generated questions for courses like `CSD201` or `PRO192` may be off-syllabus or contain wrong answers; we need clear disclaimers, prompt grounding on course syllabi, and a way for hosts to edit/flag questions.
- **Post-exam retention:** Usage may spike only during PE/FE weeks. Can weekly lab/assignment check-ins keep groups active throughout the semester?
