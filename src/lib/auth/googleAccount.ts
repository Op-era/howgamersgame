import { query } from '@/lib/db/pg'
import {
  accountCanSignIn,
  decideGoogleAccountLink,
  googleDisplayName,
  type AccountStatusRow,
  type GoogleLinkDecision,
} from '@/lib/auth/googleAccountLink'

export {
  accountCanSignIn,
  decideGoogleAccountLink,
  googleDisplayName,
  type AccountStatusRow,
  type GoogleLinkDecision,
}

/**
 * Account linking for Google sign-in. The database is the source of truth:
 * look up oauth_accounts by Google sub first, then match lower(email).
 */

export const GOOGLE_PROVIDER = 'google'

export type GoogleIdentity = {
  sub: string
  email: string
  emailVerified: boolean
  name?: string | null
}

function isUniqueViolation(err: unknown): boolean {
  return Boolean(err && typeof err === 'object' && 'code' in err && (err as { code?: string }).code === '23505')
}

async function findUserIdByGoogleSub(sub: string): Promise<string | null> {
  const found = await query(
    'SELECT user_id FROM oauth_accounts WHERE provider = $1 AND provider_account_id = $2',
    [GOOGLE_PROVIDER, sub]
  )
  const row = found.rows[0] as { user_id: string } | undefined
  return row?.user_id ?? null
}

async function findUserIdByEmail(email: string): Promise<string | null> {
  const found = await query('SELECT id FROM users WHERE lower(email) = $1', [email])
  const row = found.rows[0] as { id: string } | undefined
  return row?.id ?? null
}

async function loadUserForSignIn(userId: string): Promise<(AccountStatusRow & { id: string; email: string }) | null> {
  const found = await query('SELECT * FROM users WHERE id = $1', [userId])
  const row = found.rows[0] as (AccountStatusRow & { id: string; email: string }) | undefined
  return row ?? null
}

async function ensureProfile(userId: string): Promise<void> {
  await query('INSERT INTO profiles (id) VALUES ($1) ON CONFLICT (id) DO NOTHING', [userId])
}

async function insertOAuthAccount(userId: string, sub: string, email: string): Promise<void> {
  await query(
    `INSERT INTO oauth_accounts (user_id, provider, provider_account_id, email)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (provider, provider_account_id) DO NOTHING`,
    [userId, GOOGLE_PROVIDER, sub, email]
  )
}

async function markEmailVerified(userId: string): Promise<void> {
  await query(
    'UPDATE users SET email_verified_at = COALESCE(email_verified_at, now()) WHERE id = $1',
    [userId]
  )
}

async function createGoogleUser(email: string, displayName: string): Promise<string> {
  const created = await query(
    `INSERT INTO users (email, display_name, email_verified_at)
     VALUES ($1, $2, now())
     RETURNING id`,
    [email, displayName]
  )
  const id = (created.rows[0] as { id: string }).id
  await ensureProfile(id)
  return id
}

export type ResolveGoogleUserResult =
  | { ok: true; userId: string }
  | { ok: false; reason: 'unverified_email' | 'missing_email' | 'missing_sub' | 'blocked' | 'failed' }

export async function resolveGoogleUser(identity: GoogleIdentity): Promise<ResolveGoogleUserResult> {
  const email = identity.email.trim().toLowerCase()
  const sub = identity.sub.trim()

  const userIdBySub = sub ? await findUserIdByGoogleSub(sub) : null
  const userIdByEmail = !userIdBySub && email ? await findUserIdByEmail(email) : null
  const decision = decideGoogleAccountLink({
    sub,
    email,
    emailVerified: identity.emailVerified,
    userIdBySub,
    userIdByEmail,
  })

  if (decision.action === 'reject') {
    return { ok: false, reason: decision.reason }
  }

  try {
    let userId: string
    if (decision.action === 'signin') {
      userId = decision.userId
      await ensureProfile(userId)
    } else if (decision.action === 'link') {
      userId = decision.userId
      await insertOAuthAccount(userId, sub, email)
      await markEmailVerified(userId)
      await ensureProfile(userId)
    } else {
      try {
        userId = await createGoogleUser(email, googleDisplayName(identity.name, email))
      } catch (err) {
        if (!isUniqueViolation(err)) throw err
        const existing = await findUserIdByEmail(email)
        if (!existing) throw err
        userId = existing
        await insertOAuthAccount(userId, sub, email)
        await markEmailVerified(userId)
        await ensureProfile(userId)
      }
      await insertOAuthAccount(userId, sub, email)
    }

    const linkedUserId = (await findUserIdByGoogleSub(sub)) || userId
    const user = await loadUserForSignIn(linkedUserId)
    if (!accountCanSignIn(user)) return { ok: false, reason: 'blocked' }
    return { ok: true, userId: linkedUserId }
  } catch (err) {
    console.error('[google-oauth] account resolve failed', err)
    return { ok: false, reason: 'failed' }
  }
}
