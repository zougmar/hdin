'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Briefcase,
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Coins,
  Image as ImageIcon,
  Users,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { api } from '@/lib/api';
import { useAlert } from '@/context/AlertContext';
import GuestAvatar from '@/components/admin/GuestAvatar';

const CURRENCIES = ['EUR', 'USD', 'MAD'];
const DOUGHNUT_COLORS = ['#C4A35A', '#1F7A4D', '#B85C38'];

function formatDelta(value, suffix = '') {
  const number = Number(value || 0);
  const sign = number > 0 ? '+' : '';
  return `${sign}${number}${suffix}`;
}

function coverOf(tour) {
  return tour?.images?.find((image) => image.isCover)?.url || tour?.images?.[0]?.url || '';
}

function money(amount, currency) {
  return `${Number(amount || 0).toLocaleString()} ${currency}`;
}

function convertMoney(amount, from = 'EUR', to = 'EUR', prices) {
  const value = Number(amount || 0);
  if (!value || from === to) return value;
  const source = Number(prices?.[from] || 0);
  const target = Number(prices?.[to] || 0);
  if (source > 0 && target > 0) return Math.round(value * (target / source));
  const rates = { EUR: 1, USD: 1.08, MAD: 10.8 };
  return Math.round(value * ((rates[to] || 1) / (rates[from] || 1)));
}

