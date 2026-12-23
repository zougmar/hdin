'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Lock } from 'lucide-react';
import { api } from '@/lib/api';
import { useAlert } from '@/context/AlertContext';

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token') || '';
  const { notify } = useAlert();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirm) {
      setError('Passwords do not match');
      notify({ type: 'error', title: 'Password not updated', message: 'Passwords do not match.' });
      return;
    }
    setBusy(true);
    setError('');
    try {
      const data = await api('/auth/reset-password', { method: 'POST', body: { token, password } });
      setMessage(data.message);
      notify({ type: 'success', title: 'Password updated', message: data.message });
      setTimeout(() => router.push('/admin/login'), 1200);
    } catch (err) {
      setError(err.message);
      notify({ type: 'error', title: 'Could not reset password', message: err.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="w-full max-w-md rounded-[32px] bg-cream p-8 shadow-luxe">
      <h1 className="font-display text-4xl">Reset password</h1>
      <p className="mt-2 text-sm text-ink-700">Choose a new password with at least 8 characters.</p>
      <label className="mt-8 block text-sm">
        New password
        <div className="relative mt-1">
          <Lock className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-700" size={16} />
          <input className="input-luxe pl-11" type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} required />
        </div>
      </label>
      <label className="mt-4 block text-sm">
        Confirm password
        <input className="input-luxe mt-1" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} minLength={8} required />
      </label>
      <button className="admin-btn mt-5 w-full" type="submit" disabled={busy || !token}>
        {busy ? 'Saving…' : 'Update password'}
      </button>
      {message && <p className="mt-4 text-sm text-emerald-700">{message}</p>}
      {error && <p className="mt-4 text-sm text-terracotta-600">{error}</p>}
      <Link href="/admin/login" className="mt-4 inline-block text-sm text-gold-600 hover:text-ink-900">
        Back to sign in
      </Link>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-ink-950 px-5">
      <Suspense fallback={<p className="text-cream">Loading…</p>}>
        <ResetPasswordForm />
      </Suspense>
    </div>
  );
}
