import type { Payload } from 'payload'
import type { BlogPost } from '@/payload-types'
import { PUBLIC_SITE_URL } from '@/lib/public-site-url'
import { getPostExcerpt, getPostImageFromLayout } from '@/utils/postUtils'

const DEFAULT_TIME_ZONE = process.env.NEWSLETTER_DIGEST_TZ || 'Africa/Nairobi'
const DEFAULT_LOCALE = process.env.NEWSLETTER_DIGEST_LOCALE || 'en-KE'
const DEFAULT_LIMIT = Number.parseInt(process.env.NEWSLETTER_DIGEST_TOP_LIMIT || '5', 10) || 5
const SITE_URL = PUBLIC_SITE_URL

// Kenya is UTC+3
const KENYA_UTC_OFFSET_HOURS = 3

export interface DigestStory {
  postId: string
  slug: string
  url: string
  title: string
  excerpt: string
  viewsToday: number
  totalViews?: number | null
  heroImageUrl?: string | null
  categories: string[]
  publishedAt?: string | null
}

export interface DigestDateInfo {
  dateKey: string
  timeZone: string
  displayLabel: string
  startOfDayUTC: string
  endOfDayUTC: string
}

/**
 * Get Kenya date info - calculates the current date in Kenya timezone
 * and returns the UTC range for that day
 */
