import React from 'react'
import { BlogPost } from '@/payload-types'

import { Card, CardContent } from '@/components/ui/card'

import { HeroSectionClient } from './HeroSectionClient'
import { FeaturedPostCard } from './FeaturedPostCard'
import { RecentNewsList } from './RecentNewsList'
import { MoreNewsList } from './MoreNewsList'
import { ManualAd } from '@/components/ads/ManualAds'
import { PremierAd } from '@/components/ads/PremierAds'

import { getPostImageFromLayout, getPostExcerpt } from '@/utils/postUtils'

interface HeroSectionProps {
  latestPost: BlogPost | null
  recentPosts: BlogPost[]
}

export const HeroSection: React.FC<HeroSectionProps> = ({ latestPost, recentPosts }) => {
  if (!latestPost && recentPosts.length === 0) {
    return (
      <section className="py-4">
        <div className="container mx-auto px-4">
          <Card>
            <CardContent className="p-6">
              <p className="text-gray-500 font-sans">No recent news available.</p>
            </CardContent>
          </Card>
        </div>
      </section>
    )
  }

  if (!latestPost) {
    return (
      <section className="py-4">
        <div className="container mx-auto px-4">
          <Card>
            <CardContent className="p-6">
              <p className="text-gray-500 font-sans">No featured news available at the moment.</p>
            </CardContent>
          </Card>
        </div>
      </section>
    )
  }

  const featuredImage = getPostImageFromLayout(latestPost.layout)
  const excerpt = getPostExcerpt(latestPost)

  const sidebarPosts = recentPosts.filter((post) => post.id !== latestPost.id).slice(0, 5)

  // Additional posts for "Trending Now" section at the bottom (6 for balanced mobile grid: 2 cols x 3 rows)
  const moreNewsPosts = recentPosts.filter((post) => post.id !== latestPost.id).slice(5, 11)

  const POSTS_TO_SHOW = 5

  return (
    <section className="bg-gradient-to-b from-slate-100 to-white py-4 sm:py-6 font-sans">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 gap-4 md:gap-6 md:grid-cols-3">
          <div className="md:col-span-2">
            <Card className="group h-full overflow-hidden border-0 shadow-md sm:shadow-xl transition-all hover:shadow-2xl py-0">
              <HeroSectionClient recentPosts={recentPosts}>
                <FeaturedPostCard
                  latestPost={latestPost}
                  featuredImage={featuredImage}
                  excerpt={excerpt}
                />
              </HeroSectionClient>
            </Card>
          </div>

          <div className="md:col-span-1">
            <RecentNewsList posts={sidebarPosts} postsToShow={POSTS_TO_SHOW} />
          </div>
        </div>

        <div className="mt-4 md:mt-6">
          <PremierAd />
        </div>

        {/* More News Section - Bottom Row */}
        {moreNewsPosts.length > 0 && (
          <div className="mt-4 md:mt-6">
            <MoreNewsList posts={moreNewsPosts} />
            <div className="mt-4">
              <ManualAd variant="banner" />
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
