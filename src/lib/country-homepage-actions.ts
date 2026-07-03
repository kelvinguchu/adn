'use server'

import { subDays } from 'date-fns'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'
import type { Payload, Where } from 'payload'

import config from '@/payload.config'
import type { BlogCategory, BlogPost } from '@/payload-types'
import { isBuildSkippingDb } from '@/lib/build-flags'

export interface CountryHomePageData {
  latestPost: BlogPost | null
  heroPosts: BlogPost[]
  trendingPosts: BlogPost[]
  editorsPicks: BlogPost[]
  recentNews: BlogPost[]
  sponsoredPosts: BlogPost[]
  categoriesWithPosts: Array<BlogCategory & { latestPost: BlogPost }>
}

export interface CountryHomePageConfig {
  keywords: string[]
  countryName: string
}

const COUNTRY_CACHE_TTL_SECONDS = 300
const POSTS_LIMIT = 50
const FALLBACK_POSTS_LIMIT = 30 // Reduced from 80 to minimize large fetches
const MIN_PRIMARY_RESULTS = 8 // Reduced threshold to avoid unnecessary fallback queries

// Minimal select for listing posts - reduces payload size significantly
const COUNTRY_POST_SELECT = {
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

const resolveCategoryReference = (
  rawCategory: unknown,
  categories: BlogCategory[],
): BlogCategory | null => {
  if (!rawCategory) {
    return null
  }

  if (typeof rawCategory === 'string') {
    return categories.find((category) => category.id === rawCategory) ?? null
  }

  if (typeof rawCategory !== 'object' || rawCategory === null) {
    return null
  }

  const categoryObject = rawCategory as Partial<BlogCategory>

  if (typeof categoryObject.id === 'string') {
    const matchById = categories.find((category) => category.id === categoryObject.id)
    if (matchById) {
      return matchById
    }
  }

  if (typeof categoryObject.slug === 'string') {
    const matchBySlug = categories.find((category) => category.slug === categoryObject.slug)
    if (matchBySlug) {
      return matchBySlug
    }
  }

  return categoryObject.id || categoryObject.slug ? (categoryObject as BlogCategory) : null
}

const postHasCategories = (post: BlogPost): boolean => {
  return Array.isArray(post.categories) && post.categories.length > 0
}

const postMatchesCategorySlug = (post: BlogPost, categorySlug: string): boolean => {
  if (!categorySlug) {
    return true
  }

  if (!Array.isArray(post.categories)) {
    return false
  }

  return post.categories.some((category) => {
    if (!category) {
      return false
    }

    if (typeof category === 'string') {
      return false
    }

    const categoryObject = category as Partial<BlogCategory>
    return typeof categoryObject.slug === 'string' && categoryObject.slug === categorySlug
  })
}

const collectKeywordChunks = (post: BlogPost): string[] => {
  const chunks: string[] = []

  const append = (value: unknown) => {
    if (typeof value === 'string' && value.trim().length > 0) {
      chunks.push(value)
    }
  }

  append(post.name)
  append(post.slug)

  if (Array.isArray(post.categories)) {
    for (const category of post.categories) {
      if (!category) continue

      if (typeof category === 'string') {
        append(category)
        continue
      }

      const categoryObject = category as Partial<BlogCategory>
      append(categoryObject.name)
      append(categoryObject.slug)
    }
  }

  return chunks
}

const buildKeywordMatches = (
  posts: BlogPost[],
  keywords: string[],
  countryName: string,
): BlogPost[] => {
  const normalizedKeywords = keywords
    .map((keyword) => keyword.trim().toLowerCase())
    .filter((keyword) => keyword.length > 0)

  if (normalizedKeywords.length === 0) {
    return []
  }

  return posts.filter((post) => {
    const countryTags = post.countryTags as string[] | undefined

    // Priority 1: If countryTags contains "International", show in all countries
    if (countryTags?.includes('International')) {
      return true
    }

    // Priority 2: If countryTags contains the specific country, show it
    if (countryTags && countryTags.length > 0 && countryTags.includes(countryName)) {
      return true
    }

    // Priority 3: If countryTags is empty or undefined (legacy posts), fallback to keyword matching
    if (!countryTags || countryTags.length === 0) {
      const searchText = collectKeywordChunks(post).join(' ').toLowerCase()
      if (searchText.length === 0) {
        return false
      }
      return normalizedKeywords.some((keyword) => searchText.includes(keyword))
    }

    // If countryTags exists but doesn't match International or the specific country, exclude it
    return false
  })
}

const buildHeroAndSupportingLists = (posts: BlogPost[]) => {
  const heroPosts = posts.slice(0, 20)
  const latestPost: BlogPost | null = heroPosts.length > 0 ? heroPosts[0] : null
  const heroPostIds = new Set(heroPosts.map((post) => post.id))

  const thirtyDaysAgo = subDays(new Date(), 30).toISOString()

  let trendingPosts = posts
    .filter((post) => post.createdAt > thirtyDaysAgo && !heroPostIds.has(post.id))
    .sort((a, b) => (b.views || 0) - (a.views || 0))
    .slice(0, 6)

  if (trendingPosts.length < 6) {
    const additionalPosts = posts
      .filter(
        (post) =>
          !heroPostIds.has(post.id) && !trendingPosts.some((existing) => existing.id === post.id),
      )
      .slice(0, 6 - trendingPosts.length)
    trendingPosts = [...trendingPosts, ...additionalPosts]
  }

  let editorsPicks = posts.filter((post) => post.isEditorsPick).slice(0, 6)

  if (editorsPicks.length < 6) {
    const additionalPosts = posts
      .filter(
        (post) =>
          !heroPostIds.has(post.id) && !editorsPicks.some((existing) => existing.id === post.id),
      )
      .slice(0, 6 - editorsPicks.length)
    editorsPicks = [...editorsPicks, ...additionalPosts]
  }

  let recentNews = posts.filter((post) => !heroPostIds.has(post.id)).slice(0, 12)

  if (recentNews.length < 12) {
    const additionalPosts = posts
      .filter(
        (post) =>
          !heroPostIds.has(post.id) && !recentNews.some((existing) => existing.id === post.id),
      )
      .slice(0, 12 - recentNews.length)
    recentNews = [...recentNews, ...additionalPosts]
  }

  return {
    latestPost,
    heroPosts,
    trendingPosts,
    editorsPicks,
    recentNews,
  }
}

const buildCategoriesWithPosts = async (
  payloadClient: Payload,
  posts: BlogPost[],
): Promise<Array<BlogCategory & { latestPost: BlogPost }>> => {
  if (posts.length === 0) {
    return []
  }

  const categoriesResponse = await payloadClient.find({
    collection: 'blogCategories',
    limit: 100,
  })

  const categories = categoriesResponse.docs
  const relevantPosts = posts.filter(postHasCategories)
  const categoryPostMap = new Map<string, { category: BlogCategory; latestPost: BlogPost }>()

  for (const post of relevantPosts) {
    if (!Array.isArray(post.categories)) {
      continue
    }

    for (const rawCategory of post.categories) {
      const category = resolveCategoryReference(rawCategory, categories)
      if (!category) {
        continue
      }

      const categoryKey = category.slug ?? category.id
      if (!categoryKey || categoryPostMap.has(categoryKey)) {
        continue
      }

      categoryPostMap.set(categoryKey, {
        category,
        latestPost: post,
      })
    }
  }

  return Array.from(categoryPostMap.values())
    .slice(0, 6)
    .map(({ category, latestPost }) => ({
      ...category,
      latestPost,
    }))
}

const buildCountryWhere = (countryName: string): Where => {
  return {
    and: [
      { status: { equals: 'published' } },
      { featuredinhomepage: { equals: true } },
      { isSponsored: { not_equals: true } },
      {
        or: [
          { countryTags: { contains: 'International' } },
          { countryTags: { contains: countryName } },
        ],
      },
    ],
  } as unknown as Where
}

const buildCountryFilters = (countryName: string) => {
  const baseWhere = buildCountryWhere(countryName)
  return Array.isArray((baseWhere as { and?: unknown }).and)
    ? ((baseWhere as { and: Where[] }).and ?? [])
    : []
}

const dedupePosts = (posts: BlogPost[]): BlogPost[] => {
  const seen = new Map<string, BlogPost>()

  for (const post of posts) {
    if (post?.id && !seen.has(post.id)) {
      seen.set(post.id, post)
    }
  }

  return Array.from(seen.values())
}

const fetchHomepageData = async (
  countryName: string,
  serializedKeywords: string,
): Promise<CountryHomePageData> => {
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

  const keywords = JSON.parse(serializedKeywords) as string[]
  const payloadClient = await getPayload({ config })

  const primaryResponse = await payloadClient.find({
    collection: 'blogPosts',
    limit: POSTS_LIMIT,
    sort: '-createdAt',
    depth: 1,
    select: COUNTRY_POST_SELECT,
    where: buildCountryWhere(countryName),
  })

  let candidatePosts = primaryResponse.docs

  if (candidatePosts.length < MIN_PRIMARY_RESULTS) {
    const fallbackResponse = await payloadClient.find({
      collection: 'blogPosts',
      limit: FALLBACK_POSTS_LIMIT,
      sort: '-createdAt',
      depth: 1,
      select: COUNTRY_POST_SELECT,
      where: {
        and: [
          { status: { equals: 'published' } },
          { featuredinhomepage: { equals: true } },
          { isSponsored: { not_equals: true } },
        ],
      },
    })

    candidatePosts = dedupePosts([...candidatePosts, ...fallbackResponse.docs])
  }

  let filteredPosts = buildKeywordMatches(candidatePosts, keywords, countryName)

  if (filteredPosts.length === 0) {
    filteredPosts = candidatePosts
  }

  const { latestPost, heroPosts, trendingPosts, editorsPicks, recentNews } =
    buildHeroAndSupportingLists(filteredPosts)

  const [categoriesWithPosts, sponsoredPostsResponse] = await Promise.all([
    buildCategoriesWithPosts(payloadClient, filteredPosts),
    payloadClient.find({
      collection: 'blogPosts',
      limit: 10,
      sort: '-createdAt',
      depth: 1,
      select: COUNTRY_POST_SELECT,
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
    trendingPosts,
    editorsPicks,
    recentNews,
    sponsoredPosts: sponsoredPostsResponse.docs,
    categoriesWithPosts,
  }
}

const fetchCategoryData = async (
  countryName: string,
  categoryId: string,
  categorySlug: string,
  serializedKeywords: string,
): Promise<BlogPost[]> => {
  if (isBuildSkippingDb) {
    return []
  }

  const keywords = JSON.parse(serializedKeywords) as string[]
  const payloadClient = await getPayload({ config })

  const primaryResponse = await payloadClient.find({
    collection: 'blogPosts',
    limit: POSTS_LIMIT,
    sort: '-createdAt',
    depth: 1,
    select: COUNTRY_POST_SELECT,
    where: {
      and: [...buildCountryFilters(countryName), { categories: { contains: categoryId } }],
    } as unknown as Where,
  })

  let candidatePosts = primaryResponse.docs

  if (candidatePosts.length < MIN_PRIMARY_RESULTS) {
    const fallbackResponse = await payloadClient.find({
      collection: 'blogPosts',
      limit: FALLBACK_POSTS_LIMIT,
      sort: '-createdAt',
      depth: 1,
      select: COUNTRY_POST_SELECT,
      where: {
        and: [
          { status: { equals: 'published' } },
          { featuredinhomepage: { equals: true } },
          { isSponsored: { not_equals: true } },
          { categories: { contains: categoryId } },
        ],
      } as unknown as Where,
    })

    candidatePosts = dedupePosts([...candidatePosts, ...fallbackResponse.docs])
  }

  const keywordFiltered = buildKeywordMatches(candidatePosts, keywords, countryName)
  const postsMatchingCategory = keywordFiltered.filter((post) =>
    postMatchesCategorySlug(post, categorySlug),
  )

  const finalPosts = postsMatchingCategory.length > 0 ? postsMatchingCategory : candidatePosts

  return dedupePosts(finalPosts).sort((a, b) => {
    const aDate = new Date(a.createdAt ?? 0).getTime()
    const bDate = new Date(b.createdAt ?? 0).getTime()
    return bDate - aDate
  })
}

const getCountryHomePageDataCached = unstable_cache(fetchHomepageData, ['country-homepage-data'], {
  revalidate: COUNTRY_CACHE_TTL_SECONDS,
})

const getCountryCategoryPostsCached = unstable_cache(fetchCategoryData, ['country-category-data'], {
  revalidate: COUNTRY_CACHE_TTL_SECONDS,
})

// Lightweight recent posts fetch for article pages - uses smaller limit and simpler query
const fetchRecentCountryPosts = async (countryName: string): Promise<BlogPost[]> => {
  if (isBuildSkippingDb) {
    return []
  }

  const payloadClient = await getPayload({ config })

  const response = await payloadClient.find({
    collection: 'blogPosts',
    limit: 8,
    sort: '-createdAt',
    depth: 1,
    select: COUNTRY_POST_SELECT,
    where: {
      and: [
        { status: { equals: 'published' } },
        { isSponsored: { not_equals: true } },
        {
          or: [
            { countryTags: { contains: 'International' } },
            { countryTags: { contains: countryName } },
          ],
        },
      ],
    } as unknown as Where,
  })

  return response.docs
}

const getRecentCountryPostsCached = unstable_cache(
  fetchRecentCountryPosts,
  ['country-recent-posts'],
  {
    revalidate: COUNTRY_CACHE_TTL_SECONDS,
  },
)

export async function getCountryHomePageData({
  keywords,
  countryName,
}: CountryHomePageConfig): Promise<CountryHomePageData> {
  const serializedKeywords = JSON.stringify(keywords)

  if (process.env.NODE_ENV === 'development') {
    return fetchHomepageData(countryName, serializedKeywords)
  }

  return getCountryHomePageDataCached(countryName, serializedKeywords)
}

export async function getCountryCategoryPosts(
  configOptions: CountryHomePageConfig,
  category: BlogCategory,
): Promise<BlogPost[]> {
  const serializedKeywords = JSON.stringify(configOptions.keywords)
  return getCountryCategoryPostsCached(
    configOptions.countryName,
    String(category.id),
    category.slug,
    serializedKeywords,
  )
}

/**
 * Lightweight function to get recent posts for a country.
 * Use this instead of getCountryHomePageData when you only need a few recent posts.
 */
export async function getRecentCountryPosts(countryName: string): Promise<BlogPost[]> {
  return getRecentCountryPostsCached(countryName)
}
