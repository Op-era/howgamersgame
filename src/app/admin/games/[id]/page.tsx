import { requireAdmin } from '@/lib/auth/adminGuard'
import { query } from '@/lib/db/pg'
import { notFound } from 'next/navigation'
import GameForm from '../GameForm'
import ApiKeyManager from './ApiKeyManager'
import type { Game } from '@/types/game'

export const dynamic = 'force-dynamic'

type ApiKeyRow = {
  id: string
  key_prefix: string
  name: string
  is_active: boolean
  last_used_at: string | null
  created_at: string
}

export default async function EditGamePage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin()
  const { id } = await params

  const g = await query('SELECT * FROM games WHERE id = $1', [id])
  const game = g.rows[0] as Game | undefined
  if (!game) notFound()

  const k = await query(
    `SELECT id, key_prefix, name, is_active, last_used_at, created_at
     FROM game_api_keys
     WHERE game_id = $1
     ORDER BY created_at`,
    [id]
  )
  const apiKeys = k.rows as ApiKeyRow[]

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '32px 24px' }}>
      <GameForm mode="edit" game={game} />
      <div style={{ marginTop: 48 }}>
        <ApiKeyManager gameId={id} apiKeys={apiKeys} />
      </div>
    </div>
  )
}
