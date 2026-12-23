'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useAlert } from '@/context/AlertContext';
import LocalizedField from '@/components/admin/LocalizedField';
import ImageUploader from '@/components/admin/ImageUploader';

const empty = {
  name: { en: '', fr: '', de: '', ar: '' },
  slug: '',
  region: { en: '', fr: '', de: '', ar: '' },
  shortDescription: { en: '', fr: '', de: '', ar: '' },
  description: { en: '', fr: '', de: '', ar: '' },
  coverImage: { url: '', publicId: '' },
  featured: true,
  published: true,
};

export default function AdminDestinationsPage() {
  const { confirm, notify } = useAlert();
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);

  const load = () => api('/admin/destinations').then(setItems);
  useEffect(() => {
    load().catch(() => {});
  }, []);

  const save = async (e) => {
    e.preventDefault();
    try {
      if (editing) await api(`/admin/destinations/${editing}`, { method: 'PUT', body: form });
      else await api('/admin/destinations', { method: 'POST', body: form });
      setForm(empty);
      setEditing(null);
      load();
      notify({ type: 'success', title: 'Destination saved', message: 'The public website will show the updated destination.' });
    } catch (error) {
      notify({ type: 'error', title: 'Could not save destination', message: error.message });
    }
  };

  return (
    <div className="grid gap-8 xl:grid-cols-[1fr_1fr]">
      <div>
        <h1 className="font-display text-4xl">Destinations</h1>
        <div className="mt-6 space-y-3">
          {items.map((item) => (
            <div key={item._id} className="flex items-center justify-between rounded-2xl bg-white p-4 shadow transition hover:-translate-y-0.5 hover:shadow-md">
              <div className="flex items-center gap-3">
                {item.coverImage?.url ? (
                  <img src={item.coverImage.url} alt="" className="h-14 w-14 rounded-xl object-cover" />
                ) : (
                  <div className="h-14 w-14 rounded-xl bg-sand-100" />
                )}
                <div>
                  <p>{item.name?.en}</p>
                  <p className="text-xs text-ink-700">/{item.slug}</p>
                </div>
              </div>
              <div className="flex gap-3 text-sm">
                <button
                  className="admin-btn-ghost !px-3 !py-2"
                  onClick={() => {
                    setEditing(item._id);
                    setForm(item);
                  }}
                >
                  Edit
                </button>
                <button
                  className="admin-btn-danger !px-3 !py-2"
                  onClick={async () => {
                    const ok = await confirm({
                      title: 'Delete destination',
                      message: 'Delete this destination?',
                      confirmLabel: 'Delete',
                      cancelLabel: 'Cancel',
                      tone: 'warning',
                    });
                    if (!ok) return;
                    try {
                      await api(`/admin/destinations/${item._id}`, { method: 'DELETE' });
                      load();
                      notify({ type: 'success', title: 'Destination deleted', message: 'The destination was removed.' });
                    } catch (error) {
                      notify({ type: 'error', title: 'Could not delete destination', message: error.message });
                    }
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
      <form onSubmit={save} className="space-y-4 rounded-[24px] bg-white p-6 shadow-luxe">
        <h2 className="font-display text-2xl">{editing ? 'Edit destination' : 'New destination'}</h2>
        <LocalizedField label="Name" value={form.name} onChange={(name) => setForm({ ...form, name })} />
        <LocalizedField label="Region" value={form.region} onChange={(region) => setForm({ ...form, region })} />
        <LocalizedField label="Short description" textarea value={form.shortDescription} onChange={(shortDescription) => setForm({ ...form, shortDescription })} />
        <LocalizedField label="Description" textarea value={form.description} onChange={(description) => setForm({ ...form, description })} />
        <ImageUploader label="Cover image" value={form.coverImage} onChange={(file) => setForm({ ...form, coverImage: { url: file.url, publicId: file.publicId } })} />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} />
          Published
        </label>
        <button className="btn-dark" type="submit">
          Save destination
        </button>
      </form>
    </div>
  );
}
