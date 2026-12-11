import { useState, type FormEvent } from 'react';
import { jsonRequest, sessionRequest, type ChecklistItem, type SessionDetails } from './api';

export function Checklist({ session, canEdit, busy, perform, updateItems }: {
  session: SessionDetails;
  canEdit: boolean;
  busy: boolean;
  perform: (action: () => Promise<void>) => Promise<void>;
  updateItems: (update: (items: ChecklistItem[]) => ChecklistItem[]) => void;
}) {
  const [editing, setEditing] = useState<number | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const path = '/' + session.id + '/checklist';

  async function addTopic(topic: string) {
    const item = await sessionRequest<ChecklistItem>(path, jsonRequest('POST', { topic }));
    updateItems((items) => [...items, item]);
    setSuggestions((topics) => topics.filter((entry) => entry !== topic));
  }

  async function updateTopic(id: number, changes: Partial<Pick<ChecklistItem, 'topic' | 'completed'>>) {
    await sessionRequest(path + '/' + id, jsonRequest('PATCH', changes));
    updateItems((items) => items.map((item) => item.id === id ? { ...item, ...changes } : item));
  }

  function submitTopic(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const topic = String(new FormData(form).get('topic') ?? '').trim();
    void perform(async () => {
      await addTopic(topic);
      form.reset();
    });
  }

  function suggest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const goal = new FormData(event.currentTarget).get('goal');
    void perform(async () => {
      setSuggestions([]);
      const result = await sessionRequest<{ topics: string[] }>(
        '/' + session.id + '/suggestions', jsonRequest('POST', { goal }),
      );
      setSuggestions(result.topics);
    });
  }

  return (
    <section className="checklist" aria-labelledby="checklist-title">
      <h4 id="checklist-title">Review checklist</h4>
      <p role="status">{session.checklist.filter((item) => item.completed).length} of {session.checklist.length} topics complete</p>
      {!canEdit && <p>Only the session owner can edit this checklist.</p>}
      <ul>
        {session.checklist.map((item) => (
          <li key={item.id}>
            <label>
              <input type="checkbox" checked={item.completed} disabled={busy || !canEdit}
                onChange={(event) => {
                  const completed = event.target.checked;
                  void perform(() => updateTopic(item.id, { completed }));
                }} />
              {item.topic}
            </label>
            {canEdit && (editing === item.id ? (
              <form onSubmit={(event) => {
                event.preventDefault();
                const topic = String(new FormData(event.currentTarget).get('topic') ?? '').trim();
                void perform(async () => {
                  await updateTopic(item.id, { topic });
                  setEditing(null);
                });
              }}>
                <fieldset disabled={busy}>
                  <label className="topic-editor">Topic name
                    <input name="topic" defaultValue={item.topic} required maxLength={120} />
                  </label>
                  <div className="actions">
                    <button type="submit">Save topic</button>
                    <button type="button" onClick={() => setEditing(null)}>Cancel</button>
                  </div>
                </fieldset>
              </form>
            ) : (
              <div className="actions">
                <button disabled={busy} onClick={() => setEditing(item.id)}>Rename topic</button>
                <button className="danger" disabled={busy} onClick={() => {
                  if (!window.confirm('Delete “' + item.topic + '”?')) return;
                  void perform(async () => {
                    await sessionRequest(path + '/' + item.id, { method: 'DELETE' });
                    updateItems((items) => items.filter((entry) => entry.id !== item.id));
                  });
                }}>Delete topic</button>
              </div>
            ))}
          </li>
        ))}
      </ul>
      {canEdit && (
        <>
          <form onSubmit={submitTopic}>
            <fieldset disabled={busy}>
              <label className="topic-editor">Review topic <input name="topic" required maxLength={120} /></label>
              <div><button type="submit">Add topic</button></div>
            </fieldset>
          </form>
          <form className="ai-form" onSubmit={suggest}>
            <fieldset disabled={busy}>
              <label className="topic-editor">Review goal
                <input name="goal" required maxLength={300} placeholder="e.g. Luyện mảng và vòng lặp" />
              </label>
              <div><button type="submit">Suggest topics with AI</button></div>
            </fieldset>
          </form>
          {suggestions.length > 0 && (
            <div aria-live="polite">
              <h4>Suggested topics</h4>
              <ul>
                {suggestions.map((topic) => (
                  <li key={topic} className="suggestion">
                    <span>{topic}</span>
                    <button disabled={busy} onClick={() => void perform(() => addTopic(topic))}>Add to checklist</button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </section>
  );
}
