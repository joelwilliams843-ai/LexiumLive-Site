import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, X, LogIn } from "lucide-react";
import Logo from "@/components/site/Logo";

const NAV = [
  { to: "/", label: "Home" },
  { to: "/about", label: "Who We Are" },
  { to: "/services", label: "Services" },
  { to: "/talent", label: "Talent" },
  { to: "/events", label: "Events" },
  { to: "/contact", label: "Contact" },
];

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.body.classList.toggle("ll-menu-open", open);
    return () => document.body.classList.remove("ll-menu-open");
  }, [open]);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 bg-[--ll-paper] ${
        scrolled
          ? "border-b border-[--ll-line] shadow-[0_1px_0_rgba(14,22,41,0.04)]"
          : "border-b border-transparent"
      }`}
      data-testid="site-navbar"
    >
      <div className="ll-container flex items-center justify-between h-20 md:h-24 gap-4">
        <Link to="/" className="flex items-center shrink-0" data-testid="nav-logo-link" aria-label="Lexium Live home">
          <Logo height={48} />
        </Link>

        <nav className="hidden lg:flex items-center gap-8 xl:gap-10">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              data-testid={`nav-link-${item.label.toLowerCase().replace(/\s+/g, "-")}`}
              className={({ isActive }) =>
                `relative text-[12px] xl:text-[13px] font-semibold tracking-[0.14em] uppercase transition-colors duration-200 whitespace-nowrap ${
                  isActive ? "text-[--ll-navy]" : "text-[--ll-ink] hover:text-[--ll-navy]"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {item.label}
                  <span
                    className={`absolute left-0 -bottom-2 h-[1.5px] bg-[--ll-navy] transition-all duration-500 ${
                      isActive ? "w-full" : "w-0"
                    }`}
                  />
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-3">
          <Link
            to="/login"
            className="inline-flex items-center gap-2 px-4 py-2 text-[12px] font-semibold tracking-[0.14em] uppercase text-[--ll-ink] hover:text-[--ll-navy] transition-colors border border-[--ll-line] rounded-sm whitespace-nowrap"
            data-testid="nav-client-login"
          >
            <LogIn size={14} strokeWidth={1.8} />
            Client Login
          </Link>
          <Link to="/contact" className="ll-btn ll-btn-primary" data-testid="nav-cta-book">
            Book an Event
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-sm border border-[--ll-line] text-[--ll-ink]"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          data-testid="mobile-menu-toggle"
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile drawer */}
      <div
        className={`lg:hidden fixed inset-0 top-20 bg-[--ll-paper] transition-all duration-500 ease-out ${
          open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        data-testid="mobile-menu-drawer"
      >
        <div className="ll-container py-10 flex flex-col gap-2 overflow-y-auto max-h-[calc(100vh-5rem)]">
          {NAV.map((item, i) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              data-testid={`mobile-nav-link-${item.label.toLowerCase().replace(/\s+/g, "-")}`}
              className={({ isActive }) =>
                `py-4 border-b border-[--ll-line] text-2xl font-semibold tracking-tight transition-colors ${
                  isActive ? "text-[--ll-navy]" : "text-[--ll-ink]"
                }`
              }
              style={{ transitionDelay: `${i * 40}ms` }}
            >
              {item.label}
            </NavLink>
          ))}
          <Link to="/login" className="py-4 text-xl font-semibold text-[--ll-ink] flex items-center gap-3" data-testid="mobile-client-login">
            <LogIn size={18} /> Client Login
          </Link>
          <Link
            to="/contact"
            className="ll-btn ll-btn-primary ll-btn-lg mt-6 w-full"
            data-testid="mobile-cta-book"
          >
            Book an Event
          </Link>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
