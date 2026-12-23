'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useAlert } from '@/context/AlertContext';
import LocalizedField from '@/components/admin/LocalizedField';
import ImageUploader from '@/components/admin/ImageUploader';

const empty = {
  customerName: '',
  rating: 5,
  photo: { url: '', publicId: '' },
  review: { en: '', fr: '', de: '', ar: '' },
  location: { en: '', fr: '', de: '', ar: '' },
  published: true,
};

export default function AdminTestimonialsPage() {
  const { confirm, notify } = useAlert();
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);

  const load = () => api('/admin/testimonials').then(setItems);
  useEffect(() => {
    load().catch(() => {});
  }, []);

  const save = async (e) => {
    e.preventDefault();
    try {
      if (editing) await api(`/admin/testimonials/${editing}`, { method: 'PUT', body: form });
      else await api('/admin/testimonials', { method: 'POST', body: form });
      setForm(empty);
      setEditing(null);
      load();
      notify({ type: 'success', title: 'Review saved', message: 'The testimonial is updated on the website.' });
    } catch (error) {
      notify({ type: 'error', title: 'Could not save review', message: error.message });
    }
  };

  return (
    <div className="grid gap-8 xl:grid-cols-2">
      <div>
        <h1 className="font-display text-4xl">Testimonials</h1>
        <div className="mt-6 space-y-3">
          {items.map((item) => (
            <div key={item._id} className="rounded-2xl bg-white p-4 shadow transition hover:-translate-y-0.5 hover:shadow-md">
              <div className="mb-3 flex items-center gap-3">
                {item.photo?.url ? (
                  <img src={item.photo.url} alt="" className="h-12 w-12 rounded-full object-cover" />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-ink-900 text-xs text-gold-400">
                    {item.customerName?.[0]}
                  </div>
                )}
                <p className="font-medium">{item.customerName}</p>
              </div>
              <p className="text-sm text-ink-700">{item.review?.en}</p>
              <div className="mt-2 flex gap-3 text-sm">
                <button
                  onClick={() => {
                    setEditing(item._id);
                    setForm(item);
                  }}
                >
                  Edit
                </button>
                <button
                  className="text-terracotta-600"
                  onClick={async () => {
                    const ok = await confirm({
                      title: 'Delete review',
                      message: 'Delete this testimonial?',
                      confirmLabel: 'Delete',
                      cancelLabel: 'Cancel',
                      tone: 'warning',
                    });
                    if (!ok) return;
                    try {
                      await api(`/admin/testimonials/${item._id}`, { method: 'DELETE' });
                      load();
                      notify({ type: 'success', title: 'Review deleted', message: 'The testimonial was removed.' });
                    } catch (error) {
                      notify({ type: 'error', title: 'Could not delete review', message: error.message });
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
        <h2 className="font-display text-2xl">{editing ? 'Edit review' : 'New review'}</h2>
        <input className="input-luxe" placeholder="Customer name" value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} required />
        <input className="input-luxe" type="number" min="1" max="5" value={form.rating} onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })} />
        <ImageUploader label="Customer photo" value={form.photo} onChange={(file) => setForm({ ...form, photo: { url: file.url, publicId: file.publicId } })} />
        <LocalizedField label="Review" textarea value={form.review} onChange={(review) => setForm({ ...form, review })} />
        <LocalizedField label="Location" value={form.location} onChange={(location) => setForm({ ...form, location })} />
        <button className="btn-dark" type="submit">
          Save review
        </button>
      </form>
    </div>
  );
}
