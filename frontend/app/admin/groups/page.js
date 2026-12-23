'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Plus, Users } from 'lucide-react';
import { api } from '@/lib/api';
import { toInputDate } from '@/lib/dates';
import { useAlert } from '@/context/AlertContext';

const STATUSES = [
  { id: 'planning', label: 'Planning' },
  { id: 'open', label: 'Open for booking' },
  { id: 'full', label: 'Full' },
  { id: 'confirmed', label: 'Confirmed' },
  { id: 'in_progress', label: 'In progress' },
  { id: 'completed', label: 'Completed' },
  { id: 'cancelled', label: 'Cancelled' },
];

const EMPTY = {
  name: '',
  tour: '',
  departureDate: '',
  returnDate: '',
  maxCapacity: 8,
  guide: '',
  meetingPoint: '',
  status: 'planning',
  notes: '',
};

function statusLabel(status) {
  return STATUSES.find((item) => item.id === status)?.label || status;
}

function statusClass(status) {
  if (status === 'confirmed' || status === 'completed') return 'bg-emerald-50 text-emerald-700';
  if (status === 'cancelled') return 'bg-red-50 text-red-600';
  if (status === 'full') return 'bg-violet-50 text-violet-700';
  if (status === 'in_progress') return 'bg-sky-50 text-sky-700';
  if (status === 'open') return 'bg-amber-50 text-amber-700';
  return 'bg-sand-50 text-ink-700';
}

