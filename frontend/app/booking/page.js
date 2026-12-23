'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { api } from '@/lib/api';
import { useSite } from '@/context/SiteContext';
import { formatPrice } from '@/lib/i18n';
import PageHero from '@/components/PageHero';

function BookingForm() {
  const searchParams = useSearchParams();
  const { tx, locale, currency, label, settings } = useSite();
  const [tours, setTours] = useState([]);
  const [status, setStatus] = useState('');
  const [form, setForm] = useState({
    tourId: searchParams.get('tour') || '',
    customerName: '',
    email: '',
    phone: '',
    travelDate: '',
    travelers: 2,
    notes: '',
  });

  useEffect(() => {
    api('/tours').then(setTours).catch(() => setTours([]));
  }, []);

  const selected = useMemo(() => tours.find((tour) => tour._id === form.tourId), [tours, form.tourId]);
  const total = selected ? selected.prices[currency] * Number(form.travelers || 1) : 0;

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      await api('/bookings', {
        method: 'POST',
        body: { ...form, travelers: Number(form.travelers), currency, language: locale },
      });
      setStatus(label('bookingSuccess'));
    } catch (error) {
      setStatus(error.message);
    }
  };

  return (
    <>
      <PageHero title={label('booking')} subtitle={tx(settings?.tagline)} image={settings?.seo?.ogImage} />
      <section className="container-luxe grid gap-10 py-16 lg:grid-cols-[1.2fr_0.8fr]">
        <form onSubmit={onSubmit} className="space-y-4 rounded-[28px] bg-white p-8 shadow-luxe">
          <select className="input-luxe" value={form.tourId} onChange={(e) => setForm({ ...form, tourId: e.target.value })} required>
            <option value="">{label('tours')}</option>
            {tours.map((tour) => (
              <option key={tour._id} value={tour._id}>
                {tx(tour.title)}
              </option>
            ))}
          </select>
          <input className="input-luxe" placeholder={label('fullName')} value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} required />
          <input className="input-luxe" type="email" placeholder={label('email')} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          <input className="input-luxe" placeholder={label('phone')} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
          <input className="input-luxe" type="date" value={form.travelDate} onChange={(e) => setForm({ ...form, travelDate: e.target.value })} required />
          <input className="input-luxe" type="number" min="1" max="30" value={form.travelers} onChange={(e) => setForm({ ...form, travelers: e.target.value })} required />
          <textarea className="input-luxe min-h-28" placeholder={label('notes')} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          <button className="btn-gold" type="submit">
            {label('submitBooking')}
          </button>
          {status && <p className="text-sm text-terracotta-600">{status}</p>}
        </form>
        <aside className="h-fit rounded-[28px] bg-ink-950 p-8 text-cream">
          <p className="text-xs uppercase tracking-[0.2em] text-gold-400">{label('booking')}</p>
          <h2 className="mt-3 font-display text-3xl">{selected ? tx(selected.title) : label('tours')}</h2>
          {selected && (
            <>
              <p className="mt-4 text-sm text-sand-200">{tx(selected.duration)}</p>
              <p className="mt-6 font-display text-4xl">{formatPrice(total, currency, locale)}</p>
            </>
          )}
        </aside>
      </section>
    </>
  );
}

export default function BookingPage() {
  return (
    <Suspense fallback={<div className="container-luxe py-40">Loading</div>}>
      <BookingForm />
    </Suspense>
  );
}
