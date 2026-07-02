import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'
import config from '@/payload.config'
import type { BlogCategory, BlogPost } from '@/payload-types'
import { isBuildSkippingDb } from '@/lib/build-flags'

const FOOTER_CACHE_TTL_SECONDS = 300

const fetchFooterData = async () => {
  if (isBuildSkippingDb) {
    return {
      categories: [],
      recentPosts: [],
    } satisfies { categories: BlogCategory[]; recentPosts: BlogPost[] }
  }

  const payload = await getPayload({ config })

  const [categoriesResult, postsResult] = await Promise.all([
    payload.find({
      collection: 'blogCategories',
      limit: 5,
      depth: 0,
    }),
    payload.find({
      collection: 'blogPosts',
      limit: 3,
      sort: '-createdAt',
      depth: 2,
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
    }),
  ])

  return {
    categories: categoriesResult.docs,
    recentPosts: postsResult.docs,
  } satisfies { categories: BlogCategory[]; recentPosts: BlogPost[] }
}

const getFooterDataCached = unstable_cache(fetchFooterData, ['footer-data'], {
  revalidate: FOOTER_CACHE_TTL_SECONDS,
})

export async function getFooterData() {
  try {
    return await getFooterDataCached()
  } catch (error) {
    console.error('Error fetching footer data:', error)
    return {
      categories: [],
      recentPosts: [],
    }
  }
}
