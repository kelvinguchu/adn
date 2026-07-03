import React from 'react'
import Image from 'next/image'
import { BlogPost } from '@/payload-types'
import { getPostImageFromLayout } from '@/utils/postUtils'
import { formatTimeAgo } from '@/utils/dateUtils'
import { ArticlePrefetchLink } from '@/components/common/ArticlePrefetchLink'

interface BriefListProps {
  posts: BlogPost[]
}

export const BriefList: React.FC<BriefListProps> = ({ posts }) => {
  if (!posts || posts.length === 0) return null

  return (
    <div className="font-display">
      <div className="mb-4 flex items-center gap-2">
        <span className="h-2.5 w-2.5 bg-[#fd5202]" />
        <span className="text-sm font-extrabold uppercase tracking-[0.2em] text-[#1a166b]">
          The Brief
        </span>
      </div>

      <ol className="divide-y divide-gray-200">
        {posts.map((post) => {
          const imageUrl = getPostImageFromLayout(post.layout)
          return (
            <li key={post.id} className="group">
              <ArticlePrefetchLink
                href={`/news/${post.slug}`}
                slug={post.slug}
                className="flex items-center gap-3 py-3"
                aria-label={`Read article: ${post.name}`}
              >
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-[2px] bg-gray-100">
                  {imageUrl ? (
                    <Image
                      src={imageUrl}
                      alt={post.name}
                      fill
                      sizes="72px"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[#1a166b]/5">
                      <span className="text-[10px] font-bold uppercase text-[#fd5202]">ADN</span>
                    </div>
                  )}
                </div>
                <div className="min-w-0">
                  <h3 className="line-clamp-2 font-serif text-[15px] font-bold leading-[1.2] text-[#1a166b] transition-colors group-hover:text-[#fd5202]">
                    {post.name}
                  </h3>
                  <span className="mt-1 block text-[10px] font-bold uppercase tracking-wider text-[#fd5202]">
                    {formatTimeAgo(post.createdAt)}
                  </span>
                </div>
              </ArticlePrefetchLink>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
