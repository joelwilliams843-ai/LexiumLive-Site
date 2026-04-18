import { useEffect, useState } from "react";
import { Download, BarChart3 } from "lucide-react";
import api from "@/lib/api";
import { StatusBadge, fmtDate, fmtCurrency, fmtRange, toCsv } from "./_shared";

const Tab = ({ active, children, onClick, testid }) => (
  <button
    type="button"
    onClick={onClick}
    className={`px-5 py-2.5 text-[13px] font-semibold tracking-wide transition-colors border-b-2 ${
      active ? "border-[--ll-navy] text-[--ll-navy]" : "border-transparent text-[--ll-ink-soft] hover:text-[--ll-ink]"
    }`}
    data-testid={testid}
  >
    {children}
  </button>
);

const Reports = () => {
  const [tab, setTab] = useState("events");
  const [events, setEvents] = useState([]);
  const [artists, setArtists] = useState([]);
  const [stats, setStats] = useState(null);
  const [statusFilter, setStatusFilter] = useState("");

  useEffect(() => {
    api.get("/reports/events").then((r) => setEvents(r.data.rows || [])).catch(() => {});
    api.get("/reports/artists").then((r) => setArtists(r.data.rows || [])).catch(() => {});
    api.get("/stats/overview").then((r) => setStats(r.data)).catch(() => {});
  }, []);

  const filteredEvents = statusFilter ? events.filter((e) => e.status === statusFilter) : events;

  const totalCapacity = filteredEvents.reduce((s, e) => s + (e.capacity || 0), 0);
  const totalRevenue = filteredEvents.reduce((s, e) => s + (e.capacity || 0) * (e.ticket_price_max || 0), 0);

  return (
    <div data-testid="dashboard-reports">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <div className="ll-eyebrow">Reports</div>
          <h1 className="ll-display text-[36px] md:text-[44px] text-[--ll-ink] mt-3 leading-tight">Analytics &amp; exports</h1>
        </div>
      </div>

      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-5 mb-8">
          <div className="bg-[--ll-paper] border border-[--ll-line] rounded-sm p-5">
            <div className="text-[11px] tracking-[0.2em] uppercase font-semibold text-[--ll-ink-muted]">Revenue Potential</div>
            <div className="mt-3 text-[26px] ll-display text-[--ll-ink] leading-none">{fmtCurrency(stats.revenue_potential)}</div>
          </div>
          <div className="bg-[--ll-paper] border border-[--ll-line] rounded-sm p-5">
            <div className="text-[11px] tracking-[0.2em] uppercase font-semibold text-[--ll-ink-muted]">Total Events</div>
            <div className="mt-3 text-[26px] ll-display text-[--ll-ink] leading-none">{stats.counts.total_events}</div>
          </div>
          <div className="bg-[--ll-paper] border border-[--ll-line] rounded-sm p-5">
            <div className="text-[11px] tracking-[0.2em] uppercase font-semibold text-[--ll-ink-muted]">Confirmed</div>
            <div className="mt-3 text-[26px] ll-display text-[--ll-ink] leading-none">{stats.counts.confirmed_events}</div>
          </div>
          <div className="bg-[--ll-paper] border border-[--ll-line] rounded-sm p-5">
            <div className="text-[11px] tracking-[0.2em] uppercase font-semibold text-[--ll-ink-muted]">Active Artists</div>
            <div className="mt-3 text-[26px] ll-display text-[--ll-ink] leading-none">{stats.counts.active_artists}</div>
          </div>
        </div>
      )}

      <div className="bg-[--ll-paper] border border-[--ll-line] rounded-sm">
        <div className="border-b border-[--ll-line] flex items-center px-3">
          <Tab active={tab === "events"} onClick={() => setTab("events")} testid="reports-tab-events">Event Report</Tab>
          <Tab active={tab === "artists"} onClick={() => setTab("artists")} testid="reports-tab-artists">Artist Report</Tab>
          <div className="ml-auto flex items-center gap-3 p-3">
            {tab === "events" && (
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="ll-input bg-transparent !py-1.5 !px-3 !border !border-[--ll-line] rounded-sm text-[13px]" data-testid="reports-filter-status">
                <option value="">All statuses</option>
                <option value="prospect">Prospect</option>
                <option value="hold">Hold</option>
                <option value="contracted">Contracted</option>
                <option value="confirmed">Confirmed</option>
              </select>
            )}
            <button onClick={() => toCsv(tab === "events" ? filteredEvents : artists, `lexium-${tab}-report.csv`)} className="ll-btn ll-btn-outline" data-testid="reports-export">
              <Download size={15} /> Export CSV
            </button>
          </div>
        </div>

        {tab === "events" ? (
          <div className="overflow-x-auto">
            <table className="w-full text-[14px]">
              <thead>
                <tr className="text-left text-[11px] tracking-[0.16em] uppercase text-[--ll-ink-muted] bg-[--ll-stone]/50">
                  <th className="px-5 py-3 font-semibold">Event</th>
                  <th className="px-5 py-3 font-semibold">Date</th>
                  <th className="px-5 py-3 font-semibold">Venue</th>
                  <th className="px-5 py-3 font-semibold">Capacity</th>
                  <th className="px-5 py-3 font-semibold">Ticket $</th>
                  <th className="px-5 py-3 font-semibold">Potential</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredEvents.length === 0 && <tr><td colSpan={7} className="p-10 text-center text-[--ll-ink-muted]">No events match.</td></tr>}
                {filteredEvents.map((e) => (
                  <tr key={e.id} className="border-t border-[--ll-line]" data-testid={`report-event-${e.id}`}>
                    <td className="px-5 py-3">
                      <div className="font-semibold text-[--ll-ink]">{e.title}</div>
                      <div className="text-[12px] text-[--ll-ink-muted]">{(e.artists || []).join(", ")}</div>
                    </td>
                    <td className="px-5 py-3 text-[--ll-ink-soft] whitespace-nowrap">{fmtDate(e.date)}</td>
                    <td className="px-5 py-3">
                      <div className="text-[--ll-ink]">{e.venue || "—"}</div>
                      <div className="text-[12px] text-[--ll-ink-muted]">{e.location}</div>
                    </td>
                    <td className="px-5 py-3 tabular-nums text-[--ll-ink]">{(e.capacity || 0).toLocaleString()}</td>
                    <td className="px-5 py-3 tabular-nums text-[--ll-ink-soft]">{fmtRange(e.ticket_price_min, e.ticket_price_max)}</td>
                    <td className="px-5 py-3 tabular-nums font-semibold text-[--ll-ink]">{fmtCurrency((e.capacity || 0) * (e.ticket_price_max || 0))}</td>
                    <td className="px-5 py-3"><StatusBadge status={e.status} /></td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-[--ll-line] bg-[--ll-stone]/40 font-semibold text-[--ll-ink]">
                  <td className="px-5 py-3" colSpan={3}>Totals ({filteredEvents.length} events)</td>
                  <td className="px-5 py-3 tabular-nums">{totalCapacity.toLocaleString()}</td>
                  <td></td>
                  <td className="px-5 py-3 tabular-nums">{fmtCurrency(totalRevenue)}</td>
                  <td></td>
                </tr>
              </tfoot>
            </table>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[14px]">
              <thead>
                <tr className="text-left text-[11px] tracking-[0.16em] uppercase text-[--ll-ink-muted] bg-[--ll-stone]/50">
                  <th className="px-5 py-3 font-semibold">Artist</th>
                  <th className="px-5 py-3 font-semibold">Agency</th>
                  <th className="px-5 py-3 font-semibold">Genre</th>
                  <th className="px-5 py-3 font-semibold">Quote Range</th>
                  <th className="px-5 py-3 font-semibold">Events</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {artists.length === 0 && <tr><td colSpan={6} className="p-10 text-center text-[--ll-ink-muted]">No artists yet.</td></tr>}
                {artists.map((a) => (
                  <tr key={a.id} className="border-t border-[--ll-line]" data-testid={`report-artist-${a.id}`}>
                    <td className="px-5 py-3 font-semibold text-[--ll-ink]">{a.name}</td>
                    <td className="px-5 py-3 text-[--ll-ink-soft]">{a.agency || "—"}</td>
                    <td className="px-5 py-3 text-[--ll-ink-soft]">{a.genre}</td>
                    <td className="px-5 py-3 tabular-nums text-[--ll-ink]">{fmtRange(a.quote_min, a.quote_max)}</td>
                    <td className="px-5 py-3 tabular-nums text-[--ll-ink]">{a.event_count || 0}</td>
                    <td className="px-5 py-3"><StatusBadge status={a.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Reports;
