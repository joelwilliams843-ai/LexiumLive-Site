# Lexium Live — Full Platform PRD

_Last updated: January 2026 — Iteration 2_

## Problem Statement
Transform the outdated Lexium Live website into a premium two-part platform:
**Part 1** — Public marketing site (Home, About, Services, Talent, Events, Contact).
**Part 2** — Private authenticated operations dashboard for booking/artist/event/agency management (Procore-for-music-industry, inspired by Tempo).

## Brand Rules (Non-negotiable)
- Use the exact client-provided Lexium Live logo (`/app/frontend/public/lexium-logo.png`)
  unaltered: **no** color shifts, filters, crops, or overlays.
- Color palette extracted directly from the logo:
  - `--ll-navy` `#223A82` (logo primary)
  - `--ll-navy-900` `#142358` (depth / dark sections)
  - `--ll-blue` `#3E63C3` (accent)
  - `--ll-bg` `#FAFAF8` (warm off-white)
  - `--ll-stone` `#F2F1EC` (alt sections)
  - `--ll-ink` `#0E1629` (text)
- No white box around the logo. No off-brand gradients. No glass-tech feel.

## Architecture
- **Frontend**: React 19 + React Router v7 + Tailwind 3 (CRA/craco). Fonts: Inter + Fraunces.
- **Backend**: FastAPI + Motor (MongoDB async) + bcrypt + PyJWT.
- **Auth**: JWT Bearer token (localStorage). Access token 12h, refresh 7d.
- **DB**: MongoDB — `users`, `artists`, `events`, `contacts` (directory), `documents`,
  `contact_submissions` (public inquiries), `status_checks`.
- **Deployment**: Netlify-safe (`_redirects`, `netlify.toml`), SPA routes.

## Public Pages
1. **Home** — cinematic hero, trust marquee, intro, services preview, stage-lights visual section, philosophy quote, dark CTA.
2. **Who We Are** — story splits, 4 principles, quote, CTA.
3. **Services** — 9-card grid + 3-phase process + capabilities + image.
4. **Talent** — 8 featured artists from roster with image cards.
5. **Events** — upcoming + archive with artist line-ups.
6. **Contact** — two-column form + direct lines + office/hours.
Plus always-visible "Client Login" button + footer link.

## Private Dashboard (/dashboard/*)
Protected by JWT, seeded demo users. Left sidebar with 4 grouped sections + top bar + breadcrumbs + global search.
1. **Overview** — 4 stat cards (Active Artists, Upcoming Events, Revenue Potential, New Inquiries) + Upcoming events + Recent inquiries + operational insight.
2. **Artists** — table (name, agency, agent, quote range, status, updated) + search + status filter + CSV export + slide-over drawer (create/edit) + delete.
3. **Events** — table (title, date, venue, artists, capacity, status) + search + filter + drawer with artist-toggle pills + CSV export.
4. **Calendar** — monthly grid, prev/next nav, event pills per day, event list below.
5. **Contacts** — agencies/venues/promoters/managers directory with type filter, linked artists, contact info.
6. **Documents** — upload (rider/contract/invoice/technical), link to artist/event, list + download + delete (10 MB limit).
7. **Reports** — Event + Artist tabs, totals, status filter, CSV export.
8. **Settings** — organization identity, roles, status labels, user management (admin only).

## Backend API
### Public
- `GET  /api/` — health
- `POST /api/contact` — public contact form (201)

### Auth
- `POST /api/auth/login` — email+password → `{user, access_token, refresh_token}` + httpOnly cookies
- `POST /api/auth/logout`
- `GET  /api/auth/me`
- `POST /api/auth/refresh`

