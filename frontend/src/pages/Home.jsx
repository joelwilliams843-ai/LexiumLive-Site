import { Link } from "react-router-dom";
import { ArrowUpRight, ArrowRight } from "lucide-react";
import useReveal from "@/hooks/useReveal";
import { IMAGES, SERVICES } from "@/data/content";

/* ---------------- HERO ---------------- */
const Hero = () => {
  return (
    <section className="relative w-full min-h-[100svh] overflow-hidden flex items-end" data-testid="hero-section">
      <div className="absolute inset-0">
        <img
          src={IMAGES.heroCrowd}
          alt="Concert crowd under stage lighting"
          className="w-full h-full object-cover ll-kenburns"
          loading="eager"
        />
        <div className="absolute inset-0 ll-gradient-overlay" />
        <div className="ll-noise" />
      </div>

      <div className="relative z-10 w-full ll-container pt-32 md:pt-40 pb-20 md:pb-28">
        <div className="max-w-4xl">
          <div className="flex items-center gap-3 mb-6 md:mb-8 ll-reveal is-visible">
            <span className="inline-block w-10 h-[1px] bg-white/70" />
            <span className="text-[11px] tracking-[0.3em] uppercase text-white/80 font-semibold">
              Lexium Live · Est. Legacy
            </span>
          </div>
          <h1
            className="ll-display text-white text-[36px] sm:text-[52px] md:text-[76px] lg:text-[92px] leading-[1.02] md:leading-[0.98] font-[400]"
            data-testid="hero-headline"
          >
            Where Entertainment
            <span className="block italic text-white/90">&amp; Talent Meet</span>
            <span className="block">Appreciation.</span>
          </h1>
          <p className="mt-6 md:mt-8 max-w-xl text-white/80 text-[15px] md:text-[18px] leading-[1.6]">
            Premium live event production, talent buying, and event management — delivered
            with the discipline of a legacy promoter and the taste of a modern agency.
          </p>
          <div className="mt-8 md:mt-10 flex flex-wrap items-center gap-4">
            <Link to="/services" className="ll-btn ll-btn-ghost ll-btn-lg" data-testid="hero-cta-services">
              Explore Services <ArrowUpRight size={18} strokeWidth={1.8} />
            </Link>
            <Link to="/contact" className="ll-btn ll-btn-ghost ll-btn-lg" data-testid="hero-cta-contact">
              Get in Touch
            </Link>
          </div>
        </div>
      </div>

      <div className="absolute bottom-8 right-6 md:right-10 z-10 hidden md:flex items-center gap-3 text-white/70 text-[11px] tracking-[0.28em] uppercase">
        <span className="w-10 h-[1px] bg-white/40" />
        Scroll
      </div>
    </section>
  );
};

/* ---------------- TRUST STRIP ---------------- */
const TrustStrip = () => {
  const items = [
    "40+ Years of Experience",
    "National & International Events",
    "Concerts · Festivals · Theatrical",
    "Production · Talent · Sponsorship",
    "Atlanta, GA · Worldwide",
  ];
  const loop = [...items, ...items];
  return (
    <section className="bg-[--ll-navy-900] border-y border-white/10 py-5 overflow-hidden" data-testid="trust-strip">
      <div className="ll-marquee-track">
        {loop.map((t, i) => (
          <div key={i} className="flex items-center gap-16">
            <span className="text-white/80 text-[13px] md:text-[14px] tracking-[0.22em] uppercase font-semibold whitespace-nowrap">
              {t}
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-[--ll-blue]" />
          </div>
        ))}
      </div>
    </section>
  );
};

