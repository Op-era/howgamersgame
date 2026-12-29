import Link from 'next/link'

export default function LegalAgreement({ action }: { action: 'signing up' | 'continuing' }) {
  return (
    <p style={{
      margin: '4px 0 0',
      fontSize: 11,
      lineHeight: 1.6,
      color: 'var(--text-muted)',
      textAlign: 'center',
    }}>
      By {action}, you agree to the{' '}
      <Link href="/terms" style={{ color: 'var(--accent-green)', textDecoration: 'underline' }}>
        Terms of Service
      </Link>
      {' '}and{' '}
      <Link href="/privacy" style={{ color: 'var(--accent-green)', textDecoration: 'underline' }}>
        Privacy Policy
      </Link>
      .
    </p>
  )
}
