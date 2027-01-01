import { NextResponse } from 'next/server'
import { listActiveGames } from '@/lib/games/list'

/**
 * GET /api/games
 * Returns all active games (public endpoint).
 */
export async function GET() {
  try {
    const games = await listActiveGames()
    return NextResponse.json({ games })
  } catch (err) {
    console.error('[api/games] failed to list games', err instanceof Error ? err.message : err)
    return NextResponse.json({ error: 'Games are temporarily unavailable' }, { status: 503 })
  }
}
