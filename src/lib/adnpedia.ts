import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

import config from '@/payload.config'
import type { BlogPost, AdnpediaEntry, Media } from '@/payload-types'

const COLLECTION = 'adnpediaEntries' as const
const CACHE_TTL_SECONDS = 300

export interface EntryFetchOptions {
  draft?: boolean
  depth?: number
}

export interface AdnpediaEntryWithRelations extends AdnpediaEntry {
  primaryImage?: Media | string | null
  relatedContent?: {
    blogPosts?: (BlogPost | string)[] | null
    relatedEntries?: (AdnpediaEntry | string)[] | null
  }
}

const fetchEntryBySlug = async (
  slug: string,
  options?: EntryFetchOptions,
): Promise<AdnpediaEntryWithRelations> => {
  const payload = await getPayload({ config })

  const response = await payload.find({
    collection: COLLECTION,
    where: {
      slug: {
        equals: slug,
      },
    },
    limit: 1,
    draft: options?.draft,
    overrideAccess: options?.draft ?? false,
    depth: options?.depth ?? 2,
    pagination: false,
  })

  const entry = response.docs[0]

  if (!entry) {
    throw new Error('ADNPEDIA_ENTRY_NOT_FOUND')
  }

  return entry as AdnpediaEntryWithRelations
}

const fetchEntryMetadataBySlug = async (
  slug: string,
): Promise<
  Pick<
    AdnpediaEntry,
    'id' | 'name' | 'entryType' | 'slug' | 'primaryImage' | 'publishedDate' | 'profileFacts'
  >
> => {
  const payload = await getPayload({ config })

  const response = await payload.find({
    collection: COLLECTION,
    where: {
      slug: {
        equals: slug,
      },
    },
    limit: 1,
    depth: 1,
    pagination: false,
    select: {
      id: true,
      name: true,
      slug: true,
      entryType: true,
      primaryImage: true,
      publishedDate: true,
      profileFacts: true,
    },
  })

  const entry = response.docs[0]

  if (!entry) {
    throw new Error('ADNPEDIA_ENTRY_NOT_FOUND')
  }

  return entry
}

const getEntryBySlugCached = unstable_cache(fetchEntryBySlug, ['adnpedia-entry-by-slug'], {
  revalidate: CACHE_TTL_SECONDS,
})

const getEntryMetadataBySlugCached = unstable_cache(
  fetchEntryMetadataBySlug,
  ['adnpedia-entry-metadata-by-slug'],
  {
    revalidate: CACHE_TTL_SECONDS,
  },
)

export const getAdnpediaEntry = async (
  slug: string,
  options?: EntryFetchOptions,
): Promise<AdnpediaEntryWithRelations | null> => {
  try {
    if (options?.draft) {
      return await fetchEntryBySlug(slug, options)
    }

    return await getEntryBySlugCached(slug, options)
  } catch (error) {
    if (error instanceof Error && error.message === 'ADNPEDIA_ENTRY_NOT_FOUND') {
      return null
    }

    console.error('Failed to fetch ADNpedia entry:', error)
    return null
  }
}

export const getAdnpediaEntryMetadata = async (
  slug: string,
): Promise<Pick<
  AdnpediaEntry,
  'id' | 'name' | 'entryType' | 'slug' | 'primaryImage' | 'publishedDate' | 'profileFacts'
> | null> => {
  try {
    return await getEntryMetadataBySlugCached(slug)
  } catch (error) {
    if (error instanceof Error && error.message === 'ADNPEDIA_ENTRY_NOT_FOUND') {
      return null
    }

    console.error('Failed to fetch ADNpedia metadata:', error)
    return null
  }
}

export const buildEntryPreviewUrl = (
  entry: Pick<AdnpediaEntry, 'slug'>,
  anchor?: string,
): string => {
  const base = `/adnpedia/${entry.slug}`
  return anchor ? `${base}#${anchor}` : base
}

export const resolveEntryAnchor = (heading: string, fallback: string): string => {
  const normalised = heading
    .toLowerCase()
    .trim()
    .replaceAll(/[^a-z0-9\s-]/g, '')
    .replaceAll(/\s+/g, '-')

  return normalised || fallback
}
