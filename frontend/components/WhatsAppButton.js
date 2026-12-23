'use client';

import { MessageCircle } from 'lucide-react';
import { useSite } from '@/context/SiteContext';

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
      className="fixed bottom-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-luxe ltr:right-5 rtl:left-5"
    >
      <MessageCircle />
    </a>
  );
}
