/*
  # Add Journal Entries

  ## Summary
  This migration adds the `journal_entries` table to the Solo Founder Launch Pad.

  ## New Tables

  ### `journal_entries`
  A lightweight, append-feel timestamped log for per-workspace quick thoughts.

  - `id` (uuid, PK) — unique entry identifier
  - `workspace_id` (uuid, FK → workspaces) — scoped to a workspace, cascades on delete
  - `text` (text) — the journal entry content (plain text)
  - `tag` (text) — categorization tag: idea | bug | todo | decision | customer_intel | general
  - `created_at` (timestamptz) — when the entry was created
  - `updated_at` (timestamptz) — auto-updated on edit

  ## Security
  - RLS enabled
  - SELECT, INSERT, UPDATE, DELETE policies all require auth.uid() to match via workspaces join
  - Only the workspace owner can access their entries

  ## Indexes
  - `workspace_id` — for fast per-workspace queries
  - `(workspace_id, created_at DESC)` — for efficient reverse-chronological listing
*/

CREATE TABLE IF NOT EXISTS journal_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  text text NOT NULL DEFAULT '',
  tag text NOT NULL DEFAULT 'general'
    CHECK (tag IN ('idea', 'bug', 'todo', 'decision', 'customer_intel', 'general')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS journal_entries_workspace_id_idx ON journal_entries(workspace_id);
CREATE INDEX IF NOT EXISTS journal_entries_workspace_created_idx ON journal_entries(workspace_id, created_at DESC);

ALTER TABLE journal_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Workspace owner can view journal entries"
  ON journal_entries FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM workspaces
      WHERE workspaces.id = journal_entries.workspace_id
      AND workspaces.user_id = (SELECT auth.uid())
    )
  );

CREATE POLICY "Workspace owner can insert journal entries"
  ON journal_entries FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM workspaces
      WHERE workspaces.id = journal_entries.workspace_id
      AND workspaces.user_id = (SELECT auth.uid())
    )
  );

CREATE POLICY "Workspace owner can update journal entries"
  ON journal_entries FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM workspaces
      WHERE workspaces.id = journal_entries.workspace_id
      AND workspaces.user_id = (SELECT auth.uid())
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM workspaces
      WHERE workspaces.id = journal_entries.workspace_id
      AND workspaces.user_id = (SELECT auth.uid())
    )
  );

CREATE POLICY "Workspace owner can delete journal entries"
  ON journal_entries FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM workspaces
      WHERE workspaces.id = journal_entries.workspace_id
      AND workspaces.user_id = (SELECT auth.uid())
    )
  );

CREATE OR REPLACE FUNCTION update_journal_entries_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS journal_entries_updated_at ON journal_entries;
CREATE TRIGGER journal_entries_updated_at
  BEFORE UPDATE ON journal_entries
  FOR EACH ROW EXECUTE FUNCTION update_journal_entries_updated_at();
