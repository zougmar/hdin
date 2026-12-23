'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { api } from '@/lib/api';
import { useSite } from '@/context/SiteContext';
import { coverImage, formatPrice } from '@/lib/i18n';

export default function TourDetailsPage() {
  const { slug } = useParams();
  const { tx, locale, currency, label } = useSite();
  const [tour, setTour] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api(`/tours/${slug}`)
      .then(setTour)
      .catch((err) => setError(err.message));
  }, [slug]);

  if (error) return <div className="container-luxe py-40">{error}</div>;
  if (!tour) return <div className="container-luxe py-40">{label('loading')}</div>;

  const images = [...(tour.images || [])].sort((a, b) => a.order - b.order);

  return (
    <>
      <section className="relative min-h-[70vh] bg-ink-950 pt-20">
        <img src={coverImage(tour)} alt={tx(tour.title)} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-ink-950/50" />
        <div className="container-luxe relative z-10 flex min-h-[70vh] items-end pb-16 text-white">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-gold-400">{tx(tour.destinationName)}</p>
            <h1 className="mt-3 font-display text-5xl md:text-6xl">{tx(tour.title)}</h1>
          </div>
        </div>
      </section>

      <section className="container-luxe grid gap-12 py-16 lg:grid-cols-[1.4fr_0.8fr]">
        <div>
          <p className="text-lg leading-8 text-ink-700">{tx(tour.description)}</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {images.map((image) => (
              <img key={image._id || image.url} src={image.url} alt="" className="h-40 w-full rounded-3xl object-cover" />
            ))}
          </div>

          <h2 className="mt-12 font-display text-3xl">{label('itinerary')}</h2>
          <div className="mt-6 space-y-5">
            {(tour.itinerary || []).map((day) => (
              <div key={day.day} className="rounded-3xl bg-white p-6 shadow-luxe">
                <p className="text-xs uppercase tracking-[0.2em] text-gold-600">
                  {label('days')} {day.day}
                </p>
                <h3 className="mt-2 font-display text-2xl">{tx(day.title)}</h3>
                <p className="mt-2 text-sm leading-7 text-ink-700">{tx(day.description)}</p>
              </div>
            ))}
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-2">
            <div>
              <h3 className="font-display text-2xl">{label('included')}</h3>
              <ul className="mt-4 space-y-2 text-sm text-ink-700">
                {(tour.included || []).map((item, i) => (
                  <li key={i}>• {tx(item)}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-display text-2xl">{label('excluded')}</h3>
              <ul className="mt-4 space-y-2 text-sm text-ink-700">
                {(tour.excluded || []).map((item, i) => (
                  <li key={i}>• {tx(item)}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <aside className="h-fit rounded-[28px] bg-white p-8 shadow-luxe">
          <p className="text-sm text-ink-700">{label('from')}</p>
          <p className="font-display text-4xl text-terracotta-600">{formatPrice(tour.prices?.[currency], currency, locale)}</p>
          <dl className="mt-6 space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <dt>{label('duration')}</dt>
              <dd>{tx(tour.duration)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt>{label('departure')}</dt>
              <dd>{tx(tour.departureCity)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt>{label('destination')}</dt>
              <dd>{tx(tour.destinationName)}</dd>
            </div>
          </dl>
          <div className="mt-6">
            <p className="text-sm font-medium">{label('availableDates')}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {(tour.availableDates || []).map((date) => (
                <span key={date} className="rounded-full bg-sand-100 px-3 py-1 text-xs">
                  {new Date(date).toLocaleDateString(locale)}
                </span>
              ))}
            </div>
          </div>
          <Link href={`/booking?tour=${tour._id}`} className="btn-gold mt-8 w-full">
            {label('bookNow')}
          </Link>
        </aside>
      </section>
    </>
  );
}
