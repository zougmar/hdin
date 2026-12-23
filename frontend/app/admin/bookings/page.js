'use client';

import { useEffect, useState } from 'react';
import { Check, Phone, Trash2, X } from 'lucide-react';
import { api } from '@/lib/api';
import GuestAvatar from '@/components/admin/GuestAvatar';
import ImageUploader from '@/components/admin/ImageUploader';

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [photoFor, setPhotoFor] = useState(null);

  const load = () => api('/admin/bookings').then(setBookings);
  useEffect(() => {
    load().catch(() => {});
  }, []);

  const updateStatus = async (id, status) => {
    await api(`/admin/bookings/${id}`, { method: 'PATCH', body: { status } });
    load();
  };

  const savePhoto = async (id, file) => {
    await api(`/admin/bookings/${id}`, {
      method: 'PATCH',
      body: { customerPhoto: { url: file.url, publicId: file.publicId } },
    });
    setPhotoFor(null);
    load();
  };

  return (
    <div>
      <p className="text-xs uppercase tracking-[0.22em] text-gold-600">Inbox</p>
      <h1 className="mt-1 font-display text-4xl">Requests</h1>
      <p className="mt-2 text-sm text-ink-700">Review reservation requests, confirm guests, and update booking status.</p>
      <div className="mt-8 grid gap-4">
        {bookings.map((booking) => (
          <div key={booking._id} className="admin-card">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-start gap-4">
                <GuestAvatar name={booking.customerName} photo={booking.customerPhoto} size={64} />
                <div>
                  <p className="font-display text-2xl">{booking.customerName}</p>
                  <p className="text-sm text-ink-700">{booking.email}</p>
                  <p className="mt-1 flex items-center gap-2 text-sm text-ink-700">
                    <Phone size={14} />
                    {booking.phone}
                  </p>
                  <p className="mt-2 text-sm">
                    {booking.tourTitle} · {new Date(booking.travelDate).toLocaleDateString()} · {booking.travelers} travelers
                  </p>
                  <p className="mt-1 text-sm font-medium">
                    {booking.totalPrice} {booking.currency} · <span className="capitalize">{booking.status}</span>
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button className="admin-btn-ghost" onClick={() => setPhotoFor(photoFor === booking._id ? null : booking._id)}>
                  Guest photo
                </button>
                <button className="admin-btn-success" onClick={() => updateStatus(booking._id, 'confirmed')}>
                  <Check size={16} />
                  Confirm
                </button>
                <button className="admin-btn-ghost" onClick={() => updateStatus(booking._id, 'cancelled')}>
                  <X size={16} />
                  Cancel
                </button>
                <button
                  className="admin-btn-danger"
                  onClick={async () => {
                    if (!confirm('Delete this booking?')) return;
                    await api(`/admin/bookings/${booking._id}`, { method: 'DELETE' });
                    load();
                  }}
                >
                  <Trash2 size={16} />
                  Delete
                </button>
              </div>
            </div>
            {photoFor === booking._id && (
              <div className="mt-4 max-w-md rounded-2xl bg-sand-50 p-4">
                <ImageUploader label="Upload guest photo" value={booking.customerPhoto} onChange={(file) => savePhoto(booking._id, file)} />
              </div>
            )}
          </div>
        ))}
        {!bookings.length && <p className="text-sm text-ink-700">No requests yet.</p>}
      </div>
    </div>
  );
}
