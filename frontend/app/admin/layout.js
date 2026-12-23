'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  CalendarDays,
  ChevronDown,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  Users,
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
import BrandLogo from '@/components/BrandLogo';
import ThemeToggle from '@/components/ThemeToggle';

const NAV_GROUPS = [
  {
    title: 'Overview',
    links: [{ href: '/admin', label: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    title: 'Requests',
    links: [
      { href: '/admin/calendar', label: 'Calendar', icon: CalendarDays, badgeKey: 'pendingBookings' },
      { href: '/admin/requests', label: 'Requests', icon: Inbox, badgeKey: 'pendingBookings' },
      { href: '/admin/groups', label: 'Groups', icon: Users },
      { href: '/admin/messages', label: 'Messages', icon: MessageSquare, badgeKey: 'unreadMessages' },
    ],
  },
  {
    title: 'Catalog',
    links: [
      { href: '/admin/tours', label: 'Tours', icon: Tent },
      { href: '/admin/destinations', label: 'Destinations', icon: Map },
      { href: '/admin/gallery', label: 'Gallery', icon: ImageIcon },
      { href: '/admin/media', label: 'Images', icon: ImageIcon },
      { href: '/admin/testimonials', label: 'Testimonials', icon: Star },
    ],
  },
  {
    title: 'Website',
    links: [{ href: '/admin/settings', label: 'Settings', icon: Settings }],
  },
  {
    title: 'Account',
    links: [{ href: '/admin/profile', label: 'Admin Profile', icon: UserRound }],
  },
];

const PUBLIC_PATHS = ['/admin/login', '/admin/forgot-password', '/admin/reset-password'];
const SETTINGS_PATHS = ['/admin/settings', '/admin/homepage', '/admin/seo', '/admin/languages'];

function isActivePath(pathname, href) {
  if (href === '/admin') return pathname === '/admin';
  if (href === '/admin/settings') return SETTINGS_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`));
  if (href === '/admin/requests') return pathname.startsWith('/admin/requests') || pathname.startsWith('/admin/bookings');
  return pathname === href || pathname.startsWith(`${href}/`);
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
  const [sidebarOpen, setSidebarOpen] = useState(true);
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
    const stored = localStorage.getItem('aurelia_admin_sidebar');
    if (stored === '0') setSidebarOpen(false);
  }, []);

  useEffect(() => {
    const onUpdate = () => {
      loadAdmin().catch(() => {});
      loadChrome();
    };
    window.addEventListener('admin-updated', onUpdate);
    return () => window.removeEventListener('admin-updated', onUpdate);
  }, []);

  const toggleSidebar = () => {
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setMenuOpen((value) => !value);
      return;
    }
    setSidebarOpen((value) => {
      const next = !value;
      localStorage.setItem('aurelia_admin_sidebar', next ? '1' : '0');
      return next;
    });
  };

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
      .map((booking) => ({ href: '/admin/requests', label: `${booking.customerName} · ${booking.tourTitle}`, type: 'Request' }));
    setResults([...tourHits, ...bookingHits]);
  };

  const brand = settings?.websiteName?.en || 'Golden Desert Travels';
  const hero = stats?.heroImage?.url;
  const notices = useMemo(() => {
    const items = [];
    if (stats?.pendingBookings) items.push({ href: '/admin/requests', text: `${stats.pendingBookings} pending requests` });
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
    <div className={`admin-shell min-h-screen overflow-x-hidden bg-[#f4efe7] ${sidebarOpen ? 'lg:grid lg:grid-cols-[260px_1fr]' : 'lg:grid lg:grid-cols-1'}`}>
      <div className="flex items-center justify-between bg-[#14100c] px-4 py-4 text-cream lg:hidden">
        <div className="flex items-center gap-3">
          <BrandLogo src={settings?.logo?.url} name={brand} size={36} compact />
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle className="!border-white/15 !bg-white/10 !text-gold-400" />
          <button onClick={toggleSidebar} aria-label="Toggle admin menu" className="rounded-full p-2 hover:bg-white/10">
            <Menu />
          </button>
        </div>
      </div>

      <aside
        className={`${menuOpen ? 'flex' : 'hidden'} ${sidebarOpen ? 'lg:flex' : 'lg:hidden'} relative min-h-screen flex-col overflow-hidden bg-[#14100c] text-cream`}
      >
        {hero && (
          <>
            <div
              className="pointer-events-none absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url(${hero})` }}
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#14100c]/88 via-[#14100c]/78 to-[#14100c]/90" />
          </>
        )}
        <div className="relative z-10 px-5 py-6">
          <BrandLogo src={settings?.logo?.url} name={brand} size={48} compact />
        </div>
        <nav className="relative z-10 flex flex-1 flex-col gap-5 overflow-y-auto px-3 pb-4">
          {NAV_GROUPS.map((group) => (
            <div key={group.title}>
              <p className="mb-2 px-3 text-[10px] uppercase tracking-[0.22em] text-gold-400/80">{group.title}</p>
              <div className="flex flex-col gap-1">
                {group.links.map((link) => {
                  const Icon = link.icon;
                  const active = isActivePath(pathname, link.href);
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
              </div>
            </div>
          ))}
          <button
            className="mt-auto flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-sand-100 transition hover:bg-white/10"
            onClick={logout}
          >
            <LogOut size={16} />
            Logout
          </button>
        </nav>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex flex-wrap items-center gap-3 border-b border-[#eadfce] bg-white/90 px-4 py-3 backdrop-blur md:px-6">
          <button className="hidden rounded-xl p-2 hover:bg-sand-50 lg:inline-flex" onClick={toggleSidebar} aria-label="Toggle sidebar">
            <Menu size={18} />
          </button>
          <div className="relative min-w-0 flex-1 basis-[180px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-700" size={16} />
            <input
              className="w-full rounded-full border border-sand-200 bg-sand-50 py-2.5 pl-10 pr-4 text-sm outline-none transition hover:border-gold-400 focus:border-gold-500"
              placeholder="Search tours, guests, requests..."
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
            <span className="hidden lg:inline-flex">
              <ThemeToggle />
            </span>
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
                  <Link href="/admin/settings" className="block rounded-xl px-3 py-2 text-sm hover:bg-sand-50" onClick={() => setProfileOpen(false)}>
                    Settings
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