### Protected (Bearer or cookie)
- `GET/POST /api/artists`, `GET/PUT/DELETE /api/artists/{id}` (search/status/genre filters)
- `GET/POST /api/events`, `GET/PUT/DELETE /api/events/{id}` (search/status)
- `GET/POST /api/contacts`, `GET/PUT/DELETE /api/contacts/{id}` (search/type)
- `GET /api/documents`, `POST /api/documents` (multipart), `GET /api/documents/{id}/download`, `DELETE /api/documents/{id}`
- `GET /api/stats/overview` · `GET /api/reports/events` · `GET /api/reports/artists`
- `GET /api/inquiries` — public contact submissions in dashboard
- `GET /api/users` — admin only

## Seed Data (auto on startup)
- **Users**: admin@lexiumlive.com / LexiumAdmin!2026, staff@lexiumlive.com / LexiumStaff!2026
- **Artists**: 10 (Lattimore, Calvin Richardson, Tucka, Con Funk Shun, ZAPP, Jeter Jones, Fat Daddy, J. Red, Tabu, Soul Cartel)
- **Events**: 6 (NYE, One Southern Soul Festival 2026, Spring Soul Revue Birmingham, AT&T Corporate, Atlanta Soul Summer, Fall Funk Classic)
- **Contacts**: 8 (agencies, venues, promoter, manager)

## User Personas
1. **Agency Ops Manager** — day-to-day CRUD across artists/events/contacts, riders, reports.
2. **Talent Buyer** — quick avails, quote ranges, agent info, calendar view.
3. **Admin / Owner** — user management, org settings, big-picture stats and exports.
4. **Public Visitor** — finds Lexium on the web, browses services/talent, submits inquiry.

## What's Implemented (Jan 2026)
Iteration 1:
- [x] Full premium public site (Home, About, Services, Events, Contact) with brand tokens
- [x] Public `/api/contact` endpoint, MongoDB persistence
- [x] Netlify routing

Iteration 2:
- [x] Real Lexium Live logo (transparent PNG) used across site, updated brand navy `#223A82`
- [x] Talent page with 8 curated artists
- [x] Navbar: always solid white, "Client Login" button + "Book an Event" CTA
- [x] Footer: light editorial, "Client Login" in Explore, no white box around logo
- [x] JWT email/password auth (per integration playbook), bcrypt hashing, admin + staff seed
- [x] AuthProvider + ProtectedRoute + axios interceptor (Bearer + auto-redirect)
- [x] Dashboard layout: sidebar (4 groups, collapsible), top bar (breadcrumbs, search, bell), user profile
- [x] Overview with live stats, upcoming, inbox, insight strip
- [x] Artists CRUD (table + drawer form, filters, CSV export)
- [x] Events CRUD with artist toggles on bill
- [x] Calendar (monthly, event pills, list view)
- [x] Contacts CRUD (type chips, linked artists, search/filter)
- [x] Documents (multipart upload, type tags, link to artist/event, download, delete)
- [x] Reports (Event + Artist tabs, totals, CSV export)
- [x] Settings (org, roles, labels, user management)
- [x] 35/35 backend tests passed; frontend fully verified end-to-end

## Prioritized Backlog
- **P1** Per-artist detail page (history, documents, linked events, quote log).
- **P1** Per-event detail page with activity log + rider upload inline.
- **P1** Email notifications on new contact submissions (SendGrid/Resend) when keys provided.
- **P2** Role `viewer` (read-only) wiring in protected endpoints.
- **P2** Password reset flow + forgot-password email.
- **P2** Reports: revenue vs. status chart, monthly trendline, artist utilization.
- **P2** Global search backend (cross-collection).
- **P3** Multi-tenancy (separate orgs).
- **P3** Cloud storage migration for documents (S3 / GCS) — currently base64 in MongoDB for MVP.
- **P3** Activity log / audit trail per record.
- **P3** Public website event ticketing integration.

## Deferred Defaults
- Documents are stored base64-encoded in MongoDB (MVP portability). Swap to S3/GCS when scale requires.
- No email delivery yet — inquiries visible in dashboard `/api/inquiries`. Email hooks are a P1 add.
