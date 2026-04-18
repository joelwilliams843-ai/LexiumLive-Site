import { useState } from "react";
import { NavLink, Link, Outlet, useLocation } from "react-router-dom";
import {
  LayoutDashboard, Users2, CalendarDays, Building2, FolderOpen,
  BarChart3, CalendarRange, Settings, LogOut, ChevronDown, ChevronRight,
  Bell, Search, Menu, X
} from "lucide-react";
import Logo from "@/components/site/Logo";
import { useAuth } from "@/context/AuthContext";

const NAV = [
  {
    group: "Operations",
    items: [
      { to: "/dashboard", label: "Overview", Icon: LayoutDashboard, end: true },
      { to: "/dashboard/artists", label: "Artists", Icon: Users2 },
      { to: "/dashboard/events", label: "Events", Icon: CalendarDays },
      { to: "/dashboard/calendar", label: "Calendar", Icon: CalendarRange },
    ],
  },
  {
    group: "Network",
    items: [
      { to: "/dashboard/contacts", label: "Contacts", Icon: Building2 },
      { to: "/dashboard/documents", label: "Documents", Icon: FolderOpen },
    ],
  },
  {
    group: "Insights",
    items: [
      { to: "/dashboard/reports", label: "Reports", Icon: BarChart3 },
    ],
  },
  {
    group: "Admin",
    items: [
      { to: "/dashboard/settings", label: "Settings", Icon: Settings },
    ],
  },
];

const Sidebar = ({ onNavigate }) => {
  const { user, logout } = useAuth();
  const [collapsed, setCollapsed] = useState({});

  return (
    <aside
      className="w-full lg:w-[260px] bg-[--ll-paper] border-r border-[--ll-line] flex flex-col h-screen sticky top-0"
      data-testid="dashboard-sidebar"
    >
      <div className="h-20 px-5 flex items-center border-b border-[--ll-line]">
        <Link to="/dashboard" onClick={onNavigate} className="flex items-center" aria-label="Dashboard home" data-testid="sidebar-logo-link">
          <Logo height={40} />
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-5">
        {NAV.map((group) => {
          const open = !collapsed[group.group];
          return (
            <div key={group.group} className="mb-6">
              <button
                onClick={() => setCollapsed((c) => ({ ...c, [group.group]: !c[group.group] }))}
                className="w-full flex items-center justify-between px-3 mb-2 text-[11px] tracking-[0.22em] uppercase font-semibold text-[--ll-ink-muted] hover:text-[--ll-ink]"
                data-testid={`sidebar-group-${group.group.toLowerCase()}`}
              >
                {group.group}
                {open ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
              </button>
              {open && (
                <ul className="space-y-0.5">
                  {group.items.map(({ to, label, Icon, end }) => (
                    <li key={to}>
                      <NavLink
                        to={to}
                        end={end}
                        onClick={onNavigate}
                        data-testid={`sidebar-link-${label.toLowerCase()}`}
                        className={({ isActive }) =>
                          `flex items-center gap-3 px-3 py-2.5 rounded-sm text-[14px] font-medium transition-colors ${
                            isActive
                              ? "bg-[--ll-navy] text-white"
                              : "text-[--ll-ink] hover:bg-[--ll-stone]"
                          }`
                        }
                      >
                        <Icon size={16} strokeWidth={1.8} />
                        {label}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </nav>

      <div className="border-t border-[--ll-line] p-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-[--ll-navy] text-white flex items-center justify-center text-[13px] font-semibold">
            {(user?.name || user?.email || "?").charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[13px] font-semibold truncate text-[--ll-ink]" data-testid="sidebar-user-name">
              {user?.name || user?.email}
            </div>
            <div className="text-[11px] uppercase tracking-[0.14em] text-[--ll-ink-muted]">
              {user?.role || "staff"}
            </div>
          </div>
          <button
            type="button"
            onClick={logout}
            className="w-9 h-9 inline-flex items-center justify-center rounded-sm border border-[--ll-line] text-[--ll-ink-soft] hover:text-[--ll-navy] hover:border-[--ll-navy] transition-colors"
            aria-label="Sign out"
            data-testid="sidebar-logout"
          >
            <LogOut size={15} strokeWidth={1.7} />
          </button>
        </div>
      </div>
    </aside>
  );
};

const TopBar = ({ onOpenSidebar }) => {
  const location = useLocation();
  const crumb = (() => {
    const parts = location.pathname.replace(/^\/dashboard\/?/, "").split("/").filter(Boolean);
    if (parts.length === 0) return "Overview";
    return parts[0].charAt(0).toUpperCase() + parts[0].slice(1);
  })();
  return (
    <div className="sticky top-0 z-20 h-16 bg-[--ll-paper]/95 backdrop-blur border-b border-[--ll-line] flex items-center px-5 md:px-8 gap-4" data-testid="dashboard-topbar">
      <button
        type="button"
        onClick={onOpenSidebar}
        className="lg:hidden inline-flex w-10 h-10 items-center justify-center rounded-sm border border-[--ll-line]"
        aria-label="Open navigation"
        data-testid="dashboard-topbar-menu"
      >
        <Menu size={18} />
      </button>

      <nav className="flex items-center gap-2 text-[13px] text-[--ll-ink-soft]">
        <Link to="/dashboard" className="hover:text-[--ll-ink]">Dashboard</Link>
        <span className="text-[--ll-ink-muted]">/</span>
        <span className="text-[--ll-ink] font-semibold">{crumb}</span>
      </nav>

      <div className="ml-auto flex items-center gap-3">
        <div className="hidden md:flex items-center bg-[--ll-stone] px-3 py-2 rounded-sm gap-2 w-72">
          <Search size={15} className="text-[--ll-ink-muted]" />
          <input
            type="text"
            placeholder="Search artists, events, contacts…"
            className="bg-transparent outline-none text-[13px] text-[--ll-ink] placeholder:text-[--ll-ink-muted] w-full"
            data-testid="dashboard-global-search"
          />
        </div>
        <button
          type="button"
          className="w-10 h-10 inline-flex items-center justify-center rounded-sm border border-[--ll-line] text-[--ll-ink-soft] relative"
          aria-label="Notifications"
          data-testid="dashboard-bell"
        >
          <Bell size={15} />
          <span className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-[--ll-navy]" />
        </button>
      </div>
    </div>
  );
};

const DashboardLayout = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  return (
    <div className="min-h-screen bg-[--ll-bg]" data-testid="dashboard-root">
      <div className="flex">
        {/* Desktop sidebar */}
        <div className="hidden lg:block">
          <Sidebar />
        </div>

        {/* Mobile drawer */}
        {mobileOpen && (
          <div className="lg:hidden fixed inset-0 z-40 flex" data-testid="dashboard-mobile-drawer">
            <div
              className="fixed inset-0 bg-[--ll-ink]/40 backdrop-blur-sm"
              onClick={() => setMobileOpen(false)}
              aria-hidden="true"
            />
            <div className="relative z-50 w-[280px] bg-[--ll-paper] shadow-xl">
              <div className="flex items-center justify-end p-3">
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="w-10 h-10 inline-flex items-center justify-center rounded-sm border border-[--ll-line]"
                  aria-label="Close navigation"
                  data-testid="dashboard-close-drawer"
                >
                  <X size={16} />
                </button>
              </div>
              <Sidebar onNavigate={() => setMobileOpen(false)} />
            </div>
          </div>
        )}

        <div className="flex-1 min-w-0">
          <TopBar onOpenSidebar={() => setMobileOpen(true)} />
          <main className="p-5 md:p-8">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
};

export default DashboardLayout;
