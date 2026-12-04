import { FormEvent, useEffect, useState } from "react";
import "./App.css";

export interface ChecklistItem {
  id: number;
  topic: string;
  completed: boolean;
  sessionId: number;
}

export interface StudySession {
  id: number;
  courseCode: string;
  title: string;
  schedule: string;
  mode: "online" | "on-campus";
  checklist?: ChecklistItem[];
}

export default function App() {
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [filterCourse, setFilterCourse] = useState("");
  const [courseCode, setCourseCode] = useState("PRO192");
  const [title, setTitle] = useState("");
  const [schedule, setSchedule] = useState("2026-12-10 19:00");
  const [mode, setMode] = useState<"online" | "on-campus">("online");
  const [error, setError] = useState("");
  const [topicInputs, setTopicInputs] = useState<Record<number, string>>({});

  async function fetchSessions(course = filterCourse) {
    const query = course.trim() ? `?course=${encodeURIComponent(course.trim())}` : "";
    const res = await fetch(`/api/sessions${query}`);
    if (res.ok) {
      const data: StudySession[] = await res.json();
      setSessions(data);
    }
  }

  useEffect(() => {
    void fetchSessions("");
  }, []);

  async function handleCreateSession(e: FormEvent) {
    e.preventDefault();
    setError("");

    const res = await fetch("/api/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ courseCode, title, schedule, mode }),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({ error: "Failed to create session" }));
      setError(data.error || "Failed to create session");
      return;
    }

    setTitle("");
    await fetchSessions(filterCourse);
  }

  async function handleDeleteSession(id: number) {
    const res = await fetch(`/api/sessions/${id}`, { method: "DELETE" });
    if (res.ok) {
      await fetchSessions(filterCourse);
    }
  }

  async function handleAddTopic(sessionId: number) {
    const topic = (topicInputs[sessionId] ?? "").trim();
    if (!topic) return;

    const res = await fetch(`/api/sessions/${sessionId}/checklist`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topic }),
    });
    if (res.ok) {
      setTopicInputs((prev) => ({ ...prev, [sessionId]: "" }));
      await fetchSessions(filterCourse);
    }
  }

  async function handleToggleTopic(item: ChecklistItem) {
    const res = await fetch(`/api/checklist/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed: !item.completed }),
    });
    if (res.ok) {
      await fetchSessions(filterCourse);
    }
  }

  return (
    <div className="container">
      <header className="header">
        <h1>StudyMatch</h1>
        <p>Course-specific study sessions & shared checklists for FPT students</p>
      </header>

      <section className="card">
        <h2>Create Study Session</h2>
        <form onSubmit={handleCreateSession} className="form-grid">
          <label>
            Course Code
            <input
              aria-label="Course Code"
              value={courseCode}
              onChange={(e) => setCourseCode(e.target.value.toUpperCase())}
              placeholder="PRO192"
            />
          </label>
          <label>
            Session Title
            <input
              aria-label="Session Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. OOP Polymorphism Review"
            />
          </label>
          <label>
            Schedule
            <input
              aria-label="Schedule"
              value={schedule}
              onChange={(e) => setSchedule(e.target.value)}
            />
          </label>
          <label>
            Mode
            <select
              aria-label="Mode"
              value={mode}
              onChange={(e) => setMode(e.target.value as "online" | "on-campus")}
            >
              <option value="online">Online</option>
              <option value="on-campus">On-campus</option>
            </select>
          </label>
          <button type="submit">Create Session</button>
        </form>
        {error && <p role="alert" className="error">{error}</p>}
      </section>

      <section className="filter-bar">
        <label>
          Filter by course:
          <input
            aria-label="Filter by course"
            value={filterCourse}
            onChange={(e) => {
              const val = e.target.value.toUpperCase();
              setFilterCourse(val);
              void fetchSessions(val);
            }}
            placeholder="All courses (e.g. PRO192)"
          />
        </label>
      </section>

      <main className="session-list">
        {sessions.length === 0 ? (
          <p>No study sessions yet.</p>
        ) : (
          sessions.map((s) => (
            <article key={s.id} className="card session-card">
              <div className="session-head">
                <div>
                  <span className="badge">{s.courseCode}</span>
                  <h3>{s.title}</h3>
                  <p className="meta">
                    {s.schedule} · {s.mode}
                  </p>
                </div>
                <button
                  type="button"
                  className="danger"
                  onClick={() => handleDeleteSession(s.id)}
                >
                  Delete Session
                </button>
              </div>

              <div className="checklist">
                <h4>Topic Checklist</h4>
                <ul>
                  {(s.checklist ?? []).map((item) => (
                    <li key={item.id}>
                      <label>
                        <input
                          type="checkbox"
                          checked={item.completed}
                          onChange={() => handleToggleTopic(item)}
                        />
                        <span className={item.completed ? "done" : ""}>{item.topic}</span>
                      </label>
                    </li>
                  ))}
                </ul>
                <div className="topic-add">
                  <input
                    aria-label={`New topic for ${s.title}`}
                    placeholder="Add review topic..."
                    value={topicInputs[s.id] ?? ""}
                    onChange={(e) =>
                      setTopicInputs((prev) => ({ ...prev, [s.id]: e.target.value }))
                    }
                  />
                  <button type="button" onClick={() => handleAddTopic(s.id)}>
                    Add Topic
                  </button>
                </div>
              </div>
            </article>
          ))
        )}
      </main>
    </div>
  );
}
