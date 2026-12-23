'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Menu } from 'lucide-react';
import {
  CalendarCheck,
  Home,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Map,
  MessageSquare,
  Search,
  Settings,
  Star,
  Tent,
} from 'lucide-react';
import { api } from '@/lib/api';

const LINKS = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/tours', label: 'Tours', icon: Tent },
  { href: '/admin/destinations', label: 'Destinations', icon: Map },
  { href: '/admin/media', label: 'Images', icon: ImageIcon },
  { href: '/admin/gallery', label: 'Gallery', icon: ImageIcon },
  { href: '/admin/homepage', label: 'Homepage', icon: Home },
  { href: '/admin/bookings', label: 'Bookings', icon: CalendarCheck },
  { href: '/admin/testimonials', label: 'Testimonials', icon: Star },
  { href: '/admin/messages', label: 'Messages', icon: MessageSquare },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
  { href: '/admin/seo', label: 'SEO', icon: Search },
];

export default function AdminLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [ready, setReady] = useState(pathname === '/admin/login');
  const [admin, setAdmin] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (pathname === '/admin/login') {
      setReady(true);
      return;
    }

    const token = localStorage.getItem('aurelia_token');
    if (!token) {
      router.replace('/admin/login');
      return;
    }

    api('/auth/me')
      .then((data) => {
        setAdmin(data.admin);
        setReady(true);
      })
      .catch(() => {
        localStorage.removeItem('aurelia_token');
        router.replace('/admin/login');
      });
  }, [pathname, router]);

  if (pathname === '/admin/login') return children;
  if (!ready) return <div className="flex min-h-screen items-center justify-center">Checking session…</div>;

  return (
    <div className="min-h-screen bg-sand-50 lg:grid lg:grid-cols-[260px_1fr]">
      <div className="flex items-center justify-between bg-ink-950 px-4 py-4 text-cream lg:hidden">
        <p className="font-display text-xl">Golden Desert Admin</p>
        <button onClick={() => setMenuOpen((v) => !v)} aria-label="Toggle admin menu">
          <Menu />
        </button>
      </div>
      <aside className={`${menuOpen ? 'block' : 'hidden'} bg-ink-950 text-cream lg:block`}>
        <div className="hidden border-b border-white/10 px-6 py-6 lg:block">
          <p className="font-display text-2xl">Golden Desert Admin</p>
          <p className="mt-1 text-xs text-sand-300">{admin?.email}</p>
        </div>
        <nav className="flex flex-col gap-1 p-4">
          {LINKS.map((link) => {
            const Icon = link.icon;
            const active = pathname === link.href || (link.href !== '/admin' && pathname.startsWith(link.href));
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm ${
                  active ? 'bg-gold-500 text-ink-950' : 'hover:bg-white/5'
                }`}
              >
                <Icon size={16} />
                {link.label}
              </Link>
            );
          })}
          <button
            className="mt-4 flex items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm hover:bg-white/5"
            onClick={() => {
              localStorage.removeItem('aurelia_token');
              localStorage.removeItem('aurelia_admin');
              router.push('/admin/login');
            }}
          >
            <LogOut size={16} />
            Logout
          </button>
        </nav>
      </aside>
      <div className="p-5 md:p-8">{children}</div>
    </div>
  );
}
