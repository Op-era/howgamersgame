/** Pure helpers for the vertical cartridge carousel. */

export function wrapIndex(index: number, length: number): number {
  if (length <= 0) return 0
  return ((index % length) + length) % length
}

export function clampIndex(index: number, length: number): number {
  if (length <= 0) return 0
  return Math.max(0, Math.min(length - 1, index))
}

/** Move by `delta` items. Wraps by default so the rack feels endless. */
export function stepIndex(
  current: number,
  delta: number,
  length: number,
  wrap = true
): number {
  if (length <= 0) return 0
  const next = current + delta
  return wrap ? wrapIndex(next, length) : clampIndex(next, length)
}

/**
 * Signed offset of `index` from `active`, using the shortest wrap-around path.
 * Negative means the item sits above the selection.
 */
export function wrappedOffset(index: number, active: number, length: number): number {
  if (length <= 0) return 0
  let delta = index - active
  const half = length / 2
  if (delta > half) delta -= length
  if (delta < -half) delta += length
  return delta
}

/** Wheel / trackpad: positive deltaY (scroll down) advances to the next cartridge. */
export function indexAfterWheel(
  current: number,
  deltaY: number,
  length: number,
  threshold = 18
): number {
  if (Math.abs(deltaY) < threshold) return current
  return stepIndex(current, deltaY > 0 ? 1 : -1, length, true)
}

/**
 * Touch swipe: `deltaY` is endY - startY.
 * Swiping up (negative) advances to the next cartridge.
 */
export function indexAfterSwipe(
  current: number,
  deltaY: number,
  length: number,
  threshold = 40
): number {
  if (Math.abs(deltaY) < threshold) return current
  return stepIndex(current, deltaY < 0 ? 1 : -1, length, true)
}

export function indexAfterKey(
  current: number,
  key: string,
  length: number
): number | null {
  if (length <= 0) return current
  if (key === 'ArrowDown' || key === 'ArrowRight') return stepIndex(current, 1, length, true)
  if (key === 'ArrowUp' || key === 'ArrowLeft') return stepIndex(current, -1, length, true)
  if (key === 'Home') return 0
  if (key === 'End') return length - 1
  return null
}

export function isActivateKey(key: string): boolean {
  return key === 'Enter' || key === ' '
}
