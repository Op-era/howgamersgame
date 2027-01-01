import { createRemoteJWKSet, jwtVerify } from 'jose'
import {
  GOOGLE_JWKS_URL,
  GOOGLE_TOKEN_URL,
  GOOGLE_USERINFO_URL,
  googleClientId,
  googleClientSecret,
} from '@/lib/auth/googleOAuth'
import type { GoogleIdentity } from '@/lib/auth/googleAccount'

const googleJwks = createRemoteJWKSet(new URL(GOOGLE_JWKS_URL))

type TokenResponse = {
  access_token?: string
  id_token?: string
  error?: string
  error_description?: string
}

function emailVerifiedFlag(value: unknown): boolean {
  return value === true || value === 'true'
}

export async function exchangeGoogleCode(input: {
  code: string
  verifier: string
  redirectUri: string
}): Promise<TokenResponse> {
  const body = new URLSearchParams({
    client_id: googleClientId(),
    client_secret: googleClientSecret(),
    code: input.code,
    code_verifier: input.verifier,
    grant_type: 'authorization_code',
    redirect_uri: input.redirectUri,
  })
  const res = await fetch(GOOGLE_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  })
  const data = (await res.json()) as TokenResponse
  if (!res.ok) {
    const err = new Error(data.error_description || data.error || 'token_exchange_failed')
    throw err
  }
  return data
}

export async function identityFromIdToken(idToken: string): Promise<GoogleIdentity> {
  const { payload } = await jwtVerify(idToken, googleJwks, {
    issuer: ['https://accounts.google.com', 'accounts.google.com'],
    audience: googleClientId(),
  })
  const sub = typeof payload.sub === 'string' ? payload.sub : ''
  const email = typeof payload.email === 'string' ? payload.email : ''
  const name = typeof payload.name === 'string' ? payload.name : null
  return {
    sub,
    email,
    emailVerified: emailVerifiedFlag(payload.email_verified),
    name,
  }
}

export async function identityFromUserInfo(accessToken: string): Promise<GoogleIdentity> {
  const res = await fetch(GOOGLE_USERINFO_URL, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  const profile = (await res.json()) as {
    sub?: string
    email?: string
    email_verified?: boolean | string
    name?: string
  }
  if (!res.ok) throw new Error('userinfo_failed')
  return {
    sub: typeof profile.sub === 'string' ? profile.sub : '',
    email: typeof profile.email === 'string' ? profile.email : '',
    emailVerified: emailVerifiedFlag(profile.email_verified),
    name: typeof profile.name === 'string' ? profile.name : null,
  }
}

export async function identityFromGoogleTokens(tokens: TokenResponse): Promise<GoogleIdentity> {
  if (tokens.id_token) {
    return identityFromIdToken(tokens.id_token)
  }
  if (tokens.access_token) {
    return identityFromUserInfo(tokens.access_token)
  }
  throw new Error('google_tokens_missing')
}
