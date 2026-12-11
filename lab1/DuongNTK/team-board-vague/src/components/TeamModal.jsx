import React, { useEffect, useState } from 'react';
import { UserPlus, X } from 'lucide-react';

const AVATAR_COLORS = ['#6366f1', '#ec4899', '#10b981', '#f59e0b', '#06b6d4', '#8b5cf6', '#ef4444'];

function getInitials(name) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'TM';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function TeamModal({ members, tasks, onAddMember, onClose }) {
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Member name is required.');
      return;
    }
    const color = AVATAR_COLORS[members.length % AVATAR_COLORS.length];
    onAddMember({
      id: `member-${Date.now()}`,
      name: trimmedName,
      role: role.trim() || 'Team Member',
      initials: getInitials(trimmedName),
      color,
    });
    setName('');
    setRole('');
    setError('');
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="team-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel narrow">
        <div className="modal-header">
          <h2 id="team-modal-title" className="modal-title">
            Team Roster ({members.length})
          </h2>
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={onClose}
            aria-label="Close team modal"
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div className="member-list">
            {members.map((member) => {
              const assignedCount = tasks.filter((t) => t.assigneeId === member.id).length;
              return (
                <div key={member.id} className="member-row">
                  <div className="member-info">
                    <span
                      className="avatar avatar-md"
                      style={{ backgroundColor: member.color }}
                      aria-hidden="true"
                    >
                      {member.initials}
                    </span>
                    <div>
                      <div className="member-name">{member.name}</div>
                      <div className="member-role">{member.role}</div>
                    </div>
                  </div>
                  <span className="member-count">
                    {assignedCount} {assignedCount === 1 ? 'task' : 'tasks'}
                  </span>
                </div>
              );
            })}
          </div>

          <form onSubmit={handleSubmit} className="section-divider" noValidate>
            <h3 className="section-heading">
              <UserPlus size={15} />
              <span>Add Team Member</span>
            </h3>

            <div className="form-field">
              <label htmlFor="member-name-input" className="form-label">
                <span>
                  Full Name <span className="required-star">*</span>
                </span>
              </label>
              <input
                id="member-name-input"
                type="text"
                className={`form-input ${error ? 'invalid' : ''}`}
                placeholder="e.g., Priya Nair"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (error && e.target.value.trim()) setError('');
                }}
              />
              {error && <p className="form-error">{error}</p>}
            </div>

            <div className="form-field">
              <label htmlFor="member-role-input" className="form-label">
                <span>Role</span>
                <span className="optional-hint">Optional</span>
              </label>
              <input
                id="member-role-input"
                type="text"
                className="form-input"
                placeholder="e.g., Product Manager"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-primary">
              <UserPlus size={15} />
              <span>Add to Team</span>
            </button>
          </form>
        </div>

        <div className="modal-footer">
          <div className="modal-footer-right">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
