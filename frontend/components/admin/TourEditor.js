'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useAlert } from '@/context/AlertContext';
import LocalizedField from './LocalizedField';
import ImageUploader from './ImageUploader';

const emptyLocalized = { en: '', fr: '', de: '', ar: '' };

const emptyTour = {
  title: { ...emptyLocalized },
  slug: '',
  shortDescription: { ...emptyLocalized },
  description: { ...emptyLocalized },
  prices: { MAD: 0, EUR: 0, USD: 0 },
  duration: { ...emptyLocalized },
  durationDays: 1,
  departureCity: { ...emptyLocalized },
  destination: '',
  destinationName: { ...emptyLocalized },
  itinerary: [],
  included: [],
  excluded: [],
  availableDates: [],
  images: [],
  featured: false,
  published: false,
  seo: { metaTitle: { ...emptyLocalized }, metaDescription: { ...emptyLocalized }, ogImage: '' },
};

export default function TourEditor({ id }) {
  const router = useRouter();
  const { notify } = useAlert();
  const [tour, setTour] = useState(emptyTour);
  const [destinations, setDestinations] = useState([]);
  const [status, setStatus] = useState('');

  useEffect(() => {
    api('/admin/destinations').then(setDestinations).catch(() => {});
    if (id) {
      api(`/admin/tours/${id}`).then((data) => {
        setTour({
          ...emptyTour,
          ...data,
          destination: data.destination?._id || data.destination || '',
          availableDates: (data.availableDates || []).map((d) => new Date(d).toISOString().slice(0, 10)),
        });
      });
    }
  }, [id]);

  const save = async (e) => {
    e.preventDefault();
    setStatus('');
    try {
      const payload = { ...tour, destination: tour.destination || undefined };
      if (id) await api(`/admin/tours/${id}`, { method: 'PUT', body: payload });
      else await api('/admin/tours', { method: 'POST', body: payload });
      notify({ type: 'success', title: 'Tour saved', message: 'The tour is updated on the website.' });
      router.push('/admin/tours');
    } catch (error) {
      setStatus(error.message);
      notify({ type: 'error', title: 'Could not save tour', message: error.message });
    }
  };

  const updateListItem = (key, index, value) => {
    const next = [...tour[key]];
    next[index] = value;
    setTour({ ...tour, [key]: next });
  };

  return (
    <form onSubmit={save} className="space-y-8">
      <h1 className="font-display text-4xl">{id ? 'Edit tour' : 'New tour'}</h1>
      <LocalizedField label="Title" value={tour.title} onChange={(title) => setTour({ ...tour, title })} />
      <label className="block text-sm">
        SEO slug
        <input className="input-luxe mt-1" value={tour.slug} onChange={(e) => setTour({ ...tour, slug: e.target.value })} />
      </label>
      <LocalizedField label="Short description" textarea value={tour.shortDescription} onChange={(shortDescription) => setTour({ ...tour, shortDescription })} />
      <LocalizedField label="Description" textarea value={tour.description} onChange={(description) => setTour({ ...tour, description })} />
      <div className="grid gap-4 md:grid-cols-3">
        {['MAD', 'EUR', 'USD'].map((currency) => (
          <label key={currency} className="text-sm">
            Price {currency}
            <input
              className="input-luxe mt-1"
              type="number"
              value={tour.prices[currency]}
              onChange={(e) => setTour({ ...tour, prices: { ...tour.prices, [currency]: Number(e.target.value) } })}
            />
          </label>
        ))}
      </div>
      <LocalizedField label="Duration" value={tour.duration} onChange={(duration) => setTour({ ...tour, duration })} />
      <LocalizedField label="Departure city" value={tour.departureCity} onChange={(departureCity) => setTour({ ...tour, departureCity })} />
      <label className="block text-sm">
        Destination
        <select
          className="input-luxe mt-1"
          value={tour.destination}
          onChange={(e) => {
            const destination = destinations.find((d) => d._id === e.target.value);
            setTour({ ...tour, destination: e.target.value, destinationName: destination?.name || tour.destinationName });
          }}
        >
          <option value="">Select destination</option>
          {destinations.map((destination) => (
            <option key={destination._id} value={destination._id}>
              {destination.name?.en}
            </option>
          ))}
        </select>
      </label>

      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-2xl">Itinerary</h2>
          <button
            type="button"
            className="text-sm text-gold-600"
            onClick={() =>
              setTour({
                ...tour,
                itinerary: [...tour.itinerary, { day: tour.itinerary.length + 1, title: { ...emptyLocalized }, description: { ...emptyLocalized } }],
              })
            }
          >
            Add day
          </button>
        </div>
        {tour.itinerary.map((day, index) => (
          <div key={index} className="mb-4 rounded-3xl bg-white p-4 shadow-luxe">
            <LocalizedField label={`Day ${day.day} title`} value={day.title} onChange={(title) => updateListItem('itinerary', index, { ...day, title })} />
            <div className="mt-3">
              <LocalizedField label="Day description" textarea value={day.description} onChange={(description) => updateListItem('itinerary', index, { ...day, description })} />
            </div>
          </div>
        ))}
      </div>

      {['included', 'excluded'].map((key) => (
        <div key={key}>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-2xl capitalize">{key}</h2>
            <button type="button" className="text-sm text-gold-600" onClick={() => setTour({ ...tour, [key]: [...tour[key], { ...emptyLocalized }] })}>
              Add item
            </button>
          </div>
          {tour[key].map((item, index) => (
            <div key={index} className="mb-3">
              <LocalizedField label={`${key} ${index + 1}`} value={item} onChange={(value) => updateListItem(key, index, value)} />
            </div>
          ))}
        </div>
      ))}

      <label className="block text-sm">
        Available dates (comma separated YYYY-MM-DD)
        <input
          className="input-luxe mt-1"
          value={(tour.availableDates || []).join(', ')}
          onChange={(e) => setTour({ ...tour, availableDates: e.target.value.split(',').map((d) => d.trim()).filter(Boolean) })}
        />
      </label>

      <div>
        <h2 className="mb-3 font-display text-2xl">Photos</h2>
        <ImageUploader
          multiple
          label="Upload photos"
          onChange={(uploaded) =>
            setTour({
              ...tour,
              images: [
                ...tour.images,
                ...uploaded.map((file, index) => ({
                  url: file.url,
                  publicId: file.publicId,
                  isCover: tour.images.length === 0 && index === 0,
                  order: tour.images.length + index,
                })),
              ],
            })
          }
        />
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {tour.images.map((image, index) => (
            <div key={image.url + index} className="rounded-2xl bg-white p-3 shadow">
              <img src={image.url} alt="" className="h-32 w-full rounded-xl object-cover" />
              <div className="mt-2 flex flex-wrap gap-2 text-xs">
                <button type="button" onClick={() => setTour({ ...tour, images: tour.images.map((img, i) => ({ ...img, isCover: i === index })) })}>
                  {image.isCover ? 'Cover' : 'Set cover'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (index === 0) return;
                    const images = [...tour.images];
                    [images[index - 1], images[index]] = [images[index], images[index - 1]];
                    setTour({ ...tour, images: images.map((img, i) => ({ ...img, order: i })) });
                  }}
                >
                  Up
                </button>
                <button type="button" onClick={() => setTour({ ...tour, images: tour.images.filter((_, i) => i !== index) })}>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <LocalizedField label="SEO title" value={tour.seo?.metaTitle} onChange={(metaTitle) => setTour({ ...tour, seo: { ...tour.seo, metaTitle } })} />
      <LocalizedField label="SEO description" textarea value={tour.seo?.metaDescription} onChange={(metaDescription) => setTour({ ...tour, seo: { ...tour.seo, metaDescription } })} />

      <div className="flex gap-6">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={tour.featured} onChange={(e) => setTour({ ...tour, featured: e.target.checked })} />
          Featured
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={tour.published} onChange={(e) => setTour({ ...tour, published: e.target.checked })} />
          Published
        </label>
      </div>

      <button className="btn-dark" type="submit">
        Save tour
      </button>
      {status && <p className="text-sm text-terracotta-600">{status}</p>}
    </form>
  );
}
