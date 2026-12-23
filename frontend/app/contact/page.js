'use client';

import { useState } from 'react';
import { api } from '@/lib/api';
import { useSite } from '@/context/SiteContext';
import { useAlert } from '@/context/AlertContext';
import PageHero from '@/components/PageHero';

export default function ContactPage() {
  const { settings, tx, label, locale } = useSite();
  const { notify } = useAlert();
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [status, setStatus] = useState('');

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      await api('/contact', { method: 'POST', body: { ...form, language: locale } });
      setStatus(label('contactSuccess'));
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
      notify({ type: 'success', title: label('alertSuccess'), message: label('contactSuccess') });
    } catch (error) {
      setStatus(error.message);
      notify({ type: 'error', title: label('alertError'), message: error.message });
    }
  };

  return (
    <>
      <PageHero title={tx(settings?.contact?.title) || label('contact')} subtitle={tx(settings?.contact?.subtitle)} image={settings?.about?.image?.url} />
      <section className="container-luxe grid gap-12 py-16 lg:grid-cols-2">
        <div className="space-y-4 text-ink-700">
          <p>{settings?.phone}</p>
          <p>{settings?.email}</p>
          <p>{tx(settings?.address)}</p>
          <p>{tx(settings?.contact?.hours)}</p>
        </div>
        <form onSubmit={onSubmit} className="space-y-4 rounded-[28px] bg-white p-8 shadow-luxe">
          <input className="input-luxe" placeholder={label('fullName')} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <input className="input-luxe" type="email" placeholder={label('email')} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          <input className="input-luxe" placeholder={label('phone')} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <input className="input-luxe" placeholder={label('subject')} value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
          <textarea className="input-luxe min-h-32" placeholder={label('message')} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required />
          <button className="btn-dark" type="submit">
            {label('sendMessage')}
          </button>
          {status && <p className="text-sm text-terracotta-600">{status}</p>}
        </form>
      </section>
    </>
  );
}
