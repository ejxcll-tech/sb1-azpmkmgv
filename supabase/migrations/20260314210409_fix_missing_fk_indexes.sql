/*
  # Add missing foreign key indexes

  ## Summary
  Several foreign key columns lack covering indexes, leading to sequential scans
  during joins and cascading operations. This migration adds the missing indexes.

  ## New Indexes
  - `email_logs.sequence_email_id` - covers email_logs_sequence_email_id_fkey
  - `email_logs.workspace_id` - covers email_logs_workspace_id_fkey
  - `payments.contact_id` - covers payments_contact_id_fkey
  - `payments.offer_id` - covers payments_offer_id_fkey
  - `sequence_emails.workspace_id` - covers sequence_emails_workspace_id_fkey
*/

CREATE INDEX IF NOT EXISTS email_logs_sequence_email_id_idx ON public.email_logs (sequence_email_id);
CREATE INDEX IF NOT EXISTS email_logs_workspace_id_idx ON public.email_logs (workspace_id);
CREATE INDEX IF NOT EXISTS payments_contact_id_idx ON public.payments (contact_id);
CREATE INDEX IF NOT EXISTS payments_offer_id_idx ON public.payments (offer_id);
CREATE INDEX IF NOT EXISTS sequence_emails_workspace_id_idx ON public.sequence_emails (workspace_id);
