'use client';

import { useEffect, useState } from 'react';
import { Camera, KeyRound, Mail, Phone, Save, UserRound } from 'lucide-react';
import { api } from '@/lib/api';
import { useAlert } from '@/context/AlertContext';
import ImageUploader from '@/components/admin/ImageUploader';
import GuestAvatar from '@/components/admin/GuestAvatar';

export default function AdminProfilePage() {
  const { notify } = useAlert();
  const [admin, setAdmin] = useState(null);
  const [form, setForm] = useState(null);
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api('/auth/me')
      .then((data) => {
        setAdmin(data.admin);
        setForm({
          name: data.admin.name || '',
          email: data.admin.email || '',
          phone: data.admin.phone || '',
          jobTitle: data.admin.jobTitle || '',
          bio: data.admin.bio || '',
          photo: data.admin.photo || { url: '', publicId: '' },
        });
      })
      .catch((err) => setError(err.message));
  }, []);

  if (!form) return <p>Loading profile…</p>;

  const saveProfile = async (e) => {
    e.preventDefault();
    setError('');
    setStatus('');
    try {
      const data = await api('/auth/profile', { method: 'PUT', body: form });
      setAdmin(data.admin);
      localStorage.setItem('aurelia_admin', JSON.stringify(data.admin));
      window.dispatchEvent(new Event('admin-updated'));
      setStatus('Profile saved.');
      notify({ type: 'success', title: 'Profile saved', message: 'Your admin profile was updated.' });
    } catch (err) {
      setError(err.message);
      notify({ type: 'error', title: 'Could not save profile', message: err.message });
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    setError('');
    setStatus('');
    if (passwords.newPassword !== passwords.confirm) {
      setError('New passwords do not match');
      notify({ type: 'error', title: 'Password not updated', message: 'New passwords do not match.' });
      return;
    }
    try {
      const data = await api('/auth/password', {
        method: 'PUT',
        body: { currentPassword: passwords.currentPassword, newPassword: passwords.newPassword },
      });
      setPasswords({ currentPassword: '', newPassword: '', confirm: '' });
      setStatus(data.message);
      notify({ type: 'success', title: 'Password updated', message: data.message });
    } catch (err) {
      setError(err.message);
      notify({ type: 'error', title: 'Could not update password', message: err.message });
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs uppercase tracking-[0.22em] text-gold-600">Account</p>
        <h1 className="mt-1 font-display text-4xl">Admin profile</h1>
      </div>

      <div className="grid gap-6 xl:grid-cols-[320px_1fr]">
        <div className="admin-card text-center">
          <div className="mx-auto w-fit">
            <GuestAvatar name={form.name} photo={form.photo} size={112} />
          </div>
          <h2 className="mt-4 font-display text-3xl">{form.name}</h2>
          <p className="text-sm text-ink-700">{form.jobTitle || 'Administrator'}</p>
          <p className="mt-1 text-xs uppercase tracking-[0.18em] text-gold-600">{admin?.role}</p>
          <div className="mt-6 space-y-2 text-left text-sm text-ink-700">
            <p className="flex items-center gap-2">
              <Mail size={15} /> {form.email}
            </p>
            <p className="flex items-center gap-2">
              <Phone size={15} /> {form.phone || 'No phone added'}
            </p>
            <p className="flex items-center gap-2">
              <UserRound size={15} /> Last login {admin?.lastLoginAt ? new Date(admin.lastLoginAt).toLocaleString() : '—'}
            </p>
          </div>
        </div>

        <form onSubmit={saveProfile} className="admin-card space-y-4">
          <div className="flex items-center gap-2">
            <Camera size={18} className="text-gold-600" />
            <h2 className="font-display text-2xl">Profile details</h2>
          </div>
          <ImageUploader
            label="Profile photo"
            value={form.photo}
            onChange={(file) => setForm({ ...form, photo: { url: file.url, publicId: file.publicId } })}
          />
          <div className="grid gap-4 md:grid-cols-2">
            <input className="input-luxe" placeholder="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            <input className="input-luxe" type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
            <input className="input-luxe" placeholder="Phone number" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <input className="input-luxe" placeholder="Job title" value={form.jobTitle} onChange={(e) => setForm({ ...form, jobTitle: e.target.value })} />
          </div>
          <textarea className="input-luxe min-h-28" placeholder="Short bio" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
          <button className="admin-btn" type="submit">
            <Save size={16} />
            Save profile
          </button>
        </form>
      </div>

      <form onSubmit={savePassword} className="admin-card max-w-2xl space-y-4">
        <div className="flex items-center gap-2">
          <KeyRound size={18} className="text-gold-600" />
          <h2 className="font-display text-2xl">Change password</h2>
        </div>
        <input
          className="input-luxe"
          type="password"
          placeholder="Current password"
          value={passwords.currentPassword}
          onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
          required
        />
        <input
          className="input-luxe"
          type="password"
          placeholder="New password"
          value={passwords.newPassword}
          onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
          minLength={8}
          required
        />
        <input
          className="input-luxe"
          type="password"
          placeholder="Confirm new password"
          value={passwords.confirm}
          onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}
          minLength={8}
          required
        />
        <button className="admin-btn-gold" type="submit">
          <KeyRound size={16} />
          Update password
        </button>
      </form>
      {status && <p className="text-sm text-emerald-700">{status}</p>}
      {error && <p className="text-sm text-terracotta-600">{error}</p>}
    </div>
  );
}
