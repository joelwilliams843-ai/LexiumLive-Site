import { Link } from "react-router-dom";
import { Instagram, Facebook, Twitter, Linkedin, Mail, MapPin, ArrowUpRight } from "lucide-react";
import Logo from "@/components/site/Logo";

const Footer = () => {
  const year = new Date().getFullYear();
  return (
    <footer className="bg-[--ll-stone] border-t border-[--ll-line] relative" data-testid="site-footer">
      <div className="ll-container pt-20 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-14 md:gap-10">
          <div className="md:col-span-5">
            <Link to="/" aria-label="Lexium Live home" data-testid="footer-logo-link" className="inline-block">
              <Logo height={64} />
            </Link>
            <p className="mt-8 text-[15px] leading-[1.7] text-[--ll-ink-soft] max-w-md">
              A concert, festival, theatrical and live events promotion corporation —
              producing premier experiences across the United States and internationally
              for more than four decades.
            </p>
            <div className="mt-10 flex items-center gap-3">
              {[
                { Icon: Instagram, href: "https://instagram.com", label: "Instagram" },
                { Icon: Facebook, href: "https://facebook.com", label: "Facebook" },
                { Icon: Twitter, href: "https://twitter.com", label: "Twitter / X" },
                { Icon: Linkedin, href: "https://linkedin.com", label: "LinkedIn" },
              ].map(({ Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  data-testid={`footer-social-${label.toLowerCase().split(" ")[0]}`}
                  className="w-10 h-10 inline-flex items-center justify-center rounded-full border border-[--ll-line] text-[--ll-ink-soft] transition-all duration-300 hover:border-[--ll-navy] hover:text-[--ll-navy] hover:-translate-y-0.5"
                >
                  <Icon size={16} strokeWidth={1.7} />
                </a>
              ))}
            </div>
          </div>

          <div className="md:col-span-3">
            <div className="ll-eyebrow">Explore</div>
            <ul className="mt-5 space-y-3">
              {[
                { to: "/", label: "Home" },
                { to: "/about", label: "Who We Are" },
                { to: "/services", label: "Services" },
                { to: "/talent", label: "Talent" },
                { to: "/events", label: "Events" },
                { to: "/contact", label: "Contact" },
              ].map((l) => (
                <li key={l.to}>
                  <Link
                    to={l.to}
                    data-testid={`footer-link-${l.label.toLowerCase().replace(/\s+/g, "-")}`}
                    className="text-[--ll-ink-soft] hover:text-[--ll-navy] transition-colors text-[15px]"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
              <li className="pt-2">
                <Link
                  to="/login"
                  data-testid="footer-link-operations-portal"
                  className="inline-flex items-center gap-2 text-[13px] tracking-[0.14em] uppercase font-semibold text-[--ll-navy] hover:gap-3 transition-all"
                >
                  Operations Portal <ArrowUpRight size={13} />
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <div className="ll-eyebrow">Contact</div>
            <ul className="mt-5 space-y-4 text-[15px]">
              <li className="flex items-start gap-3 text-[--ll-ink-soft]">
                <MapPin size={17} className="mt-1 text-[--ll-navy]" strokeWidth={1.6} />
                <span>Metropolitan Atlanta, Georgia — United States</span>
              </li>
              <li className="flex items-start gap-3">
                <Mail size={17} className="mt-1 text-[--ll-navy]" strokeWidth={1.6} />
                <div className="flex flex-col gap-1">
                  <a href="mailto:info@lexiumlive.com" className="text-[--ll-ink] hover:text-[--ll-navy] font-medium">info@lexiumlive.com</a>
                  <a href="mailto:sponsorships@lexiumlive.com" className="text-[--ll-ink-soft] hover:text-[--ll-navy]">sponsorships@lexiumlive.com</a>
                  <a href="mailto:careers@lexiumlive.com" className="text-[--ll-ink-soft] hover:text-[--ll-navy]">careers@lexiumlive.com</a>
                </div>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-[--ll-line] flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <p className="text-[13px] text-[--ll-ink-muted]">
            © {year} Lexium Live, Inc. All rights reserved.
          </p>
          <p className="text-[12px] tracking-[0.22em] uppercase text-[--ll-ink-muted] font-semibold">
            Concerts · Festivals · Theatrical · Live Events
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
