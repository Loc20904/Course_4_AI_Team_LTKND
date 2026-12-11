import React from 'react';
import {
  Kanban,
  Moon,
  Plus,
  RotateCcw,
  Sun,
  Users,
} from 'lucide-react';

export default function Header({
  tasks,
  members,
  currentUserId,
  theme,
  onSelectUser,
  onToggleTheme,
  onOpenNewTask,
  onOpenTeamModal,
  onResetBoard,
}) {
  const totalCount = tasks.length;
  const doneCount = tasks.filter((t) => t.status === 'done').length;
  const inProgressCount = tasks.filter((t) => t.status === 'in-progress').length;
  const completionPct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;
  const currentUser = members.find((m) => m.id === currentUserId) || members[0];

  return (
    <header className="app-header">
      <div className="header-inner">
        <div className="brand-group">
          <div className="brand-logo" aria-hidden="true">
            <Kanban size={20} />
          </div>
          <div>
            <h1 className="brand-title">PulseBoard</h1>
            <p className="brand-subtitle">Team Task &amp; Sprint Workspace</p>
          </div>
        </div>

        <div className="header-stats" aria-label="Board progress summary">
          <span className="stat-item">
            Total <strong>{totalCount}</strong>
          </span>
          <span className="stat-item">
            Active <strong>{inProgressCount}</strong>
          </span>
          <span className="stat-item">
            Done <strong>{doneCount}</strong>
          </span>
          <span className="stat-item">
            <span className="progress-track" aria-hidden="true">
              <span className="progress-fill" style={{ width: `${completionPct}%` }} />
            </span>
            <strong>{completionPct}%</strong>
          </span>
        </div>

        <div className="header-actions">
          <div className="user-switcher" title="Active team member">
            {currentUser && (
              <span
                className="avatar avatar-xs"
                style={{ backgroundColor: currentUser.color }}
                aria-hidden="true"
              >
                {currentUser.initials}
              </span>
            )}
            <select
              aria-label="Active team member"
              value={currentUserId}
              onChange={(e) => onSelectUser(e.target.value)}
            >
              {members.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={onOpenTeamModal}
            title="Manage team members"
          >
            <Users size={15} />
            <span>Team ({members.length})</span>
          </button>

          <button
            type="button"
            className="btn btn-secondary btn-icon"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          <button
            type="button"
            className="btn btn-secondary btn-icon"
            onClick={onResetBoard}
            aria-label="Reset demo board"
            title="Reset demo tasks"
          >
            <RotateCcw size={15} />
          </button>

          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onOpenNewTask('todo')}
          >
            <Plus size={16} />
            <span>New Task</span>
          </button>
        </div>
      </div>
    </header>
  );
}
