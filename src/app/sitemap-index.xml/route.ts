import { siteConfig } from '@/app/shared-metadata'

export const revalidate = 300

const sitemapPaths = [
  '/sitemap.xml',
  '/news-sitemap.xml',
  '/image-sitemap.xml',
  '/video-sitemap.xml',
  '/profiles-sitemap.xml',
]

export async function GET() {
  const lastModified = new Date().toISOString()
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapPaths
  .map(
    (path) => `  <sitemap>
    <loc>${siteConfig.url}${path}</loc>
    <lastmod>${lastModified}</lastmod>
  </sitemap>`,
  )
  .join('\n')}
</sitemapindex>`

  return new Response(sitemap, {
    headers: {
      'Content-Type': 'application/xml',
      'Cache-Control': 'public, max-age=300, s-maxage=300, stale-while-revalidate=300',
    },
  })
}
