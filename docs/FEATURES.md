# Solo Founder Launchpad — Feature Reference

**Product:** Solo Founder Launchpad
**URL:** https://solofounder.live
**Built by:** Empowered Solutions Ltd Co

---

## What Makes Solo Founder Launchpad Unique

Most tools are built for teams. Solo Founder Launchpad is engineered for one person running an entire business. The distinction is not just a marketing claim — it's reflected in every design decision:

- **Single-context workspace**: Everything about your project lives in one place. No copy-pasting between apps. No tab hell.
- **Phase-aware architecture**: The platform understands where you are in your founder journey (Ideation → Building → Pre-launch → Live → Scaling) and surfaces the right tools at the right time.
- **No infrastructure tax**: There is no setup ritual. Register, onboard, and you have a live CRM, landing page builder, email system, offer manager, and analytics in under 5 minutes.
- **Bring your own Stripe**: You keep 100% of your revenue. The platform stores your Stripe keys and proxies checkout — you are never a sub-merchant on our platform.
- **Unified data model**: Your contacts, emails, offers, landing page, and analytics all share the same underlying data. When someone signs up on your landing page, they appear in your CRM, trigger your email sequence, and count in your dashboard — automatically, with no integration work.

---

## Feature: Dashboard

**Route:** `/dashboard`

The founder's real-time command centre.

### Metrics displayed
| Metric | Description |
|---|---|
| Page Views | Total views of the public landing page |
| Total Contacts | All leads, subscribers, and customers |
| Customers | Contacts with status = customer |
| Revenue (30d) | Sum of payments in last 30 days |
| Journal Entries | Total notes logged |

### Dashboard Panels
- **Revenue Chart** — 30-day payment trend (bar chart via Recharts)
- **Recent Signups** — Last 5 contacts with status badge (Waitlist / Subscriber / Customer)
- **Pinned Assets** — Quick-access links to pinned workspace assets
- **Recent Journal Entries** — Last 3 journal notes with tag and timestamp
- **Launch Mode Indicator** — Shows whether the landing page is in Waitlist or Live mode with a quick-action link

---

## Feature: Journal

**Route:** `/dashboard/journal`

A rapid-capture note system built into the workspace. Designed for the founder's thinking process — not a general note app.

### Tag Categories
| Tag | Use Case |
|---|---|
| Idea | New feature concepts, business pivots, experiments |
| Bug | Issues found during testing or from customers |
| To-Do | Action items that need tracking |
| Decision | Key decisions made and the reasoning behind them |
| Customer Intel | Feedback, quotes, pain points from real users |
| General | Catch-all for anything else |

### Capabilities
- Create, edit, delete entries
- Full-text search across all entries
- Filter view by tag type
- Timestamps showing when entries were created and last edited
- Keyboard shortcut: Ctrl+Enter (or Cmd+Enter) to save without clicking

### What Makes It Unique
The Journal is context-aware — it lives inside the workspace, not in a separate app. Notes captured here inform the dashboard overview and stay permanently linked to the specific project they were written for.

---

## Feature: Asset Hub

**Route:** `/dashboard/assets`

A centralised inventory of every external tool, link, and resource connected to the project.

### Asset Types
| Type | Examples |
|---|---|
| Repository | GitHub, GitLab, Bitbucket |
| Spreadsheet | Google Sheets, Airtable, Notion tables |
| Document | Google Docs, Notion pages, Confluence |
| Marketing | Ad accounts, social media profiles, brand kits |
| Design | Figma, Canva, Adobe XD |
| Analytics | Google Analytics, Plausible, Mixpanel |
| Scheduling | Calendly, Cal.com, Tidycal |
| Other | Any other external resource |

