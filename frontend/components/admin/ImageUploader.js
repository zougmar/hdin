'use client';

import { useState } from 'react';
import { ImagePlus } from 'lucide-react';
import { api } from '@/lib/api';
import { useAlert } from '@/context/AlertContext';

export default function ImageUploader({ label, value, onChange, accept = 'image/*', multiple = false }) {
  const { notify } = useAlert();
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
      notify({ type: 'error', title: 'Upload failed', message: err.message });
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
      <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-sand-300 bg-sand-50 px-4 py-4 text-sm transition hover:border-gold-500 hover:bg-white">
        <ImagePlus size={16} />
        {busy ? 'Uploading…' : 'Choose photo from computer or phone'}
        <input
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={(e) => upload(e.target.files)}
          className="hidden"
        />
      </label>
      {error && <p className="text-xs text-terracotta-600">{error}</p>}
    </div>
  );
}
