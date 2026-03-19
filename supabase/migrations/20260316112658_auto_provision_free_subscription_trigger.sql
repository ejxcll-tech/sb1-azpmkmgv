/*
  # Auto-provision Free Subscription on Workspace Creation

  When a new workspace is inserted, automatically create a workspace_subscription
  record on the free plan. This ensures every workspace always has a billing record,
  making limit checks and plan lookups straightforward.

  ## Changes
  - Adds a `provision_free_subscription` function
  - Adds an AFTER INSERT trigger on `workspaces`
*/

CREATE OR REPLACE FUNCTION provision_free_subscription()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO workspace_subscriptions (workspace_id, plan_id, status)
  VALUES (NEW.id, 'free', 'active')
  ON CONFLICT (workspace_id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger
    WHERE tgname = 'on_workspace_created_provision_subscription'
  ) THEN
    CREATE TRIGGER on_workspace_created_provision_subscription
      AFTER INSERT ON workspaces
      FOR EACH ROW EXECUTE FUNCTION provision_free_subscription();
  END IF;
END $$;

INSERT INTO workspace_subscriptions (workspace_id, plan_id, status)
SELECT id, 'free', 'active'
FROM workspaces
WHERE id NOT IN (SELECT workspace_id FROM workspace_subscriptions)
ON CONFLICT (workspace_id) DO NOTHING;
