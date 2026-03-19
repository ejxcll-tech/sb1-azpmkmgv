/*
  # Add Assets Hub and Project Phase

  ## Summary
  This migration adds two enhancements to the Solo Founder Launch Pad:

  1. **Project Phase tracking on workspaces**
     - Adds a `phase` column to the `workspaces` table
     - Valid phases: ideation, building, pre_launch, live, scaling, archived
     - Defaults to 'ideation' for new and existing workspaces

  2. **New `workspace_assets` table**
     - Stores categorized external links (URLs) per workspace
     - Each asset has a name, URL, category type, optional note, and a pin flag
     - Pinned assets can be surfaced on the Dashboard as quick-access chips
     - Asset types: repository, spreadsheet, document, marketing, design, analytics, scheduling, other
     - Full RLS: workspace owners can only CRUD their own assets
     - Indexed on workspace_id and is_pinned for fast queries

  ## Security
  - RLS enabled on workspace_assets
  - SELECT, INSERT, UPDATE, DELETE policies all require auth.uid() match via workspaces join
*/

-- Add phase column to workspaces
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'workspaces' AND column_name = 'phase'
  ) THEN
    ALTER TABLE workspaces ADD COLUMN phase text NOT NULL DEFAULT 'ideation'
      CHECK (phase IN ('ideation', 'building', 'pre_launch', 'live', 'scaling', 'archived'));
  END IF;
END $$;

-- Create workspace_assets table
CREATE TABLE IF NOT EXISTS workspace_assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  name text NOT NULL DEFAULT '',
  url text NOT NULL DEFAULT '',
  asset_type text NOT NULL DEFAULT 'other'
    CHECK (asset_type IN ('repository', 'spreadsheet', 'document', 'marketing', 'design', 'analytics', 'scheduling', 'other')),
  note text NOT NULL DEFAULT '',
  is_pinned boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Index for fast workspace scoping and pin queries
CREATE INDEX IF NOT EXISTS workspace_assets_workspace_id_idx ON workspace_assets(workspace_id);
CREATE INDEX IF NOT EXISTS workspace_assets_pinned_idx ON workspace_assets(workspace_id, is_pinned) WHERE is_pinned = true;

-- Enable RLS
ALTER TABLE workspace_assets ENABLE ROW LEVEL SECURITY;

-- SELECT policy
CREATE POLICY "Workspace owner can view assets"
  ON workspace_assets FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM workspaces
      WHERE workspaces.id = workspace_assets.workspace_id
      AND workspaces.user_id = (SELECT auth.uid())
    )
  );

-- INSERT policy
CREATE POLICY "Workspace owner can insert assets"
  ON workspace_assets FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM workspaces
      WHERE workspaces.id = workspace_assets.workspace_id
      AND workspaces.user_id = (SELECT auth.uid())
    )
  );

-- UPDATE policy
CREATE POLICY "Workspace owner can update assets"
  ON workspace_assets FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM workspaces
      WHERE workspaces.id = workspace_assets.workspace_id
      AND workspaces.user_id = (SELECT auth.uid())
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM workspaces
      WHERE workspaces.id = workspace_assets.workspace_id
      AND workspaces.user_id = (SELECT auth.uid())
    )
  );

-- DELETE policy
CREATE POLICY "Workspace owner can delete assets"
  ON workspace_assets FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM workspaces
      WHERE workspaces.id = workspace_assets.workspace_id
      AND workspaces.user_id = (SELECT auth.uid())
    )
  );

-- Auto-update updated_at trigger
CREATE OR REPLACE FUNCTION update_workspace_assets_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS workspace_assets_updated_at ON workspace_assets;
CREATE TRIGGER workspace_assets_updated_at
  BEFORE UPDATE ON workspace_assets
  FOR EACH ROW EXECUTE FUNCTION update_workspace_assets_updated_at();
