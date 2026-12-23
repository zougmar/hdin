'use client';

import Link from 'next/link';
import { useSite } from '@/context/SiteContext';
import BrandLogo from '@/components/BrandLogo';

export default function Footer() {
  const { settings, tx, label } = useSite();
  const name = tx(settings?.websiteName) || 'Golden Desert Travels';

  return (
    <footer className="mt-24 bg-ink-950 text-sand-100">
      <div className="container-luxe grid gap-10 py-16 md:grid-cols-4">
        <div className="md:col-span-2">
          <BrandLogo src={settings?.logo?.url} name={name} size={64} />
          <p className="mt-4 max-w-md text-sm leading-7 text-sand-200">{tx(settings?.footer?.about)}</p>
        </div>
        <div>
          <p className="mb-4 text-xs uppercase tracking-[0.2em] text-gold-400">{label('explore')}</p>
          <div className="flex flex-col gap-2 text-sm">
            <Link href="/tours">{label('tours')}</Link>
            <Link href="/destinations">{label('destinations')}</Link>
            <Link href="/gallery">{label('gallery')}</Link>
            <Link href="/booking">{label('booking')}</Link>
          </div>
        </div>
        <div className="text-sm leading-7">
          <p>{settings?.phone}</p>
          <p>{settings?.email}</p>
          <p>{tx(settings?.address)}</p>
          <div className="mt-4 flex gap-4 text-gold-400">
            {settings?.social?.instagram && <a href={settings.social.instagram}>Instagram</a>}
            {settings?.social?.facebook && <a href={settings.social.facebook}>Facebook</a>}
            {settings?.social?.tripadvisor && <a href={settings.social.tripadvisor}>Tripadvisor</a>}
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs leading-6 text-sand-300">
        <p className="whitespace-pre-line">{tx(settings?.footer?.copyright)}</p>
        {!String(tx(settings?.footer?.copyright) || '').includes('OMAR ZOUGLAH') && (
          <p className="mt-1">{label('createdBy')} OMAR ZOUGLAH</p>
        )}
      </div>
    </footer>
  );
}
