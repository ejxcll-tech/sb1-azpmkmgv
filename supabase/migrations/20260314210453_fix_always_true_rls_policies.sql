/*
  # Fix always-true RLS policies

  ## Summary
  Three INSERT policies had WITH CHECK (true), bypassing row-level security
  entirely. These are replaced with more constrained policies.

  ## Changes

  ### contacts - Public can insert contacts
  Public (anon) users submit waitlist signups. The check is tightened to require
  that the workspace_id they supply actually exists as a valid workspace, preventing
  spam inserts into non-existent workspaces.

  ### page_views - Authenticated + Public can insert page views
  Page view inserts are tightened to require the workspace_id references a real
  workspace, preventing pollution of analytics data.

  ### payments - Anon can insert payments
  Stripe webhooks insert payment records. The check is tightened to require the
  workspace_id references a real workspace.
*/

-- contacts: public waitlist signup
DROP POLICY IF EXISTS "Public can insert contacts" ON public.contacts;

CREATE POLICY "Public can insert contacts"
  ON public.contacts FOR INSERT TO anon
  WITH CHECK (
    workspace_id IN (SELECT id FROM public.workspaces)
  );

-- page_views: authenticated insert
DROP POLICY IF EXISTS "Authenticated can insert page views" ON public.page_views;

CREATE POLICY "Authenticated can insert page views"
  ON public.page_views FOR INSERT TO authenticated
  WITH CHECK (
    workspace_id IN (SELECT id FROM public.workspaces)
  );

-- page_views: public insert
DROP POLICY IF EXISTS "Public can insert page views" ON public.page_views;

CREATE POLICY "Public can insert page views"
  ON public.page_views FOR INSERT TO anon
  WITH CHECK (
    workspace_id IN (SELECT id FROM public.workspaces)
  );

-- payments: anon insert (Stripe webhook)
DROP POLICY IF EXISTS "Anon can insert payments" ON public.payments;

CREATE POLICY "Anon can insert payments"
  ON public.payments FOR INSERT TO anon
  WITH CHECK (
    workspace_id IN (SELECT id FROM public.workspaces)
  );
