/*
  # Fix Security & Performance Issues

  ## Summary
  Addresses all flagged issues from the Supabase security advisor:

  1. **Missing FK Indexes**
     - Add index on `journal_entries.workspace_id`
     - Add index on `workspace_subscriptions.plan_id`

  2. **RLS Auth Function Performance**
     Replace bare `auth.uid()` / `auth.jwt()` calls with `(select auth.uid())` pattern
     in all affected policies so Postgres can initialize them once per query instead of
     once per row:
     - `admin_users`: Admins can view admin_users
     - `license_keys`: all 5 policies

  3. **Unused Indexes Removed**
     Drop indexes that have never been used to reduce write overhead and storage:
     - email_logs: idx_email_logs_sequence_email_id, idx_email_logs_workspace_id
     - offers: idx_offers_workspace_id
     - page_views: idx_page_views_workspace_id
     - payments: idx_payments_contact_id, idx_payments_offer_id, idx_payments_workspace_id
     - sequence_emails: idx_sequence_emails_sequence_id, idx_sequence_emails_workspace_id
     - usage_events: idx_usage_events_workspace_id
     - workspace_assets: idx_workspace_assets_workspace_id
     - workspaces: idx_workspaces_user_id
     - admin_users: idx_admin_users_user_id
     - license_keys: idx_license_keys_key, idx_license_keys_issued_by,
                     idx_license_keys_redeemed_by, idx_license_keys_is_active

  4. **Multiple Permissive SELECT Policies on license_keys**
     Merge the two SELECT policies into one to avoid double-evaluation.

  ## Notes
  - All DROP INDEX and policy changes are safe/non-destructive
  - The covering FK indexes are small and improve JOIN performance
*/

-- ─── 1. Add missing FK covering indexes ───────────────────────────────────────

CREATE INDEX IF NOT EXISTS idx_journal_entries_workspace_id
  ON public.journal_entries (workspace_id);

CREATE INDEX IF NOT EXISTS idx_workspace_subscriptions_plan_id
  ON public.workspace_subscriptions (plan_id);

-- ─── 2. Fix RLS init plan on admin_users ──────────────────────────────────────

DROP POLICY IF EXISTS "Admins can view admin_users" ON public.admin_users;

CREATE POLICY "Admins can view admin_users"
  ON public.admin_users
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_users au
      WHERE au.user_id = (SELECT auth.uid())
    )
  );

-- ─── 3. Fix RLS init plan on license_keys ─────────────────────────────────────

-- Drop all existing license_keys policies so we can recreate them cleanly
DROP POLICY IF EXISTS "Admins can view all license keys"            ON public.license_keys;
DROP POLICY IF EXISTS "Admins can insert license keys"              ON public.license_keys;
DROP POLICY IF EXISTS "Admins can update license keys"              ON public.license_keys;
DROP POLICY IF EXISTS "Admins can delete license keys"              ON public.license_keys;
DROP POLICY IF EXISTS "Authenticated users can look up a key to redeem" ON public.license_keys;

-- Helper: single expression used across policies
-- SELECT: merge the two permissive SELECT policies into one (fixes "Multiple Permissive Policies")
CREATE POLICY "license_keys_select"
  ON public.license_keys
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_users au
      WHERE au.user_id = (SELECT auth.uid())
    )
    OR
    (SELECT auth.uid()) IS NOT NULL
  );

CREATE POLICY "license_keys_insert"
  ON public.license_keys
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.admin_users au
      WHERE au.user_id = (SELECT auth.uid())
    )
  );

CREATE POLICY "license_keys_update"
  ON public.license_keys
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_users au
      WHERE au.user_id = (SELECT auth.uid())
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.admin_users au
      WHERE au.user_id = (SELECT auth.uid())
    )
  );

CREATE POLICY "license_keys_delete"
  ON public.license_keys
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_users au
      WHERE au.user_id = (SELECT auth.uid())
    )
  );

-- ─── 4. Drop unused indexes ───────────────────────────────────────────────────

DROP INDEX IF EXISTS public.idx_email_logs_sequence_email_id;
DROP INDEX IF EXISTS public.idx_email_logs_workspace_id;
DROP INDEX IF EXISTS public.idx_offers_workspace_id;
DROP INDEX IF EXISTS public.idx_page_views_workspace_id;
DROP INDEX IF EXISTS public.idx_payments_contact_id;
DROP INDEX IF EXISTS public.idx_payments_offer_id;
DROP INDEX IF EXISTS public.idx_payments_workspace_id;
DROP INDEX IF EXISTS public.idx_sequence_emails_sequence_id;
DROP INDEX IF EXISTS public.idx_sequence_emails_workspace_id;
DROP INDEX IF EXISTS public.idx_usage_events_workspace_id;
DROP INDEX IF EXISTS public.idx_workspace_assets_workspace_id;
DROP INDEX IF EXISTS public.idx_workspaces_user_id;
DROP INDEX IF EXISTS public.idx_admin_users_user_id;
DROP INDEX IF EXISTS public.idx_license_keys_key;
DROP INDEX IF EXISTS public.idx_license_keys_issued_by;
DROP INDEX IF EXISTS public.idx_license_keys_redeemed_by;
DROP INDEX IF EXISTS public.idx_license_keys_is_active;