function getKenyaDateRange(targetDate: Date = new Date()): {
  dateKey: string
  startOfDayUTC: Date
  endOfDayUTC: Date
} {
  // Convert to Kenya time by adding offset
  const kenyaTime = new Date(targetDate.getTime() + KENYA_UTC_OFFSET_HOURS * 60 * 60 * 1000)

  const year = kenyaTime.getUTCFullYear()
  const month = kenyaTime.getUTCMonth()
  const day = kenyaTime.getUTCDate()

  const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`

  // Start of Kenya day in UTC: midnight Kenya = 21:00 UTC previous day
  // We calculate: Kenya midnight = UTC midnight - 3 hours
  const startOfDayUTC = new Date(Date.UTC(year, month, day, 0, 0, 0, 0))
  startOfDayUTC.setUTCHours(startOfDayUTC.getUTCHours() - KENYA_UTC_OFFSET_HOURS)

  // End of Kenya day in UTC: 23:59:59 Kenya = 20:59:59 UTC same day
  const endOfDayUTC = new Date(Date.UTC(year, month, day, 23, 59, 59, 999))
  endOfDayUTC.setUTCHours(endOfDayUTC.getUTCHours() - KENYA_UTC_OFFSET_HOURS)

  return { dateKey, startOfDayUTC, endOfDayUTC }
}

export function getDigestDateInfo(
  targetDate: Date = new Date(),
  options?: { timeZone?: string; locale?: string },
): DigestDateInfo {
  const timeZone = options?.timeZone || DEFAULT_TIME_ZONE
  const locale = options?.locale || DEFAULT_LOCALE

  const { dateKey, startOfDayUTC, endOfDayUTC } = getKenyaDateRange(targetDate)

  const humanReadable = new Intl.DateTimeFormat(locale, {
    timeZone,
    dateStyle: 'full',
  }).format(targetDate)

  return {
    dateKey,
    timeZone,
    displayLabel: humanReadable,
    startOfDayUTC: startOfDayUTC.toISOString(),
    endOfDayUTC: endOfDayUTC.toISOString(),
  }
}

const resolveStringField = (value: unknown, fallback = ''): string => {
  if (!value) return fallback
  if (typeof value === 'string') return value
  if (typeof value === 'object' && value !== null) {
    const obj = value as Record<string, unknown>
    const maybeDefault = obj.value || obj.en
    if (typeof maybeDefault === 'string') return maybeDefault
  }
  return fallback
}

const resolveCategories = (post: BlogPost): string[] => {
  if (!Array.isArray(post.categories)) return []

  return post.categories
    .map((category) => {
      if (!category) return null
      if (typeof category === 'string') return category
      if (typeof category === 'object' && 'name' in category) {
        return resolveStringField(category.name, '')
      }
      return null
    })
    .filter((value): value is string => Boolean(value))
}

function resolveAbsoluteUrl(pathOrUrl?: string | null): string | undefined {
  if (!pathOrUrl) return undefined
  if (pathOrUrl.startsWith('http')) return pathOrUrl
  return `${SITE_URL}${pathOrUrl}`
}

function buildStoryFromPost(post: BlogPost): DigestStory {
  const slug = resolveStringField(post.slug, '')
  const title = resolveStringField(post.name, '')
  const excerpt = getPostExcerpt(post, { maxLength: 180 })
  const heroImageUrl = resolveAbsoluteUrl(getPostImageFromLayout(post.layout, 'card'))
  const categories = resolveCategories(post)

  return {
    postId: post.id,
    slug,
    url: `${SITE_URL}/news/${slug}`,
    title,
    excerpt,
    heroImageUrl,
    totalViews: post.views ?? null,
    viewsToday: post.views ?? 0,
    categories,
    publishedAt: post.createdAt || null,
  }
}

/**
 * Fetch top stories for the daily digest.
 *
 * Strategy:
 * 1. Get articles published TODAY (Kenya time) sorted by views
 * 2. If less than 5, supplement with most viewed articles from last 7 days
 *
 * This ensures we always have content to send, prioritizing fresh articles.
 */
export async function fetchDigestStories(
  payload: Payload,
  options?: { dateKey?: string; limit?: number },
): Promise<{ stories: DigestStory[]; dateInfo: DigestDateInfo }> {
  const now = new Date()
  const dateInfo = getDigestDateInfo(now)
  const limit = options?.limit || DEFAULT_LIMIT

  const { startOfDayUTC } = getKenyaDateRange(now)

  console.log(`📧 [Daily Digest] Fetching stories for ${dateInfo.dateKey}`)
  console.log(`📧 [Daily Digest] Kenya day started at UTC: ${startOfDayUTC.toISOString()}`)
  console.log(`📧 [Daily Digest] Current UTC time: ${now.toISOString()}`)

  try {
    // Step 1: Get today's articles sorted by views (most popular today)
    const todaysArticles = await payload.find({
      collection: 'blogPosts',
      where: {
        and: [
          { status: { equals: 'published' } },
          { isSponsored: { not_equals: true } },
          { createdAt: { greater_than_equal: startOfDayUTC.toISOString() } },
        ],
      },
      sort: '-views',
      limit: limit,
      depth: 1,
      overrideAccess: true,
    })

    console.log(`📧 [Daily Digest] Found ${todaysArticles.docs.length} articles published today`)

    const stories: DigestStory[] = todaysArticles.docs.map((post) => buildStoryFromPost(post))

    // Step 2: If we need more, get popular articles from the last 7 days
    if (stories.length < limit) {
      const existingIds = stories.map((s) => s.postId)
      const remaining = limit - stories.length
      const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)

      console.log(`📧 [Daily Digest] Need ${remaining} more stories, checking last 7 days`)

      const recentPopular = await payload.find({
        collection: 'blogPosts',
        where: {
          and: [
            { status: { equals: 'published' } },
            { isSponsored: { not_equals: true } },
            { createdAt: { greater_than_equal: sevenDaysAgo.toISOString() } },
            ...(existingIds.length > 0 ? [{ id: { not_in: existingIds } }] : []),
          ],
        },
        sort: '-views',
        limit: remaining,
        depth: 1,
        overrideAccess: true,
      })

      console.log(
        `📧 [Daily Digest] Found ${recentPopular.docs.length} popular articles from last 7 days`,
      )

      for (const post of recentPopular.docs) {
        stories.push(buildStoryFromPost(post))
      }
    }

    console.log(`📧 [Daily Digest] Final story count: ${stories.length}`)

    return { stories: stories.slice(0, limit), dateInfo }
  } catch (error) {
    console.error('📧 [Daily Digest] Error fetching stories:', error)
    return { stories: [], dateInfo }
  }
}

export function buildDigestSubject(dateInfo: DigestDateInfo, storyCount: number): string {
  return `🌍 Today's Top ${storyCount} Stories - ${dateInfo.displayLabel}`
}

export function buildDigestPreheader(stories: DigestStory[]): string {
  if (!stories.length) {
    return 'Daily news digest from Dawan Africa'
  }

  const headline = stories[0]?.title || ''
  const moreCount = Math.max(0, stories.length - 1)
  return moreCount > 0 ? `${headline} + ${moreCount} more stories` : headline
}
