import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { COOKIE_NAME, createSession } from '@/lib/auth/session'
import { resolveGoogleUser } from '@/lib/auth/googleAccount'
import {
  GOOGLE_OAUTH_COOKIE,
  googleRedirectUri,
  isGoogleOAuthConfigured,
  oauthCookieSecret,
  validateOAuthCallback,
} from '@/lib/auth/googleOAuth'
import { exchangeGoogleCode, identityFromGoogleTokens } from '@/lib/auth/googleTokens'

function clearOAuthCookie(res: NextResponse) {
  res.cookies.set(GOOGLE_OAUTH_COOKIE, '', { path: '/', maxAge: 0 })
}

function loginRedirect(request: NextRequest, error: string) {
  const url = new URL('/auth/login', request.url)
  url.searchParams.set('error', error)
  const res = NextResponse.redirect(url)
  clearOAuthCookie(res)
  return res
}

/**
 * GET /api/auth/google/callback
 * Validates state + PKCE, verifies the Google identity, links or creates
 * the player account, then sets the existing HMAC session cookie.
 * Provider errors never throw to the user: they redirect to login.
 */
export async function GET(request: NextRequest) {
  try {
    if (!isGoogleOAuthConfigured()) {
      return loginRedirect(request, 'google_not_configured')
    }

    const params = request.nextUrl.searchParams
    if (params.get('error')) {
      const denied = params.get('error') === 'access_denied'
      return loginRedirect(request, denied ? 'google_denied' : 'google_failed')
    }

    const secret = oauthCookieSecret()
    const redirectUri = googleRedirectUri()
    if (!secret || !redirectUri) {
      return loginRedirect(request, 'google_failed')
    }

    const checked = validateOAuthCallback({
      cookieValue: request.cookies.get(GOOGLE_OAUTH_COOKIE)?.value,
      queryState: params.get('state'),
      queryCode: params.get('code'),
      secret,
    })
    if (!checked.ok) {
      return loginRedirect(request, 'google_invalid_state')
    }

    const tokens = await exchangeGoogleCode({
      code: params.get('code') as string,
      verifier: checked.payload.verifier,
      redirectUri,
    })
    const identity = await identityFromGoogleTokens(tokens)
    const resolved = await resolveGoogleUser(identity)
    if (!resolved.ok) {
      if (resolved.reason === 'unverified_email' || resolved.reason === 'missing_email') {
        return loginRedirect(request, 'google_unverified_email')
      }
      if (resolved.reason === 'blocked') {
        return loginRedirect(request, 'google_account_blocked')
      }
      return loginRedirect(request, 'google_failed')
    }

    const sessionValue = await createSession(resolved.userId)
    const dest = new URL(checked.payload.next, request.url)
    const res = NextResponse.redirect(dest)
    clearOAuthCookie(res)
    res.cookies.set(COOKIE_NAME, sessionValue, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 90,
    })
    return res
  } catch (err) {
    console.error('[google-oauth] callback failed', err)
    return loginRedirect(request, 'google_failed')
  }
}
