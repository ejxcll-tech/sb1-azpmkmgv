# Code Ownership & Verification Declaration

**Product:** Solo Founder Launchpad
**Product URL:** https://solofounder.live
**Owner:** Empowered Solutions Ltd Co
**Parent Company Site:** https://unaxi.net
**Document Date:** 2026-03-18

---

## Ownership Declaration

This document certifies that **Solo Founder Launchpad** and all of its source code, database schema, documentation, and associated assets are the exclusive intellectual property of **Empowered Solutions Ltd Co**.

This declaration is intended for use in:
- Business registration and IP filings
- Investor and partnership due diligence
- Platform ownership verification
- Code audit and security review processes
- Domain and hosting provider ownership verification

---

## Ownership Statement (Copy-Pastable)

```
INTELLECTUAL PROPERTY OWNERSHIP STATEMENT

Product Name:       Solo Founder Launchpad
Product URL:        https://solofounder.live
Owner:              Empowered Solutions Ltd Co
Parent Company URL: https://unaxi.net
Document Date:      2026-03-18

This statement confirms that Empowered Solutions Ltd Co is the sole
owner of the Solo Founder Launchpad codebase, including all source
files, database schemas, migration files, edge functions, UI
components, documentation, and associated intellectual property.

The product is built on the following open-source frameworks and
libraries which are used under their respective licences:

  - Next.js (MIT Licence)
  - React (MIT Licence)
  - TypeScript (Apache 2.0 Licence)
  - Tailwind CSS (MIT Licence)
  - Supabase (Apache 2.0 Licence)
  - Radix UI (MIT Licence)
  - Recharts (MIT Licence)
  - Stripe SDK (MIT Licence)
  - Resend SDK (MIT Licence)
  - Sonner (MIT Licence)
  - date-fns (MIT Licence)
  - lucide-react (ISC Licence)
  - class-variance-authority (Apache 2.0 Licence)

All proprietary application logic, database design, UI composition,
feature architecture, and business logic contained in this codebase
was authored by or on behalf of Empowered Solutions Ltd Co.

Authorised Representative: Empowered Solutions Ltd Co
Website: https://unaxi.net
Product: https://solofounder.live
```

---

## Technical Fingerprint

The following is a verifiable technical fingerprint of the project at the time of this document.

### Application Package Identity

```
Package Name:    solo-founder-launch-pad
Version:         0.1.0
Framework:       Next.js 14.2.13
Language:        TypeScript 5.x
Node Ecosystem:  npm
```

### Source Code Structure Manifest

```
/app/(auth)/login/page.tsx
/app/(auth)/register/page.tsx
/app/(auth)/layout.tsx
/app/api/checkout/route.ts
/app/api/contacts/route.ts
/app/api/email/process-sequences/route.ts
/app/api/email/send-test/route.ts
/app/api/webhooks/stripe/route.ts
/app/dashboard/layout.tsx
/app/dashboard/page.tsx
/app/dashboard/assets/page.tsx
/app/dashboard/contacts/page.tsx
/app/dashboard/email-sequence/page.tsx
/app/dashboard/journal/page.tsx
/app/dashboard/landing-page/page.tsx
/app/dashboard/offers/page.tsx
/app/dashboard/settings/page.tsx
/app/globals.css
/app/layout.tsx
/app/onboarding/page.tsx
/app/p/[slug]/page.tsx
/components/assets/assets-view.tsx
/components/contacts/contacts-view.tsx
/components/dashboard/revenue-chart.tsx
/components/dashboard/sidebar.tsx
/components/dashboard/stats-card.tsx
/components/email-sequence/sequence-editor.tsx
/components/journal/journal-view.tsx
/components/landing-page/editor.tsx
/components/landing-page/preview-renderer.tsx
/components/landing-page/public-page.tsx
/components/marketing/about-section.tsx
/components/marketing/cta-section.tsx
/components/marketing/features-section.tsx
/components/marketing/footer.tsx
/components/marketing/hero.tsx
/components/marketing/nav.tsx
/components/marketing/platform-section.tsx
/components/marketing/pricing-section.tsx
/components/marketing/stats-ticker.tsx
/components/marketing/testimonials-section.tsx
/components/offers/offers-view.tsx
/components/settings/settings-view.tsx
/components/ui/badge.tsx
/components/ui/button.tsx
/components/ui/card.tsx
/components/ui/dialog.tsx
/components/ui/input.tsx
/components/ui/label.tsx
/components/ui/select.tsx
/components/ui/separator.tsx
/components/ui/sonner.tsx
/components/ui/switch.tsx
/components/ui/table.tsx
/components/ui/tabs.tsx
/components/ui/textarea.tsx
/lib/billing/limits.ts
/lib/email/processor.ts
/lib/email/service.ts
/lib/supabase/admin.ts
/lib/supabase/client.ts
/lib/supabase/server.ts
/lib/types.ts
/lib/utils.ts
/middleware.ts
/supabase/functions/process-email-sequences/index.ts
```

