/*
  # Admin Users and License Keys

  ## Summary
  Adds two new tables to support admin access and license key issuance.

  ## New Tables

  ### `admin_users`
  - Stores which auth.users have admin privileges
  - `id` — primary key
  - `user_id` — references auth.users
  - `email` — denormalised email for easy lookup
  - `created_at` — when admin access was granted

  ### `license_keys`
  - Stores platform license keys that can be issued by admins
  - `id` — primary key (uuid)
  - `key` — the unique license key string (format: XXXX-XXXX-XXXX-XXXX)
  - `issued_to_email` — who the key was issued to (optional, for tracking)
  - `issued_to_name` — display name of recipient (optional)
  - `note` — admin note about the purpose (promo, partnership, etc.)
  - `plan_id` — which plan this key unlocks
  - `issued_by` — admin user_id who created it
  - `is_active` — whether the key can still be redeemed
  - `redeemed_by` — user_id of who redeemed it (null if not yet redeemed)
  - `redeemed_at` — when it was redeemed
  - `expires_at` — optional expiry date
  - `created_at`, `updated_at`

  ## Security
  - RLS enabled on both tables
  - `admin_users`: only admins can read; no public access
  - `license_keys`: admins can read/write; authenticated users can read a key by its key string to redeem it
*/

CREATE TABLE IF NOT EXISTS admin_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id)
);

ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view admin_users"
  ON admin_users FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users au WHERE au.user_id = auth.uid()
    )
  );

CREATE TABLE IF NOT EXISTS license_keys (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text NOT NULL UNIQUE,
  issued_to_email text DEFAULT '',
  issued_to_name text DEFAULT '',
  note text DEFAULT '',
  plan_id text NOT NULL DEFAULT 'growth',
  issued_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  is_active boolean DEFAULT true,
  redeemed_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  redeemed_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE license_keys ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view all license keys"
  ON license_keys FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users au WHERE au.user_id = auth.uid()
    )
  );

CREATE POLICY "Admins can insert license keys"
  ON license_keys FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users au WHERE au.user_id = auth.uid()
    )
  );

CREATE POLICY "Admins can update license keys"
  ON license_keys FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users au WHERE au.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users au WHERE au.user_id = auth.uid()
    )
  );

CREATE POLICY "Admins can delete license keys"
  ON license_keys FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users au WHERE au.user_id = auth.uid()
    )
  );

CREATE POLICY "Authenticated users can look up a key to redeem"
  ON license_keys FOR SELECT
  TO authenticated
  USING (key = current_setting('request.jwt.claims', true)::json->>'license_key_lookup' OR
    EXISTS (SELECT 1 FROM admin_users au WHERE au.user_id = auth.uid())
  );

CREATE INDEX IF NOT EXISTS idx_admin_users_user_id ON admin_users(user_id);
CREATE INDEX IF NOT EXISTS idx_license_keys_key ON license_keys(key);
CREATE INDEX IF NOT EXISTS idx_license_keys_issued_by ON license_keys(issued_by);
CREATE INDEX IF NOT EXISTS idx_license_keys_redeemed_by ON license_keys(redeemed_by);
CREATE INDEX IF NOT EXISTS idx_license_keys_is_active ON license_keys(is_active);
