import { createHash, createHmac, randomBytes, timingSafeEqual } from 'crypto'

/**
 * Native Google OAuth 2.0 helpers for player sign-in.
 * Authorization Code + PKCE. No Auth.js: this app already has its own
 * /api/auth/* routes and HMAC session cookie.
 */

export const GOOGLE_OAUTH_COOKIE = 'hgg_google_oauth'
export const GOOGLE_OAUTH_MAX_AGE_SEC = 10 * 60
export const GOOGLE_AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth'
export const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token'
export const GOOGLE_JWKS_URL = 'https://www.googleapis.com/oauth2/v3/certs'
export const GOOGLE_USERINFO_URL = 'https://openidconnect.googleapis.com/v1/userinfo'
export const GOOGLE_SCOPES = 'openid email profile'
export const DEFAULT_AFTER_LOGIN = '/console'

export type GoogleOAuthCookiePayload = {
  state: string
  verifier: string
  next: string
  createdAt: number
}

export function isGoogleOAuthConfigured(): boolean {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET)
}

export function googleClientId(): string {
  return String(process.env.GOOGLE_CLIENT_ID || '')
}

export function googleClientSecret(): string {
  return String(process.env.GOOGLE_CLIENT_SECRET || '')
}

export function appBaseUrl(): string {
  const raw = String(process.env.NEXT_PUBLIC_APP_URL || '').trim().replace(/\/+$/, '')
  return raw
}

export function googleRedirectUri(): string {
  const base = appBaseUrl()
  if (!base) return ''
  return `${base}/api/auth/google/callback`
}

export function oauthCookieSecret(): string {
  return process.env.SESSION_SECRET || process.env.AUTH_SECRET || ''
}

export function randomUrlToken(bytes = 32): string {
  return randomBytes(bytes).toString('base64url')
}

export function pkceChallengeS256(verifier: string): string {
  return createHash('sha256').update(verifier).digest('base64url')
}

export function createPkcePair(): { verifier: string; challenge: string } {
  const verifier = randomUrlToken(32)
  return { verifier, challenge: pkceChallengeS256(verifier) }
}

export function isWellFormedPkceVerifier(verifier: string): boolean {
  return /^[A-Za-z0-9\-._~]{43,128}$/.test(verifier)
}

/**
 * Allow only same-origin relative paths. Anything else falls back to /console.
 */
export function safeNextPath(raw: string | null | undefined): string {
  if (typeof raw !== 'string') return DEFAULT_AFTER_LOGIN
  const value = raw.trim()
  if (!value) return DEFAULT_AFTER_LOGIN
  if (!value.startsWith('/')) return DEFAULT_AFTER_LOGIN
  if (value.startsWith('//')) return DEFAULT_AFTER_LOGIN
  if (value.includes('\\') || value.includes('://')) return DEFAULT_AFTER_LOGIN
  if (/[\r\n\t]/.test(value)) return DEFAULT_AFTER_LOGIN

  let decoded = value
  try {
    decoded = decodeURIComponent(value)
  } catch {
    return DEFAULT_AFTER_LOGIN
  }
  if (!decoded.startsWith('/') || decoded.startsWith('//')) return DEFAULT_AFTER_LOGIN
  if (decoded.includes('\\') || decoded.includes('://') || /[\r\n\t]/.test(decoded)) {
    return DEFAULT_AFTER_LOGIN
  }

  try {
    const url = new URL(value, 'https://howgamersgame.invalid')
    if (url.origin !== 'https://howgamersgame.invalid') return DEFAULT_AFTER_LOGIN
    if (!url.pathname.startsWith('/') || url.pathname.startsWith('//')) return DEFAULT_AFTER_LOGIN
    return `${url.pathname}${url.search}`
  } catch {
    return DEFAULT_AFTER_LOGIN
  }
}

function signPayload(encoded: string, secret: string): string {
  return createHmac('sha256', secret).update(encoded).digest('base64url')
}

export function encodeOAuthCookie(payload: GoogleOAuthCookiePayload, secret: string): string {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url')
  return `${encoded}.${signPayload(encoded, secret)}`
}

export function decodeOAuthCookie(
  raw: string | undefined,
  secret: string,
  now = Date.now()
): GoogleOAuthCookiePayload | null {
  if (!raw || !secret) return null
  const dot = raw.lastIndexOf('.')
  if (dot < 1) return null
  const encoded = raw.slice(0, dot)
  const sig = raw.slice(dot + 1)
  const expected = signPayload(encoded, secret)
  const sigBuf = Buffer.from(sig)
  const expectedBuf = Buffer.from(expected)
  if (sigBuf.length !== expectedBuf.length) return null
  if (!timingSafeEqual(sigBuf, expectedBuf)) return null

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as Partial<GoogleOAuthCookiePayload>
    if (typeof parsed.state !== 'string' || !parsed.state) return null
    if (typeof parsed.verifier !== 'string' || !isWellFormedPkceVerifier(parsed.verifier)) return null
    if (typeof parsed.next !== 'string') return null
    if (typeof parsed.createdAt !== 'number' || !Number.isFinite(parsed.createdAt)) return null
    if (now - parsed.createdAt > GOOGLE_OAUTH_MAX_AGE_SEC * 1000) return null
    if (parsed.createdAt - now > 60_000) return null
    return {
      state: parsed.state,
      verifier: parsed.verifier,
      next: safeNextPath(parsed.next),
      createdAt: parsed.createdAt,
    }
  } catch {
    return null
  }
}

export function statesMatch(cookieState: string, queryState: string): boolean {
  if (!cookieState || !queryState) return false
  const a = Buffer.from(cookieState)
  const b = Buffer.from(queryState)
  if (a.length !== b.length) return false
  return timingSafeEqual(a, b)
}

export type OAuthCallbackCheck =
  | { ok: true; payload: GoogleOAuthCookiePayload }
  | { ok: false; reason: 'missing_cookie' | 'invalid_cookie' | 'state_mismatch' | 'missing_code' }

export function validateOAuthCallback(input: {
  cookieValue: string | undefined
  queryState: string | null
  queryCode: string | null
  secret: string
  now?: number
}): OAuthCallbackCheck {
  if (!input.queryCode) return { ok: false, reason: 'missing_code' }
  if (!input.cookieValue) return { ok: false, reason: 'missing_cookie' }
  const payload = decodeOAuthCookie(input.cookieValue, input.secret, input.now)
  if (!payload) return { ok: false, reason: 'invalid_cookie' }
  if (!input.queryState || !statesMatch(payload.state, input.queryState)) {
    return { ok: false, reason: 'state_mismatch' }
  }
  return { ok: true, payload }
}

export function googleAuthorizeUrl(input: {
  clientId: string
  redirectUri: string
  state: string
  challenge: string
}): string {
  const params = new URLSearchParams({
    client_id: input.clientId,
    redirect_uri: input.redirectUri,
    response_type: 'code',
    scope: GOOGLE_SCOPES,
    state: input.state,
    code_challenge: input.challenge,
    code_challenge_method: 'S256',
    prompt: 'select_account',
  })
  return `${GOOGLE_AUTH_URL}?${params.toString()}`
}
