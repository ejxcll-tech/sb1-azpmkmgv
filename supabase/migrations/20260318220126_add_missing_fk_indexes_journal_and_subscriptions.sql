/*
  # Add Missing FK Covering Indexes for journal_entries and workspace_subscriptions

  ## Summary
  Two FK covering indexes are missing and need to be added.

  ## Changes
  - journal_entries: add covering index on workspace_id
  - workspace_subscriptions: add covering index on plan_id

  ## Notes
  - Indexes flagged as "unused" by the advisor immediately after creation are
    expected — Postgres resets usage stats per session and the advisor sees
    zero usage on freshly created indexes. These indexes are required for FK
    enforcement and JOIN performance and must NOT be dropped.
*/

CREATE INDEX IF NOT EXISTS idx_journal_entries_workspace_id
  ON public.journal_entries (workspace_id);

CREATE INDEX IF NOT EXISTS idx_workspace_subscriptions_plan_id
  ON public.workspace_subscriptions (plan_id);
