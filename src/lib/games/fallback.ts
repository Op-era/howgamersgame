/** Change this to add or remove empty "submit a game" cartridges. */
export const BLANK_CARTRIDGE_COUNT = 4

export const SUBMIT_GAME_HREF = '/developers/games/new'

export type CatalogGame = {
  id: string
  slug: string
  title: string
  description: string | null
  cover_art_url: string | null
  cartridge_label_url: string | null
  sort_order: number
}

export type CarouselGameItem = CatalogGame & { kind: 'game' }

export type CarouselBlankItem = {
  kind: 'blank'
  id: string
  slug: string
  title: string
  description: string
}

export type CarouselItem = CarouselGameItem | CarouselBlankItem

/** Built-in launch titles so the rack still renders when Postgres is down. */
export const FALLBACK_GAMES: CatalogGame[] = [
  {
    id: 'fallback-snake',
    slug: 'snake',
    title: 'Snake',
    description: 'Classic maze chase. Eat, grow, and survive.',
    cover_art_url: null,
    cartridge_label_url: '/images/console/cartridge-snake.png',
    sort_order: 0,
  },
  {
    id: 'fallback-tic-tactical-toe',
    slug: 'tic-tactical-toe',
    title: 'Tic-Tactical-Toe',
    description: 'Turn-based grid combat. Outthink your opponent.',
    cover_art_url: null,
    cartridge_label_url: '/images/console/cartridge-tictacticaltoe.png',
    sort_order: 1,
  },
]

export function cartridgeArtSrc(
  game: Pick<CatalogGame, 'slug' | 'cartridge_label_url' | 'cover_art_url'>
): string {
  if (game.cartridge_label_url) return game.cartridge_label_url
  if (game.cover_art_url) return game.cover_art_url
  if (game.slug.includes('snake')) return '/images/console/cartridge-snake.png'
  if (game.slug.includes('tic')) return '/images/console/cartridge-tictacticaltoe.png'
  return '/images/console/cartridge-blank.png'
}

export function toCatalogGame(game: CatalogGame): CatalogGame {
  return {
    id: game.id,
    slug: game.slug,
    title: game.title,
    description: game.description,
    cover_art_url: game.cover_art_url,
    cartridge_label_url: game.cartridge_label_url,
    sort_order: game.sort_order,
  }
}

export function blankCartridges(count = BLANK_CARTRIDGE_COUNT): CarouselBlankItem[] {
  const n = Math.max(0, Math.floor(count))
  return Array.from({ length: n }, (_, i) => ({
    kind: 'blank' as const,
    id: `blank-${i + 1}`,
    slug: `blank-${i + 1}`,
    title: 'YOUR GAME HERE',
    description: 'Submit a game',
  }))
}

export function buildCarouselItems(
  games: CatalogGame[],
  blankCount = BLANK_CARTRIDGE_COUNT
): CarouselItem[] {
  const playable: CarouselGameItem[] = games.map((game) => ({
    kind: 'game',
    ...toCatalogGame(game),
  }))
  return [...playable, ...blankCartridges(blankCount)]
}
