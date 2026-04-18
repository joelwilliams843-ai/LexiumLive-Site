import { useEffect, useRef, useState } from "react";
import { Upload, Download, Trash2, FileText, Paperclip } from "lucide-react";
import api, { formatApiError } from "@/lib/api";
import { fmtDate } from "./_shared";

const Documents = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [artists, setArtists] = useState([]);
  const [events, setEvents] = useState([]);
  const fileRef = useRef(null);
  const [uploadMeta, setUploadMeta] = useState({ kind: "rider", artist_id: "", event_id: "", label: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/documents");
      setItems(data);
    } finally { setLoading(false); }
  };

  useEffect(() => {
    load();
    api.get("/artists").then((r) => setArtists(r.data)).catch(() => {});
    api.get("/events").then((r) => setEvents(r.data)).catch(() => {});
  }, []);

  const onUpload = async (e) => {
    e.preventDefault();
    const file = fileRef.current?.files?.[0];
    if (!file) { setError("Please select a file."); return; }
    setBusy(true); setError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("kind", uploadMeta.kind || "document");
      if (uploadMeta.artist_id) fd.append("artist_id", uploadMeta.artist_id);
      if (uploadMeta.event_id) fd.append("event_id", uploadMeta.event_id);
      if (uploadMeta.label) fd.append("label", uploadMeta.label);
      const { data } = await api.post("/documents", fd, { headers: { "Content-Type": "multipart/form-data" } });
      setItems((xs) => [data, ...xs]);
      if (fileRef.current) fileRef.current.value = "";
      setUploadMeta({ kind: "rider", artist_id: "", event_id: "", label: "" });
    } catch (err) {
      setError(formatApiError(err));
    } finally {
      setBusy(false);
    }
  };

  const onDownload = async (d) => {
    try {
      const res = await api.get(`/documents/${d.id}/download`, { responseType: "blob" });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url; a.download = d.filename || "download";
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) { alert(formatApiError(err)); }
  };

  const onDelete = async (d) => {
    if (!window.confirm(`Delete ${d.filename}?`)) return;
    try {
      await api.delete(`/documents/${d.id}`);
      setItems((xs) => xs.filter((x) => x.id !== d.id));
    } catch (err) { alert(formatApiError(err)); }
  };

  const artistName = (id) => artists.find((a) => a.id === id)?.name || "";
  const eventTitle = (id) => events.find((e) => e.id === id)?.title || "";

  return (
    <div data-testid="dashboard-documents">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <div className="ll-eyebrow">Documents &amp; Riders</div>
          <h1 className="ll-display text-[36px] md:text-[44px] text-[--ll-ink] mt-3 leading-tight">Vault</h1>
          <div className="mt-2 text-[13px] text-[--ll-ink-soft]">{items.length} files</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={onUpload} className="lg:col-span-4 bg-[--ll-paper] border border-[--ll-line] rounded-sm p-6" data-testid="document-upload-form">
          <div className="ll-eyebrow">Upload</div>
          <h2 className="mt-1 text-[20px] font-semibold text-[--ll-ink]">Add a file</h2>

          <div className="mt-6 space-y-5">
            <div>
              <label className="ll-label">File (max 10 MB)</label>
              <input ref={fileRef} type="file" className="mt-3 block w-full text-[13px] text-[--ll-ink] file:mr-4 file:py-2 file:px-4 file:rounded-sm file:border-0 file:bg-[--ll-navy] file:text-white file:text-[12px] file:font-semibold hover:file:bg-[--ll-navy-900] cursor-pointer" data-testid="document-file" />
            </div>
            <div>
              <label className="ll-label">Type</label>
              <select className="ll-input bg-transparent" value={uploadMeta.kind} onChange={(e) => setUploadMeta((m) => ({ ...m, kind: e.target.value }))} data-testid="document-kind">
                <option value="rider">Rider</option>
                <option value="contract">Contract</option>
                <option value="document">Document</option>
                <option value="invoice">Invoice</option>
                <option value="technical">Technical</option>
              </select>
            </div>
            <div>
              <label className="ll-label">Label</label>
              <input className="ll-input" value={uploadMeta.label} onChange={(e) => setUploadMeta((m) => ({ ...m, label: e.target.value }))} placeholder="e.g. Lattimore — Hospitality Rider 2026" data-testid="document-label" />
            </div>
            <div>
              <label className="ll-label">Linked artist</label>
              <select className="ll-input bg-transparent" value={uploadMeta.artist_id} onChange={(e) => setUploadMeta((m) => ({ ...m, artist_id: e.target.value }))} data-testid="document-artist">
                <option value="">— None —</option>
                {artists.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
              </select>
            </div>
            <div>
              <label className="ll-label">Linked event</label>
              <select className="ll-input bg-transparent" value={uploadMeta.event_id} onChange={(e) => setUploadMeta((m) => ({ ...m, event_id: e.target.value }))} data-testid="document-event">
                <option value="">— None —</option>
                {events.map((e) => <option key={e.id} value={e.id}>{e.title}</option>)}
              </select>
            </div>
          </div>

          {error && <p className="mt-5 text-[13px] text-red-700" data-testid="document-upload-error">{error}</p>}

          <button type="submit" disabled={busy} className="ll-btn ll-btn-primary w-full mt-8 disabled:opacity-60" data-testid="document-upload-submit">
            <Upload size={16} /> {busy ? "Uploading…" : "Upload file"}
          </button>
        </form>

        <div className="lg:col-span-8 bg-[--ll-paper] border border-[--ll-line] rounded-sm">
          <div className="p-5 border-b border-[--ll-line] flex items-center justify-between">
            <div>
              <div className="ll-eyebrow">Vault</div>
              <div className="mt-1 text-[18px] font-semibold text-[--ll-ink]">All files</div>
            </div>
          </div>
          <div className="divide-y divide-[--ll-line]">
            {loading && <div className="p-10 text-center text-[--ll-ink-muted]">Loading…</div>}
            {!loading && items.length === 0 && <div className="p-10 text-center text-[--ll-ink-muted]">No files yet. Upload your first rider or contract.</div>}
            {!loading && items.map((d) => (
              <div key={d.id} className="p-5 flex items-center gap-4" data-testid={`document-row-${d.id}`}>
                <div className="w-11 h-11 rounded-sm bg-[--ll-stone] border border-[--ll-line] flex items-center justify-center text-[--ll-navy] shrink-0">
                  <FileText size={17} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-[--ll-ink] truncate">{d.label || d.filename}</div>
                  <div className="text-[12px] text-[--ll-ink-muted] flex items-center gap-3 flex-wrap">
                    <span className="uppercase tracking-wider">{d.kind}</span>
                    <span>·</span>
                    <span>{Math.round((d.size || 0) / 1024)} KB</span>
                    {d.artist_id && (<><span>·</span><span>🎤 {artistName(d.artist_id)}</span></>)}
                    {d.event_id && (<><span>·</span><span className="truncate"><Paperclip size={10} className="inline mr-1" />{eventTitle(d.event_id)}</span></>)}
                    <span>·</span>
                    <span>{fmtDate(d.created_at)}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button type="button" onClick={() => onDownload(d)} className="w-10 h-10 inline-flex items-center justify-center rounded-sm border border-[--ll-line] hover:border-[--ll-navy] text-[--ll-ink-soft] hover:text-[--ll-navy]" aria-label="Download" data-testid={`document-download-${d.id}`}><Download size={15} /></button>
                  <button type="button" onClick={() => onDelete(d)} className="w-10 h-10 inline-flex items-center justify-center rounded-sm border border-[--ll-line] hover:border-red-200 text-[--ll-ink-soft] hover:text-red-700" aria-label="Delete" data-testid={`document-delete-${d.id}`}><Trash2 size={15} /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Documents;
