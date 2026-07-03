import React from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { BlogPost } from '@/payload-types'

import { Button } from '@/components/ui/button'
import { LatestGrid } from './LatestGrid'
import { IndexList } from './IndexList'
import { SponsoredArticles } from './SponsoredArticles'

interface FeaturedPostsProps {
  trendingPosts: BlogPost[]
  editorsPicks: BlogPost[]
  recentNewsItems: BlogPost[]
  heroPosts: BlogPost[]
  sponsoredPosts: BlogPost[]
}

export const FeaturedPosts: React.FC<FeaturedPostsProps> = ({
  trendingPosts,
  editorsPicks,
  recentNewsItems,
  heroPosts,
  sponsoredPosts,
}) => {
  if (trendingPosts.length === 0 && editorsPicks.length === 0 && recentNewsItems.length === 0) {
    return null
  }

  // exclude the stories already shown in the Front block from the mosaic
  const heroIds = new Set(heroPosts.slice(0, 6).map((p) => p.id))
  const latest = recentNewsItems.filter((p) => !heroIds.has(p.id)).slice(0, 10)

  const usedIds = new Set([...heroIds, ...trendingPosts.map((p) => p.id)])
  const mostRead = recentNewsItems.filter((p) => !usedIds.has(p.id)).slice(0, 5)

  // only render the rows that actually have stories
  const rows = [
    { title: 'Trending', posts: trendingPosts },
    { title: "Editor's Picks", posts: editorsPicks },
    { title: 'Most Read', posts: mostRead },
  ].filter((c) => c.posts.length > 0)

  return (
    <>
      <LatestGrid posts={latest} />

      <section className="bg-[#f4f4f7] py-10 sm:py-14">
        <div className="container mx-auto px-4">
          <div className="mb-6 flex items-center gap-3">
            <span className="h-8 w-1.5 bg-[#fd5202]" />
            <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight text-[#1a166b] sm:text-3xl">
              The Index
            </h2>
          </div>

          <div className="space-y-8 sm:space-y-10">
            {rows.map((row) => (
              <IndexList key={row.title} title={row.title} posts={row.posts} />
            ))}
          </div>

          <div className="mt-8">
            <SponsoredArticles posts={sponsoredPosts} />
          </div>

          <div className="mt-10 text-center">
            <Link href="/news">
              <Button className="group h-11 rounded-none bg-[#1a166b] px-8 font-display text-sm font-bold uppercase tracking-widest text-white hover:bg-[#fd5202]">
                View All Articles
                <ArrowRight className="ml-2 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
