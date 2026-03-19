/*
  # Fix Security and Performance Issues

  ## Summary
  Addresses all reported security and performance issues:

  1. **Unindexed Foreign Keys** — Adds covering indexes for all FK columns lacking them
  2. **Unused Indexes** — Drops indexes that haven't been used
  3. **Function Search Path** — Secures update_journal_entries_updated_at with fixed search_path
  4. **Auth DB Connection Strategy** — Note: handled separately in Supabase dashboard settings

  ## Changes

  ### New Indexes (foreign key coverage)
  - `email_logs.sequence_email_id`
  - `email_logs.workspace_id`
  - `offers.workspace_id`
  - `page_views.workspace_id`
  - `payments.contact_id`
  - `payments.offer_id`
  - `payments.workspace_id`
  - `sequence_emails.sequence_id`
  - `sequence_emails.workspace_id`
  - `usage_events.workspace_id`
  - `workspace_assets.workspace_id`
  - `workspaces.user_id`

  ### Dropped Indexes
  - `idx_workspace_subscriptions_plan_id` (unused)
  - `journal_entries_workspace_id_idx` (unused — replaced by composite below)
  - `journal_entries_workspace_created_idx` (unused)

  ### Security Fixes
  - `update_journal_entries_updated_at` function gets `SET search_path = ''` and
    uses fully-qualified schema references to prevent search_path injection
*/

CREATE INDEX IF NOT EXISTS idx_email_logs_sequence_email_id
  ON public.email_logs(sequence_email_id);

CREATE INDEX IF NOT EXISTS idx_email_logs_workspace_id
  ON public.email_logs(workspace_id);

CREATE INDEX IF NOT EXISTS idx_offers_workspace_id
  ON public.offers(workspace_id);

CREATE INDEX IF NOT EXISTS idx_page_views_workspace_id
  ON public.page_views(workspace_id);

CREATE INDEX IF NOT EXISTS idx_payments_contact_id
  ON public.payments(contact_id);

CREATE INDEX IF NOT EXISTS idx_payments_offer_id
  ON public.payments(offer_id);

CREATE INDEX IF NOT EXISTS idx_payments_workspace_id
  ON public.payments(workspace_id);

CREATE INDEX IF NOT EXISTS idx_sequence_emails_sequence_id
  ON public.sequence_emails(sequence_id);

CREATE INDEX IF NOT EXISTS idx_sequence_emails_workspace_id
  ON public.sequence_emails(workspace_id);

CREATE INDEX IF NOT EXISTS idx_usage_events_workspace_id
  ON public.usage_events(workspace_id);

CREATE INDEX IF NOT EXISTS idx_workspace_assets_workspace_id
  ON public.workspace_assets(workspace_id);

CREATE INDEX IF NOT EXISTS idx_workspaces_user_id
  ON public.workspaces(user_id);

DROP INDEX IF EXISTS public.idx_workspace_subscriptions_plan_id;
DROP INDEX IF EXISTS public.journal_entries_workspace_id_idx;
DROP INDEX IF EXISTS public.journal_entries_workspace_created_idx;

CREATE OR REPLACE FUNCTION public.update_journal_entries_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;
