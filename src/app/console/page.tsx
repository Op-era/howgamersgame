import { redirect } from 'next/navigation'
import { getSessionUser } from '@/lib/auth/session'
import { loadCarouselItems } from '@/lib/games/catalog'
import ConsoleRoom from '@/components/console/ConsoleRoom'
import Navigation from '@/components/layout/Navigation'

export const dynamic = 'force-dynamic'

export default async function ConsolePage() {
  const user = await getSessionUser().catch(() => null)
  if (!user) {
    redirect('/')
  }

  const items = await loadCarouselItems()

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navigation />
      <main style={{ flex: 1 }}>
        <ConsoleRoom items={items} />
      </main>
    </div>
  )
}
