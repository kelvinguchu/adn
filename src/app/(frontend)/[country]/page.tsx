import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import CountryPostsList from '@/components/countries/CountryPostsList'
import siteConfig from '@/app/shared-metadata'
import {
  collectUniqueCountryPosts,
  countryHomePageDescriptors,
  isCountryHomePageSlug,
  supportedCountrySlugs,
} from '@/lib/country-homepage-registry'

interface CountryPageProps {
  params: Promise<{
    country: string
  }>
}

export const revalidate = 300

export async function generateMetadata({ params }: CountryPageProps): Promise<Metadata> {
  const { country } = await params
  const slug = country.toLowerCase()
  if (!isCountryHomePageSlug(slug)) {
    return {
      title: 'Country Not Found',
      description: 'The requested country page could not be found.',
    }
  }

  const config = countryHomePageDescriptors[slug]

  const ogImageUrl = `${siteConfig.url}/logo.png`
  const pageTitle = `${config.countryName} News & Articles`
  const pageDescription = `Stay updated with in-depth coverage, breaking stories, and analysis focused on ${config.countryName}.`

  return {
    title: pageTitle,
    description: pageDescription,
    openGraph: {
      title: pageTitle,
      description: pageDescription,
      url: new URL(`/${slug}`, siteConfig.url).toString(),
      type: 'website',
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: `${config.countryName} - Dawan Africa`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: pageTitle,
      description: pageDescription,
      images: [ogImageUrl],
    },
    alternates: {
      canonical: new URL(`/${slug}`, siteConfig.url).toString(),
    },
  }
}

export default async function CountryPage({ params }: Readonly<CountryPageProps>) {
  const { country } = await params
  const slugCandidate = country.toLowerCase()

  if (!isCountryHomePageSlug(slugCandidate)) {
    notFound()
  }

  const slug = slugCandidate
  const config = countryHomePageDescriptors[slug]

  const data = await config.getData()
  const posts = collectUniqueCountryPosts(data)

  return (
    <main className="bg-gray-50 min-h-screen">
      <CountryPostsList countrySlug={slug} countryName={config.countryName} initialPosts={posts} />
    </main>
  )
}

export function generateStaticParams() {
  return supportedCountrySlugs.map((country) => ({ country }))
}
