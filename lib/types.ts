export type WorkspacePhase = 'ideation' | 'building' | 'pre_launch' | 'live' | 'scaling' | 'archived';

export interface Workspace {
  id: string; user_id: string; name: string; slug: string;
  description: string; is_launched: boolean; phase: WorkspacePhase;
  created_at: string; updated_at: string;
}

export type AssetType = 'repository' | 'spreadsheet' | 'document' | 'marketing' | 'design' | 'analytics' | 'scheduling' | 'other';

export interface WorkspaceAsset {
  id: string;
  workspace_id: string;
  name: string;
  url: string;
  asset_type: AssetType;
  note: string;
  is_pinned: boolean;
  created_at: string;
  updated_at: string;
}
export interface Feature { id: string; title: string; description: string; }
export interface Testimonial { id: string; name: string; role: string; quote: string; }
export interface FaqItem { id: string; question: string; answer: string; }
export interface LandingPage {
  id: string; workspace_id: string;
  hero_headline: string; hero_subheadline: string; hero_cta_text: string; hero_image_url: string;
  problem_title: string; problem_body: string; solution_title: string;
  features: Feature[]; testimonials: Testimonial[];
  pricing_title: string; pricing_subtitle: string; faq_items: FaqItem[];
  show_problem: boolean; show_features: boolean; show_testimonials: boolean;
  show_pricing: boolean; show_faq: boolean;
  created_at: string; updated_at: string;
}
export interface Contact {
  id: string; workspace_id: string; email: string; name: string;
  status: 'waitlist' | 'subscriber' | 'customer';
  source: string; stripe_customer_id: string; created_at: string; updated_at: string;
}
export interface EmailSequence {
  id: string; workspace_id: string; name: string; is_active: boolean;
  created_at: string; updated_at: string;
}
export interface SequenceEmail {
  id: string; sequence_id: string; workspace_id: string;
  subject: string; body: string; delay_days: number; position: number; is_active: boolean;
  created_at: string; updated_at: string;
}
export interface Offer {
  id: string; workspace_id: string; name: string; description: string;
  price: number; currency: string; billing_type: 'one_time' | 'subscription';
  stripe_price_id: string; is_active: boolean; is_primary: boolean;
  created_at: string; updated_at: string;
}
export interface StripeConfig {
  id: string; workspace_id: string;
  stripe_publishable_key: string; stripe_secret_key: string; stripe_webhook_secret: string;
  is_connected: boolean; created_at: string; updated_at: string;
}
export interface EmailLog {
  id: string; contact_id: string; sequence_email_id: string; workspace_id: string;
  status: 'sent' | 'failed' | 'pending'; sent_at: string;
}
export interface Plan {
  id: string; name: string;
  price_monthly: number; price_yearly: number;
  stripe_price_id_monthly: string | null; stripe_price_id_yearly: string | null;
  max_contacts: number; max_sequences: number; max_offers: number;
  is_active: boolean; sort_order: number; created_at: string;
}
export interface WorkspaceSubscription {
  id: string; workspace_id: string; plan_id: string;
  status: 'trialing' | 'active' | 'past_due' | 'canceled' | 'paused';
  stripe_customer_id: string | null; stripe_subscription_id: string | null;
  current_period_start: string | null; current_period_end: string | null;
  cancel_at_period_end: boolean; trial_ends_at: string | null;
  created_at: string; updated_at: string;
  plan?: Plan;
}
export type JournalTag = 'idea' | 'bug' | 'todo' | 'decision' | 'customer_intel' | 'general';

export interface JournalEntry {
  id: string;
  workspace_id: string;
  text: string;
  tag: JournalTag;
  created_at: string;
  updated_at: string;
}

export type UsageEventType = 'contact_created' | 'email_sent' | 'offer_created' | 'sequence_created';
