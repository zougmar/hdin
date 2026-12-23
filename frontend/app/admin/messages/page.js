'use client';

import { useEffect, useMemo, useState } from 'react';
import { Mail, Phone, Search, Trash2 } from 'lucide-react';
import { api } from '@/lib/api';
import { useAlert } from '@/context/AlertContext';
import GuestAvatar from '@/components/admin/GuestAvatar';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'unread', label: 'Unread' },
  { id: 'read', label: 'Read' },
];

const LANGUAGE_LABELS = { en: 'English', fr: 'French', de: 'German', ar: 'Arabic' };

function formatDate(value) {
  if (!value) return '—';
  return new Date(value).toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function AdminMessagesPage() {
  const { confirm, notify } = useAlert();
  const [items, setItems] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');

  const load = () => api('/admin/messages').then(setItems);

  useEffect(() => {
    load().catch(() => {});
  }, []);

  const counts = useMemo(
    () => ({
      all: items.length,
      unread: items.filter((item) => !item.read).length,
      read: items.filter((item) => item.read).length,
    }),
    [items]
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      const matchesFilter = filter === 'all' || (filter === 'unread' ? !item.read : item.read);
      const haystack = `${item.name} ${item.email} ${item.phone} ${item.subject} ${item.message}`.toLowerCase();
      return matchesFilter && (!q || haystack.includes(q));
    });
  }, [items, filter, query]);

  const selected = items.find((item) => item._id === selectedId) || visible[0] || null;

  const openMessage = async (item) => {
    setSelectedId(item._id);
    if (!item.read) {
      await api(`/admin/messages/${item._id}`, { method: 'PATCH' });
      await load();
      window.dispatchEvent(new Event('admin-updated'));
    }
  };

  const removeMessage = async (id) => {
    const ok = await confirm({
      title: 'Delete message',
      message: 'Delete this message?',
      confirmLabel: 'Delete',
      cancelLabel: 'Cancel',
      tone: 'warning',
    });
    if (!ok) return;
    try {
      await api(`/admin/messages/${id}`, { method: 'DELETE' });
      setSelectedId(null);
      await load();
      window.dispatchEvent(new Event('admin-updated'));
      notify({ type: 'success', title: 'Message deleted', message: 'The conversation was removed from the inbox.' });
    } catch (error) {
      notify({ type: 'error', title: 'Could not delete', message: error.message });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.22em] text-gold-600">Inbox</p>
        <h1 className="mt-1 font-display text-4xl">Messages</h1>
        <p className="mt-2 text-sm text-ink-700">Open a conversation to read the full message and reply to the guest.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {FILTERS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setFilter(item.id)}
            className={`rounded-[22px] p-5 text-left shadow-[0_16px_40px_rgba(20,14,10,0.06)] transition hover:-translate-y-0.5 ${
              filter === item.id ? 'bg-ink-950 text-cream' : 'bg-white'
            }`}
          >
            <p className={`text-xs uppercase tracking-[0.18em] ${filter === item.id ? 'text-gold-400' : 'text-gold-600'}`}>{item.label}</p>
            <p className="mt-2 font-display text-3xl">{counts[item.id]}</p>
          </button>
        ))}
      </div>

      <div className="grid min-h-[620px] overflow-hidden rounded-[28px] bg-white shadow-[0_16px_40px_rgba(20,14,10,0.06)] xl:grid-cols-[360px_1fr]">
        <aside className="border-b border-sand-100 xl:border-b-0 xl:border-r">
          <div className="space-y-3 p-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-700" size={16} />
              <input
                className="input-luxe pl-10"
                placeholder="Search messages"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              {FILTERS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFilter(item.id)}
                  className={`rounded-full px-3 py-1.5 text-xs transition ${
                    filter === item.id ? 'bg-gold-500 text-ink-950' : 'bg-sand-50 text-ink-800 hover:bg-sand-100'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
          <div className="max-h-[520px] overflow-y-auto">
            {visible.map((item) => {
              const active = selected?._id === item._id;
              return (
                <button
                  key={item._id}
                  type="button"
                  onClick={() => openMessage(item)}
                  className={`flex w-full items-start gap-3 border-t border-sand-100 px-4 py-4 text-left transition ${
                    active ? 'bg-sand-50' : 'hover:bg-sand-50/70'
                  }`}
                >
                  <GuestAvatar name={item.name} size={42} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className={`truncate text-sm ${item.read ? 'font-medium' : 'font-semibold'}`}>{item.name}</p>
                      {!item.read && <span className="h-2.5 w-2.5 rounded-full bg-gold-500" />}
                    </div>
                    <p className="mt-1 truncate text-xs text-ink-700">{item.subject || 'No subject'}</p>
                    <p className="mt-1 truncate text-xs text-ink-700">{item.message}</p>
                  </div>
                </button>
              );
            })}
            {!visible.length && <p className="px-4 py-8 text-center text-sm text-ink-700">No messages match this view.</p>}
          </div>
        </aside>

        <section className="flex min-h-[420px] flex-col bg-[#fbf7f1]">
          {selected ? (
            <>
              <div className="border-b border-sand-100 bg-white px-6 py-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <GuestAvatar name={selected.name} size={56} />
                    <div>
                      <h2 className="font-display text-3xl">{selected.name}</h2>
                      <p className="mt-1 text-sm text-ink-700">{selected.email}</p>
                    </div>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs ${selected.read ? 'bg-sand-100 text-ink-700' : 'bg-gold-500 text-ink-950'}`}>
                    {selected.read ? 'Read' : 'New'}
                  </span>
                </div>
              </div>

              <div className="flex-1 space-y-5 p-6">
                <div className="grid gap-3 sm:grid-cols-2">
                  <a href={`mailto:${selected.email}?subject=${encodeURIComponent(`Re: ${selected.subject || 'Your message'}`)}`} className="admin-btn">
                    <Mail size={15} />
                    Reply by email
                  </a>
                  {selected.phone ? (
                    <a href={`tel:${selected.phone}`} className="admin-btn-ghost">
                      <Phone size={15} />
                      Call {selected.phone}
                    </a>
                  ) : (
                    <div className="rounded-full border border-sand-200 bg-white px-4 py-2.5 text-center text-sm text-ink-700">No phone number</div>
                  )}
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="rounded-2xl bg-white p-4">
                    <p className="text-xs uppercase tracking-[0.16em] text-gold-600">Subject</p>
                    <p className="mt-2 text-sm font-medium">{selected.subject || 'No subject'}</p>
                  </div>
                  <div className="rounded-2xl bg-white p-4">
                    <p className="text-xs uppercase tracking-[0.16em] text-gold-600">Language</p>
                    <p className="mt-2 text-sm font-medium">{LANGUAGE_LABELS[selected.language] || selected.language || 'English'}</p>
                  </div>
                  <div className="rounded-2xl bg-white p-4">
                    <p className="text-xs uppercase tracking-[0.16em] text-gold-600">Received</p>
                    <p className="mt-2 text-sm font-medium">{formatDate(selected.createdAt)}</p>
                  </div>
                </div>

                <article className="rounded-[24px] bg-white p-6 shadow-[0_12px_30px_rgba(20,14,10,0.04)]">
                  <p className="text-xs uppercase tracking-[0.16em] text-gold-600">Message</p>
                  <p className="mt-4 whitespace-pre-wrap text-sm leading-8 text-ink-800">{selected.message}</p>
                </article>
              </div>

              <div className="border-t border-sand-100 bg-white px-6 py-4">
                <button className="admin-btn-danger" type="button" onClick={() => removeMessage(selected._id)}>
                  <Trash2 size={15} />
                  Delete message
                </button>
              </div>
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center p-8 text-sm text-ink-700">Select a message to read the full details.</div>
          )}
        </section>
      </div>
    </div>
  );
}
