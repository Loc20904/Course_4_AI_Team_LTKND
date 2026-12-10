export interface SessionInput {
  title: string;
  courseCode: string;
  startsAt: string;
  format: 'ONLINE' | 'ON_CAMPUS';
  location: string;
}

export interface StudySession extends SessionInput {
  id: number;
}

export interface ChecklistItem {
  id: number;
  topic: string;
  completed: boolean;
}

export interface SessionDetails extends StudySession {
  checklist: ChecklistItem[];
}

export async function sessionRequest<T>(path = '', options?: RequestInit): Promise<T> {
  const response = await fetch('/api/study-sessions' + path, options);
  if (!response.ok) {
    const data = await response.json().catch(() => null) as { error?: string } | null;
    throw new Error(data?.error ?? 'Unable to load or save study sessions.');
  }
  if (response.status === 204) return undefined as T;
  return response.json();
}
