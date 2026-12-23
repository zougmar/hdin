'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  CalendarCheck,
  ChevronDown,
  Globe,
  Home,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Map,
  Menu,
  MessageSquare,
  Search,
  Settings,
  Star,
  Tent,
  UserRound,
} from 'lucide-react';
import { api } from '@/lib/api';
import GuestAvatar from '@/components/admin/GuestAvatar';

const LINKS = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/tours', label: 'Tours', icon: Tent },
  { href: '/admin/destinations', label: 'Destinations', icon: Map },
  { href: '/admin/bookings', label: 'Bookings', icon: CalendarCheck, badgeKey: 'pendingBookings' },
  { href: '/admin/gallery', label: 'Gallery', icon: ImageIcon },
  { href: '/admin/media', label: 'Images', icon: ImageIcon },
  { href: '/admin/testimonials', label: 'Testimonials', icon: Star },
  { href: '/admin/homepage', label: 'Homepage', icon: Home },
  { href: '/admin/messages', label: 'Messages', icon: MessageSquare, badgeKey: 'unreadMessages' },
  { href: '/admin/settings', label: 'Website Settings', icon: Settings },
  { href: '/admin/seo', label: 'SEO Management', icon: Search },
  { href: '/admin/languages', label: 'Languages', icon: Globe },
  { href: '/admin/profile', label: 'Admin Profile', icon: UserRound },
];

const PUBLIC_PATHS = ['/admin/login', '/admin/forgot-password', '/admin/reset-password'];

function CamelMark() {
  return (
    <svg viewBox="0 0 64 40" className="h-8 w-12 text-gold-400" fill="currentColor" aria-hidden="true">
      <path d="M8 30c2-8 8-12 14-12 2-6 8-10 14-8 3-5 10-6 14-2 3-1 7 1 8 4 4 0 7 3 6 7H10c-2 0-3-1-2-3zm8 2h6v6h-6zm28 0h6v6h-6z" />
    </svg>
  );
}

