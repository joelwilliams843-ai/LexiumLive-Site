import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import api from "@/lib/api";
import { StatusBadge, fmtDate } from "./_shared";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const CalendarPage = () => {
  const [events, setEvents] = useState([]);
  const [cursor, setCursor] = useState(() => {
    const d = new Date(); d.setDate(1); d.setHours(0,0,0,0); return d;
  });

  useEffect(() => {
    api.get("/events").then((r) => setEvents(r.data)).catch(() => {});
  }, []);

  const { year, month, monthLabel, cells } = useMemo(() => {
    const y = cursor.getFullYear();
    const m = cursor.getMonth();
    const first = new Date(y, m, 1);
    const startDow = first.getDay();
    const last = new Date(y, m + 1, 0).getDate();
    const list = [];
    for (let i = 0; i < startDow; i++) list.push(null);
    for (let d = 1; d <= last; d++) list.push(new Date(y, m, d));
    while (list.length % 7 !== 0) list.push(null);
    return {
      year: y, month: m,
      monthLabel: first.toLocaleString("en-US", { month: "long", year: "numeric" }),
      cells: list,
    };
  }, [cursor]);

  const eventsByDay = useMemo(() => {
    const map = {};
    events.forEach((e) => {
      if (!e.date) return;
      const d = new Date(e.date);
      if (d.getFullYear() !== year || d.getMonth() !== month) return;
      const key = d.getDate();
      if (!map[key]) map[key] = [];
      map[key].push(e);
    });
    return map;
  }, [events, year, month]);

  const go = (delta) => {
    const d = new Date(cursor); d.setMonth(d.getMonth() + delta); setCursor(d);
  };

  return (
    <div data-testid="dashboard-calendar">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <div className="ll-eyebrow">Calendar</div>
          <h1 className="ll-display text-[36px] md:text-[44px] text-[--ll-ink] mt-3 leading-tight">Master schedule</h1>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => go(-1)} className="w-10 h-10 inline-flex items-center justify-center rounded-sm border border-[--ll-line] hover:border-[--ll-navy]" aria-label="Previous month" data-testid="cal-prev">
            <ChevronLeft size={16} />
          </button>
          <div className="min-w-[200px] text-center text-[14px] font-semibold text-[--ll-ink] uppercase tracking-wide" data-testid="cal-month">{monthLabel}</div>
          <button onClick={() => go(1)} className="w-10 h-10 inline-flex items-center justify-center rounded-sm border border-[--ll-line] hover:border-[--ll-navy]" aria-label="Next month" data-testid="cal-next">
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <div className="bg-[--ll-paper] border border-[--ll-line] rounded-sm overflow-hidden">
        <div className="grid grid-cols-7 border-b border-[--ll-line] bg-[--ll-stone]/50">
          {WEEKDAYS.map((d) => (
            <div key={d} className="px-3 py-2 text-[11px] tracking-[0.18em] uppercase font-semibold text-[--ll-ink-muted]">{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7">
          {cells.map((d, i) => (
            <div key={i} className="min-h-[112px] border-t border-r border-[--ll-line] p-2 bg-[--ll-paper] relative last:border-r-0 [&:nth-child(7n)]:border-r-0">
              {d && (
                <>
                  <div className="text-[12px] font-semibold text-[--ll-ink-muted]">{d.getDate()}</div>
                  <div className="mt-1 space-y-1">
                    {(eventsByDay[d.getDate()] || []).map((e) => (
                      <div
                        key={e.id}
                        className="px-1.5 py-1 rounded-sm bg-[--ll-navy]/5 border border-[--ll-navy]/10 text-[11px] text-[--ll-ink] truncate hover:bg-[--ll-navy] hover:text-white cursor-pointer"
                        title={`${e.title} · ${e.venue}`}
                        data-testid={`cal-event-${e.id}`}
                      >
                        {e.title}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 bg-[--ll-paper] border border-[--ll-line] rounded-sm">
        <div className="p-5 border-b border-[--ll-line]">
          <div className="ll-eyebrow">This Month</div>
          <div className="mt-1 text-[18px] font-semibold text-[--ll-ink]">Events in {monthLabel}</div>
        </div>
        <div className="divide-y divide-[--ll-line]">
          {events.filter((e) => {
            if (!e.date) return false;
            const d = new Date(e.date);
            return d.getFullYear() === year && d.getMonth() === month;
          }).map((e) => (
            <div key={e.id} className="flex items-center justify-between p-5 gap-4" data-testid={`cal-list-${e.id}`}>
              <div>
                <div className="font-semibold text-[--ll-ink]">{e.title}</div>
                <div className="text-[13px] text-[--ll-ink-soft]">{fmtDate(e.date)} · {e.venue} · {e.location}</div>
              </div>
              <StatusBadge status={e.status} />
            </div>
          ))}
          {events.filter((e) => {
            if (!e.date) return false;
            const d = new Date(e.date);
            return d.getFullYear() === year && d.getMonth() === month;
          }).length === 0 && (
            <div className="p-6 text-[--ll-ink-muted] text-[14px]">No events this month.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CalendarPage;
