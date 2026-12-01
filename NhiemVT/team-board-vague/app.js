const STORAGE_KEY = "team_board_vague_tasks";

let tasks = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

if (tasks.length === 0) {
  tasks = [
    { id: 1, title: "Set up project repo", assignee: "Alex", priority: "high", status: "done" },
    { id: 2, title: "Design database schema", assignee: "Sam", priority: "medium", status: "in-progress" },
    { id: 3, title: "Write API endpoints", assignee: "", priority: "low", status: "todo" },
  ];
  save();
}

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function render() {
  const statuses = ["todo", "in-progress", "done"];
  statuses.forEach((status) => {
    const list = document.getElementById(`list-${status}`);
    const count = document.getElementById(`count-${status}`);
    const filtered = tasks.filter((t) => t.status === status);
    count.textContent = filtered.length;
    list.innerHTML = "";

    filtered.forEach((task) => {
      const card = document.createElement("div");
      card.className = "card";

      const title = document.createElement("div");
      title.className = "card-title";
      title.textContent = task.title;

      const meta = document.createElement("div");
      meta.className = "card-meta";
      meta.innerHTML = `<span>${task.assignee ? escapeHtml(task.assignee) : "Unassigned"}</span>
        <span class="badge ${task.priority}">${task.priority}</span>`;

      const actions = document.createElement("div");
      actions.className = "card-actions";

      if (status !== "todo") {
        const btn = document.createElement("button");
        btn.textContent = "← To Do";
        btn.onclick = () => moveTask(task.id, "todo");
        actions.appendChild(btn);
      }
      if (status !== "in-progress") {
        const btn = document.createElement("button");
        btn.textContent = "In Progress";
        btn.onclick = () => moveTask(task.id, "in-progress");
        actions.appendChild(btn);
      }
      if (status !== "done") {
        const btn = document.createElement("button");
        btn.textContent = "Done →";
        btn.onclick = () => moveTask(task.id, "done");
        actions.appendChild(btn);
      }

      const del = document.createElement("button");
      del.className = "delete";
      del.textContent = "Delete";
      del.onclick = () => deleteTask(task.id);
      actions.appendChild(del);

      card.append(title, meta, actions);
      list.appendChild(card);
    });
  });
}

function escapeHtml(str) {
  return str.replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[c]));
}

function moveTask(id, newStatus) {
  const task = tasks.find((t) => t.id === id);
  if (task) {
    task.status = newStatus;
    save();
    render();
  }
}

function deleteTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  save();
  render();
}

document.getElementById("task-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const titleEl = document.getElementById("task-title");
  const assigneeEl = document.getElementById("task-assignee");
  const priorityEl = document.getElementById("task-priority");

  const title = titleEl.value.trim();
  if (!title) return;

  tasks.push({
    id: Date.now(),
    title,
    assignee: assigneeEl.value.trim(),
    priority: priorityEl.value,
    status: "todo",
  });
  save();
  render();
  titleEl.value = "";
  assigneeEl.value = "";
});

render();
