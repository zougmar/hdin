'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Mail } from 'lucide-react';
import { api } from '@/lib/api';
import { useAlert } from '@/context/AlertContext';

export default function ForgotPasswordPage() {
  const { notify } = useAlert();
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [resetPath, setResetPath] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');
    setResetPath('');
    try {
      const data = await api('/auth/forgot-password', { method: 'POST', body: { email } });
      setMessage(data.message);
      if (data.resetPath) setResetPath(data.resetPath);
      notify({ type: 'success', title: 'Reset link created', message: data.message });
    } catch (err) {
      setError(err.message);
      notify({ type: 'error', title: 'Could not send reset link', message: err.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-ink-950 px-5">
      <form onSubmit={onSubmit} className="w-full max-w-md rounded-[32px] bg-cream p-8 shadow-luxe">
        <Link href="/admin/login" className="inline-flex items-center gap-2 text-sm text-ink-700 transition hover:text-gold-600">
          <ArrowLeft size={16} />
          Back to sign in
        </Link>
        <h1 className="mt-5 font-display text-4xl">Forgot password</h1>
        <p className="mt-2 text-sm text-ink-700">Enter your admin email and we will create a reset link.</p>
        <label className="mt-8 block text-sm">
          Email
          <div className="relative mt-1">
            <Mail className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-700" size={16} />
            <input className="input-luxe pl-11" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
        </label>
        <button className="admin-btn mt-5 w-full" type="submit" disabled={busy}>
          {busy ? 'Sending…' : 'Send reset link'}
        </button>
        {message && <p className="mt-4 text-sm text-ink-700">{message}</p>}
        {resetPath && (
          <Link href={resetPath} className="admin-btn-gold mt-4 w-full">
            Continue to reset password
          </Link>
        )}
        {error && <p className="mt-4 text-sm text-terracotta-600">{error}</p>}
      </form>
    </div>
  );
}
