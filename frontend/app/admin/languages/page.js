'use client';

import { useEffect, useState } from 'react';
import { Globe, Save } from 'lucide-react';
import { api } from '@/lib/api';
import { useAlert } from '@/context/AlertContext';
import { LOCALES } from '@/lib/i18n';

export default function AdminLanguagesPage() {
  const { notify } = useAlert();
  const [settings, setSettings] = useState(null);
  const [status, setStatus] = useState('');

  useEffect(() => {
    api('/admin/settings').then(setSettings).catch(() => {});
  }, []);

  if (!settings) return <p>Loading languages…</p>;

  const save = async (code) => {
    try {
      const saved = await api('/admin/settings', { method: 'PUT', body: { ...settings, defaultLanguage: code } });
      setSettings(saved);
      setStatus(`Default language is now ${code.toUpperCase()}. Public website updated.`);
      window.dispatchEvent(new Event('admin-updated'));
      notify({ type: 'success', title: 'Language updated', message: `Default language is now ${code.toUpperCase()}.` });
    } catch (error) {
      notify({ type: 'error', title: 'Could not update language', message: error.message });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.22em] text-gold-600">Localization</p>
        <h1 className="mt-1 font-display text-4xl">Languages</h1>
        <p className="mt-2 text-sm text-ink-700">The public website is live in English, French, German, and Arabic. Choose the default language below.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {LOCALES.map((locale) => {
          const active = settings.defaultLanguage === locale.code;
          return (
            <button
              key={locale.code}
              onClick={() => save(locale.code)}
              className={`rounded-[24px] p-6 text-left transition hover:-translate-y-1 ${
                active ? 'bg-gold-500 text-ink-950 shadow-lg' : 'bg-white shadow-[0_16px_40px_rgba(20,14,10,0.06)] hover:shadow-lg'
              }`}
            >
              <Globe size={20} />
              <p className="mt-4 font-display text-3xl">{locale.label}</p>
              <p className="mt-1 text-sm">{locale.name}</p>
              <p className="mt-4 text-xs uppercase tracking-[0.18em]">{active ? 'Default language' : 'Set as default'}</p>
            </button>
          );
        })}
      </div>
      {status && (
        <p className="inline-flex items-center gap-2 text-sm text-emerald-700">
          <Save size={14} />
          {status}
        </p>
      )}
    </div>
  );
}
