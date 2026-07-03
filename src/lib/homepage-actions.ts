'use server'

import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'
import config from '@/payload.config'
import { BlogPost, BlogCategory } from '@/payload-types'
import { subDays } from 'date-fns'
import { isBuildSkippingDb } from '@/lib/build-flags'

const HOMEPAGE_CACHE_TTL_SECONDS = 300

const HOMEPAGE_POST_SELECT = {
  id: true,
  name: true,
  slug: true,
  createdAt: true,
  updatedAt: true,
  status: true,
  categories: true,
  countryTags: true,
  views: true,
  isEditorsPick: true,
  isSponsored: true,
  sponsorName: true,
  sponsorUrl: true,
  sponsorActive: true,
  sponsorEndDate: true,
  layout: {
    cover: {
      image: true,
      subheading: true,
    },
    image: {
      image: true,
    },
  },
} as const

export interface HomePageData {
  latestPost: BlogPost | null
  heroPosts: BlogPost[]
  trendingPosts: BlogPost[]
  editorsPicks: BlogPost[]
  recentNews: BlogPost[]
  sponsoredPosts: BlogPost[]
  categoriesWithPosts: Array<BlogCategory & { latestPost: BlogPost }>
}

async function fetchHomePageData(): Promise<HomePageData> {
  if (isBuildSkippingDb) {
    return {
      latestPost: null,
      heroPosts: [],
      trendingPosts: [],
      editorsPicks: [],
      recentNews: [],
      sponsoredPosts: [],
      categoriesWithPosts: [],
    }
  }

  try {
    const payload = await getPayload({ config })
    const thirtyDaysAgo = subDays(new Date(), 30).toISOString()

    // First, fetch hero posts (needed for exclusion IDs)
    const heroPostsResponse = await payload.find({
      collection: 'blogPosts',
      limit: 20,
      sort: '-createdAt',
      depth: 1,
      select: HOMEPAGE_POST_SELECT,
      where: {
        and: [
          { status: { equals: 'published' } },
          { featuredinhomepage: { equals: true } },
          { isSponsored: { not_equals: true } },
        ],
      },
    })

    const heroPosts = heroPostsResponse.docs
    const latestPost: BlogPost | null = heroPosts.length > 0 ? heroPosts[0] : null
    const heroPostIds = heroPosts.map((post) => post.id)

    // Run remaining queries in parallel (they all depend on heroPostIds)
    const [
      trendingPostsResponse,
      editorsPicksResponse,
      recentNewsResponse,
      categoriesWithPosts,
      sponsoredPostsResponse,
    ] = await Promise.all([
      payload.find({
        collection: 'blogPosts',
        limit: 6,
        sort: '-views',
        depth: 1,
        select: HOMEPAGE_POST_SELECT,
        where: {
          and: [
            { status: { equals: 'published' } },
            { featuredinhomepage: { equals: true } },
            { isSponsored: { not_equals: true } },
            { createdAt: { greater_than: thirtyDaysAgo } },
            { id: { not_in: heroPostIds } },
          ],
        },
      }),
      payload.find({
        collection: 'blogPosts',
        limit: 6,
        sort: '-createdAt',
        depth: 1,
        select: HOMEPAGE_POST_SELECT,
        where: {
          and: [
            { status: { equals: 'published' } },
            { featuredinhomepage: { equals: true } },
            { isSponsored: { not_equals: true } },
            { isEditorsPick: { equals: true } },
          ],
        },
      }),
      payload.find({
        collection: 'blogPosts',
        limit: 12,
        sort: '-createdAt',
        depth: 1,
        select: HOMEPAGE_POST_SELECT,
        where: {
          and: [
            { status: { equals: 'published' } },
            { featuredinhomepage: { equals: true } },
            { isSponsored: { not_equals: true } },
            { id: { not_in: heroPostIds } },
          ],
        },
      }),
      getCategoriesWithLatestPosts(),
      payload.find({
        collection: 'blogPosts',
        limit: 10,
        sort: '-createdAt',
        depth: 1,
        select: HOMEPAGE_POST_SELECT,
        where: {
          and: [
            { isSponsored: { equals: true } },
            { sponsorActive: { equals: true } },
            { status: { equals: 'published' } },
            { sponsorEndDate: { greater_than: new Date().toISOString() } },
          ],
        },
      }),
    ])

    return {
      latestPost,
      heroPosts,
      trendingPosts: trendingPostsResponse.docs,
      editorsPicks: editorsPicksResponse.docs,
      recentNews: recentNewsResponse.docs,
      sponsoredPosts: sponsoredPostsResponse.docs,
      categoriesWithPosts,
    }
  } catch (error) {
    console.error('Error fetching homepage data:', error)
    throw error
  }
}

