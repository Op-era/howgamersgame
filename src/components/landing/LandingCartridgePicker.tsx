'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { gamePlayUrl } from '@/types/game'
import { SUBMIT_GAME_HREF, type CarouselItem } from '@/lib/games/fallback'
import CartridgeRack from '@/components/console/CartridgeRack'

export default function LandingCartridgePicker({ items }: { items: CarouselItem[] }) {
  const router = useRouter()
  const [activeIndex, setActiveIndex] = useState(0)

  return (
    <div style={{ width: '100%', maxWidth: 460, marginBottom: 36 }}>
      <div
        style={{
          textAlign: 'center',
          fontSize: 11,
          letterSpacing: '0.22em',
          color: 'var(--accent-green)',
          marginBottom: 8,
        }}
      >
        PICK A CARTRIDGE
      </div>
      <CartridgeRack
        items={items}
        activeIndex={activeIndex}
        onActiveChange={setActiveIndex}
        onActivate={(item) => {
          if (item.kind === 'blank') {
            router.push(SUBMIT_GAME_HREF)
            return
          }
          router.push(gamePlayUrl(item.slug))
        }}
      />
    </div>
  )
}
