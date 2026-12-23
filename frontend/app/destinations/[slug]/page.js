'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { api } from '@/lib/api';
import { useSite } from '@/context/SiteContext';
import PageHero from '@/components/PageHero';
import TourCard from '@/components/TourCard';

export default function DestinationDetailsPage() {
  const { slug } = useParams();
  const { tx, label } = useSite();
  const [data, setData] = useState(null);

  useEffect(() => {
    api(`/destinations/${slug}`).then(setData).catch(() => setData(null));
  }, [slug]);

  if (!data) return <div className="container-luxe py-40">{label('loading')}</div>;
  const { destination, tours } = data;

  return (
    <>
      <PageHero title={tx(destination.name)} subtitle={tx(destination.shortDescription)} image={destination.coverImage?.url} />
      <section className="container-luxe py-16">
        <p className="max-w-3xl text-lg leading-8 text-ink-700">{tx(destination.description)}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          {(destination.highlights || []).map((item, i) => (
            <span key={i} className="rounded-full bg-sand-100 px-4 py-2 text-sm">
              {tx(item)}
            </span>
          ))}
        </div>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {(destination.gallery || []).map((image, i) => (
            <img key={i} src={image.url} alt="" className="h-52 w-full rounded-3xl object-cover" />
          ))}
        </div>
        <h2 className="mt-16 font-display text-3xl">{label('relatedTours')}</h2>
        <div className="mt-8 grid gap-8 md:grid-cols-2 xl:grid-cols-3">
          {tours.map((tour) => (
            <TourCard key={tour._id} tour={tour} />
          ))}
        </div>
      </section>
    </>
  );
}