export default function AdminLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const isPublic = PUBLIC_PATHS.includes(pathname);
  const [ready, setReady] = useState(isPublic);
  const [admin, setAdmin] = useState(null);
  const [stats, setStats] = useState(null);
  const [settings, setSettings] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);

  const loadAdmin = () =>
    api('/auth/me').then((data) => {
      setAdmin(data.admin);
      localStorage.setItem('aurelia_admin', JSON.stringify(data.admin));
      setReady(true);
    });

  const loadChrome = () => {
    api('/admin/stats').then(setStats).catch(() => {});
    api('/settings').then(setSettings).catch(() => {});
  };

  useEffect(() => {
    if (isPublic) {
      setReady(true);
      return;
    }

    const token = localStorage.getItem('aurelia_token');
    if (!token) {
      router.replace('/admin/login');
      return;
    }

    loadAdmin()
      .then(loadChrome)
      .catch(() => {
        localStorage.removeItem('aurelia_token');
        router.replace('/admin/login');
      });
  }, [isPublic, pathname, router]);

  useEffect(() => {
    const onUpdate = () => {
      loadAdmin().catch(() => {});
      loadChrome();
    };
    window.addEventListener('admin-updated', onUpdate);
    return () => window.removeEventListener('admin-updated', onUpdate);
  }, []);

  const searchLive = async (value) => {
    setQuery(value);
    if (value.trim().length < 2) {
      setResults([]);
      return;
    }
    const [tours, bookings] = await Promise.all([api('/admin/tours'), api('/admin/bookings')]);
    const q = value.toLowerCase();
    const tourHits = tours
      .filter((tour) => `${tour.title?.en || ''} ${tour.slug}`.toLowerCase().includes(q))
      .slice(0, 4)
      .map((tour) => ({ href: `/admin/tours/${tour._id}`, label: tour.title?.en, type: 'Tour' }));
    const bookingHits = bookings
      .filter((booking) => `${booking.customerName} ${booking.email} ${booking.tourTitle}`.toLowerCase().includes(q))
      .slice(0, 4)
      .map((booking) => ({ href: '/admin/bookings', label: `${booking.customerName} · ${booking.tourTitle}`, type: 'Booking' }));
    setResults([...tourHits, ...bookingHits]);
  };

  const brand = settings?.websiteName?.en || 'Golden Desert Travels';
  const hero = stats?.heroImage?.url;
  const notices = useMemo(() => {
    const items = [];
    if (stats?.pendingBookings) items.push({ href: '/admin/bookings', text: `${stats.pendingBookings} pending bookings` });
    if (stats?.unreadMessages) items.push({ href: '/admin/messages', text: `${stats.unreadMessages} unread messages` });
    return items;
  }, [stats]);

  if (isPublic) return children;
  if (!ready) {
    return <div className="flex min-h-screen items-center justify-center bg-[#f6f1e8] text-ink-700">Checking session…</div>;
  }

  const logout = () => {
    localStorage.removeItem('aurelia_token');
    localStorage.removeItem('aurelia_admin');
    router.push('/admin/login');
  };

  return (
    <div className="admin-shell min-h-screen bg-[#f4efe7] lg:grid lg:grid-cols-[250px_1fr]">
      <div className="flex items-center justify-between bg-[#14100c] px-4 py-4 text-cream lg:hidden">
        <div className="flex items-center gap-3">
          <CamelMark />
          <p className="font-display text-lg">{brand}</p>
        </div>
        <button onClick={() => setMenuOpen((v) => !v)} aria-label="Toggle admin menu" className="rounded-full p-2 hover:bg-white/10">
          <Menu />
        </button>
      </div>

      <aside className={`${menuOpen ? 'flex' : 'hidden'} relative min-h-screen flex-col overflow-hidden bg-[#14100c] text-cream lg:flex`}>
        {hero && (
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-cover bg-bottom opacity-35"
            style={{ backgroundImage: `url(${hero})` }}
          />
        )}
        <div className="relative z-10 px-5 py-6">
          <div className="flex items-center gap-3">
            {settings?.logo?.url ? (
              <img src={settings.logo.url} alt="" className="h-10 w-10 rounded-xl object-cover" />
            ) : (
              <CamelMark />
            )}
            <div>
              <p className="font-display text-xl leading-none">{brand.split(' ')[0]}</p>
              <p className="font-display text-xl leading-none text-gold-400">{brand.split(' ').slice(1).join(' ') || 'Travels'}</p>
            </div>
          </div>
        </div>
        <nav className="relative z-10 flex flex-1 flex-col gap-1 px-3 pb-4">
          {LINKS.map((link) => {
            const Icon = link.icon;
            const active = pathname === link.href || (link.href !== '/admin' && pathname.startsWith(link.href));
            const badge = link.badgeKey ? stats?.[link.badgeKey] : 0;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition duration-200 ${
                  active ? 'bg-gold-500 text-ink-950 shadow-lg' : 'text-sand-100 hover:translate-x-1 hover:bg-white/10'
                }`}
              >
                <Icon size={16} />
                <span className="flex-1">{link.label}</span>
                {badge > 0 && (
                  <span className={`rounded-full px-2 py-0.5 text-[10px] ${active ? 'bg-ink-950 text-gold-400' : 'bg-terracotta-500 text-white'}`}>
                    {badge}
                  </span>
                )}
              </Link>
            );
          })}
          <button
            className="mt-2 flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-sand-100 transition hover:bg-white/10"
            onClick={logout}
          >
            <LogOut size={16} />
            Logout
          </button>
        </nav>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex flex-wrap items-center gap-3 border-b border-[#eadfce] bg-white/90 px-4 py-3 backdrop-blur md:px-6">
          <button className="hidden rounded-xl p-2 hover:bg-sand-50 lg:inline-flex" onClick={() => setMenuOpen((v) => !v)} aria-label="Toggle sidebar">
            <Menu size={18} />
          </button>
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-700" size={16} />
            <input
              className="w-full rounded-full border border-sand-200 bg-sand-50 py-2.5 pl-10 pr-4 text-sm outline-none transition hover:border-gold-400 focus:border-gold-500"
              placeholder="Search tours, guests, bookings..."
              value={query}
              onChange={(e) => searchLive(e.target.value).catch(() => {})}
            />
            {results.length > 0 && (
              <div className="absolute mt-2 w-full overflow-hidden rounded-2xl border border-sand-100 bg-white shadow-luxe">
                {results.map((item) => (
                  <Link
                    key={`${item.type}-${item.label}`}
                    href={item.href}
                    className="flex items-center justify-between px-4 py-3 text-sm transition hover:bg-sand-50"
                    onClick={() => {
                      setQuery('');
                      setResults([]);
                    }}
                  >
                    <span>{item.label}</span>
                    <span className="text-xs text-gold-600">{item.type}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
          <div className="ml-auto flex items-center gap-3">
            <span className="hidden items-center gap-2 text-sm text-emerald-700 sm:inline-flex">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
              Online
            </span>
            <div className="relative">
              <button className="relative rounded-full p-2 transition hover:bg-sand-50" onClick={() => setNotesOpen((v) => !v)} aria-label="Notifications">
                <Bell size={18} />
                {notices.length > 0 && (
                  <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-terracotta-500 px-1 text-[10px] text-white">
                    {notices.length}
                  </span>
                )}
              </button>
              {notesOpen && (
                <div className="absolute right-0 mt-2 w-64 rounded-2xl border border-sand-100 bg-white p-2 shadow-luxe">
                  {notices.length ? (
                    notices.map((item) => (
                      <Link key={item.href} href={item.href} className="block rounded-xl px-3 py-2 text-sm hover:bg-sand-50" onClick={() => setNotesOpen(false)}>
                        {item.text}
                      </Link>
                    ))
                  ) : (
                    <p className="px-3 py-2 text-sm text-ink-700">No new alerts</p>
                  )}
                </div>
              )}
            </div>
            <div className="relative">
              <button className="flex items-center gap-2 rounded-full py-1 pl-1 pr-2 transition hover:bg-sand-50" onClick={() => setProfileOpen((v) => !v)}>
                <GuestAvatar name={admin?.name} photo={admin?.photo} size={36} />
                <span className="hidden text-sm md:inline">{admin?.name?.split(' ')[0] || 'Admin'}</span>
                <ChevronDown size={14} />
              </button>
              {profileOpen && (
                <div className="absolute right-0 mt-2 w-48 rounded-2xl border border-sand-100 bg-white p-2 shadow-luxe">
                  <Link href="/admin/profile" className="block rounded-xl px-3 py-2 text-sm hover:bg-sand-50" onClick={() => setProfileOpen(false)}>
                    Admin Profile
                  </Link>
                  <button className="block w-full rounded-xl px-3 py-2 text-left text-sm hover:bg-sand-50" onClick={logout}>
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>
        <div className="p-4 md:p-6">{children}</div>
      </div>
    </div>
  );
}
