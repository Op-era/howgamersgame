import { redirect } from 'next/navigation'
import { getSessionUser } from '@/lib/auth/session'
import { loadCarouselItems } from '@/lib/games/catalog'
import LandingPage from '@/components/landing/LandingPage'
import { isGoogleOAuthConfigured } from '@/lib/auth/googleOAuth'

export const dynamic = 'force-dynamic'

export default async function Home() {
  // Logged-in users go straight to the console room
  const user = await getSessionUser().catch(() => null)
  if (user) {
    redirect('/console')
  }

  const items = await loadCarouselItems()
  return <LandingPage items={items} googleEnabled={isGoogleOAuthConfigured()} />
}
