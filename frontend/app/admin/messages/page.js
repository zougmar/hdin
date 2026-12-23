'use client';

import { useEffect, useState } from 'react';
import { Mail, Trash2 } from 'lucide-react';
import { api } from '@/lib/api';

export default function AdminMessagesPage() {
  const [items, setItems] = useState([]);
  const load = () => api('/admin/messages').then(setItems);

  useEffect(() => {
    load().catch(() => {});
  }, []);

  return (
    <div>
      <p className="text-xs uppercase tracking-[0.22em] text-gold-600">Inbox</p>
      <h1 className="mt-1 font-display text-4xl">Messages</h1>
      <p className="mt-2 text-sm text-ink-700">Read contact form messages from the public website.</p>
      <div className="mt-8 space-y-4">
        {items.map((item) => (
          <div key={item._id} className={`rounded-[24px] bg-white p-5 shadow-[0_16px_40px_rgba(20,14,10,0.06)] ${item.read ? '' : 'ring-1 ring-gold-400'}`}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-medium">
                  {item.name} · {item.email}
                </p>
                <p className="text-sm text-ink-700">{item.subject}</p>
              </div>
              {!item.read && <span className="rounded-full bg-gold-500 px-2.5 py-1 text-[10px] uppercase tracking-[0.16em] text-ink-950">New</span>}
            </div>
            <p className="mt-3 text-sm leading-7">{item.message}</p>
            <div className="mt-4 flex gap-2">
              {!item.read && (
                <button
                  className="admin-btn-ghost"
                  onClick={async () => {
                    await api(`/admin/messages/${item._id}`, { method: 'PATCH' });
                    load();
                    window.dispatchEvent(new Event('admin-updated'));
                  }}
                >
                  <Mail size={15} />
                  Mark read
                </button>
              )}
              <button
                className="admin-btn-danger"
                onClick={async () => {
                  await api(`/admin/messages/${item._id}`, { method: 'DELETE' });
                  load();
                  window.dispatchEvent(new Event('admin-updated'));
                }}
              >
                <Trash2 size={15} />
                Delete
              </button>
            </div>
          </div>
        ))}
        {!items.length && <p className="text-sm text-ink-700">No messages yet.</p>}
      </div>
    </div>
  );
}
