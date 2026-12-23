'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useAlert } from '@/context/AlertContext';
import ImageUploader from '@/components/admin/ImageUploader';

export default function AdminMediaPage() {
  const { confirm, notify } = useAlert();
  const [items, setItems] = useState([]);

  const load = () => api('/admin/media').then(setItems);
  useEffect(() => {
    load().catch(() => {});
  }, []);

  const replace = async (id, file) => {
    const form = new FormData();
    form.append('file', file);
    await api(`/admin/media/${id}`, { method: 'PUT', body: form });
    load();
  };

  return (
    <div>
      <h1 className="font-display text-4xl">Image management</h1>
      <p className="mt-2 text-sm text-ink-700">Upload from computer or phone. Files are stored in Cloudinary when configured, otherwise locally.</p>
      <div className="mt-6 rounded-[24px] bg-white p-6 shadow-luxe">
        <ImageUploader multiple label="Upload photos or video" accept="image/*,video/*" onChange={() => load()} />
      </div>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {items.map((item) => (
          <div key={item._id} className="rounded-2xl bg-white p-3 shadow">
            {item.resourceType === 'video' ? (
              <video src={item.url} className="h-40 w-full rounded-xl object-cover" controls />
            ) : (
              <img src={item.url} alt="" className="h-40 w-full rounded-xl object-cover" />
            )}
            <p className="mt-2 truncate text-xs">{item.url}</p>
            <div className="mt-2 flex items-center gap-3 text-xs">
              <label className="cursor-pointer text-gold-600">
                Replace
                <input type="file" className="hidden" accept="image/*,video/*" onChange={(e) => e.target.files?.[0] && replace(item._id, e.target.files[0])} />
              </label>
              <button
                className="text-terracotta-600"
                onClick={async () => {
                  const ok = await confirm({
                    title: 'Delete file',
                    message: 'Delete this image or video?',
                    confirmLabel: 'Delete',
                    cancelLabel: 'Cancel',
                    tone: 'warning',
                  });
                  if (!ok) return;
                  try {
                    await api(`/admin/media/${item._id}`, { method: 'DELETE' });
                    load();
                    notify({ type: 'success', title: 'File deleted', message: 'The media file was removed.' });
                  } catch (error) {
                    notify({ type: 'error', title: 'Could not delete file', message: error.message });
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
