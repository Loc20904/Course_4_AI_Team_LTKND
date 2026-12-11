import React, { useState } from 'react';
import ReactDOM from 'react-dom/client';
import './style.css';

type TaskStatus = 'todo' | 'doing' | 'done';

interface Task {
  id: string;
  title: string;
  assignee?: string;
  status: TaskStatus;
  createdAt: string;
}

const STORAGE_KEY = 'team-board.tasks.v1';
const MAX_TITLE_LENGTH = 80;
const MAX_ASSIGNEE_LENGTH = 40;

const COLUMNS: ReadonlyArray<{ status: TaskStatus; label: string }> = [
  { status: 'todo', label: 'To do' },
  { status: 'doing', label: 'Doing' },
  { status: 'done', label: 'Done' },
];

function isValidStatus(value: unknown): value is TaskStatus {
  return value === 'todo' || value === 'doing' || value === 'done';
}

function createTaskId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function sanitizeTask(raw: unknown): Task | null {
  if (typeof raw !== 'object' || raw === null) {
    return null;
  }

  const record = raw as Record<string, unknown>;
  if (typeof record.title !== 'string') {
    return null;
  }

  const title = record.title.trim();
  if (title.length === 0 || title.length > MAX_TITLE_LENGTH) {
    return null;
  }

  if (!isValidStatus(record.status)) {
    return null;
  }

  const id =
    typeof record.id === 'string' && record.id.trim().length > 0
      ? record.id.trim()
      : createTaskId();

  const assignee =
    typeof record.assignee === 'string' && record.assignee.trim().length > 0
      ? record.assignee.trim().slice(0, MAX_ASSIGNEE_LENGTH)
      : undefined;

  const createdAt =
    typeof record.createdAt === 'string' && !Number.isNaN(Date.parse(record.createdAt))
      ? record.createdAt
      : new Date().toISOString();

  return assignee
    ? { id, title, assignee, status: record.status, createdAt }
    : { id, title, status: record.status, createdAt };
}

function loadTasks(): Task[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    const seenIds = new Set<string>();
    const validTasks: Task[] = [];

    for (const item of parsed) {
      const task = sanitizeTask(item);
      if (!task) {
        continue;
      }
      if (seenIds.has(task.id)) {
        task.id = createTaskId();
      }
      seenIds.add(task.id);
      validTasks.push(task);
    }

    return validTasks;
  } catch {
    return [];
  }
}

function saveTasks(tasks: Task[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // Ignore storage quota or private-browsing errors so the UI remains usable.
  }
}

function formatCreatedDate(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return 'Unknown date';
  }
  return new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(parsed);
}