### Database Migration History

All migrations below are owned by Empowered Solutions Ltd Co and define
the proprietary data architecture of Solo Founder Launchpad.

```
20260314210409  fix_missing_fk_indexes
20260314210437  fix_rls_auth_uid_performance
20260314210453  fix_always_true_rls_policies
20260316112614  add_platform_subscription_infrastructure
20260316112658  auto_provision_free_subscription_trigger
20260316113541  fix_missing_delete_rls_policies
20260318131408  add_assets_and_project_phase
20260318132551  fix_security_and_performance_issues
20260318132733  add_journal_entries
20260318133912  fix_security_and_performance_issues_v2
```

### Key Data Entities (Proprietary Schema Design)

The following database entities represent original architectural design
owned by Empowered Solutions Ltd Co:

```
workspaces                — Multi-phase project workspace model
workspace_assets          — Typed external resource catalogue
landing_pages             — Sectioned no-code page content model
contacts                  — Lifecycle-tracked CRM contact model
email_sequences           — Drip campaign sequence definition
sequence_emails           — Delay-based individual email model
email_logs                — Delivery tracking and audit trail
offers                    — Pricing offer with Stripe linkage
stripe_configs            — Per-workspace Stripe credential store
journal_entries           — Tagged founder note system
plans                     — Platform billing plan definitions
workspace_subscriptions   — Plan assignment and Stripe subscription tracking
usage_events              — Granular usage event tracking
```

---

## Verification Methods

The following methods can be used by any third party to verify ownership:

### DNS / Domain Verification
The canonical domain `solofounder.live` is registered to and controlled by Empowered Solutions Ltd Co. DNS records can be verified via standard WHOIS lookup.

### Supabase Project Ownership
The Supabase project backing this application is owned by the Empowered Solutions Ltd Co account. Project ownership can be verified by logging into the Supabase dashboard with the registered organisation credentials.

### Stripe Connect (If Applicable)
Platform-level Stripe credentials (if configured) are registered under the Empowered Solutions Ltd Co Stripe account.

### Resend Account
Email delivery credentials are registered to the Empowered Solutions Ltd Co Resend account.

---

## Third-Party Dependency Acknowledgements

This project uses the following third-party services. Empowered Solutions Ltd Co holds active accounts with each:

| Service | Role | Account Owner |
|---|---|---|
| Supabase | Database, Auth, Edge Functions | Empowered Solutions Ltd Co |
| Stripe | Payment processing (per-workspace) | Empowered Solutions Ltd Co (platform); individual founders (workspace-level) |
| Resend | Transactional email delivery | Empowered Solutions Ltd Co |
| Vercel / Hosting Provider | Application deployment | Empowered Solutions Ltd Co |

---

## Licence

All proprietary source code, designs, database schemas, and documentation contained in this repository are copyright &copy; 2026 Empowered Solutions Ltd Co. All rights reserved.

Unauthorised copying, distribution, modification, public display, or public performance of this software is strictly prohibited without express written permission from Empowered Solutions Ltd Co.

For licencing enquiries: contact via https://unaxi.net

---

*This document was generated on 2026-03-18 for Solo Founder Launchpad v0.1.0*
*Empowered Solutions Ltd Co — https://unaxi.net — https://solofounder.live*
