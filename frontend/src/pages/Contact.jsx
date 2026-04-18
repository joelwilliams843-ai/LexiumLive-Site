import { useState } from "react";
import axios from "axios";
import { ArrowUpRight, Mail, MapPin, CheckCircle2 } from "lucide-react";
import useReveal from "@/hooks/useReveal";
import { CONTACT } from "@/data/content";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Hero = () => (
  <section className="relative pt-36 md:pt-44 pb-12 md:pb-20" data-testid="contact-hero">
    <div className="ll-container grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
      <div className="lg:col-span-8">
        <div className="ll-eyebrow">Contact</div>
        <h1 className="ll-display mt-6 text-[48px] sm:text-[64px] md:text-[88px] leading-[0.98] text-[--ll-ink]">
          Let&apos;s build your <br className="hidden md:block" />
          <span className="italic">next event.</span>
        </h1>
      </div>
      <div className="lg:col-span-4">
        <p className="text-[17px] leading-[1.65] text-[--ll-ink-soft]">
          Concert, festival, theatrical production or corporate engagement — tell us what
          you&apos;re planning and a senior member of our team will be in touch.
        </p>
      </div>
    </div>
  </section>
);

const ContactForm = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    company: "",
    phone: "",
    project_type: "",
    budget: "",
    event_date: "",
    message: "",
  });
  const [status, setStatus] = useState("idle"); // idle | submitting | success | error
  const [errorMsg, setErrorMsg] = useState("");

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setStatus("submitting");
    setErrorMsg("");
    try {
      const res = await axios.post(`${API}/contact`, form);
      if (res.status === 200 || res.status === 201) {
        setStatus("success");
        setForm({
          name: "",
          email: "",
          company: "",
          phone: "",
          project_type: "",
          budget: "",
          event_date: "",
          message: "",
        });
      } else {
        setStatus("error");
        setErrorMsg("Something went wrong. Please try again.");
      }
    } catch (err) {
      setStatus("error");
      // Handle FastAPI validation errors (detail is an array of objects)
      const detail = err?.response?.data?.detail;
      if (Array.isArray(detail)) {
        // Extract user-friendly error message from validation errors
        const missingFields = detail
          .filter(e => e.type === "missing" || e.msg?.includes("required"))
          .map(e => e.loc?.[1])
          .filter(Boolean);
        if (missingFields.length > 0) {
          setErrorMsg(`Please fill in required fields: ${missingFields.join(", ")}`);
        } else {
          const firstError = detail[0];
          setErrorMsg(firstError?.msg || "Please check your input and try again.");
        }
      } else if (typeof detail === "string") {
        setErrorMsg(detail);
      } else {
        setErrorMsg("Unable to send right now. Please try again.");
      }
    }
  };

  if (status === "success") {
    return (
      <div
        className="p-10 md:p-14 border border-[--ll-line] rounded-[--ll-radius-lg] bg-[--ll-paper]"
        data-testid="contact-form-success"
      >
        <CheckCircle2 size={36} strokeWidth={1.6} className="text-[--ll-navy]" />
        <h3 className="ll-display mt-6 text-[30px] md:text-[38px] leading-[1.1] text-[--ll-ink]">
          Thank you. <span className="italic">Message received.</span>
        </h3>
        <p className="mt-4 text-[15px] leading-[1.7] text-[--ll-ink-soft] max-w-lg">
          A member of our team will review your inquiry and respond personally within one
          business day. For time-sensitive matters, reach us directly at{" "}
          <a className="text-[--ll-navy] underline underline-offset-4" href={`mailto:${CONTACT.email}`}>
            {CONTACT.email}
          </a>
          .
        </p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="ll-btn ll-btn-outline mt-10"
          data-testid="contact-form-send-another"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} data-testid="contact-form" noValidate>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-1">
        <div>
          <label className="ll-label" htmlFor="name">Name *</label>
          <input
            id="name"
            name="name"
            type="text"
            required
            value={form.name}
            onChange={onChange}
            placeholder="Your full name"
            className="ll-input"
            data-testid="contact-input-name"
          />
        </div>
        <div>
          <label className="ll-label" htmlFor="email">Email *</label>
          <input
            id="email"
            name="email"
            type="email"
            required
            value={form.email}
            onChange={onChange}
            placeholder="name@company.com"
            className="ll-input"
            data-testid="contact-input-email"
          />
        </div>
        <div>
          <label className="ll-label" htmlFor="company">Company / Organization</label>
          <input
            id="company"
            name="company"
            type="text"
            value={form.company}
            onChange={onChange}
            placeholder="Company name"
            className="ll-input"
            data-testid="contact-input-company"
          />
        </div>
        <div>
          <label className="ll-label" htmlFor="phone">Phone</label>
          <input
            id="phone"
            name="phone"
            type="tel"
            value={form.phone}
            onChange={onChange}
            placeholder="(000) 000-0000"
            className="ll-input"
            data-testid="contact-input-phone"
          />
        </div>
        <div>
          <label className="ll-label" htmlFor="project_type">Project Type</label>
          <select
            id="project_type"
            name="project_type"
            value={form.project_type}
            onChange={onChange}
            className="ll-input bg-transparent"
            data-testid="contact-input-project-type"
          >
            <option value="">Select a type</option>
            <option>Concert</option>
            <option>Festival</option>
            <option>Theatrical Production</option>
            <option>Corporate Event</option>
            <option>Non-Profit Event</option>
            <option>Sponsorship Inquiry</option>
            <option>Talent Buying</option>
            <option>Other</option>
          </select>
        </div>
        <div>
          <label className="ll-label" htmlFor="event_date">Target Date</label>
          <input
            id="event_date"
            name="event_date"
            type="text"
            value={form.event_date}
            onChange={onChange}
            placeholder="Month / Year or TBD"
            className="ll-input"
            data-testid="contact-input-date"
          />
        </div>
        <div className="md:col-span-2">
          <label className="ll-label" htmlFor="budget">Estimated Budget</label>
          <input
            id="budget"
            name="budget"
            type="text"
            value={form.budget}
            onChange={onChange}
            placeholder="e.g. $50k — $250k"
            className="ll-input"
            data-testid="contact-input-budget"
          />
        </div>
        <div className="md:col-span-2">
          <label className="ll-label" htmlFor="message">Project Details *</label>
          <textarea
            id="message"
            name="message"
            rows={5}
            required
            value={form.message}
            onChange={onChange}
            placeholder="Tell us about your vision, venue, audience, and any constraints we should know about."
            className="ll-input resize-none"
            data-testid="contact-input-message"
          />
        </div>
      </div>

      {status === "error" && (
        <p className="mt-6 text-[13px] text-red-700" data-testid="contact-form-error">
          {errorMsg}
        </p>
      )}

      <div className="mt-10 flex flex-wrap items-center gap-6">
        <button
          type="submit"
          disabled={status === "submitting"}
          className="ll-btn ll-btn-primary ll-btn-lg disabled:opacity-60 disabled:cursor-not-allowed"
          data-testid="contact-form-submit"
        >
          {status === "submitting" ? "Sending…" : "Let's Build Your Next Event"}
          <ArrowUpRight size={18} strokeWidth={1.8} />
        </button>
        <p className="text-[12px] text-[--ll-ink-muted] max-w-xs">
          Your email address will not be published. We typically respond within one business day.
        </p>
      </div>
    </form>
  );
};

