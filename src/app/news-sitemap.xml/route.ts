import { getPayload } from 'payload'
import config from '@/payload.config'
import siteConfig from '@/app/shared-metadata'
import { BlogPost } from '@/payload-types'
import { isBuildSkippingDb } from '@/lib/build-flags'
import { getPostImageFromLayout } from '@/utils/postUtils'
import { resolveCrawlerImageUrl } from '@/utils/crawlerImage'

const isBuildMode = isBuildSkippingDb

export const dynamic = 'force-dynamic'
export const revalidate = 0

function escapeXml(unsafe: string): string {
  return unsafe.replaceAll(/[<>&'"]/g, (c) => {
    switch (c) {
      case '<':
        return '&lt;'
      case '>':
        return '&gt;'
      case '&':
        return '&amp;'
      case "'":
        return '&apos;'
      case '"':
        return '&quot;'
      default:
        return c
    }
  })
}

async function getRecentNewsPosts(): Promise<BlogPost[]> {
  if (isBuildMode) return []

  const payload = await getPayload({ config })
  const twoDaysAgo = new Date()
  twoDaysAgo.setDate(twoDaysAgo.getDate() - 2)
  const twoDaysAgoIso = twoDaysAgo.toISOString()

  try {
    const posts = await payload.find({
      collection: 'blogPosts',
      where: {
        and: [
          {
            updatedAt: {
              greater_than_equal: twoDaysAgoIso,
            },
          },
          {
            status: {
              equals: 'published',
            },
          },
          {
            isSponsored: {
              not_equals: true,
            },
          },
        ],
      },
      depth: 2,
      limit: 1000,
      sort: '-updatedAt',
    })

    return posts.docs
      .filter((post) => {
        const publicationDate = resolvePublicationDate(post)
        return publicationDate ? new Date(publicationDate) >= twoDaysAgo : false
      })
      .sort((a, b) => {
        const aDate = resolvePublicationDate(a) ?? a.createdAt
        const bDate = resolvePublicationDate(b) ?? b.createdAt
        return new Date(bDate).getTime() - new Date(aDate).getTime()
      })
  } catch (error) {
    console.error('Error fetching recent news posts for sitemap:', error)
    return []
  }
}

const resolvePublicationDate = (post: BlogPost): string | null => {
  const maybePublishedAt = (post as BlogPost & { publishedAt?: string | null }).publishedAt
  return maybePublishedAt || post.createdAt || post.updatedAt || null
}

export async function GET() {
  const posts = await getRecentNewsPosts()

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
    ${posts
      .map((post) => {
        const publicationDate = resolvePublicationDate(post) ?? post.createdAt
        const imageUrl = resolveCrawlerImageUrl(getPostImageFromLayout(post.layout), siteConfig.url)

        return `
    <url>
        <loc>${siteConfig.url}/news/${post.slug}</loc>
        <news:news>
            <news:publication>
                <news:name>${siteConfig.name}</news:name>
                <news:language>en</news:language>
            </news:publication>
            <news:publication_date>${new Date(publicationDate).toISOString()}</news:publication_date>
            <news:title>${escapeXml(post.name)}</news:title>
        </news:news>
        ${
          imageUrl
            ? `<image:image>
            <image:loc>${escapeXml(imageUrl)}</image:loc>
        </image:image>`
            : ''
        }
    </url>`
      })
      .join('')}
</urlset>`

  return new Response(sitemap.trim(), {
    headers: {
      'Content-Type': 'application/xml',
      'Cache-Control': 'no-store, max-age=0',
      'CDN-Cache-Control': 'no-store',
    },
  })
}
