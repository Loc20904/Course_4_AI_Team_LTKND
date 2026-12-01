import React, { useEffect, useRef, useState } from 'react';
import {
  CheckSquare,
  MessageSquare,
  Plus,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import { COLUMNS, DEFAULT_TAGS, PRIORITIES } from '../data/initialData';
import { formatTimestamp } from '../utils/dateUtils';

export default function TaskModal({
  mode,
  initialTask,
  defaultStatus,
  members,
  currentUserId,
  allTags,
  onClose,
  onSave,
  onDelete,
}) {
  const isEditing = mode === 'edit' && Boolean(initialTask);
  const titleInputRef = useRef(null);

  const [title, setTitle] = useState(initialTask?.title || '');
  const [description, setDescription] = useState(initialTask?.description || '');
  const [status, setStatus] = useState(initialTask?.status || defaultStatus || 'todo');
  const [priority, setPriority] = useState(initialTask?.priority || 'medium');
  const [assigneeId, setAssigneeId] = useState(initialTask?.assigneeId || '');
  const [dueDate, setDueDate] = useState(initialTask?.dueDate || '');
  const [tags, setTags] = useState(initialTask?.tags || []);
  const [customTag, setCustomTag] = useState('');
  const [subtasks, setSubtasks] = useState(initialTask?.subtasks || []);
  const [newSubtask, setNewSubtask] = useState('');
  const [comments, setComments] = useState(initialTask?.comments || []);
  const [newComment, setNewComment] = useState('');
  const [titleError, setTitleError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const availableTags = Array.from(new Set([...DEFAULT_TAGS, ...allTags, ...tags]));

  useEffect(() => {
    titleInputRef.current?.focus();
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const toggleTag = (tag) => {
    setTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleAddCustomTag = () => {
    const trimmed = customTag.trim();
    if (!trimmed) return;
    if (!tags.includes(trimmed)) {
      setTags((prev) => [...prev, trimmed]);
    }
    setCustomTag('');
  };

  const handleAddSubtask = () => {
    const trimmed = newSubtask.trim();
    if (!trimmed) return;
    setSubtasks((prev) => [
      ...prev,
      { id: `st-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, title: trimmed, done: false },
    ]);
    setNewSubtask('');
  };

  const handleToggleSubtask = (id) => {
    setSubtasks((prev) =>
      prev.map((s) => (s.id === id ? { ...s, done: !s.done } : s))
    );
  };

  const handleRemoveSubtask = (id) => {
    setSubtasks((prev) => prev.filter((s) => s.id !== id));
  };

  const handleAddComment = () => {
    const trimmed = newComment.trim();
    if (!trimmed) return;
    setComments((prev) => [
      ...prev,
      {
        id: `cm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        authorId: currentUserId,
        text: trimmed,
        createdAt: new Date().toISOString(),
      },
    ]);
    setNewComment('');
  };

  const handleRemoveComment = (id) => {
    setComments((prev) => prev.filter((c) => c.id !== id));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanedTitle = title.trim();
    if (!cleanedTitle) {
      setTitleError('Task title is required.');
      titleInputRef.current?.focus();
      return;
    }

    onSave({
      id: initialTask?.id,
      title: cleanedTitle,
      description: description.trim(),
      status,
      priority,
      assigneeId: assigneeId || '',
      dueDate: dueDate || '',
      tags,
      subtasks,
      comments,
    });
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel">
        <div className="modal-header">
          <h2 id="task-modal-title" className="modal-title">
            {isEditing ? 'Edit Task' : 'Create New Task'}
          </h2>
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate style={{ display: 'contents' }}>
          <div className="modal-body">
            <div className="form-field">
              <label htmlFor="task-title-input" className="form-label">
                <span>
                  Task Title <span className="required-star">*</span>
                </span>
              </label>
              <input
                ref={titleInputRef}
                id="task-title-input"
                type="text"
                className={`form-input ${titleError ? 'invalid' : ''}`}
                placeholder="e.g., Prepare release checklist for v1.2"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (titleError && e.target.value.trim()) {
                    setTitleError('');
                  }
                }}
                aria-invalid={Boolean(titleError)}
                aria-describedby={titleError ? 'task-title-error' : undefined}
              />
              {titleError && (
                <p id="task-title-error" className="form-error" role="alert">
                  {titleError}
                </p>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="task-desc-input" className="form-label">
                <span>Description</span>
                <span className="optional-hint">Optional</span>
              </label>
              <textarea
                id="task-desc-input"
                className="form-textarea"
                placeholder="Add details, acceptance criteria, or links..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="form-grid-2">
              <div className="form-field">
                <label htmlFor="task-status-select" className="form-label">
                  Column / Status
                </label>
                <select
                  id="task-status-select"
                  className="form-select"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  {COLUMNS.map((col) => (
                    <option key={col.id} value={col.id}>
                      {col.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="task-priority-select" className="form-label">
                  Priority
                </label>
                <select
                  id="task-priority-select"
                  className="form-select"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                >
                  {PRIORITIES.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="task-assignee-select" className="form-label">
                  <span>Assignee</span>
                  <span className="optional-hint">Optional</span>
                </label>
                <select
                  id="task-assignee-select"
                  className="form-select"
                  value={assigneeId}
                  onChange={(e) => setAssigneeId(e.target.value)}
                >
                  <option value="">Unassigned</option>
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.role})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="task-due-input" className="form-label">
                  <span>Due Date</span>
                  <span className="optional-hint">Optional</span>
                </label>
                <div className="date-input-row">
                  <input
                    id="task-due-input"
                    type="date"
                    className="form-input"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                  />
                  {dueDate && (
                    <button
                      type="button"
                      className="btn btn-ghost btn-icon"
                      onClick={() => setDueDate('')}
                      title="Clear due date"
                      aria-label="Clear due date"
                    >
                      <X size={15} />
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="form-field">
              <span className="form-label">
                <span>Tags</span>
                <span className="optional-hint">Click to toggle</span>
              </span>
              <div className="tags-picker">
                {availableTags.map((tag) => {
                  const selected = tags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      className={`tag-option ${selected ? 'selected' : ''}`}
                      onClick={() => toggleTag(tag)}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
              <div className="inline-add-row">
                <input
                  type="text"
                  className="form-input"
                  placeholder="Add custom tag..."
                  value={customTag}
                  onChange={(e) => setCustomTag(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddCustomTag();
                    }
                  }}
                />
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleAddCustomTag}
                >
                  <Plus size={14} />
                  <span>Add Tag</span>
                </button>
              </div>
            </div>

            <div className="section-divider">
              <h3 className="section-heading">
                <CheckSquare size={15} />
                <span>
                  Subtasks ({subtasks.filter((s) => s.done).length}/{subtasks.length})
                </span>
              </h3>

              {subtasks.length > 0 && (
                <div className="subtask-list">
                  {subtasks.map((st) => (
                    <div key={st.id} className="subtask-item">
                      <input
                        type="checkbox"
                        checked={st.done}
                        onChange={() => handleToggleSubtask(st.id)}
                        aria-label={`Toggle subtask ${st.title}`}
                      />
                      <span className={`subtask-text ${st.done ? 'done' : ''}`}>
                        {st.title}
                      </span>
                      <button
                        type="button"
                        className="card-action-btn delete"
                        onClick={() => handleRemoveSubtask(st.id)}
                        aria-label="Remove subtask"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="inline-add-row">
                <input
                  type="text"
                  className="form-input"
                  placeholder="Add a checklist item..."
                  value={newSubtask}
                  onChange={(e) => setNewSubtask(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddSubtask();
                    }
                  }}
                />
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleAddSubtask}
                >
                  <Plus size={14} />
                  <span>Add</span>
                </button>
              </div>
            </div>

            <div className="section-divider">
              <h3 className="section-heading">
                <MessageSquare size={15} />
                <span>Comments ({comments.length})</span>
              </h3>

              {comments.length > 0 && (
                <div className="comment-list">
                  {comments.map((cm) => {
                    const author = members.find((m) => m.id === cm.authorId);
                    return (
                      <div key={cm.id} className="comment-item">
                        <div className="comment-header">
                          <div className="comment-author">
                            <span
                              className="avatar avatar-xs"
                              style={{ backgroundColor: author?.color || '#64748b' }}
                              aria-hidden="true"
                            >
                              {author?.initials || 'TM'}
                            </span>
                            <span>{author?.name || 'Team Member'}</span>
                            <span className="comment-time">
                              {formatTimestamp(cm.createdAt)}
                            </span>
                          </div>
                          <button
                            type="button"
                            className="card-action-btn delete"
                            onClick={() => handleRemoveComment(cm.id)}
                            aria-label="Delete comment"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                        <p className="comment-body">{cm.text}</p>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="inline-add-row">
                <input
                  type="text"
                  className="form-input"
                  placeholder="Write a comment..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddComment();
                    }
                  }}
                />
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleAddComment}
                >
                  <Send size={14} />
                  <span>Post</span>
                </button>
              </div>
            </div>
          </div>

          <div className="modal-footer">
            {isEditing && (
              <div>
                {confirmDelete ? (
                  <div className="delete-confirm-inline">
                    <span>Delete this task?</span>
                    <button
                      type="button"
                      className="btn btn-danger"
                      onClick={() => onDelete(initialTask.id)}
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={() => setConfirmDelete(false)}
                    >
                      Keep
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="btn btn-danger-outline"
                    onClick={() => setConfirmDelete(true)}
                  >
                    <Trash2 size={14} />
                    <span>Delete</span>
                  </button>
                )}
              </div>
            )}

            <div className="modal-footer-right">
              <button type="button" className="btn btn-secondary" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {isEditing ? 'Save Changes' : 'Create Task'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
