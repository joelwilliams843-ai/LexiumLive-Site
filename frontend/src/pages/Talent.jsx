import { Link } from "react-router-dom";
import { ArrowUpRight, ArrowRight } from "lucide-react";
import useReveal from "@/hooks/useReveal";
import { IMAGES } from "@/data/content";

const ROSTER = [
  { name: "Lattimore", genre: "R&B / Soul", image: IMAGES.concertCrowd, tagline: "Five-decade hitmaker. Two-time Grammy nominee." },
  { name: "Calvin Richardson", genre: "R&B / Soul", image: IMAGES.stageLights, tagline: "Grammy-nominated soul vocalist." },
  { name: "Tucka", genre: "Southern Soul", image: IMAGES.festival, tagline: "The King of Swing — Southern Soul headliner." },
  { name: "Con Funk Shun", genre: "Funk / R&B", image: IMAGES.theatreStage, tagline: "Legendary funk pioneers. 40+ years of hits." },
  { name: "ZAPP", genre: "Funk / Electro", image: IMAGES.orchestra, tagline: "Defining architects of G-funk and talkbox soul." },
  { name: "Jeter Jones", genre: "Southern Soul", image: IMAGES.mic, tagline: "Mississippi-rooted soul with festival pull." },
  { name: "Fat Daddy", genre: "Southern Soul", image: IMAGES.backstage, tagline: "Southern soul festival staple." },
  { name: "Soul Cartel", genre: "Neo-Soul", image: IMAGES.aboutPortrait, tagline: "Atlanta-based ensemble. Corporate + ticketed." },
];

const Hero = () => (
  <section className="relative pt-36 md:pt-44 pb-12 md:pb-20" data-testid="talent-hero">
    <div className="ll-container grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
      <div className="lg:col-span-8">
        <div className="ll-eyebrow">Talent · Artists</div>
        <h1 className="ll-display mt-6 text-[48px] sm:text-[64px] md:text-[88px] leading-[0.98] text-[--ll-ink]">
          A curated roster of <br className="hidden md:block" />
          <span className="italic">headliners, legacy acts &amp; rising talent.</span>
        </h1>
      </div>
      <div className="lg:col-span-4">
        <p className="text-[17px] leading-[1.65] text-[--ll-ink-soft]">
          Lexium Live maintains direct relationships with artists, agents, and management
          across R&amp;B, soul, funk, and theatrical programming — offering buyers one
          call for routing, production, and settlement.
        </p>
      </div>
    </div>
  </section>
);

const ArtistCard = ({ artist, idx }) => {
  const [ref] = useReveal();
  return (
    <article
      ref={ref}
      className="ll-reveal group relative overflow-hidden rounded-[--ll-radius-lg] bg-[--ll-paper] border border-[--ll-line] transition-all duration-500 hover:shadow-[var(--ll-shadow-lg)] hover:-translate-y-1"
      style={{ transitionDelay: `${(idx % 4) * 80}ms` }}
      data-testid={`talent-card-${artist.name.toLowerCase().replace(/\s+/g, "-")}`}
    >
      <div className="relative overflow-hidden aspect-[3/4]">
        <img
          src={artist.image}
          alt={artist.name}
          className="w-full h-full object-cover transition-transform duration-[1800ms] group-hover:scale-[1.06]"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[--ll-navy-900]/85 via-[--ll-navy-900]/20 to-transparent" />
        <div className="absolute top-5 left-5 text-white/90 text-[11px] tracking-[0.26em] uppercase font-semibold">
          {String(idx + 1).padStart(2, "0")}
        </div>
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-7">
          <div className="text-white/70 text-[11px] tracking-[0.24em] uppercase font-semibold">{artist.genre}</div>
          <h3 className="mt-2 text-white text-[26px] md:text-[30px] ll-display leading-[1.05]">{artist.name}</h3>
        </div>
      </div>
      <div className="p-6 md:p-7 flex items-start justify-between gap-4">
        <p className="text-[14px] text-[--ll-ink-soft] leading-[1.65]">{artist.tagline}</p>
        <ArrowUpRight
          size={18}
          strokeWidth={1.6}
          className="text-[--ll-ink-muted] mt-1 shrink-0 transition-all duration-500 group-hover:text-[--ll-navy] group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
        />
      </div>
    </article>
  );
};

const CTA = () => (
  <section className="ll-dark ll-section relative overflow-hidden" data-testid="talent-cta">
    <div className="ll-noise" />
    <div className="ll-container relative grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
      <div className="lg:col-span-8">
        <div className="ll-eyebrow !text-white/70">Buyers &amp; Promoters</div>
        <h2 className="ll-display mt-5 text-white text-[36px] md:text-[56px] leading-[1.03]">
          Routing a show? <br className="hidden md:block" />
          <span className="italic">Let&apos;s talk talent and dates.</span>
        </h2>
      </div>
      <div className="lg:col-span-4 flex lg:justify-end gap-4 flex-wrap">
        <Link to="/contact" className="ll-btn ll-btn-ghost" data-testid="talent-cta-contact">
          Request Avails <ArrowRight size={16} />
        </Link>
        <Link to="/login" className="ll-btn ll-btn-primary" data-testid="talent-cta-login">
          Buyer Login <ArrowUpRight size={16} />
        </Link>
      </div>
    </div>
  </section>
);

const Talent = () => {
  return (
    <>
      <Hero />
      <section className="pb-24 md:pb-32" data-testid="talent-grid">
        <div className="ll-container">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
            {ROSTER.map((a, i) => (
              <ArtistCard key={a.name} artist={a} idx={i} />
            ))}
          </div>
        </div>
      </section>
      <CTA />
    </>
  );
};

export default Talent;
