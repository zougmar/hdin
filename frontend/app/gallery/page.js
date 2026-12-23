'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useSite } from '@/context/SiteContext';
import PageHero from '@/components/PageHero';

export default function GalleryPage() {
  const { tx, label, settings } = useSite();
  const [items, setItems] = useState([]);

  useEffect(() => {
    api('/gallery').then(setItems).catch(() => setItems([]));
  }, []);

  return (
    <>
      <PageHero title={label('gallery')} subtitle={tx(settings?.tagline)} image={items[0]?.url || settings?.seo?.ogImage} />
      <section className="container-luxe columns-1 gap-4 py-16 sm:columns-2 lg:columns-3">
        {items.map((item) => (
          <figure key={item._id} className="mb-4 break-inside-avoid overflow-hidden rounded-[24px]">
            <img src={item.url} alt={tx(item.title)} className="w-full object-cover" />
            <figcaption className="bg-white px-4 py-3 text-sm">{tx(item.title)}</figcaption>
          </figure>
        ))}
      </section>
    </>
  );
}
