# Google OAuth setup for HowGamersGame

Player "Continue with Google" uses this app's own session cookie. It does **not** use Auth.js.

The button stays hidden until both `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are set, so production keeps working before the Google client exists.

**Do this after the code is deployed to a preview or production URL you control. Do not put secrets in git.**

## 1. Apply the database migration on Neon

Production Postgres is Neon. Google sign-in needs the `oauth_accounts` table.

**This migration must be applied to Neon** (and to any local/dev database you use for testing). It is idempotent (`IF NOT EXISTS`).

File: `src/lib/supabase/migrations/2027-01-01-g-oauth-accounts.sql`

From a machine that can reach the Neon database:

```bash
psql "$DATABASE_URL" -f src/lib/supabase/migrations/2027-01-01-g-oauth-accounts.sql
```

or:

```bash
node scripts/migrate.js src/lib/supabase/migrations/2027-01-01-g-oauth-accounts.sql
```

Confirm:

```sql
SELECT to_regclass('public.oauth_accounts');
```

## 2. Create the Google Cloud project and consent screen

1. Open [Google Cloud Console](https://console.cloud.google.com/).
2. Create or select a project for HowGamersGame.
3. Go to **APIs & Services → OAuth consent screen** (Google Auth Platform → Branding / Audience on newer consoles).
4. Choose **External**.
5. Fill in:
   - **App name:** `HowGamersGame`
   - **User support email:** Shane's support address
   - **Developer contact email:** the same or another address Shane monitors
6. Add the authorized domain: `howgamersgame.online`
7. Add scopes:
   - `openid`
   - `email`
   - `profile`  
   (`.../auth/userinfo.email` and `.../auth/userinfo.profile` are the same scopes.)
8. Save.
9. **Publish to production** so any Google user can sign in. While the app is in Testing, only listed test users can complete Google sign-in.

App homepage for the consent screen: `https://www.howgamersgame.online`  
Privacy policy: `https://www.howgamersgame.online/privacy`  
Terms: `https://www.howgamersgame.online/terms`

## 3. Create the OAuth client

1. Go to **APIs & Services → Credentials**.
2. **Create credentials → OAuth client ID**.
3. Application type: **Web application**.
4. Name: `HowGamersGame web`
5. **Authorized JavaScript origins:**
   - `https://www.howgamersgame.online`
   - Optional: `https://howgamersgame.online`
   - Optional for local testing: `http://localhost:3000`
   - Optional for Vercel previews: the exact preview origin, for example `https://<preview-host>.vercel.app`
6. **Authorized redirect URIs** (must match `NEXT_PUBLIC_APP_URL` + `/api/auth/google/callback` exactly):
   - `https://www.howgamersgame.online/api/auth/google/callback`
   - Optional: `https://howgamersgame.online/api/auth/google/callback`
   - Optional for local testing: `http://localhost:3000/api/auth/google/callback`
   - Optional for a Vercel preview: `https://<preview-host>.vercel.app/api/auth/google/callback`
7. Create the client and copy the **Client ID** and **Client secret**.

Google rejects the callback if the redirect URI is not listed, including `http` vs `https` and `www` vs apex.

## 4. Add the secrets

Add these two variables. Do not commit them.

**Vercel → Project → Settings → Environment Variables → Production** (and Preview if you want Google sign-in on preview URLs):

- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`

Also confirm Production already has:

- `NEXT_PUBLIC_APP_URL=https://www.howgamersgame.online`
- `DATABASE_URL` pointing at Neon
- `SESSION_SECRET` or `AUTH_SECRET`

**MASTER.env** (local secrets file, not git):

```
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
```

For local `next dev`, put the same names in `.env.local` and set:

```
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Redeploy after adding Vercel variables so the server sees them. The Continue with Google button is rendered only when both Google variables are present on the server.

## 5. Check the flow

1. Open `https://www.howgamersgame.online` or `/auth/login`.
2. Click **Continue with Google**.
3. Pick a Google account with a verified email.
4. You should land in `/console` with the normal player session.

Existing password or legacy passwordless accounts with the same verified email are linked. New Google users get a `users` row, a `profiles` row, and an `oauth_accounts` row.

If Google returns an error, the app redirects to `/auth/login` with a short message instead of crashing.
