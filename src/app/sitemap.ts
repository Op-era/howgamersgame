import type { MetadataRoute } from 'next'
import { listActiveGames } from '@/lib/games/list'

const SITE = 'https://www.howgamersgame.online'

const STATIC_PATHS: Array<{ path: string; changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency']; priority: number }> = [
  { path: '/', changeFrequency: 'weekly', priority: 1 },
  { path: '/about', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/contact', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/terms', changeFrequency: 'yearly', priority: 0.4 },
  { path: '/privacy', changeFrequency: 'yearly', priority: 0.4 },
  { path: '/store', changeFrequency: 'weekly', priority: 0.6 },
  { path: '/auth/login', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/developers/signup', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/developers/login', changeFrequency: 'monthly', priority: 0.4 },
]

const FALLBACK_GAME_SLUGS = ['snake', 'tic-tactical-toe']

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date()
  const entries: MetadataRoute.Sitemap = STATIC_PATHS.map(({ path, changeFrequency, priority }) => ({
    url: `${SITE}${path === '/' ? '' : path}`,
    lastModified: now,
    changeFrequency,
    priority,
  }))

  let slugs = FALLBACK_GAME_SLUGS
  try {
    const games = await listActiveGames()
    if (games.length > 0) slugs = games.map((g) => g.slug)
  } catch {
    // Database may be unreachable at build or request time; keep the known launch titles.
  }

  for (const slug of slugs) {
    entries.push({
      url: `${SITE}/play/${slug}`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    })
  }

  return entries
}