/* ---------------- INTRO / WHAT WE DO ---------------- */
const Intro = () => {
  const [ref] = useReveal();
  return (
    <section ref={ref} className="ll-section ll-reveal" data-testid="intro-section">
      <div className="ll-container grid grid-cols-1 lg:grid-cols-12 gap-14 items-start">
        <div className="lg:col-span-4">
          <div className="ll-eyebrow">Who We Are</div>
          <h2 className="ll-display mt-6 text-[40px] md:text-[54px] leading-[1.03] text-[--ll-ink]">
            A legacy promoter, built for the modern stage.
          </h2>
        </div>
        <div className="lg:col-span-7 lg:col-start-6">
          <p className="text-[18px] md:text-[20px] leading-[1.55] text-[--ll-ink-soft]">
            Lexium Live, Inc. is a concert, festival, theatrical and live events promotion
            corporation producing premier experiences across the United States and
            internationally. For more than four decades, our team has delivered the full
            spectrum of production, talent and marketing services — anchored by a single
            philosophy.
          </p>
          <p className="mt-8 text-[17px] leading-[1.7] text-[--ll-ink-soft]">
            The live experience evolves. The discipline behind it shouldn&apos;t. We build
            shows that feel inevitable for the fans and frictionless for the artists.
          </p>
          <Link to="/about" className="ll-link mt-10" data-testid="intro-cta-about">
            More About Us <ArrowRight size={15} strokeWidth={2} />
          </Link>
        </div>
      </div>
    </section>
  );
};

