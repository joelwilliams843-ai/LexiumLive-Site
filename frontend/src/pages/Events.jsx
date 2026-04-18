import { Link } from "react-router-dom";
import { ArrowUpRight, Calendar, MapPin } from "lucide-react";
import useReveal from "@/hooks/useReveal";
import { IMAGES } from "@/data/content";

const EVENTS = [
  {
    id: "nye-2025",
    title: "New Year's Eve Celebration",
    artists: ["ZAPP", "Con Funk Shun", "Soul Cartel"],
    date: "Thursday, December 31, 2025",
    venue: "Londzell Performing Arts Theatre",
    location: "3993 LaVista Road, Tucker, GA 30084",
    image: IMAGES.concertCrowd,
    link: "https://www.londzellpat.com",
  },
  {
    id: "southern-soul",
    title: "One Southern Soul Music Festival",
    artists: ["Tucka", "Calvin Richardson", "Lattimore", "Jeter Jones", "Fat Daddy", "J. Red", "Tabu"],
    date: "Archive — Sunday, July 02, 2023",
    venue: "Wolf Creek Amphitheater",
    location: "3025 Merk Road SW, Atlanta, GA 30349",
    image: IMAGES.festival,
  },
];

const Hero = () => (
  <section className="relative pt-36 md:pt-44 pb-12 md:pb-20" data-testid="events-hero">
    <div className="ll-container grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
      <div className="lg:col-span-8">
        <div className="ll-eyebrow">Events</div>
        <h1 className="ll-display mt-6 text-[48px] sm:text-[64px] md:text-[88px] leading-[0.98] text-[--ll-ink]">
          Upcoming &amp; notable <br className="hidden md:block" />
          <span className="italic">productions.</span>
        </h1>
      </div>
      <div className="lg:col-span-4">
        <p className="text-[17px] leading-[1.65] text-[--ll-ink-soft]">
          A curated view into the shows, festivals and theatrical productions we&apos;re
          building right now — and the history behind them.
        </p>
      </div>
    </div>
  </section>
);

const EventCard = ({ event, idx }) => {
  const [ref] = useReveal();
  return (
    <article
      ref={ref}
      className="ll-reveal grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 py-14 md:py-20 border-b border-[--ll-line]"
      data-testid={`event-card-${event.id}`}
    >
      <div className="md:col-span-5">
        <div className="relative overflow-hidden aspect-[4/3] rounded-[--ll-radius-lg]">
          <img src={event.image} alt={event.title} className="w-full h-full object-cover transition-transform duration-[1800ms] hover:scale-[1.04]" />
        </div>
      </div>
      <div className="md:col-span-7 flex flex-col justify-center">
        <div className="flex items-center gap-4">
          <span className="text-[12px] tracking-[0.26em] uppercase font-semibold text-[--ll-ink-muted]">
            {String(idx + 1).padStart(2, "0")}
          </span>
          <span className="w-10 h-[1px] bg-[--ll-navy]" />
        </div>
        <h2 className="ll-display mt-6 text-[32px] md:text-[52px] leading-[1.04] text-[--ll-ink]">
          {event.title}
        </h2>
        <div className="mt-6 flex flex-wrap items-center gap-5 text-[14px] text-[--ll-ink-soft]">
          <span className="inline-flex items-center gap-2">
            <Calendar size={15} strokeWidth={1.8} className="text-[--ll-navy]" />
            {event.date}
          </span>
          <span className="inline-flex items-center gap-2">
            <MapPin size={15} strokeWidth={1.8} className="text-[--ll-navy]" />
            {event.venue}
          </span>
        </div>
        <p className="mt-4 text-[14px] text-[--ll-ink-muted]">{event.location}</p>
        <div className="mt-8">
          <div className="ll-label">Performing</div>
          <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-[15px] md:text-[16px] font-semibold tracking-tight text-[--ll-ink]">
            {event.artists.map((a, i) => (
              <li key={i} className="inline-flex items-center gap-3">
                {a}
                {i < event.artists.length - 1 && <span className="w-1 h-1 rounded-full bg-[--ll-ink-muted]" />}
              </li>
            ))}
          </ul>
        </div>
        {event.link && (
          <a
            href={event.link}
            target="_blank"
            rel="noopener noreferrer"
            className="ll-link mt-10 self-start"
            data-testid={`event-link-${event.id}`}
          >
            Event Details <ArrowUpRight size={15} strokeWidth={2} />
          </a>
        )}
      </div>
    </article>
  );
};

const CTA = () => (
  <section className="ll-dark ll-section relative overflow-hidden" data-testid="events-cta">
    <div className="ll-noise" />
    <div className="ll-container relative grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
      <div className="lg:col-span-8">
        <h2 className="ll-display text-white text-[36px] md:text-[56px] leading-[1.03]">
          Producing an event? <br className="hidden md:block" />
          <span className="italic">Let&apos;s add it to the calendar.</span>
        </h2>
      </div>
      <div className="lg:col-span-4 flex lg:justify-end">
        <Link to="/contact" className="ll-btn ll-btn-primary ll-btn-lg" data-testid="events-cta-contact">
          Book an Event <ArrowUpRight size={18} />
        </Link>
      </div>
    </div>
  </section>
);

const Events = () => {
  return (
    <>
      <Hero />
      <section className="pb-20" data-testid="events-list">
        <div className="ll-container">
          {EVENTS.map((e, i) => (
            <EventCard key={e.id} event={e} idx={i} />
          ))}
        </div>
      </section>
      <CTA />
    </>
  );
};

export default Events;
