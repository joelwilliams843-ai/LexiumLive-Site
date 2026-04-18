import { useEffect, useState } from "react";
import { Plus, Search, Download, Edit3, Trash2, X, Save, Filter, Calendar as CalIcon } from "lucide-react";
import api, { formatApiError } from "@/lib/api";
import { StatusBadge, fmtDate, fmtCurrency, toCsv } from "./_shared";

const EMPTY = {
  title: "", venue: "", location: "", date: "",
  status: "prospect", artists: [], promoter: "",
  capacity: 0, ticket_price_min: 0, ticket_price_max: 0, notes: "",
};

const Field = ({ label, as, children, ...rest }) => (
  <div>
    <label className="ll-label">{label}</label>
    {as === "select" ? (
      <select className="ll-input bg-transparent" data-testid={`event-input-${rest.name}`} {...rest}>{children}</select>
    ) : as === "textarea" ? (
      <textarea className="ll-input resize-none" rows={3} data-testid={`event-input-${rest.name}`} {...rest} />
    ) : (
      <input className="ll-input" data-testid={`event-input-${rest.name}`} {...rest} />
    )}
  </div>
);

const EventDrawer = ({ open, event, artistsList, onClose, onSaved }) => {
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const isEdit = !!event?.id;

  useEffect(() => {
    if (open) {
      const base = event ? { ...EMPTY, ...event } : EMPTY;
      if (base.date && base.date.includes("T")) base.date = base.date.slice(0, 16);
      setForm(base);
      setError("");
    }
  }, [open, event]);

  const onChange = (e) => {
    const { name, value, type } = e.target;
    setForm((f) => ({ ...f, [name]: type === "number" ? Number(value || 0) : value }));
  };

  const toggleArtist = (name) => {
    setForm((f) => {
      const list = f.artists || [];
      return { ...f, artists: list.includes(name) ? list.filter((n) => n !== name) : [...list, name] };
    });
  };

  const save = async (e) => {
    e.preventDefault();
    setBusy(true); setError("");
    try {
      const payload = { ...form };
      if (payload.date && !payload.date.includes("Z")) {
        const d = new Date(payload.date);
        if (!isNaN(d)) payload.date = d.toISOString();
      }
      if (isEdit) {
        const { data } = await api.put(`/events/${event.id}`, payload);
        onSaved(data);
      } else {
        const { data } = await api.post(`/events`, payload);
        onSaved(data);
      }
      onClose();
    } catch (err) {
      setError(formatApiError(err));
    } finally {
      setBusy(false);
    }
  };

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex" data-testid="event-drawer">
      <div className="absolute inset-0 bg-[--ll-ink]/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative ml-auto w-full max-w-2xl h-full bg-[--ll-paper] shadow-2xl flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-[--ll-line]">
          <div>
            <div className="ll-eyebrow">{isEdit ? "Edit event" : "New event"}</div>
            <div className="mt-1 ll-display text-[24px] text-[--ll-ink] truncate">{isEdit ? event.title : "Create event"}</div>
          </div>
          <button onClick={onClose} className="w-10 h-10 inline-flex items-center justify-center rounded-sm border border-[--ll-line]" aria-label="Close" data-testid="event-drawer-close">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={save} className="flex-1 overflow-y-auto p-6" data-testid="event-drawer-form">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="md:col-span-2"><Field label="Event title *" name="title" value={form.title} onChange={onChange} required /></div>
            <Field label="Venue" name="venue" value={form.venue} onChange={onChange} />
            <Field label="Location" name="location" value={form.location} onChange={onChange} />
            <Field label="Date &amp; time" name="date" type="datetime-local" value={form.date?.slice(0,16) || ""} onChange={onChange} />
            <Field label="Status" name="status" as="select" value={form.status} onChange={onChange}>
              <option value="prospect">Prospect</option>
              <option value="hold">Hold</option>
              <option value="contracted">Contracted</option>
              <option value="confirmed">Confirmed</option>
              <option value="archived">Archived</option>
            </Field>
            <Field label="Promoter" name="promoter" value={form.promoter} onChange={onChange} />
            <Field label="Capacity" name="capacity" type="number" value={form.capacity} onChange={onChange} />
            <Field label="Ticket price (min)" name="ticket_price_min" type="number" value={form.ticket_price_min} onChange={onChange} />
            <Field label="Ticket price (max)" name="ticket_price_max" type="number" value={form.ticket_price_max} onChange={onChange} />
            <div className="md:col-span-2">
              <label className="ll-label">Artists on bill</label>
              <div className="mt-3 flex flex-wrap gap-2">
                {artistsList.map((a) => {
                  const on = form.artists?.includes(a.name);
                  return (
                    <button
                      type="button"
                      key={a.id}
                      onClick={() => toggleArtist(a.name)}
                      className={`px-3 py-1.5 text-[12px] rounded-sm border transition-all ${
                        on ? "bg-[--ll-navy] text-white border-[--ll-navy]"
                           : "bg-[--ll-paper] text-[--ll-ink-soft] border-[--ll-line] hover:border-[--ll-navy] hover:text-[--ll-navy]"
                      }`}
                      data-testid={`event-artist-toggle-${a.id}`}
                    >
                      {a.name}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="md:col-span-2"><Field label="Notes" name="notes" as="textarea" value={form.notes} onChange={onChange} /></div>
          </div>
          {error && <p className="mt-5 text-[13px] text-red-700" data-testid="event-drawer-error">{error}</p>}
        </form>

        <div className="p-6 border-t border-[--ll-line] flex items-center justify-between gap-3">
          <button type="button" onClick={onClose} className="ll-btn ll-btn-outline">Cancel</button>
          <button type="button" onClick={save} disabled={busy} className="ll-btn ll-btn-primary disabled:opacity-60" data-testid="event-drawer-save">
            <Save size={16} /> {busy ? "Saving…" : isEdit ? "Save changes" : "Create event"}
          </button>
        </div>
      </div>
    </div>
  );
};

const Events = () => {
  const [items, setItems] = useState([]);
  const [artistsList, setArtistsList] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (status) params.status = status;
      const { data } = await api.get("/events", { params });
      setItems(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    api.get("/artists").then((r) => setArtistsList(r.data)).catch(() => {});
    // eslint-disable-next-line
  }, []);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line
  }, [search, status]);

  const openNew = () => { setEditing(null); setDrawerOpen(true); };
  const openEdit = (e) => { setEditing(e); setDrawerOpen(true); };
  const onSaved = (saved) => {
    setItems((xs) => {
      const idx = xs.findIndex((x) => x.id === saved.id);
      if (idx >= 0) { const next = [...xs]; next[idx] = saved; return next; }
      return [saved, ...xs];
    });
  };
  const onDelete = async (e) => {
    if (!window.confirm(`Delete event "${e.title}"?`)) return;
    try {
      await api.delete(`/events/${e.id}`);
      setItems((xs) => xs.filter((x) => x.id !== e.id));
    } catch (err) {
      alert(formatApiError(err));
    }
  };

  return (
    <div data-testid="dashboard-events">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <div className="ll-eyebrow">Events</div>
          <h1 className="ll-display text-[36px] md:text-[44px] text-[--ll-ink] mt-3 leading-tight">Bookings &amp; productions</h1>
          <div className="mt-2 text-[13px] text-[--ll-ink-soft]">{items.length} total · sorted by date</div>
        </div>
        <div className="flex gap-3 flex-wrap">
          <button onClick={() => toCsv(items, "lexium-events.csv")} className="ll-btn ll-btn-outline" data-testid="events-export">
            <Download size={15} /> Export CSV
          </button>
          <button onClick={openNew} className="ll-btn ll-btn-primary" data-testid="events-new">
            <Plus size={16} /> New Event
          </button>
        </div>
      </div>

      <div className="bg-[--ll-paper] border border-[--ll-line] rounded-sm">
        <div className="p-4 border-b border-[--ll-line] flex flex-wrap gap-3 items-center">
          <div className="flex-1 min-w-[240px] flex items-center gap-2 bg-[--ll-stone] px-3 py-2 rounded-sm">
            <Search size={15} className="text-[--ll-ink-muted]" />
            <input
              type="text" value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, venue, city" className="bg-transparent outline-none text-[13px] w-full text-[--ll-ink]"
              data-testid="events-search"
            />
          </div>
          <div className="flex items-center gap-2 bg-[--ll-stone] px-3 py-2 rounded-sm">
            <Filter size={14} className="text-[--ll-ink-muted]" />
            <select value={status} onChange={(e) => setStatus(e.target.value)} className="bg-transparent outline-none text-[13px] text-[--ll-ink]" data-testid="events-filter-status">
              <option value="">All statuses</option>
              <option value="prospect">Prospect</option>
              <option value="hold">Hold</option>
              <option value="contracted">Contracted</option>
              <option value="confirmed">Confirmed</option>
              <option value="archived">Archived</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-[14px]">
            <thead>
              <tr className="text-left text-[11px] tracking-[0.16em] uppercase text-[--ll-ink-muted] bg-[--ll-stone]/50">
                <th className="px-5 py-3 font-semibold">Event</th>
                <th className="px-5 py-3 font-semibold">Date</th>
                <th className="px-5 py-3 font-semibold">Venue</th>
                <th className="px-5 py-3 font-semibold">Artists</th>
                <th className="px-5 py-3 font-semibold">Capacity</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && <tr><td colSpan={7} className="p-10 text-center text-[--ll-ink-muted]">Loading…</td></tr>}
              {!loading && items.length === 0 && <tr><td colSpan={7} className="p-10 text-center text-[--ll-ink-muted]">No events match.</td></tr>}
              {!loading && items.map((e) => (
                <tr key={e.id} className="border-t border-[--ll-line] hover:bg-[--ll-stone]/40 transition-colors" data-testid={`event-row-${e.id}`}>
                  <td className="px-5 py-4">
                    <div className="font-semibold text-[--ll-ink]">{e.title}</div>
                    <div className="text-[12px] text-[--ll-ink-muted] mt-0.5">{e.promoter}</div>
                  </td>
                  <td className="px-5 py-4 text-[--ll-ink-soft] whitespace-nowrap">
                    <div className="inline-flex items-center gap-2"><CalIcon size={13} className="text-[--ll-navy]" /> {fmtDate(e.date)}</div>
                  </td>
                  <td className="px-5 py-4">
                    <div className="text-[--ll-ink]">{e.venue || "—"}</div>
                    <div className="text-[12px] text-[--ll-ink-muted]">{e.location}</div>
                  </td>
                  <td className="px-5 py-4 text-[--ll-ink-soft] max-w-[240px] truncate">{(e.artists || []).join(", ") || "—"}</td>
                  <td className="px-5 py-4 text-[--ll-ink] tabular-nums">{e.capacity ? e.capacity.toLocaleString() : "—"}</td>
                  <td className="px-5 py-4"><StatusBadge status={e.status} /></td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-1">
                      <button type="button" onClick={() => openEdit(e)} className="w-9 h-9 inline-flex items-center justify-center rounded-sm hover:border-[--ll-line] border border-transparent text-[--ll-ink-soft] hover:text-[--ll-navy]" aria-label="Edit" data-testid={`event-edit-${e.id}`}><Edit3 size={14} /></button>
                      <button type="button" onClick={() => onDelete(e)} className="w-9 h-9 inline-flex items-center justify-center rounded-sm hover:border-red-200 border border-transparent text-[--ll-ink-soft] hover:text-red-700" aria-label="Delete" data-testid={`event-delete-${e.id}`}><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <EventDrawer
        open={drawerOpen}
        event={editing}
        artistsList={artistsList}
        onClose={() => setDrawerOpen(false)}
        onSaved={onSaved}
      />
    </div>
  );
};

export default Events;
