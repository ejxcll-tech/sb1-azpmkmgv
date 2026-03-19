/*
  # Platform Subscription Infrastructure

  Adds the foundation for monetizing this app as a SaaS product when distributed.

  ## New Tables

  ### `plans`
  Defines the tiers available to workspace owners (e.g., Free, Starter, Pro).
  - `id` - unique plan identifier (slug-style, e.g. "free", "starter", "pro")
  - `name` - display name
  - `price_monthly` - monthly price in cents (0 = free)
  - `price_yearly` - yearly price in cents
  - `stripe_price_id_monthly` - Stripe price ID for monthly billing
  - `stripe_price_id_yearly` - Stripe price ID for yearly billing
  - `max_contacts` - contact limit (-1 = unlimited)
  - `max_sequences` - email sequence limit (-1 = unlimited)
  - `max_offers` - offer limit (-1 = unlimited)
  - `is_active` - whether this plan is currently available
  - `sort_order` - display order

  ### `workspace_subscriptions`
  Tracks which plan each workspace is on, including Stripe billing details.
  - `id` - primary key
  - `workspace_id` - FK to workspaces
  - `plan_id` - FK to plans
  - `status` - trialing | active | past_due | canceled | paused
  - `stripe_customer_id` - Stripe customer ID for platform billing
  - `stripe_subscription_id` - Stripe subscription ID for platform billing
  - `current_period_start` - billing cycle start
  - `current_period_end` - billing cycle end
  - `cancel_at_period_end` - scheduled cancellation flag
  - `trial_ends_at` - trial expiry (null if no trial)

  ### `usage_events`
  Lightweight event log for auditing and enforcing limits.
  - `id` - primary key
  - `workspace_id` - FK to workspaces
  - `event_type` - contact_created | email_sent | offer_created | sequence_created
  - `created_at` - timestamp

  ## Security
  - RLS enabled on all three tables
  - workspace owners can read their own subscription and usage
  - plans are publicly readable (needed for pricing page)
  - only service role can insert/update subscriptions and usage events
*/

CREATE TABLE IF NOT EXISTS plans (
  id text PRIMARY KEY,
  name text NOT NULL,
  price_monthly integer NOT NULL DEFAULT 0,
  price_yearly integer NOT NULL DEFAULT 0,
  stripe_price_id_monthly text,
  stripe_price_id_yearly text,
  max_contacts integer NOT NULL DEFAULT 500,
  max_sequences integer NOT NULL DEFAULT 1,
  max_offers integer NOT NULL DEFAULT 3,
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO plans (id, name, price_monthly, price_yearly, max_contacts, max_sequences, max_offers, sort_order)
VALUES
  ('free',    'Free',    0,      0,       250,  1,  2, 0),
  ('starter', 'Starter', 2900,   29000,   2500, 3,  10, 1),
  ('pro',     'Pro',     7900,   79000,   -1,   -1, -1, 2)
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS workspace_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  plan_id text NOT NULL REFERENCES plans(id) DEFAULT 'free',
  status text NOT NULL DEFAULT 'active'
    CHECK (status IN ('trialing', 'active', 'past_due', 'canceled', 'paused')),
  stripe_customer_id text,
  stripe_subscription_id text,
  current_period_start timestamptz,
  current_period_end timestamptz,
  cancel_at_period_end boolean NOT NULL DEFAULT false,
  trial_ends_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (workspace_id)
);

CREATE INDEX IF NOT EXISTS idx_workspace_subscriptions_workspace_id ON workspace_subscriptions(workspace_id);
CREATE INDEX IF NOT EXISTS idx_workspace_subscriptions_stripe_customer_id ON workspace_subscriptions(stripe_customer_id);
CREATE INDEX IF NOT EXISTS idx_workspace_subscriptions_stripe_subscription_id ON workspace_subscriptions(stripe_subscription_id);

CREATE TABLE IF NOT EXISTS usage_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  event_type text NOT NULL
    CHECK (event_type IN ('contact_created', 'email_sent', 'offer_created', 'sequence_created')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_usage_events_workspace_id ON usage_events(workspace_id);
CREATE INDEX IF NOT EXISTS idx_usage_events_workspace_type ON usage_events(workspace_id, event_type);

ALTER TABLE plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE workspace_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE usage_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Plans are publicly readable"
  ON plans FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

CREATE POLICY "Workspace owner can view own subscription"
  ON workspace_subscriptions FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM workspaces
      WHERE workspaces.id = workspace_subscriptions.workspace_id
      AND workspaces.user_id = auth.uid()
    )
  );

CREATE POLICY "Workspace owner can view own usage"
  ON usage_events FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM workspaces
      WHERE workspaces.id = usage_events.workspace_id
      AND workspaces.user_id = auth.uid()
    )
  );

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger
    WHERE tgname = 'set_workspace_subscriptions_updated_at'
  ) THEN
    CREATE TRIGGER set_workspace_subscriptions_updated_at
      BEFORE UPDATE ON workspace_subscriptions
      FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  END IF;
END $$;
