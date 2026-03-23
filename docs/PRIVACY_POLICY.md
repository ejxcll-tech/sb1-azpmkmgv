# Privacy Policy

**Product:** Solo Founder Launchpad
**Operated by:** Empowered Solutions Ltd Co
**Website:** https://solofounder.work
**Company Website:** https://unaxi.net
**Effective Date:** 18 March 2026
**Last Updated:** 18 March 2026

---

## 1. Introduction

Empowered Solutions Ltd Co ("we", "us", "our") operates Solo Founder Launchpad, accessible at https://solofounder.work (the "Platform"). This Privacy Policy explains how we collect, use, store, share, and protect personal data when you use our Platform.

By registering for or using Solo Founder Launchpad, you agree to the practices described in this policy. If you do not agree, please do not use the Platform.

---

## 2. Who We Are

**Controller:** Empowered Solutions Ltd Co
**Website:** https://unaxi.net
**Contact for privacy matters:** Available via the contact form at https://unaxi.net

---

## 3. Data We Collect

### 3.1 Account Data (Platform Users / Founders)

When you register for Solo Founder Launchpad, we collect:

- Email address
- Password (stored as a hashed value; we never store plain-text passwords)
- Account creation timestamp

This data is required to create and maintain your account.

### 3.2 Workspace & Project Data

When you use the Platform to build your project, we store:

- Workspace name, description, and URL slug
- Landing page content you create (text, headlines, feature descriptions, FAQ items, testimonials)
- Journal entries you write
- Asset Hub links and notes you add
- Offers and pricing data you configure
- Email sequence content you write
- Your Stripe API keys (publishable key, secret key, webhook secret) — stored encrypted at rest

This data belongs to you. We process it solely to provide the service.

### 3.3 Your Contacts (End-User Data)

When visitors sign up on your landing page or are imported by you, we store on your behalf:

- Email address
- Name (if provided)
- Signup source
- Contact status (Waitlist / Subscriber / Customer)
- Stripe Customer ID (if a purchase is made)
- Signup timestamp

**You are the data controller for your contacts.** We are a data processor acting on your instructions. You are responsible for ensuring you have appropriate legal bases for collecting and processing your contacts' data (e.g. consent via your landing page sign-up form).

### 3.4 Payment Data

We do not process payments directly. Checkout is handled by **Stripe**, using your own Stripe account credentials. We store:

- Stripe Customer IDs (associated with contacts who purchase)
- Transaction metadata returned by Stripe webhooks (used to update contact status and display revenue metrics)

We do not store card numbers, bank account details, or any raw payment instrument data.

### 3.5 Usage & Technical Data

We automatically collect limited technical data to operate the service:

- Browser type and version
- Device type
- Pages visited and time spent
- IP address (used for security and fraud prevention, not for persistent tracking)
- Referrer URL

Usage events (contact created, email sent, offer created) are logged for billing plan enforcement.

### 3.6 Email Delivery Data

When email sequences are sent to your contacts via our Resend integration:

- We log whether each email was sent, failed, or is pending
- We store the email subject and body you authored
- We do not store email open rates or click tracking unless explicitly noted in future feature updates

---

## 4. How We Use Personal Data

| Purpose | Legal Basis |
|---|---|
| Creating and managing your account | Contract performance |
| Providing the Platform features (workspace, CRM, email sequences, landing pages) | Contract performance |
| Sending platform-related transactional emails (e.g. password reset) | Contract performance |
| Enforcing plan limits and billing | Contract performance / Legitimate interests |
| Security monitoring and fraud prevention | Legitimate interests |
| Improving the Platform | Legitimate interests |
| Complying with legal obligations | Legal obligation |

We do not use your data or your contacts' data for advertising, profiling, or sale to third parties.

---

## 5. Data Storage & Security

### Where Data Is Stored
All Platform data is stored in **Supabase** (PostgreSQL database) hosted on AWS infrastructure. Data may be stored in the EU or US depending on the Supabase region selected.

### Security Measures

