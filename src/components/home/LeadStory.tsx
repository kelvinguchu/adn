import React from 'react'
import Image from 'next/image'
import { ArrowRight } from 'lucide-react'
import { BlogPost, BlogCategory } from '@/payload-types'
import { getPostImageFromLayout, getPostExcerpt, getPostAuthorDisplayName } from '@/utils/postUtils'
import { formatTimeAgo } from '@/utils/dateUtils'
import { ArticlePrefetchLink } from '@/components/common/ArticlePrefetchLink'

interface LeadStoryProps {
  post: BlogPost
}

const getCategoryName = (post: BlogPost): string | null => {
  if (!Array.isArray(post.categories)) return null
  const populated = post.categories.find(
    (c): c is BlogCategory => typeof c === 'object' && c !== null && 'name' in c,
  )
  return populated?.name ?? null
}

export const LeadStory: React.FC<LeadStoryProps> = ({ post }) => {
  const imageUrl = getPostImageFromLayout(post.layout)
  const excerpt = getPostExcerpt(post, { maxLength: 160, prioritizeCoverSubheading: false })
  const authorName = getPostAuthorDisplayName(post)
  const categoryName = getCategoryName(post)

  return (
    <article className="group h-full">
      <ArticlePrefetchLink
        href={`/news/${post.slug}`}
        slug={post.slug}
        className="relative block h-full overflow-hidden"
        aria-label={`Read lead story: ${post.name}`}
      >
        <div className="relative h-[clamp(380px,56vh,620px)] w-full overflow-hidden lg:h-full lg:min-h-[420px]">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={post.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 66vw"
              className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-[#1a166b]">
              <span className="font-display text-4xl font-extrabold uppercase tracking-wide text-[#fd5202]">
                ADN
              </span>
            </div>
          )}

          {/* legibility gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-transparent" />

          {/* type over the image */}
          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8">
            <div className="mb-2.5 flex flex-wrap items-center gap-2 font-display text-[11px] font-bold uppercase tracking-wider">
              {categoryName && (
                <>
                  <span className="text-[#fd5202]">{categoryName}</span>
                  <span className="h-1 w-1 rounded-full bg-white/40" />
                </>
              )}
              <span className="text-white/80">{formatTimeAgo(post.createdAt)}</span>
              {typeof post.author === 'object' && post.author && (
                <>
                  <span className="h-1 w-1 rounded-full bg-white/40" />
                  <span className="text-white/80">{authorName}</span>
                </>
              )}
            </div>

            <h2 className="max-w-4xl font-serif font-black leading-[1.04] tracking-tight text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.5)] [font-size:clamp(1.6rem,3.2vw,2.875rem)]">
              {post.name}
            </h2>

            {excerpt && (
              <p className="mt-2.5 line-clamp-2 max-w-2xl text-sm leading-relaxed text-white/85 sm:text-base">
                {excerpt}
              </p>
            )}

            <span className="mt-4 inline-flex items-center gap-2 bg-[#fd5202] px-4 py-2 font-display text-[11px] font-bold uppercase tracking-[0.2em] text-white transition-all duration-300 group-hover:gap-3 group-hover:bg-[#c43d02]">
              Read Full Story
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </div>
      </ArticlePrefetchLink>
    </article>
  )
}
