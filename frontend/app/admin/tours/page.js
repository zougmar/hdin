'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { api } from '@/lib/api';
import { useAlert } from '@/context/AlertContext';

function coverOf(tour) {
  return tour?.images?.find((image) => image.isCover)?.url || tour?.images?.[0]?.url || '';
}

export default function AdminToursPage() {
  const { confirm, notify } = useAlert();
  const [tours, setTours] = useState([]);

  const load = () => api('/admin/tours').then(setTours);
  useEffect(() => {
    load().catch(() => {});
  }, []);

  const remove = async (id) => {
    const ok = await confirm({
      title: 'Delete tour',
      message: 'Delete this tour?',
      confirmLabel: 'Delete',
      cancelLabel: 'Cancel',
      tone: 'warning',
    });
    if (!ok) return;
    try {
      await api(`/admin/tours/${id}`, { method: 'DELETE' });
      load();
      notify({ type: 'success', title: 'Tour deleted', message: 'The tour was removed from the catalog.' });
    } catch (error) {
      notify({ type: 'error', title: 'Could not delete tour', message: error.message });
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-gold-600">Catalog</p>
          <h1 className="mt-1 font-display text-4xl">Tours Management</h1>
        </div>
        <Link href="/admin/tours/new" className="admin-btn-gold">
          <Plus size={16} />
          Add New Tour
        </Link>
      </div>
      <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {tours.map((tour) => (
          <article key={tour._id} className="overflow-hidden rounded-[24px] bg-white shadow-[0_16px_40px_rgba(20,14,10,0.06)] transition hover:-translate-y-1 hover:shadow-lg">
            <div className="relative h-40">
              {coverOf(tour) ? <img src={coverOf(tour)} alt="" className="h-full w-full object-cover" /> : <div className="h-full bg-sand-200" />}
              {tour.featured && <span className="absolute right-3 top-3 rounded-full bg-gold-500 px-2 py-1 text-[10px] font-medium">Featured</span>}
            </div>
            <div className="p-4">
              <h2 className="font-display text-2xl">{tour.title?.en}</h2>
              <p className="mt-1 text-sm text-ink-700">
                {tour.durationDays} Days · {tour.destinationName?.en || tour.destination?.name?.en || 'Morocco'}
              </p>
              <p className="mt-2 text-sm">From {tour.prices?.MAD?.toLocaleString()} MAD</p>
              <p className="mt-1 text-xs text-ink-700">{tour.published ? 'Published' : 'Draft'}</p>
              <div className="mt-4 flex gap-2">
                <Link href={`/admin/tours/${tour._id}`} className="admin-btn flex-1">
                  <Pencil size={14} /> Edit
                </Link>
                <button className="admin-btn-danger flex-1" onClick={() => remove(tour._id)}>
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
