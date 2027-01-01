import { redirect } from 'next/navigation'
import { getSessionDev } from '@/lib/auth/devSession'
import SubmitGameForm from '@/components/developers/SubmitGameForm'

export const dynamic = 'force-dynamic'

export default async function SubmitGamePage() {
  let dev = null
  try {
    dev = await getSessionDev()
  } catch {
    redirect('/developers/login')
  }
  if (!dev) {
    redirect('/developers/login')
  }

  return <SubmitGameForm />
}
