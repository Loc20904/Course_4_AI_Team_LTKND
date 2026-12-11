export interface SessionInput {
  title: string;
  courseCode: string;
  startsAt: string;
  format: 'ONLINE' | 'ON_CAMPUS';
  location: string;
}

export interface StudySession extends SessionInput {
  id: number;
  ownerId: number | null;
}

export interface User {
  id: number;
  email: string;
}

export interface ChecklistItem {
  id: number;
  topic: string;
  completed: boolean;
}

export interface SessionDetails extends StudySession {
  checklist: ChecklistItem[];
}

export async function apiRequest<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch('/api' + path, options);
  if (!response.ok) {
    const data = await response.json().catch(() => null) as { error?: string } | null;
    throw new Error(data?.error ?? 'Unable to complete the request.');
  }
  if (response.status === 204) return undefined as T;
  return response.json();
}

export function sessionRequest<T>(path = '', options?: RequestInit) {
  return apiRequest<T>('/study-sessions' + path, options);
}

export function jsonRequest(method: string, body: object): RequestInit {
  return { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) };
}
