'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { api } from '@/lib/api';
import { toInputDate } from '@/lib/dates';
import { useAlert } from '@/context/AlertContext';
import GuestAvatar from '@/components/admin/GuestAvatar';

function referenceOf(id) {
  return `GDT-${String(id || '').slice(-6).toUpperCase()}`;
}

export default function AdminGroupDetailsPage() {
  const { id } = useParams();
  const { confirm, notify } = useAlert();
  const [group, setGroup] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [groups, setGroups] = useState([]);
  const [selectedBooking, setSelectedBooking] = useState('');
  const [moveTarget, setMoveTarget] = useState({});

  const load = async () => {
    const [details, allBookings, allGroups] = await Promise.all([
      api(`/admin/groups/${id}`),
      api('/admin/bookings'),
      api('/admin/groups'),
    ]);
    setGroup(details);
    setBookings(allBookings);
    setGroups(allGroups.filter((item) => item._id !== id));
  };

  useEffect(() => {
    load().catch((error) => notify({ type: 'error', title: 'Group unavailable', message: error.message }));
  }, [id]);

  if (!group) return <p>Loading group…</p>;

  const eligible = bookings.filter((booking) => {
    if (booking.status === 'cancelled') return false;
    if (booking.group) return false;
    const tourId = booking.tour?._id || booking.tour;
    const groupTour = group.tour?._id || group.tour;
    return String(tourId) === String(groupTour) && toInputDate(booking.travelDate) === toInputDate(group.departureDate);
  });

  const assign = async () => {
    if (!selectedBooking) return;
    try {
      const updated = await api(`/admin/groups/${id}/assign`, { method: 'POST', body: { bookingId: selectedBooking } });
      setGroup(updated);
      setSelectedBooking('');
      await load();
      notify({ type: 'success', title: 'Booking assigned', message: 'The travelers were added to this group.' });
    } catch (error) {
      notify({ type: 'error', title: 'Could not assign booking', message: error.message });
    }
  };

  const unassign = async (bookingId) => {
    const ok = await confirm({
      title: 'Remove travelers',
      message: 'Remove this booking from the group? The reservation itself will stay in Requests.',
      confirmLabel: 'Remove',
      cancelLabel: 'Cancel',
    });
    if (!ok) return;
    try {
      const updated = await api(`/admin/groups/${id}/unassign`, { method: 'POST', body: { bookingId } });
      setGroup(updated);
      await load();
      notify({ type: 'success', title: 'Travelers removed', message: 'The booking is no longer in this group.' });
    } catch (error) {
      notify({ type: 'error', title: 'Could not remove booking', message: error.message });
    }
  };

  const move = async (bookingId) => {
    const targetGroupId = moveTarget[bookingId];
    if (!targetGroupId) return;
    try {
      await api(`/admin/groups/${id}/move`, { method: 'POST', body: { bookingId, targetGroupId } });
      await load();
      notify({ type: 'success', title: 'Travelers moved', message: 'The booking was moved to the selected group.' });
    } catch (error) {
      notify({ type: 'error', title: 'Could not move booking', message: error.message });
    }
  };

  const updateTravelers = async (bookingId, travelers) => {
    try {
      const updated = await api(`/admin/groups/${id}/bookings/${bookingId}`, { method: 'PATCH', body: { travelers: Number(travelers) } });
      setGroup(updated);
      notify({ type: 'success', title: 'Travelers updated', message: 'The group seat count was recalculated.' });
    } catch (error) {
      notify({ type: 'error', title: 'Could not update travelers', message: error.message });
    }
  };

  return (
    <div className="space-y-6 overflow-x-hidden">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-gold-600">{group.groupCode}</p>
          <h1 className="mt-1 font-display text-4xl">{group.name}</h1>
          <p className="mt-2 text-sm text-ink-700">{group.tourTitle || group.tour?.title?.en}</p>
        </div>
        <Link href="/admin/groups" className="admin-btn-ghost">
          Back to groups
        </Link>
      </div>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ['Occupied seats', group.occupiedSeats],
          ['Available seats', group.availableSeats],
          ['Maximum capacity', group.maxCapacity],
          ['Assigned bookings', group.bookings?.length || 0],
        ].map(([label, value]) => (
          <div key={label} className="rounded-[22px] bg-white p-5 shadow-[0_16px_40px_rgba(20,14,10,0.06)]">
            <p className="font-display text-3xl">{value}</p>
            <p className="mt-1 text-sm text-ink-700">{label}</p>
          </div>
        ))}
      </section>

      <section className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-[24px] bg-white p-5 shadow-[0_16px_40px_rgba(20,14,10,0.06)]">
          <h2 className="font-display text-2xl">Group information</h2>
          <dl className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase tracking-[0.16em] text-gold-600">Departure</dt>
              <dd className="mt-1 text-sm">{new Date(group.departureDate).toLocaleDateString('en-GB')}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-[0.16em] text-gold-600">Return</dt>
              <dd className="mt-1 text-sm">{group.returnDate ? new Date(group.returnDate).toLocaleDateString('en-GB') : '—'}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-[0.16em] text-gold-600">Guide</dt>
              <dd className="mt-1 text-sm">{group.guide?.name || 'Unassigned'}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-[0.16em] text-gold-600">Meeting point</dt>
              <dd className="mt-1 text-sm">{group.meetingPoint || 'Not set'}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-[0.16em] text-gold-600">Status</dt>
              <dd className="mt-1 text-sm capitalize">{String(group.status || '').replace('_', ' ')}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-[0.16em] text-gold-600">Tour</dt>
              <dd className="mt-1 text-sm">{group.tourTitle || group.tour?.title?.en}</dd>
            </div>
          </dl>
          <p className="mt-4 text-sm leading-7 text-ink-700">{group.notes || 'No internal notes.'}</p>
        </div>

        <div className="rounded-[24px] bg-white p-5 shadow-[0_16px_40px_rgba(20,14,10,0.06)]">
          <h2 className="font-display text-2xl">Assign booking</h2>
          <p className="mt-2 text-sm text-ink-700">Only bookings for this tour and departure date are listed. Assignment always needs administrator approval.</p>
          <select className="input-luxe mt-4" value={selectedBooking} onChange={(e) => setSelectedBooking(e.target.value)}>
            <option value="">Select a booking</option>
            {eligible.map((booking) => (
              <option key={booking._id} value={booking._id}>
                {referenceOf(booking._id)} · {booking.customerName} · {booking.travelers} travelers
              </option>
            ))}
          </select>
          <button className="admin-btn mt-3" type="button" onClick={assign} disabled={!selectedBooking}>
            Assign to group
          </button>
          {!eligible.length && <p className="mt-3 text-sm text-ink-700">No matching unassigned bookings for this departure.</p>}
        </div>
      </section>

      <section className="rounded-[24px] bg-white p-5 shadow-[0_16px_40px_rgba(20,14,10,0.06)]">
        <h2 className="font-display text-2xl">Assigned travelers</h2>
        <div className="mt-4 space-y-3">
          {(group.bookings || []).map((booking) => (
            <div key={booking._id} className="rounded-2xl border border-sand-100 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <GuestAvatar name={booking.customerName} photo={booking.customerPhoto} size={40} />
                  <div>
                    <p className="font-medium">{booking.customerName}</p>
                    <p className="text-xs text-ink-700">
                      {booking.reference || referenceOf(booking._id)} · {booking.email} · {booking.phone}
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-sand-50 px-2.5 py-1 text-xs capitalize">{booking.status}</span>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <label className="text-xs text-ink-700">Travelers</label>
                <input
                  className="input-luxe !w-24"
                  type="number"
                  min="1"
                  max="30"
                  defaultValue={booking.travelers}
                  onBlur={(e) => {
                    if (Number(e.target.value) !== Number(booking.travelers)) updateTravelers(booking._id, e.target.value);
                  }}
                />
                <select
                  className="input-luxe !w-auto"
                  value={moveTarget[booking._id] || ''}
                  onChange={(e) => setMoveTarget({ ...moveTarget, [booking._id]: e.target.value })}
                >
                  <option value="">Move to group</option>
                  {groups
                    .filter(
                      (item) =>
                        String(item.tour?._id || item.tour) === String(group.tour?._id || group.tour) &&
                        toInputDate(item.departureDate) === toInputDate(group.departureDate)
                    )
                    .map((item) => (
                      <option key={item._id} value={item._id}>
                        {item.groupCode} · {item.name} · {item.availableSeats} seats
                      </option>
                    ))}
                </select>
                <button className="admin-btn-ghost" type="button" onClick={() => move(booking._id)}>
                  Move
                </button>
                <button className="admin-btn-danger" type="button" onClick={() => unassign(booking._id)}>
                  Remove
                </button>
                <Link href={`/admin/requests?id=${booking._id}`} className="admin-btn">
                  Open booking
                </Link>
              </div>
            </div>
          ))}
          {!group.bookings?.length && <p className="text-sm text-ink-700">No travelers assigned yet.</p>}
        </div>
      </section>
    </div>
  );
}
