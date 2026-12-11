import { StrictMode, type FormEvent, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { sessionRequest, type ChecklistItem, type SessionDetails, type SessionInput, type StudySession } from './api';
import './styles.css';

const emptyForm: SessionInput = {
  title: '', courseCode: '', startsAt: '', format: 'ON_CAMPUS', location: '',
};
const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });

function localInputTime(value: string) {
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

function App() {
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [selected, setSelected] = useState<SessionDetails | null>(null);
  const [editing, setEditing] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    sessionRequest<StudySession[]>('', { signal: controller.signal })
      .then(setSessions)
      .catch((error: Error) => {
        if (!controller.signal.aborted) setError(error.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  const course = filter.trim().toUpperCase();
  const visible = sessions.filter((session) => !course || session.courseCode.includes(course));

  function field<K extends keyof SessionInput>(key: K, value: SessionInput[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function resetForm() {
    setEditing(null);
    setForm(emptyForm);
  }

  async function perform(action: () => Promise<void>) {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await action();
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Unable to complete the request.');
    } finally {
      setBusy(false);
    }
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.title.trim()) {
      setError('Title is required');
      setNotice('');
      return;
    }
    void perform(async () => {
      const saved = await sessionRequest<SessionDetails>(editing === null ? '' : '/' + editing, {
        method: editing === null ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, startsAt: new Date(form.startsAt).toISOString() }),
      });
      setSessions((current) => [...current.filter((item) => item.id !== saved.id), saved]
        .sort((a, b) => a.startsAt.localeCompare(b.startsAt) || a.id - b.id));
      setSelected((current) => current?.id === saved.id ? saved : current);
      setFilter('');
      setNotice(editing === null ? 'Session created.' : 'Changes saved.');
      resetForm();
    });
  }

  function edit(session: StudySession) {
    setEditing(session.id);
    setForm({ ...session, startsAt: localInputTime(session.startsAt) });
    setError('');
    setNotice('');
    document.getElementById('session-title')?.focus();
  }

  function remove(session: StudySession) {
    if (!window.confirm('Delete “' + session.title + '”?')) return;
    void perform(async () => {
      await sessionRequest<void>('/' + session.id, { method: 'DELETE' });
      setSessions((current) => current.filter((item) => item.id !== session.id));
      if (editing === session.id) resetForm();
      if (selected?.id === session.id) setSelected(null);
      setNotice('Session deleted.');
    });
  }

  function addTopic(event: FormEvent<HTMLFormElement>, session: SessionDetails) {
    event.preventDefault();
    const form = event.currentTarget;
    const topic = String(new FormData(form).get('topic') ?? '').trim();
    void perform(async () => {
      const item = await sessionRequest<ChecklistItem>('/' + session.id + '/checklist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic }),
      });
      setSelected((current) => current?.id === session.id
        ? { ...current, checklist: [...current.checklist, item] }
        : current);
      form.reset();
    });
  }

  function markTopic(session: SessionDetails, item: ChecklistItem, completed: boolean) {
    void perform(async () => {
      await sessionRequest<void>('/' + session.id + '/checklist/' + item.id, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed }),
      });
      setSelected((current) => current?.id === session.id
        ? { ...current, checklist: current.checklist.map((entry) => entry.id === item.id ? { ...entry, completed } : entry) }
        : current);
    });
  }

  return (
    <>
      <header className="masthead">
        <div className="frame">
          <strong>StudyMatch</strong>
          <h1>FPT study schedule</h1>
          <p>Find or host a course review session.</p>
        </div>
      </header>
      <main className="frame">
        <div className="feedback">
          {error && <p role="alert">{error}</p>}
          {notice && <p role="status">{notice}</p>}
        </div>
        <div className="workspace">
          <section aria-labelledby="schedule">
            <div className="section-header">
              <h2 id="schedule">Study sessions</h2>
              <label>Filter by course
                <input value={filter} placeholder="e.g. PRO192" onChange={(event) => setFilter(event.target.value)} />
              </label>
            </div>
            {loading && <p role="status">Loading sessions…</p>}
            {!loading && !error && visible.length === 0 && (
              <p>{sessions.length === 0 ? 'No study sessions yet.' : 'No sessions match this course.'}</p>
            )}
            <ul className="schedule">
              {visible.map((session) => (
                <li key={session.id}>
                  <span className="course">{session.courseCode}</span>
                  <h3>{session.title}</h3>
                  <p><time dateTime={session.startsAt}>{dateFormat.format(new Date(session.startsAt))}</time></p>
                  <div className="actions">
                    <button disabled={busy} onClick={() => void perform(async () => {
                      setSelected(await sessionRequest<SessionDetails>('/' + session.id));
                    })}>View</button>
                    <button disabled={busy} onClick={() => edit(session)}>Edit</button>
                    <button className="danger" disabled={busy} onClick={() => remove(session)}>Delete</button>
                  </div>
                </li>
              ))}
            </ul>
            {selected && (
              <aside className="detail" aria-labelledby="detail-title" aria-live="polite">
                <h3 id="detail-title">{selected.title}</h3>
                <dl>
                  <dt>Course</dt><dd>{selected.courseCode}</dd>
                  <dt>Starts</dt><dd>{dateFormat.format(new Date(selected.startsAt))}</dd>
                  <dt>Format</dt><dd>{selected.format === 'ONLINE' ? 'Online' : 'On campus'}</dd>
                  <dt>{selected.format === 'ONLINE' ? 'Meeting URL' : 'Room or meeting point'}</dt>
                  <dd>{selected.location}</dd>
                </dl>
                <section className="checklist" aria-labelledby="checklist-title" key={selected.id}>
                  <h4 id="checklist-title">Review checklist</h4>
                  <p role="status">{selected.checklist.filter((item) => item.completed).length} of {selected.checklist.length} topics complete</p>
                  <ul>
                    {selected.checklist.map((item) => (
                      <li key={item.id}>
                        <label>
                          <input type="checkbox" checked={item.completed} disabled={busy}
                            onChange={(event) => markTopic(selected, item, event.target.checked)} />
                          {item.topic}
                        </label>
                      </li>
                    ))}
                  </ul>
                  <form onSubmit={(event) => addTopic(event, selected)}>
                    <fieldset disabled={busy}>
                      <label>Review topic
                        <input name="topic" required maxLength={120} />
                      </label>
                      <div><button type="submit">Add topic</button></div>
                    </fieldset>
                  </form>
                </section>
                <button onClick={() => setSelected(null)}>Close details</button>
              </aside>
            )}
          </section>
          <section className="editor" aria-labelledby="editor">
            <h2 id="editor">{editing === null ? 'New session' : 'Edit session'}</h2>
            <form onSubmit={save}>
              <fieldset disabled={busy || loading}>
                <label>Title
                  <input id="session-title" value={form.title} required maxLength={120} onChange={(event) => field('title', event.target.value)} />
                </label>
                <label>Course code
                  <input value={form.courseCode} required placeholder="PRO192" onChange={(event) => field('courseCode', event.target.value)} />
                </label>
                <label>Start time (local)
                  <input type="datetime-local" value={form.startsAt} required onChange={(event) => field('startsAt', event.target.value)} />
                </label>
                <label>Format
                  <select value={form.format} onChange={(event) => field('format', event.target.value as SessionInput['format'])}>
                    <option value="ON_CAMPUS">On campus</option>
                    <option value="ONLINE">Online</option>
                  </select>
                </label>
                <label>{form.format === 'ONLINE' ? 'Meeting URL' : 'Room or meeting point'}
                  <input value={form.location} required maxLength={500} onChange={(event) => field('location', event.target.value)} />
                </label>
                <div className="actions">
                  <button className="primary" type="submit">{editing === null ? 'Create session' : 'Save changes'}</button>
                  {editing !== null && <button type="button" onClick={resetForm}>Cancel</button>}
                </div>
              </fieldset>
            </form>
          </section>
        </div>
      </main>
    </>
  );
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
