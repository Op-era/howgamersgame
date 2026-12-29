import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { checkAdmin } from '@/lib/auth/adminCheck'
import { createGameApiKey } from '@/lib/auth/gameApiKey'
import { query } from '@/lib/db/pg'

type Params = { params: Promise<{ id: string }> }

export async function POST(request: NextRequest, { params }: Params) {
  const { error } = await checkAdmin()
  if (error) return error

  const { id: gameId } = await params
  const { name } = await request.json()

  try {
    const created = await createGameApiKey(gameId, typeof name === 'string' && name.trim() ? name.trim() : 'Default')
    const r = await query(
      `SELECT id, key_prefix, name, is_active, last_used_at, created_at
       FROM game_api_keys WHERE id = $1`,
      [created.id]
    )
    return NextResponse.json({ key: created.rawKey, record: r.rows[0] }, { status: 201 })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Could not create API key' },
      { status: 400 }
    )
  }
}
