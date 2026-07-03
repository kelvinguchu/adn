import React from 'react'
import { BlogPost } from '@/payload-types'
import { DEFAULT_RELATED_POST_LIMIT, selectRelatedPosts } from '@/utils/relatedPostsSelectors'
import type { CountryContentContext } from '@/lib/country-homepage-registry'
import { NewsCard } from './NewsCard'

interface RelatedArticlesProps {
  posts: BlogPost[]
  currentPostId?: string
  countryContext?: CountryContentContext | null
}

export const RelatedArticles: React.FC<RelatedArticlesProps> = ({
  posts,
  currentPostId,
  countryContext,
}) => {
  const filteredPosts = selectRelatedPosts(posts, {
    currentPostId,
    limit: DEFAULT_RELATED_POST_LIMIT,
  })

  if (!filteredPosts || filteredPosts.length === 0) {
    return null
  }

  const getGridClass = () => {
    if (filteredPosts.length > 3) {
      return 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6'
    }
    if (filteredPosts.length === 3) {
      return 'grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6'
    }
    return 'grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6'
  }

  const heading = countryContext?.countryName
    ? `More from ${countryContext.countryName}`
    : 'Related Articles'

  return (
    <div className="mt-8 sm:mt-12">
      <div className="mb-6 flex items-center gap-3">
        <span className="h-7 w-1.5 bg-[#fd5202]" />
        <h2 className="font-display text-xl font-extrabold uppercase tracking-tight text-[#1a166b] sm:text-2xl">
          {heading}
        </h2>
      </div>
      <div className={getGridClass()}>
        {filteredPosts.map((post) => (
          <NewsCard key={post.id} post={post} />
        ))}
      </div>
    </div>
  )
}
