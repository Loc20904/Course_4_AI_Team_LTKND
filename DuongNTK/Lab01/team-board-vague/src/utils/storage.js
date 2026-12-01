import { createInitialTasks, INITIAL_MEMBERS } from '../data/initialData';

const STORAGE_KEY = 'pulseboard_team_tasks_v1';

export function getDefaultState() {
  return {
    tasks: createInitialTasks(),
    members: INITIAL_MEMBERS,
    currentUserId: INITIAL_MEMBERS[0].id,
    theme: 'light',
  };
}

export function loadBoardState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.tasks) || !Array.isArray(parsed.members)) {
      return getDefaultState();
    }
    const members = parsed.members.length > 0 ? parsed.members : INITIAL_MEMBERS;
    const currentUserId = members.some((m) => m.id === parsed.currentUserId)
      ? parsed.currentUserId
      : members[0].id;
    return {
      tasks: parsed.tasks,
      members,
      currentUserId,
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
    };
  } catch {
    return getDefaultState();
  }
}

export function saveBoardState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
}

export function clearBoardState() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
