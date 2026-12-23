'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { CalendarDays, CheckCircle2, Mail, MapPinned, Phone, Users, X } from 'lucide-react';
import { api } from '@/lib/api';
import { useSite } from '@/context/SiteContext';
import { useAlert } from '@/context/AlertContext';
import { formatPrice, LOCALES } from '@/lib/i18n';
import { todayInputDate } from '@/lib/dates';
import PageHero from '@/components/PageHero';
import BrandLogo from '@/components/BrandLogo';

const EMPTY_FORM = {
  tourId: '',
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  whatsapp: '',
  nationality: '',
  countryOfResidence: '',
  language: 'en',
  travelDate: '',
  travelers: 2,
  hotelName: '',
  pickupLocation: '',
  specialRequests: '',
  notes: '',
};

function BookingForm() {
  const searchParams = useSearchParams();
  const { tx, locale, currency, label, settings } = useSite();
  const { notify } = useAlert();
  const [tours, setTours] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmation, setConfirmation] = useState(null);
  const [form, setForm] = useState({
    ...EMPTY_FORM,
    tourId: searchParams.get('tour') || '',
    language: locale || 'en',
  });

  useEffect(() => {
    api('/tours').then(setTours).catch(() => setTours([]));
  }, []);

  useEffect(() => {
    setForm((current) => ({ ...current, language: locale || current.language }));
  }, [locale]);

  const selected = useMemo(() => tours.find((tour) => tour._id === form.tourId), [tours, form.tourId]);
  const total = selected ? selected.prices[currency] * Number(form.travelers || 1) : 0;

  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  const validate = () => {
    if (!form.tourId) return label('bookingSelectTour');
    if (!form.firstName.trim() || !form.lastName.trim()) return label('bookingNameRequired');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) return label('bookingEmailInvalid');
    if (!form.phone.trim()) return label('bookingPhoneRequired');
    if (!form.whatsapp.trim()) return label('bookingWhatsappRequired');
    if (!form.nationality.trim() || !form.countryOfResidence.trim()) return label('bookingNationalityRequired');
    if (!form.travelDate) return label('bookingDateRequired');
    const travelers = Number(form.travelers);
    if (!Number.isInteger(travelers) || travelers < 1 || travelers > 30) return label('bookingTravelersInvalid');
    if (!form.hotelName.trim()) return label('bookingHotelRequired');
    if (!form.pickupLocation.trim()) return label('bookingPickupRequired');
    return '';
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const message = validate();
    if (message) {
      setError(message);
      notify({ type: 'error', title: label('alertError'), message });
      return;
    }
    setBusy(true);
    setError('');
    try {
      const data = await api('/bookings', {
        method: 'POST',
        body: {
          ...form,
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          customerName: `${form.firstName.trim()} ${form.lastName.trim()}`,
          travelers: Number(form.travelers),
          currency,
          language: form.language || locale,
        },
      });
      setConfirmation({
        ...data.booking,
        tourTitle: data.booking.tourTitle || (selected ? tx(selected.title) : ''),
      });
      setForm({
        ...EMPTY_FORM,
        tourId: form.tourId,
        language: locale || 'en',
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
        <form onSubmit={onSubmit} className="space-y-4 rounded-[28px] bg-white p-5 shadow-luxe md:p-8" noValidate>
          <label className="block text-sm text-ink-700">
            {label('tours')}
            <select className="input-luxe mt-1" value={form.tourId} onChange={(e) => update('tourId', e.target.value)} required>
              <option value="">{label('tours')}</option>
              {tours.map((tour) => (
                <option key={tour._id} value={tour._id}>
                  {tx(tour.title)}
                </option>
              ))}
            </select>
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm text-ink-700">
              {label('firstName')}
              <input className="input-luxe mt-1" value={form.firstName} onChange={(e) => update('firstName', e.target.value)} required />
            </label>
            <label className="block text-sm text-ink-700">
              {label('lastName')}
              <input className="input-luxe mt-1" value={form.lastName} onChange={(e) => update('lastName', e.target.value)} required />
            </label>
          </div>
          <label className="block text-sm text-ink-700">
            {label('email')}
            <input className="input-luxe mt-1" type="email" value={form.email} onChange={(e) => update('email', e.target.value)} required />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm text-ink-700">
              {label('phone')}
              <input className="input-luxe mt-1" value={form.phone} onChange={(e) => update('phone', e.target.value)} required />
            </label>
            <label className="block text-sm text-ink-700">
              {label('whatsappNumber')}
              <input className="input-luxe mt-1" value={form.whatsapp} onChange={(e) => update('whatsapp', e.target.value)} required />
            </label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm text-ink-700">
              {label('nationality')}
              <input className="input-luxe mt-1" value={form.nationality} onChange={(e) => update('nationality', e.target.value)} required />
            </label>
            <label className="block text-sm text-ink-700">
              {label('countryOfResidence')}
              <input className="input-luxe mt-1" value={form.countryOfResidence} onChange={(e) => update('countryOfResidence', e.target.value)} required />
            </label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm text-ink-700">
              {label('preferredLanguage')}
              <select className="input-luxe mt-1" value={form.language} onChange={(e) => update('language', e.target.value)}>
                {LOCALES.map((item) => (
                  <option key={item.code} value={item.code}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm text-ink-700">
              {label('travelDate')}
              <input className="input-luxe mt-1" type="date" min={todayInputDate()} value={form.travelDate} onChange={(e) => update('travelDate', e.target.value)} required />
            </label>
          </div>
          <label className="block text-sm text-ink-700">
            {label('numberOfTravelers')}
            <input className="input-luxe mt-1" type="number" min="1" max="30" value={form.travelers} onChange={(e) => update('travelers', e.target.value)} required />
          </label>
          <label className="block text-sm text-ink-700">
            {label('hotelAccommodation')}
            <input className="input-luxe mt-1" value={form.hotelName} onChange={(e) => update('hotelName', e.target.value)} required />
          </label>
          <label className="block text-sm text-ink-700">
            {label('pickupLocation')}
            <input className="input-luxe mt-1" value={form.pickupLocation} onChange={(e) => update('pickupLocation', e.target.value)} required />
          </label>
          <label className="block text-sm text-ink-700">
            {label('specialRequests')}
            <textarea className="input-luxe mt-1 min-h-24" value={form.specialRequests} onChange={(e) => update('specialRequests', e.target.value)} />
          </label>
          <label className="block text-sm text-ink-700">
            {label('additionalComments')}
            <textarea className="input-luxe mt-1 min-h-24" value={form.notes} onChange={(e) => update('notes', e.target.value)} />
          </label>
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