- All database tables are protected with **Row Level Security (RLS)** — users can only access data belonging to their own workspace
- Passwords are hashed using bcrypt (via Supabase Auth)
- Stripe API keys are stored encrypted at rest
- All data transmission is encrypted via TLS/HTTPS
- Authentication uses short-lived JWT tokens managed by Supabase Auth
- API routes validate session tokens server-side before any data access

### Retention
We retain account and workspace data for as long as your account is active. If you delete your account, data is removed from the active database. Supabase backups may retain data for up to 30 days after deletion.

---

## 6. Third-Party Services

We use the following third-party services to operate the Platform. Each is a data sub-processor under applicable privacy law.

| Service | Purpose | Privacy Policy |
|---|---|---|
| Supabase | Database, authentication, edge functions | https://supabase.com/privacy |
| Stripe | Payment processing (via founder's own account) | https://stripe.com/privacy |
| Resend | Transactional email delivery | https://resend.com/privacy |
| Vercel (or equivalent host) | Application deployment and CDN | https://vercel.com/legal/privacy-policy |

We do not sell, rent, or share your data with any third party beyond those listed above, and only to the extent necessary to operate the Platform.

---

## 7. Your Rights

If you are in the European Economic Area (EEA), United Kingdom, or a jurisdiction with equivalent privacy legislation, you have the following rights:

**Right of Access** — You can request a copy of the personal data we hold about you.

**Right to Rectification** — You can correct inaccurate or incomplete data through your account settings or by contacting us.

**Right to Erasure** — You can request deletion of your account and associated data. Contact us via https://unaxi.net to submit a deletion request.

**Right to Restriction** — You can ask us to restrict processing in certain circumstances.

**Right to Data Portability** — You can export your contacts as CSV from within the Platform. For other data exports, contact us.

**Right to Object** — You can object to processing based on legitimate interests.

**Right to Withdraw Consent** — Where processing is based on consent, you may withdraw at any time.

To exercise any of these rights, contact us at https://unaxi.net. We will respond within 30 days.

**Your contacts' rights:** If one of your contacts requests access, erasure, or portability of their data, that request is directed at you as the data controller. We will support you in fulfilling such requests upon your instruction.

---

## 8. Cookies

Solo Founder Launchpad uses the following minimal cookie usage:

| Cookie | Purpose | Duration |
|---|---|---|
| Supabase Auth Session | Maintains your login session | Session / 1 week |
| CSRF token | Protects form submissions | Session |

We do not use advertising cookies, tracking pixels, or third-party analytics cookies.

---

## 9. Children's Privacy

Solo Founder Launchpad is not directed at children under 16 years of age. We do not knowingly collect data from children. If you believe a child has provided us with personal data, please contact us and we will delete it promptly.

---

## 10. International Transfers

If you are accessing the Platform from outside the United States, your data may be transferred to and processed in the United States or the European Union (depending on Supabase region). We rely on Supabase's data processing agreements and standard contractual clauses for such transfers where required by applicable law.

---

## 11. Your Contacts' Data — Your Responsibility

When you use Solo Founder Launchpad to collect email addresses from your own customers and leads:

- You are the **data controller** for those contacts
- You must have a valid legal basis (typically, explicit consent) for collecting their email addresses
- Your landing page must include a clear privacy notice or link to your own privacy policy before visitors submit their email
- You must honour any opt-out or deletion requests from your contacts
- You are responsible for the content of the emails sent through your email sequences

We provide the infrastructure; you remain responsible for the legality of how you use it.

---

## 12. Changes to This Policy

We may update this Privacy Policy from time to time. When we do, we will update the "Last Updated" date at the top of this document. For significant changes, we will notify registered users via email or an in-app notification.

Continued use of the Platform after changes are posted constitutes acceptance of the revised policy.

---

## 13. Contact

For all privacy-related enquiries, requests, or complaints:

**Empowered Solutions Ltd Co**
Website: https://unaxi.net
Contact form: Available at https://unaxi.net

For complaints that are not resolved to your satisfaction, you have the right to lodge a complaint with your local data protection authority.

---

*This Privacy Policy applies to Solo Founder Launchpad (https://solofounder.work), a product of Empowered Solutions Ltd Co.*
*Effective: 18 March 2026*
