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
        <div className="flex-1 min-w-0">
          <div className="mb-1 text-[10px] sm:text-xs font-medium text-gray-500 flex items-center">
            <Clock className="h-2.5 w-2.5 sm:h-3 sm:w-3 mr-1 text-[#2aaac6]" />
            <span>{mounted ? formatTimeAgo(post.createdAt) : ''}</span>
          </div>
          <p className="mb-1 sm:mb-2 font-sans text-xs sm:text-sm font-medium text-gray-900 transition-colors group-hover:text-[#2aaac6] line-clamp-2">
            {post.name}
          </p>
        </div>
        <div className="relative h-12 w-12 sm:h-16 sm:w-16 flex-shrink-0 overflow-hidden rounded-md">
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
            <div
              className="flex h-full w-full items-center justify-center"
              style={{ backgroundColor: 'rgba(42, 170, 198, 0.1)' }}
            >
              <span className="text-[10px] sm:text-xs" style={{ color: '#2aaac6' }}>
                No image
              </span>
            </div>
          )}
        </div>
      </div>
    </ArticlePrefetchLink>
  )
}