export default function AdminGroupsPage() {
  const { confirm, notify } = useAlert();
  const [groups, setGroups] = useState([]);
  const [tours, setTours] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [filter, setFilter] = useState('all');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);

  const load = async () => {
    const [groupRows, tourRows, driverRows] = await Promise.all([
      api('/admin/groups'),
      api('/admin/tours'),
      api('/admin/drivers'),
    ]);
    setGroups(groupRows);
    setTours(tourRows);
    setDrivers(driverRows);
  };

  useEffect(() => {
    load().catch((error) => notify({ type: 'error', title: 'Groups unavailable', message: error.message }));
  }, []);

  const visible = useMemo(
    () => groups.filter((group) => filter === 'all' || group.status === filter),
    [groups, filter]
  );

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY);
    setFormOpen(true);
  };

  const openEdit = (group) => {
    setEditing(group);
    setForm({
      name: group.name || '',
      tour: group.tour?._id || group.tour || '',
      departureDate: toInputDate(group.departureDate),
      returnDate: toInputDate(group.returnDate),
      maxCapacity: group.maxCapacity || 8,
      guide: group.guide?._id || group.guide || '',
      meetingPoint: group.meetingPoint || '',
      status: group.status || 'planning',
      notes: group.notes || '',
    });
    setFormOpen(true);
  };

  const saveGroup = async (event) => {
    event.preventDefault();
    try {
      const payload = { ...form, maxCapacity: Number(form.maxCapacity), guide: form.guide || undefined };
      if (editing) await api(`/admin/groups/${editing._id}`, { method: 'PUT', body: payload });
      else await api('/admin/groups', { method: 'POST', body: payload });
      setFormOpen(false);
      await load();
      notify({ type: 'success', title: editing ? 'Group updated' : 'Group created', message: 'Travel group details were saved.' });
    } catch (error) {
      notify({ type: 'error', title: 'Could not save group', message: error.message });
    }
  };

  const removeGroup = async (group) => {
    const ok = await confirm({
      title: 'Delete group',
      message: `Delete ${group.name}? Assigned bookings will stay in Requests and become unassigned.`,
      confirmLabel: 'Delete',
      cancelLabel: 'Cancel',
      tone: 'warning',
    });
    if (!ok) return;
    try {
      await api(`/admin/groups/${group._id}`, { method: 'DELETE' });
      await load();
      notify({ type: 'success', title: 'Group deleted', message: 'The travel group was removed.' });
    } catch (error) {
      notify({ type: 'error', title: 'Could not delete group', message: error.message });
    }
  };

  return (
    <div className="space-y-6 overflow-x-hidden">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-gold-600">Operations</p>
          <h1 className="mt-1 font-display text-4xl">Group Management</h1>
          <p className="mt-2 text-sm text-ink-700">Create departures, assign approved bookings, and track available seats.</p>
        </div>
        <button className="admin-btn-gold" type="button" onClick={openCreate}>
          <Plus size={16} /> New group
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setFilter('all')}
          className={`rounded-full px-4 py-2 text-sm ${filter === 'all' ? 'bg-gold-500 text-ink-950' : 'bg-white text-ink-800'}`}
        >
          All
        </button>
        {STATUSES.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setFilter(item.id)}
            className={`rounded-full px-4 py-2 text-sm ${filter === item.id ? 'bg-gold-500 text-ink-950' : 'bg-white text-ink-800'}`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {visible.map((group) => (
          <article key={group._id} className="rounded-[24px] bg-white p-5 shadow-[0_16px_40px_rgba(20,14,10,0.06)]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.16em] text-gold-600">{group.groupCode}</p>
                <h2 className="mt-1 font-display text-2xl">{group.name}</h2>
                <p className="mt-1 text-sm text-ink-700">{group.tourTitle || group.tour?.title?.en}</p>
              </div>
              <span className={`rounded-full px-2.5 py-1 text-xs ${statusClass(group.status)}`}>{statusLabel(group.status)}</span>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-2xl bg-sand-50 p-3">
                <p className="font-display text-2xl">{group.occupiedSeats}</p>
                <p className="text-[11px] text-ink-700">Occupied</p>
              </div>
              <div className="rounded-2xl bg-sand-50 p-3">
                <p className="font-display text-2xl">{group.availableSeats}</p>
                <p className="text-[11px] text-ink-700">Available</p>
              </div>
              <div className="rounded-2xl bg-sand-50 p-3">
                <p className="font-display text-2xl">{group.maxCapacity}</p>
                <p className="text-[11px] text-ink-700">Capacity</p>
              </div>
            </div>
            <p className="mt-4 text-sm text-ink-700">
              {new Date(group.departureDate).toLocaleDateString('en-GB')} → {group.returnDate ? new Date(group.returnDate).toLocaleDateString('en-GB') : '—'}
            </p>
            <p className="mt-1 flex items-center gap-2 text-sm text-ink-700">
              <Users size={14} /> Guide: {group.guide?.name || 'Unassigned'}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link href={`/admin/groups/${group._id}`} className="admin-btn">
                View details
              </Link>
              <button className="admin-btn-ghost" type="button" onClick={() => openEdit(group)}>
                Edit
              </button>
              <button className="admin-btn-danger" type="button" onClick={() => removeGroup(group)}>
                Delete
              </button>
            </div>
          </article>
        ))}
      </div>
      {!visible.length && <p className="text-sm text-ink-700">No groups match this view.</p>}

      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 md:items-center md:p-6">
          <form onSubmit={saveGroup} className="max-h-[92vh] w-full overflow-y-auto rounded-t-[28px] bg-white p-5 md:max-w-2xl md:rounded-[28px]">
            <h2 className="font-display text-3xl">{editing ? 'Edit group' : 'Create group'}</h2>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              <input className="input-luxe md:col-span-2" placeholder="Group name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              <select className="input-luxe md:col-span-2" value={form.tour} onChange={(e) => setForm({ ...form, tour: e.target.value })} required>
                <option value="">Select tour</option>
                {tours.map((tour) => (
                  <option key={tour._id} value={tour._id}>
                    {tour.title?.en}
                  </option>
                ))}
              </select>
              <input className="input-luxe" type="date" value={form.departureDate} onChange={(e) => setForm({ ...form, departureDate: e.target.value })} required />
              <input className="input-luxe" type="date" value={form.returnDate} onChange={(e) => setForm({ ...form, returnDate: e.target.value })} />
              <input className="input-luxe" type="number" min="1" max="80" value={form.maxCapacity} onChange={(e) => setForm({ ...form, maxCapacity: e.target.value })} required />
              <select className="input-luxe" value={form.guide} onChange={(e) => setForm({ ...form, guide: e.target.value })}>
                <option value="">Assign guide</option>
                {drivers.map((driver) => (
                  <option key={driver._id} value={driver._id}>
                    {driver.name}
                  </option>
                ))}
              </select>
              <input className="input-luxe md:col-span-2" placeholder="Meeting point" value={form.meetingPoint} onChange={(e) => setForm({ ...form, meetingPoint: e.target.value })} />
              <select className="input-luxe md:col-span-2" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                {STATUSES.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
              <textarea className="input-luxe md:col-span-2" placeholder="Internal notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <button className="admin-btn" type="submit">
                Save group
              </button>
              <button className="admin-btn-ghost" type="button" onClick={() => setFormOpen(false)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
