import React from 'react'
import Link from 'next/link'
import { BlogPost } from '@/payload-types'
import { ArticleHeader } from './ArticleHeader'
import { RelatedArticles } from './RelatedArticles'
import { ArticleInteractions } from './ArticleInteractions'
import { BackToTopButton } from './BackToTopButton'
import { ArticleBodyContent } from './ArticleBodyContent'
import { ArticlePageTracker } from './ArticlePageTracker'
import type { CountryContentContext } from '@/lib/country-homepage-registry'

interface ArticleProps {
  post: BlogPost
  relatedPosts: BlogPost[]
  recentPosts: BlogPost[]
  countryContext?: CountryContentContext | null
}

export const Article: React.FC<ArticleProps> = ({
  post,
  relatedPosts,
  recentPosts,
  countryContext,
}) => {
  const firstBlockIsCover = Boolean(
    post.layout && post.layout.length > 0 && post.layout[0].blockType?.toLowerCase() === 'cover',
  )
  const seen = new Set<string>([post.id])
  const recommendations = recentPosts.filter((candidate) => {
    if (!candidate?.id || seen.has(candidate.id)) {
      return false
    }
    seen.add(candidate.id)
    return true
  })
  const midRecommendations = recommendations.slice(0, 2)
  const endRecommendations = recommendations.slice(2, 4)
  const ctaPostIds = new Set<string>()
  for (const item of [...midRecommendations, ...endRecommendations]) {
    if (item?.id) {
      ctaPostIds.add(String(item.id))
    }
  }
  const filteredRelatedPosts = relatedPosts.filter((candidate) =>
    candidate?.id ? !ctaPostIds.has(String(candidate.id)) : true,
  )
  const moreArticlesHref = countryContext?.hubPath ?? '/news'
  const moreArticlesLabel = countryContext
    ? `More ${countryContext.countryName} Stories`
    : 'More Articles'

  return (
    <>
      <ArticlePageTracker postId={post.id} />
      {/* Full-width header - outside container */}
      <ArticleHeader post={post} />

      <div className="container mx-auto">
        <div className="mx-auto max-w-5xl">
          <div>
            <div>
              <article className="relative">
                <div className="px-2 sm:px-4 md:px-6 lg:px-8 relative">
                  <div className="max-w-4xl mx-auto bg-white rounded-none border-t-[3px] border-[#fd5202] -mt-2 sm:-mt-10 pt-6 sm:pt-10 pb-8 sm:pb-16 px-4 sm:px-8 md:px-12 shadow-[0_-8px_30px_rgba(26,22,107,0.08)] relative z-20">
                    <ArticleBodyContent
                      post={post}
                      firstBlockIsCover={firstBlockIsCover}
                      midRecommendations={midRecommendations}
                      endRecommendations={endRecommendations}
                      countryContext={countryContext}
                    />
                  </div>
                </div>
              </article>
              <div className="bg-[#f4f4f7] py-6 sm:py-8 md:py-12 mt-6 sm:mt-8">
                <div className="px-4 sm:px-6 lg:px-8">
                  <div className="max-w-4xl mx-auto">
                    <ArticleInteractions post={post} />

                    <div className="flex flex-col sm:flex-row sm:justify-between gap-3 mb-8">
                      <Link
                        href={moreArticlesHref}
                        className="bg-[#1a166b] px-6 py-3 text-center font-display text-sm font-bold uppercase tracking-wide text-white transition-colors hover:bg-[#fd5202] sm:text-left"
                      >
                        {moreArticlesLabel}
                      </Link>
                      <BackToTopButton className="border border-[#1a166b]/20 bg-white px-6 py-3 text-center font-display text-sm font-bold uppercase tracking-wide text-[#1a166b] transition-colors hover:border-[#fd5202] hover:text-[#fd5202] sm:text-left">
                        Back to Top
                      </BackToTopButton>
                    </div>

                    {filteredRelatedPosts && filteredRelatedPosts.length > 0 ? (
                      <RelatedArticles
                        posts={filteredRelatedPosts}
                        currentPostId={post.id}
                        countryContext={countryContext}
                      />
                    ) : null}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
