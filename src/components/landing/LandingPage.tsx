'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import LegalAgreement from '@/components/auth/LegalAgreement'
import LandingCartridgePicker from '@/components/landing/LandingCartridgePicker'
import GoogleSignInButton, { GoogleSignInDivider } from '@/components/auth/GoogleSignInButton'
import type { CarouselItem } from '@/lib/games/fallback'

export default function LandingPage({
  items,
  googleEnabled = false,
}: {
  items: CarouselItem[]
  googleEnabled?: boolean
}) {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [callsign, setCallsign] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [mode, setMode] = useState<'signup' | 'login'>('signup')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    setNotice('')

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address.')
      setLoading(false)
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      setLoading(false)
      return
    }

    try {
      if (mode === 'signup') {
        const res = await fetch('/api/auth/signup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password, username: callsign || undefined }),
        })
        const data = await res.json()
        if (!res.ok) {
          setError(data.error || 'Sign up failed. Please try again.')
        } else {
          setNotice('Account created! Check your email to confirm, then log in.')
          setMode('login')
          setPassword('')
        }
      } else {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        })
        const data = await res.json()
        if (!res.ok) {
          setError(data.error || 'Sign in failed. Please try again.')
        } else {
          router.push('/console')
          router.refresh()
        }
      }
    } catch {
      setError('Something went wrong. Please try again.')
    }
    setLoading(false)
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--bg-primary)',
      color: 'var(--text-primary)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      padding: '40px 20px',
    }}>
      {/* Hero */}
      <div style={{ textAlign: 'center', maxWidth: 800, marginBottom: 32 }}>
        <h1 style={{
          fontSize: 'clamp(28px, 5vw, 48px)',
          fontWeight: 'bold',
          letterSpacing: '0.1em',
          margin: '0 0 16px',
        }}>
          <span className="neon-green">HOW</span>
          <span style={{ color: '#fff' }}>GAMERS</span>
          <span className="neon-gold">GAME</span>
        </h1>
        <p style={{
          fontSize: 16,
          color: 'var(--text-muted)',
          lineHeight: 1.6,
          margin: 0,
        }}>
          A retro arcade where gamers play and game devs get discovered.
          Pick a cartridge, plug it in, and play.
        </p>
      </div>

      {/* Console hero image */}
      <div style={{
        position: 'relative',
        width: '100%',
        maxWidth: 700,
        marginBottom: 40,
      }}>
        <Image
          src="/images/console/hero-console.webp"
          alt="Retro game console with TV"
          width={1200}
          height={800}
          style={{ width: '100%', height: 'auto', borderRadius: 12 }}
          priority
        />
      </div>

      {/* Public cartridge picker — /console still requires a player sign-in */}
      <LandingCartridgePicker items={items} />

      {/* Signup form */}
      <div style={{
        width: '100%',
        maxWidth: 400,
        background: 'var(--bg-secondary)',
        border: '1px solid #1a1a3e',
        borderRadius: 12,
        padding: 32,
      }}>
        {/* Signup / Login tabs */}
        <div style={{ display: 'flex', marginBottom: 24, borderBottom: '1px solid #1a1a3e' }}>
          {(['signup', 'login'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => { setMode(m); setError(''); setNotice('') }}
              style={{
                flex: 1,
                padding: '10px 0',
                background: mode === m ? 'var(--accent-green)' : 'transparent',
                color: mode === m ? '#000' : 'var(--text-muted)',
                border: 'none',
                fontSize: 11,
                fontWeight: 'bold',
                letterSpacing: '0.15em',
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              {m === 'signup' ? 'SIGN UP' : 'LOG IN'}
            </button>
          ))}
        </div>

        <h2 style={{
          fontSize: 18,
          letterSpacing: '0.15em',
          margin: '0 0 8px',
          textAlign: 'center',
          color: 'var(--accent-green)',
        }}>
          {mode === 'signup' ? 'INSERT COIN TO START' : 'WELCOME BACK, PLAYER'}
        </h2>
        <p style={{
          fontSize: 12,
          color: 'var(--text-muted)',
          textAlign: 'center',
          margin: '0 0 24px',
        }}>
          {mode === 'signup' ? 'Sign up free to enter the console room' : 'Sign in with your email and password to keep playing'}
        </p>

        {googleEnabled && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 16 }}>
            <GoogleSignInButton next="/console" />
            <GoogleSignInDivider />
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label style={{ fontSize: 11, letterSpacing: '0.1em', color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
              EMAIL
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              style={{
                width: '100%',
                padding: '12px',
                fontSize: 14,
                background: '#0a0a1e',
                border: '1px solid #2a2a4a',
                borderRadius: 6,
                color: '#fff',
                fontFamily: 'inherit',
              }}
            />
          </div>
          <div>
            <label style={{ fontSize: 11, letterSpacing: '0.1em', color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
              PASSWORD
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              minLength={6}
              style={{
                width: '100%',
                padding: '12px',
                fontSize: 14,
                background: '#0a0a1e',
                border: '1px solid #2a2a4a',
                borderRadius: 6,
                color: '#fff',
                fontFamily: 'inherit',
              }}
            />
          </div>
          {mode === 'signup' && (
          <div>
            <label style={{ fontSize: 11, letterSpacing: '0.1em', color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
              CALLSIGN (OPTIONAL)
            </label>
            <input
              type="text"
              value={callsign}
              onChange={(e) => setCallsign(e.target.value)}
              placeholder="Your gamer tag"
              maxLength={30}
              style={{
                width: '100%',
                padding: '12px',
                fontSize: 14,
                background: '#0a0a1e',
                border: '1px solid #2a2a4a',
                borderRadius: 6,
                color: '#fff',
                fontFamily: 'inherit',
              }}
            />
          </div>
          )}

          {error && (
            <div style={{ color: '#ff5555', fontSize: 12, textAlign: 'center' }}>
              {error}
            </div>
          )}

          {notice && (
            <div style={{ color: 'var(--accent-green)', fontSize: 12, textAlign: 'center' }}>
              {notice}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              padding: '14px',
              fontSize: 14,
              fontWeight: 'bold',
              letterSpacing: '0.15em',
              background: loading ? '#333' : 'var(--accent-green)',
              color: '#000',
              border: 'none',
              borderRadius: 6,
              cursor: loading ? 'default' : 'pointer',
              fontFamily: 'inherit',
            }}
          >
            {loading ? 'POWERING ON...' : mode === 'signup' ? '▶ START PLAYING' : '▶ LOG IN'}
          </button>
          {mode === 'signup' && <LegalAgreement action="signing up" />}
        </form>

        <div style={{ marginTop: 20, textAlign: 'center', fontSize: 11, color: 'var(--text-muted)' }}>
          <Link href="/developers/signup" style={{ color: 'var(--accent-gold)', textDecoration: 'none' }}>
            Are you a game developer? List your game →
          </Link>
        </div>
      </div>

      {/* Footer */}
      <div style={{ marginTop: 40, fontSize: 11, color: 'var(--text-muted)', textAlign: 'center' }}>
        © 2026 Haven Command LLC
      </div>
    </div>
  )
}
