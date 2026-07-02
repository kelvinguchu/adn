'use server'

import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'
import type { Where } from 'payload'
import configPromise from '@/payload.config'
import type { BlogPost } from '@/payload-types'
import { isBuildSkippingDb } from '@/lib/build-flags'

const POSTS_PER_PAGE = 32
const NEWS_LIST_CACHE_TTL_SECONDS = 60 // Short TTL for list pages

export interface FetchNewsListOptions {
  page?: number
  searchTerm?: string
  sortBy?: string
  reporterName?: string
}

export interface FetchNewsListResult {
  docs: BlogPost[]
  totalPages: number
  page: number
  totalDocs: number
  hasNextPage: boolean
  hasPrevPage: boolean
}

async function fetchNewsListInternal(
  page: number,
  searchTerm: string,
  sortBy: string,
  reporterName: string,
): Promise<FetchNewsListResult> {
  if (isBuildSkippingDb) {
    return {
      docs: [],
      totalPages: 1,
      page: 1,
      totalDocs: 0,
      hasNextPage: false,
      hasPrevPage: false,
    }
  }

  try {
    const payload = await getPayload({ config: configPromise })

    const where: Where = {
      and: [{ status: { equals: 'published' } }, { isSponsored: { not_equals: true } }],
    }

    const trimmedReporter = reporterName.trim()
    const trimmedSearch = searchTerm.trim()

    if (trimmedReporter) {
      const reporterFilter: Where = {
        or: [
          {
            'manualReporter.name': { like: trimmedReporter },
          },
          {
            'author.name': { like: trimmedReporter },
          },
        ],
      }

      if (trimmedSearch) {
        where.and = [reporterFilter, { name: { like: trimmedSearch } }]
      } else {
        Object.assign(where, reporterFilter)
      }
    } else if (trimmedSearch) {
      where.name = { like: trimmedSearch }
    }

    const result = await payload.find({
      collection: 'blogPosts',
      where,
      limit: POSTS_PER_PAGE,
      page,
      sort: sortBy,
      depth: 1,
    })

    return {
      docs: result.docs,
      totalPages: result.totalPages ?? 1,
      page: result.page ?? page,
      totalDocs: result.totalDocs ?? 0,
      hasNextPage: result.hasNextPage ?? false,
      hasPrevPage: result.hasPrevPage ?? false,
    }
  } catch (error) {
    console.error('Error fetching blog posts:', error)
    return {
      docs: [],
      totalPages: 1,
      page: 1,
      totalDocs: 0,
      hasNextPage: false,
      hasPrevPage: false,
    }
  }
}

// Cached version for default list views (no search/filter)
const fetchNewsListCached = unstable_cache(fetchNewsListInternal, ['news-list'], {
  revalidate: NEWS_LIST_CACHE_TTL_SECONDS,
})

export async function fetchNewsList({
  page = 1,
  searchTerm = '',
  sortBy = '-createdAt',
  reporterName = '',
}: FetchNewsListOptions): Promise<FetchNewsListResult> {
  // Skip cache for search/filter queries (they're too variable)
  if (searchTerm.trim() || reporterName.trim()) {
    return fetchNewsListInternal(page, searchTerm, sortBy, reporterName)
  }

  // Use cache for default paginated views
  return fetchNewsListCached(page, searchTerm, sortBy, reporterName)
}
