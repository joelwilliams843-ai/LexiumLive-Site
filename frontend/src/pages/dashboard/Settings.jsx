import { useEffect, useState } from "react";
import api from "@/lib/api";
import { fmtDate } from "./_shared";
import { useAuth } from "@/context/AuthContext";
import { Shield, Palette, Users } from "lucide-react";

const Settings = () => {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (user?.role !== "admin") return;
    api.get("/users").then((r) => setUsers(r.data)).catch((e) => setErr(e?.response?.data?.detail || "Failed"));
  }, [user]);

  return (
    <div data-testid="dashboard-settings">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <div className="ll-eyebrow">Admin &amp; Settings</div>
          <h1 className="ll-display text-[36px] md:text-[44px] text-[--ll-ink] mt-3 leading-tight">Organization</h1>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-[--ll-paper] border border-[--ll-line] rounded-sm p-6" data-testid="settings-org">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-sm bg-[--ll-stone] flex items-center justify-center text-[--ll-navy]"><Palette size={16} /></div>
            <div>
              <div className="text-[11px] tracking-[0.16em] uppercase font-semibold text-[--ll-ink-muted]">Identity</div>
              <div className="text-[16px] font-semibold text-[--ll-ink]">Lexium Live, Inc.</div>
            </div>
          </div>
          <dl className="mt-6 space-y-3 text-[14px]">
            <Row label="Entity" value="Lexium Live, Inc." />
            <Row label="Headquarters" value="Metropolitan Atlanta, GA" />
            <Row label="Founded" value="1984" />
            <Row label="Primary contact" value="info@lexiumlive.com" />
          </dl>
        </div>

        <div className="bg-[--ll-paper] border border-[--ll-line] rounded-sm p-6" data-testid="settings-roles">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-sm bg-[--ll-stone] flex items-center justify-center text-[--ll-navy]"><Shield size={16} /></div>
            <div>
              <div className="text-[11px] tracking-[0.16em] uppercase font-semibold text-[--ll-ink-muted]">Roles</div>
              <div className="text-[16px] font-semibold text-[--ll-ink]">Permission model</div>
            </div>
          </div>
          <ul className="mt-6 space-y-3 text-[14px]">
            <li className="flex items-center justify-between gap-3">
              <span className="font-semibold text-[--ll-ink]">admin</span>
              <span className="text-[--ll-ink-soft] text-[13px]">Full access · user management</span>
            </li>
            <li className="flex items-center justify-between gap-3">
              <span className="font-semibold text-[--ll-ink]">staff</span>
              <span className="text-[--ll-ink-soft] text-[13px]">CRUD on artists / events / contacts</span>
            </li>
            <li className="flex items-center justify-between gap-3">
              <span className="font-semibold text-[--ll-ink]">viewer</span>
              <span className="text-[--ll-ink-soft] text-[13px]">Read-only reporting access</span>
            </li>
          </ul>
        </div>

        <div className="bg-[--ll-paper] border border-[--ll-line] rounded-sm p-6" data-testid="settings-status-labels">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-sm bg-[--ll-stone] flex items-center justify-center text-[--ll-navy]"><Users size={16} /></div>
            <div>
              <div className="text-[11px] tracking-[0.16em] uppercase font-semibold text-[--ll-ink-muted]">Labels</div>
              <div className="text-[16px] font-semibold text-[--ll-ink]">Event statuses</div>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            {["Prospect", "Hold", "Contracted", "Confirmed", "Archived"].map((s) => (
              <span key={s} className="px-3 py-1.5 rounded-sm bg-[--ll-stone] border border-[--ll-line] text-[12px] text-[--ll-ink-soft]">{s}</span>
            ))}
          </div>
        </div>
      </div>

      {user?.role === "admin" && (
        <div className="mt-8 bg-[--ll-paper] border border-[--ll-line] rounded-sm" data-testid="settings-users">
          <div className="p-5 border-b border-[--ll-line]">
            <div className="ll-eyebrow">User Management</div>
            <div className="mt-1 text-[18px] font-semibold text-[--ll-ink]">Team access</div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-[14px]">
              <thead>
                <tr className="text-left text-[11px] tracking-[0.16em] uppercase text-[--ll-ink-muted] bg-[--ll-stone]/50">
                  <th className="px-5 py-3 font-semibold">Name</th>
                  <th className="px-5 py-3 font-semibold">Email</th>
                  <th className="px-5 py-3 font-semibold">Role</th>
                  <th className="px-5 py-3 font-semibold">Created</th>
                </tr>
              </thead>
              <tbody>
                {users.length === 0 && <tr><td colSpan={4} className="p-10 text-center text-[--ll-ink-muted]">Loading…</td></tr>}
                {users.map((u) => (
                  <tr key={u.id} className="border-t border-[--ll-line]" data-testid={`user-row-${u.id}`}>
                    <td className="px-5 py-3 font-semibold text-[--ll-ink]">{u.name}</td>
                    <td className="px-5 py-3 text-[--ll-ink-soft]">{u.email}</td>
                    <td className="px-5 py-3">
                      <span className="px-2.5 py-1 rounded-sm border border-[#D6E0F5] bg-[#EEF3FF] text-[--ll-navy] text-[11px] font-semibold uppercase tracking-wide">{u.role}</span>
                    </td>
                    <td className="px-5 py-3 text-[--ll-ink-soft]">{fmtDate(u.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {err && <p className="p-4 text-[13px] text-red-700">{err}</p>}
        </div>
      )}
    </div>
  );
};

const Row = ({ label, value }) => (
  <div className="flex items-center justify-between gap-3">
    <dt className="text-[11px] tracking-[0.16em] uppercase text-[--ll-ink-muted] font-semibold">{label}</dt>
    <dd className="text-[--ll-ink] font-medium">{value}</dd>
  </div>
);

export default Settings;
