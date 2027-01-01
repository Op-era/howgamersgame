import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  clampIndex,
  indexAfterKey,
  indexAfterSwipe,
  indexAfterWheel,
  isActivateKey,
  stepIndex,
  wrapIndex,
  wrappedOffset,
} from '../src/lib/carousel/navigation.ts'
import {
  BLANK_CARTRIDGE_COUNT,
  FALLBACK_GAMES,
  blankCartridges,
  buildCarouselItems,
} from '../src/lib/games/fallback.ts'

test('wrapIndex cycles in both directions', () => {
  assert.equal(wrapIndex(0, 6), 0)
  assert.equal(wrapIndex(6, 6), 0)
  assert.equal(wrapIndex(-1, 6), 5)
  assert.equal(wrapIndex(0, 0), 0)
})

test('stepIndex wraps by default and clamps when asked', () => {
  assert.equal(stepIndex(5, 1, 6, true), 0)
  assert.equal(stepIndex(0, -1, 6, true), 5)
  assert.equal(stepIndex(5, 1, 6, false), 5)
  assert.equal(stepIndex(0, -1, 6, false), 0)
  assert.equal(clampIndex(9, 6), 5)
})

test('wheel and swipe move the selection', () => {
  assert.equal(indexAfterWheel(1, 40, 6), 2)
  assert.equal(indexAfterWheel(1, -40, 6), 0)
  assert.equal(indexAfterWheel(1, 4, 6), 1)
  assert.equal(indexAfterSwipe(1, -50, 6), 2)
  assert.equal(indexAfterSwipe(1, 50, 6), 0)
  assert.equal(indexAfterSwipe(1, 10, 6), 1)
})

test('arrow keys, home, end, and activate keys', () => {
  assert.equal(indexAfterKey(0, 'ArrowDown', 6), 1)
  assert.equal(indexAfterKey(0, 'ArrowUp', 6), 5)
  assert.equal(indexAfterKey(2, 'Home', 6), 0)
  assert.equal(indexAfterKey(2, 'End', 6), 5)
  assert.equal(indexAfterKey(2, 'a', 6), null)
  assert.equal(isActivateKey('Enter'), true)
  assert.equal(isActivateKey(' '), true)
  assert.equal(isActivateKey('Escape'), false)
})

test('wrappedOffset picks the shortest path around the rack', () => {
  assert.equal(wrappedOffset(0, 0, 6), 0)
  assert.equal(wrappedOffset(1, 0, 6), 1)
  assert.equal(wrappedOffset(5, 0, 6), -1)
  assert.equal(wrappedOffset(0, 5, 6), 1)
})

test('fallback catalog is Snake and Tic-Tactical-Toe plus configurable blanks', () => {
  assert.deepEqual(FALLBACK_GAMES.map((g) => g.slug), ['snake', 'tic-tactical-toe'])
  assert.equal(BLANK_CARTRIDGE_COUNT, 4)
  assert.equal(blankCartridges().length, 4)
  assert.equal(blankCartridges(2).length, 2)
  const items = buildCarouselItems(FALLBACK_GAMES)
  assert.equal(items.length, 6)
  assert.equal(items[0].kind, 'game')
  assert.equal(items[2].kind, 'blank')
  assert.equal(items[2].title, 'YOUR GAME HERE')
})
