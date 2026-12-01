import React from 'react';
import { Search, UserCheck, X } from 'lucide-react';
import { PRIORITIES } from '../data/initialData';

export default function FilterBar({
  filters,
  members,
  allTags,
  onChangeFilters,
  onResetFilters,
}) {
  const hasActiveFilters =
    Boolean(filters.search.trim()) ||
    filters.assignee !== 'all' ||
    filters.priority !== 'all' ||
    filters.tag !== 'all' ||
    filters.onlyMine;

  return (
    <section className="filter-bar" aria-label="Search and filter tasks">
      <div className="search-box">
        <Search size={15} className="search-icon" aria-hidden="true" />
        <input
          type="text"
          className="search-input"
          placeholder="Search tasks by title, description, or tag..."
          value={filters.search}
          onChange={(e) => onChangeFilters({ search: e.target.value })}
          aria-label="Search tasks"
        />
        {filters.search && (
          <button
            type="button"
            className="search-clear"
            onClick={() => onChangeFilters({ search: '' })}
            aria-label="Clear search"
          >
            <X size={14} />
          </button>
        )}
      </div>

      <div className="filter-controls">
        <button
          type="button"
          className={`chip-toggle ${filters.onlyMine ? 'active' : ''}`}
          onClick={() =>
            onChangeFilters({
              onlyMine: !filters.onlyMine,
              assignee: !filters.onlyMine ? 'all' : filters.assignee,
            })
          }
        >
          <UserCheck size={14} />
          <span>My Tasks</span>
        </button>

        <select
          className="filter-select"
          aria-label="Filter by assignee"
          value={filters.assignee}
          onChange={(e) =>
            onChangeFilters({
              assignee: e.target.value,
              onlyMine: false,
            })
          }
        >
          <option value="all">All assignees</option>
          <option value="unassigned">Unassigned</option>
          {members.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>

        <select
          className="filter-select"
          aria-label="Filter by priority"
          value={filters.priority}
          onChange={(e) => onChangeFilters({ priority: e.target.value })}
        >
          <option value="all">All priorities</option>
          {PRIORITIES.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label}
            </option>
          ))}
        </select>

        <select
          className="filter-select"
          aria-label="Filter by tag"
          value={filters.tag}
          onChange={(e) => onChangeFilters({ tag: e.target.value })}
        >
          <option value="all">All tags</option>
          {allTags.map((tag) => (
            <option key={tag} value={tag}>
              {tag}
            </option>
          ))}
        </select>

        <select
          className="filter-select"
          aria-label="Sort tasks"
          value={filters.sortBy}
          onChange={(e) => onChangeFilters({ sortBy: e.target.value })}
        >
          <option value="newest">Sort: Newest</option>
          <option value="priority">Sort: Priority</option>
          <option value="dueDate">Sort: Due Date</option>
        </select>

        {hasActiveFilters && (
          <button type="button" className="btn btn-ghost" onClick={onResetFilters}>
            <X size={14} />
            <span>Reset</span>
          </button>
        )}
      </div>
    </section>
  );
}
