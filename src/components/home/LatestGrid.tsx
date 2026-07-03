import React from 'react'
import Image from 'next/image'
import clsx from 'clsx'
import { BlogPost, BlogCategory } from '@/payload-types'
import { getPostImageFromLayout } from '@/utils/postUtils'
import { formatTimeAgo } from '@/utils/dateUtils'
import { ArticlePrefetchLink } from '@/components/common/ArticlePrefetchLink'

interface LatestGridProps {
  posts: BlogPost[]
}

// Per-tile placement for the mosaic (mobile: 2-col with a full-width feature;
// lg: an asymmetric 4-col bento that fills a 4x3 grid with no gaps).
const TILE_CLASSES = [
  'col-span-2 aspect-[16/10] lg:col-span-2 lg:row-span-2 lg:aspect-auto', // 0 — feature
  'col-span-1 aspect-[4/3] lg:col-span-1 lg:row-span-2 lg:aspect-auto', // 1 — tall
  'col-span-1 aspect-[4/3] lg:col-span-1 lg:row-span-1 lg:aspect-auto', // 2
  'col-span-1 aspect-[4/3] lg:col-span-1 lg:row-span-1 lg:aspect-auto', // 3
  'col-span-1 aspect-[4/3] lg:col-span-2 lg:row-span-1 lg:aspect-auto', // 4 — wide
  'col-span-1 aspect-[4/3] lg:col-span-1 lg:row-span-1 lg:aspect-auto', // 5
  'col-span-1 aspect-[4/3] lg:col-span-1 lg:row-span-1 lg:aspect-auto', // 6
]

const getCategoryName = (post: BlogPost): string | null => {
  if (!Array.isArray(post.categories)) return null
  const populated = post.categories.find(
    (c): c is BlogCategory => typeof c === 'object' && c !== null && 'name' in c,
  )
  return populated?.name ?? null
}

interface MosaicTileProps {
  post: BlogPost
  className: string
  large: boolean
}

const MosaicTile: React.FC<MosaicTileProps> = ({ post, className, large }) => {
  const imageUrl = getPostImageFromLayout(post.layout)
  const categoryName = getCategoryName(post)

  return (
    <ArticlePrefetchLink
      href={`/news/${post.slug}`}
      slug={post.slug}
      className={clsx('group relative block overflow-hidden', className)}
      aria-label={`Read article: ${post.name}`}
    >
      {imageUrl ? (
        <Image
          src={imageUrl}
          alt={post.name}
          fill
          sizes={large ? '(max-width: 1024px) 100vw, 40vw' : '(max-width: 1024px) 50vw, 25vw'}
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-[#1a166b]">
          <span className="font-display text-xl font-extrabold uppercase text-[#fd5202]">ADN</span>
        </div>
      )}

      <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent" />

      <div className="absolute inset-x-0 bottom-0 p-3 sm:p-4">
        <div className="mb-1.5 flex flex-wrap items-center gap-1.5 font-display text-[10px] font-bold uppercase tracking-wider">
          {large && categoryName && (
            <>
              <span className="text-[#fd5202]">{categoryName}</span>
              <span className="h-1 w-1 rounded-full bg-white/40" />
            </>
          )}
          <span className="text-white/70">{formatTimeAgo(post.createdAt)}</span>
        </div>
        <h3
          className={clsx(
            'font-serif font-black leading-[1.12] text-white transition-colors group-hover:text-[#fd5202]',
            large ? 'line-clamp-3 text-xl sm:text-3xl' : 'line-clamp-3 text-[15px] sm:text-base',
          )}
        >
          {post.name}
        </h3>
      </div>
    </ArticlePrefetchLink>
  )
}

export const LatestGrid: React.FC<LatestGridProps> = ({ posts }) => {
  if (!posts || posts.length === 0) return null

  const tiles = posts.slice(0, 7)

  return (
    <section className="bg-[#f4f4f7] py-8 sm:py-12">
      <div className="container mx-auto px-4">
        <div className="mb-5 flex items-center gap-3">
          <span className="h-7 w-1.5 bg-[#fd5202]" />
          <h2 className="font-display text-xl font-extrabold uppercase tracking-tight text-[#1a166b] sm:text-2xl">
            Latest
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:auto-rows-[180px]">
          {tiles.map((post, i) => (
            <MosaicTile
              key={post.id}
              post={post}
              className={TILE_CLASSES[i] ?? TILE_CLASSES[TILE_CLASSES.length - 1]}
              large={i === 0}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
