import { listActiveGames } from '@/lib/games/list'
import {
  BLANK_CARTRIDGE_COUNT,
  FALLBACK_GAMES,
  buildCarouselItems,
  toCatalogGame,
  type CatalogGame,
  type CarouselItem,
} from '@/lib/games/fallback'

export {
  BLANK_CARTRIDGE_COUNT,
  FALLBACK_GAMES,
  SUBMIT_GAME_HREF,
  blankCartridges,
  buildCarouselItems,
  cartridgeArtSrc,
  toCatalogGame,
  type CatalogGame,
  type CarouselBlankItem,
  type CarouselGameItem,
  type CarouselItem,
} from '@/lib/games/fallback'

/**
 * Load the public catalog. When the database is unreachable or empty,
 * return the two built-in launch games so the carousel still works.
 */
export async function loadCatalogGames(): Promise<CatalogGame[]> {
  try {
    const games = await listActiveGames()
    if (games.length > 0) return games.map(toCatalogGame)
  } catch (err) {
    console.error('[catalog] failed to list games', err instanceof Error ? err.message : err)
  }
  return FALLBACK_GAMES
}

export async function loadCarouselItems(
  blankCount = BLANK_CARTRIDGE_COUNT
): Promise<CarouselItem[]> {
  const games = await loadCatalogGames()
  return buildCarouselItems(games, blankCount)
}
