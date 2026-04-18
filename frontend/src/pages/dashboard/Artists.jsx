import { useEffect, useMemo, useState } from "react";
import { Plus, Search, Download, Edit3, Trash2, X, Save, Filter } from "lucide-react";
import api, { formatApiError } from "@/lib/api";
import { StatusBadge, fmtRange, fmtDate, toCsv } from "./_shared";

const EMPTY = {
  name: "", agency: "", agent_first_name: "", agent_last_name: "",
  agency_email: "", agent_phone: "", quote_min: 0, quote_max: 0,
  genre: "", status: "active", notes: "",
};

const ArtistDrawer = ({ open, artist, onClose, onSaved }) => {
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const isEdit = !!artist?.id;

  useEffect(() => {
    if (open) {
      setForm(artist ? { ...EMPTY, ...artist } : EMPTY);
      setError("");
    }
  }, [open, artist]);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: name.includes("quote_") ? Number(value || 0) : value }));
  };

  const save = async (e) => {
    e.preventDefault();
    setBusy(true); setError("");
    try {
      if (isEdit) {
        const { data } = await api.put(`/artists/${artist.id}`, form);
        onSaved(data, "updated");
      } else {
        const { data } = await api.post(`/artists`, form);
        onSaved(data, "created");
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
    <div className="fixed inset-0 z-50 flex" data-testid="artist-drawer">
      <div className="absolute inset-0 bg-[--ll-ink]/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative ml-auto w-full max-w-xl h-full bg-[--ll-paper] shadow-2xl flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-[--ll-line]">
          <div>
            <div className="ll-eyebrow">{isEdit ? "Edit artist" : "New artist"}</div>
            <div className="mt-1 ll-display text-[24px] text-[--ll-ink]">{isEdit ? artist.name : "Add to roster"}</div>
          </div>
          <button onClick={onClose} className="w-10 h-10 inline-flex items-center justify-center rounded-sm border border-[--ll-line]" aria-label="Close" data-testid="artist-drawer-close">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={save} className="flex-1 overflow-y-auto p-6" data-testid="artist-drawer-form">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Field label="Artist name *" name="name" value={form.name} onChange={onChange} required />
            <Field label="Genre" name="genre" value={form.genre} onChange={onChange} />
            <Field label="Agency" name="agency" value={form.agency} onChange={onChange} />
            <Field label="Status" name="status" as="select" value={form.status} onChange={onChange}>
              <option value="active">Active</option>
              <option value="pending">Pending</option>
              <option value="archived">Archived</option>
            </Field>
            <Field label="Agent — first name" name="agent_first_name" value={form.agent_first_name} onChange={onChange} />
            <Field label="Agent — last name" name="agent_last_name" value={form.agent_last_name} onChange={onChange} />
            <Field label="Agency email" name="agency_email" value={form.agency_email} onChange={onChange} />
            <Field label="Agent phone" name="agent_phone" value={form.agent_phone} onChange={onChange} />
            <Field label="Quote minimum ($)" name="quote_min" type="number" value={form.quote_min} onChange={onChange} />
            <Field label="Quote maximum ($)" name="quote_max" type="number" value={form.quote_max} onChange={onChange} />
            <div className="md:col-span-2">
              <label className="ll-label">Notes</label>
              <textarea
                name="notes"
                rows={4}
                value={form.notes}
                onChange={onChange}
                className="ll-input resize-none"
                data-testid="artist-input-notes"
              />
            </div>
          </div>
          {error && <p className="mt-5 text-[13px] text-red-700" data-testid="artist-drawer-error">{error}</p>}
        </form>

        <div className="p-6 border-t border-[--ll-line] flex items-center justify-between gap-3">
          <button type="button" onClick={onClose} className="ll-btn ll-btn-outline">Cancel</button>
          <button type="button" onClick={save} disabled={busy} className="ll-btn ll-btn-primary disabled:opacity-60" data-testid="artist-drawer-save">
            <Save size={16} /> {busy ? "Saving…" : isEdit ? "Save changes" : "Create artist"}
          </button>
        </div>
      </div>
    </div>
  );
};

const Field = ({ label, as, children, ...rest }) => (
  <div>
    <label className="ll-label">{label}</label>
    {as === "select" ? (
      <select className="ll-input bg-transparent" data-testid={`artist-input-${rest.name}`} {...rest}>{children}</select>
    ) : (
      <input className="ll-input" data-testid={`artist-input-${rest.name}`} {...rest} />
    )}
  </div>
);

const Artists = () => {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (status) params.status = status;
      const { data } = await api.get("/artists", { params });
      setItems(data);
    } catch (err) {
      setError(formatApiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, []);

  // Debounce search
  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line
  }, [search, status]);

  const onDelete = async (a) => {
    if (!window.confirm(`Archive/delete ${a.name}? This cannot be undone.`)) return;
    try {
      await api.delete(`/artists/${a.id}`);
      setItems((xs) => xs.filter((x) => x.id !== a.id));
    } catch (err) {
      alert(formatApiError(err));
    }
  };

  const openNew = () => { setEditing(null); setDrawerOpen(true); };
  const openEdit = (a) => { setEditing(a); setDrawerOpen(true); };

  const onSaved = (saved, action) => {
    setItems((xs) => {
      const idx = xs.findIndex((x) => x.id === saved.id);
      if (idx >= 0) { const next = [...xs]; next[idx] = saved; return next; }
      return [saved, ...xs];
    });
  };

  const stats = useMemo(() => ({
    total: items.length,
    active: items.filter((i) => i.status === "active").length,
  }), [items]);

  return (
    <div data-testid="dashboard-artists">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <div className="ll-eyebrow">Manage Artists</div>
          <h1 className="ll-display text-[36px] md:text-[44px] text-[--ll-ink] mt-3 leading-tight">
            Roster
          </h1>
          <div className="mt-2 text-[13px] text-[--ll-ink-soft]">
            {stats.total} artists · {stats.active} active
          </div>
        </div>
        <div className="flex gap-3 flex-wrap">
          <button
            type="button"
            onClick={() => toCsv(items, "lexium-artists.csv")}
            className="ll-btn ll-btn-outline"
            data-testid="artists-export"
          >
            <Download size={15} /> Export CSV
          </button>
          <button
            type="button"
            onClick={openNew}
            className="ll-btn ll-btn-primary"
            data-testid="artists-new"
          >
            <Plus size={16} /> New Artist
          </button>
        </div>
      </div>

      <div className="bg-[--ll-paper] border border-[--ll-line] rounded-sm">
        <div className="p-4 border-b border-[--ll-line] flex flex-wrap gap-3 items-center">
          <div className="flex-1 min-w-[240px] flex items-center gap-2 bg-[--ll-stone] px-3 py-2 rounded-sm">
            <Search size={15} className="text-[--ll-ink-muted]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, agency, or genre"
              className="bg-transparent outline-none text-[13px] w-full text-[--ll-ink]"
              data-testid="artists-search"
            />
          </div>
          <div className="flex items-center gap-2 bg-[--ll-stone] px-3 py-2 rounded-sm">
            <Filter size={14} className="text-[--ll-ink-muted]" />
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="bg-transparent outline-none text-[13px] text-[--ll-ink]"
              data-testid="artists-filter-status"
            >
              <option value="">All statuses</option>
              <option value="active">Active</option>
              <option value="pending">Pending</option>
              <option value="archived">Archived</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-[14px]">
            <thead>
              <tr className="text-left text-[11px] tracking-[0.16em] uppercase text-[--ll-ink-muted] bg-[--ll-stone]/50">
                <th className="px-5 py-3 font-semibold">Artist</th>
                <th className="px-5 py-3 font-semibold">Agency</th>
                <th className="px-5 py-3 font-semibold">Agent</th>
                <th className="px-5 py-3 font-semibold">Quote Range</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold">Updated</th>
                <th className="px-5 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr><td colSpan={7} className="p-10 text-center text-[--ll-ink-muted]">Loading…</td></tr>
              )}
              {!loading && items.length === 0 && (
                <tr><td colSpan={7} className="p-10 text-center text-[--ll-ink-muted]">No artists match your filter.</td></tr>
              )}
              {!loading && items.map((a) => (
                <tr key={a.id} className="border-t border-[--ll-line] hover:bg-[--ll-stone]/40 transition-colors" data-testid={`artist-row-${a.id}`}>
                  <td className="px-5 py-4">
                    <div className="font-semibold text-[--ll-ink]">{a.name}</div>
                    <div className="text-[12px] text-[--ll-ink-muted] mt-0.5">{a.genre}</div>
                  </td>
                  <td className="px-5 py-4 text-[--ll-ink-soft]">{a.agency || "—"}</td>
                  <td className="px-5 py-4">
                    <div className="text-[--ll-ink]">{[a.agent_first_name, a.agent_last_name].filter(Boolean).join(" ") || "—"}</div>
                    <div className="text-[12px] text-[--ll-ink-muted]">{a.agency_email}</div>
                  </td>
                  <td className="px-5 py-4 text-[--ll-ink] font-medium tabular-nums">{fmtRange(a.quote_min, a.quote_max)}</td>
                  <td className="px-5 py-4"><StatusBadge status={a.status} /></td>
                  <td className="px-5 py-4 text-[--ll-ink-soft]">{fmtDate(a.updated_at)}</td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(a)}
                        className="w-9 h-9 inline-flex items-center justify-center rounded-sm border border-transparent hover:border-[--ll-line] text-[--ll-ink-soft] hover:text-[--ll-navy]"
                        aria-label="Edit"
                        data-testid={`artist-edit-${a.id}`}
                      >
                        <Edit3 size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(a)}
                        className="w-9 h-9 inline-flex items-center justify-center rounded-sm border border-transparent hover:border-red-200 text-[--ll-ink-soft] hover:text-red-700"
                        aria-label="Delete"
                        data-testid={`artist-delete-${a.id}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {error && <p className="mt-4 text-[13px] text-red-700">{error}</p>}

      <ArtistDrawer
        open={drawerOpen}
        artist={editing}
        onClose={() => setDrawerOpen(false)}
        onSaved={onSaved}
      />
    </div>
  );
};

export default Artists;
