import React from 'react'
import { HeroSection } from '@/components/home/HeroSection'
import { FeaturedPosts } from '@/components/home/FeaturedPosts'
import { CategorySection } from '@/components/home/CategorySection'
import { ManualAd } from '@/components/ads/ManualAds'

import { Metadata } from 'next'
import siteConfig, { sharedMetadata } from '@/app/shared-metadata'
import { getHomePageData } from '@/lib/homepage-actions'

export const metadata: Metadata = {
  ...sharedMetadata,
  title: "ADN TV News - Africa's Stories, Told Boldly",
  openGraph: {
    ...sharedMetadata.openGraph,
    title: "ADN TV News - Africa's Stories, Told Boldly",
    description:
      'Discover the latest news, stories, and insights from across Africa. Your trusted source for African perspectives on politics, culture, business, and more.',
    type: 'website',
    url: siteConfig.url,
    siteName: 'ADN TV News',
  },
  twitter: {
    ...sharedMetadata.twitter,
    title: "ADN TV News - Africa's Stories, Told Boldly",
    description:
      'Discover the latest news, stories, and insights from across Africa. Your trusted source for African perspectives on politics, culture, business, and more.',
    site: '@adntvnews',
  },
  alternates: {
    canonical: new URL('/', siteConfig.url).toString(),
  },
}

export const revalidate = 300

export default async function HomePage() {
  const {
    latestPost,
    heroPosts,
    trendingPosts,
    editorsPicks,
    recentNews,
    sponsoredPosts,
    categoriesWithPosts,
  } = await getHomePageData()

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
          <CategorySection categoriesWithPosts={categoriesWithPosts} />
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
