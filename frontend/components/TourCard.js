'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Clock3, MapPin } from 'lucide-react';
import { useSite } from '@/context/SiteContext';
import { coverImage, formatPrice } from '@/lib/i18n';

export default function TourCard({ tour }) {
  const { tx, locale, currency, label } = useSite();
  const image = coverImage(tour);

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      className="card-luxe group"
    >
      <div className="relative h-64 overflow-hidden">
        {image ? (
          <img src={image} alt={tx(tour.title)} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
        ) : (
          <div className="h-full bg-sand-200" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950/70 to-transparent" />
        <p className="absolute bottom-4 left-4 right-4 font-display text-2xl text-white">{tx(tour.title)}</p>
      </div>
      <div className="space-y-4 p-6">
        <p className="line-clamp-2 text-sm leading-6 text-ink-700">{tx(tour.shortDescription)}</p>
        <div className="flex flex-wrap gap-4 text-xs text-ink-700">
          <span className="inline-flex items-center gap-1">
            <Clock3 size={14} /> {tx(tour.duration)}
          </span>
          <span className="inline-flex items-center gap-1">
            <MapPin size={14} /> {tx(tour.departureCity)}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <p className="text-sm">
            {label('from')}{' '}
            <span className="font-medium text-terracotta-600">{formatPrice(tour.prices?.[currency], currency, locale)}</span>
          </p>
          <Link href={`/tours/${tour.slug}`} className="text-sm text-gold-600 hover:text-terracotta-500">
            {label('viewTour')}
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
