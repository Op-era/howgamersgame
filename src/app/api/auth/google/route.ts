import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import {
  GOOGLE_OAUTH_COOKIE,
  GOOGLE_OAUTH_MAX_AGE_SEC,
  createPkcePair,
  encodeOAuthCookie,
  googleAuthorizeUrl,
  googleClientId,
  googleRedirectUri,
  isGoogleOAuthConfigured,
  oauthCookieSecret,
  randomUrlToken,
  safeNextPath,
} from '@/lib/auth/googleOAuth'

function loginRedirect(request: NextRequest, error: string) {
  const url = new URL('/auth/login', request.url)
  url.searchParams.set('error', error)
  return NextResponse.redirect(url)
}

/**
 * GET /api/auth/google
 * Starts Google OAuth 2.0 Authorization Code + PKCE.
 * Optional `next` must be a safe relative path.
 */
export async function GET(request: NextRequest) {
  try {
    if (!isGoogleOAuthConfigured()) {
      return loginRedirect(request, 'google_not_configured')
    }

    const secret = oauthCookieSecret()
    const redirectUri = googleRedirectUri()
    if (!secret || !redirectUri) {
      return loginRedirect(request, 'google_failed')
    }

    const next = safeNextPath(request.nextUrl.searchParams.get('next'))
    const state = randomUrlToken(32)
    const { verifier, challenge } = createPkcePair()
    const cookieValue = encodeOAuthCookie(
      { state, verifier, next, createdAt: Date.now() },
      secret
    )

    const res = NextResponse.redirect(
      googleAuthorizeUrl({
        clientId: googleClientId(),
        redirectUri,
        state,
        challenge,
      })
    )
    res.cookies.set(GOOGLE_OAUTH_COOKIE, cookieValue, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: GOOGLE_OAUTH_MAX_AGE_SEC,
    })
    return res
  } catch (err) {
    console.error('[google-oauth] start failed', err)
    return loginRedirect(request, 'google_failed')
  }
}
