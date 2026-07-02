import React from 'react'
import { HeroSection } from '@/components/home/HeroSection'
import { FeaturedPosts } from '@/components/home/FeaturedPosts'
import { CategorySection } from '@/components/home/CategorySection'
import { ManualAd } from '@/components/ads/ManualAds'

// TEMPORARILY DISABLED - Ads removed, may be restored later
// import { HomePageAdSection, HomePageBottomAdSection } from '@/components/home/HomePageAds'
import { Metadata } from 'next'
import siteConfig, { sharedMetadata } from '@/app/shared-metadata'
import { getEritreaHomePageData } from '@/lib/eritrea-homepage-actions'

export const metadata: Metadata = {
  ...sharedMetadata,
  title: 'Dawan Africa Eritrea - Eritrean News and Stories',
  openGraph: {
    ...sharedMetadata.openGraph,
    title: 'Dawan Africa Eritrea - Eritrean News and Stories',
    description:
      'Explore Eritrea with the latest updates from Asmara to Massawa. Comprehensive Eritrean news on politics, society, culture, and the Red Sea corridor.',
    type: 'website',
    url: `${siteConfig.url}/er`,
    siteName: 'Dawan Africa Eritrea',
  },
  twitter: {
    ...sharedMetadata.twitter,
    title: 'Dawan Africa Eritrea - Eritrean News and Stories',
    description:
      'Explore Eritrea with the latest updates from Asmara to Massawa. Comprehensive Eritrean news on politics, society, culture, and the Red Sea corridor.',
    site: '@dawanafrica',
  },
  alternates: {
    canonical: new URL('/er', siteConfig.url).toString(),
  },
}

export const revalidate = 300

export default async function EritreaHomePage() {
  const {
    latestPost,
    heroPosts,
    trendingPosts,
    editorsPicks,
    recentNews,
    sponsoredPosts,
    categoriesWithPosts,
  } = await getEritreaHomePageData()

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
          <CategorySection categoriesWithPosts={categoriesWithPosts} countryPathPrefix="/er" />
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
