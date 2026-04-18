import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import Logo from "@/components/site/Logo";

const NAV = [
  { to: "/", label: "Home" },
  { to: "/about", label: "Who We Are" },
  { to: "/services", label: "Services" },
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
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? "bg-[--ll-paper] border-b border-[--ll-line]"
          : "bg-transparent border-b border-transparent"
      }`}
      data-testid="site-navbar"
    >
      <div className="ll-container flex items-center justify-between h-20 md:h-24">
        <Link to="/" className="flex items-center" data-testid="nav-logo-link" aria-label="Lexium Live home">
          <Logo variant="dark" className="text-[22px] md:text-[26px]" />
        </Link>

        <nav className="hidden md:flex items-center gap-10">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              data-testid={`nav-link-${item.label.toLowerCase().replace(/\s+/g, "-")}`}
              className={({ isActive }) =>
                `relative text-[13px] font-semibold tracking-[0.14em] uppercase transition-colors duration-200 ${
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

        <div className="hidden md:flex items-center">
          <Link to="/contact" className="ll-btn ll-btn-primary" data-testid="nav-cta-book">
            Book an Event
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-sm border border-[--ll-line] text-[--ll-ink]"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          data-testid="mobile-menu-toggle"
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile drawer */}
      <div
        className={`md:hidden fixed inset-0 top-20 bg-[--ll-paper] transition-all duration-500 ease-out ${
          open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        data-testid="mobile-menu-drawer"
      >
        <div className="ll-container py-10 flex flex-col gap-2">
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
          <Link
            to="/contact"
            className="ll-btn ll-btn-primary ll-btn-lg mt-8 w-full"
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
