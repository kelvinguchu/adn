import React from 'react'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import type { BlogPost } from '@/payload-types'

import { Article } from '@/components/news/Article'
import siteConfig, { sharedMetadata } from '@/app/shared-metadata'
import {
  getPostBySlug,
  getPostMetadataBySlug,
  getRelatedPosts,
  getSponsoredRelatedPosts,
} from '@/lib/blog-actions'
import { getPayload } from 'payload'
import config from '@/payload.config'
import {
  getPostArticleBody,
  getPostAuthorName,
  getPostExcerpt,
  getPostImageFromLayout,
} from '@/utils/postUtils'
import { resolveCrawlerImageUrlWithFallback } from '@/utils/crawlerImage'
import ScrollToTopOnNavigate from './ScrollToTopOnNavigate'
import {
  resolveCountryDescriptorFromTags,
  buildCountryContext,
  dedupeCountryPosts,
} from '@/lib/country-homepage-registry'
import { getRecentCountryPosts } from '@/lib/country-homepage-actions'

type PageParams = Promise<{ slug: string }>

type PageProps = {
  params: PageParams
}

export const revalidate = 600

function resolveArticleImageUrl(imageUrl: string | null): string {
  return resolveCrawlerImageUrlWithFallback(imageUrl, siteConfig.url, '/logo.png')
}

function resolveArticlePublicationDate(post: BlogPost): string {
  return (post as BlogPost & { publishedAt?: string | null }).publishedAt || post.createdAt
}

function generateNewsArticleSchema(post: BlogPost, excerpt: string, imageUrl: string) {
  const authorName = getPostAuthorName(post)
  const articleBody = getPostArticleBody(post)
  const categories =
    post.categories
      ?.map((cat) => (typeof cat === 'string' ? null : cat.name))
      .filter((name): name is string => name !== null) || []

  return {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: post.name,
    description: excerpt || siteConfig.description,
    image: [imageUrl],
    datePublished: resolveArticlePublicationDate(post),
    dateModified: post.updatedAt,
    author: {
      '@type': 'Person',
      name: authorName,
      url: `${siteConfig.url}/news?reporter=${encodeURIComponent(authorName)}`,
    },
    publisher: {
      '@type': 'Organization',
      name: siteConfig.name,
      logo: {
        '@type': 'ImageObject',
        url: `${siteConfig.url}/logo.png`,
        width: 144,
        height: 144,
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `${siteConfig.url}/news/${post.slug}`,
    },
    url: `${siteConfig.url}/news/${post.slug}`,
    articleSection: categories[0] || 'News',
    keywords: categories.join(', '),
    inLanguage: 'en',
    isAccessibleForFree: true,
    ...(articleBody ? { articleBody } : {}),
  }
}

function generateBreadcrumbSchema(post: BlogPost) {
  const category = post.categories?.[0]
  const categoryName = typeof category === 'string' ? null : category?.name
  const categorySlug = typeof category === 'string' ? null : category?.slug

  const baseItems = [
    {
      '@type': 'ListItem',
      position: 1,
      name: 'Home',
      item: siteConfig.url,
    },
    {
      '@type': 'ListItem',
      position: 2,
      name: 'News',
      item: `${siteConfig.url}/news`,
    },
  ]

  const categoryItems =
    categoryName && categorySlug
      ? [
          {
            '@type': 'ListItem',
            position: 3,
            name: categoryName,
            item: `${siteConfig.url}/categories/${categorySlug}`,
          },
          {
            '@type': 'ListItem',
            position: 4,
            name: post.name,
            item: `${siteConfig.url}/news/${post.slug}`,
          },
        ]
      : [
          {
            '@type': 'ListItem',
            position: 3,
            name: post.name,
            item: `${siteConfig.url}/news/${post.slug}`,
          },
        ]

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [...baseItems, ...categoryItems],
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const post = await getPostMetadataBySlug(slug)

  if (!post) {
    return {
      ...sharedMetadata,
      title: 'Article Not Found | Dawan Africa',
    }
  }

  const excerpt = getPostExcerpt(post)
  const coverImageUrl = getPostImageFromLayout(post.layout)
  const ogImageUrl = resolveArticleImageUrl(coverImageUrl)

  return {
    ...sharedMetadata,
    title: `${post.name} | Dawan Africa`,
    description:
      excerpt ||
      'Read this insightful article on Dawan Africa, your trusted source for African news and perspectives.',
    openGraph: {
      ...sharedMetadata.openGraph,
      title: post.name,
      description:
        excerpt ||
        'Read this insightful article on Dawan Africa, your trusted source for African news and perspectives.',
      url: new URL(`/news/${slug}`, siteConfig.url).toString(),
      type: 'article',
      publishedTime: resolveArticlePublicationDate(post),
      modifiedTime: post.updatedAt,
      authors: [siteConfig.url],
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: post.name,
        },
      ],
    },
    twitter: {
      ...sharedMetadata.twitter,
      title: post.name,
      description:
        excerpt ||
        'Read this insightful article on Dawan Africa, your trusted source for African news and perspectives.',
      images: [ogImageUrl],
    },
    alternates: {
      canonical: new URL(`/news/${slug}`, siteConfig.url).toString(),
    },
  }
}

