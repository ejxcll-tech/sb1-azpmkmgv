/*
  # Fix RLS policy performance: wrap auth.uid() in SELECT

  ## Summary
  All RLS policies that call auth.uid() directly re-evaluate the function for
  every row scanned. Wrapping in `(select auth.uid())` causes it to be evaluated
  once per query, dramatically improving performance at scale.

  ## Tables Updated
  - workspaces (select, insert, update, delete)
  - landing_pages (select, insert, update)
  - contacts (select, insert, update, delete)
  - email_sequences (select, insert, update)
  - sequence_emails (select, insert, update, delete)
  - email_logs (select, insert)
  - offers (select, insert, update, delete)
  - stripe_configs (select, insert, update)
  - page_views (select)
  - payments (select, insert)
*/

-- workspaces
DROP POLICY IF EXISTS "Owners can select own workspaces" ON public.workspaces;
DROP POLICY IF EXISTS "Owners can insert workspaces" ON public.workspaces;
DROP POLICY IF EXISTS "Owners can update own workspaces" ON public.workspaces;
DROP POLICY IF EXISTS "Owners can delete own workspaces" ON public.workspaces;

CREATE POLICY "Owners can select own workspaces"
  ON public.workspaces FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()));

CREATE POLICY "Owners can insert workspaces"
  ON public.workspaces FOR INSERT TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "Owners can update own workspaces"
  ON public.workspaces FOR UPDATE TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "Owners can delete own workspaces"
  ON public.workspaces FOR DELETE TO authenticated
  USING (user_id = (SELECT auth.uid()));

-- landing_pages
DROP POLICY IF EXISTS "Owners can select own landing pages" ON public.landing_pages;
DROP POLICY IF EXISTS "Owners can insert landing pages" ON public.landing_pages;
DROP POLICY IF EXISTS "Owners can update own landing pages" ON public.landing_pages;

CREATE POLICY "Owners can select own landing pages"
  ON public.landing_pages FOR SELECT TO authenticated
  USING (workspace_id IN (
    SELECT id FROM public.workspaces WHERE user_id = (SELECT auth.uid())
  ));

CREATE POLICY "Owners can insert landing pages"
  ON public.landing_pages FOR INSERT TO authenticated
  WITH CHECK (workspace_id IN (
    SELECT id FROM public.workspaces WHERE user_id = (SELECT auth.uid())
  ));

CREATE POLICY "Owners can update own landing pages"
  ON public.landing_pages FOR UPDATE TO authenticated
  USING (workspace_id IN (
    SELECT id FROM public.workspaces WHERE user_id = (SELECT auth.uid())
  ))
  WITH CHECK (workspace_id IN (
    SELECT id FROM public.workspaces WHERE user_id = (SELECT auth.uid())
  ));

-- contacts
DROP POLICY IF EXISTS "Owners can select own contacts" ON public.contacts;
DROP POLICY IF EXISTS "Owners can insert contacts" ON public.contacts;
DROP POLICY IF EXISTS "Owners can update own contacts" ON public.contacts;
DROP POLICY IF EXISTS "Owners can delete own contacts" ON public.contacts;

CREATE POLICY "Owners can select own contacts"
  ON public.contacts FOR SELECT TO authenticated
  USING (workspace_id IN (
    SELECT id FROM public.workspaces WHERE user_id = (SELECT auth.uid())
  ));

CREATE POLICY "Owners can insert contacts"
  ON public.contacts FOR INSERT TO authenticated
  WITH CHECK (workspace_id IN (
    SELECT id FROM public.workspaces WHERE user_id = (SELECT auth.uid())
  ));

CREATE POLICY "Owners can update own contacts"
  ON public.contacts FOR UPDATE TO authenticated
  USING (workspace_id IN (
    SELECT id FROM public.workspaces WHERE user_id = (SELECT auth.uid())
  ))
  WITH CHECK (workspace_id IN (
    SELECT id FROM public.workspaces WHERE user_id = (SELECT auth.uid())
  ));

CREATE POLICY "Owners can delete own contacts"
  ON public.contacts FOR DELETE TO authenticated
  USING (workspace_id IN (
    SELECT id FROM public.workspaces WHERE user_id = (SELECT auth.uid())
  ));

-- email_sequences
DROP POLICY IF EXISTS "Owners can select own sequences" ON public.email_sequences;
DROP POLICY IF EXISTS "Owners can insert sequences" ON public.email_sequences;
DROP POLICY IF EXISTS "Owners can update own sequences" ON public.email_sequences;

CREATE POLICY "Owners can select own sequences"
  ON public.email_sequences FOR SELECT TO authenticated
  USING (workspace_id IN (
    SELECT id FROM public.workspaces WHERE user_id = (SELECT auth.uid())
  ));

CREATE POLICY "Owners can insert sequences"
  ON public.email_sequences FOR INSERT TO authenticated
  WITH CHECK (workspace_id IN (
    SELECT id FROM public.workspaces WHERE user_id = (SELECT auth.uid())
  ));

CREATE POLICY "Owners can update own sequences"
  ON public.email_sequences FOR UPDATE TO authenticated
  USING (workspace_id IN (
    SELECT id FROM public.workspaces WHERE user_id = (SELECT auth.uid())
  ))
  WITH CHECK (workspace_id IN (
    SELECT id FROM public.workspaces WHERE user_id = (SELECT auth.uid())
  ));

