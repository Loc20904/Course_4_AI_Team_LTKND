import { FormEvent, useEffect, useState } from "react";
import { COLUMNS, MAX_TITLE_LENGTH, Task, TaskStatus } from "./types";
import { loadTasks, saveTasks } from "./storage";
import "./App.css";

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(() => loadTasks());
  const [title, setTitle] = useState("");
  const [assignee, setAssignee] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  function handleAdd(e: FormEvent) {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError("Title is required.");
      return;
    }
    if (trimmedTitle.length > MAX_TITLE_LENGTH) {
      setError(`Title must be at most ${MAX_TITLE_LENGTH} characters.`);
      return;
    }

    const newTask: Task = {
      id: crypto.randomUUID(),
      title: trimmedTitle,
      assignee: assignee.trim() || undefined,
      status: "todo",
      createdAt: new Date().toLocaleDateString("en-CA"),
    };

    setTasks((prev) => [newTask, ...prev]);
    setTitle("");
    setAssignee("");
    setError("");
  }

  function moveTask(id: string, status: TaskStatus) {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
  }

  function deleteTask(id: string) {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }

  return (
    <div className="app">
      <header className="header">
        <h1>Team Board</h1>
        <form className="task-form" onSubmit={handleAdd} noValidate>
          <div className="field">
            <input
              type="text"
              placeholder="Task title (required, max 80 chars)"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError("");
              }}
              aria-label="Task title"
            />
            <span className="char-count">
              {title.trim().length}/{MAX_TITLE_LENGTH}
            </span>
          </div>
          <input
            type="text"
            placeholder="Assignee (optional)"
            value={assignee}
            onChange={(e) => setAssignee(e.target.value)}
            aria-label="Assignee"
          />
          <button type="submit">Add Task</button>
        </form>
        {error && <p className="error">{error}</p>}
      </header>

      <main className="board">
        {COLUMNS.map((col) => {
          const colTasks = tasks.filter((t) => t.status === col.key);
          return (
            <section key={col.key} className="column">
              <h2>
                {col.label} <span className="count">{colTasks.length}</span>
              </h2>
              <div className="task-list">
                {colTasks.length === 0 ? (
                  <p className="empty">No tasks yet.</p>
                ) : (
                  colTasks.map((task) => (
                    <article key={task.id} className="card">
                      <p className="card-title">{task.title}</p>
                      <p className="card-meta">
                        <span>{task.assignee ?? "Unassigned"}</span>
                        <span>{task.createdAt}</span>
                      </p>
                      <div className="card-actions">
                        {COLUMNS.filter((c) => c.key !== task.status).map((target) => (
                          <button
                            key={target.key}
                            type="button"
                            onClick={() => moveTask(task.id, target.key)}
                          >
                            Move to {target.label}
                          </button>
                        ))}
                        <button
                          type="button"
                          className="delete-btn"
                          onClick={() => deleteTask(task.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </article>
                  ))
                )}
              </div>
            </section>
          );
        })}
      </main>
    </div>
  );
}
