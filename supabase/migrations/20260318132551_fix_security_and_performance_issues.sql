/*
  # Fix Security and Performance Issues

  ## Summary
  Addresses all reported security advisories and performance warnings:

  1. **Unindexed Foreign Key**
     - Adds index on `workspace_subscriptions.plan_id` to cover the `workspace_subscriptions_plan_id_fkey` foreign key

  2. **RLS Auth Function Re-evaluation**
     - Rewrites RLS policies on `workspace_subscriptions` and `usage_events` to wrap `auth.uid()` in a subselect,
       preventing per-row re-evaluation and improving query performance at scale

  3. **Unused Indexes Removed**
     - Drops all indexes flagged as unused to reduce write overhead and storage bloat

  4. **Mutable search_path on Functions**
     - Recreates `update_updated_at_column`, `update_workspace_assets_updated_at`, and `provision_free_subscription`
       with `SET search_path = ''` and fully-qualified object references to prevent search_path injection
*/

-- 1. Add index for unindexed FK: workspace_subscriptions.plan_id
CREATE INDEX IF NOT EXISTS idx_workspace_subscriptions_plan_id
  ON public.workspace_subscriptions (plan_id);

-- 2. Fix RLS policies to avoid per-row auth function re-evaluation

-- workspace_subscriptions
DROP POLICY IF EXISTS "Workspace owner can view own subscription" ON public.workspace_subscriptions;
CREATE POLICY "Workspace owner can view own subscription"
  ON public.workspace_subscriptions
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.workspaces
      WHERE workspaces.id = workspace_subscriptions.workspace_id
        AND workspaces.user_id = (SELECT auth.uid())
    )
  );

-- usage_events
DROP POLICY IF EXISTS "Workspace owner can view own usage" ON public.usage_events;
CREATE POLICY "Workspace owner can view own usage"
  ON public.usage_events
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.workspaces
      WHERE workspaces.id = usage_events.workspace_id
        AND workspaces.user_id = (SELECT auth.uid())
    )
  );

-- 3. Drop unused indexes
DROP INDEX IF EXISTS public.workspaces_user_id_idx;
DROP INDEX IF EXISTS public.workspaces_slug_idx;
DROP INDEX IF EXISTS public.landing_pages_workspace_id_idx;
DROP INDEX IF EXISTS public.contacts_workspace_id_idx;
DROP INDEX IF EXISTS public.contacts_status_idx;
DROP INDEX IF EXISTS public.sequence_emails_sequence_id_idx;
DROP INDEX IF EXISTS public.offers_workspace_id_idx;
DROP INDEX IF EXISTS public.page_views_workspace_id_idx;
DROP INDEX IF EXISTS public.page_views_created_at_idx;
DROP INDEX IF EXISTS public.payments_workspace_id_idx;
DROP INDEX IF EXISTS public.payments_created_at_idx;
DROP INDEX IF EXISTS public.email_logs_sequence_email_id_idx;
DROP INDEX IF EXISTS public.email_logs_workspace_id_idx;
DROP INDEX IF EXISTS public.payments_contact_id_idx;
DROP INDEX IF EXISTS public.payments_offer_id_idx;
DROP INDEX IF EXISTS public.sequence_emails_workspace_id_idx;
DROP INDEX IF EXISTS public.idx_workspace_subscriptions_workspace_id;
DROP INDEX IF EXISTS public.idx_workspace_subscriptions_stripe_customer_id;
DROP INDEX IF EXISTS public.idx_workspace_subscriptions_stripe_subscription_id;
DROP INDEX IF EXISTS public.idx_usage_events_workspace_id;
DROP INDEX IF EXISTS public.idx_usage_events_workspace_type;
DROP INDEX IF EXISTS public.workspace_assets_workspace_id_idx;
DROP INDEX IF EXISTS public.workspace_assets_pinned_idx;

-- 4. Fix mutable search_path on functions by recreating with SET search_path = ''

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.update_workspace_assets_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.provision_free_subscription()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.workspace_subscriptions (workspace_id, plan_id, status)
  VALUES (NEW.id, 'free', 'active')
  ON CONFLICT (workspace_id) DO NOTHING;
  RETURN NEW;
END;
$$;
