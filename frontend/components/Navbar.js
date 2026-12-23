'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { LOCALES } from '@/lib/i18n';
import { useSite } from '@/context/SiteContext';
import BrandLogo from '@/components/BrandLogo';
import ThemeToggle from '@/components/ThemeToggle';

export default function Navbar() {
  const pathname = usePathname();
  const { settings, locale, setLocale, currency, setCurrency, tx, label } = useSite();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const isHome = pathname === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const links = [
    { href: '/', label: label('home') },
    { href: '/tours', label: label('tours') },
    { href: '/destinations', label: label('destinations') },
    { href: '/about', label: label('about') },
    { href: '/gallery', label: label('gallery') },
    { href: '/contact', label: label('contact') },
  ];

  const solid = !isHome || scrolled || open;
  const name = tx(settings?.websiteName) || 'Golden Desert Travels';

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition ${
        solid ? 'bg-ink-950/90 text-cream shadow-lg backdrop-blur-md' : 'bg-transparent text-white'
      }`}
    >
      <div className="container-luxe flex h-20 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3">
          <BrandLogo src={settings?.logo?.url} name={name} size={46} />
        </Link>

        <nav className="hidden items-center gap-6 lg:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`text-sm tracking-wide transition hover:text-gold-400 ${
                pathname === link.href ? 'text-gold-400' : ''
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <select
            value={locale}
            onChange={(e) => setLocale(e.target.value)}
            className="rounded-full border border-white/20 bg-transparent px-3 py-1.5 text-xs"
          >
            {LOCALES.map((item) => (
              <option key={item.code} value={item.code} className="text-ink-900">
                {item.label}
              </option>
            ))}
          </select>
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="rounded-full border border-white/20 bg-transparent px-3 py-1.5 text-xs"
          >
            {['EUR', 'USD', 'MAD'].map((item) => (
              <option key={item} value={item} className="text-ink-900">
                {item}
              </option>
            ))}
          </select>
          <ThemeToggle className="!border-white/20 !bg-white/10 !text-gold-400" />
          <Link href="/booking" className="btn-gold !py-2 !text-xs">
            {label('bookNow')}
          </Link>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <ThemeToggle className="!border-white/20 !bg-white/10 !text-gold-400" />
          <button onClick={() => setOpen((v) => !v)} aria-label="Menu">
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-white/10 bg-ink-950 px-5 py-6 lg:hidden">
          <div className="flex flex-col gap-4">
            {links.map((link) => (
              <Link key={link.href} href={link.href} onClick={() => setOpen(false)} className="text-lg">
                {link.label}
              </Link>
            ))}
            <Link href="/booking" onClick={() => setOpen(false)} className="btn-gold w-fit">
              {label('bookNow')}
            </Link>
            <div className="flex gap-3 pt-2">
              <select value={locale} onChange={(e) => setLocale(e.target.value)} className="input-luxe !w-auto">
                {LOCALES.map((item) => (
                  <option key={item.code} value={item.code}>
                    {item.name}
                  </option>
                ))}
              </select>
              <select value={currency} onChange={(e) => setCurrency(e.target.value)} className="input-luxe !w-auto">
                {['EUR', 'USD', 'MAD'].map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
