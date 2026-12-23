'use client';

import { useState } from 'react';
import { api } from '@/lib/api';

export default function ImageUploader({ label, value, onChange, accept = 'image/*', multiple = false }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const upload = async (files) => {
    if (!files?.length) return;
    setBusy(true);
    setError('');
    try {
      const form = new FormData();
      Array.from(files).forEach((file) => form.append('files', file));
      const uploaded = await api('/admin/media', { method: 'POST', body: form });
      if (multiple) {
        onChange(uploaded);
      } else {
        onChange(uploaded[0]);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-2">
      {label && <p className="text-sm font-medium">{label}</p>}
      {value?.url && !multiple && (
        <img src={value.url} alt="" className="h-32 w-full rounded-2xl object-cover" />
      )}
      <input
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={(e) => upload(e.target.files)}
        className="block w-full text-sm"
      />
      {busy && <p className="text-xs text-ink-700">Uploading…</p>}
      {error && <p className="text-xs text-terracotta-600">{error}</p>}
    </div>
  );
}
