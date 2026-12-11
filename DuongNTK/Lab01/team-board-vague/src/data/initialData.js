export const COLUMNS = [
  { id: 'todo', title: 'To Do', color: '#6366f1' },
  { id: 'in-progress', title: 'In Progress', color: '#f59e0b' },
  { id: 'review', title: 'In Review', color: '#06b6d4' },
  { id: 'done', title: 'Done', color: '#10b981' },
];

export const PRIORITIES = [
  { id: 'urgent', label: 'Urgent', color: '#ef4444', bg: 'rgba(239, 68, 68, 0.12)' },
  { id: 'high', label: 'High', color: '#f97316', bg: 'rgba(249, 115, 22, 0.12)' },
  { id: 'medium', label: 'Medium', color: '#eab308', bg: 'rgba(234, 179, 8, 0.14)' },
  { id: 'low', label: 'Low', color: '#64748b', bg: 'rgba(100, 116, 139, 0.14)' },
];

export const DEFAULT_TAGS = [
  'Frontend',
  'Backend',
  'Design',
  'Bug',
  'Docs',
  'DevOps',
  'UX',
  'QA',
];

export const INITIAL_MEMBERS = [
  { id: 'alex', name: 'Alex Rivera', role: 'Engineering Lead', initials: 'AR', color: '#6366f1' },
  { id: 'maya', name: 'Maya Lin', role: 'Product Designer', initials: 'ML', color: '#ec4899' },
  { id: 'sam', name: 'Sam Patel', role: 'Backend Engineer', initials: 'SP', color: '#10b981' },
  { id: 'jordan', name: 'Jordan Kim', role: 'QA & Operations', initials: 'JK', color: '#f59e0b' },
];

function daysFromToday(offset) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function createInitialTasks() {
  const now = new Date().toISOString();
  return [
    {
      id: 'task-101',
      title: 'Design responsive board layout for tablet and mobile viewports',
      description:
        'Ensure columns stack or scroll cleanly on narrower screens, keeping quick-add and filters accessible without horizontal page overflow.',
      status: 'in-progress',
      priority: 'high',
      assigneeId: 'maya',
      dueDate: daysFromToday(2),
      tags: ['Design', 'Frontend'],
      subtasks: [
        { id: 'st-1', title: 'Audit breakpoints at 1024px and 640px', done: true },
        { id: 'st-2', title: 'Verify long task titles wrap safely inside cards', done: true },
        { id: 'st-3', title: 'Polish dark mode contrast ratios', done: false },
      ],
      comments: [
        {
          id: 'cm-1',
          authorId: 'alex',
          text: 'Looks super crisp on 1280px! Let us double-check mobile touch targets too.',
          createdAt: now,
        },
      ],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'task-102',
      title: 'Implement client-side state persistence with localStorage',
      description:
        'Persist created, edited, moved, and deleted tasks automatically so page refreshes preserve all team updates.',
      status: 'review',
      priority: 'urgent',
      assigneeId: 'sam',
      dueDate: daysFromToday(1),
      tags: ['Frontend', 'QA'],
      subtasks: [
        { id: 'st-4', title: 'Serialize tasks and team roster safely', done: true },
        { id: 'st-5', title: 'Add fallback recovery if storage is corrupted', done: true },
      ],
      comments: [],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'task-103',
      title: 'Draft Q4 sprint retrospective notes and action items',
      description:
        'Summarize velocity metrics, key wins, and blockers from the previous two-week sprint before Friday standup.',
      status: 'todo',
      priority: 'medium',
      assigneeId: 'alex',
      dueDate: daysFromToday(4),
      tags: ['Docs'],
      subtasks: [
        { id: 'st-6', title: 'Collect feedback from engineering and design', done: false },
      ],
      comments: [],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'task-104',
      title: 'Investigate intermittent drag-and-drop dropzone highlight glitch',
      description:
        'When dragging a card across nested child elements inside a column, ensure the drop highlight remains stable.',
      status: 'todo',
      priority: 'high',
      assigneeId: '',
      dueDate: '',
      tags: ['Bug', 'UX'],
      subtasks: [],
      comments: [],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'task-105',
      title: 'Set up automated build check in CI workflow',
      description:
        'Run production bundle build on every pull request to catch syntax or import issues early.',
      status: 'done',
      priority: 'low',
      assigneeId: 'jordan',
      dueDate: daysFromToday(-1),
      tags: ['DevOps', 'QA'],
      subtasks: [
        { id: 'st-7', title: 'Configure Node 22+ build step', done: true },
        { id: 'st-8', title: 'Verify green build badge on main', done: true },
      ],
      comments: [
        {
          id: 'cm-2',
          authorId: 'jordan',
          text: 'Pipeline is green and running in under 25 seconds.',
          createdAt: now,
        },
      ],
      createdAt: now,
      updatedAt: now,
    },
  ];
}
