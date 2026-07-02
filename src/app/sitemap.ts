import { MetadataRoute } from 'next'
import { getPayload } from 'payload'
import config from '@/payload.config'
import { siteConfig } from '@/app/shared-metadata'
import { isBuildSkippingDb } from '@/lib/build-flags'

const countrySlugs = ['so', 'ke', 'dj', 'et', 'er'] as const

const isBuildMode = isBuildSkippingDb

export const revalidate = 3600

async function getAllPosts() {
  if (isBuildMode) return []

  const payload = await getPayload({ config })
  const posts = await payload.find({
    collection: 'blogPosts',
    limit: 5000,
    where: {
      and: [{ status: { equals: 'published' } }, { isSponsored: { not_equals: true } }],
    },
  })
  return posts.docs
}

async function getAllCategories() {
  if (isBuildMode) return []

  const payload = await getPayload({ config })
  try {
    const categories = await payload.find({
      collection: 'blogCategories',
      limit: 100,
    })
    return categories.docs
  } catch (error) {
    console.error('Error fetching categories for sitemap:', error)
    return []
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = siteConfig.url

  const mainPages = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily' as const,
      priority: 1,
    },
    {
      url: `${baseUrl}/news`,
      lastModified: new Date(),
      changeFrequency: 'always' as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/blockchain`,
      lastModified: new Date(),
      changeFrequency: 'daily' as const,
      priority: 0.9,
    },
  ]

  const countryPages = countrySlugs.map((slug) => ({
    url: `${baseUrl}/${slug}`,
    lastModified: new Date(),
    changeFrequency: 'hourly' as const,
    priority: 0.95,
  }))

  const posts = await getAllPosts()
  const postPages = posts.map((post) => ({
    url: `${baseUrl}/news/${post.slug}`,
    lastModified: new Date(post.updatedAt),
    changeFrequency: 'always' as const,
    priority: 0.9,
  }))

  const categories = await getAllCategories()
  const filteredCategories = categories.filter(
    (category) => category.name.toLowerCase() !== 'blockchain' && category.slug !== 'blockchain',
  )
  const categoryPages = filteredCategories.map((category) => ({
    url: `${baseUrl}/categories/${category.slug}`,
    lastModified: new Date(),
    changeFrequency: 'daily' as const,
    priority: 0.8,
  }))

  const additionalPages = [
    {
      url: `${baseUrl}/videos`,
      lastModified: new Date(),
      changeFrequency: 'daily' as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/podcasts`,
      lastModified: new Date(),
      changeFrequency: 'daily' as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/privacy-policy`,
      lastModified: new Date(),
      changeFrequency: 'yearly' as const,
      priority: 0.3,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified: new Date(),
      changeFrequency: 'yearly' as const,
      priority: 0.3,
    },
  ]

  return [...mainPages, ...countryPages, ...postPages, ...categoryPages, ...additionalPages]
}
