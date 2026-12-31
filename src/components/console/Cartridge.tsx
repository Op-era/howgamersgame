'use client'

import Image from 'next/image'
import { cartridgeArtSrc, type CarouselItem } from '@/lib/games/fallback'

interface CartridgeProps {
  item: CarouselItem
  isActive: boolean
  isInserting?: boolean
  compact?: boolean
}

function artSrc(item: CarouselItem): string {
  if (item.kind === 'blank') return '/images/console/cartridge-blank.png'
  return cartridgeArtSrc(item)
}

function isLocalArt(src: string): boolean {
  return src.startsWith('/')
}

export default function Cartridge({ item, isActive, isInserting = false, compact = false }: CartridgeProps) {
  const src = artSrc(item)
  const width = compact ? 100 : isActive ? 132 : 118
  const title = item.kind === 'blank' ? 'YOUR GAME HERE' : item.title

  return (
    <div
      className={isInserting ? 'cartridge-inserting' : undefined}
      style={{
        position: 'relative',
        width,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        filter: isActive
          ? 'drop-shadow(0 0 22px rgba(0,255,136,0.45))'
          : 'drop-shadow(0 8px 16px rgba(0,0,0,0.55))',
      }}
    >
      <div
        style={{
          position: 'relative',
          width: '100%',
          aspectRatio: '1 / 2',
          borderRadius: 8,
          overflow: 'hidden',
          background: '#05050f',
          border: isActive ? '2px solid var(--accent-green)' : '2px solid rgba(255,255,255,0.08)',
        }}
      >
        {isLocalArt(src) ? (
          <Image
            src={src}
            alt={title}
            fill
            sizes="180px"
            style={{ objectFit: 'contain' }}
            priority={isActive}
          />
        ) : (
          // Remote label art may live on hosts outside next.config images.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={title}
            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
          />
        )}

        {item.kind === 'blank' && (
          <div
            style={{
              position: 'absolute',
              left: '14%',
              right: '14%',
              top: '28%',
              bottom: '22%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              gap: 6,
              pointerEvents: 'none',
            }}
          >
            <div
              style={{
                fontSize: compact ? 8 : isActive ? 11 : 8,
                fontWeight: 'bold',
                letterSpacing: '0.08em',
                color: '#1a1a1a',
                lineHeight: 1.25,
              }}
            >
              YOUR GAME HERE
            </div>
            <div
              style={{
                fontSize: compact ? 7 : isActive ? 9 : 7,
                letterSpacing: '0.06em',
                color: '#333',
              }}
            >
              Submit a game
            </div>
          </div>
        )}
      </div>

      {!compact && (
        <div
          style={{
            marginTop: 8,
            fontSize: 11,
            letterSpacing: '0.08em',
            textAlign: 'center',
            color: isActive ? 'var(--accent-green)' : 'var(--text-muted)',
            fontWeight: isActive ? 'bold' : 'normal',
            maxWidth: '100%',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {item.kind === 'blank' ? 'SUBMIT A GAME' : item.title.toUpperCase()}
        </div>
      )}
    </div>
  )
}
