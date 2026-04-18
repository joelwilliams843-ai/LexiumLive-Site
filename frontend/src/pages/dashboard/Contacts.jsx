import { useEffect, useState } from "react";
import { Plus, Search, Download, Edit3, Trash2, X, Save, Filter, Phone, Mail, MapPin } from "lucide-react";
import api, { formatApiError } from "@/lib/api";
import { toCsv, fmtDate } from "./_shared";

const EMPTY = {
  type: "agency", name: "", contact_person: "",
  email: "", phone: "", location: "", linked_artists: [], notes: "",
};

const TYPES = [
  { value: "agency", label: "Agency" },
  { value: "venue", label: "Venue" },
  { value: "promoter", label: "Promoter" },
  { value: "manager", label: "Manager" },
];

const typeChip = (t) => {
  const map = {
    agency: "bg-[#EEF3FF] text-[--ll-navy] border-[#D6E0F5]",
    venue: "bg-amber-50 text-amber-800 border-amber-200",
    promoter: "bg-green-50 text-green-800 border-green-200",
    manager: "bg-purple-50 text-purple-900 border-purple-200",
  };
  return (
    <span className={`inline-flex px-2.5 py-1 rounded-sm border text-[11px] font-semibold uppercase tracking-wide ${map[t] || map.agency}`}>
      {t}
    </span>
  );
};

const Field = ({ label, as, children, ...rest }) => (
  <div>
    <label className="ll-label">{label}</label>
    {as === "select" ? (
      <select className="ll-input bg-transparent" data-testid={`contact-input-${rest.name}`} {...rest}>{children}</select>
    ) : as === "textarea" ? (
      <textarea className="ll-input resize-none" rows={3} data-testid={`contact-input-${rest.name}`} {...rest} />
    ) : (
      <input className="ll-input" data-testid={`contact-input-${rest.name}`} {...rest} />
    )}
  </div>
);

