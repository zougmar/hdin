'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  CalendarDays,
  Check,
  Eye,
  Mail,
  MessageCircle,
  Phone,
  Search,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { api } from '@/lib/api';
import { toInputDate } from '@/lib/dates';
import { useAlert } from '@/context/AlertContext';
import GuestAvatar from '@/components/admin/GuestAvatar';
import ImageUploader from '@/components/admin/ImageUploader';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'pending', label: 'Pending' },
  { id: 'confirmed', label: 'Confirmed' },
  { id: 'cancelled', label: 'Cancelled' },
];

const LANGUAGE_LABELS = { en: 'English', fr: 'French', de: 'German', ar: 'Arabic' };

function referenceOf(id) {
  return `GDT-${String(id || '').slice(-6).toUpperCase()}`;
}

function formatDate(value, withTime = false) {
  if (!value) return '—';
  return new Date(value).toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  });
}

function statusClass(status) {
  if (status === 'confirmed') return 'bg-emerald-50 text-emerald-700';
  if (status === 'cancelled') return 'bg-red-50 text-red-600';
  return 'bg-amber-50 text-amber-700';
}

function digits(phone) {
  return String(phone || '').replace(/\D/g, '');
}

function RequestsWorkspace() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const selectedId = searchParams.get('id');
  const { confirm, notify } = useAlert();
  const [bookings, setBookings] = useState([]);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [busy, setBusy] = useState(false);
  const [groups, setGroups] = useState([]);
  const [groupId, setGroupId] = useState('');

  const load = () => api('/admin/bookings').then(setBookings);
  useEffect(() => {
    load().catch(() => {});
  }, []);

  const counts = useMemo(
    () => ({
      all: bookings.length,
      pending: bookings.filter((item) => item.status === 'pending').length,
      confirmed: bookings.filter((item) => item.status === 'confirmed').length,
      cancelled: bookings.filter((item) => item.status === 'cancelled').length,
    }),
    [bookings]
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return bookings.filter((booking) => {
      const matchesFilter = filter === 'all' || booking.status === filter;
      const haystack = `${booking.customerName} ${booking.email} ${booking.phone} ${booking.tourTitle} ${referenceOf(booking._id)}`.toLowerCase();
      return matchesFilter && (!q || haystack.includes(q));
    });
  }, [bookings, filter, query]);

  const selected = bookings.find((item) => item._id === selectedId) || null;

  useEffect(() => {
    if (!selected) {
      setGroups([]);
      setGroupId('');
      return;
    }
    const tourId = selected.tour?._id || selected.tour;
    const date = selected.travelDate ? toInputDate(selected.travelDate) : '';
    api(`/admin/groups/available?tour=${tourId}&date=${date}&travelers=${selected.travelers}`)
      .then(setGroups)
      .catch(() => setGroups([]));
    setGroupId(selected.group?._id || selected.group || '');
  }, [selected]);

  const assignGroup = async () => {
    if (!selected || !groupId) return;
    setBusy(true);
    try {
      await api(`/admin/groups/${groupId}/assign`, { method: 'POST', body: { bookingId: selected._id } });
      await load();
      notify({ type: 'success', title: 'Assigned to group', message: 'The booking travelers were added to the selected group.' });
    } catch (error) {
      notify({ type: 'error', title: 'Could not assign group', message: error.message });
    } finally {
      setBusy(false);
    }
  };

  const unassignGroup = async () => {
    if (!selected?.group) return;
    setBusy(true);
    try {
      const currentGroup = selected.group._id || selected.group;
      await api(`/admin/groups/${currentGroup}/unassign`, { method: 'POST', body: { bookingId: selected._id } });
      await load();
      notify({ type: 'success', title: 'Removed from group', message: 'The booking is no longer assigned to a group.' });
    } catch (error) {
      notify({ type: 'error', title: 'Could not unassign group', message: error.message });
    } finally {
      setBusy(false);
    }
  };

  const openDetails = (id) => router.replace(`/admin/requests?id=${id}`);
  const closeDetails = () => router.replace('/admin/requests');

  const updateStatus = async (id, status) => {
    setBusy(true);
    try {
      await api(`/admin/bookings/${id}`, { method: 'PATCH', body: { status } });
      await load();
      window.dispatchEvent(new Event('admin-updated'));
      notify({
        type: 'success',
        title: 'Request updated',
        message: `This reservation is now ${status}.`,
      });
    } catch (error) {
      notify({ type: 'error', title: 'Could not update request', message: error.message });
    } finally {
      setBusy(false);
    }
  };

  const savePhoto = async (id, file) => {
    await api(`/admin/bookings/${id}`, {
      method: 'PATCH',
      body: { customerPhoto: { url: file.url, publicId: file.publicId } },
    });
    await load();
  };

  const removeBooking = async (id) => {
    const ok = await confirm({
      title: 'Delete request',
      message: 'Delete this reservation request?',
      confirmLabel: 'Delete',
      cancelLabel: 'Cancel',
      tone: 'warning',
    });
    if (!ok) return;
    try {
      await api(`/admin/bookings/${id}`, { method: 'DELETE' });
      closeDetails();
      await load();
      window.dispatchEvent(new Event('admin-updated'));
      notify({ type: 'success', title: 'Request deleted', message: 'The reservation request was removed.' });
    } catch (error) {
      notify({ type: 'error', title: 'Could not delete request', message: error.message });
    }
  };

  return (
    <>
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-gold-600">Inbox</p>
          <h1 className="mt-1 font-display text-4xl">Requests</h1>
          <p className="mt-2 text-sm text-ink-700">Review reservation requests, open guest details, and confirm or cancel journeys.</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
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

      <div className="rounded-[24px] bg-white p-4 shadow-[0_16px_40px_rgba(20,14,10,0.06)] md:p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-700" size={16} />
            <input
              className="input-luxe pl-10"
              placeholder="Search guest, tour, phone, or reference"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {FILTERS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                className={`rounded-full px-4 py-2 text-sm transition ${
                  filter === item.id ? 'bg-gold-500 text-ink-950' : 'bg-sand-50 text-ink-800 hover:bg-sand-100'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead>
              <tr className="text-xs uppercase tracking-[0.14em] text-ink-700">
                <th className="pb-3 font-medium">Guest</th>
                <th className="pb-3 font-medium">Tour</th>
                <th className="pb-3 font-medium">Travel date</th>
                <th className="pb-3 font-medium">Guests</th>
                <th className="pb-3 font-medium">Amount</th>
                <th className="pb-3 font-medium">Status</th>
                <th className="pb-3 font-medium">Action</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((booking) => (
                <tr key={booking._id} className="border-t border-sand-100">
                  <td className="py-4">
                    <div className="flex items-center gap-3">
                      <GuestAvatar name={booking.customerName} photo={booking.customerPhoto} size={44} />
                      <div>
                        <p className="font-medium">{booking.customerName}</p>
                        <p className="text-xs text-ink-700">{booking.email}</p>
                      </div>
                    </div>
                  </td>
                  <td>
                    <p>{booking.tourTitle}</p>
                    <p className="text-xs text-gold-600">{referenceOf(booking._id)}</p>
                  </td>
                  <td>{formatDate(booking.travelDate)}</td>
                  <td>{booking.travelers}</td>
                  <td className="font-medium">
                    {Number(booking.totalPrice || 0).toLocaleString()} {booking.currency}
                  </td>
                  <td>
                    <span className={`rounded-full px-2.5 py-1 text-xs capitalize ${statusClass(booking.status)}`}>{booking.status}</span>
                  </td>
                  <td>
                    <button className="admin-btn !px-3 !py-2 text-xs" type="button" onClick={() => openDetails(booking._id)}>
                      <Eye size={14} />
                      View details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!visible.length && <p className="py-8 text-center text-sm text-ink-700">No requests match this view.</p>}
        </div>
      </div>
    </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex justify-end bg-ink-950/45 backdrop-blur-sm" onClick={closeDetails}>
          <aside
            className="flex h-full w-full max-w-xl flex-col overflow-y-auto bg-[#f7f1e8] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative shrink-0 overflow-hidden bg-ink-950 px-6 py-6 text-cream">
              <button
                type="button"
                className="absolute right-4 top-4 rounded-full bg-white/10 p-2 transition hover:bg-white/20"
                onClick={closeDetails}
                aria-label="Close details"
              >
                <X size={16} />
              </button>
              <p className="text-xs uppercase tracking-[0.22em] text-gold-400">{referenceOf(selected._id)}</p>
              <div className="mt-5 flex items-center gap-4">
                <GuestAvatar name={selected.customerName} photo={selected.customerPhoto} size={72} />
                <div>
                  <h2 className="font-display text-3xl">{selected.customerName}</h2>
                  <p className="mt-1 text-sm text-sand-200">{selected.email}</p>
                  <span className={`mt-3 inline-flex rounded-full px-2.5 py-1 text-xs capitalize ${statusClass(selected.status)}`}>
                    {selected.status}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-5 p-6">
              <div className="grid gap-3 sm:grid-cols-2">
                <a href={`mailto:${selected.email}`} className="admin-btn-ghost">
                  <Mail size={15} />
                  Email guest
                </a>
                <a href={`tel:${selected.phone}`} className="admin-btn-ghost">
                  <Phone size={15} />
                  Call guest
                </a>
                {digits(selected.phone) && (
                  <a
                    href={`https://wa.me/${digits(selected.phone)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="admin-btn-gold sm:col-span-2"
                  >
                    <MessageCircle size={15} />
                    WhatsApp guest
                  </a>
                )}
              </div>

              <section className="rounded-[22px] bg-white p-5 shadow-[0_12px_30px_rgba(20,14,10,0.05)]">
                <h3 className="font-display text-2xl">Guest details</h3>
                <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <dt className="text-xs uppercase tracking-[0.16em] text-gold-600">Full name</dt>
                    <dd className="mt-1 text-sm">{selected.customerName}</dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-[0.16em] text-gold-600">Phone</dt>
                    <dd className="mt-1 text-sm">{selected.phone}</dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-[0.16em] text-gold-600">Email</dt>
                    <dd className="mt-1 break-all text-sm">{selected.email}</dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-[0.16em] text-gold-600">Language</dt>
                    <dd className="mt-1 text-sm">{LANGUAGE_LABELS[selected.language] || selected.language || 'English'}</dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-[0.16em] text-gold-600">WhatsApp</dt>
                    <dd className="mt-1 text-sm">{selected.whatsapp || selected.phone}</dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-[0.16em] text-gold-600">Nationality</dt>
                    <dd className="mt-1 text-sm">{selected.nationality || '—'}</dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-[0.16em] text-gold-600">Country of residence</dt>
                    <dd className="mt-1 text-sm">{selected.countryOfResidence || '—'}</dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-[0.16em] text-gold-600">Pickup location</dt>
                    <dd className="mt-1 text-sm">{selected.pickupLocation || '—'}</dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-[0.16em] text-gold-600">Hotel / accommodation</dt>
                    <dd className="mt-1 text-sm">{selected.hotelName || '—'}</dd>
                  </div>
                </dl>
              </section>

              <section className="rounded-[22px] bg-white p-5 shadow-[0_12px_30px_rgba(20,14,10,0.05)]">
                <h3 className="font-display text-2xl">Journey</h3>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl bg-sand-50 p-4">
                    <p className="text-xs uppercase tracking-[0.16em] text-gold-600">Tour</p>
                    <p className="mt-2 font-medium">{selected.tourTitle}</p>
                  </div>
                  <div className="rounded-2xl bg-sand-50 p-4">
                    <p className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-gold-600">
                      <CalendarDays size={13} /> Travel date
                    </p>
                    <p className="mt-2 font-medium">{formatDate(selected.travelDate)}</p>
                  </div>
                  <div className="rounded-2xl bg-sand-50 p-4">
                    <p className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-gold-600">
                      <Users size={13} /> Travelers
                    </p>
                    <p className="mt-2 font-medium">{selected.travelers}</p>
                  </div>
                  <div className="rounded-2xl bg-sand-50 p-4">
                    <p className="text-xs uppercase tracking-[0.16em] text-gold-600">Received</p>
                    <p className="mt-2 font-medium">{formatDate(selected.createdAt, true)}</p>
                  </div>
                </div>
                <div className="mt-4 rounded-2xl bg-ink-950 p-4 text-cream">
                  <div className="flex items-center justify-between text-sm text-sand-200">
                    <span>
                      {Number(selected.unitPrice || 0).toLocaleString()} {selected.currency} × {selected.travelers}
                    </span>
                    <span>Total</span>
                  </div>
                  <p className="mt-2 font-display text-3xl">
                    {Number(selected.totalPrice || 0).toLocaleString()} {selected.currency}
                  </p>
                </div>
              </section>

              <section className="rounded-[22px] bg-white p-5 shadow-[0_12px_30px_rgba(20,14,10,0.05)]">
                <h3 className="font-display text-2xl">Guest notes</h3>
                <p className="mt-3 text-sm leading-7 text-ink-700">{selected.specialRequests?.trim() || 'No special requests.'}</p>
                <p className="mt-3 text-sm leading-7 text-ink-700">{selected.notes?.trim() || 'No additional comments.'}</p>
              </section>

              <section className="rounded-[22px] bg-white p-5 shadow-[0_12px_30px_rgba(20,14,10,0.05)]">
                <h3 className="font-display text-2xl">Travel group</h3>
                <p className="mt-2 text-sm text-ink-700">
                  {selected.group ? `Assigned to ${selected.group.groupCode || ''} ${selected.group.name || ''}`.trim() : 'Not assigned yet. Review the request, then choose a group.'}
                </p>
                <select className="input-luxe mt-4" value={groupId} onChange={(e) => setGroupId(e.target.value)}>
                  <option value="">Select a matching group</option>
                  {groups.map((group) => (
                    <option key={group._id} value={group._id} disabled={!group.canAssign && String(group._id) !== String(selected.group?._id || selected.group || '')}>
                      {group.groupCode} · {group.name} · {group.availableSeats} seats left
                    </option>
                  ))}
                </select>
                {!groups.length && <p className="mt-2 text-sm text-ink-700">No groups match this tour and departure date.</p>}
                <div className="mt-3 flex flex-wrap gap-2">
                  <button className="admin-btn" type="button" disabled={busy || !groupId} onClick={assignGroup}>
                    Assign to group
                  </button>
                  {selected.group && (
                    <button className="admin-btn-ghost" type="button" disabled={busy} onClick={unassignGroup}>
                      Remove from group
                    </button>
                  )}
                </div>
              </section>

              <section className="rounded-[22px] bg-white p-5 shadow-[0_12px_30px_rgba(20,14,10,0.05)]">
                <ImageUploader
                  label="Guest photo"
                  value={selected.customerPhoto}
                  onChange={(file) => savePhoto(selected._id, file)}
                />
              </section>

              <div className="flex flex-wrap gap-2 pb-4">
                {selected.status !== 'confirmed' && (
                  <button className="admin-btn-success" type="button" disabled={busy} onClick={() => updateStatus(selected._id, 'confirmed')}>
                    <Check size={16} />
                    Confirm request
                  </button>
                )}
                {selected.status !== 'pending' && (
                  <button className="admin-btn-ghost" type="button" disabled={busy} onClick={() => updateStatus(selected._id, 'pending')}>
                    Mark pending
                  </button>
                )}
                {selected.status !== 'cancelled' && (
                  <button className="admin-btn-ghost" type="button" disabled={busy} onClick={() => updateStatus(selected._id, 'cancelled')}>
                    <X size={16} />
                    Cancel request
                  </button>
                )}
                <button className="admin-btn-danger" type="button" onClick={() => removeBooking(selected._id)}>
                  <Trash2 size={16} />
                  Delete
                </button>
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}

export default function AdminBookingsPage() {
  return (
    <Suspense fallback={<p>Loading requests…</p>}>
      <RequestsWorkspace />
    </Suspense>
  );
}
