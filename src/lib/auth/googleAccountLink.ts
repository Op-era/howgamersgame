/**
 * Pure Google account-linking decisions. No database imports, so unit tests
 * can load this file directly.
 */

export type GoogleLinkDecision =
  | { action: 'reject'; reason: 'unverified_email' | 'missing_email' | 'missing_sub' }
  | { action: 'signin'; userId: string }
  | { action: 'link'; userId: string }
  | { action: 'create' }

export type AccountStatusRow = {
  suspended?: unknown
  banned?: unknown
  suspended_at?: unknown
  banned_at?: unknown
  status?: unknown
}

export function googleDisplayName(name: unknown, email: string): string {
  const fallback = email.split('@')[0] || 'Player'
  const raw = typeof name === 'string' ? name.trim().slice(0, 80) : ''
  return raw || fallback
}

export function decideGoogleAccountLink(input: {
  sub: string | null | undefined
  email: string | null | undefined
  emailVerified: boolean
  userIdBySub: string | null
  userIdByEmail: string | null
}): GoogleLinkDecision {
  const sub = typeof input.sub === 'string' ? input.sub.trim() : ''
  const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : ''
  if (!sub) return { action: 'reject', reason: 'missing_sub' }
  if (!email) return { action: 'reject', reason: 'missing_email' }
  if (!input.emailVerified) return { action: 'reject', reason: 'unverified_email' }
  if (input.userIdBySub) return { action: 'signin', userId: input.userIdBySub }
  if (input.userIdByEmail) return { action: 'link', userId: input.userIdByEmail }
  return { action: 'create' }
}

/** One place to refuse suspended or banned accounts at sign-in. */
export function accountCanSignIn(row: AccountStatusRow | null | undefined): boolean {
  if (!row) return false
  if (row.banned === true || row.suspended === true) return false
  if (row.banned_at || row.suspended_at) return false
  const status = typeof row.status === 'string' ? row.status.trim().toLowerCase() : ''
  if (status === 'banned' || status === 'suspended') return false
  return true
}
