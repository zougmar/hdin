'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Area, AreaChart, ResponsiveContainer, Tooltip } from 'recharts';
import {
  AlertTriangle,
  Briefcase,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Coins,
  Download,
  Pencil,
  Plane,
  Plus,
  Users,
  X,
} from 'lucide-react';
import { api } from '@/lib/api';
import { useAlert } from '@/context/AlertContext';
import GuestAvatar from '@/components/admin/GuestAvatar';
import {
  WEEKDAYS,
  addDays,
  eventDot,
  eventOccursOn,
  eventTone,
  formatDay,
  formatMoney,
  monthMatrix,
  startOfDay,
  statusTone,
  toISODate,
  tourCover,
  weekDays,
} from '@/lib/calendar';

const VIEWS = ['month', 'week', 'day', 'agenda'];
const EMPTY_FORM = {
  source: 'booking',
  customerName: '',
  email: '',
  phone: '',
  tour: '',
  title: '',
  travelDate: '',
  returnDate: '',
  startTime: '08:00',
  travelers: 2,
  currency: 'EUR',
  deposit: 0,
  driver: '',
  vehicle: '',
  hotelName: '',
  campName: '',
  notes: '',
  internalNotes: '',
  status: 'pending',
  eventType: 'tour',
  destinationName: '',
};

function eventLabel(item) {
  const pax = item.travelers ? ` (${item.travelers} pax)` : '';
  return `${item.title}${pax}`;
}

