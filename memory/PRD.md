# Lexium Live — Website Modernization PRD

_Last updated: January 2026_

## Problem Statement (verbatim intent)
Transform the outdated Weebly site at lexiumlive.com into a premium, enterprise-grade,
nationally competitive live-events company website — on par with Live Nation and
AEG Presents. Maintain 100% brand fidelity to the existing Lexium Live logo. Build
a multi-page React app, Netlify-deploy ready, production-grade.

## Brand Rules (Non-negotiable)
- Logo never altered (no color shifts, filters, or overlays). Rendered as a faithful
  wordmark recreation: **"LEXIUM LIVE"** in bold sans-serif navy + italic serif **Inc.** + thin
  accent-blue underline.
- Entire palette built from the logo:
  - `--ll-navy` `#12316E` (primary)
  - `--ll-navy-900` `#0B2152` (dark sections)
  - `--ll-blue` `#2E5EAA` (accent, logo underline)
  - `--ll-bg` `#FAFAF8` (warm off-white)
  - `--ll-stone` `#F2F1EC` (alt sections)
  - `--ll-ink` `#0E1629` (text)
- No off-brand colors, no template gradients, no glass-tech-app vibes.

## Architecture
- **Frontend**: React 19 + React Router v7 + Tailwind 3 (CRA/craco). Fonts: **Inter** + **Fraunces** (variable).
- **Backend**: FastAPI + Motor (MongoDB async).
- **DB**: MongoDB collections — `contact_submissions`, `status_checks`.
- **Routing**: SPA (`/`, `/about`, `/services`, `/events`, `/contact`) + Netlify
  `_redirects` + `netlify.toml` fallback.

## Pages
1. **Home** — Cinematic hero, trust marquee, intro, 6-card services preview, stage-lights visual section, philosophy quote, dark contact CTA.
2. **Who We Are (About)** — Split storytelling (Who/What), 4-pillar principles, editorial quote, CTA.
3. **Services** — 9-card grid, 3-phase process (dark section), capabilities checklist + image.
4. **Events** — Featured upcoming + archive events with artist line-ups, venue details, external links.
5. **Contact** — Two-column: rich 8-field form (posts to `/api/contact`) + direct-lines aside (general/sponsorships/careers/internships), office, hours.

## Backend API
- `GET  /api/` — health.
- `POST /api/contact` — 201, validates name/email/message, stores submission (UUID id + ISO8601 created_at).
- `GET  /api/contact` — lists submissions desc by date (admin; not linked from UI).
- `POST /api/status`, `GET /api/status` — starter endpoints retained.

## What's Implemented (Jan 2026)
- [x] Full brand system (tokens, typography, spacing, motion primitives)
- [x] Logo component (faithful wordmark recreation, no alterations)
- [x] Sticky navbar with scroll state + mobile drawer, all data-testids
- [x] Cinematic hero + Ken Burns background + gradient overlay
- [x] Trust strip marquee
- [x] 9 services with cards (with images, copy, micro-interactions)
- [x] About page with editorial split sections + 4 principles
- [x] Events page with 2 seeded events
- [x] Contact form — live, posts to `/api/contact`, stores in MongoDB, error/success states, FastAPI validation handling
- [x] Footer with direct emails, social, copyright
- [x] SPA routing + Netlify `_redirects` + `netlify.toml`
- [x] Fully responsive (tested at 375px, tablet, desktop 1920)
- [x] Passed testing (11/11 backend, full frontend verified)

## User Personas
1. **Corporate / Event Client** — CMO, venue ops, civic programming — needs to verify legitimacy, scope, and get in touch.
2. **Artist Management / Agents** — evaluating Lexium as a buyer / producer partner.
3. **Sponsorship / Non-profit Leads** — looking for brand-aligned live-event partners.
4. **Media / Fans** — event details, upcoming calendar, credibility signals.

## Backlog (Prioritized)
- **P1** Drop-in replacement of stock imagery with client-supplied photos (image paths centralized in `/app/frontend/src/data/content.js`).
- **P1** Swap the wordmark `<Logo />` component for an uploaded PNG/SVG once the client provides the official asset file (structure already supports it).
- **P2** Individual service detail pages (one per service) with case studies.
- **P2** Events archive + dynamic event CMS (MongoDB-backed admin).
- **P2** Sponsorship landing page + deck download (PDF / gated).
- **P2** Newsletter opt-in (Mailchimp / Resend).
- **P3** Dark "Premium" tier area (VIP, hospitality packages).
- **P3** Spotify / YouTube embeds per past event.
- **P3** CMS admin for non-technical staff (MongoDB + basic auth).

## Deferred / Assumed Defaults
- Email notifications on contact submissions: deferred (no SendGrid/Resend key) — submissions stored in DB and viewable via `GET /api/contact` or future admin dashboard.
- Final logo file: using faithful wordmark recreation until client drops `logo.png`/`logo.svg` into `/app/frontend/public/`.

## Next Actions
1. Client uploads official logo asset → swap into `Logo.jsx` (single-component change).
2. Client supplies real event photography → replace entries in `IMAGES` map.
3. Integrate email notifications (SendGrid/Resend) once keys available.
