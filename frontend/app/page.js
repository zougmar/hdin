'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Compass, Moon, Sparkles } from 'lucide-react';
import { api } from '@/lib/api';
import { useSite } from '@/context/SiteContext';
import TourCard from '@/components/TourCard';

const ICONS = { compass: Compass, moon: Moon, sparkles: Sparkles };

export default function HomePage() {
  const { tx, label } = useSite();
  const [home, setHome] = useState(null);
  const [destinations, setDestinations] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    Promise.all([api('/homepage'), api('/destinations'), api('/gallery'), api('/testimonials')])
      .then(([homepage, dest, gal, reviews]) => {
        setHome(homepage);
        setDestinations(dest);
        setGallery(gal.slice(0, 6));
        setTestimonials(reviews);
      })
      .catch(() => {});
  }, []);

  const media = home?.hero?.media || [];
  useEffect(() => {
    if (media.length < 2) return undefined;
    const id = setInterval(() => setSlide((s) => (s + 1) % media.length), 6500);
    return () => clearInterval(id);
  }, [media.length]);

  if (!home) {
    return <div className="flex min-h-screen items-center justify-center">{label('loading')}</div>;
  }

  const current = media[slide] || media[0];
  const featured = home.featuredToursResolved || [];

  return (
    <>
      <section className="relative flex min-h-screen items-end overflow-hidden bg-ink-950">
        <AnimatePresence mode="wait">
          {current?.type === 'video' ? (
            <motion.video
              key={current.url}
              src={current.url}
              autoPlay
              muted
              loop
              playsInline
              className="absolute inset-0 h-full w-full object-cover"
              initial={{ opacity: 0, scale: 1.06 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.2 }}
            />
          ) : (
            current?.url && (
              <motion.img
                key={current.url}
                src={current.url}
                alt=""
                className="absolute inset-0 h-full w-full object-cover"
                initial={{ opacity: 0, scale: 1.08 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.2 }}
              />
            )
          )}
        </AnimatePresence>
        <div className="absolute inset-0 bg-ink-950" style={{ opacity: home.hero?.overlayOpacity ?? 0.45 }} />
        <div className="container-luxe relative z-10 pb-24 pt-32 text-white">
          <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mb-4 text-xs uppercase tracking-[0.35em] text-gold-400">
            Sahara
          </motion.p>
          <motion.h1 initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl font-display text-5xl leading-tight md:text-7xl">
            {tx(home.hero?.title)}
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mt-6 max-w-2xl text-lg text-sand-100">
            {tx(home.hero?.subtitle)}
          </motion.p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link href={home.hero?.primaryButton?.href || '/tours'} className="btn-gold">
              {tx(home.hero?.primaryButton?.label)}
            </Link>
            <Link href={home.hero?.secondaryButton?.href || '/booking'} className="btn-ghost">
              {tx(home.hero?.secondaryButton?.label)}
            </Link>
          </div>
        </div>
      </section>

      {home.featuredTours?.enabled && (
        <section className="container-luxe py-24">
          <div className="mb-12 max-w-2xl">
            <h2 className="section-title">{tx(home.featuredTours.title)}</h2>
            <p className="mt-4 text-ink-700">{tx(home.featuredTours.subtitle)}</p>
          </div>
          <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
            {featured.map((tour) => (
              <TourCard key={tour._id} tour={tour} />
            ))}
          </div>
        </section>
      )}

      {home.destinationsSection?.enabled && (
        <section className="bg-sand-100 py-24">
          <div className="container-luxe">
            <h2 className="section-title">{tx(home.destinationsSection.title)}</h2>
            <p className="mt-4 max-w-2xl text-ink-700">{tx(home.destinationsSection.subtitle)}</p>
            <div className="mt-12 grid gap-6 md:grid-cols-2">
              {destinations.filter((d) => d.featured).map((destination) => (
                <Link key={destination._id} href={`/destinations/${destination.slug}`} className="group relative h-80 overflow-hidden rounded-[28px]">
                  <img src={destination.coverImage?.url} alt={tx(destination.name)} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink-950/80 to-transparent" />
                  <div className="absolute bottom-6 left-6 right-6 text-white">
                    <p className="text-xs uppercase tracking-[0.25em] text-gold-400">{tx(destination.region)}</p>
                    <h3 className="mt-2 font-display text-3xl">{tx(destination.name)}</h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {home.experienceSection?.enabled && (
        <section className="container-luxe py-24">
          <h2 className="section-title">{tx(home.experienceSection.title)}</h2>
          <p className="mt-4 max-w-2xl text-ink-700">{tx(home.experienceSection.subtitle)}</p>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {(home.experienceSection.items || []).map((item, index) => {
              const Icon = ICONS[item.icon] || Sparkles;
              return (
                <div key={index} className="rounded-[28px] bg-white p-8 shadow-luxe">
                  <Icon className="text-gold-600" />
                  <h3 className="mt-5 font-display text-2xl">{tx(item.title)}</h3>
                  <p className="mt-3 text-sm leading-7 text-ink-700">{tx(item.description)}</p>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {(home.banners || []).filter((b) => b.enabled).map((banner, index) => (
        <section key={index} className="relative overflow-hidden py-24">
          {banner.image?.url && <img src={banner.image.url} alt="" className="absolute inset-0 h-full w-full object-cover" />}
          <div className="absolute inset-0 bg-ink-950/60" />
          <div className="container-luxe relative z-10 text-white">
            <h2 className="font-display text-4xl md:text-5xl">{tx(banner.title)}</h2>
            <p className="mt-4 max-w-xl text-sand-100">{tx(banner.subtitle)}</p>
            <Link href={banner.ctaHref || '/tours'} className="btn-gold mt-8">
              {tx(banner.ctaLabel)}
            </Link>
          </div>
        </section>
      ))}

      {home.gallerySection?.enabled && (
        <section className="container-luxe py-24">
          <div className="mb-10 flex items-end justify-between gap-4">
            <div>
              <h2 className="section-title">{tx(home.gallerySection.title)}</h2>
              <p className="mt-3 text-ink-700">{tx(home.gallerySection.subtitle)}</p>
            </div>
            <Link href="/gallery" className="text-sm text-gold-600">
              {label('gallery')}
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
            {gallery.map((item) => (
              <img key={item._id} src={item.url} alt={tx(item.title)} className="h-48 w-full rounded-3xl object-cover md:h-64" />
            ))}
          </div>
        </section>
      )}

      {home.testimonialsSection?.enabled && (
        <section className="bg-ink-950 py-24 text-cream">
          <div className="container-luxe">
            <h2 className="font-display text-4xl md:text-5xl">{tx(home.testimonialsSection.title)}</h2>
            <p className="mt-4 text-sand-200">{tx(home.testimonialsSection.subtitle)}</p>
            <div className="mt-12 grid gap-6 md:grid-cols-2">
              {testimonials.map((item) => (
                <blockquote key={item._id} className="rounded-[28px] border border-white/10 p-8">
                  <p className="text-gold-400">{'★'.repeat(item.rating)}</p>
                  <p className="mt-4 leading-7 text-sand-100">{tx(item.review)}</p>
                  <footer className="mt-6 flex items-center gap-3">
                    {item.photo?.url && <img src={item.photo.url} alt={item.customerName} className="h-12 w-12 rounded-full object-cover" />}
                    <div>
                      <p>{item.customerName}</p>
                      <p className="text-xs text-sand-300">{tx(item.location)}</p>
                    </div>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      )}

      {home.ctaSection?.enabled && (
        <section className="container-luxe py-24 text-center">
          <h2 className="section-title">{tx(home.ctaSection.title)}</h2>
          <p className="mx-auto mt-4 max-w-2xl text-ink-700">{tx(home.ctaSection.subtitle)}</p>
          <Link href={home.ctaSection.buttonHref || '/booking'} className="btn-dark mt-8">
            {tx(home.ctaSection.buttonLabel)}
          </Link>
        </section>
      )}
    </>
  );
}
