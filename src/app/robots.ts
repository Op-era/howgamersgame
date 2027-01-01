import type { MetadataRoute } from 'next'

const SITE = 'https://www.howgamersgame.online'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin', '/api/', '/profile', '/console', '/developers/dashboard', '/store/success'],
    },
    sitemap: `${SITE}/sitemap.xml`,
    host: SITE,
  }
}
