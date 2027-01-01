'use client'

import { useCallback, useEffect, useId, useRef, useState } from 'react'
import {
  indexAfterKey,
  indexAfterSwipe,
  indexAfterWheel,
  isActivateKey,
  stepIndex,
  wrappedOffset,
} from '@/lib/carousel/navigation'
import type { CarouselItem } from '@/lib/games/fallback'
import Cartridge from './Cartridge'

interface CartridgeRackProps {
  items: CarouselItem[]
  activeIndex: number
  onActiveChange: (index: number) => void
  onActivate: (item: CarouselItem) => void
  autoFocus?: boolean
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])
  return reduced
}

export default function CartridgeRack({
  items,
  activeIndex,
  onActiveChange,
  onActivate,
  autoFocus = false,
}: CartridgeRackProps) {
  const listId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const wheelLock = useRef(false)
  const touchStartY = useRef<number | null>(null)
  const reducedMotion = usePrefersReducedMotion()
  const count = items.length
  const activeItem = count > 0 ? items[activeIndex] : null

  const go = useCallback(
    (delta: number) => {
      if (count === 0) return
      onActiveChange(stepIndex(activeIndex, delta, count, true))
    },
    [activeIndex, count, onActiveChange]
  )

  const activate = useCallback(() => {
    if (activeItem) onActivate(activeItem)
  }, [activeItem, onActivate])

  useEffect(() => {
    const el = rootRef.current
    if (!el) return

    function onWheel(e: WheelEvent) {
      if (count <= 1) return
      e.preventDefault()
      if (wheelLock.current) return
      const next = indexAfterWheel(activeIndex, e.deltaY, count)
      if (next === activeIndex) return
      wheelLock.current = true
      onActiveChange(next)
      window.setTimeout(() => {
        wheelLock.current = false
      }, reducedMotion ? 80 : 220)
    }

    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [activeIndex, count, onActiveChange, reducedMotion])

  function onKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    const next = indexAfterKey(activeIndex, e.key, count)
    if (next !== null) {
      e.preventDefault()
      onActiveChange(next)
      return
    }
    if (isActivateKey(e.key)) {
      e.preventDefault()
      activate()
    }
  }

  function onTouchStart(e: React.TouchEvent) {
    touchStartY.current = e.touches[0]?.clientY ?? null
  }

  function onTouchEnd(e: React.TouchEvent) {
    if (touchStartY.current === null) return
    const endY = e.changedTouches[0]?.clientY ?? touchStartY.current
    const next = indexAfterSwipe(activeIndex, endY - touchStartY.current, count)
    touchStartY.current = null
    if (next !== activeIndex) onActiveChange(next)
  }

  if (count === 0) {
    return (
      <div style={{ color: 'var(--text-muted)', fontSize: 14, textAlign: 'center', padding: 24 }}>
        No games available yet. Check back soon.
      </div>
    )
  }

  const motion = reducedMotion ? 'none' : 'transform 0.28s ease, opacity 0.28s ease, filter 0.28s ease'

  return (
    <div
      ref={rootRef}
      className="cartridge-carousel"
      style={{
        width: '100%',
        maxWidth: 420,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 12,
        userSelect: 'none',
        touchAction: 'none',
      }}
    >
      <button
        type="button"
        aria-label="Previous cartridge"
        onClick={() => go(-1)}
        className="cartridge-carousel-arrow"
        style={{ position: 'relative', zIndex: 20 }}
      >
        ▲
      </button>

      <div
        id={listId}
        role="listbox"
        aria-label="Game cartridges"
        aria-orientation="vertical"
        aria-activedescendant={`${listId}-opt-${activeIndex}`}
        tabIndex={0}
        autoFocus={autoFocus}
        onKeyDown={onKeyDown}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        style={{
          position: 'relative',
          width: '100%',
          height: 'min(62vh, 480px)',
          outline: 'none',
          overflow: 'hidden',
        }}
      >
        {items.map((item, index) => {
          const offset = wrappedOffset(index, activeIndex, count)
          if (Math.abs(offset) > 1) return null
          const selected = index === activeIndex
          const translateY = offset * (reducedMotion ? 148 : 158)
          const scale = selected ? 1 : 0.78
          const opacity = selected ? 1 : 0.5

          return (
            <div
              key={item.id}
              id={`${listId}-opt-${index}`}
              role="option"
              aria-selected={selected}
              aria-label={
                item.kind === 'blank'
                  ? 'Blank cartridge, your game here, submit a game'
                  : item.title
              }
              onClick={() => {
                if (selected) activate()
                else onActiveChange(index)
              }}
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                transform: `translate(-50%, -50%) translateY(${translateY}px) scale(${scale})`,
                opacity,
                zIndex: 10 - Math.abs(offset),
                cursor: 'pointer',
                transition: motion,
                filter: selected ? 'none' : 'saturate(0.7)',
              }}
            >
              <Cartridge item={item} isActive={selected} compact={!selected} />
            </div>
          )
        })}
      </div>

      <button
        type="button"
        aria-label="Next cartridge"
        onClick={() => go(1)}
        className="cartridge-carousel-arrow"
        style={{ position: 'relative', zIndex: 20 }}
      >
        ▼
      </button>

      <button
        type="button"
        onClick={activate}
        className="cartridge-carousel-play"
      >
        {activeItem?.kind === 'blank' ? '▶ SUBMIT GAME' : '▶ PLAY / INSERT'}
      </button>

      <div
        aria-live="polite"
        style={{
          minHeight: 36,
          textAlign: 'center',
          fontSize: 12,
          color: 'var(--text-muted)',
          maxWidth: 320,
        }}
      >
        {activeItem?.kind === 'blank'
          ? 'YOUR GAME HERE — Submit a game'
          : activeItem?.description || activeItem?.title}
      </div>

      <div style={{ fontSize: 10, color: 'var(--text-muted)', letterSpacing: '0.12em', textAlign: 'center' }}>
        SCROLL · SWIPE · ARROWS · ENTER TO SELECT
      </div>
    </div>
  )
}
