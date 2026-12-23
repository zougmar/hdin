'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import LocalizedField from '@/components/admin/LocalizedField';
import ImageUploader from '@/components/admin/ImageUploader';

const PAGES = ['home', 'tours', 'destinations', 'about', 'gallery', 'contact', 'booking'];

export default function AdminSeoPage() {
  const [settings, setSettings] = useState(null);
  const [status, setStatus] = useState('');

  useEffect(() => {
    api('/admin/settings').then(setSettings);
  }, []);

  if (!settings) return <p>Loading SEO…</p>;

  const save = async (e) => {
    e.preventDefault();
    const saved = await api('/admin/settings', { method: 'PUT', body: settings });
    setSettings(saved);
    setStatus('SEO settings saved.');
  };

  return (
    <form onSubmit={save} className="space-y-8">
      <h1 className="font-display text-4xl">SEO management</h1>
      <LocalizedField label="Default meta title" value={settings.seo?.metaTitle} onChange={(metaTitle) => setSettings({ ...settings, seo: { ...settings.seo, metaTitle } })} />
      <LocalizedField label="Default meta description" textarea value={settings.seo?.metaDescription} onChange={(metaDescription) => setSettings({ ...settings, seo: { ...settings.seo, metaDescription } })} />
      <ImageUploader
        label="Open Graph image"
        value={{ url: settings.seo?.ogImage }}
        onChange={(file) => setSettings({ ...settings, seo: { ...settings.seo, ogImage: file.url } })}
      />
      {PAGES.map((page) => (
        <div key={page} className="rounded-[24px] bg-white p-5 shadow">
          <h2 className="mb-4 font-display text-2xl capitalize">{page}</h2>
          <LocalizedField
            label="Meta title"
            value={settings.seo?.pages?.[page]?.metaTitle}
            onChange={(metaTitle) =>
              setSettings({
                ...settings,
                seo: {
                  ...settings.seo,
                  pages: { ...settings.seo.pages, [page]: { ...settings.seo.pages?.[page], metaTitle } },
                },
              })
            }
          />
          <div className="mt-4">
            <LocalizedField
              label="Meta description"
              textarea
              value={settings.seo?.pages?.[page]?.metaDescription}
              onChange={(metaDescription) =>
                setSettings({
                  ...settings,
                  seo: {
                    ...settings.seo,
                    pages: { ...settings.seo.pages, [page]: { ...settings.seo.pages?.[page], metaDescription } },
                  },
                })
              }
            />
          </div>
        </div>
      ))}
      <p className="text-sm text-ink-700">Tour and destination URLs are generated from editable slugs, for example /tours/erg-chebbi-signature-escape.</p>
      <button className="btn-dark" type="submit">
        Save SEO
      </button>
      {status && <p className="text-sm text-terracotta-600">{status}</p>}
    </form>
  );
}
