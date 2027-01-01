const GOOGLE_G_PATHS = [
  { fill: '#EA4335', d: 'M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z' },
  { fill: '#4285F4', d: 'M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z' },
  { fill: '#FBBC05', d: 'M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z' },
  { fill: '#34A853', d: 'M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z' },
]

export default function GoogleSignInButton({ next = '/console' }: { next?: string }) {
  const href = `/api/auth/google?next=${encodeURIComponent(next)}`

  return (
    <a
      href={href}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        width: '100%',
        minHeight: 44,
        padding: '10px 12px',
        background: '#131314',
        color: '#E3E3E3',
        border: '1px solid #8E918F',
        borderRadius: 6,
        textDecoration: 'none',
        fontFamily: '"Google Sans", "Segoe UI", Roboto, Arial, sans-serif',
        fontWeight: 500,
        fontSize: 14,
        lineHeight: '20px',
        boxSizing: 'border-box',
      }}
    >
      <span
        aria-hidden="true"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: 20,
          height: 20,
          background: '#fff',
          borderRadius: 2,
          flexShrink: 0,
        }}
      >
        <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
          {GOOGLE_G_PATHS.map((p) => (
            <path key={p.fill} fill={p.fill} d={p.d} />
          ))}
        </svg>
      </span>
      Continue with Google
    </a>
  )
}

export function GoogleSignInDivider() {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        margin: '4px 0',
        color: 'var(--text-muted)',
        fontSize: 11,
        letterSpacing: '0.15em',
      }}
    >
      <span style={{ flex: 1, height: 1, background: '#1a1a3e' }} />
      OR
      <span style={{ flex: 1, height: 1, background: '#1a1a3e' }} />
    </div>
  )
}
