'use client'

import React from 'react'
import { BlogPost } from '@/payload-types'
import { Flame, Clock } from 'lucide-react'
import { Card } from '@/components/ui/card'
import Image from 'next/image'
import { getPostImageFromLayout } from '@/utils/postUtils'
import { formatTimeAgo } from '@/utils/dateUtils'
import { ArticlePrefetchLink } from '@/components/common/ArticlePrefetchLink'

interface MoreNewsListProps {
  posts: BlogPost[]
}

export const MoreNewsList: React.FC<MoreNewsListProps> = ({ posts }) => {
  if (posts.length === 0) return null

  return (
    <Card className="border-0 py-3 px-3 sm:px-4 shadow-md">
      <div className="flex items-center gap-2  pb-2 border-b" style={{ borderColor: '#2aaac6' }}>
        <Flame className="h-4 w-4 sm:h-5 sm:w-5" style={{ color: '#2aaac6' }} />
        <h2 className="font-sans text-base sm:text-lg font-bold text-gray-900">Trending Now</h2>
        <div className="ml-auto text-[10px] sm:text-xs text-[#2aaac6] font-medium">
          <span className="md:hidden">{posts.length} articles</span>
          <span className="hidden md:inline">5 articles</span>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 sm:gap-4">
        {posts.map((post, index) => {
          const imageUrl = getPostImageFromLayout(post.layout)

          return (
            <ArticlePrefetchLink
              key={post.id}
              href={`/news/${post.slug}`}
              slug={post.slug}
              className={`group block ${index === 5 ? 'md:hidden' : ''}`}
              aria-label={`Read article: ${post.name}`}
            >
              {/* Card container with border */}
              <div className="border border-gray-200 rounded-lg overflow-hidden bg-white hover:border-[#2aaac6] transition-colors hover:shadow-md">
                <div className="relative aspect-[4/3] w-full overflow-hidden">
                  {imageUrl ? (
                    <Image
                      src={imageUrl}
                      alt={post.name}
                      fill
                      sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, 20vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                      priority={false}
                    />
                  ) : (
                    <div
                      className="flex h-full w-full items-center justify-center"
                      style={{ backgroundColor: 'rgba(42, 170, 198, 0.1)' }}
                    >
                      <span className="text-xs" style={{ color: '#2aaac6' }}>
                        No image
                      </span>
                    </div>
                  )}
                </div>

                {/* Content area with padding */}
                <div className="p-2 sm:p-3 border-t border-gray-100">
                  <div className="text-[10px] sm:text-xs text-gray-500 flex items-center mb-1">
                    <Clock className="h-2.5 w-2.5 sm:h-3 sm:w-3 mr-1 text-[#2aaac6]" />
                    <span suppressHydrationWarning>{formatTimeAgo(post.createdAt)}</span>
                  </div>

                  <h3 className="font-sans text-xs sm:text-sm font-medium text-gray-900 line-clamp-2 group-hover:text-[#2aaac6] transition-colors">
                    {post.name}
                  </h3>
                </div>
              </div>
            </ArticlePrefetchLink>
          )
        })}
      </div>
    </Card>
  )
}
