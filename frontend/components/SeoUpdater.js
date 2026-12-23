'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useSite } from '@/context/SiteContext';

const PAGE_MAP = {
  '/': 'home',
  '/tours': 'tours',
  '/destinations': 'destinations',
  '/about': 'about',
  '/gallery': 'gallery',
  '/contact': 'contact',
  '/booking': 'booking',
};

export default function SeoUpdater() {
  const pathname = usePathname();
  const { settings, tx } = useSite();

  useEffect(() => {
    if (!settings) return;
    if (pathname?.startsWith('/admin')) {
      const favicon = settings.favicon?.url || settings.logo?.url || '/logo.jpg';
      let adminIcon = document.querySelector("link[rel='icon']");
      if (!adminIcon) {
        adminIcon = document.createElement('link');
        adminIcon.setAttribute('rel', 'icon');
        document.head.appendChild(adminIcon);
      }
      adminIcon.setAttribute('href', favicon);
      return;
    }

    const pageKey = PAGE_MAP[pathname];
    const pageSeo = pageKey ? settings.seo?.pages?.[pageKey] : null;
    const title = tx(pageSeo?.metaTitle) || tx(settings.seo?.metaTitle) || tx(settings.websiteName);
    const description = tx(pageSeo?.metaDescription) || tx(settings.seo?.metaDescription) || '';

    if (title) document.title = title;

    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'description');
      document.head.appendChild(meta);
    }
    meta.setAttribute('content', description);

    const favicon = settings.favicon?.url || settings.logo?.url || '/logo.jpg';
    let link = document.querySelector("link[rel='icon']");
    if (!link) {
      link = document.createElement('link');
      link.setAttribute('rel', 'icon');
      document.head.appendChild(link);
    }
    link.setAttribute('href', favicon);
  }, [settings, pathname, tx]);

  return null;
}