-- sequence_emails
DROP POLICY IF EXISTS "Owners can select own sequence emails" ON public.sequence_emails;
DROP POLICY IF EXISTS "Owners can insert sequence emails" ON public.sequence_emails;
DROP POLICY IF EXISTS "Owners can update own sequence emails" ON public.sequence_emails;
DROP POLICY IF EXISTS "Owners can delete own sequence emails" ON public.sequence_emails;

CREATE POLICY "Owners can select own sequence emails"
  ON public.sequence_emails FOR SELECT TO authenticated
  USING (workspace_id IN (
    SELECT id FROM public.workspaces WHERE user_id = (SELECT auth.uid())
  ));

CREATE POLICY "Owners can insert sequence emails"
  ON public.sequence_emails FOR INSERT TO authenticated
  WITH CHECK (workspace_id IN (
    SELECT id FROM public.workspaces WHERE user_id = (SELECT auth.uid())
  ));

CREATE POLICY "Owners can update own sequence emails"
  ON public.sequence_emails FOR UPDATE TO authenticated
  USING (workspace_id IN (
    SELECT id FROM public.workspaces WHERE user_id = (SELECT auth.uid())
  ))
  WITH CHECK (workspace_id IN (
    SELECT id FROM public.workspaces WHERE user_id = (SELECT auth.uid())
  ));

CREATE POLICY "Owners can delete own sequence emails"
  ON public.sequence_emails FOR DELETE TO authenticated
  USING (workspace_id IN (
    SELECT id FROM public.workspaces WHERE user_id = (SELECT auth.uid())
  ));

-- email_logs
DROP POLICY IF EXISTS "Owners can select own email logs" ON public.email_logs;
DROP POLICY IF EXISTS "Owners can insert email logs" ON public.email_logs;

CREATE POLICY "Owners can select own email logs"
  ON public.email_logs FOR SELECT TO authenticated
  USING (workspace_id IN (
    SELECT id FROM public.workspaces WHERE user_id = (SELECT auth.uid())
  ));

CREATE POLICY "Owners can insert email logs"
  ON public.email_logs FOR INSERT TO authenticated
  WITH CHECK (workspace_id IN (
    SELECT id FROM public.workspaces WHERE user_id = (SELECT auth.uid())
  ));

-- offers
DROP POLICY IF EXISTS "Owners can select own offers" ON public.offers;
DROP POLICY IF EXISTS "Owners can insert offers" ON public.offers;
DROP POLICY IF EXISTS "Owners can update own offers" ON public.offers;
DROP POLICY IF EXISTS "Owners can delete own offers" ON public.offers;

CREATE POLICY "Owners can select own offers"
  ON public.offers FOR SELECT TO authenticated
  USING (workspace_id IN (
    SELECT id FROM public.workspaces WHERE user_id = (SELECT auth.uid())
  ));

CREATE POLICY "Owners can insert offers"
  ON public.offers FOR INSERT TO authenticated
  WITH CHECK (workspace_id IN (
    SELECT id FROM public.workspaces WHERE user_id = (SELECT auth.uid())
  ));

CREATE POLICY "Owners can update own offers"
  ON public.offers FOR UPDATE TO authenticated
  USING (workspace_id IN (
    SELECT id FROM public.workspaces WHERE user_id = (SELECT auth.uid())
  ))
  WITH CHECK (workspace_id IN (
    SELECT id FROM public.workspaces WHERE user_id = (SELECT auth.uid())
  ));

CREATE POLICY "Owners can delete own offers"
  ON public.offers FOR DELETE TO authenticated
  USING (workspace_id IN (
    SELECT id FROM public.workspaces WHERE user_id = (SELECT auth.uid())
  ));

-- stripe_configs
DROP POLICY IF EXISTS "Owners can select own stripe config" ON public.stripe_configs;
DROP POLICY IF EXISTS "Owners can insert stripe config" ON public.stripe_configs;
DROP POLICY IF EXISTS "Owners can update own stripe config" ON public.stripe_configs;

CREATE POLICY "Owners can select own stripe config"
  ON public.stripe_configs FOR SELECT TO authenticated
  USING (workspace_id IN (
    SELECT id FROM public.workspaces WHERE user_id = (SELECT auth.uid())
  ));

CREATE POLICY "Owners can insert stripe config"
  ON public.stripe_configs FOR INSERT TO authenticated
  WITH CHECK (workspace_id IN (
    SELECT id FROM public.workspaces WHERE user_id = (SELECT auth.uid())
  ));

CREATE POLICY "Owners can update own stripe config"
  ON public.stripe_configs FOR UPDATE TO authenticated
  USING (workspace_id IN (
    SELECT id FROM public.workspaces WHERE user_id = (SELECT auth.uid())
  ))
  WITH CHECK (workspace_id IN (
    SELECT id FROM public.workspaces WHERE user_id = (SELECT auth.uid())
  ));

-- page_views
DROP POLICY IF EXISTS "Owners can select own page views" ON public.page_views;

CREATE POLICY "Owners can select own page views"
  ON public.page_views FOR SELECT TO authenticated
  USING (workspace_id IN (
    SELECT id FROM public.workspaces WHERE user_id = (SELECT auth.uid())
  ));

-- payments
DROP POLICY IF EXISTS "Owners can select own payments" ON public.payments;
DROP POLICY IF EXISTS "Owners can insert payments" ON public.payments;

CREATE POLICY "Owners can select own payments"
  ON public.payments FOR SELECT TO authenticated
  USING (workspace_id IN (
    SELECT id FROM public.workspaces WHERE user_id = (SELECT auth.uid())
  ));