export default async function Page({ params }: Readonly<PageProps>) {
  const { slug } = await params
  const post = await getPostBySlug(slug)

  if (!post) {
    notFound()
  }

  const isSponsored = (post as { isSponsored?: boolean }).isSponsored

  // Parallelize data fetching for better performance
  const categoryIds = (post.categories ?? [])
    .map((cat) => (typeof cat === 'string' ? cat : cat?.id))
    .filter((id): id is string => id != null)

  const countryTags = Array.isArray(post.countryTags) ? (post.countryTags as string[]) : []
  const descriptor = resolveCountryDescriptorFromTags(countryTags)
  const countryContext = descriptor ? buildCountryContext(descriptor) : null

  // For sponsored articles, fetch other sponsored articles as related posts
  if (isSponsored) {
    const sponsoredRelated = await getSponsoredRelatedPosts(post.id)

    return (
      <main className="bg-gray-50 min-h-screen">
        <ScrollToTopOnNavigate />
        <Article
          post={post}
          relatedPosts={sponsoredRelated}
          recentPosts={sponsoredRelated.slice(0, 4)}
          countryContext={countryContext}
        />
      </main>
    )
  }

  // Fetch related posts and country posts in parallel
  const [relatedPosts, countryPosts] = await Promise.all([
    categoryIds.length > 0 ? getRelatedPosts(categoryIds, post.id) : Promise.resolve([]),
    descriptor
      ? getRecentCountryPosts(descriptor.countryName).catch(() => [])
      : Promise.resolve([]),
  ])

  // Process recent posts
  let recentPosts = dedupeCountryPosts(countryPosts, { excludePostId: post.id }).slice(0, 4)

  // Only fetch fallback if needed
  if (recentPosts.length < 4) {
    const payloadClient = await getPayload({ config })
    const fallbackResponse = await payloadClient.find({
      collection: 'blogPosts',
      where: {
        and: [
          { status: { equals: 'published' } },
          { id: { not_equals: post.id } },
          { isSponsored: { not_equals: true } },
        ],
      },
      limit: 6,
      sort: '-createdAt',
      depth: 1,
    })

    const fallbackPosts = dedupeCountryPosts(fallbackResponse.docs, { excludePostId: post.id })
    recentPosts = dedupeCountryPosts([...recentPosts, ...fallbackPosts], {
      excludePostId: post.id,
    }).slice(0, 4)
  }

  const excerpt = getPostExcerpt(post)
  const coverImageUrl = getPostImageFromLayout(post.layout)
  const imageUrl = resolveArticleImageUrl(coverImageUrl)
  const newsArticleSchema = generateNewsArticleSchema(post, excerpt, imageUrl)
  const breadcrumbSchema = generateBreadcrumbSchema(post)

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(newsArticleSchema).replaceAll('<', String.raw`\u003c`),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbSchema).replaceAll('<', String.raw`\u003c`),
        }}
      />
      <main className="bg-gray-50 min-h-screen">
        <ScrollToTopOnNavigate />
        <Article
          post={post}
          relatedPosts={relatedPosts}
          recentPosts={recentPosts}
          countryContext={countryContext}
        />
      </main>
    </>
  )
}
