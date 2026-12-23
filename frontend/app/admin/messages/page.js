'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';

export default function AdminMessagesPage() {
  const [items, setItems] = useState([]);
  const load = () => api('/admin/messages').then(setItems);

  useEffect(() => {
    load().catch(() => {});
  }, []);

  return (
    <div>
      <h1 className="font-display text-4xl">Messages</h1>
      <div className="mt-6 space-y-4">
        {items.map((item) => (
          <div key={item._id} className={`rounded-2xl bg-white p-5 shadow ${item.read ? '' : 'ring-1 ring-gold-400'}`}>
            <p className="font-medium">
              {item.name} · {item.email}
            </p>
            <p className="text-sm text-ink-700">{item.subject}</p>
            <p className="mt-2 text-sm">{item.message}</p>
            <div className="mt-3 flex gap-3 text-sm">
              {!item.read && (
                <button
                  onClick={async () => {
                    await api(`/admin/messages/${item._id}`, { method: 'PATCH' });
                    load();
                  }}
                >
                  Mark read
                </button>
              )}
              <button
                className="text-terracotta-600"
                onClick={async () => {
                  await api(`/admin/messages/${item._id}`, { method: 'DELETE' });
                  load();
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
