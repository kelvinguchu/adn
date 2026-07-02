'use server'

import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

import config from '@/payload.config'
import { BlogPost } from '@/payload-types'
import { isBuildSkippingDb } from '@/lib/build-flags'

const POST_CACHE_TTL_SECONDS = 300
const NOT_FOUND_ERROR_MESSAGE = 'BLOG_POST_NOT_FOUND'

const fetchPostBySlug = async (slug: string): Promise<BlogPost> => {
  if (isBuildSkippingDb) {
    throw new Error(NOT_FOUND_ERROR_MESSAGE)
  }

  const payload = await getPayload({ config })

  const response = await payload.find({
    collection: 'blogPosts',
    where: {
      slug: {
        equals: slug,
      },
      status: {
        equals: 'published',
      },
    },
    limit: 1,
    depth: 2,
    pagination: false,
    select: {
      id: true,
      slug: true,
      name: true,
      layout: {
        richtext: {
          content: true,
          id: true,
          blockName: true,
        },
        cover: {
          heading: true,
          subheading: true,
          image: true,
          id: true,
          blockName: true,
        },
        image: {
          image: true,
          id: true,
          blockName: true,
        },
        video: true,
        pdf: true,
        embed: true,
      },
      audioUrl: true,
      status: true,
      publishedAt: true,
      createdAt: true,
      updatedAt: true,
      categories: true,
      countryTags: true,
      useManualReporter: true,
      manualReporter: {
        name: true,
        useCustomRole: true,
        role: true,
        customRole: true,
      },
      author: true,
      likes: true,
      favoritesCount: true,
      views: true,
      isEditorsPick: true,
      featuredinhomepage: true,
      isSponsored: true,
      sponsorName: true,
      sponsorUrl: true,
      sponsorActive: true,
      sponsorEndDate: true,
    },
  })
  const post = response.docs[0]

  if (!post) {
    throw new Error(NOT_FOUND_ERROR_MESSAGE)
  }

  return post
}

const fetchPostMetadataBySlug = async (slug: string): Promise<BlogPost> => {
  if (isBuildSkippingDb) {
    throw new Error(NOT_FOUND_ERROR_MESSAGE)
  }

  const payload = await getPayload({ config })

  const response = await payload.find({
    collection: 'blogPosts',
    where: {
      slug: {
        equals: slug,
      },
      status: {
        equals: 'published',
      },
    },
    limit: 1,
    depth: 1,
    pagination: false,
    select: {
      id: true,
      slug: true,
      name: true,
      layout: true,
      publishedAt: true,
      createdAt: true,
      updatedAt: true,
    },
  })
  const post = response.docs[0]

  if (!post) {
    throw new Error(NOT_FOUND_ERROR_MESSAGE)
  }

  return post
}

const fetchRelatedPosts = async (
  categoryIds: string[],
  currentPostId: string,
): Promise<BlogPost[]> => {
  if (!categoryIds || categoryIds.length === 0) return []
  if (isBuildSkippingDb) return []

  const payload = await getPayload({ config })

  try {
    const response = await payload.find({
      collection: 'blogPosts',
      where: {
        and: [
          {
            categories: {
              in: categoryIds,
            },
          },
          {
            id: {
              not_equals: currentPostId,
            },
          },
          {
            status: { equals: 'published' },
          },
          {
            isSponsored: { not_equals: true },
          },
        ],
      },
      limit: 8,
      sort: '-createdAt',
      depth: 1,
      pagination: false,
      select: {
        id: true,
        name: true,
        slug: true,
        createdAt: true,
        layout: {
          cover: {
            image: true,
            subheading: true,
          },
          image: {
            image: true,
          },
        },
        categories: true,
      },
    })
    return response.docs
  } catch (error) {
    console.error('Error fetching related posts:', error)
    return []
  }
}

const getPostBySlugCached = unstable_cache(fetchPostBySlug, ['blog-post-by-slug'], {
  revalidate: POST_CACHE_TTL_SECONDS,
})

const getPostMetadataBySlugCached = unstable_cache(
  fetchPostMetadataBySlug,
  ['blog-post-metadata'],
  {
    revalidate: POST_CACHE_TTL_SECONDS,
  },
)

const getRelatedPostsCached = unstable_cache(fetchRelatedPosts, ['blog-related-posts'], {
  revalidate: POST_CACHE_TTL_SECONDS,
})

export async function getPostBySlug(slug: string): Promise<BlogPost | null> {
  try {
    return await getPostBySlugCached(slug)
  } catch (error) {
    if (error instanceof Error && error.message === NOT_FOUND_ERROR_MESSAGE) {
      return null
    }

    console.error('Error retrieving post by slug:', error)
    return null
  }
}

export async function getRelatedPosts(
  categoryIds: string[],
  currentPostId: string,
): Promise<BlogPost[]> {
  if (!categoryIds || categoryIds.length === 0) {
    return []
  }

  const normalizedCategoryIds = [...new Set(categoryIds)].sort((a, b) => a.localeCompare(b))
  return getRelatedPostsCached(normalizedCategoryIds, currentPostId)
}

export async function getPostMetadataBySlug(slug: string): Promise<BlogPost | null> {
  try {
    return await getPostMetadataBySlugCached(slug)
  } catch (error) {
    if (error instanceof Error && error.message === NOT_FOUND_ERROR_MESSAGE) {
      return null
    }

    console.error('Error retrieving post metadata by slug:', error)
    return null
  }
}

const fetchSponsoredRelatedPosts = async (currentPostId: string): Promise<BlogPost[]> => {
  if (isBuildSkippingDb) {
    return []
  }

  const payload = await getPayload({ config })

  try {
    const response = await payload.find({
      collection: 'blogPosts',
      where: {
        and: [
          { isSponsored: { equals: true } },
          { sponsorActive: { equals: true } },
          { status: { equals: 'published' } },
          { sponsorEndDate: { greater_than: new Date().toISOString() } },
          { id: { not_equals: currentPostId } },
        ],
      },
      limit: 8,
      sort: '-createdAt',
      depth: 1,
      pagination: false,
      select: {
        id: true,
        name: true,
        slug: true,
        createdAt: true,
        isSponsored: true,
        sponsorName: true,
        sponsorUrl: true,
        layout: {
          cover: {
            image: true,
            subheading: true,
          },
          image: {
            image: true,
          },
        },
        categories: true,
      },
    })
    return response.docs
  } catch (error) {
    console.error('Error fetching sponsored related posts:', error)
    return []
  }
}

const getSponsoredRelatedPostsCached = unstable_cache(
  fetchSponsoredRelatedPosts,
  ['blog-sponsored-related-posts'],
  { revalidate: POST_CACHE_TTL_SECONDS },
)

export async function getSponsoredRelatedPosts(currentPostId: string): Promise<BlogPost[]> {
  return getSponsoredRelatedPostsCached(currentPostId)
}
