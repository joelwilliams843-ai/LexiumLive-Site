import { Link } from "react-router-dom";
import { ArrowUpRight, Check } from "lucide-react";
import useReveal from "@/hooks/useReveal";
import { SERVICES, IMAGES } from "@/data/content";

const Hero = () => (
  <section className="relative pt-36 md:pt-44 pb-16 md:pb-24" data-testid="services-hero">
    <div className="ll-container grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
      <div className="lg:col-span-8">
        <div className="ll-eyebrow">Services</div>
        <h1 className="ll-display mt-6 text-[48px] sm:text-[64px] md:text-[88px] leading-[0.98] text-[--ll-ink]">
          A full-service partner <br className="hidden md:block" />
          <span className="italic">for premier live entertainment.</span>
        </h1>
      </div>
      <div className="lg:col-span-4">
        <p className="text-[17px] leading-[1.65] text-[--ll-ink-soft]">
          Our team&apos;s experience in the entertainment business exceeds 40 years. Our
          goal is to develop long-term relationships within the community, with corporate
          sponsors, clients, and the audience at every event.
        </p>
      </div>
    </div>
  </section>
);

const ServiceCard = ({ service, index }) => {
  const [ref] = useReveal();
  return (
    <article
      ref={ref}
      className="ll-reveal ll-service-card"
      style={{ transitionDelay: `${(index % 3) * 80}ms` }}
      data-testid={`service-card-${service.slug}`}
    >
      <div className="relative overflow-hidden aspect-[4/3]">
        <img
          src={service.image}
          alt={service.title}
          className="ll-service-media w-full h-full object-cover"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/10 to-transparent" />
        <div className="absolute top-5 left-5 text-white/90 text-[11px] tracking-[0.28em] uppercase font-semibold">
          {String(index + 1).padStart(2, "0")}
        </div>
      </div>
      <div className="p-7 md:p-8">
        <div className="flex items-start justify-between gap-4">
          <h3 className="text-[20px] md:text-[22px] font-semibold tracking-tight text-[--ll-ink] leading-tight">
            {service.title}
          </h3>
          <ArrowUpRight
            size={20}
            strokeWidth={1.6}
            className="ll-service-arrow text-[--ll-ink-muted] mt-1 shrink-0"
          />
        </div>
        <p className="mt-4 text-[14px] leading-[1.7] text-[--ll-ink-soft]">{service.short}</p>
      </div>
    </article>
  );
};

const Grid = () => (
  <section className="pb-24 md:pb-32" data-testid="services-grid">
    <div className="ll-container">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
        {SERVICES.map((s, i) => (
          <ServiceCard key={s.slug} service={s} index={i} />
        ))}
      </div>
    </div>
  </section>
);

const Process = () => {
  const [ref] = useReveal();
  const steps = [
    { n: "01", t: "Discover", d: "We listen first. Objectives, audience, budget, non-negotiables." },
    { n: "02", t: "Design", d: "Line-up, show flow, brand, budget and operational model — shaped into one plan." },
    { n: "03", t: "Deliver", d: "Advance, load-in, run-of-show, audience care, reconciliation and reporting." },
  ];
  return (
    <section ref={ref} className="ll-reveal ll-dark ll-section relative overflow-hidden" data-testid="services-process">
      <div className="ll-noise" />
      <div className="ll-container relative">
        <div className="ll-eyebrow">How We Work</div>
        <h2 className="ll-display mt-5 text-white text-[36px] md:text-[56px] leading-[1.03] max-w-4xl">
          Three phases. <span className="italic">One standard.</span>
        </h2>
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-px bg-white/10 rounded-[--ll-radius-lg] overflow-hidden">
          {steps.map((s) => (
            <div key={s.n} className="bg-[--ll-navy-900] p-10 md:p-12">
              <div className="flex items-center gap-4">
                <span className="text-[--ll-blue-soft] text-[12px] tracking-[0.26em] uppercase font-semibold">
                  {s.n}
                </span>
                <span className="w-10 h-[1px] bg-white/30" />
              </div>
              <h3 className="mt-8 text-[26px] font-semibold text-white tracking-tight">{s.t}</h3>
              <p className="mt-4 text-[15px] leading-[1.7] text-white/70">{s.d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const Capabilities = () => {
  const [ref] = useReveal();
  const caps = [
    "Full-service production",
    "Artist buying & advancing",
    "Venue & route planning",
    "Ticketing strategy",
    "Sponsorship activation",
    "Hospitality & VIP programs",
    "Settlement & reconciliation",
    "Traditional & digital marketing",
    "Non-profit partnerships",
    "Volunteer programs",
    "Creative direction",
    "Show & stage design",
  ];
  return (
    <section ref={ref} className="ll-reveal ll-section" data-testid="services-capabilities">
      <div className="ll-container grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[--ll-radius-lg]">
            <img src={IMAGES.theatreStage} alt="Theatrical stage" className="w-full h-full object-cover" />
          </div>
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <div className="ll-eyebrow">Capabilities</div>
          <h2 className="ll-display mt-5 text-[36px] md:text-[52px] leading-[1.04] text-[--ll-ink]">
            Every discipline required to stage a <span className="italic">premier event.</span>
          </h2>
          <ul className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-4">
            {caps.map((c) => (
              <li key={c} className="flex items-start gap-3 text-[15px] text-[--ll-ink] leading-[1.5]">
                <Check size={16} strokeWidth={2} className="mt-1 text-[--ll-navy] shrink-0" />
                <span>{c}</span>
              </li>
            ))}
          </ul>
          <Link to="/contact" className="ll-btn ll-btn-primary mt-12" data-testid="services-cta-contact">
            Discuss Your Event <ArrowUpRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
};

const Services = () => {
  return (
    <>
      <Hero />
      <Grid />
      <Process />
      <Capabilities />
    </>
  );
};

export default Services;
