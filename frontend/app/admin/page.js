'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api('/admin/stats').then(setStats).catch(() => {});
  }, []);

  if (!stats) return <p>Loading dashboard…</p>;

  const cards = [
    ['Total tours', stats.totalTours],
    ['Total bookings', stats.totalBookings],
    ['Pending bookings', stats.pendingBookings],
    ['Confirmed bookings', stats.confirmedBookings],
    ['Revenue EUR', stats.revenue?.EUR || 0],
    ['Revenue USD', stats.revenue?.USD || 0],
    ['Revenue MAD', stats.revenue?.MAD || 0],
    ['Unread messages', stats.unreadMessages || 0],
  ];

  return (
    <div>
      <h1 className="font-display text-4xl">Dashboard</h1>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(([label, value]) => (
          <div key={label} className="rounded-[24px] bg-white p-6 shadow-luxe">
            <p className="text-sm text-ink-700">{label}</p>
            <p className="mt-2 font-display text-4xl">{value}</p>
          </div>
        ))}
      </div>
      <div className="mt-10 rounded-[24px] bg-white p-6 shadow-luxe">
        <h2 className="font-display text-2xl">Recent bookings</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-ink-700">
                <th className="py-2">Guest</th>
                <th>Tour</th>
                <th>Status</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {(stats.recentBookings || []).map((booking) => (
                <tr key={booking._id} className="border-t border-sand-100">
                  <td className="py-3">{booking.customerName}</td>
                  <td>{booking.tourTitle}</td>
                  <td className="capitalize">{booking.status}</td>
                  <td>
                    {booking.totalPrice} {booking.currency}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