/* ---------------- SERVICES ---------------- */
const ServicesPreview = () => {
  const [ref] = useReveal();
  const featured = SERVICES.slice(0, 6);
  return (
    <section
      ref={ref}
      className="ll-reveal bg-[--ll-stone] ll-section border-y border-[--ll-line]"
      data-testid="services-preview"
    >
      <div className="ll-container">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-8 mb-16">
          <div>
            <div className="ll-eyebrow">What We Do</div>
            <h2 className="ll-display mt-5 text-[40px] md:text-[56px] leading-[1.03] text-[--ll-ink] max-w-[14ch]">
              A full-service partner for live entertainment.
            </h2>
          </div>
          <Link to="/services" className="ll-link self-start md:self-end" data-testid="services-cta-all">
            All Services <ArrowRight size={15} strokeWidth={2} />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-[--ll-line] rounded-[--ll-radius-lg] overflow-hidden">
          {featured.map((s) => (
            <Link
              key={s.slug}
              to="/services"
              data-testid={`service-card-${s.slug}`}
              className="group relative bg-[--ll-paper] p-8 md:p-10 flex flex-col justify-between min-h-[280px] transition-colors duration-300 hover:bg-white"
            >
              <div className="flex items-start justify-between">
                <span className="text-[12px] tracking-[0.26em] uppercase font-semibold text-[--ll-ink-muted]">
                  {String(featured.indexOf(s) + 1).padStart(2, "0")}
                </span>
                <ArrowUpRight
                  size={20}
                  strokeWidth={1.6}
                  className="text-[--ll-ink-muted] transition-all duration-500 group-hover:text-[--ll-navy] group-hover:translate-x-1 group-hover:-translate-y-1"
                />
              </div>
              <div className="mt-16">
                <h3 className="text-[22px] md:text-[24px] font-semibold tracking-tight text-[--ll-ink] leading-tight">
                  {s.title}
                </h3>
                <p className="mt-4 text-[14px] text-[--ll-ink-soft] leading-[1.65] line-clamp-3">
                  {s.short}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

/* ---------------- VISUAL EXPERIENCE ---------------- */
const VisualExperience = () => {
  return (
    <section className="relative h-[560px] md:h-[720px] w-full overflow-hidden" data-testid="visual-experience">
      <img
        src={IMAGES.stageLights}
        alt="Stage lighting across a live performance"
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 ll-gradient-overlay" />
      <div className="absolute inset-0 ll-noise" />
      <div className="relative z-10 h-full ll-container flex items-end pb-20 md:pb-28">
        <div className="max-w-3xl">
          <div className="ll-eyebrow !text-white/70">The Live Experience</div>
          <h2 className="ll-display mt-5 text-white text-[44px] md:text-[72px] leading-[1.02]">
            Creating unforgettable <span className="italic">live experiences.</span>
          </h2>
          <p className="mt-6 text-white/80 text-[17px] leading-[1.65] max-w-xl">
            From intimate theatrical productions to marquee festivals — we build shows
            that move audiences and earn the trust of the artists who take the stage.
          </p>
        </div>
      </div>
    </section>
  );
};

/* ---------------- QUOTE / PHILOSOPHY ---------------- */
const Quote = () => {
  const [ref] = useReveal();
  return (
    <section ref={ref} className="ll-section ll-reveal" data-testid="quote-section">
      <div className="ll-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <div className="flex items-start gap-6">
              <div className="hidden md:block w-16 pt-3">
                <div className="h-[1px] bg-[--ll-navy] w-full" />
              </div>
              <blockquote>
                <p className="ll-display text-[32px] md:text-[48px] leading-[1.15] text-[--ll-ink]">
                  &ldquo;Focused on the fans &mdash;
                  <span className="italic"> and giving them what they want.</span>&rdquo;
                </p>
                <footer className="mt-8 text-[12px] tracking-[0.26em] uppercase text-[--ll-ink-muted] font-semibold">
                  — The Lexium Live Philosophy
                </footer>
              </blockquote>
            </div>
          </div>
          <div className="lg:col-span-5 flex lg:justify-end">
            <div className="flex items-center gap-6">
              <div className="text-right">
                <div className="ll-display text-[56px] md:text-[72px] leading-none text-[--ll-navy]">40+</div>
                <div className="mt-2 text-[12px] tracking-[0.22em] uppercase text-[--ll-ink-muted] font-semibold">
                  Years in live <br /> entertainment
                </div>
              </div>
              <div className="h-20 w-[1px] bg-[--ll-line]" />
              <div>
                <div className="ll-display text-[56px] md:text-[72px] leading-none text-[--ll-navy]">US &amp; INTL</div>
                <div className="mt-2 text-[12px] tracking-[0.22em] uppercase text-[--ll-ink-muted] font-semibold">
                  Productions <br /> worldwide
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

/* ---------------- CONTACT CTA ---------------- */
const ContactCTA = () => {
  const [ref] = useReveal();
  return (
    <section ref={ref} className="ll-reveal ll-dark ll-section relative overflow-hidden" data-testid="contact-cta">
      <div className="ll-noise" />
      <div className="ll-container relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-8">
            <div className="ll-eyebrow">Let&apos;s Build</div>
            <h2 className="ll-display mt-5 text-white text-[44px] md:text-[72px] leading-[1.02]">
              Your next event, <br className="hidden md:block" />
              <span className="italic">staged to last.</span>
            </h2>
          </div>
          <div className="lg:col-span-4 flex lg:justify-end">
            <Link to="/contact" className="ll-btn ll-btn-ghost ll-btn-lg" data-testid="cta-contact">
              Start the Conversation <ArrowUpRight size={18} strokeWidth={1.8} />
            </Link>
          </div>
        </div>
        <div className="mt-16 pt-10 border-t border-white/10 flex flex-wrap gap-10 items-center justify-between">
          <div className="ll-display text-white text-[28px] tracking-tight italic">Lexium Live, Inc.</div>
          <div className="flex items-center gap-8 text-[13px] tracking-[0.22em] uppercase text-white/55 font-semibold">
            <span>Concerts</span>
            <span className="w-1 h-1 rounded-full bg-white/30" />
            <span>Festivals</span>
            <span className="w-1 h-1 rounded-full bg-white/30" />
            <span>Theatrical</span>
            <span className="w-1 h-1 rounded-full bg-white/30" />
            <span>Live Events</span>
          </div>
        </div>
      </div>
    </section>
  );
};

const Home = () => {
  return (
    <>
      <Hero />
      <TrustStrip />
      <Intro />
      <ServicesPreview />
      <VisualExperience />
      <Quote />
      <ContactCTA />
    </>
  );
};

export default Home;
