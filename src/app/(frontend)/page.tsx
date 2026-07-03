import React from 'react'
import { HeroSection } from '@/components/home/HeroSection'
import { FeaturedPosts } from '@/components/home/FeaturedPosts'
import { CategorySection } from '@/components/home/CategorySection'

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

      <section className="bg-[#f4f4f7] py-10 sm:py-14">
        <div className="container mx-auto px-4">
          <div className="mb-5 flex items-center gap-3">
            <span className="h-7 w-1.5 bg-[#fd5202]" />
            <h2 className="font-display text-xl font-extrabold uppercase tracking-tight text-[#1a166b] sm:text-2xl">
              Categories
            </h2>
          </div>
          <CategorySection categoriesWithPosts={categoriesWithPosts} />
        </div>
      </section>
    </div>
  )
}
