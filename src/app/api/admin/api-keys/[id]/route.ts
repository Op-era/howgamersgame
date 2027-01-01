import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { checkAdmin } from '@/lib/auth/adminCheck'
import { query } from '@/lib/db/pg'

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { error } = await checkAdmin()
  if (error) return error

  const { id } = await params
  await query('UPDATE game_api_keys SET is_active = FALSE WHERE id = $1', [id])
  return NextResponse.json({ ok: true })
}
