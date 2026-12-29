import { query } from '@/lib/db/pg'
import type { Game } from '@/types/game'

export type PublicGame = Pick<
  Game,
  'id' | 'slug' | 'title' | 'description' | 'genre' | 'cover_art_url' | 'cartridge_label_url' | 'sort_order' | 'play_count'
>

/** Active games for the public catalog, ordered for the console rack. */
export async function listActiveGames(): Promise<PublicGame[]> {
  const r = await query(
    `SELECT id, slug, title, description, genre, cover_art_url, cartridge_label_url, sort_order, play_count
     FROM games
     WHERE is_active = TRUE
     ORDER BY sort_order ASC`
  )
  return r.rows as PublicGame[]
}

export async function getActiveGameBySlug(slug: string): Promise<Game | null> {
  const r = await query(
    'SELECT * FROM games WHERE slug = $1 AND is_active = TRUE',
    [slug]
  )
  return (r.rows[0] as Game | undefined) ?? null
}
