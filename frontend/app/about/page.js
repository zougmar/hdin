'use client';

import { useSite } from '@/context/SiteContext';
import PageHero from '@/components/PageHero';

export default function AboutPage() {
  const { settings, tx, label } = useSite();
  const about = settings?.about || {};

  return (
    <>
      <PageHero title={tx(about.title) || label('about')} subtitle={tx(about.subtitle)} image={about.image?.url} />
      <section className="container-luxe grid gap-12 py-16 lg:grid-cols-2">
        <div>
          <p className="text-lg leading-8 text-ink-700">{tx(about.story)}</p>
          <p className="mt-6 leading-8 text-ink-700">{tx(about.mission)}</p>
        </div>
        {about.image?.url && <img src={about.image.url} alt="" className="h-full min-h-80 w-full rounded-[28px] object-cover" />}
      </section>
      <section className="bg-sand-100 py-16">
        <div className="container-luxe grid gap-6 md:grid-cols-3">
          {(about.stats || []).map((stat, i) => (
            <div key={i} className="rounded-[28px] bg-white p-8 text-center shadow-luxe">
              <p className="font-display text-5xl text-terracotta-600">{stat.value}</p>
              <p className="mt-2 text-sm text-ink-700">{tx(stat.label)}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="container-luxe grid gap-6 py-16 md:grid-cols-3">
        {(about.values || []).map((value, i) => (
          <div key={i} className="rounded-[28px] bg-white p-8 shadow-luxe">
            <h3 className="font-display text-2xl">{tx(value.title)}</h3>
            <p className="mt-3 text-sm leading-7 text-ink-700">{tx(value.description)}</p>
          </div>
        ))}
      </section>
    </>
  );
}