export default function AdminDashboardPage() {
  const { confirm, notify } = useAlert();
  const [stats, setStats] = useState(null);
  const [admin, setAdmin] = useState(null);
  const [online, setOnline] = useState(true);
  const [currency, setCurrency] = useState('EUR');

  const load = () => {
    api('/admin/stats').then(setStats).catch(() => {});
    api('/auth/me').then((data) => setAdmin(data.admin)).catch(() => {});
    api('/health')
      .then(() => setOnline(true))
      .catch(() => setOnline(false));
  };

  useEffect(() => {
    const stored = localStorage.getItem('gdt_admin_currency');
    if (CURRENCIES.includes(stored)) setCurrency(stored);
    load();
  }, []);

  const changeCurrency = (value) => {
    setCurrency(value);
    localStorage.setItem('gdt_admin_currency', value);
  };

  const monthly = useMemo(
    () =>
      (stats?.monthly || []).map((row) => ({
        ...row,
        revenue: row.revenueByCurrency?.[currency] ?? row.revenue ?? 0,
      })),
    [stats, currency]
  );

  if (!stats) return <p>Loading dashboard…</p>;

  const firstName = admin?.name?.split(' ')[0] || 'Admin';
  const today = new Date().toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  const hero = stats.heroImage?.url;
  const revenueAmount = stats.revenue?.[currency] || 0;

  const removeTour = async (id) => {
    const ok = await confirm({
      title: 'Delete tour',
      message: 'Delete this tour?',
      confirmLabel: 'Delete',
      cancelLabel: 'Cancel',
      tone: 'warning',
    });
    if (!ok) return;
    try {
      await api(`/admin/tours/${id}`, { method: 'DELETE' });
      load();
      window.dispatchEvent(new Event('admin-updated'));
      notify({ type: 'success', title: 'Tour deleted', message: 'The tour was removed from the catalog.' });
    } catch (error) {
      notify({ type: 'error', title: 'Could not delete tour', message: error.message });
    }
  };

  const cards = [
    { label: 'Total Tours', value: stats.totalTours, delta: formatDelta(stats.deltas?.tours), icon: Briefcase, tone: 'dark' },
    { label: 'Total Bookings', value: stats.totalBookings, delta: formatDelta(stats.deltas?.bookings), icon: CalendarDays, tone: 'gold' },
    { label: 'Pending Bookings', value: stats.pendingBookings, delta: formatDelta(stats.deltas?.pending), icon: Clock3, tone: 'light' },
    { label: 'Confirmed Bookings', value: stats.confirmedBookings, delta: formatDelta(stats.deltas?.confirmed), icon: CheckCircle2, tone: 'light' },
    {
      label: 'Total Revenue',
      value: money(revenueAmount, currency),
      delta: formatDelta(stats.deltas?.revenue, '%'),
      icon: Coins,
      tone: 'dark',
      currencySwitch: true,
    },
  ];

  return (
    <div className="space-y-5 overflow-x-hidden">
      <section className="relative overflow-hidden rounded-[28px] bg-ink-950 text-white shadow-luxe">
        {hero && <img src={hero} alt="" className="absolute inset-0 h-full w-full object-cover" />}
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/35 to-black/10" />
        <div className="relative flex flex-wrap items-end justify-between gap-4 px-5 py-7 md:px-8 md:py-8">
          <div>
            <h1 className="font-display text-3xl md:text-5xl">Welcome back, {firstName}!</h1>
            <p className="mt-2 text-sm text-sand-100">Manage your website and grow your travel business.</p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full bg-white/90 px-4 py-2 text-sm text-ink-900">
            <CalendarDays size={16} />
            {today}
          </div>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {cards.map((card) => {
          const Icon = card.icon;
          const dark = card.tone === 'dark';
          const gold = card.tone === 'gold';
          return (
            <div
              key={card.label}
              className={`rounded-[22px] p-4 shadow-[0_16px_40px_rgba(20,14,10,0.08)] transition duration-200 hover:-translate-y-1 md:p-5 ${
                dark ? 'bg-[#171310] text-white' : gold ? 'bg-gold-500 text-ink-950' : 'bg-white text-ink-900'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className={`flex h-11 w-11 items-center justify-center rounded-2xl ${dark ? 'bg-white/10 text-gold-400' : gold ? 'bg-white/40' : 'bg-sand-100 text-gold-600'}`}>
                  <Icon size={18} />
                </span>
                <span className={`text-xs ${dark ? 'text-emerald-300' : 'text-emerald-700'}`}>{card.delta}</span>
              </div>
              <p className="mt-4 font-display text-2xl md:text-3xl">{card.value}</p>
              <p className={`mt-1 text-sm ${dark ? 'text-sand-200' : 'text-ink-700'}`}>{card.label}</p>
              {card.currencySwitch && (
                <div className="mt-3 flex gap-1">
                  {CURRENCIES.map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => changeCurrency(code)}
                      className={`rounded-full px-2.5 py-1 text-[11px] ${
                        currency === code ? 'bg-gold-500 text-ink-950' : 'bg-white/10 text-sand-100'
                      }`}
                    >
                      {code}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </section>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {[
          { label: 'Total Travelers', value: stats.totalTravelers || 0, icon: Users },
          { label: 'Active Groups', value: stats.activeGroups || 0, icon: Users },
          { label: 'Full Groups', value: stats.fullGroups || 0, icon: CheckCircle2 },
          { label: 'Available Seats', value: stats.availableSeats || 0, icon: CalendarCheck },
          { label: 'Upcoming Departures', value: stats.upcomingDepartures || 0, icon: CalendarDays },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <Link key={card.label} href="/admin/groups" className="rounded-[22px] bg-white p-4 shadow-[0_16px_40px_rgba(20,14,10,0.08)] transition hover:-translate-y-1 md:p-5">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sand-100 text-gold-600">
                <Icon size={18} />
              </span>
              <p className="mt-4 font-display text-2xl md:text-3xl">{card.value}</p>
              <p className="mt-1 text-sm text-ink-700">{card.label}</p>
            </Link>
          );
        })}
      </section>

      <section className="grid gap-5 xl:grid-cols-2">
        <div className="rounded-[24px] bg-white p-4 shadow-[0_16px_40px_rgba(20,14,10,0.06)] md:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-2xl">Bookings Column Chart</h2>
            <span className="rounded-full bg-sand-50 px-3 py-1 text-xs text-ink-700">Last 12 Months</span>
          </div>
          <div className="mt-4 h-56 md:h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthly}>
                <CartesianGrid stroke="#EFE4D4" strokeDasharray="3 3" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="bookings" fill="#C4A35A" radius={[10, 10, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="rounded-[24px] bg-white p-4 shadow-[0_16px_40px_rgba(20,14,10,0.06)] md:p-5">
          <h2 className="font-display text-2xl">Booking Status Doughnut</h2>
          <div className="mt-4 h-56 md:h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={stats.statusBreakdown || []} dataKey="value" nameKey="name" innerRadius={58} outerRadius={92} paddingAngle={4}>
                  {(stats.statusBreakdown || []).map((entry, index) => (
                    <Cell key={entry.name} fill={DOUGHNUT_COLORS[index % DOUGHNUT_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap justify-center gap-4 text-sm">
            {(stats.statusBreakdown || []).map((item, index) => (
              <span key={item.name} className="inline-flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: DOUGHNUT_COLORS[index % DOUGHNUT_COLORS.length] }} />
                {item.name}: {item.value}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-5 lg:grid-cols-2 xl:grid-cols-[1.15fr_1.15fr_0.8fr]">
        <div className="rounded-[24px] bg-white p-4 shadow-[0_16px_40px_rgba(20,14,10,0.06)] md:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-2xl">Revenue Overview</h2>
            <div className="flex gap-1">
              {CURRENCIES.map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => changeCurrency(code)}
                  className={`rounded-full px-2.5 py-1 text-[11px] ${currency === code ? 'bg-gold-500 text-ink-950' : 'bg-sand-50 text-ink-700'}`}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>
          <p className="mt-2 font-display text-3xl">{money(revenueAmount, currency)}</p>
          <div className="mt-4 h-52 md:h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthly}>
                <defs>
                  <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#C4A35A" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#C4A35A" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#EFE4D4" strokeDasharray="3 3" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Area type="monotone" dataKey="revenue" stroke="#C4A35A" fill="url(#revenueFill)" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-[24px] bg-white p-4 shadow-[0_16px_40px_rgba(20,14,10,0.06)] md:p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl">Recent Requests</h2>
            <Link href="/admin/requests" className="text-sm text-gold-600 transition hover:text-ink-900">
              View All
            </Link>
          </div>
          <div className="mt-4 space-y-3 md:hidden">
            {(stats.recentBookings || []).map((booking) => (
              <Link key={booking._id} href={`/admin/requests?id=${booking._id}`} className="block rounded-2xl border border-sand-100 p-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <GuestAvatar name={booking.customerName} photo={booking.customerPhoto} size={32} />
                    <span className="text-sm font-medium">{booking.customerName}</span>
                  </div>
                  <span className="text-xs capitalize text-ink-700">{booking.status}</span>
                </div>
                <p className="mt-2 text-xs text-ink-700">{booking.tourTitle}</p>
                <p className="text-xs text-ink-700">
                  {new Date(booking.travelDate).toLocaleDateString()} · {money(convertMoney(booking.totalPrice, booking.currency, currency, booking.tour?.prices), currency)}
                </p>
              </Link>
            ))}
          </div>
          <div className="mt-4 hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-ink-700">
                  <th className="py-2">Customer</th>
                  <th>Tour</th>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {(stats.recentBookings || []).map((booking) => (
                  <tr key={booking._id} className="border-t border-sand-100">
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        <GuestAvatar name={booking.customerName} photo={booking.customerPhoto} size={32} />
                        <span>{booking.customerName}</span>
                      </div>
                    </td>
                    <td>{booking.tourTitle}</td>
                    <td>{new Date(booking.travelDate).toLocaleDateString()}</td>
                    <td>
                      {money(convertMoney(booking.totalPrice, booking.currency, currency, booking.tour?.prices), currency)}
                    </td>
                    <td>
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs capitalize ${
                          booking.status === 'confirmed'
                            ? 'bg-emerald-50 text-emerald-700'
                            : booking.status === 'cancelled'
                              ? 'bg-red-50 text-red-600'
                              : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {booking.status}
                      </span>
                    </td>
                    <td>
                      <Link href={`/admin/requests?id=${booking._id}`} className="rounded-lg bg-ink-950 px-3 py-1.5 text-xs text-white transition hover:bg-gold-500 hover:text-ink-950">
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-[24px] bg-white p-4 shadow-[0_16px_40px_rgba(20,14,10,0.06)] md:p-5">
          <h2 className="font-display text-2xl">Quick Actions</h2>
          <div className="mt-4 space-y-3">
            <Link href="/admin/media" className="flex items-center gap-3 rounded-2xl bg-blue-600 px-4 py-3 text-sm text-white transition hover:-translate-y-0.5 hover:bg-blue-500">
              <ImageIcon size={16} /> Upload Photos
            </Link>
            <Link href="/admin/settings?part=homepage" className="flex items-center gap-3 rounded-2xl bg-indigo-500 px-4 py-3 text-sm text-white transition hover:-translate-y-0.5 hover:bg-indigo-400">
              <Pencil size={16} /> Edit Homepage
            </Link>
            <Link href="/admin/requests" className="flex items-center gap-3 rounded-2xl bg-emerald-600 px-4 py-3 text-sm text-white transition hover:-translate-y-0.5 hover:bg-emerald-500">
              <CalendarCheck size={16} /> Manage Requests
            </Link>
            <Link href="/admin/calendar" className="flex items-center gap-3 rounded-2xl bg-orange-500 px-4 py-3 text-sm text-white transition hover:-translate-y-0.5 hover:bg-orange-400">
              <CalendarDays size={16} /> Open Calendar
            </Link>
          </div>
        </div>
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.7fr_0.7fr]">
        <div className="rounded-[24px] bg-white p-4 shadow-[0_16px_40px_rgba(20,14,10,0.06)] md:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-2xl">Tours Management</h2>
            <Link href="/admin/tours/new" className="admin-btn-gold">
              <Plus size={16} /> Add New Tour
            </Link>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {(stats.dashboardTours || []).slice(0, 4).map((tour) => (
              <article key={tour._id} className="overflow-hidden rounded-[22px] border border-sand-100 bg-sand-50 transition hover:-translate-y-1 hover:shadow-lg">
                <div className="relative h-32">
                  {coverOf(tour) ? <img src={coverOf(tour)} alt="" className="h-full w-full object-cover" /> : <div className="h-full bg-sand-200" />}
                  {tour.featured && <span className="absolute right-2 top-2 rounded-full bg-gold-500 px-2 py-1 text-[10px] font-medium">Featured</span>}
                </div>
                <div className="p-3">
                  <h3 className="font-medium">{tour.title?.en}</h3>
                  <p className="mt-1 text-xs text-ink-700">
                    {tour.durationDays} Days · {tour.destinationName?.en || tour.destination?.name?.en || 'Morocco'}
                  </p>
                  <p className="mt-2 text-sm">From {money(tour.prices?.[currency], currency)}</p>
                  <div className="mt-3 flex gap-2">
                    <Link href={`/admin/tours/${tour._id}`} className="admin-btn flex-1 !px-3 !py-2 text-xs">
                      <Pencil size={13} /> Edit
                    </Link>
                    <button className="admin-btn-danger flex-1 !px-3 !py-2 text-xs" onClick={() => removeTour(tour._id)}>
                      <Trash2 size={13} /> Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="space-y-5">
          <div className="rounded-[24px] bg-white p-4 shadow-[0_16px_40px_rgba(20,14,10,0.06)] md:p-5">
            <h2 className="font-display text-2xl">Website Status</h2>
            <div className="mt-4 flex items-center gap-3">
              <span className={`flex h-10 w-10 items-center justify-center rounded-full ${online ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
                <CheckCircle2 size={18} />
              </span>
              <div>
                <p className="font-medium">{online ? 'Website Online' : 'Website Offline'}</p>
                <p className="text-xs text-ink-700">{online ? 'All systems are running smoothly' : 'API is not responding'}</p>
              </div>
            </div>
            <div className="mt-4 h-16">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthly}>
                  <Area type="monotone" dataKey="bookings" stroke="#1F7A4D" fill="#1F7A4D22" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="rounded-[24px] bg-white p-4 shadow-[0_16px_40px_rgba(20,14,10,0.06)] md:p-5">
            <h2 className="font-display text-2xl">Languages</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {[
                ['en', 'EN'],
                ['fr', 'FR'],
                ['de', 'DE'],
                ['ar', 'AR'],
              ].map(([code, label]) => (
                <span
                  key={code}
                  className={`rounded-xl px-3 py-2 text-sm ${stats.defaultLanguage === code ? 'bg-gold-500 text-ink-950' : 'bg-sand-50 text-ink-800'}`}
                >
                  {label}
                </span>
              ))}
            </div>
            <Link href="/admin/settings?part=languages" className="mt-4 inline-block text-sm text-gold-600 transition hover:text-ink-900">
              Manage Languages →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
