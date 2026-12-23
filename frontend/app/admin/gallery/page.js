'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useAlert } from '@/context/AlertContext';
import LocalizedField from '@/components/admin/LocalizedField';
import ImageUploader from '@/components/admin/ImageUploader';

export default function AdminGalleryPage() {
  const { confirm, notify } = useAlert();
  const [items, setItems] = useState([]);
  const [title, setTitle] = useState({ en: '', fr: '', de: '', ar: '' });

  const load = () => api('/admin/gallery').then(setItems);
  useEffect(() => {
    load().catch(() => {});
  }, []);

  const move = async (index, direction) => {
    const next = [...items];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setItems(next);
    await api('/admin/gallery/reorder', {
      method: 'PUT',
      body: { items: next.map((item, order) => ({ id: item._id, order })) },
    });
  };

  return (
    <div>
      <h1 className="font-display text-4xl">Gallery</h1>
      <div className="mt-6 rounded-[24px] bg-white p-6 shadow-luxe">
        <LocalizedField label="New image title" value={title} onChange={setTitle} />
        <div className="mt-4">
          <ImageUploader
            multiple
            label="Upload gallery photos"
            onChange={async (uploaded) => {
              for (const file of uploaded) {
                await api('/admin/gallery', {
                  method: 'POST',
                  body: { title, url: file.url, publicId: file.publicId, published: true, order: items.length },
                });
              }
              load();
              notify({ type: 'success', title: 'Gallery updated', message: 'The new photos are now in the gallery.' });
            }}
          />
        </div>
      </div>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {items.map((item, index) => (
          <div key={item._id} className="rounded-2xl bg-white p-3 shadow">
            <img src={item.url} alt="" className="h-40 w-full rounded-xl object-cover" />
            <p className="mt-2 text-sm">{item.title?.en}</p>
            <div className="mt-2 flex gap-3 text-xs">
              <button onClick={() => move(index, -1)}>Up</button>
              <button onClick={() => move(index, 1)}>Down</button>
              <button
                className="text-terracotta-600"
                onClick={async () => {
                  const ok = await confirm({
                    title: 'Delete photo',
                    message: 'Delete this gallery photo?',
                    confirmLabel: 'Delete',
                    cancelLabel: 'Cancel',
                    tone: 'warning',
                  });
                  if (!ok) return;
                  try {
                    await api(`/admin/gallery/${item._id}`, { method: 'DELETE' });
                    load();
                    notify({ type: 'success', title: 'Photo deleted', message: 'The gallery photo was removed.' });
                  } catch (error) {
                    notify({ type: 'error', title: 'Could not delete photo', message: error.message });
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
  );
}
