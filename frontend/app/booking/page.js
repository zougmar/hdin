'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { CalendarDays, CheckCircle2, Mail, MapPinned, Phone, Users, X } from 'lucide-react';
import { api } from '@/lib/api';
import { useSite } from '@/context/SiteContext';
import { useAlert } from '@/context/AlertContext';
import { formatPrice } from '@/lib/i18n';
import PageHero from '@/components/PageHero';
import BrandLogo from '@/components/BrandLogo';

function BookingForm() {
  const searchParams = useSearchParams();
  const { tx, locale, currency, label, settings } = useSite();
  const { notify } = useAlert();
  const [tours, setTours] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmation, setConfirmation] = useState(null);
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
    setBusy(true);
    setError('');
    try {
      const data = await api('/bookings', {
        method: 'POST',
        body: { ...form, travelers: Number(form.travelers), currency, language: locale },
      });
      setConfirmation({
        ...data.booking,
        tourTitle: data.booking.tourTitle || (selected ? tx(selected.title) : ''),
      });
      setForm({
        tourId: form.tourId,
        customerName: '',
        email: '',
        phone: '',
        travelDate: '',
        travelers: 2,
        notes: '',
      });
    } catch (err) {
      setError(err.message);
      notify({ type: 'error', title: label('alertError'), message: err.message });
    } finally {
      setBusy(false);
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
          <button className="btn-gold w-full sm:w-auto" type="submit" disabled={busy}>
            {busy ? label('sendingRequest') : label('submitBooking')}
          </button>
          {error && <p className="text-sm text-terracotta-600">{error}</p>}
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

      <AnimatePresence>
        {confirmation && (
          <motion.div
            className="fixed inset-0 z-[80] flex items-center justify-center bg-ink-950/70 px-4 py-8 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setConfirmation(null)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="booking-confirmation-title"
              className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[32px] bg-cream shadow-luxe"
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.98 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="bg-ink-950 px-6 py-5 text-cream">
                <div className="flex items-start justify-between gap-4">
                  <BrandLogo src={settings?.logo?.url} name={tx(settings?.websiteName) || 'Golden Desert Travels'} size={48} compact />
                  <button
                    type="button"
                    className="rounded-full p-2 text-sand-200 transition hover:bg-white/10 hover:text-white"
                    onClick={() => setConfirmation(null)}
                    aria-label={label('close')}
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>
              <div className="px-6 py-7">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                  <CheckCircle2 size={32} />
                </div>
                <h2 id="booking-confirmation-title" className="mt-4 text-center font-display text-4xl text-ink-900">
                  {label('bookingReceivedTitle')}
                </h2>
                <p className="mt-3 text-center text-sm leading-7 text-ink-700">{label('bookingReceivedBody')}</p>

                <div className="mt-6 rounded-[24px] border border-sand-200 bg-white p-5">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs uppercase tracking-[0.2em] text-gold-600">{label('bookingSummary')}</p>
                    <span className="rounded-full bg-amber-50 px-3 py-1 text-xs text-amber-700">{label('pendingReview')}</span>
                  </div>
                  <p className="mt-3 text-sm text-ink-700">
                    {label('bookingReference')}: <span className="font-medium text-ink-900">{confirmation.reference}</span>
                  </p>
                  <div className="mt-4 space-y-3 text-sm">
                    <p className="font-display text-2xl text-ink-900">{confirmation.tourTitle}</p>
                    <p className="flex items-center gap-2 text-ink-700">
                      <Users size={15} /> {confirmation.customerName}
                    </p>
                    <p className="flex items-center gap-2 text-ink-700">
                      <Mail size={15} /> {confirmation.email}
                    </p>
                    <p className="flex items-center gap-2 text-ink-700">
                      <Phone size={15} /> {confirmation.phone}
                    </p>
                    <p className="flex items-center gap-2 text-ink-700">
                      <CalendarDays size={15} /> {new Date(confirmation.travelDate).toLocaleDateString(locale === 'ar' ? 'ar-MA' : locale)}
                    </p>
                    <p className="flex items-center gap-2 text-ink-700">
                      <MapPinned size={15} /> {confirmation.travelers} {label('travelers')}
                    </p>
                    <p className="pt-2 font-display text-3xl text-ink-900">
                      {formatPrice(confirmation.totalPrice, confirmation.currency, locale)}
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  <button type="button" className="btn-dark flex-1" onClick={() => setConfirmation(null)}>
                    {label('close')}
                  </button>
                  <Link href="/tours" className="btn-gold flex-1" onClick={() => setConfirmation(null)}>
                    {label('exploreJourneys')}
                  </Link>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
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
