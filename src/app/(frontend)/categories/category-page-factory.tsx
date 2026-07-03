import type { Metadata } from 'next'
import { unstable_cache } from 'next/cache'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'

import { CategoryPostsList } from '@/components/categories/CategoryPostsList'
import { FootballLeagueButtons } from '@/components/categories/FootballLeagueButtons'
import CountryPostsList from '@/components/countries/CountryPostsList'
import configPromise from '@/payload.config'
import siteConfig from '@/app/shared-metadata'
import type { BlogCategory, BlogPost } from '@/payload-types'
import { isBuildSkippingDb } from '@/lib/build-flags'

const CATEGORY_CACHE_TTL_SECONDS = 300

const fetchCategory = async (slug: string): Promise<BlogCategory | null> => {
  if (isBuildSkippingDb) {
    return null
  }

  try {
    const payload = await getPayload({ config: configPromise })

    const result = await payload.find({
      collection: 'blogCategories',
      where: {
        slug: {
          equals: slug,
        },
      },
      limit: 1,
    })

    return result.docs?.[0] || null
  } catch (error) {
    console.error('Error fetching category:', error)
    return null
  }
}

const getCategoryCached = unstable_cache(fetchCategory, ['blog-category-by-slug'], {
  revalidate: CATEGORY_CACHE_TTL_SECONDS,
})

export interface CategoryPageProps {
  params: Promise<{
    slug: string
  }>
}

async function getCategory(slug: string): Promise<BlogCategory | null> {
  return getCategoryCached(slug)
}

interface CountryCategoryConfig {
  countryCode: string
  countryName: string
  getPosts: (category: BlogCategory) => Promise<BlogPost[]>
}

interface CategoryPageFactoryOptions {
  countryConfig?: CountryCategoryConfig
}

const buildCanonicalPath = (countryCode: string | undefined, slug: string) => {
  if (!countryCode) {
    return `/categories/${slug}`
  }

  const trimmed = countryCode.trim()
  const withoutLeadingSlashes = trimmed.replace(/^\/+/, '')
  const normalizedCode = withoutLeadingSlashes.replace(/\/+$/, '')
  return `/${normalizedCode}/categories/${slug}`
}

export function createCategoryPage({ countryConfig }: CategoryPageFactoryOptions = {}) {
  async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
    const { slug } = await params
    const category = await getCategory(slug)

    if (!category) {
      return {
        title: 'Category Not Found',
        description: 'The requested category could not be found.',
      }
    }

    const ogImageUrl = `${siteConfig.url}/logo.png`
    const canonical = buildCanonicalPath(countryConfig?.countryCode, category.slug)

    const baseTitle = `${category.name} - News & Articles`
    const baseDescription = `Discover the latest news and articles in ${category.name}. Stay updated with comprehensive coverage and insights.`

    const title = countryConfig ? `${countryConfig.countryName} ${baseTitle}` : baseTitle

    const description = countryConfig
      ? `Discover the latest ${countryConfig.countryName} news and articles in ${category.name}. Stay updated with comprehensive coverage and insights.`
      : baseDescription

    return {
      title,
      description,
      openGraph: {
        title,
        description,
        url: new URL(canonical, siteConfig.url).toString(),
        type: 'website',
        images: [
          {
            url: ogImageUrl,
            width: 1200,
            height: 630,
            alt: `${category.name} - ADN TV News`,
          },
        ],
      },
      twitter: {
        card: 'summary_large_image',
        title,
        description,
        images: [ogImageUrl],
      },
      alternates: {
        canonical: new URL(canonical, siteConfig.url).toString(),
      },
    }
  }

  async function CategoryPage({ params }: Readonly<CategoryPageProps>) {
    const { slug } = await params
    const category = await getCategory(slug)

    if (!category) {
      notFound()
    }

    const isSportsCategory = category.slug === 'sports' || category.name.toLowerCase() === 'sports'

    if (!countryConfig) {
      return (
        <main className="bg-[#f4f4f7] min-h-screen">
          {isSportsCategory && <FootballLeagueButtons />}
          <CategoryPostsList categorySlug={category.slug} categoryName={category.name} />
        </main>
      )
    }

    const posts = await countryConfig.getPosts(category)

    const categoryNameLower = category.name.toLowerCase()
    const headingTitle = categoryNameLower.includes('news')
      ? `${countryConfig.countryName} ${category.name}`
      : `${countryConfig.countryName} ${category.name} News`
    const headingSubtitle = `Latest ${category.name.toLowerCase()} stories from ${countryConfig.countryName}.`
    const searchPlaceholder = `Search ${category.name.toLowerCase()} in ${countryConfig.countryName.toLowerCase()}...`
    const derivedCountrySlug = `${countryConfig.countryCode}-${category.slug}`

    return (
      <main className="bg-[#f4f4f7] min-h-screen">
        {isSportsCategory && <FootballLeagueButtons />}
        <CountryPostsList
          countrySlug={derivedCountrySlug}
          countryName={countryConfig.countryName}
          initialPosts={posts}
          headingTitle={headingTitle}
          headingSubtitle={headingSubtitle}
          searchPlaceholder={searchPlaceholder}
        />
      </main>
    )
  }

  return { generateMetadata, CategoryPage }
}
