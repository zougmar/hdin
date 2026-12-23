'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Lock, Mail } from 'lucide-react';
import { api } from '@/lib/api';
import { useAlert } from '@/context/AlertContext';
import BrandLogo from '@/components/BrandLogo';
import ThemeToggle from '@/components/ThemeToggle';

export default function AdminLoginPage() {
  const router = useRouter();
  const { notify } = useAlert();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const data = await api('/auth/login', { method: 'POST', body: { email, password } });
      localStorage.setItem('aurelia_token', data.token);
      localStorage.setItem('aurelia_admin', JSON.stringify(data.admin));
      router.push('/admin');
    } catch (err) {
      setError(err.message);
      notify({ type: 'error', title: 'Sign in failed', message: err.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-ink-950 px-5">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(196,163,90,0.22),_transparent_42%)]" />
      <div className="absolute right-5 top-5">
        <ThemeToggle className="!border-white/15 !bg-white/10 !text-gold-400" />
      </div>
      <form onSubmit={onSubmit} className="relative w-full max-w-md rounded-[32px] border border-white/10 bg-cream p-8 shadow-luxe">
        <div className="mb-5">
          <BrandLogo size={72} showName={false} />
        </div>
        <p className="text-xs uppercase tracking-[0.3em] text-gold-600">Admin access</p>
        <h1 className="mt-2 font-display text-4xl">Golden Desert Travels</h1>
        <p className="mt-2 text-sm text-ink-700">Sign in to manage tours, guests, and website content.</p>
        <div className="mt-8 space-y-4">
          <label className="block text-sm">
            Email
            <div className="relative mt-1">
              <Mail className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-700" size={16} />
              <input className="input-luxe pl-11" type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
          </label>
          <label className="block text-sm">
            Password
            <div className="relative mt-1">
              <Lock className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-700" size={16} />
              <input className="input-luxe pl-11" type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
          </label>
          <div className="flex justify-end">
            <Link href="/admin/forgot-password" className="text-sm text-gold-600 transition hover:text-ink-900">
              Forgot password?
            </Link>
          </div>
          <button className="admin-btn w-full" type="submit" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
          {error && <p className="text-sm text-terracotta-600">{error}</p>}
        </div>
      </form>
    </div>
  );
}
