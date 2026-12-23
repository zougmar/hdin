'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const data = await api('/auth/login', { method: 'POST', body: { email, password } });
      localStorage.setItem('aurelia_token', data.token);
      localStorage.setItem('aurelia_admin', JSON.stringify(data.admin));
      router.push('/admin');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-ink-950 px-5">
      <form onSubmit={onSubmit} className="w-full max-w-md rounded-[28px] bg-cream p-8 shadow-luxe">
        <p className="text-xs uppercase tracking-[0.3em] text-gold-600">Admin</p>
        <h1 className="mt-2 font-display text-4xl">Golden Desert Travels</h1>
        <div className="mt-8 space-y-4">
          <input className="input-luxe" type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <input className="input-luxe" type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          <button className="btn-dark w-full" type="submit">
            Sign in
          </button>
          {error && <p className="text-sm text-terracotta-600">{error}</p>}
        </div>
      </form>
    </div>
  );
}
