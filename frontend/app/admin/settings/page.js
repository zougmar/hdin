'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  FileText,
  Globe,
  Home,
  Image as ImageIcon,
  Info,
  LayoutTemplate,
  Mail,
  Map,
  Phone,
  Search,
  Settings,
  Star,
  Tent,
} from 'lucide-react';
import { api } from '@/lib/api';
import { useAlert } from '@/context/AlertContext';
import LocalizedField from '@/components/admin/LocalizedField';
import ImageUploader from '@/components/admin/ImageUploader';
import AdminHomepagePage from '../homepage/page';
import AdminSeoPage from '../seo/page';
import AdminLanguagesPage from '../languages/page';

const PARTS = [
  { id: 'brand', label: 'Brand & contact', hint: 'Name, logo, phone, social links', icon: Settings },
  { id: 'homepage', label: 'Homepage', hint: 'Hero, banners, featured tours', icon: Home },
  { id: 'about', label: 'About page', hint: 'Story, mission, about image', icon: Info },
  { id: 'contact', label: 'Contact page', hint: 'Contact title and details', icon: Mail },
  { id: 'footer', label: 'Footer', hint: 'Footer text and copyright', icon: LayoutTemplate },
  { id: 'seo', label: 'SEO', hint: 'Titles and descriptions', icon: Search },
  { id: 'languages', label: 'Languages', hint: 'Default website language', icon: Globe },
];

const SHORTCUTS = [
  { href: '/admin/tours', label: 'Tours', icon: Tent },
  { href: '/admin/destinations', label: 'Destinations', icon: Map },
  { href: '/admin/gallery', label: 'Gallery', icon: ImageIcon },
  { href: '/admin/testimonials', label: 'Testimonials', icon: Star },
  { href: '/admin/requests', label: 'Requests', icon: FileText },
];

