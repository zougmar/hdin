'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useAlert } from '@/context/AlertContext';
import LocalizedField from '@/components/admin/LocalizedField';
import ImageUploader from '@/components/admin/ImageUploader';

export default function AdminHomepagePage() {
  const { notify } = useAlert();
  const [home, setHome] = useState(null);
  const [tours, setTours] = useState([]);
  const [status, setStatus] = useState('');

  useEffect(() => {
    api('/admin/homepage').then(setHome);
    api('/admin/tours').then(setTours);
  }, []);

  if (!home) return <p>Loading homepage…</p>;

  const save = async (e) => {
    e.preventDefault();
    try {
      const saved = await api('/admin/homepage', { method: 'PUT', body: home });
      setHome(saved);
      setStatus('Homepage saved. Public site will show the new content immediately.');
      notify({ type: 'success', title: 'Homepage saved', message: 'The public site will show the new content immediately.' });
    } catch (error) {
      notify({ type: 'error', title: 'Could not save homepage', message: error.message });
    }
  };

  const updateBanner = (index, patch) => {
    const banners = [...(home.banners || [])];
    banners[index] = { ...banners[index], ...patch };
    setHome({ ...home, banners });
  };

  const updateExperienceItem = (index, patch) => {
    const items = [...(home.experienceSection?.items || [])];
    items[index] = { ...items[index], ...patch };
    setHome({ ...home, experienceSection: { ...home.experienceSection, items } });
  };

  return (
    <form onSubmit={save} className="space-y-8">
      <h1 className="font-display text-4xl">Homepage</h1>
      <LocalizedField label="Hero title" value={home.hero?.title} onChange={(title) => setHome({ ...home, hero: { ...home.hero, title } })} />
      <LocalizedField label="Hero subtitle" textarea value={home.hero?.subtitle} onChange={(subtitle) => setHome({ ...home, hero: { ...home.hero, subtitle } })} />
      <LocalizedField
        label="Primary button"
        value={home.hero?.primaryButton?.label}
        onChange={(label) => setHome({ ...home, hero: { ...home.hero, primaryButton: { ...home.hero.primaryButton, label } } })}
      />
      <label className="block text-sm">
        Primary button link
        <input
          className="input-luxe mt-1"
          value={home.hero?.primaryButton?.href || ''}
          onChange={(e) => setHome({ ...home, hero: { ...home.hero, primaryButton: { ...home.hero.primaryButton, href: e.target.value } } })}
        />
      </label>
      <LocalizedField
        label="Secondary button"
        value={home.hero?.secondaryButton?.label}
        onChange={(label) => setHome({ ...home, hero: { ...home.hero, secondaryButton: { ...home.hero.secondaryButton, label } } })}
      />
      <label className="block text-sm">
        Secondary button link
        <input
          className="input-luxe mt-1"
          value={home.hero?.secondaryButton?.href || ''}
          onChange={(e) => setHome({ ...home, hero: { ...home.hero, secondaryButton: { ...home.hero.secondaryButton, href: e.target.value } } })}
        />
      </label>

      <div>
        <h2 className="font-display text-2xl">Hero images or video</h2>
        <ImageUploader
          multiple
          accept="image/*,video/*"
          onChange={(uploaded) =>
            setHome({
              ...home,
              hero: {
                ...home.hero,
                media: [
                  ...(home.hero.media || []),
                  ...uploaded.map((file, index) => ({
                    url: file.url,
                    publicId: file.publicId,
                    type: file.resourceType === 'video' ? 'video' : 'image',
                    order: (home.hero.media || []).length + index,
                  })),
                ],
              },
            })
          }
        />
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {(home.hero?.media || []).map((item, index) => (
            <div key={item.url + index} className="rounded-2xl bg-sand-50 p-3">
              {item.type === 'video' ? <video src={item.url} className="h-28 w-full rounded-xl object-cover" /> : <img src={item.url} alt="" className="h-28 w-full rounded-xl object-cover" />}
              <button
                type="button"
                className="mt-2 text-xs text-terracotta-600"
                onClick={() => setHome({ ...home, hero: { ...home.hero, media: home.hero.media.filter((_, i) => i !== index) } })}
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h2 className="font-display text-2xl">Featured tours</h2>
        <LocalizedField label="Section title" value={home.featuredTours?.title} onChange={(title) => setHome({ ...home, featuredTours: { ...home.featuredTours, title } })} />
        <div className="mt-4">
          <LocalizedField label="Section subtitle" textarea value={home.featuredTours?.subtitle} onChange={(subtitle) => setHome({ ...home, featuredTours: { ...home.featuredTours, subtitle } })} />
        </div>
        <div className="mt-4 space-y-2">
          {tours.map((tour) => {
            const selected = (home.featuredTours?.tourIds || []).map(String).includes(String(tour._id));
            return (
              <label key={tour._id} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={selected}
                  onChange={(e) => {
                    const ids = new Set((home.featuredTours?.tourIds || []).map(String));
                    if (e.target.checked) ids.add(String(tour._id));
                    else ids.delete(String(tour._id));
                    setHome({ ...home, featuredTours: { ...home.featuredTours, tourIds: Array.from(ids) } });
                  }}
                />
                {tour.title?.en}
              </label>
            );
          })}
        </div>
      </div>

      <LocalizedField label="Destinations section title" value={home.destinationsSection?.title} onChange={(title) => setHome({ ...home, destinationsSection: { ...home.destinationsSection, title } })} />
      <LocalizedField label="Destinations section subtitle" textarea value={home.destinationsSection?.subtitle} onChange={(subtitle) => setHome({ ...home, destinationsSection: { ...home.destinationsSection, subtitle } })} />

      <div>
        <h2 className="font-display text-2xl">Experience section</h2>
        <LocalizedField label="Experience section title" value={home.experienceSection?.title} onChange={(title) => setHome({ ...home, experienceSection: { ...home.experienceSection, title } })} />
        <div className="mt-4">
          <LocalizedField label="Experience section subtitle" textarea value={home.experienceSection?.subtitle} onChange={(subtitle) => setHome({ ...home, experienceSection: { ...home.experienceSection, subtitle } })} />
        </div>
        {(home.experienceSection?.items || []).map((item, index) => (
          <div key={index} className="mt-4 space-y-3 rounded-3xl bg-sand-50 p-4">
            <LocalizedField label={`Item ${index + 1} title`} value={item.title} onChange={(title) => updateExperienceItem(index, { title })} />
            <LocalizedField label={`Item ${index + 1} description`} textarea value={item.description} onChange={(description) => updateExperienceItem(index, { description })} />
          </div>
        ))}
      </div>

      <LocalizedField label="Gallery section title" value={home.gallerySection?.title} onChange={(title) => setHome({ ...home, gallerySection: { ...home.gallerySection, title } })} />
      <LocalizedField label="Gallery section subtitle" textarea value={home.gallerySection?.subtitle} onChange={(subtitle) => setHome({ ...home, gallerySection: { ...home.gallerySection, subtitle } })} />
      <LocalizedField label="Testimonials section title" value={home.testimonialsSection?.title} onChange={(title) => setHome({ ...home, testimonialsSection: { ...home.testimonialsSection, title } })} />
      <LocalizedField label="Testimonials section subtitle" textarea value={home.testimonialsSection?.subtitle} onChange={(subtitle) => setHome({ ...home, testimonialsSection: { ...home.testimonialsSection, subtitle } })} />
      <LocalizedField label="CTA title" value={home.ctaSection?.title} onChange={(title) => setHome({ ...home, ctaSection: { ...home.ctaSection, title } })} />
      <LocalizedField label="CTA subtitle" textarea value={home.ctaSection?.subtitle} onChange={(subtitle) => setHome({ ...home, ctaSection: { ...home.ctaSection, subtitle } })} />
      <LocalizedField label="CTA button" value={home.ctaSection?.buttonLabel} onChange={(buttonLabel) => setHome({ ...home, ctaSection: { ...home.ctaSection, buttonLabel } })} />
      <label className="block text-sm">
        CTA button link
        <input
          className="input-luxe mt-1"
          value={home.ctaSection?.buttonHref || ''}
          onChange={(e) => setHome({ ...home, ctaSection: { ...home.ctaSection, buttonHref: e.target.value } })}
        />
      </label>

      <div>
        <h2 className="font-display text-2xl">Promotional banners</h2>
        {(home.banners || []).map((banner, index) => (
          <div key={index} className="mt-4 space-y-3 rounded-3xl bg-sand-50 p-4">
            <LocalizedField label="Banner title" value={banner.title} onChange={(title) => updateBanner(index, { title })} />
            <LocalizedField label="Banner subtitle" textarea value={banner.subtitle} onChange={(subtitle) => updateBanner(index, { subtitle })} />
            <LocalizedField label="Banner button" value={banner.ctaLabel} onChange={(ctaLabel) => updateBanner(index, { ctaLabel })} />
            <label className="block text-sm">
              Banner button link
              <input className="input-luxe mt-1" value={banner.ctaHref || ''} onChange={(e) => updateBanner(index, { ctaHref: e.target.value })} />
            </label>
            <ImageUploader label="Banner image" value={banner.image} onChange={(file) => updateBanner(index, { image: { url: file.url, publicId: file.publicId } })} />
          </div>
        ))}
      </div>

      <button className="admin-btn" type="submit">
        Save homepage
      </button>
      {status && <p className="text-sm text-emerald-700">{status}</p>}
    </form>
  );
}
