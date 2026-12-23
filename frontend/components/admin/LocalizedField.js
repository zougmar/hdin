'use client';

import { LOCALES } from '@/lib/i18n';

export default function LocalizedField({ label, value = {}, onChange, textarea = false }) {
  const current = { en: '', fr: '', de: '', ar: '', ...value };

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-ink-800">{label}</p>
      <div className="grid gap-3 md:grid-cols-2">
        {LOCALES.map((locale) => (
          <label key={locale.code} className="block text-xs uppercase tracking-wide text-ink-700">
            {locale.name}
            {textarea ? (
              <textarea
                className="input-luxe mt-1 min-h-24"
                dir={locale.code === 'ar' ? 'rtl' : 'ltr'}
                value={current[locale.code] || ''}
                onChange={(e) => onChange({ ...current, [locale.code]: e.target.value })}
              />
            ) : (
              <input
                className="input-luxe mt-1"
                dir={locale.code === 'ar' ? 'rtl' : 'ltr'}
                value={current[locale.code] || ''}
                onChange={(e) => onChange({ ...current, [locale.code]: e.target.value })}
              />
            )}
          </label>
        ))}
      </div>
    </div>
  );
}