function SettingsWorkspace() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const part = searchParams.get('part') || 'brand';
  const { notify } = useAlert();
  const [settings, setSettings] = useState(null);
  const [status, setStatus] = useState('');

  useEffect(() => {
    api('/admin/settings').then(setSettings).catch(() => {});
  }, []);

  const current = useMemo(() => PARTS.find((item) => item.id === part) || PARTS[0], [part]);

  const save = async (e) => {
    e.preventDefault();
    try {
      const saved = await api('/admin/settings', { method: 'PUT', body: settings });
      setSettings(saved);
      setStatus('Saved. The public website is updated.');
      window.dispatchEvent(new Event('admin-updated'));
      notify({ type: 'success', title: 'Settings saved', message: 'The public website is updated.' });
    } catch (error) {
      notify({ type: 'error', title: 'Could not save settings', message: error.message });
    }
  };

  const selectPart = (id) => {
    setStatus('');
    router.replace(`/admin/settings?part=${id}`);
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.22em] text-gold-600">Website</p>
        <h1 className="mt-1 font-display text-4xl">Settings</h1>
        <p className="mt-2 text-sm text-ink-700">Choose a page or section, then edit the live website content.</p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[280px_1fr]">
        <aside className="h-fit rounded-[24px] bg-white p-4 shadow-[0_16px_40px_rgba(20,14,10,0.06)]">
          <p className="px-3 pb-3 text-[11px] uppercase tracking-[0.2em] text-gold-600">Choose a part</p>
          <div className="space-y-1">
            {PARTS.map((item) => {
              const Icon = item.icon;
              const active = current.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectPart(item.id)}
                  className={`flex w-full items-start gap-3 rounded-2xl px-3 py-3 text-left transition ${
                    active ? 'bg-gold-500 text-ink-950 shadow-md' : 'hover:bg-sand-50'
                  }`}
                >
                  <Icon size={16} className="mt-0.5" />
                  <span>
                    <span className="block text-sm font-medium">{item.label}</span>
                    <span className={`block text-xs ${active ? 'text-ink-800' : 'text-ink-700'}`}>{item.hint}</span>
                  </span>
                </button>
              );
            })}
          </div>
          <div className="mt-5 border-t border-sand-100 pt-4">
            <p className="px-3 pb-2 text-[11px] uppercase tracking-[0.2em] text-gold-600">More pages</p>
            {SHORTCUTS.map((item) => {
              const Icon = item.icon;
              return (
                <Link key={item.href} href={item.href} className="flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm transition hover:bg-sand-50">
                  <Icon size={15} />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </aside>

        <section className="rounded-[24px] bg-white p-6 shadow-[0_16px_40px_rgba(20,14,10,0.06)]">
          {part === 'homepage' && <AdminHomepagePage />}
          {part === 'seo' && <AdminSeoPage />}
          {part === 'languages' && <AdminLanguagesPage />}

          {['brand', 'about', 'contact', 'footer'].includes(part) && !settings && <p>Loading settings…</p>}

          {['brand', 'about', 'contact', 'footer'].includes(part) && settings && (
            <form onSubmit={save} className="space-y-6">
              <div>
                <h2 className="font-display text-3xl">{current.label}</h2>
                <p className="mt-1 text-sm text-ink-700">{current.hint}</p>
              </div>

              {part === 'brand' && (
                <>
                  <LocalizedField label="Website name" value={settings.websiteName} onChange={(websiteName) => setSettings({ ...settings, websiteName })} />
                  <LocalizedField label="Tagline" value={settings.tagline} onChange={(tagline) => setSettings({ ...settings, tagline })} />
                  <ImageUploader label="Logo" value={settings.logo} onChange={(file) => setSettings({ ...settings, logo: { url: file.url, publicId: file.publicId } })} />
                  <ImageUploader label="Favicon" value={settings.favicon} accept="image/*,.ico" onChange={(file) => setSettings({ ...settings, favicon: { url: file.url, publicId: file.publicId } })} />
                  <div className="grid gap-4 md:grid-cols-2">
                    <label className="text-sm">
                      Phone
                      <input className="input-luxe mt-1" value={settings.phone || ''} onChange={(e) => setSettings({ ...settings, phone: e.target.value })} />
                    </label>
                    <label className="text-sm">
                      WhatsApp
                      <input className="input-luxe mt-1" value={settings.whatsapp || ''} onChange={(e) => setSettings({ ...settings, whatsapp: e.target.value })} />
                    </label>
                    <label className="text-sm">
                      Email
                      <input className="input-luxe mt-1" value={settings.email || ''} onChange={(e) => setSettings({ ...settings, email: e.target.value })} />
                    </label>
                    <label className="text-sm">
                      Default currency
                      <select className="input-luxe mt-1" value={settings.defaultCurrency || 'EUR'} onChange={(e) => setSettings({ ...settings, defaultCurrency: e.target.value })}>
                        {['EUR', 'USD', 'MAD'].map((item) => (
                          <option key={item}>{item}</option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <LocalizedField label="Address" value={settings.address} onChange={(address) => setSettings({ ...settings, address })} />
                  <div className="grid gap-4 md:grid-cols-2">
                    {['instagram', 'facebook', 'tripadvisor', 'youtube', 'tiktok'].map((key) => (
                      <label key={key} className="text-sm capitalize">
                        {key}
                        <input
                          className="input-luxe mt-1"
                          value={settings.social?.[key] || ''}
                          onChange={(e) => setSettings({ ...settings, social: { ...settings.social, [key]: e.target.value } })}
                        />
                      </label>
                    ))}
                  </div>
                </>
              )}

              {part === 'about' && (
                <>
                  <LocalizedField label="About title" value={settings.about?.title} onChange={(title) => setSettings({ ...settings, about: { ...settings.about, title } })} />
                  <LocalizedField label="About subtitle" value={settings.about?.subtitle} onChange={(subtitle) => setSettings({ ...settings, about: { ...settings.about, subtitle } })} />
                  <LocalizedField label="About story" textarea value={settings.about?.story} onChange={(story) => setSettings({ ...settings, about: { ...settings.about, story } })} />
                  <LocalizedField label="About mission" textarea value={settings.about?.mission} onChange={(mission) => setSettings({ ...settings, about: { ...settings.about, mission } })} />
                  <ImageUploader label="About image" value={settings.about?.image} onChange={(file) => setSettings({ ...settings, about: { ...settings.about, image: { url: file.url, publicId: file.publicId } } })} />
                  {(settings.about?.stats || []).map((stat, index) => (
                    <div key={`stat-${index}`} className="space-y-3 rounded-3xl bg-sand-50 p-4">
                      <label className="block text-sm">
                        Stat {index + 1} value
                        <input
                          className="input-luxe mt-1"
                          value={stat.value || ''}
                          onChange={(e) => {
                            const stats = [...(settings.about?.stats || [])];
                            stats[index] = { ...stat, value: e.target.value };
                            setSettings({ ...settings, about: { ...settings.about, stats } });
                          }}
                        />
                      </label>
                      <LocalizedField
                        label={`Stat ${index + 1} label`}
                        value={stat.label}
                        onChange={(label) => {
                          const stats = [...(settings.about?.stats || [])];
                          stats[index] = { ...stat, label };
                          setSettings({ ...settings, about: { ...settings.about, stats } });
                        }}
                      />
                    </div>
                  ))}
                  {(settings.about?.values || []).map((value, index) => (
                    <div key={`value-${index}`} className="space-y-3 rounded-3xl bg-sand-50 p-4">
                      <LocalizedField
                        label={`Value ${index + 1} title`}
                        value={value.title}
                        onChange={(title) => {
                          const values = [...(settings.about?.values || [])];
                          values[index] = { ...value, title };
                          setSettings({ ...settings, about: { ...settings.about, values } });
                        }}
                      />
                      <LocalizedField
                        label={`Value ${index + 1} description`}
                        textarea
                        value={value.description}
                        onChange={(description) => {
                          const values = [...(settings.about?.values || [])];
                          values[index] = { ...value, description };
                          setSettings({ ...settings, about: { ...settings.about, values } });
                        }}
                      />
                    </div>
                  ))}
                </>
              )}

              {part === 'contact' && (
                <>
                  <LocalizedField label="Contact title" value={settings.contact?.title} onChange={(title) => setSettings({ ...settings, contact: { ...settings.contact, title } })} />
                  <LocalizedField label="Contact subtitle" textarea value={settings.contact?.subtitle} onChange={(subtitle) => setSettings({ ...settings, contact: { ...settings.contact, subtitle } })} />
                  <LocalizedField label="Opening hours" value={settings.contact?.hours} onChange={(hours) => setSettings({ ...settings, contact: { ...settings.contact, hours } })} />
                  <div className="grid gap-4 md:grid-cols-2">
                    <label className="text-sm">
                      <span className="inline-flex items-center gap-2"><Phone size={14} /> Phone</span>
                      <input className="input-luxe mt-1" value={settings.phone || ''} onChange={(e) => setSettings({ ...settings, phone: e.target.value })} />
                    </label>
                    <label className="text-sm">
                      Email
                      <input className="input-luxe mt-1" value={settings.email || ''} onChange={(e) => setSettings({ ...settings, email: e.target.value })} />
                    </label>
                  </div>
                  <LocalizedField label="Address" value={settings.address} onChange={(address) => setSettings({ ...settings, address })} />
                </>
              )}

              {part === 'footer' && (
                <>
                  <LocalizedField label="Footer about" textarea value={settings.footer?.about} onChange={(about) => setSettings({ ...settings, footer: { ...settings.footer, about } })} />
                  <LocalizedField label="Copyright" value={settings.footer?.copyright} onChange={(copyright) => setSettings({ ...settings, footer: { ...settings.footer, copyright } })} />
                </>
              )}

              <button className="admin-btn" type="submit">
                Save {current.label}
              </button>
              {status && <p className="text-sm text-emerald-700">{status}</p>}
            </form>
          )}
        </section>
      </div>
    </div>
  );
}

export default function AdminSettingsPage() {
  return (
    <Suspense fallback={<p>Loading settings…</p>}>
      <SettingsWorkspace />
    </Suspense>
  );
}
