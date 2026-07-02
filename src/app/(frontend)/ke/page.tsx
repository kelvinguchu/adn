import React from 'react'
import { HeroSection } from '@/components/home/HeroSection'
import { FeaturedPosts } from '@/components/home/FeaturedPosts'
import { CategorySection } from '@/components/home/CategorySection'
// TEMPORARILY DISABLED - Ads removed, may be restored later
// import { HomePageAdSection, HomePageBottomAdSection } from '@/components/home/HomePageAds'
import { Metadata } from 'next'
import siteConfig, { sharedMetadata } from '@/app/shared-metadata'
import { getKenyaHomePageData } from '@/lib/kenya-homepage-actions'
import { ManualAd } from '@/components/ads/ManualAds'

export const metadata: Metadata = {
  ...sharedMetadata,
  title: 'Dawan Africa Kenya - Kenyan News and Stories',
  openGraph: {
    ...sharedMetadata.openGraph,
    title: 'Dawan Africa Kenya - Kenyan News and Stories',
    description:
      'Discover the latest news, stories, and insights from Kenya. Your trusted source for Kenyan perspectives on politics, culture, business, and more.',
    type: 'website',
    url: `${siteConfig.url}/ke`,
    siteName: 'Dawan Africa Kenya',
  },
  twitter: {
    ...sharedMetadata.twitter,
    title: 'Dawan Africa Kenya - Kenyan News and Stories',
    description:
      'Discover the latest news, stories, and insights from Kenya. Your trusted source for Kenyan perspectives on politics, culture, business, and more.',
    site: '@dawanafrica',
  },
  alternates: {
    canonical: new URL('/ke', siteConfig.url).toString(),
  },
}

export const revalidate = 300

export default async function KenyaHomePage() {
  const {
    latestPost,
    heroPosts,
    trendingPosts,
    editorsPicks,
    recentNews,
    sponsoredPosts,
    categoriesWithPosts,
  } = await getKenyaHomePageData()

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
          <CategorySection categoriesWithPosts={categoriesWithPosts} countryPathPrefix="/ke" />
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
