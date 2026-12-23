'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useSite } from '@/context/SiteContext';
import PageHero from '@/components/PageHero';
import TourCard from '@/components/TourCard';

export default function ToursPage() {
  const { label, settings, tx } = useSite();
  const [tours, setTours] = useState([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    api('/tours')
      .then(setTours)
      .catch(() => setTours([]))
      .finally(() => setLoaded(true));
  }, []);

  return (
    <>
      <PageHero title={label('tours')} subtitle={tx(settings?.tagline)} image={settings?.seo?.ogImage} />
      <section className="container-luxe py-16">
        {!loaded ? (
          <p>{label('loading')}</p>
        ) : !tours.length ? (
          <p>{label('noResults')}</p>
        ) : (
          <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
            {tours.map((tour) => (
              <TourCard key={tour._id} tour={tour} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