### Capabilities
- Add, edit, delete assets
- Pin assets to the dashboard for instant access
- Filter by asset type
- Full-text search by name
- Optional notes field per asset
- Phase tracking (the asset hub reflects the project's current phase)

### What Makes It Unique
Asset Hub eliminates the "where did I put that link" problem permanently. Everything connected to the project is catalogued, labelled, and accessible from within the workspace — not scattered across browser bookmarks and Slack messages.

---

## Feature: Landing Page Builder

**Route:** `/dashboard/landing-page`
**Public URL pattern:** `/p/{workspace-slug}`

A complete no-code landing page editor with live split-screen preview.

### Editable Sections
| Section | Fields | Toggle |
|---|---|---|
| Hero | Headline, Subheadline, CTA button text, optional image URL | Always on |
| Problem | Title, body text | Yes |
| Features / Solution | Title + up to 6 feature bullet points (title + description each) | Yes |
| Social Proof | Up to 3 testimonials (name, role/company, quote) | Yes |
| Pricing | Auto-populated from active Offers | Yes |
| FAQ | Unlimited Q&A pairs | Yes |

### Modes
- **Waitlist Mode** — Landing page shows an email capture form. Signups go directly into the Contact CRM with status "Waitlist".
- **Live Mode** — Landing page shows the primary Offer's checkout button. Clicking initiates a Stripe checkout session.

Toggle between modes with a single switch. No re-deployment required.

### Live Preview
The editor uses a split-screen layout: left panel for editing, right panel shows a real-time rendered preview of exactly what visitors see.

### What Makes It Unique
The landing page is not an isolated tool. It is directly wired to:
- Your **Offers** (auto-renders the primary offer's price and checkout)
- Your **Contacts** (signups flow straight into the CRM)
- Your **Email Sequences** (new contacts automatically enter the nurture flow)
- Your **Dashboard** (page view metrics update in real-time)

---

## Feature: Offers & Checkout

**Route:** `/dashboard/offers`

Create and manage the pricing structure for the product.

### Offer Fields
| Field | Description |
|---|---|
| Name | e.g. "Starter", "Pro Annual" |
| Description | Short value proposition |
| Price | Amount in the selected currency |
| Billing Type | One-time payment or recurring subscription |
| Stripe Price ID | Optional: link to an existing Stripe price |
| Primary Flag | Marks which offer appears on the landing page |
| Active/Inactive | Toggle offer visibility without deleting |

### Stripe Integration
The founder connects their own Stripe account by entering:
- Publishable Key
- Secret Key
- Webhook Secret

The platform uses these keys to create Stripe Checkout Sessions server-side. Revenue stays 100% in the founder's Stripe account. The platform never takes a cut.

Includes an in-app webhook setup guide showing the exact Stripe Dashboard steps.

### What Makes It Unique
Most landing page tools make you use their payment processor (and take 2–5% of every sale). Solo Founder Launchpad uses your Stripe account directly. Zero platform fees on revenue.

---

## Feature: Email Sequences

**Route:** `/dashboard/email-sequence`

Automated email campaigns that trigger automatically when a new contact is added.

### Sequence Structure
- Each workspace has one email sequence (expandable in Growth/Scale plans)
- Up to 5 emails per sequence
- Each email has:
  - Subject line
  - Body (plain text / HTML)
  - Delay in days (from signup date)
  - Active/inactive toggle per email

### Personalisation Placeholders
| Placeholder | Resolves To |
|---|---|
| `{name}` | Contact's name (or "there" if blank) |
| `{email}` | Contact's email address |

### Controls
- Activate / pause the entire sequence with one toggle
- Send a test email to any address before activating
- Manually trigger sequence processing (useful during testing)
- View total sent count per email

### Infrastructure
Email delivery is powered by **Resend**. A Supabase Edge Function (`process-email-sequences`) handles the scheduled processing and respects send delays.

### What Makes It Unique
The sequence is embedded in the workspace. When a visitor signs up on your landing page, they enter the CRM as "Waitlist" and immediately enter the email sequence — no Zapier glue, no webhook configuration, no third-party sync.

---

## Feature: Contact Management (CRM)

**Route:** `/dashboard/contacts`

A lightweight CRM capturing every person who has interacted with the product.

### Contact Lifecycle
```
Waitlist → Subscriber → Customer
```

Contacts advance through this lifecycle either manually or automatically (e.g. completing a Stripe checkout moves them to Customer).

### Fields Per Contact
- Email address
- Name (optional)
- Status (Waitlist / Subscriber / Customer)
- Source (how they arrived: e.g. landing page, manual add)
- Stripe Customer ID (auto-populated on purchase)
- Join date

### Capabilities
- Search by name or email
- Filter by status
- Bulk status update (select multiple, change status)
- Export all contacts to CSV (standard spreadsheet-compatible format)
- Delete individual contacts
- View contact count by status (header metrics)

### What Makes It Unique
The CRM is populated automatically from every source the platform manages — landing page signups, Stripe webhook events, and manual imports — without any integration work.

---

## Feature: Settings

**Route:** `/dashboard/settings`

### Workspace Settings
- Project name
- Public URL slug (auto-slugifies from project name; manual override available)
- Description

Changing the slug updates the public landing page URL. The platform warns that existing links will break.

### Account Settings
- View account email address
- Change password (minimum 6 characters)

---

## Feature: Onboarding

**Route:** `/onboarding`

A guided setup flow for new users.

### Steps
1. Enter project name (auto-generates public URL slug, shown in real-time)
2. Optional project description
3. Submit — platform creates:
   - Workspace record
   - Default blank landing page
   - Default email sequence
   - Default Stripe configuration record

The entire flow is one screen, one submit. Users reach a fully provisioned workspace in under 60 seconds.

---

## Public Landing Page

**Route:** `/p/{workspace-slug}`

The public-facing page built by the founder in the Landing Page Builder. This page is fully rendered server-side (SEO-friendly) and handles:

- Rendering all enabled sections from the workspace's landing page configuration
- Waitlist signup form (captures email + optional name, adds to CRM, triggers email sequence)
- Live checkout button (creates a Stripe Checkout Session for the primary offer)

---

## Plan Limits Summary

| Feature | Free | Growth ($49/mo) | Scale ($149/mo) |
|---|---|---|---|
| Workspaces | 1 | 3 | Unlimited |
| Landing Pages | 1 | Unlimited | Unlimited |
| Contacts | 500 | 10,000 | Unlimited |
| Offers | 2 | 10 | Unlimited |
| Email Sequences | 1 | 5 | Unlimited |
| Asset Hub | Included | Included | Included |
| Journal | Included | Included | Included |
| Stripe Integration | Included | Included | Included |
| White-label | No | No | Yes |
| Storage | 5GB | 50GB | 250GB |

---

## Summary: What Solo Founder Launchpad Replaces

| Old Tool | Replaced By |
|---|---|
| Notion (project notes) | Journal + Asset Hub |
| Trello / Linear | Project Hub phases |
| Webflow / Carrd | Landing Page Builder |
| Mailchimp / ConvertKit | Email Sequences |
| Typeform / Tally | Landing page signup form |
| HubSpot / Airtable CRM | Contact Management |
| Gumroad / Lemon Squeezy | Offers + Stripe Checkout |
| Stripe Dashboard (basic) | Revenue Dashboard |
| Google Analytics (basic) | Dashboard metrics |
| Linktree / Bento | Asset Hub |

**One platform. One subscription. One login. Full lifecycle.**

---

*Solo Founder Launchpad is a product of Empowered Solutions Ltd Co*
*https://solofounder.live · https://unaxi.net*