function App() {
  const [tasks, setTasks] = useState<Task[]>(() => loadTasks());
  const [title, setTitle] = useState('');
  const [assignee, setAssignee] = useState('');
  const [status, setStatus] = useState<TaskStatus>('todo');
  const [error, setError] = useState('');

  const updateTasks = (updater: (prev: Task[]) => Task[]) => {
    setTasks((prev) => {
      const next = updater(prev);
      saveTasks(next);
      return next;
    });
  };

  const handleTitleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const nextValue = event.target.value.slice(0, MAX_TITLE_LENGTH);
    setTitle(nextValue);
    if (error) {
      setError('');
    }
  };

  const handleAddTask = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedTitle = title.trim();
    if (trimmedTitle.length === 0) {
      setError('Task title is required and cannot be empty or whitespace only.');
      return;
    }

    if (trimmedTitle.length > MAX_TITLE_LENGTH) {
      setError(`Task title must be at most ${MAX_TITLE_LENGTH} characters.`);
      return;
    }

    const trimmedAssignee = assignee.trim().slice(0, MAX_ASSIGNEE_LENGTH);
    const newTask: Task = {
      id: createTaskId(),
      title: trimmedTitle,
      ...(trimmedAssignee ? { assignee: trimmedAssignee } : {}),
      status,
      createdAt: new Date().toISOString(),
    };

    updateTasks((prev) => [newTask, ...prev]);
    setTitle('');
    setAssignee('');
    setStatus('todo');
    setError('');
  };

  const handleMoveTask = (taskId: string, nextStatus: TaskStatus) => {
    updateTasks((prev) =>
      prev.map((task) => (task.id === taskId ? { ...task, status: nextStatus } : task)),
    );
  };

  const handleDeleteTask = (taskId: string) => {
    updateTasks((prev) => prev.filter((task) => task.id !== taskId));
  };

  return (
    <div className="app">
      <header className="header">
        <div>
          <h1>Team Board</h1>
          <p className="subtitle">Lightweight task tracker saved automatically in this browser.</p>
        </div>
        <span className="total-badge" aria-live="polite">
          {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}
        </span>
      </header>

      <section className="composer" aria-label="Add a new task">
        <form className="task-form" onSubmit={handleAddTask} noValidate>
          <div className="field field-title">
            <div className="label-row">
              <label htmlFor="task-title">Task title *</label>
              <span className="char-count" aria-live="polite">
                {title.length}/{MAX_TITLE_LENGTH}
              </span>
            </div>
            <input
              id="task-title"
              type="text"
              value={title}
              onChange={handleTitleChange}
              maxLength={MAX_TITLE_LENGTH}
              placeholder="e.g. Write PRD draft"
              aria-invalid={error ? 'true' : 'false'}
              aria-describedby={error ? 'title-error' : undefined}
              required
            />
          </div>

          <div className="field field-assignee">
            <label htmlFor="task-assignee">Assignee (optional)</label>
            <input
              id="task-assignee"
              type="text"
              value={assignee}
              onChange={(event) => setAssignee(event.target.value.slice(0, MAX_ASSIGNEE_LENGTH))}
              maxLength={MAX_ASSIGNEE_LENGTH}
              placeholder="e.g. Lan"
            />
          </div>

          <div className="field field-status">
            <label htmlFor="task-status">Column</label>
            <select
              id="task-status"
              value={status}
              onChange={(event) => {
                const value = event.target.value;
                if (isValidStatus(value)) {
                  setStatus(value);
                }
              }}
            >
              {COLUMNS.map((col) => (
                <option key={col.status} value={col.status}>
                  {col.label}
                </option>
              ))}
            </select>
          </div>

          <button type="submit" className="btn-primary">
            Add task
          </button>
        </form>

        {error && (
          <p id="title-error" className="error-message" role="alert">
            {error}
          </p>
        )}
      </section>

      <main className="board" aria-label="Task columns">
        {COLUMNS.map((column) => {
          const columnTasks = tasks.filter((task) => task.status === column.status);
          return (
            <section
              key={column.status}
              className={`column column-${column.status}`}
              aria-label={column.label}
            >
              <div className="column-header">
                <h2>{column.label}</h2>
                <span className="column-count">{columnTasks.length}</span>
              </div>

              {columnTasks.length === 0 ? (
                <p className="empty-state">No tasks in {column.label}.</p>
              ) : (
                <ul className="task-list">
                  {columnTasks.map((task) => (
                    <li key={task.id} className="task-card">
                      <h3 className="task-title">{task.title}</h3>

                      <div className="task-meta">
                        <span className={task.assignee ? 'assignee-tag' : 'assignee-empty'}>
                          {task.assignee ? `Assignee: ${task.assignee}` : 'Unassigned'}
                        </span>
                        <time className="task-date" dateTime={task.createdAt}>
                          {formatCreatedDate(task.createdAt)}
                        </time>
                      </div>

                      <div className="task-actions">
                        <div className="move-group">
                          {COLUMNS.filter((target) => target.status !== task.status).map(
                            (target) => (
                              <button
                                key={target.status}
                                type="button"
                                className="btn-move"
                                onClick={() => handleMoveTask(task.id, target.status)}
                              >
                                Move to {target.label}
                              </button>
                            ),
                          )}
                        </div>
                        <button
                          type="button"
                          className="btn-delete"
                          onClick={() => handleDeleteTask(task.id)}
                          aria-label={`Delete task ${task.title}`}
                        >
                          Delete
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </main>
    </div>
  );
}

const rootElement = document.getElementById('root');
if (rootElement) {
  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  );
}
