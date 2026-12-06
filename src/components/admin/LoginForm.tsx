'use client';

import { useState, useTransition } from 'react';
import { loginAdmin } from '@/lib/actions/auth';

type Labels = { email: string; password: string; signIn: string; hint: string; signingIn: string };

export function LoginForm({ labels }: { labels: Labels }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState('');

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setError('');
    startTransition(async () => {
      const result = await loginAdmin(String(data.get('email') ?? ''), String(data.get('password') ?? ''));
      if (!result.ok) { setError(result.message); return; }
      // Hard navigation so the middleware sees the fresh auth cookies.
      window.location.assign('/admin');
    });
  }

  return (
    <form className="login-panel" onSubmit={submit}>
      <p className="eyebrow">Hezb Wedding</p>
      <h1>{labels.signIn}</h1>
      <p className="sub">{labels.hint}</p>
      {error ? <p className="field-error" role="alert">{error}</p> : null}
      <div className="form-field"><label htmlFor="admin-email">{labels.email}</label><input id="admin-email" name="email" type="email" autoComplete="email" required autoFocus /></div>
      <div className="form-field"><label htmlFor="admin-password">{labels.password}</label><input id="admin-password" name="password" type="password" autoComplete="current-password" required /></div>
      <button className="btn primary" type="submit" disabled={pending}>{pending ? labels.signingIn : labels.signIn}</button>
    </form>
  );
}
