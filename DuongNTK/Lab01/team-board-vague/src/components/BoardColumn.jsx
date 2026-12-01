import React, { useRef, useState } from 'react';
import { Plus } from 'lucide-react';
import TaskCard from './TaskCard';

export default function BoardColumn({
  column,
  tasks,
  members,
  draggingTaskId,
  onDragStart,
  onDragEnd,
  onDropTask,
  onOpenNewTask,
  onOpenTask,
  onMoveTask,
  onDeleteTask,
}) {
  const [isDragOver, setIsDragOver] = useState(false);
  const dragDepthRef = useRef(0);

  const handleDragEnter = (e) => {
    e.preventDefault();
    dragDepthRef.current += 1;
    setIsDragOver(true);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDragLeave = () => {
    dragDepthRef.current -= 1;
    if (dragDepthRef.current <= 0) {
      dragDepthRef.current = 0;
      setIsDragOver(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    dragDepthRef.current = 0;
    setIsDragOver(false);
    const taskId = e.dataTransfer.getData('text/plain') || draggingTaskId;
    if (taskId) {
      onDropTask(taskId, column.id);
    }
  };

  return (
    <section
      className={`board-column ${isDragOver ? 'drag-over' : ''}`}
      data-column-id={column.id}
      aria-label={`${column.title} column`}
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div className="column-header">
        <div className="column-title-group">
          <span
            className="column-dot"
            style={{ backgroundColor: column.color }}
            aria-hidden="true"
          />
          <h2 className="column-title">{column.title}</h2>
          <span className="column-count">{tasks.length}</span>
        </div>

        <button
          type="button"
          className="column-add-btn"
          onClick={() => onOpenNewTask(column.id)}
          title={`Add task to ${column.title}`}
          aria-label={`Add task to ${column.title}`}
        >
          <Plus size={16} />
        </button>
      </div>

      <div className="column-cards">
        {tasks.length === 0 ? (
          <div className="column-empty">
            <span>No tasks here yet</span>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => onOpenNewTask(column.id)}
            >
              <Plus size={14} />
              <span>Add Task</span>
            </button>
          </div>
        ) : (
          tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              members={members}
              isDragging={draggingTaskId === task.id}
              onDragStart={onDragStart}
              onDragEnd={onDragEnd}
              onOpenTask={onOpenTask}
              onMoveTask={onMoveTask}
              onDeleteTask={onDeleteTask}
            />
          ))
        )}
      </div>
    </section>
  );
}
