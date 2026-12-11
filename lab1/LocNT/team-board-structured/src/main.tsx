import { FormEvent, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";

type Status = "todo" | "doing" | "done";

type Task = {
  id: string;
  title: string;
  assignee: string;
  status: Status;
  createdAt: string;
};

const STORAGE_KEY = "team-board-tasks";
const columns: { status: Status; title: string; empty: string }[] = [
  { status: "todo", title: "To do", empty: "Nothing planned yet." },
  { status: "doing", title: "Doing", empty: "No work in progress." },
  { status: "done", title: "Done", empty: "No completed tasks yet." },
];

function isTask(value: unknown): value is Task {
  if (!value || typeof value !== "object") return false;
  const task = value as Record<string, unknown>;
  return typeof task.id === "string" && typeof task.title === "string" &&
    task.title.trim().length > 0 && task.title.length <= 80 &&
    typeof task.assignee === "string" &&
    (task.status === "todo" || task.status === "doing" || task.status === "done") &&
    typeof task.createdAt === "string" && !Number.isNaN(Date.parse(task.createdAt));
}

function loadTasks(): Task[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];
    const parsed: unknown = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed.filter(isTask) : [];
  } catch {
    return [];
  }
}

function formatDate(isoDate: string) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(isoDate));
}

function App() {
  const [tasks, setTasks] = useState<Task[]>(loadTasks);
  const [title, setTitle] = useState("");
  const [assignee, setAssignee] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // The board stays usable if storage is unavailable or full.
    }
  }, [tasks]);

  function addTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setError("A task title is required.");
      return;
    }
    const now = new Date().toISOString();
    setTasks((current) => [...current, {
      id: crypto.randomUUID(), title: cleanTitle, assignee: assignee.trim(), status: "todo", createdAt: now,
    }]);
    setTitle("");
    setAssignee("");
    setError("");
  }

  function moveTask(id: string, status: Status) {
    setTasks((current) => current.map((task) => task.id === id ? { ...task, status } : task));
  }

  function deleteTask(id: string) {
    setTasks((current) => current.filter((task) => task.id !== id));
  }

  return <main className="app-shell">
    <header>
      <p className="eyebrow">Small team workspace</p>
      <h1>Team Board</h1>
      <p className="intro">Keep your next steps visible and moving.</p>
    </header>

    <form className="task-form" onSubmit={addTask} noValidate>
      <label>
        Task title <span aria-hidden="true">*</span>
        <input value={title} onChange={(event) => { setTitle(event.target.value); setError(""); }} maxLength={80} required placeholder="e.g. Write PRD draft" aria-describedby="title-help title-error" />
      </label>
      <label>
        Assignee <span className="optional">(optional)</span>
        <input value={assignee} onChange={(event) => setAssignee(event.target.value)} placeholder="e.g. Lan" />
      </label>
      <div className="form-action">
        <button type="submit">Add task</button>
        <span id="title-help">{title.length}/80 characters</span>
      </div>
      {error && <p id="title-error" className="error" role="alert">{error}</p>}
    </form>

    <section className="board" aria-label="Task board">
      {columns.map((column) => {
        const columnTasks = tasks.filter((task) => task.status === column.status);
        return <section className="column" key={column.status}>
          <div className="column-heading"><h2>{column.title}</h2><span>{columnTasks.length}</span></div>
          <div className="cards">
            {columnTasks.length === 0 && <p className="empty">{column.empty}</p>}
            {columnTasks.map((task) => <article className="task-card" key={task.id}>
              <h3>{task.title}</h3>
              {task.assignee && <p className="assignee">Assigned to {task.assignee}</p>}
              <p className="created">Created {formatDate(task.createdAt)}</p>
              <div className="card-actions">
                <label className="visually-hidden" htmlFor={`status-${task.id}`}>Move {task.title}</label>
                <select id={`status-${task.id}`} value={task.status} onChange={(event) => moveTask(task.id, event.target.value as Status)}>
                  {columns.map(({ status, title: columnTitle }) => <option key={status} value={status}>{columnTitle}</option>)}
                </select>
                <button className="delete" type="button" onClick={() => deleteTask(task.id)}>Delete</button>
              </div>
            </article>)}
          </div>
        </section>;
      })}
    </section>
  </main>;
}

createRoot(document.getElementById("root")!).render(<App />);
