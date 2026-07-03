'use client'

import React from 'react'
import { BlogPost } from '@/payload-types'
import { Clock } from 'lucide-react'
import { formatTimeAgo } from '@/utils/dateUtils'
import Image from 'next/image'
import { ArticlePrefetchLink } from '@/components/common/ArticlePrefetchLink'

interface RecentNewsItemProps {
  post: BlogPost
  imageUrl: string | null
}

export const RecentNewsItem: React.FC<RecentNewsItemProps> = ({ post, imageUrl }) => {
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => {
    setMounted(true)
  }, [])

  return (
    <ArticlePrefetchLink
      href={`/news/${post.slug}`}
      slug={post.slug}
      className="group block p-2 sm:p-3 transition-colors hover:bg-gray-50"
      aria-label={`Read article: ${post.name}`}
    >
      <div className="flex gap-2 sm:gap-3">
        <div className="min-w-0 flex-1">
          <div className="mb-1 flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#fd5202] sm:text-[11px]">
            <Clock className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
            <span>{mounted ? formatTimeAgo(post.createdAt) : ''}</span>
          </div>
          <p className="line-clamp-2 font-display text-xs font-bold leading-snug text-[#1a166b] transition-colors group-hover:text-[#fd5202] sm:text-sm">
            {post.name}
          </p>
        </div>
        <div className="relative h-12 w-12 flex-shrink-0 overflow-hidden rounded-[2px] sm:h-16 sm:w-16">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={post.name}
              fill
              sizes="(max-width: 640px) 96px, 128px"
              className="object-cover transition-transform duration-300 group-hover:scale-110"
              priority={false}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-[#1a166b]/5">
              <span className="text-[10px] font-bold uppercase text-[#fd5202] sm:text-xs">ADN</span>
            </div>
          )}
        </div>
      </div>
    </ArticlePrefetchLink>
  )
}