const Drawer = ({ open, item, onClose, onSaved }) => {
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const isEdit = !!item?.id;

  useEffect(() => {
    if (open) { setForm(item ? { ...EMPTY, ...item } : EMPTY); setError(""); }
  }, [open, item]);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const save = async (e) => {
    e.preventDefault();
    setBusy(true); setError("");
    try {
      const payload = { ...form, linked_artists: Array.isArray(form.linked_artists) ? form.linked_artists : String(form.linked_artists || "").split(",").map((s) => s.trim()).filter(Boolean) };
      if (isEdit) {
        const { data } = await api.put(`/contacts/${item.id}`, payload);
        onSaved(data);
      } else {
        const { data } = await api.post(`/contacts`, payload);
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
    <div className="fixed inset-0 z-50 flex" data-testid="contact-drawer">
      <div className="absolute inset-0 bg-[--ll-ink]/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative ml-auto w-full max-w-xl h-full bg-[--ll-paper] shadow-2xl flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-[--ll-line]">
          <div>
            <div className="ll-eyebrow">{isEdit ? "Edit contact" : "New contact"}</div>
            <div className="mt-1 ll-display text-[24px] text-[--ll-ink] truncate">{isEdit ? item.name : "Add to directory"}</div>
          </div>
          <button onClick={onClose} className="w-10 h-10 inline-flex items-center justify-center rounded-sm border border-[--ll-line]" aria-label="Close" data-testid="contact-drawer-close"><X size={16} /></button>
        </div>

        <form onSubmit={save} className="flex-1 overflow-y-auto p-6" data-testid="contact-drawer-form">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Field label="Type" name="type" as="select" value={form.type} onChange={onChange}>
              {TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </Field>
            <Field label="Organization *" name="name" value={form.name} onChange={onChange} required />
            <Field label="Contact person" name="contact_person" value={form.contact_person} onChange={onChange} />
            <Field label="Location" name="location" value={form.location} onChange={onChange} />
            <Field label="Email" name="email" value={form.email} onChange={onChange} />
            <Field label="Phone" name="phone" value={form.phone} onChange={onChange} />
            <div className="md:col-span-2">
              <label className="ll-label">Linked artists (comma-separated)</label>
              <input
                name="linked_artists"
                value={Array.isArray(form.linked_artists) ? form.linked_artists.join(", ") : form.linked_artists}
                onChange={(e) => setForm((f) => ({ ...f, linked_artists: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) }))}
                className="ll-input"
                data-testid="contact-input-linked_artists"
              />
            </div>
            <div className="md:col-span-2"><Field label="Notes" name="notes" as="textarea" value={form.notes} onChange={onChange} /></div>
          </div>
          {error && <p className="mt-5 text-[13px] text-red-700" data-testid="contact-drawer-error">{error}</p>}
        </form>

        <div className="p-6 border-t border-[--ll-line] flex items-center justify-between gap-3">
          <button type="button" onClick={onClose} className="ll-btn ll-btn-outline">Cancel</button>
          <button type="button" onClick={save} disabled={busy} className="ll-btn ll-btn-primary disabled:opacity-60" data-testid="contact-drawer-save">
            <Save size={16} /> {busy ? "Saving…" : isEdit ? "Save changes" : "Create contact"}
          </button>
        </div>
      </div>
    </div>
  );
};

const Contacts = () => {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (type) params.type = type;
      const { data } = await api.get("/contacts", { params });
      setItems(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, []);
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); /* eslint-disable-next-line */ }, [search, type]);

  const openNew = () => { setEditing(null); setDrawerOpen(true); };
  const openEdit = (c) => { setEditing(c); setDrawerOpen(true); };
  const onSaved = (saved) => {
    setItems((xs) => {
      const idx = xs.findIndex((x) => x.id === saved.id);
      if (idx >= 0) { const next = [...xs]; next[idx] = saved; return next; }
      return [saved, ...xs];
    });
  };
  const onDelete = async (c) => {
    if (!window.confirm(`Delete ${c.name}?`)) return;
    try {
      await api.delete(`/contacts/${c.id}`);
      setItems((xs) => xs.filter((x) => x.id !== c.id));
    } catch (err) { alert(formatApiError(err)); }
  };

  return (
    <div data-testid="dashboard-contacts">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <div className="ll-eyebrow">Contacts &amp; Agencies</div>
          <h1 className="ll-display text-[36px] md:text-[44px] text-[--ll-ink] mt-3 leading-tight">Industry network</h1>
          <div className="mt-2 text-[13px] text-[--ll-ink-soft]">{items.length} records</div>
        </div>
        <div className="flex gap-3 flex-wrap">
          <button onClick={() => toCsv(items, "lexium-contacts.csv")} className="ll-btn ll-btn-outline" data-testid="contacts-export"><Download size={15} /> Export CSV</button>
          <button onClick={openNew} className="ll-btn ll-btn-primary" data-testid="contacts-new"><Plus size={16} /> New Contact</button>
        </div>
      </div>

      <div className="bg-[--ll-paper] border border-[--ll-line] rounded-sm">
        <div className="p-4 border-b border-[--ll-line] flex flex-wrap gap-3 items-center">
          <div className="flex-1 min-w-[240px] flex items-center gap-2 bg-[--ll-stone] px-3 py-2 rounded-sm">
            <Search size={15} className="text-[--ll-ink-muted]" />
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, person, email" className="bg-transparent outline-none text-[13px] w-full text-[--ll-ink]" data-testid="contacts-search" />
          </div>
          <div className="flex items-center gap-2 bg-[--ll-stone] px-3 py-2 rounded-sm">
            <Filter size={14} className="text-[--ll-ink-muted]" />
            <select value={type} onChange={(e) => setType(e.target.value)} className="bg-transparent outline-none text-[13px] text-[--ll-ink]" data-testid="contacts-filter-type">
              <option value="">All types</option>
              {TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-[14px]">
            <thead>
              <tr className="text-left text-[11px] tracking-[0.16em] uppercase text-[--ll-ink-muted] bg-[--ll-stone]/50">
                <th className="px-5 py-3 font-semibold">Organization</th>
                <th className="px-5 py-3 font-semibold">Type</th>
                <th className="px-5 py-3 font-semibold">Contact</th>
                <th className="px-5 py-3 font-semibold">Location</th>
                <th className="px-5 py-3 font-semibold">Linked Artists</th>
                <th className="px-5 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && <tr><td colSpan={6} className="p-10 text-center text-[--ll-ink-muted]">Loading…</td></tr>}
              {!loading && items.length === 0 && <tr><td colSpan={6} className="p-10 text-center text-[--ll-ink-muted]">No contacts found.</td></tr>}
              {!loading && items.map((c) => (
                <tr key={c.id} className="border-t border-[--ll-line] hover:bg-[--ll-stone]/40 transition-colors" data-testid={`contact-row-${c.id}`}>
                  <td className="px-5 py-4">
                    <div className="font-semibold text-[--ll-ink]">{c.name}</div>
                    <div className="text-[12px] text-[--ll-ink-muted]">{c.contact_person}</div>
                  </td>
                  <td className="px-5 py-4">{typeChip(c.type)}</td>
                  <td className="px-5 py-4">
                    <div className="flex flex-col gap-0.5 text-[13px]">
                      {c.email && <span className="inline-flex items-center gap-2 text-[--ll-ink]"><Mail size={12} className="text-[--ll-ink-muted]" /> {c.email}</span>}
                      {c.phone && <span className="inline-flex items-center gap-2 text-[--ll-ink-soft]"><Phone size={12} className="text-[--ll-ink-muted]" /> {c.phone}</span>}
                    </div>
                  </td>
                  <td className="px-5 py-4 text-[--ll-ink-soft]">
                    {c.location ? <span className="inline-flex items-center gap-1.5"><MapPin size={12} className="text-[--ll-ink-muted]" /> {c.location}</span> : "—"}
                  </td>
                  <td className="px-5 py-4 text-[--ll-ink-soft] max-w-[220px] truncate">{(c.linked_artists || []).join(", ") || "—"}</td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-1">
                      <button type="button" onClick={() => openEdit(c)} className="w-9 h-9 inline-flex items-center justify-center rounded-sm hover:border-[--ll-line] border border-transparent text-[--ll-ink-soft] hover:text-[--ll-navy]" aria-label="Edit" data-testid={`contact-edit-${c.id}`}><Edit3 size={14} /></button>
                      <button type="button" onClick={() => onDelete(c)} className="w-9 h-9 inline-flex items-center justify-center rounded-sm hover:border-red-200 border border-transparent text-[--ll-ink-soft] hover:text-red-700" aria-label="Delete" data-testid={`contact-delete-${c.id}`}><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Drawer open={drawerOpen} item={editing} onClose={() => setDrawerOpen(false)} onSaved={onSaved} />
    </div>
  );
};

export default Contacts;
