'use client'

import { useCallback, useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { gamePlayUrl } from '@/types/game'
import { SUBMIT_GAME_HREF, cartridgeArtSrc, type CarouselItem } from '@/lib/games/fallback'
import CartridgeRack from './CartridgeRack'

interface ConsoleRoomProps {
  items: CarouselItem[]
}

/**
 * Console room: retro console + TV hero, vertical cartridge carousel.
 * Selected cartridge is centered; neighbors sit above and below.
 * Insert animation plays, then the player is sent to /play/[slug]
 * or to the game submission page for a blank cartridge.
 */
export default function ConsoleRoom({ items }: ConsoleRoomProps) {
  const router = useRouter()
  const [activeIndex, setActiveIndex] = useState(0)
  const [isInserting, setIsInserting] = useState(false)
  const [isZooming, setIsZooming] = useState(false)

  const activeItem = items[activeIndex] ?? null

  const handleActivate = useCallback(
    (item: CarouselItem) => {
      if (isInserting) return
      if (item.kind === 'blank') {
        router.push(SUBMIT_GAME_HREF)
        return
      }

      const reduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches

      if (reduced) {
        router.push(gamePlayUrl(item.slug))
        return
      }

      setIsInserting(true)
      setTimeout(() => {
        setIsZooming(true)
        setTimeout(() => {
          router.push(gamePlayUrl(item.slug))
        }, 800)
      }, 700)
    },
    [isInserting, router]
  )

  return (
    <div
      style={{
        minHeight: 'calc(100vh - 60px)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '24px 16px 40px',
        background: 'var(--bg-primary)',
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      {isZooming && activeItem && activeItem.kind === 'game' && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: '#000',
            zIndex: 100,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            animation: 'tv-zoom-in 0.8s ease-in forwards',
          }}
        >
          <div className="neon-green" style={{ fontSize: 18, letterSpacing: '0.3em' }}>
            LOADING {activeItem.title.toUpperCase()}
          </div>
        </div>
      )}

      <div
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: 640,
          marginBottom: 8,
        }}
      >
        <Image
          src="/images/console/hero-console.webp"
          alt="Retro console with TV"
          width={1200}
          height={800}
          style={{ width: '100%', height: 'auto', borderRadius: 12 }}
          priority
        />
        {isInserting && activeItem && activeItem.kind === 'game' && (
          <div
            style={{
              position: 'absolute',
              top: '8%',
              left: '50%',
              transform: 'translateX(-50%)',
              width: 90,
              animation: 'cartridge-drop-in 0.7s ease-in forwards',
              zIndex: 10,
            }}
          >
            <Image
              src={
                cartridgeArtSrc(activeItem).startsWith('/')
                  ? cartridgeArtSrc(activeItem)
                  : activeItem.slug.includes('snake')
                    ? '/images/console/cartridge-snake.png'
                    : '/images/console/cartridge-tictacticaltoe.png'
              }
              alt={activeItem.title}
              width={224}
              height={448}
              style={{ width: '100%', height: 'auto' }}
            />
          </div>
        )}
      </div>

      <div style={{ width: '100%', maxWidth: 460, marginTop: 8 }}>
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
          activeIndex={Math.min(activeIndex, Math.max(items.length - 1, 0))}
          onActiveChange={setActiveIndex}
          onActivate={handleActivate}
          autoFocus
        />
      </div>

      <style>{`
        @keyframes cartridge-drop-in {
          from { transform: translateX(-50%) translateY(-120px); opacity: 0; }
          60% { opacity: 1; }
          to { transform: translateX(-50%) translateY(10px); opacity: 1; }
        }
        @keyframes tv-zoom-in {
          from { transform: scale(0.4); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
        @media (prefers-reduced-motion: reduce) {
          .cartridge-inserting,
          [style*="cartridge-drop-in"],
          [style*="tv-zoom-in"] {
            animation: none !important;
          }
        }
      `}</style>
    </div>
  )
}