const Aside = () => {
  const items = [
    { label: "General", email: CONTACT.email },
    { label: "Sponsorships", email: CONTACT.sponsorships },
    { label: "Careers", email: CONTACT.careers },
    { label: "Internships", email: CONTACT.internships },
  ];
  return (
    <aside data-testid="contact-aside">
      <div className="ll-eyebrow">Direct Lines</div>
      <ul className="mt-6 divide-y divide-[--ll-line] border-y border-[--ll-line]">
        {items.map((it) => (
          <li key={it.label} className="py-5 flex items-start justify-between gap-4 flex-wrap">
            <span className="text-[13px] tracking-[0.16em] uppercase text-[--ll-ink-muted] font-semibold">
              {it.label}
            </span>
            <a
              href={`mailto:${it.email}`}
              className="text-[14px] md:text-[15px] text-[--ll-ink] hover:text-[--ll-navy] transition-colors break-all text-right"
              data-testid={`contact-email-${it.label.toLowerCase()}`}
            >
              {it.email}
            </a>
          </li>
        ))}
      </ul>

      <div className="mt-12 ll-eyebrow">Office</div>
      <div className="mt-6 flex items-start gap-4">
        <MapPin size={18} strokeWidth={1.6} className="text-[--ll-navy] mt-1" />
        <div>
          <div className="text-[16px] text-[--ll-ink] font-semibold">Lexium Live, Inc.</div>
          <div className="text-[15px] text-[--ll-ink-soft] mt-1">{CONTACT.region}</div>
        </div>
      </div>

      <div className="mt-12 ll-eyebrow">Hours</div>
      <div className="mt-6 space-y-2 text-[15px] text-[--ll-ink-soft]">
        <div className="flex items-center justify-between">
          <span>Monday — Friday</span>
          <span className="text-[--ll-ink]">9:00 — 6:00 ET</span>
        </div>
        <div className="flex items-center justify-between">
          <span>Weekends</span>
          <span className="text-[--ll-ink]">By appointment</span>
        </div>
      </div>

      <div className="mt-12 p-7 bg-[--ll-stone] rounded-[--ll-radius-lg] border border-[--ll-line]">
        <Mail size={18} strokeWidth={1.6} className="text-[--ll-navy]" />
        <div className="mt-4 text-[15px] leading-[1.65] text-[--ll-ink]">
          Prefer email? Reach us directly at{" "}
          <a className="font-semibold text-[--ll-navy] underline underline-offset-4" href={`mailto:${CONTACT.email}`}>
            {CONTACT.email}
          </a>
          .
        </div>
      </div>
    </aside>
  );
};

const Contact = () => {
  const [ref] = useReveal();
  return (
    <>
      <Hero />
      <section ref={ref} className="ll-reveal pb-28 md:pb-40" data-testid="contact-body">
        <div className="ll-container grid grid-cols-1 lg:grid-cols-12 gap-14">
          <div className="lg:col-span-7">
            <ContactForm />
          </div>
          <div className="lg:col-span-4 lg:col-start-9">
            <Aside />
          </div>
        </div>
      </section>
    </>
  );
};

export default Contact;
