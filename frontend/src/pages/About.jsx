import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import useReveal from "@/hooks/useReveal";
import { IMAGES } from "@/data/content";

const PageHero = () => (
  <section className="relative pt-36 md:pt-44 pb-20 md:pb-32 overflow-hidden" data-testid="about-hero">
    <div className="ll-container grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
      <div className="lg:col-span-8">
        <div className="ll-eyebrow">Who We Are</div>
        <h1 className="ll-display mt-6 text-[48px] sm:text-[64px] md:text-[88px] leading-[0.98] text-[--ll-ink]">
          Four decades of <br className="hidden md:block" />
          <span className="italic">building the live experience.</span>
        </h1>
      </div>
      <div className="lg:col-span-4">
        <p className="text-[17px] leading-[1.65] text-[--ll-ink-soft]">
          Lexium Live, Inc. is a concert, festival, theatrical stage and live events
          promotion corporation producing premier experiences across the United States
          and internationally.
        </p>
      </div>
    </div>
  </section>
);

const SplitSection = ({ eyebrow, title, body, image, reverse, imgAlt }) => {
  const [ref] = useReveal();
  return (
    <section ref={ref} className="ll-reveal ll-section" data-testid={`about-split-${eyebrow.toLowerCase().replace(/\s+/g, "-")}`}>
      <div className="ll-container grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
        <div className={`lg:col-span-6 ${reverse ? "lg:order-2" : ""}`}>
          <div className="relative aspect-[4/5] overflow-hidden rounded-[--ll-radius-lg]">
            <img src={image} alt={imgAlt} className="w-full h-full object-cover transition-transform duration-[1800ms] hover:scale-[1.04]" />
          </div>
        </div>
        <div className={`lg:col-span-5 ${reverse ? "lg:col-start-1 lg:row-start-1" : "lg:col-start-8"}`}>
          <div className="ll-eyebrow">{eyebrow}</div>
          <h2 className="ll-display mt-5 text-[34px] md:text-[48px] leading-[1.05] text-[--ll-ink]">
            {title}
          </h2>
          <div className="mt-8 space-y-5 text-[16px] md:text-[17px] leading-[1.7] text-[--ll-ink-soft]">
            {body.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

const Pillars = () => {
  const [ref] = useReveal();
  const items = [
    {
      n: "01",
      title: "Legacy Discipline",
      body:
        "40+ years in live entertainment. The kind of institutional memory that turns ambitious ideas into reliable executions.",
    },
    {
      n: "02",
      title: "Audience First",
      body:
        "Every decision measured against one question: does this serve the fans? It sharpens everything else.",
    },
    {
      n: "03",
      title: "Artist Respect",
      body:
        "Frictionless hospitality, clear advance, and the kind of stage our artists want to come back to.",
    },
    {
      n: "04",
      title: "Transparent Operations",
      body:
        "Clear budgets, clear communication, clear reporting — for clients, sponsors and non-profit partners alike.",
    },
  ];
  return (
    <section ref={ref} className="ll-reveal bg-[--ll-stone] ll-section border-y border-[--ll-line]" data-testid="about-pillars">
      <div className="ll-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 mb-14">
          <div className="lg:col-span-5">
            <div className="ll-eyebrow">Why We&apos;re Different</div>
            <h2 className="ll-display mt-5 text-[36px] md:text-[52px] leading-[1.04] text-[--ll-ink]">
              A philosophy, not <br />
              <span className="italic">a playbook.</span>
            </h2>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <p className="text-[17px] leading-[1.7] text-[--ll-ink-soft]">
              The live experience evolves. Technology changes. Audiences change. The philosophy
              behind a great show shouldn&apos;t. These are the principles we build on.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-[--ll-line] rounded-[--ll-radius-lg] overflow-hidden">
          {items.map((it) => (
            <div key={it.n} className="bg-[--ll-paper] p-10 md:p-12" data-testid={`pillar-${it.n}`}>
              <div className="flex items-start justify-between">
                <span className="text-[12px] tracking-[0.26em] uppercase font-semibold text-[--ll-ink-muted]">
                  {it.n}
                </span>
                <span className="w-8 h-[1px] bg-[--ll-navy] mt-3" />
              </div>
              <h3 className="mt-10 text-[24px] md:text-[28px] font-semibold tracking-tight text-[--ll-ink]">
                {it.title}
              </h3>
              <p className="mt-4 text-[15px] leading-[1.7] text-[--ll-ink-soft]">{it.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const Quote = () => (
  <section className="ll-section" data-testid="about-quote">
    <div className="ll-container">
      <blockquote className="max-w-5xl mx-auto text-center">
        <p className="ll-display text-[36px] md:text-[60px] leading-[1.1] text-[--ll-ink]">
          &ldquo;Dedicated to raising the bar of what the best live experience should feel
          like — <span className="italic">for the fans and the artists, at every show.</span>&rdquo;
        </p>
        <footer className="mt-10 text-[12px] tracking-[0.26em] uppercase text-[--ll-ink-muted] font-semibold">
          — Lexium Live, Inc.
        </footer>
      </blockquote>
    </div>
  </section>
);

const CTA = () => (
  <section className="ll-dark ll-section relative overflow-hidden" data-testid="about-cta">
    <div className="ll-noise" />
    <div className="ll-container relative grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
      <div className="lg:col-span-8">
        <h2 className="ll-display text-white text-[36px] md:text-[56px] leading-[1.03]">
          Let&apos;s put four decades <br className="hidden md:block" />
          <span className="italic">of experience behind your next event.</span>
        </h2>
      </div>
      <div className="lg:col-span-4 flex lg:justify-end gap-4 flex-wrap">
        <Link to="/services" className="ll-btn ll-btn-ghost" data-testid="about-cta-services">
          Our Services <ArrowRight size={16} />
        </Link>
        <Link to="/contact" className="ll-btn ll-btn-primary" data-testid="about-cta-contact">
          Get in Touch <ArrowUpRight size={16} />
        </Link>
      </div>
    </div>
  </section>
);

const About = () => {
  return (
    <>
      <PageHero />
      <SplitSection
        eyebrow="Who we are"
        title="A concert, festival, theatrical and live events corporation."
        body={[
          "We are a concert, festival, theatrical stage performance and live events promotion corporation, producing events across the United States and internationally.",
          "Beyond promotion, we offer event management and talent buying services to accommodate our clients' specific needs, alongside full-service production, marketing, and every operational discipline required to run a premier live event.",
        ]}
        image={IMAGES.aboutPortrait}
        imgAlt="Live audience at a premium concert"
      />
      <SplitSection
        eyebrow="What we do"
        title="Create, promote, and deliver the most impressive live event presentations."
        body={[
          "Our team is comprised of senior producers, buyers, and operators with more than 40 years of combined experience in the entertainment business.",
          "Our goal is to develop long-term relationships — within the community, with corporate sponsors, with our clients, and with the audience-spectators of these events. That long view shapes every decision, from the first budget line to the final curtain.",
        ]}
        image={IMAGES.backstage}
        imgAlt="Crew working backstage at a live production"
        reverse
      />
      <Pillars />
      <Quote />
      <CTA />
    </>
  );
};

export default About;
