import React from 'react'
import { BlogPost } from '@/payload-types'

import { NewsTicker } from './NewsTicker'
import { LeadStory } from './LeadStory'
import { BriefList } from './BriefList'

interface HeroSectionProps {
  latestPost: BlogPost | null
  recentPosts: BlogPost[]
}

export const HeroSection: React.FC<HeroSectionProps> = ({ latestPost, recentPosts }) => {
  if (!latestPost && recentPosts.length === 0) {
    return (
      <section className="border-b border-gray-200 bg-white py-10">
        <div className="container mx-auto px-4">
          <p className="font-display text-sm font-bold uppercase tracking-widest text-gray-400">
            No recent news available.
          </p>
        </div>
      </section>
    )
  }

  if (!latestPost) {
    return (
      <section className="border-b border-gray-200 bg-white py-10">
        <div className="container mx-auto px-4">
          <p className="font-display text-sm font-bold uppercase tracking-widest text-gray-400">
            No featured news available at the moment.
          </p>
        </div>
      </section>
    )
  }

  const rest = recentPosts.filter((post) => post.id !== latestPost.id)
  const briefPosts = rest.slice(0, 5)

  return (
    <section className="bg-white">
      <NewsTicker posts={recentPosts} />

      <div className="container mx-auto px-4 py-5 sm:py-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-8">
            <LeadStory post={latestPost} />
          </div>
          <aside className="lg:col-span-4">
            <BriefList posts={briefPosts} />
          </aside>
        </div>
      </div>
    </section>
  )
}
