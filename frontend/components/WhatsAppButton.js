'use client';

import { useSite } from '@/context/SiteContext';

function WhatsAppIcon({ className = 'h-7 w-7' }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true" fill="currentColor">
      <path d="M16.01 3.2c-7.06 0-12.8 5.73-12.8 12.79 0 2.25.59 4.45 1.71 6.39L3.2 28.8l6.58-1.72a12.76 12.76 0 0 0 6.23 1.6h.01c7.06 0 12.79-5.74 12.79-12.8 0-3.42-1.33-6.63-3.75-9.05A12.72 12.72 0 0 0 16.01 3.2zm0 23.36h-.01a10.6 10.6 0 0 1-5.4-1.48l-.39-.23-3.9 1.02 1.04-3.8-.25-.39a10.58 10.58 0 0 1-1.63-5.66c0-5.86 4.77-10.62 10.64-10.62 2.84 0 5.51 1.11 7.52 3.12a10.56 10.56 0 0 1 3.11 7.51c0 5.86-4.77 10.53-10.73 10.53zm5.83-7.96c-.32-.16-1.89-.93-2.18-1.04-.29-.11-.5-.16-.72.16-.21.32-.82 1.04-1.01 1.25-.19.21-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.59-.95-.85-1.59-1.89-1.78-2.21-.19-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.19.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.72-1.73-.98-2.37-.26-.62-.52-.54-.72-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.12 1.09-1.12 2.66s1.15 3.09 1.31 3.3c.16.21 2.26 3.45 5.48 4.84 2.04.88 2.84.96 3.86.81.62-.09 1.89-.77 2.16-1.52.27-.75.27-1.39.19-1.52-.08-.13-.29-.21-.61-.37z" />
    </svg>
  );
}

export default function WhatsAppButton() {
  const { settings, label } = useSite();
  const number = (settings?.whatsapp || '').replace(/[^\d]/g, '');
  if (!number) return null;

  return (
    <a
      href={`https://wa.me/${number}`}
      target="_blank"
      rel="noreferrer"
      aria-label={label('whatsapp')}
      className="group fixed bottom-6 z-50 flex items-center gap-3 ltr:right-6 rtl:left-6"
    >
      <span className="pointer-events-none hidden translate-y-1 rounded-full border border-white/15 bg-ink-950/90 px-4 py-2 text-xs font-medium tracking-[0.16em] text-cream opacity-0 shadow-luxe backdrop-blur-md transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 md:inline-flex">
        {label('chatWithUs')}
      </span>
      <span className="relative flex h-14 w-14 items-center justify-center">
        <span className="absolute inset-0 rounded-full bg-[#25D366]/35 blur-md transition duration-300 group-hover:bg-[#25D366]/55" />
        <span className="absolute inset-0 animate-ping rounded-full bg-[#25D366]/25 [animation-duration:2.4s]" />
        <span className="relative flex h-14 w-14 items-center justify-center rounded-full border border-white/20 bg-gradient-to-br from-[#2fe576] to-[#1ebe57] text-white shadow-[0_12px_30px_rgba(18,140,70,0.35)] transition duration-300 group-hover:-translate-y-0.5 group-hover:shadow-[0_16px_36px_rgba(18,140,70,0.45)]">
          <WhatsAppIcon />
        </span>
      </span>
    </a>
  );
}
