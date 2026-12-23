'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState([]);

  const load = () => api('/admin/bookings').then(setBookings);
  useEffect(() => {
    load().catch(() => {});
  }, []);

  const updateStatus = async (id, status) => {
    await api(`/admin/bookings/${id}`, { method: 'PATCH', body: { status } });
    load();
  };

  return (
    <div>
      <h1 className="font-display text-4xl">Bookings</h1>
      <div className="mt-8 overflow-x-auto rounded-[24px] bg-white shadow-luxe">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead>
            <tr className="border-b border-sand-100 text-ink-700">
              <th className="p-4">Guest</th>
              <th>Contact</th>
              <th>Tour</th>
              <th>Date</th>
              <th>Travelers</th>
              <th>Total</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((booking) => (
              <tr key={booking._id} className="border-b border-sand-50 align-top">
                <td className="p-4">{booking.customerName}</td>
                <td>
                  <p>{booking.email}</p>
                  <p>{booking.phone}</p>
                </td>
                <td>{booking.tourTitle}</td>
                <td>{new Date(booking.travelDate).toLocaleDateString()}</td>
                <td>{booking.travelers}</td>
                <td>
                  {booking.totalPrice} {booking.currency}
                </td>
                <td className="capitalize">{booking.status}</td>
                <td className="p-4">
                  <div className="flex flex-col gap-2">
                    <button onClick={() => updateStatus(booking._id, 'confirmed')}>Confirm</button>
                    <button onClick={() => updateStatus(booking._id, 'cancelled')}>Cancel</button>
                    <button
                      className="text-terracotta-600"
                      onClick={async () => {
                        await api(`/admin/bookings/${booking._id}`, { method: 'DELETE' });
                        load();
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
