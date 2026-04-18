import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  TrendingUp, Users2, CalendarDays, FileText, AlertCircle,
  ArrowUpRight, Circle, Clock
} from "lucide-react";
import api from "@/lib/api";

const Stat = ({ label, value, sub, Icon, testid }) => (
  <div className="bg-[--ll-paper] border border-[--ll-line] rounded-sm p-6" data-testid={testid}>
    <div className="flex items-start justify-between">
      <div className="text-[11px] tracking-[0.2em] uppercase font-semibold text-[--ll-ink-muted]">
        {label}
      </div>
      {Icon && <Icon size={16} strokeWidth={1.6} className="text-[--ll-navy]" />}
    </div>
    <div className="mt-4 text-[32px] md:text-[38px] ll-display text-[--ll-ink] leading-none">{value}</div>
    {sub && <div className="mt-2 text-[13px] text-[--ll-ink-soft]">{sub}</div>}
  </div>
);

const StatusBadge = ({ status }) => {
  const map = {
    confirmed: "bg-green-50 text-green-800 border-green-200",
    contracted: "bg-green-50 text-green-800 border-green-200",
    hold: "bg-amber-50 text-amber-800 border-amber-200",
    prospect: "bg-[--ll-stone] text-[--ll-ink-soft] border-[--ll-line]",
    active: "bg-[#EEF3FF] text-[--ll-navy] border-[#D6E0F5]",
    pending: "bg-amber-50 text-amber-800 border-amber-200",
  };
  const cls = map[status?.toLowerCase()] || map.prospect;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm border text-[11px] font-semibold uppercase tracking-wide ${cls}`}>
      <Circle size={6} fill="currentColor" stroke="none" /> {status || "—"}
    </span>
  );
};

const fmtDate = (iso) => {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleDateString("en-US", {
      month: "short", day: "numeric", year: "numeric",
    });
  } catch { return iso; }
};

const fmtCurrency = (n) => `$${Number(n || 0).toLocaleString()}`;

const Overview = () => {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/stats/overview")
      .then((r) => setData(r.data))
      .catch((e) => setError(e?.response?.data?.detail || "Failed to load"));
  }, []);

  if (error) return <div className="text-red-700 p-4">{error}</div>;
  if (!data) return <div className="text-[--ll-ink-muted]">Loading…</div>;

  const { counts, revenue_potential, upcoming, recent_inquiries } = data;

  return (
    <div data-testid="dashboard-overview">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <div className="ll-eyebrow">Overview</div>
          <h1 className="ll-display text-[36px] md:text-[48px] leading-tight text-[--ll-ink] mt-3">
            Good to see you. <span className="italic">Here&apos;s today.</span>
          </h1>
        </div>
        <div className="flex gap-3">
          <Link to="/dashboard/events" className="ll-btn ll-btn-outline" data-testid="overview-cta-events">
            View all events
          </Link>
          <Link to="/dashboard/artists" className="ll-btn ll-btn-primary" data-testid="overview-cta-artists">
            Manage artists <ArrowUpRight size={16} />
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-5 mb-8">
        <Stat label="Active Artists" value={counts.active_artists} sub={`${counts.total_artists} total`} Icon={Users2} testid="stat-active-artists" />
        <Stat label="Upcoming Events" value={counts.upcoming_events} sub={`${counts.confirmed_events} confirmed`} Icon={CalendarDays} testid="stat-upcoming-events" />
        <Stat label="Revenue Potential" value={fmtCurrency(revenue_potential)} sub="Confirmed + Hold + Contracted" Icon={TrendingUp} testid="stat-revenue" />
        <Stat label="New Inquiries" value={counts.total_inquiries} sub={`${counts.total_documents} documents`} Icon={FileText} testid="stat-inquiries" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Upcoming events */}
        <div className="lg:col-span-2 bg-[--ll-paper] border border-[--ll-line] rounded-sm" data-testid="overview-upcoming">
          <div className="flex items-center justify-between p-5 border-b border-[--ll-line]">
            <div>
              <div className="ll-eyebrow">Upcoming</div>
              <div className="mt-1 text-[18px] font-semibold text-[--ll-ink]">Next events on the books</div>
            </div>
            <Link to="/dashboard/events" className="text-[12px] tracking-[0.14em] uppercase font-semibold text-[--ll-navy] hover:underline">View all</Link>
          </div>
          <div className="divide-y divide-[--ll-line]">
            {upcoming.length === 0 && (
              <div className="p-6 text-[--ll-ink-muted] text-[14px]">No upcoming events.</div>
            )}
            {upcoming.map((e) => (
              <Link
                key={e.id}
                to={`/dashboard/events`}
                className="flex items-center justify-between gap-4 p-5 hover:bg-[--ll-stone] transition-colors"
                data-testid={`overview-event-${e.id}`}
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-12 h-12 rounded-sm bg-[--ll-stone] border border-[--ll-line] flex flex-col items-center justify-center text-[--ll-navy] shrink-0">
                    <div className="text-[10px] tracking-[0.12em] uppercase font-semibold">
                      {new Date(e.date).toLocaleString("en-US", { month: "short" })}
                    </div>
                    <div className="text-[16px] font-bold leading-none">
                      {new Date(e.date).getDate()}
                    </div>
                  </div>
                  <div className="min-w-0">
                    <div className="font-semibold text-[--ll-ink] truncate">{e.title}</div>
                    <div className="text-[13px] text-[--ll-ink-soft] truncate">
                      {e.venue} · {e.location}
                    </div>
                  </div>
                </div>
                <StatusBadge status={e.status} />
              </Link>
            ))}
          </div>
        </div>

        {/* Recent inquiries */}
        <div className="bg-[--ll-paper] border border-[--ll-line] rounded-sm" data-testid="overview-inquiries">
          <div className="p-5 border-b border-[--ll-line]">
            <div className="ll-eyebrow">Inbox</div>
            <div className="mt-1 text-[18px] font-semibold text-[--ll-ink]">Recent inquiries</div>
          </div>
          <div className="divide-y divide-[--ll-line]">
            {recent_inquiries.length === 0 && (
              <div className="p-6 text-[--ll-ink-muted] text-[14px]">No inquiries yet.</div>
            )}
            {recent_inquiries.map((i) => (
              <div key={i.id} className="p-5" data-testid={`overview-inquiry-${i.id}`}>
                <div className="flex items-center gap-2 text-[11px] tracking-[0.18em] uppercase text-[--ll-ink-muted] font-semibold">
                  <Clock size={11} /> {fmtDate(i.created_at)}
                </div>
                <div className="mt-2 font-semibold text-[--ll-ink] text-[14px]">{i.name}</div>
                <div className="text-[12px] text-[--ll-ink-soft]">{i.email} · {i.project_type || "General"}</div>
                {i.message && (
                  <p className="mt-2 text-[13px] text-[--ll-ink-soft] line-clamp-2 leading-[1.5]">{i.message}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-8 bg-[--ll-paper] border border-[--ll-line] rounded-sm p-6 flex items-start gap-4" data-testid="overview-tip">
        <AlertCircle size={18} strokeWidth={1.7} className="text-[--ll-navy] mt-0.5 shrink-0" />
        <div>
          <div className="text-[14px] font-semibold text-[--ll-ink]">Operational insight</div>
          <div className="text-[14px] text-[--ll-ink-soft] leading-[1.6] mt-1">
            {counts.upcoming_events} shows on the books · {counts.active_artists} artists under active conversation ·
            tracking an estimated {fmtCurrency(revenue_potential)} in gross potential across confirmed, contracted, and held dates.
          </div>
        </div>
      </div>
    </div>
  );
};

export default Overview;
