'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import LocalizedField from '@/components/admin/LocalizedField';
import ImageUploader from '@/components/admin/ImageUploader';

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState(null);
  const [status, setStatus] = useState('');

  useEffect(() => {
    api('/admin/settings').then(setSettings);
  }, []);

  if (!settings) return <p>Loading settings…</p>;

  const save = async (e) => {
    e.preventDefault();
    const saved = await api('/admin/settings', { method: 'PUT', body: settings });
    setSettings(saved);
    setStatus('Settings saved. Public website updated.');
  };

  return (
    <form onSubmit={save} className="space-y-6">
      <h1 className="font-display text-4xl">Website settings</h1>
      <LocalizedField label="Website name" value={settings.websiteName} onChange={(websiteName) => setSettings({ ...settings, websiteName })} />
      <LocalizedField label="Tagline" value={settings.tagline} onChange={(tagline) => setSettings({ ...settings, tagline })} />
      <ImageUploader label="Logo" value={settings.logo} onChange={(file) => setSettings({ ...settings, logo: { url: file.url, publicId: file.publicId } })} />
      <ImageUploader label="Favicon" value={settings.favicon} accept="image/*,.ico" onChange={(file) => setSettings({ ...settings, favicon: { url: file.url, publicId: file.publicId } })} />
      <div className="grid gap-4 md:grid-cols-2">
        <input className="input-luxe" placeholder="Phone" value={settings.phone || ''} onChange={(e) => setSettings({ ...settings, phone: e.target.value })} />
        <input className="input-luxe" placeholder="WhatsApp number" value={settings.whatsapp || ''} onChange={(e) => setSettings({ ...settings, whatsapp: e.target.value })} />
        <input className="input-luxe" placeholder="Email" value={settings.email || ''} onChange={(e) => setSettings({ ...settings, email: e.target.value })} />
      </div>
      <LocalizedField label="Address" value={settings.address} onChange={(address) => setSettings({ ...settings, address })} />
      <div className="grid gap-4 md:grid-cols-2">
        {['instagram', 'facebook', 'tripadvisor', 'youtube', 'tiktok'].map((key) => (
          <input
            key={key}
            className="input-luxe"
            placeholder={key}
            value={settings.social?.[key] || ''}
            onChange={(e) => setSettings({ ...settings, social: { ...settings.social, [key]: e.target.value } })}
          />
        ))}
      </div>
      <LocalizedField label="Footer about" textarea value={settings.footer?.about} onChange={(about) => setSettings({ ...settings, footer: { ...settings.footer, about } })} />
      <LocalizedField label="Copyright" value={settings.footer?.copyright} onChange={(copyright) => setSettings({ ...settings, footer: { ...settings.footer, copyright } })} />
      <LocalizedField label="About title" value={settings.about?.title} onChange={(title) => setSettings({ ...settings, about: { ...settings.about, title } })} />
      <LocalizedField label="About story" textarea value={settings.about?.story} onChange={(story) => setSettings({ ...settings, about: { ...settings.about, story } })} />
      <LocalizedField label="About mission" textarea value={settings.about?.mission} onChange={(mission) => setSettings({ ...settings, about: { ...settings.about, mission } })} />
      <ImageUploader label="About image" value={settings.about?.image} onChange={(file) => setSettings({ ...settings, about: { ...settings.about, image: { url: file.url, publicId: file.publicId } } })} />
      <LocalizedField label="Contact title" value={settings.contact?.title} onChange={(title) => setSettings({ ...settings, contact: { ...settings.contact, title } })} />
      <button className="btn-dark" type="submit">
        Save settings
      </button>
      {status && <p className="text-sm text-terracotta-600">{status}</p>}
    </form>
  );
}
