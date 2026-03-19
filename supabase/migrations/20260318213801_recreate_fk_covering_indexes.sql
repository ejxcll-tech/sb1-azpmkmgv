/*
  # Recreate FK Covering Indexes & Drop Unused Ones

  ## Summary
  The previous migration dropped FK indexes that were flagged as "unused" but
  the foreign keys themselves still need covering indexes for JOIN performance.
  This migration recreates all required FK indexes and drops the two new ones
  that are now flagged as unused.

  ## Changes

  ### New FK Covering Indexes
  - email_logs: sequence_email_id, workspace_id
  - license_keys: issued_by, redeemed_by
  - offers: workspace_id
  - page_views: workspace_id
  - payments: contact_id, offer_id, workspace_id
  - sequence_emails: sequence_id, workspace_id
  - usage_events: workspace_id
  - workspace_assets: workspace_id
  - workspaces: user_id

  ### Dropped Unused Indexes
  - idx_journal_entries_workspace_id (flagged unused)
  - idx_workspace_subscriptions_plan_id (flagged unused)

  ## Notes
  - All indexes use IF NOT EXISTS / IF EXISTS to be idempotent
  - These indexes are required by Postgres to efficiently enforce FK constraints
    and perform JOIN operations on these columns
*/

-- ─── Drop newly-flagged unused indexes ────────────────────────────────────────

DROP INDEX IF EXISTS public.idx_journal_entries_workspace_id;
DROP INDEX IF EXISTS public.idx_workspace_subscriptions_plan_id;

-- ─── Recreate all required FK covering indexes ────────────────────────────────

-- email_logs
CREATE INDEX IF NOT EXISTS idx_email_logs_sequence_email_id
  ON public.email_logs (sequence_email_id);

CREATE INDEX IF NOT EXISTS idx_email_logs_workspace_id
  ON public.email_logs (workspace_id);

-- license_keys
CREATE INDEX IF NOT EXISTS idx_license_keys_issued_by
  ON public.license_keys (issued_by);

CREATE INDEX IF NOT EXISTS idx_license_keys_redeemed_by
  ON public.license_keys (redeemed_by);

-- offers
CREATE INDEX IF NOT EXISTS idx_offers_workspace_id
  ON public.offers (workspace_id);

-- page_views
CREATE INDEX IF NOT EXISTS idx_page_views_workspace_id
  ON public.page_views (workspace_id);

-- payments
CREATE INDEX IF NOT EXISTS idx_payments_contact_id
  ON public.payments (contact_id);

CREATE INDEX IF NOT EXISTS idx_payments_offer_id
  ON public.payments (offer_id);

CREATE INDEX IF NOT EXISTS idx_payments_workspace_id
  ON public.payments (workspace_id);

-- sequence_emails
CREATE INDEX IF NOT EXISTS idx_sequence_emails_sequence_id
  ON public.sequence_emails (sequence_id);

CREATE INDEX IF NOT EXISTS idx_sequence_emails_workspace_id
  ON public.sequence_emails (workspace_id);

-- usage_events
CREATE INDEX IF NOT EXISTS idx_usage_events_workspace_id
  ON public.usage_events (workspace_id);

-- workspace_assets
CREATE INDEX IF NOT EXISTS idx_workspace_assets_workspace_id
  ON public.workspace_assets (workspace_id);

-- workspaces
CREATE INDEX IF NOT EXISTS idx_workspaces_user_id
  ON public.workspaces (user_id);