export default function AdminCalendarPage() {
  const { confirm, notify } = useAlert();
  const [data, setData] = useState(null);
  const [cursor, setCursor] = useState(() => startOfDay(new Date()));
  const [view, setView] = useState('month');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [tourFilter, setTourFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [selected, setSelected] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [fleetOpen, setFleetOpen] = useState(false);
  const [driverName, setDriverName] = useState('');
  const [vehicleName, setVehicleName] = useState('');
  const [dragItem, setDragItem] = useState(null);
  const [currency, setCurrency] = useState('EUR');
  const [isDesktop, setIsDesktop] = useState(true);
  const [firstName, setFirstName] = useState('Admin');

  const load = async () => {
    const calendar = await api('/admin/calendar');
    setData(calendar);
    setSelected((current) => {
      if (!current) {
        if (typeof window !== 'undefined' && window.innerWidth < 1280) return null;
        return calendar.upcoming[0] || calendar.items[0] || null;
      }
      return calendar.items.find((item) => item.id === current.id && item.source === current.source) || current;
    });
  };

  useEffect(() => {
    const stored = localStorage.getItem('gdt_admin_currency');
    if (['EUR', 'USD', 'MAD'].includes(stored)) setCurrency(stored);
    try {
      const admin = JSON.parse(localStorage.getItem('aurelia_admin') || '{}');
      if (admin?.name) setFirstName(admin.name.split(' ')[0]);
    } catch {
      setFirstName('Admin');
    }
    load().catch((error) => notify({ type: 'error', title: 'Calendar unavailable', message: error.message }));
    const timer = window.setInterval(() => load().catch(() => {}), 30000);
    const onResize = () => {
      setIsDesktop(window.innerWidth >= 1280);
      if (window.innerWidth < 768) setView((current) => (current === 'month' ? 'agenda' : current));
    };
    onResize();
    window.addEventListener('resize', onResize);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const items = useMemo(() => {
    const list = data?.items || [];
    const q = query.trim().toLowerCase();
    return list.filter((item) => {
      if (status !== 'all' && item.status !== status) return false;
      if (tourFilter !== 'all' && item.tourId !== tourFilter) return false;
      if (typeFilter !== 'all' && item.eventType !== typeFilter) return false;
      if (!q) return true;
      return `${item.title} ${item.customerName} ${item.email} ${item.phone} ${item.destinationName}`.toLowerCase().includes(q);
    });
  }, [data, query, status, tourFilter, typeFilter]);

  const monthDays = useMemo(() => monthMatrix(cursor), [cursor]);
  const currentWeek = useMemo(() => weekDays(cursor), [cursor]);
  const agendaItems = useMemo(
    () => [...items].sort((a, b) => `${a.start}${a.startTime}`.localeCompare(`${b.start}${b.startTime}`)),
    [items]
  );

  const openCreate = (date) => {
    setEditing(null);
    setForm({ ...EMPTY_FORM, travelDate: date ? toISODate(date) : toISODate(new Date()), returnDate: date ? toISODate(date) : '' });
    setFormOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({
      source: item.source,
      customerName: item.customerName || '',
      email: item.email || '',
      phone: item.phone || '',
      tour: item.tourId || '',
      title: item.title || '',
      travelDate: item.start,
      returnDate: item.end,
      startTime: item.startTime || '08:00',
      travelers: item.travelers || 1,
      currency: item.currency || 'EUR',
      deposit: item.deposit || 0,
      driver: item.driver?.id || '',
      vehicle: item.vehicle?.id || '',
      hotelName: item.hotelName || '',
      campName: item.campName || '',
      notes: item.notes || '',
      internalNotes: item.internalNotes || '',
      status: item.status,
      eventType: item.eventType || 'tour',
      destinationName: item.destinationName || '',
    });
    setFormOpen(true);
  };

  const saveForm = async (event) => {
    event.preventDefault();
    try {
      if (form.source === 'event') {
        const payload = {
          title: form.title || form.customerName || 'Private event',
          eventType: form.eventType,
          startDate: form.travelDate,
          endDate: form.returnDate || form.travelDate,
          startTime: form.startTime,
          customerName: form.customerName,
          email: form.email,
          phone: form.phone,
          destinationName: form.destinationName,
          travelers: Number(form.travelers || 1),
          driver: form.driver || undefined,
          vehicle: form.vehicle || undefined,
          hotelName: form.hotelName,
          campName: form.campName,
          notes: form.notes,
          internalNotes: form.internalNotes,
          status: form.status,
        };
        if (editing) await api(`/admin/calendar/events/${editing.id}`, { method: 'PUT', body: payload });
        else await api('/admin/calendar/events', { method: 'POST', body: payload });
      } else {
        const payload = {
          ...form,
          travelers: Number(form.travelers || 1),
          deposit: Number(form.deposit || 0),
          driver: form.driver || undefined,
          vehicle: form.vehicle || undefined,
        };
        if (editing) await api(`/admin/calendar/bookings/${editing.id}`, { method: 'PUT', body: payload });
        else await api('/admin/calendar/bookings', { method: 'POST', body: payload });
      }
      setFormOpen(false);
      await load();
      window.dispatchEvent(new Event('admin-updated'));
      notify({ type: 'success', title: 'Saved', message: 'The calendar was updated.' });
    } catch (error) {
      notify({ type: 'error', title: 'Could not save', message: error.message });
    }
  };

  const cancelItem = async (item) => {
    const ok = await confirm({
      title: 'Cancel booking',
      message: `Cancel ${item.title} for ${item.customerName || 'this event'}?`,
      confirmLabel: 'Cancel booking',
      tone: 'warning',
    });
    if (!ok) return;
    try {
      if (item.source === 'event') {
        await api(`/admin/calendar/events/${item.id}`, { method: 'PUT', body: { status: 'cancelled' } });
      } else {
        await api(`/admin/bookings/${item.id}`, { method: 'PATCH', body: { status: 'cancelled' } });
      }
      await load();
      notify({ type: 'success', title: 'Cancelled', message: 'The reservation was cancelled.' });
    } catch (error) {
      notify({ type: 'error', title: 'Could not cancel', message: error.message });
    }
  };

  const confirmItem = async (item) => {
    try {
      if (item.source === 'event') {
        await api(`/admin/calendar/events/${item.id}`, { method: 'PUT', body: { status: 'confirmed' } });
      } else {
        await api(`/admin/bookings/${item.id}`, { method: 'PATCH', body: { status: 'confirmed' } });
      }
      await load();
      notify({ type: 'success', title: 'Confirmed', message: 'The reservation is confirmed.' });
    } catch (error) {
      notify({ type: 'error', title: 'Could not confirm', message: error.message });
    }
  };

  const dropOnDay = async (day) => {
    if (!dragItem) return;
    const nextStart = toISODate(day);
    if (nextStart === dragItem.start) {
      setDragItem(null);
      return;
    }
    const ok = await confirm({
      title: 'Reschedule booking',
      message: `Move ${dragItem.title} to ${formatDay(nextStart)}?`,
      confirmLabel: 'Reschedule',
    });
    if (!ok) {
      setDragItem(null);
      return;
    }
    try {
      const result = await api(`/admin/calendar/${dragItem.id}/reschedule`, {
        method: 'PATCH',
        body: { source: dragItem.source, start: nextStart },
      });
      await load();
      if (result.conflicts?.length) {
        notify({
          type: 'warning',
          title: 'Rescheduled with conflicts',
          message: result.conflicts[0].message,
        });
      } else {
        notify({ type: 'success', title: 'Rescheduled', message: `${dragItem.title} now starts on ${formatDay(nextStart)}.` });
      }
    } catch (error) {
      notify({ type: 'error', title: 'Could not reschedule', message: error.message });
    } finally {
      setDragItem(null);
    }
  };

  const exportCalendar = () => {
    const rows = [['Title', 'Customer', 'Start', 'End', 'Status', 'Travelers', 'Total']];
    items.forEach((item) => {
      rows.push([item.title, item.customerName, item.start, item.end, item.status, item.travelers, item.totalPrice]);
    });
    const csv = rows.map((row) => row.map((value) => `"${String(value ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'golden-desert-calendar.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const addDriver = async () => {
    if (!driverName.trim()) return;
    await api('/admin/drivers', { method: 'POST', body: { name: driverName.trim() } });
    setDriverName('');
    await load();
  };

  const addVehicle = async () => {
    if (!vehicleName.trim()) return;
    await api('/admin/vehicles', { method: 'POST', body: { name: vehicleName.trim() } });
    setVehicleName('');
    await load();
  };

  if (!data) return <p>Loading calendar…</p>;

  const stats = data.stats || {};
  const spark = (data.monthly || []).map((row) => ({
    ...row,
    revenue: row.revenueByCurrency?.[currency] ?? row.revenue ?? 0,
  }));
  const revenueValue = stats.revenueByCurrency?.[currency] ?? stats.revenue ?? 0;
  const outstandingValue = stats.outstandingByCurrency?.[currency] ?? stats.outstanding ?? 0;
  const hero = data.heroImage?.url;
  const sparkValues = (data.monthly || []).map((row) => row.bookings || 0);
  const kpiCards = [
    { label: 'Total Bookings', value: stats.totalBookings || 0, icon: Briefcase, tone: 'bg-[#171310] text-white', spark: '#C4A35A' },
    { label: 'Confirmed', value: stats.confirmed || 0, icon: CheckCircle2, tone: 'bg-emerald-500 text-white', spark: '#ECFDF5' },
    { label: 'Pending', value: stats.pendingReservations || 0, icon: Clock3, tone: 'bg-amber-400 text-[#140E0A]', spark: '#78350F' },
    { label: 'Departures', value: stats.upcomingDepartures || 0, icon: Plane, tone: 'bg-sky-500 text-white', spark: '#E0F2FE' },
    {
      label: 'Total Revenue',
      value: formatMoney(revenueValue, currency),
      icon: Coins,
      tone: 'bg-violet-600 text-white',
      spark: '#EDE9FE',
      currencySwitch: true,
    },
  ];
  const heading =
    view === 'day'
      ? cursor.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
      : view === 'week'
        ? `${formatDay(currentWeek[0])} – ${formatDay(currentWeek[6])}`
        : `${cursor.toLocaleString('en', { month: 'long' })} ${cursor.getFullYear()}`;

  const renderEventChip = (item) => (
    <button
      key={`${item.source}-${item.id}`}
      draggable
      onDragStart={() => setDragItem(item)}
      onClick={(event) => {
        event.stopPropagation();
        setSelected(item);
      }}
      className={`mb-1 flex w-full items-center gap-1 truncate rounded-md px-1.5 py-0.5 text-left text-[10px] font-medium ${eventTone(item)} ${
        item.conflicts?.length ? 'ring-1 ring-terracotta-500' : ''
      }`}
      title={item.conflicts?.[0]?.message || eventLabel(item)}
    >
      <i className={`h-1.5 w-1.5 shrink-0 rounded-full ${eventDot(item)}`} />
      <span className="truncate">{eventLabel(item)}</span>
    </button>
  );

  return (
    <div className="space-y-5 overflow-x-hidden">
      <section className="relative overflow-hidden rounded-[28px] bg-ink-950 text-white shadow-luxe">
        {hero && <img src={hero} alt="" className="absolute inset-0 h-full w-full object-cover" />}
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-black/15" />
        <div className="relative px-5 py-7 md:px-8 md:py-9">
          <h1 className="font-display text-3xl md:text-5xl">Welcome back, {firstName}! 👋</h1>
          <p className="mt-2 text-sm text-sand-100">Manage your tours and bookings with ease</p>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className={`rounded-[22px] p-4 shadow-[0_16px_40px_rgba(20,14,10,0.08)] ${card.tone}`}>
              <div className="flex items-start justify-between gap-2">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/15">
                  <Icon size={18} />
                </span>
                <MiniSpark values={sparkValues} color={card.spark} />
              </div>
              <p className="mt-4 font-display text-2xl md:text-3xl">{card.value}</p>
              <p className="mt-1 text-sm opacity-90">{card.label}</p>
              {card.currencySwitch && (
                <div className="mt-3 flex gap-1">
                  {['EUR', 'USD', 'MAD'].map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => {
                        setCurrency(code);
                        localStorage.setItem('gdt_admin_currency', code);
                      }}
                      className={`rounded-full px-2.5 py-1 text-[11px] ${
                        currency === code ? 'bg-white text-violet-700' : 'bg-white/15 text-white'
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

      {data.conflicts?.length > 0 && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <AlertTriangle size={16} className="mt-0.5 shrink-0" />
          <p>
            {data.conflicts.length} booking{data.conflicts.length > 1 ? 's have' : ' has'} overlapping dates or resource conflicts.
            Open an event to review the details.
          </p>
        </div>
      )}

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <section className="min-w-0 rounded-[24px] bg-white p-4 shadow-[0_16px_40px_rgba(20,14,10,0.06)] md:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="mt-1 flex h-10 w-10 items-center justify-center rounded-2xl bg-sand-50 text-gold-600">
                <CalendarDays size={18} />
              </span>
              <div>
                <h2 className="font-display text-2xl">Booking Calendar</h2>
                <p className="text-sm text-ink-700">View and manage all bookings and events</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {VIEWS.map((item) => (
                <button
                  key={item}
                  onClick={() => setView(item)}
                  className={`rounded-full px-3 py-1.5 text-xs capitalize ${view === item ? 'bg-gold-500 text-ink-950' : 'bg-sand-50 text-ink-700'}`}
                >
                  {item}
                </button>
              ))}
              <button className="inline-flex items-center gap-1 rounded-full bg-sand-50 px-3 py-1.5 text-xs" onClick={() => setCursor(startOfDay(new Date()))}>
                <CalendarDays size={13} /> Today
              </button>
              <button
                className="rounded-full p-2 hover:bg-sand-50"
                onClick={() =>
                  setCursor(
                    view === 'month'
                      ? new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1)
                      : addDays(cursor, view === 'week' ? -7 : -1)
                  )
                }
              >
                <ChevronLeft size={16} />
              </button>
              <button
                className="rounded-full p-2 hover:bg-sand-50"
                onClick={() =>
                  setCursor(
                    view === 'month'
                      ? new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1)
                      : addDays(cursor, view === 'week' ? 7 : 1)
                  )
                }
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-display text-3xl">{heading}</h3>
            <div className="flex flex-wrap gap-3 text-[11px] text-ink-700">
              <span className="inline-flex items-center gap-1"><i className="h-2 w-2 rounded-full bg-emerald-500" /> Confirmed</span>
              <span className="inline-flex items-center gap-1"><i className="h-2 w-2 rounded-full bg-amber-400" /> Pending</span>
              <span className="inline-flex items-center gap-1"><i className="h-2 w-2 rounded-full bg-sky-500" /> Departure</span>
              <span className="inline-flex items-center gap-1"><i className="h-2 w-2 rounded-full bg-violet-500" /> Arrival</span>
              <span className="inline-flex items-center gap-1"><i className="h-2 w-2 rounded-full bg-red-500" /> Cancelled</span>
            </div>
          </div>

          {view === 'month' && (
            <div className="mt-4 overflow-hidden rounded-2xl border border-sand-100">
              <div className="grid grid-cols-7 bg-sand-50 text-center text-[10px] uppercase tracking-wide text-ink-700 md:text-[11px]">
                {WEEKDAYS.map((day) => (
                  <div key={day} className="px-1 py-2">
                    {day}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7">
                {monthDays.map((day) => {
                  const inMonth = day.getMonth() === cursor.getMonth();
                  const isToday = toISODate(day) === toISODate(new Date());
                  const dayItems = items.filter((item) => eventOccursOn(item, day));
                  const tones = [...new Set(dayItems.map((item) => eventDot(item)))];
                  return (
                    <div
                      key={toISODate(day)}
                      onDragOver={(event) => event.preventDefault()}
                      onDrop={() => dropOnDay(day)}
                      onClick={() => openCreate(day)}
                      className={`min-h-[78px] border-t border-r border-sand-100 p-1 md:min-h-[96px] md:p-1.5 ${inMonth ? 'bg-white' : 'bg-sand-50/60 text-sand-400'} ${
                        isToday ? 'ring-2 ring-inset ring-gold-500' : ''
                      }`}
                    >
                      <div className={`mb-1 text-xs ${isToday ? 'inline-flex h-6 w-6 items-center justify-center rounded-full bg-gold-500 text-ink-950' : ''}`}>
                        {day.getDate()}
                      </div>
                      {tones.length > 0 && (
                        <div className="mb-1 flex gap-0.5">
                          {tones.map((tone) => (
                            <i key={tone} className={`h-1.5 min-h-[6px] flex-1 rounded-full ${tone}`} />
                          ))}
                        </div>
                      )}
                      <div className="hidden md:block">
                        {dayItems.slice(0, 3).map(renderEventChip)}
                        {dayItems.length > 3 && <p className="text-[10px] text-ink-700">+{dayItems.length - 3} more</p>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {view === 'week' && (
            <div className="mt-4 grid gap-2 md:grid-cols-7">
              {currentWeek.map((day) => (
                <div
                  key={toISODate(day)}
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={() => dropOnDay(day)}
                  className="min-h-[220px] rounded-2xl border border-sand-100 p-2"
                >
                  <p className="mb-2 text-xs font-medium">
                    {WEEKDAYS[(day.getDay() + 6) % 7]} {day.getDate()}
                  </p>
                  {items.filter((item) => eventOccursOn(item, day)).length > 0 && (
                    <div className="mb-2 flex gap-0.5">
                      {[...new Set(items.filter((item) => eventOccursOn(item, day)).map((item) => eventDot(item)))].map((tone) => (
                        <i key={tone} className={`h-1 flex-1 rounded-full ${tone}`} />
                      ))}
                    </div>
                  )}
                  {items.filter((item) => eventOccursOn(item, day)).map(renderEventChip)}
                </div>
              ))}
            </div>
          )}

          {view === 'day' && (
            <div className="mt-4 space-y-2">
              {items.filter((item) => eventOccursOn(item, cursor)).length ? (
                items
                  .filter((item) => eventOccursOn(item, cursor))
                  .map((item) => (
                    <button key={`${item.source}-${item.id}`} onClick={() => setSelected(item)} className="flex w-full items-center justify-between rounded-2xl border border-sand-100 px-4 py-3 text-left">
                      <span>
                        <span className="block font-medium">{item.title}</span>
                        <span className="text-xs text-ink-700">
                          {item.startTime} · {item.customerName || 'Private event'}
                        </span>
                      </span>
                      <span className={`rounded-full px-2 py-1 text-xs capitalize ${statusTone(item.status)}`}>{item.status}</span>
                    </button>
                  ))
              ) : (
                <p className="text-sm text-ink-700">No bookings on this day.</p>
              )}
            </div>
          )}

          {view === 'agenda' && (
            <div className="mt-4 space-y-2">
              {agendaItems.length ? (
                agendaItems.map((item) => (
                  <button
                    key={`${item.source}-${item.id}`}
                    onClick={() => setSelected(item)}
                    className="flex w-full items-center justify-between rounded-2xl border border-sand-100 px-4 py-3 text-left"
                  >
                    <span>
                      <span className="block font-medium">{item.title}</span>
                      <span className="text-xs text-ink-700">
                        {formatDay(item.start)} · {item.customerName || 'Private event'} · {item.travelers} travelers
                      </span>
                    </span>
                    <span className={`rounded-full px-2 py-1 text-xs capitalize ${statusTone(item.status)}`}>{item.status}</span>
                  </button>
                ))
              ) : (
                <p className="text-sm text-ink-700">No bookings match these filters.</p>
              )}
            </div>
          )}
        </section>

        <aside className="space-y-4">
          <section className="rounded-[24px] bg-white p-4 shadow-[0_16px_40px_rgba(20,14,10,0.06)]">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-2xl">Upcoming Tours</h2>
              <Link href="/admin/requests" className="text-xs text-gold-600">
                View All
              </Link>
            </div>
            <div className="space-y-3">
              {(data.upcoming || []).slice(0, 4).map((item) => {
                const tour = (data.tours || []).find((entry) => entry._id === item.tourId);
                return (
                  <button key={`${item.source}-${item.id}`} onClick={() => setSelected(item)} className="flex w-full gap-3 rounded-2xl p-1 text-left hover:bg-sand-50">
                    <div className="h-14 w-16 overflow-hidden rounded-xl bg-sand-100">
                      {tourCover(tour) ? <img src={tourCover(tour)} alt="" className="h-full w-full object-cover" /> : null}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{item.title}</p>
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-ink-700">
                        <CalendarDays size={12} /> {formatDay(item.start)}
                      </p>
                      <p className="flex items-center gap-1 text-xs text-ink-700">
                        <Users size={12} /> {item.travelers} Travelers
                      </p>
                    </div>
                    <span className={`h-fit rounded-full px-2 py-1 text-[10px] capitalize ${statusTone(item.status)}`}>{item.status}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {selected ? (
            <section className="hidden rounded-[24px] bg-white p-4 shadow-[0_16px_40px_rgba(20,14,10,0.06)] xl:block">
              <BookingDetails
                item={selected}
                tours={data.tours}
                currency={currency}
                onEdit={() => openEdit(selected)}
                onCancel={() => cancelItem(selected)}
                onConfirm={() => confirmItem(selected)}
              />
            </section>
          ) : (
            <section className="hidden rounded-[24px] bg-white p-4 shadow-[0_16px_40px_rgba(20,14,10,0.06)] xl:block">
              <h2 className="font-display text-2xl">Booking Details</h2>
              <p className="mt-2 text-sm text-ink-700">Select a booking on the calendar to see guest, dates, and payment details.</p>
            </section>
          )}
        </aside>
      </div>

      <section className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-[24px] bg-white p-5 shadow-[0_16px_40px_rgba(20,14,10,0.06)]">
          <h2 className="font-display text-2xl">Quick Actions</h2>
          <p className="text-sm text-ink-700">Manage your bookings quickly</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/admin/tours/new" className="admin-btn-gold">
              <Plus size={16} /> Add New Tour
            </Link>
            <button className="admin-btn" onClick={() => openCreate()}>
              <Plus size={16} /> New Booking
            </button>
            <button className="admin-btn" onClick={exportCalendar}>
              <Download size={16} /> Export Calendar
            </button>
          </div>
        </div>
        <div className="rounded-[24px] bg-white p-5 shadow-[0_16px_40px_rgba(20,14,10,0.06)]">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-2xl">Revenue Overview</h2>
              <p className="text-sm text-ink-700">Last 12 months</p>
            </div>
            <div className="text-right">
              <div className="mb-2 flex justify-end gap-1">
                {['EUR', 'USD', 'MAD'].map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => {
                      setCurrency(code);
                      localStorage.setItem('gdt_admin_currency', code);
                    }}
                    className={`rounded-full px-2 py-0.5 text-[10px] ${currency === code ? 'bg-gold-500 text-ink-950' : 'bg-sand-50 text-ink-700'}`}
                  >
                    {code}
                  </button>
                ))}
              </div>
              <p className="font-display text-2xl">{formatMoney(revenueValue, currency)}</p>
              <p className="text-xs text-ink-700">Outstanding {formatMoney(outstandingValue, currency)}</p>
            </div>
          </div>
          <div className="mt-3 h-28">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={spark}>
                <Tooltip />
                <Area type="monotone" dataKey="revenue" stroke="#C4A35A" fill="#F4EBDD" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {selected && !isDesktop && (
        <div className="fixed inset-x-0 bottom-0 z-40 max-h-[78vh] overflow-y-auto rounded-t-[28px] bg-white p-4 shadow-luxe xl:hidden">
          <div className="mb-3 flex justify-end">
            <button onClick={() => setSelected(null)} aria-label="Close details">
              <X size={18} />
            </button>
          </div>
          <BookingDetails
            item={selected}
            tours={data.tours}
            currency={currency}
            onEdit={() => openEdit(selected)}
            onCancel={() => cancelItem(selected)}
            onConfirm={() => confirmItem(selected)}
          />
        </div>
      )}

      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 md:items-center md:p-6">
          <form onSubmit={saveForm} className="max-h-[92vh] w-full overflow-y-auto rounded-t-[28px] bg-white p-5 md:max-w-2xl md:rounded-[28px]">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-3xl">{editing ? 'Edit booking' : 'New booking'}</h2>
              <button type="button" onClick={() => setFormOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <select className="input-luxe" value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })}>
                <option value="booking">Customer booking</option>
                <option value="event">Operational event</option>
              </select>
              <select className="input-luxe" value={form.eventType} onChange={(e) => setForm({ ...form, eventType: e.target.value })}>
                <option value="tour">Tour</option>
                <option value="departure">Departure</option>
                <option value="arrival">Arrival</option>
                <option value="pickup">Pickup</option>
                <option value="private">Private</option>
              </select>
              {form.source === 'event' ? (
                <input className="input-luxe md:col-span-2" placeholder="Event title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
              ) : (
                <select className="input-luxe md:col-span-2" value={form.tour} onChange={(e) => setForm({ ...form, tour: e.target.value })} required>
                  <option value="">Select tour</option>
                  {(data.tours || []).map((tour) => (
                    <option key={tour._id} value={tour._id}>
                      {tour.title?.en}
                    </option>
                  ))}
                </select>
              )}
              <input className="input-luxe" placeholder="Customer name" value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} required={form.source === 'booking'} />
              <input className="input-luxe" placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required={form.source === 'booking'} />
              <input className="input-luxe md:col-span-2" type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required={form.source === 'booking'} />
              <input className="input-luxe" type="date" value={form.travelDate} onChange={(e) => setForm({ ...form, travelDate: e.target.value })} required />
              <input className="input-luxe" type="date" value={form.returnDate} onChange={(e) => setForm({ ...form, returnDate: e.target.value })} />
              <input className="input-luxe" type="time" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} />
              <input className="input-luxe" type="number" min="1" value={form.travelers} onChange={(e) => setForm({ ...form, travelers: e.target.value })} />
              <input className="input-luxe" type="number" min="0" placeholder="Deposit" value={form.deposit} onChange={(e) => setForm({ ...form, deposit: e.target.value })} />
              <select className="input-luxe" value={form.driver} onChange={(e) => setForm({ ...form, driver: e.target.value })}>
                <option value="">Assign driver</option>
                {(data.drivers || []).map((driver) => (
                  <option key={driver._id} value={driver._id}>
                    {driver.name}
                  </option>
                ))}
              </select>
              <select className="input-luxe" value={form.vehicle} onChange={(e) => setForm({ ...form, vehicle: e.target.value })}>
                <option value="">Assign vehicle</option>
                {(data.vehicles || []).map((vehicle) => (
                  <option key={vehicle._id} value={vehicle._id}>
                    {vehicle.name}
                  </option>
                ))}
              </select>
              <input className="input-luxe" placeholder="Hotel reservation" value={form.hotelName} onChange={(e) => setForm({ ...form, hotelName: e.target.value })} />
              <input className="input-luxe" placeholder="Camp reservation" value={form.campName} onChange={(e) => setForm({ ...form, campName: e.target.value })} />
              <select className="input-luxe" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="cancelled">Cancelled</option>
              </select>
              <input className="input-luxe" placeholder="Destination" value={form.destinationName} onChange={(e) => setForm({ ...form, destinationName: e.target.value })} />
              <textarea className="input-luxe md:col-span-2" placeholder="Guest notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
              <textarea className="input-luxe md:col-span-2" placeholder="Internal notes" value={form.internalNotes} onChange={(e) => setForm({ ...form, internalNotes: e.target.value })} />
            </div>
            <button className="admin-btn mt-4" type="submit">
              Save
            </button>
          </form>
        </div>
      )}

      {fleetOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-[28px] bg-white p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-3xl">Drivers & Vehicles</h2>
              <button onClick={() => setFleetOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <p className="mb-2 text-sm font-medium">Drivers</p>
                {(data.drivers || []).map((driver) => (
                  <p key={driver._id} className="text-sm text-ink-700">
                    {driver.name}
                  </p>
                ))}
                <div className="mt-2 flex gap-2">
                  <input className="input-luxe" value={driverName} onChange={(e) => setDriverName(e.target.value)} placeholder="New driver" />
                  <button type="button" className="admin-btn" onClick={() => addDriver().catch(() => {})}>
                    Add
                  </button>
                </div>
              </div>
              <div>
                <p className="mb-2 text-sm font-medium">Vehicles</p>
                {(data.vehicles || []).map((vehicle) => (
                  <p key={vehicle._id} className="text-sm text-ink-700">
                    {vehicle.name}
                  </p>
                ))}
                <div className="mt-2 flex gap-2">
                  <input className="input-luxe" value={vehicleName} onChange={(e) => setVehicleName(e.target.value)} placeholder="New vehicle" />
                  <button type="button" className="admin-btn" onClick={() => addVehicle().catch(() => {})}>
                    Add
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function MiniSpark({ values, color }) {
  const series = values.length ? values : [0, 0, 0, 0];
  const max = Math.max(...series, 1);
  const points = series
    .map((value, index) => `${(index / Math.max(series.length - 1, 1)) * 72},${22 - (value / max) * 16}`)
    .join(' ');
  return (
    <svg viewBox="0 0 72 24" className="h-6 w-[72px] opacity-90" aria-hidden="true">
      <polyline fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" points={points} />
    </svg>
  );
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

function BookingDetails({ item, tours, currency, onEdit, onCancel, onConfirm }) {
  const tour = (tours || []).find((entry) => entry._id === item.tourId);
  const displayCurrency = currency || item.currency || 'EUR';
  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-display text-2xl">Booking Details</h2>
        <span className="text-xs text-gold-600">#{String(item.id).slice(-6).toUpperCase()}</span>
      </div>
      <div className="mb-3 h-28 overflow-hidden rounded-2xl bg-sand-100">
        {tourCover(tour) ? <img src={tourCover(tour)} alt="" className="h-full w-full object-cover" /> : null}
      </div>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-medium">{item.title}</p>
          <p className="text-xs text-ink-700">{item.destinationName || 'Morocco'}</p>
        </div>
        <span className={`rounded-full px-2 py-1 text-xs capitalize ${statusTone(item.status)}`}>{item.status}</span>
      </div>
      <div className="mt-3 space-y-1.5 text-sm text-ink-700">
        <p className="flex items-center gap-2">
          <GuestAvatar name={item.customerName} photo={item.customerPhoto} size={28} />
          Customer: {item.customerName || 'Private event'}
        </p>
        <p>Phone: {item.phone || 'No phone'}</p>
        <p className="flex items-center gap-2">
          <Users size={14} /> Travelers: {item.travelers} People
        </p>
        <p className="flex items-center gap-2">
          <CalendarDays size={14} /> {formatDay(item.start)} → {formatDay(item.end)}
        </p>
        <p>Driver: {item.driver?.name || 'Unassigned'}</p>
        <p>Vehicle: {item.vehicle?.name || 'Unassigned'}</p>
        <p>Hotel: {item.hotelName || 'Not reserved'}</p>
        <p>Camp: {item.campName || 'Not reserved'}</p>
        <p>Total Price: {formatMoney(convertMoney(item.totalPrice, item.currency, displayCurrency, tour?.prices), displayCurrency)}</p>
        <p>Deposit: {formatMoney(convertMoney(item.deposit, item.currency, displayCurrency, tour?.prices), displayCurrency)}</p>
        <p>Remaining: {formatMoney(convertMoney(item.remaining, item.currency, displayCurrency, tour?.prices), displayCurrency)}</p>
        {item.notes && <p>Guest notes: {item.notes}</p>}
        {item.internalNotes && <p>Internal notes: {item.internalNotes}</p>}
        {item.conflicts?.length > 0 && (
          <div className="rounded-xl bg-amber-50 p-2 text-xs text-amber-900">
            {item.conflicts.map((conflict) => (
              <p key={`${conflict.type}-${conflict.withId}`}>{conflict.message}</p>
            ))}
          </div>
        )}
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2">
        {item.status !== 'confirmed' && item.status !== 'cancelled' && (
          <button className="admin-btn-success col-span-3" onClick={onConfirm}>
            Confirm
          </button>
        )}
        <Link href={item.source === 'booking' ? `/admin/requests?id=${item.id}` : '/admin/calendar'} className="admin-btn">
          View Details
        </Link>
        <button className="admin-btn-gold" onClick={onEdit}>
          <Pencil size={14} /> Edit
        </button>
        <button className="admin-btn-danger" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </div>
  );
}
