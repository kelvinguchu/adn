'use client'

import React, { useState } from 'react'
import { TrendingUp } from 'lucide-react'
import { BlogPost } from '@/payload-types'

import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'

import { TopPosts } from './featured-posts/TopPosts'
import { MainFeaturedPostDisplay } from './featured-posts/MainFeaturedPostDisplay'
import { GridPosts } from './featured-posts/GridPosts'
import { ListPosts } from './featured-posts/ListPosts'
import { ManualAd } from '@/components/ads/ManualAds'
import { SponsoredArticles } from './SponsoredArticles'

interface FeaturedPostsClientProps {
  trendingPosts: BlogPost[]
  editorsPicks: BlogPost[]
  recentNewsItems: BlogPost[]
  heroPosts: BlogPost[]
  sponsoredPosts: BlogPost[]
}

export const FeaturedPostsClient: React.FC<FeaturedPostsClientProps> = ({
  trendingPosts,
  editorsPicks,
  recentNewsItems,
  heroPosts,
  sponsoredPosts,
}) => {
  const [activeTab, setActiveTab] = useState('trending')

  const tabbedPosts = activeTab === 'trending' ? trendingPosts : editorsPicks

  // Ensure we have enough posts for all sections
  const topPostsData = tabbedPosts.slice(0, 3)

  const getMainFeaturedPost = () => {
    if (tabbedPosts.length > 3) {
      return tabbedPosts[3]
    }
    return tabbedPosts.length > 0 ? tabbedPosts[0] : null
  }
  const mainFeaturedPostData = getMainFeaturedPost()

  const gridPostsData = tabbedPosts.slice(4, 6)

  // If we don't have enough posts for grid, use some from recent news
  if (gridPostsData.length < 2 && recentNewsItems.length > 0) {
    const additionalPosts = recentNewsItems
      .filter(
        (post) =>
          !tabbedPosts.some((p) => p.id === post.id) &&
          !heroPosts.slice(0, 6).some((h) => h.id === post.id),
      )
      .slice(0, 2 - gridPostsData.length)
    gridPostsData.push(...additionalPosts)
  }

  // Get the IDs of posts used in HeroSection (1 featured + 5 sidebar = 6 total)
  const heroPostIds = new Set(heroPosts.slice(0, 6).map((post) => post.id))

  // Filter recent news to exclude hero posts and get latest articles
  const filteredRecentNews = recentNewsItems.filter((post) => !heroPostIds.has(post.id))

  return (
    <>
      <div className="mb-6 sm:mb-10">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-[#2aaac6]" strokeWidth={2.5} />
            <h2 className="font-sans text-xl sm:text-2xl font-bold text-gray-900">More Stories</h2>
          </div>
          <Tabs
            defaultValue="trending"
            value={activeTab}
            onValueChange={setActiveTab}
            className="w-full sm:w-auto"
          >
            <TabsList className="bg-gray-100/80 w-full rounded-full h-9">
              <TabsTrigger
                value="trending"
                className="flex-1 sm:flex-none text-xs sm:text-sm data-[state=active]:bg-white data-[state=active]:text-[#2aaac6] rounded-full h-7"
              >
                Trending
              </TabsTrigger>
              <TabsTrigger
                value="editors"
                className="flex-1 sm:flex-none text-xs sm:text-sm data-[state=active]:bg-white data-[state=active]:text-[#2aaac6] rounded-full h-7"
              >
                Editor&apos;s Picks
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>
      <TopPosts posts={topPostsData} />
      <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-12 mb-8 sm:mb-12 max-w-full">
        <MainFeaturedPostDisplay post={mainFeaturedPostData} />
        <GridPosts posts={gridPostsData} />
      </div>
      <div className="mb-8 sm:mb-12">
        <ManualAd variant="horizontal" />
      </div>{' '}
      <SponsoredArticles posts={sponsoredPosts} />
      <ListPosts posts={filteredRecentNews} />
    </>
  )
}