function extractCategoryInfo(
  cat: string | BlogCategory,
  categories: BlogCategory[],
): { categoryId: string; categorySlug: string } | null {
  if (typeof cat === 'string') {
    const originalCategory = categories.find((c) => c.id === cat)
    if (originalCategory) {
      return { categoryId: cat, categorySlug: originalCategory.slug }
    }
    return null
  }

  if (typeof cat === 'object' && cat.id && cat.slug) {
    return { categoryId: cat.id, categorySlug: cat.slug }
  }

  return null
}

// Helper: Find the original category from the categories list
function findOriginalCategory(
  categoryId: string,
  categorySlug: string,
  categories: BlogCategory[],
): BlogCategory | undefined {
  return categories.find((c) => c.id === categoryId || c.slug === categorySlug)
}

// Helper: Process a single post and add its categories to the map
function processPostCategories(
  post: BlogPost,
  categories: BlogCategory[],
  categoryPostMap: Map<string, { category: BlogCategory; latestPost: BlogPost }>,
): void {
  if (!post.categories || !Array.isArray(post.categories)) return

  for (const cat of post.categories) {
    const info = extractCategoryInfo(cat, categories)
    if (!info) continue

    const { categoryId, categorySlug } = info
    if (categoryPostMap.has(categorySlug)) continue

    const originalCategory = findOriginalCategory(categoryId, categorySlug, categories)
    if (originalCategory) {
      categoryPostMap.set(categorySlug, { category: originalCategory, latestPost: post })
    }
  }
}

async function getCategoriesWithLatestPosts(): Promise<
  Array<BlogCategory & { latestPost: BlogPost }>
> {
  try {
    const payload = await getPayload({ config })

    const [categoriesResponse, postsWithCategoriesResponse] = await Promise.all([
      payload.find({
        collection: 'blogCategories',
        limit: 100,
      }),
      payload.find({
        collection: 'blogPosts',
        limit: 50,
        sort: '-createdAt',
        depth: 1,
        select: HOMEPAGE_POST_SELECT,
        where: {
          and: [
            { status: { equals: 'published' } },
            { featuredinhomepage: { equals: true } },
            { isSponsored: { not_equals: true } },
          ],
        },
      }),
    ])

    const categories = categoriesResponse.docs
    const postsWithCategories = postsWithCategoriesResponse.docs.filter(
      (post) => post.categories && Array.isArray(post.categories) && post.categories.length > 0,
    )

    const categoryPostMap = new Map<string, { category: BlogCategory; latestPost: BlogPost }>()

    for (const post of postsWithCategories) {
      processPostCategories(post, categories, categoryPostMap)
    }

    return Array.from(categoryPostMap.values())
      .slice(0, 6)
      .map(({ category, latestPost }) => ({
        ...category,
        latestPost,
      }))
  } catch (error) {
    console.error('Error fetching categories with posts:', error)
    return []
  }
}

const getHomePageDataCached = unstable_cache(fetchHomePageData, ['homepage-data'], {
  revalidate: HOMEPAGE_CACHE_TTL_SECONDS,
})

export async function getHomePageData(): Promise<HomePageData> {
  if (process.env.NODE_ENV === 'development') {
    return fetchHomePageData()
  }

  return getHomePageDataCached()
}
