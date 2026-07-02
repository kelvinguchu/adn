import { getPayload } from 'payload'
import config from '@/payload.config'
import siteConfig from '@/app/shared-metadata'
import { generateRSSFeed } from '@/utils/rssUtils'
import { BlogPost } from '@/payload-types'
import { isBuildSkippingDb } from '@/lib/build-flags'

export const revalidate = 3600

async function getPublishedPosts(limit: number = 50): Promise<BlogPost[]> {
  if (isBuildSkippingDb) return []

  try {
    const payload = await getPayload({ config })

    const response = await payload.find({
      collection: 'blogPosts',
      where: {
        and: [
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
      limit,
      sort: '-createdAt',
      depth: 2,
    })

    return response.docs
  } catch (error) {
    console.error('Error fetching posts for RSS feed:', error)
    return []
  }
}

export async function GET(): Promise<Response> {
  try {
    const posts = await getPublishedPosts(50)

    const rssXml = generateRSSFeed(posts)

    return new Response(rssXml, {
      status: 200,
      headers: {
        'Content-Type': 'application/rss+xml; charset=utf-8',
        'Cache-Control': 'public, max-age=3600, s-maxage=3600',
        'X-Robots-Tag': 'noindex',
      },
    })
  } catch (error) {
    console.error('Error generating RSS feed:', error)

    return new Response(
      `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0">
  <channel>
    <title>Dawan Africa - RSS Feed Error</title>
    <description>An error occurred while generating the RSS feed</description>
    <link>${siteConfig.url}</link>
  </channel>
</rss>`,
      {
        status: 500,
        headers: {
          'Content-Type': 'application/rss+xml; charset=utf-8',
        },
      },
    )
  }
}
