# HowGamersGame

Retro arcade site for [howgamersgame.online](https://www.howgamersgame.online). Next.js App Router, TypeScript, Postgres (`pg`), Resend, and Stripe coin checkout.

Player accounts use this app's own auth routes (`/api/auth/signup`, `/login`, `/reset`, `/verify`, `/me`) and an HMAC-signed session cookie. Google sign-in is optional and uses a native OAuth 2.0 Authorization Code + PKCE flow. It does not use Auth.js.

## Getting started

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Required local variables are listed in `.env.example`. Never commit real secrets.

## Database

Production Postgres is Neon. Apply SQL from `src/lib/supabase/migrations/` in filename order.

Google sign-in needs **`src/lib/supabase/migrations/2027-01-01-g-oauth-accounts.sql` applied to Neon** before anyone can complete the callback. The file is idempotent.

## Google sign-in

The **Continue with Google** button appears on the landing page and `/auth/login` only when both `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are set.

Shane's Google Cloud steps, redirect URIs, and Vercel / `MASTER.env` notes: [docs/GOOGLE_OAUTH_SETUP.md](docs/GOOGLE_OAUTH_SETUP.md).

## Scripts

```bash
npm run dev
npm run lint
npx tsc --noEmit
npm test
npm run build
```
