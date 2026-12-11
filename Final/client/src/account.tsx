import { useState, type FormEvent } from 'react';
import { apiRequest, jsonRequest, type User } from './api';

export function Account({ user, setUser, busy, perform }: {
  user: User | null;
  setUser: (user: User | null) => void;
  busy: boolean;
  perform: (action: () => Promise<void>) => Promise<void>;
}) {
  const [registering, setRegistering] = useState(false);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    void perform(async () => {
      const { user } = await apiRequest<{ user: User }>(
        '/auth/' + (registering ? 'register' : 'login'),
        jsonRequest('POST', { email: form.get('email'), password: form.get('password') }),
      );
      setRegistering(false);
      setUser(user);
    });
  }

  return (
    <section className="editor" aria-labelledby="account-title">
      <h2 id="account-title">{user ? 'Account' : registering ? 'Create account' : 'Sign in'}</h2>
      {user ? (
        <>
          <p>{user.email}</p>
          <div className="actions">
            <button disabled={busy} onClick={() => void perform(async () => {
              await apiRequest('/auth/logout', { method: 'DELETE' });
              setUser(null);
            })}>Sign out</button>
          </div>
        </>
      ) : (
        <form onSubmit={submit}>
          <fieldset disabled={busy}>
            <label>Email <input name="email" type="email" autoComplete="username" required maxLength={254} /></label>
            <label>Password
              <input key={String(registering)} name="password" type="password" minLength={8} maxLength={128}
                autoComplete={registering ? 'new-password' : 'current-password'} required />
            </label>
            <div className="actions">
              <button className="primary" type="submit">{registering ? 'Register' : 'Sign in'}</button>
              <button type="button" onClick={() => setRegistering(!registering)}>
                {registering ? 'Back to sign in' : 'Create account'}
              </button>
            </div>
          </fieldset>
        </form>
      )}
    </section>
  );
}
