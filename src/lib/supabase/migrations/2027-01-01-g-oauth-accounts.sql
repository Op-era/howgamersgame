-- Google OAuth account links (2027-01-01)
-- MUST be applied to the production Neon Postgres database before Google
-- sign-in can succeed. Safe to re-run: every statement uses IF NOT EXISTS.
--
-- Apply (from a machine that can reach Neon), for example:
--   psql "$DATABASE_URL" -f src/lib/supabase/migrations/2027-01-01-g-oauth-accounts.sql
-- or:
--   node scripts/migrate.js src/lib/supabase/migrations/2027-01-01-g-oauth-accounts.sql
--
-- This app uses its own users table (not Auth.js / NextAuth).

CREATE TABLE IF NOT EXISTS oauth_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  provider TEXT NOT NULL,
  provider_account_id TEXT NOT NULL,
  email TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (provider, provider_account_id)
);

CREATE INDEX IF NOT EXISTS idx_oauth_accounts_user_id ON oauth_accounts(user_id);
