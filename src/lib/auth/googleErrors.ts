export const GOOGLE_ERROR_MESSAGES: Record<string, string> = {
  google_not_configured: 'Google sign-in is not available yet. Use email and password.',
  google_denied: 'Google sign-in was cancelled. You can try again or use email and password.',
  google_invalid_state: 'Google sign-in expired or could not be verified. Please try again.',
  google_unverified_email: 'Google did not confirm that email address. Use a verified Google account.',
  google_account_blocked: 'This account cannot sign in. Contact support if you think this is a mistake.',
  google_failed: 'Google sign-in failed. Please try again or use email and password.',
}

export function googleErrorMessage(code: string | null | undefined): string {
  if (!code) return ''
  return GOOGLE_ERROR_MESSAGES[code] || GOOGLE_ERROR_MESSAGES.google_failed
}
