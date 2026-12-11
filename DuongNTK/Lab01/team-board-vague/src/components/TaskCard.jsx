import React from 'react';
import {
  Calendar,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  MessageSquare,
  Trash2,
} from 'lucide-react';
import { COLUMNS, PRIORITIES } from '../data/initialData';
import { formatDueDate, getDueDateStatus } from '../utils/dateUtils';

export default function TaskCard({
  task,
  members,
  isDragging,
  onDragStart,
  onDragEnd,
  onOpenTask,
  onMoveTask,
  onDeleteTask,
}) {
  const priorityObj = PRIORITIES.find((p) => p.id === task.priority) || PRIORITIES[2];
  const assignee = members.find((m) => m.id === task.assigneeId);
  const colIndex = COLUMNS.findIndex((c) => c.id === task.status);
  const prevColumn = colIndex > 0 ? COLUMNS[colIndex - 1] : null;
  const nextColumn = colIndex < COLUMNS.length - 1 ? COLUMNS[colIndex + 1] : null;

  const subtasksTotal = task.subtasks?.length || 0;
  const subtasksDone = task.subtasks?.filter((s) => s.done).length || 0;
  const commentCount = task.comments?.length || 0;
  const dueStatus = getDueDateStatus(task.dueDate, task.status);

  return (
    <article
      className={`task-card ${isDragging ? 'dragging' : ''}`}
      draggable
      onDragStart={(e) => onDragStart(e, task.id)}
      onDragEnd={onDragEnd}
      data-task-id={task.id}
    >
      <div className="task-card-top">
        <span
          className="priority-badge"
          style={{ color: priorityObj.color, backgroundColor: priorityObj.bg }}
        >
          {priorityObj.label}
        </span>

        <div className="card-quick-actions">
          <button
            type="button"
            className="card-action-btn"
            disabled={!prevColumn}
            title={prevColumn ? `Move to ${prevColumn.title}` : 'Already in first column'}
            aria-label={prevColumn ? `Move task to ${prevColumn.title}` : 'Cannot move left'}
            onClick={(e) => {
              e.stopPropagation();
              if (prevColumn) onMoveTask(task.id, prevColumn.id);
            }}
          >
            <ChevronLeft size={15} />
          </button>
          <button
            type="button"
            className="card-action-btn"
            disabled={!nextColumn}
            title={nextColumn ? `Move to ${nextColumn.title}` : 'Already in last column'}
            aria-label={nextColumn ? `Move task to ${nextColumn.title}` : 'Cannot move right'}
            onClick={(e) => {
              e.stopPropagation();
              if (nextColumn) onMoveTask(task.id, nextColumn.id);
            }}
          >
            <ChevronRight size={15} />
          </button>
          <button
            type="button"
            className="card-action-btn delete"
            title="Delete task"
            aria-label="Delete task"
            onClick={(e) => {
              e.stopPropagation();
              onDeleteTask(task.id);
            }}
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      <h3
        className="task-card-title"
        onClick={() => onOpenTask(task)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpenTask(task);
          }
        }}
        tabIndex={0}
        role="button"
      >
        {task.title}
      </h3>

      {task.description && <p className="task-card-desc">{task.description}</p>}

      {task.tags && task.tags.length > 0 && (
        <div className="task-tags">
          {task.tags.map((tag) => (
            <span key={tag} className="tag-pill">
              {tag}
            </span>
          ))}
        </div>
      )}

      <div className="task-card-footer">
        <div className="card-meta-group">
          {task.dueDate && (
            <span
              className={`meta-pill ${
                dueStatus === 'overdue'
                  ? 'due-overdue'
                  : dueStatus === 'soon'
                  ? 'due-soon'
                  : ''
              }`}
              title={`Due ${task.dueDate}`}
            >
              <Calendar size={12} />
              <span>{formatDueDate(task.dueDate)}</span>
            </span>
          )}

          {subtasksTotal > 0 && (
            <span className="meta-pill" title={`${subtasksDone} of ${subtasksTotal} subtasks done`}>
              <CheckSquare size={12} />
              <span>
                {subtasksDone}/{subtasksTotal}
              </span>
            </span>
          )}

          {commentCount > 0 && (
            <span className="meta-pill" title={`${commentCount} comments`}>
              <MessageSquare size={12} />
              <span>{commentCount}</span>
            </span>
          )}
        </div>

        {assignee ? (
          <div className="assignee-chip" title={`Assigned to ${assignee.name}`}>
            <span
              className="avatar avatar-xs"
              style={{ backgroundColor: assignee.color }}
              aria-hidden="true"
            >
              {assignee.initials}
            </span>
            <span className="assignee-name">{assignee.name.split(' ')[0]}</span>
          </div>
        ) : (
          <span className="unassigned-chip">Unassigned</span>
        )}
      </div>
    </article>
  );
}
