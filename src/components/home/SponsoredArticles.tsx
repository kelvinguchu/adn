import React from 'react'
import Image from 'next/image'
import { BlogPost } from '@/payload-types'
import { getPostImageFromLayout } from '@/utils/postUtils'
import { ArticlePrefetchLink } from '@/components/common/ArticlePrefetchLink'

interface SponsoredArticlesProps {
  posts: BlogPost[]
}

export const SponsoredArticles: React.FC<SponsoredArticlesProps> = ({ posts }) => {
  if (posts.length === 0) {
    return (
      <p className="text-sm text-gray-500">
        Want your story here?{' '}
        <a
          href="mailto:Info@adntvnews.com?subject=Sponsored Article Inquiry"
          className="font-display font-bold uppercase tracking-wide text-[#fd5202] hover:text-[#c43d02]"
        >
          Advertise with ADN TV News
        </a>
      </p>
    )
  }

  const items = posts.slice(0, 4)

  return (
    <div className="font-display">
      <div className="mb-5 flex items-center gap-2.5">
        <span className="h-2.5 w-2.5 bg-[#fd5202]" />
        <span className="text-base font-extrabold uppercase tracking-[0.15em] text-[#1a166b] sm:text-lg">
          Sponsored
        </span>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-5">
        {items.map((post) => {
          const imageUrl = getPostImageFromLayout(post.layout)
          const sponsorName = (post as { sponsorName?: string }).sponsorName

          return (
            <ArticlePrefetchLink
              key={post.id}
              href={`/news/${post.slug}`}
              slug={post.slug}
              className="group flex flex-col overflow-hidden rounded-[3px] bg-white shadow-[0_2px_10px_rgba(26,22,107,0.07)] transition-shadow duration-300 hover:shadow-[0_8px_24px_rgba(26,22,107,0.15)]"
              aria-label={`Read sponsored article: ${post.name}`}
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden">
                {imageUrl ? (
                  <Image
                    src={imageUrl}
                    alt={post.name}
                    fill
                    sizes="(max-width: 640px) 50vw, 22vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-[#1a166b]/5">
                    <span className="text-lg font-extrabold uppercase text-[#fd5202]">ADN</span>
                  </div>
                )}
              </div>
              <div className="flex flex-1 flex-col p-3.5">
                <span className="mb-1 block truncate text-[10px] font-bold uppercase tracking-wider text-[#fd5202]">
                  {sponsorName || 'Partner Content'}
                </span>
                <h3 className="line-clamp-3 font-serif text-[15px] font-bold leading-[1.2] text-[#1a166b] transition-colors group-hover:text-[#fd5202] sm:text-base">
                  {post.name}
                </h3>
              </div>
            </ArticlePrefetchLink>
          )
        })}
      </div>
    </div>
  )
}
