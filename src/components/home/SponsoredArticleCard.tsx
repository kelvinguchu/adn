'use client'

import React from 'react'
import Image from 'next/image'
import { BlogPost } from '@/payload-types'
import { getPostImageFromLayout } from '@/utils/postUtils'
import { ArticlePrefetchLink } from '@/components/common/ArticlePrefetchLink'
import { normalizeExternalUrl } from '@/utils/externalUrl'

interface SponsoredArticleCardProps {
  post: BlogPost
}

export const SponsoredArticleCard: React.FC<SponsoredArticleCardProps> = ({ post }) => {
  const imageUrl = getPostImageFromLayout(post.layout)
  const sponsorName = (post as { sponsorName?: string }).sponsorName
  const sponsorUrl = normalizeExternalUrl((post as { sponsorUrl?: string }).sponsorUrl)

  return (
    <ArticlePrefetchLink
      href={`/news/${post.slug}`}
      slug={post.slug}
      className="group block"
      aria-label={`Read sponsored article: ${post.name}`}
    >
      <div className="border border-amber-200 rounded-lg overflow-hidden bg-white hover:border-amber-400 transition-colors hover:shadow-md">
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
            <div className="flex h-full w-full items-center justify-center bg-amber-50">
              <span className="text-xs text-amber-400">No image</span>
            </div>
          )}
          <div className="absolute top-2 left-2">
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-100 text-amber-700 border border-amber-200">
              Sponsored
            </span>
          </div>
        </div>

        <div className="p-2 sm:p-3 border-t border-amber-100">
          <h3 className="font-sans text-xs sm:text-sm font-medium text-gray-900 line-clamp-2 group-hover:text-amber-600 transition-colors mb-1">
            {post.name}
          </h3>
          {sponsorName && (
            <div className="text-[10px] sm:text-xs text-amber-600 truncate">
              {sponsorUrl ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                    window.open(sponsorUrl, '_blank', 'noopener,noreferrer')
                  }}
                  className="hover:underline cursor-pointer text-left"
                >
                  {sponsorName}
                </button>
              ) : (
                <span>{sponsorName}</span>
              )}
            </div>
          )}
        </div>
      </div>
    </ArticlePrefetchLink>
  )
}
