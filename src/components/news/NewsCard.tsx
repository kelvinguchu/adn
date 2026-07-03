'use client'

import React from 'react'
import Image from 'next/image'
import { BlogPost } from '@/payload-types'
import { getPostImageFromLayout, getPostExcerpt } from '@/utils/postUtils'
import { formatTimeAgo } from '@/utils/dateUtils'
import { ArticlePrefetchLink } from '@/components/common/ArticlePrefetchLink'

interface NewsCardProps {
  post: BlogPost
  showCategories?: boolean
}

export const NewsCard: React.FC<NewsCardProps> = ({ post, showCategories = true }) => {
  const imageUrl = getPostImageFromLayout(post.layout)
  const excerpt = getPostExcerpt(post, { maxLength: 140, prioritizeCoverSubheading: false })
  const timeAgo = formatTimeAgo(post.createdAt)

  const primaryCategory =
    Array.isArray(post.categories) &&
    post.categories.length > 0 &&
    typeof post.categories[0] === 'object'
      ? (post.categories[0] as { name?: string }).name
      : null

  return (
    <article className="group h-full">
      <ArticlePrefetchLink
        href={`/news/${post.slug}`}
        slug={post.slug}
        className="flex h-full flex-col overflow-hidden rounded-[3px] bg-white shadow-[0_2px_10px_rgba(26,22,107,0.07)] transition-shadow duration-300 hover:shadow-[0_10px_28px_rgba(26,22,107,0.16)]"
        aria-label={`Read article: ${post.name}`}
        data-article-id={post.id}
        data-article-slug={post.slug}
      >
        <div className="relative aspect-[16/10] w-full overflow-hidden">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={post.name}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, (min-width: 640px) 50vw, 100vw"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-[#1a166b]/5">
              <span className="font-display text-lg font-extrabold uppercase text-[#fd5202]">ADN</span>
            </div>
          )}

          {showCategories && primaryCategory && (
            <span className="absolute left-0 top-0 bg-[#fd5202] px-2.5 py-1 font-display text-[10px] font-bold uppercase tracking-wider text-white">
              {primaryCategory}
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col p-4">
          <span className="mb-1.5 block font-display text-[10px] font-bold uppercase tracking-wider text-[#fd5202]">
            {timeAgo}
          </span>
          <h3 className="line-clamp-3 font-serif text-lg font-bold leading-[1.18] text-[#1a166b] transition-colors group-hover:text-[#fd5202]">
            {post.name}
          </h3>
          {excerpt && (
            <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-gray-600">{excerpt}</p>
          )}
        </div>
      </ArticlePrefetchLink>
    </article>
  )
}
