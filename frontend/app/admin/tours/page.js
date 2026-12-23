'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';

export default function AdminToursPage() {
  const [tours, setTours] = useState([]);

  const load = () => api('/admin/tours').then(setTours);
  useEffect(() => {
    load().catch(() => {});
  }, []);

  const remove = async (id) => {
    if (!confirm('Delete this tour?')) return;
    await api(`/admin/tours/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-display text-4xl">Tours</h1>
        <Link href="/admin/tours/new" className="btn-dark">
          New tour
        </Link>
      </div>
      <div className="mt-8 overflow-x-auto rounded-[24px] bg-white shadow-luxe">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-sand-100 text-ink-700">
              <th className="p-4">Title</th>
              <th>Price EUR</th>
              <th>Featured</th>
              <th>Published</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {tours.map((tour) => (
              <tr key={tour._id} className="border-b border-sand-50">
                <td className="p-4">{tour.title?.en}</td>
                <td>{tour.prices?.EUR}</td>
                <td>{tour.featured ? 'Yes' : 'No'}</td>
                <td>{tour.published ? 'Yes' : 'No'}</td>
                <td className="p-4 text-right">
                  <Link href={`/admin/tours/${tour._id}`} className="mr-4 text-gold-600">
                    Edit
                  </Link>
                  <button onClick={() => remove(tour._id)} className="text-terracotta-600">
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
