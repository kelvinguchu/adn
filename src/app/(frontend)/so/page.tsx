import React from 'react'
import { HeroSection } from '@/components/home/HeroSection'
import { FeaturedPosts } from '@/components/home/FeaturedPosts'
import { CategorySection } from '@/components/home/CategorySection'
import { ManualAd } from '@/components/ads/ManualAds'

// TEMPORARILY DISABLED - Ads removed, may be restored later
// import { HomePageAdSection, HomePageBottomAdSection } from '@/components/home/HomePageAds'
import { Metadata } from 'next'
import siteConfig, { sharedMetadata } from '@/app/shared-metadata'
import { getSomaliaHomePageData } from '@/lib/somalia-homepage-actions'

export const metadata: Metadata = {
  ...sharedMetadata,
  title: 'Dawan Africa Somalia - Somali News and Stories',
  openGraph: {
    ...sharedMetadata.openGraph,
    title: 'Dawan Africa Somalia - Somali News and Stories',
    description:
      'Stay close to Somalia with the latest news, stories, and analysis from Mogadishu to Hargeisa. Trusted Somali coverage on politics, security, culture, and business.',
    type: 'website',
    url: `${siteConfig.url}/so`,
    siteName: 'Dawan Africa Somalia',
  },
  twitter: {
    ...sharedMetadata.twitter,
    title: 'Dawan Africa Somalia - Somali News and Stories',
    description:
      'Stay close to Somalia with the latest news, stories, and analysis from Mogadishu to Hargeisa. Trusted Somali coverage on politics, security, culture, and business.',
    site: '@dawanafrica',
  },
  alternates: {
    canonical: new URL('/so', siteConfig.url).toString(),
  },
}

export const revalidate = 300

export default async function SomaliaHomePage() {
  const {
    latestPost,
    heroPosts,
    trendingPosts,
    editorsPicks,
    recentNews,
    sponsoredPosts,
    categoriesWithPosts,
  } = await getSomaliaHomePageData()

  return (
    <div className="min-h-screen">
      <HeroSection latestPost={latestPost} recentPosts={heroPosts} />

      <FeaturedPosts
        trendingPosts={trendingPosts}
        editorsPicks={editorsPicks}
        recentNewsItems={recentNews}
        heroPosts={heroPosts}
        sponsoredPosts={sponsoredPosts}
      />

      <section className=" bg-gray-50">
        <div className="container mx-auto">
          <h2 className="text-3xl font-bold text-gray-900 mb-10 text-center">News Categories</h2>
          <CategorySection categoriesWithPosts={categoriesWithPosts} countryPathPrefix="/so" />
        </div>
      </section>
      <section className="bg-white py-8 sm:py-10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-center">
            <ManualAd variant="horizontal" />
          </div>
        </div>
      </section>
    </div>
  )
}
