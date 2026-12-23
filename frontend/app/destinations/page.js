'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { useSite } from '@/context/SiteContext';
import PageHero from '@/components/PageHero';

export default function DestinationsPage() {
  const { tx, label, settings } = useSite();
  const [items, setItems] = useState([]);

  useEffect(() => {
    api('/destinations').then(setItems).catch(() => setItems([]));
  }, []);

  return (
    <>
      <PageHero title={label('destinations')} subtitle={tx(settings?.tagline)} image={items[0]?.coverImage?.url} />
      <section className="container-luxe grid gap-8 py-16 md:grid-cols-2">
        {items.map((destination) => (
          <Link key={destination._id} href={`/destinations/${destination.slug}`} className="card-luxe">
            <img src={destination.coverImage?.url} alt={tx(destination.name)} className="h-64 w-full object-cover" />
            <div className="p-6">
              <p className="text-xs uppercase tracking-[0.2em] text-gold-600">{tx(destination.region)}</p>
              <h2 className="mt-2 font-display text-3xl">{tx(destination.name)}</h2>
              <p className="mt-3 text-sm leading-7 text-ink-700">{tx(destination.shortDescription)}</p>
            </div>
          </Link>
        ))}
      </section>
    </>
  );
}
