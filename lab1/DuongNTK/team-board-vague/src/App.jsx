import React, { useEffect, useMemo, useState } from 'react';
import { COLUMNS, DEFAULT_TAGS, PRIORITIES } from './data/initialData';
import {
  clearBoardState,
  getDefaultState,
  loadBoardState,
  saveBoardState,
} from './utils/storage';
import Header from './components/Header';
import FilterBar from './components/FilterBar';
import BoardColumn from './components/BoardColumn';
import TaskModal from './components/TaskModal';
import TeamModal from './components/TeamModal';

const PRIORITY_RANK = Object.fromEntries(PRIORITIES.map((p, idx) => [p.id, idx]));

const DEFAULT_FILTERS = {
  search: '',
  assignee: 'all',
  priority: 'all',
  tag: 'all',
  onlyMine: false,
  sortBy: 'newest',
};

export default function App() {
  const [boardState, setBoardState] = useState(() => loadBoardState());
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [draggingTaskId, setDraggingTaskId] = useState(null);
  const [modalState, setModalState] = useState({ open: false, mode: 'create', task: null, defaultStatus: 'todo' });
  const [teamModalOpen, setTeamModalOpen] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const { tasks, members, currentUserId, theme } = boardState;

  useEffect(() => {
    saveBoardState(boardState);
  }, [boardState]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    if (!toastMessage) return undefined;
    const timer = window.setTimeout(() => setToastMessage(''), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const showToast = (msg) => setToastMessage(msg);

  const allTags = useMemo(() => {
    const tagSet = new Set(DEFAULT_TAGS);
    tasks.forEach((t) => (t.tags || []).forEach((tag) => tagSet.add(tag)));
    return Array.from(tagSet);
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    const query = filters.search.trim().toLowerCase();

    const matched = tasks.filter((task) => {
      if (query) {
        const inTitle = task.title.toLowerCase().includes(query);
        const inDesc = (task.description || '').toLowerCase().includes(query);
        const inTags = (task.tags || []).some((tag) => tag.toLowerCase().includes(query));
        if (!inTitle && !inDesc && !inTags) return false;
      }

      if (filters.onlyMine && task.assigneeId !== currentUserId) {
        return false;
      }

      if (!filters.onlyMine && filters.assignee !== 'all') {
        if (filters.assignee === 'unassigned') {
          if (task.assigneeId) return false;
        } else if (task.assigneeId !== filters.assignee) {
          return false;
        }
      }

      if (filters.priority !== 'all' && task.priority !== filters.priority) {
        return false;
      }

      if (filters.tag !== 'all' && !(task.tags || []).includes(filters.tag)) {
        return false;
      }

      return true;
    });

    return [...matched].sort((a, b) => {
      if (filters.sortBy === 'priority') {
        return (PRIORITY_RANK[a.priority] ?? 99) - (PRIORITY_RANK[b.priority] ?? 99);
      }
      if (filters.sortBy === 'dueDate') {
        if (!a.dueDate && !b.dueDate) return 0;
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return a.dueDate.localeCompare(b.dueDate);
      }
      return (b.createdAt || '').localeCompare(a.createdAt || '');
    });
  }, [tasks, filters, currentUserId]);

  const handleOpenNewTask = (defaultStatus = 'todo') => {
    setModalState({ open: true, mode: 'create', task: null, defaultStatus });
  };

  const handleOpenEditTask = (task) => {
    setModalState({ open: true, mode: 'edit', task, defaultStatus: task.status });
  };

  const handleCloseTaskModal = () => {
    setModalState((prev) => ({ ...prev, open: false }));
  };

  const handleSaveTask = (taskInput) => {
    const now = new Date().toISOString();
    if (taskInput.id) {
      setBoardState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskInput.id
            ? { ...t, ...taskInput, updatedAt: now }
            : t
        ),
      }));
      showToast('Task updated');
    } else {
      const newTask = {
        ...taskInput,
        id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        createdAt: now,
        updatedAt: now,
      };
      setBoardState((prev) => ({
        ...prev,
        tasks: [newTask, ...prev.tasks],
      }));
      showToast('Task created');
    }
    handleCloseTaskModal();
  };

  const handleMoveTask = (taskId, targetStatus) => {
    const existing = tasks.find((t) => t.id === taskId);
    if (!existing || existing.status === targetStatus) return;

    const targetCol = COLUMNS.find((c) => c.id === targetStatus);
    setBoardState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId
          ? { ...t, status: targetStatus, updatedAt: new Date().toISOString() }
          : t
      ),
    }));
    if (targetCol) {
      showToast(`Moved to ${targetCol.title}`);
    }
  };

  const handleDeleteTask = (taskId) => {
    setBoardState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== taskId),
    }));
    if (modalState.open && modalState.task?.id === taskId) {
      handleCloseTaskModal();
    }
    showToast('Task deleted');
  };

  const handleDragStart = (e, taskId) => {
    setDraggingTaskId(taskId);
    e.dataTransfer.setData('text/plain', taskId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragEnd = () => {
    setDraggingTaskId(null);
  };

  const handleDropTask = (taskId, targetColumnId) => {
    setDraggingTaskId(null);
    handleMoveTask(taskId, targetColumnId);
  };

  const handleAddMember = (member) => {
    setBoardState((prev) => ({
      ...prev,
      members: [...prev.members, member],
    }));
    showToast(`Added ${member.name} to team`);
  };

  const handleConfirmReset = () => {
    clearBoardState();
    const fresh = getDefaultState();
    setBoardState(fresh);
    setFilters(DEFAULT_FILTERS);
    setResetConfirmOpen(false);
    showToast('Demo board restored');
  };

  return (
    <div className="app-shell">
      <Header
        tasks={tasks}
        members={members}
        currentUserId={currentUserId}
        theme={theme}
        onSelectUser={(userId) =>
          setBoardState((prev) => ({ ...prev, currentUserId: userId }))
        }
        onToggleTheme={() =>
          setBoardState((prev) => ({
            ...prev,
            theme: prev.theme === 'dark' ? 'light' : 'dark',
          }))
        }
        onOpenNewTask={handleOpenNewTask}
        onOpenTeamModal={() => setTeamModalOpen(true)}
        onResetBoard={() => setResetConfirmOpen(true)}
      />

      <main className="main-content">
        <FilterBar
          filters={filters}
          members={members}
          allTags={allTags}
          onChangeFilters={(patch) =>
            setFilters((prev) => ({ ...prev, ...patch }))
          }
          onResetFilters={() => setFilters(DEFAULT_FILTERS)}
        />

        <div className="board-grid" role="region" aria-label="Task board columns">
          {COLUMNS.map((column) => (
            <BoardColumn
              key={column.id}
              column={column}
              tasks={filteredTasks.filter((t) => t.status === column.id)}
              members={members}
              draggingTaskId={draggingTaskId}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
              onDropTask={handleDropTask}
              onOpenNewTask={handleOpenNewTask}
              onOpenTask={handleOpenEditTask}
              onMoveTask={handleMoveTask}
              onDeleteTask={handleDeleteTask}
            />
          ))}
        </div>
      </main>

      {modalState.open && (
        <TaskModal
          mode={modalState.mode}
          initialTask={modalState.task}
          defaultStatus={modalState.defaultStatus}
          members={members}
          currentUserId={currentUserId}
          allTags={allTags}
          onClose={handleCloseTaskModal}
          onSave={handleSaveTask}
          onDelete={handleDeleteTask}
        />
      )}

      {teamModalOpen && (
        <TeamModal
          members={members}
          tasks={tasks}
          onAddMember={handleAddMember}
          onClose={() => setTeamModalOpen(false)}
        />
      )}

      {resetConfirmOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setResetConfirmOpen(false);
          }}
        >
          <div className="modal-panel narrow">
            <div className="modal-header">
              <h2 id="reset-modal-title" className="modal-title">
                Reset Demo Board?
              </h2>
            </div>
            <div className="modal-body">
              <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                This will replace all current tasks and custom team members with the original sample workspace data.
              </p>
            </div>
            <div className="modal-footer">
              <div className="modal-footer-right">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setResetConfirmOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={handleConfirmReset}
                >
                  Reset Board
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {toastMessage && (
        <div className="toast-banner" role="status" aria-live="polite">
          {toastMessage}
        </div>
      )}
    </div>
  );
}
