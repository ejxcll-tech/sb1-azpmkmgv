# Solo Founder Launchpad

**Product URL:** https://solofounder.work
**Parent Company:** Empowered Solutions Ltd Co — https://unaxi.net
**Current Version:** 0.1.0
**Stack:** Next.js 14 · TypeScript · Supabase · Tailwind CSS · Stripe · Resend

---

## What Is Solo Founder Launchpad?

Solo Founder Launchpad is a complete operational hub built specifically for solo founders. It manages the entire product lifecycle — from the moment an idea forms, through the build and production phase, into marketing, sales, and customer management — all from a single platform.

It replaces a fragmented stack of 10–15 tools (Notion, Mailchimp, Stripe Dashboard, Google Sheets, Linktree, Typeform, ConvertKit, etc.) with one cohesive workspace that a solo operator can run alone.

### The Core Problem It Solves

Solo founders are forced to stitch together incompatible tools, none of which share data or context. They waste weeks on infrastructure before shipping anything. Solo Founder Launchpad eliminates this entirely by providing a tight, integrated suite covering every phase:

```
Raw Idea → Planning → Build → Pre-launch → Live → Marketing → Sales → Growth
```

---

## Key Features

### 1. Project Hub (Dashboard)
A real-time command centre showing:
- Page views, total contacts, customers, 30-day revenue
- Recent signups with status
- Pinned assets
- Recent journal entries
- Revenue chart (30-day trend)
- Live vs Waitlist mode status indicator

### 2. Journal
Rapid-capture note system for the founder's brain. Six tag types: **Idea · Bug · To-Do · Decision · Customer Intel · General**. Full search and filter. Every thought captured in context.

### 3. Asset Hub
A centralised repository for every external tool, link, and resource connected to the project. Asset types: Repository, Spreadsheet, Document, Marketing, Design, Analytics, Scheduling, Other. Assets can be pinned to the dashboard for instant access. Tracks the project phase.

### 4. Landing Page Builder
A complete no-code landing page editor with live split-screen preview. Sections include: Hero, Problem, Features/Solution, Social Proof (testimonials), Pricing, FAQ. Each section can be independently toggled on or off. Pages publish to `/p/{workspace-slug}` and switch between **Waitlist mode** (collect signups) and **Live mode** (accept payments) with a single toggle.

### 5. Offers & Checkout
Create and manage pricing offers (one-time or subscription). Integrates directly with Stripe using the founder's own API keys. Designate a primary offer used automatically on the landing page. Displays total revenue. Includes full Stripe webhook setup guide.

### 6. Email Sequences
Automated email nurture campaigns triggered on new contact signup. Up to 5 emails per sequence with configurable send delays (in days). Supports `{name}` and `{email}` placeholders. Send test emails before activating. Powered by Resend infrastructure.

### 7. Contact Management (CRM)
All leads, waitlist signups, and customers in one place. Status lifecycle: **Waitlist → Subscriber → Customer**. Search by name or email, filter by status, bulk status update, export to CSV. Tracks contact source and join date.

### 8. Settings
Workspace configuration (project name, public URL slug, description) and account management (email view, password change).

### 9. Onboarding
A guided first-run setup that creates the workspace, default landing page, and email sequence configuration in one flow.

---

## Project Lifecycle Phases

The platform tracks each workspace through six phases:

| Phase | Description |
|---|---|
| Ideation | Capturing and validating the idea |
| Building | Active development and construction |
| Pre-launch | Testing, waiting list open, pre-sales |
| Live | Product is live and accepting customers |
| Scaling | Active growth and expansion |
| Archived | Project completed or sunset |

---

## Billing & Plans

Three plan tiers are supported. Each workspace is automatically provisioned with the **Free** plan on creation.

| Limit | Free | Growth | Scale |
|---|---|---|---|
| Contacts | 500 | 10,000 | Unlimited |
| Offers | 2 | 10 | Unlimited |
| Email Sequences | 1 | 5 | Unlimited |
| Landing Pages | 1 | Unlimited | Unlimited |

Plan enforcement is applied at contact creation and offer/sequence creation points.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Database | Supabase (PostgreSQL) |
| Auth | Supabase Auth (email/password) |
| Styling | Tailwind CSS |
| Payments | Stripe (founder's own keys) |
| Email delivery | Resend |
| UI Components | Radix UI primitives |
| Charts | Recharts |
| Notifications | Sonner (toast) |

---

## Architecture

```
/app
  /(auth)          — Login, Register pages
  /dashboard       — All authenticated app routes
    /assets        — Asset Hub
    /contacts      — Contact CRM
    /email-sequence — Email automation
    /journal       — Founder journal
    /landing-page  — Landing page editor
    /offers        — Pricing offers
    /settings      — Workspace & account settings
  /api             — API routes (checkout, contacts, email, webhooks)
  /onboarding      — First-run setup
  /p/[slug]        — Public landing pages

/components
  /assets          — Asset Hub UI
  /contacts        — Contacts CRM UI
  /dashboard       — Sidebar, stats cards, revenue chart
  /email-sequence  — Sequence editor UI
  /journal         — Journal UI
  /landing-page    — Page editor, preview renderer, public page
  /marketing       — Marketing site components
  /offers          — Offers UI
  /settings        — Settings UI
  /ui              — Shared UI primitives

/lib
  /billing         — Plan limits enforcement
  /email           — Email processing and sending services
  /supabase        — Client, server, admin Supabase instances
  /types.ts        — All shared TypeScript types
  /utils.ts        — Utility functions

/supabase
  /functions       — Supabase Edge Functions
  /migrations      — Database migration history
```

---

## Database Schema (Key Tables)

- `workspaces` — Founder workspace and project settings
- `workspace_assets` — External tool/resource links
- `landing_pages` — Landing page content and configuration
- `contacts` — All leads and customers
- `email_sequences` — Email campaign definitions
- `sequence_emails` — Individual emails within a sequence
- `email_logs` — Sent email tracking
- `offers` — Pricing tiers and offer definitions
- `stripe_configs` — Stripe API key storage per workspace
- `journal_entries` — Founder journal entries
- `plans` — Platform billing plans
- `workspace_subscriptions` — Workspace plan assignments
- `usage_events` — Usage tracking for billing enforcement

All tables have Row Level Security (RLS) enabled. All data access is scoped to the authenticated user's workspace.

---

## Security

- All database tables protected with Row Level Security (RLS)
- Stripe secret keys stored encrypted at rest in Supabase (per workspace)
- No shared API keys — each founder uses their own Stripe account
- Authentication via Supabase Auth (JWT-based sessions)
- Middleware protects all `/dashboard` and `/onboarding` routes
- Server-side Supabase client used for all data mutations

---

## Deployment

The application is built and deployed as a Next.js application. Environment variables required:

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```

Optional (for platform-level Stripe billing):
```
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
```

Optional (for platform-level email):
```
RESEND_API_KEY=
```

---

## Built By

**Empowered Solutions Ltd Co**
Web: https://unaxi.net
Product: https://solofounder.work

&copy; 2026 Empowered Solutions Ltd Co. All rights reserved.
