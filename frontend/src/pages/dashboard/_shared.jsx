import { Circle } from "lucide-react";

export const STATUS_COLORS = {
  confirmed: "bg-green-50 text-green-800 border-green-200",
  contracted: "bg-green-50 text-green-800 border-green-200",
  hold: "bg-amber-50 text-amber-800 border-amber-200",
  prospect: "bg-[--ll-stone] text-[--ll-ink-soft] border-[--ll-line]",
  active: "bg-[#EEF3FF] text-[--ll-navy] border-[#D6E0F5]",
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  archived: "bg-[--ll-stone] text-[--ll-ink-muted] border-[--ll-line]",
};

export const StatusBadge = ({ status }) => {
  const key = (status || "").toLowerCase();
  const cls = STATUS_COLORS[key] || STATUS_COLORS.prospect;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm border text-[11px] font-semibold uppercase tracking-wide ${cls}`}>
      <Circle size={6} fill="currentColor" stroke="none" /> {status || "—"}
    </span>
  );
};

export const fmtDate = (iso, opts) => {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleDateString("en-US", opts || { month: "short", day: "numeric", year: "numeric" });
  } catch { return iso; }
};

export const fmtCurrency = (n) => `$${Number(n || 0).toLocaleString()}`;

export const fmtRange = (min, max) => {
  if (!min && !max) return "—";
  if (min && max) return `$${Number(min).toLocaleString()} – $${Number(max).toLocaleString()}`;
  return fmtCurrency(max || min);
};

export const toCsv = (rows, filename) => {
  if (!rows || rows.length === 0) return;
  const keys = Array.from(
    rows.reduce((set, r) => {
      Object.keys(r || {}).forEach((k) => set.add(k));
      return set;
    }, new Set())
  );
  const esc = (v) => {
    if (v == null) return "";
    const s = Array.isArray(v) ? v.join("; ") : String(v);
    if (s.includes(",") || s.includes('"') || s.includes("\n")) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };
  const csv = [keys.join(","), ...rows.map((r) => keys.map((k) => esc(r[k])).join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename || "export.csv";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};
