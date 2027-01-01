import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  createPkcePair,
  decodeOAuthCookie,
  encodeOAuthCookie,
  isWellFormedPkceVerifier,
  pkceChallengeS256,
  safeNextPath,
  validateOAuthCallback,
} from '../src/lib/auth/googleOAuth.ts'
import {
  accountCanSignIn,
  decideGoogleAccountLink,
  googleDisplayName,
} from '../src/lib/auth/googleAccountLink.ts'

const SECRET = 'test-session-secret'

test('PKCE verifier is well formed and challenge is S256 of the verifier', () => {
  const { verifier, challenge } = createPkcePair()
  assert.equal(isWellFormedPkceVerifier(verifier), true)
  assert.equal(challenge, pkceChallengeS256(verifier))
  assert.notEqual(challenge, verifier)
})

test('OAuth cookie round-trips state, verifier, and next', () => {
  const payload = {
    state: 'state-token',
    verifier: 'a'.repeat(43),
    next: '/console',
    createdAt: 1_700_000_000_000,
  }
  const encoded = encodeOAuthCookie(payload, SECRET)
  const decoded = decodeOAuthCookie(encoded, SECRET, payload.createdAt + 1000)
  assert.deepEqual(decoded, payload)
})

test('state/PKCE validation accepts a matching callback and rejects mismatches', () => {
  const payload = {
    state: 'abc123state',
    verifier: 'b'.repeat(43),
    next: '/store',
    createdAt: Date.now(),
  }
  const cookie = encodeOAuthCookie(payload, SECRET)

  const ok = validateOAuthCallback({
    cookieValue: cookie,
    queryState: payload.state,
    queryCode: 'google-code',
    secret: SECRET,
  })
  assert.equal(ok.ok, true)
  if (ok.ok) {
    assert.equal(ok.payload.verifier, payload.verifier)
    assert.equal(ok.payload.next, '/store')
  }

  const badState = validateOAuthCallback({
    cookieValue: cookie,
    queryState: 'tampered-state',
    queryCode: 'google-code',
    secret: SECRET,
  })
  assert.equal(badState.ok, false)
  if (!badState.ok) assert.equal(badState.reason, 'state_mismatch')

  const missingCookie = validateOAuthCallback({
    cookieValue: undefined,
    queryState: payload.state,
    queryCode: 'google-code',
    secret: SECRET,
  })
  assert.equal(missingCookie.ok, false)

  const tampered = validateOAuthCallback({
    cookieValue: cookie.slice(0, -2) + 'zz',
    queryState: payload.state,
    queryCode: 'google-code',
    secret: SECRET,
  })
  assert.equal(tampered.ok, false)

  const expired = validateOAuthCallback({
    cookieValue: encodeOAuthCookie({ ...payload, createdAt: Date.now() - 11 * 60 * 1000 }, SECRET),
    queryState: payload.state,
    queryCode: 'google-code',
    secret: SECRET,
  })
  assert.equal(expired.ok, false)
})

test('safe next redirect allows relative paths and rejects open redirects', () => {
  assert.equal(safeNextPath('/console'), '/console')
  assert.equal(safeNextPath('/store?pack=gamer'), '/store?pack=gamer')
  assert.equal(safeNextPath(null), '/console')
  assert.equal(safeNextPath(''), '/console')
  assert.equal(safeNextPath('https://evil.example/phish'), '/console')
  assert.equal(safeNextPath('//evil.example'), '/console')
  assert.equal(safeNextPath('/\\evil'), '/console')
  assert.equal(safeNextPath('/console://evil'), '/console')
  assert.equal(safeNextPath('/%2f%2fevil.example'), '/console')
})

test('account linking: existing by Google sub signs in', () => {
  const decision = decideGoogleAccountLink({
    sub: 'google-sub-1',
    email: 'Player@Example.com',
    emailVerified: true,
    userIdBySub: 'user-sub',
    userIdByEmail: 'user-email',
  })
  assert.deepEqual(decision, { action: 'signin', userId: 'user-sub' })
})

test('account linking: verified email links a legacy account', () => {
  const decision = decideGoogleAccountLink({
    sub: 'google-sub-2',
    email: 'legacy@example.com',
    emailVerified: true,
    userIdBySub: null,
    userIdByEmail: 'legacy-user',
  })
  assert.deepEqual(decision, { action: 'link', userId: 'legacy-user' })
})

test('account linking: no match creates a new user', () => {
  const decision = decideGoogleAccountLink({
    sub: 'google-sub-3',
    email: 'new@example.com',
    emailVerified: true,
    userIdBySub: null,
    userIdByEmail: null,
  })
  assert.deepEqual(decision, { action: 'create' })
})

test('account linking: unverified Google email is rejected', () => {
  const decision = decideGoogleAccountLink({
    sub: 'google-sub-4',
    email: 'pending@example.com',
    emailVerified: false,
    userIdBySub: null,
    userIdByEmail: 'someone',
  })
  assert.deepEqual(decision, { action: 'reject', reason: 'unverified_email' })
})

test('account status check blocks suspended or banned flags', () => {
  assert.equal(accountCanSignIn({}), true)
  assert.equal(accountCanSignIn({ banned: true }), false)
  assert.equal(accountCanSignIn({ suspended: true }), false)
  assert.equal(accountCanSignIn({ status: 'banned' }), false)
  assert.equal(accountCanSignIn({ suspended_at: '2026-01-01' }), false)
  assert.equal(accountCanSignIn(null), false)
})

test('Google display name uses the profile name, then the email local part', () => {
  assert.equal(googleDisplayName('Ada Lovelace', 'ada@example.com'), 'Ada Lovelace')
  assert.equal(googleDisplayName('  ', 'ada@example.com'), 'ada')
  assert.equal(googleDisplayName(null, 'ada@example.com'), 'ada')
})
