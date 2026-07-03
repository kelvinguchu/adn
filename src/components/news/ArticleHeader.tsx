import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { BlogPost, BlogCategory } from '@/payload-types'
import { format } from 'date-fns'
import { CalendarDays, Clock, User, Megaphone } from 'lucide-react'

import {
  getPostImageFromLayout,
  getPostAuthorName,
  getReporterUrl,
} from '@/utils/postUtils'
import { normalizeExternalUrl } from '@/utils/externalUrl'
import { AudioTrigger } from '@/components/audio/AudioTrigger'
import type { AudioTrack } from '@/contexts/AudioPlayerContext'

interface ArticleHeaderProps {
  post: BlogPost
}

const getCategoryName = (post: BlogPost): string | null => {
  if (!Array.isArray(post.categories)) return null
  const populated = post.categories.find(
    (c): c is BlogCategory => typeof c === 'object' && c !== null && 'name' in c,
  )
  return populated?.name ?? null
}

export const ArticleHeader: React.FC<ArticleHeaderProps> = ({ post }) => {
  const publishedDate = format(new Date(post.createdAt), 'MMMM d, yyyy')
  const wordCount =
    post.layout?.reduce((acc, block) => {
      if (block.blockType === 'richtext' && block.content?.root?.children) {
        return (
          acc +
          block.content.root.children
            .map(
              (child: {
                type: string
                version: number
                children?: { text?: string }[]
                [k: string]: unknown
              }) => {
                const children = child.children ?? []
                const text = children
                  .map((span: { text?: string }) => span.text || '')
                  .join(' ')
                  .trim()

                if (!text) return 0

                return text.split(/\s+/).filter((word) => word.length > 0).length
              },
            )
            .reduce((sum: number, count: number) => sum + count, 0)
        )
      }
      return acc
    }, 0) ??
    post.name
      .trim()
      .split(/\s+/)
      .filter((word) => word.length > 0).length
  const readingTime = Math.ceil(wordCount / 200)

  const coverImageUrl = getPostImageFromLayout(post.layout, 'tablet')
  const categoryName = getCategoryName(post)

  const isSponsored = (post as { isSponsored?: boolean }).isSponsored
  const sponsorName = (post as { sponsorName?: string }).sponsorName
  const sponsorUrl = normalizeExternalUrl((post as { sponsorUrl?: string }).sponsorUrl)
  const authorName = getPostAuthorName(post)
  const reporterUrl = getReporterUrl(post)
  const audioTrack: AudioTrack | undefined = post.audioUrl
    ? { id: post.id, title: post.name, src: post.audioUrl, articleSlug: post.slug }
    : undefined

  return (
    <header>
      <div className="relative z-0">
        {coverImageUrl ? (
          <div className="relative h-[46vh] w-full bg-[#1a166b] sm:h-[52vh] md:h-[60vh] lg:h-[68vh]">
            <Image
              src={coverImageUrl}
              alt={post.name}
              fill
              className="object-cover"
              priority
              quality={85}
              sizes="100vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-transparent" />
          </div>
        ) : (
          <div className="relative h-[40vh] w-full bg-[#1a166b] sm:h-[46vh] md:h-[52vh]" />
        )}

        <div className="absolute bottom-0 left-0 right-0 z-20 p-4 text-white sm:p-6 md:p-8 lg:p-12">
          <div className="mx-auto max-w-4xl">
            {categoryName && (
              <span className="mb-3 inline-block bg-[#fd5202] px-3 py-1 font-display text-[11px] font-extrabold uppercase tracking-[0.15em] text-white">
                {categoryName}
              </span>
            )}
            <h1 className="mb-4 break-words font-serif text-3xl font-black leading-[1.06] tracking-tight text-white drop-shadow-[0_2px_14px_rgba(0,0,0,0.5)] sm:text-4xl md:text-5xl lg:text-[3.25rem]">
              {post.name}
            </h1>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-display text-[11px] font-bold uppercase tracking-wider text-white/85 sm:text-xs">
              {isSponsored && sponsorName ? (
                <span className="flex items-center gap-1.5">
                  <Megaphone className="h-4 w-4 text-[#fd5202]" />
                  Sponsored by{' '}
                  {sponsorUrl ? (
                    <a
                      href={sponsorUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#fd5202] transition-colors hover:text-white"
                    >
                      {sponsorName}
                    </a>
                  ) : (
                    <span className="text-[#fd5202]">{sponsorName}</span>
                  )}
                </span>
              ) : (
                <span className="flex items-center gap-1.5">
                  <User className="h-4 w-4 text-[#fd5202]" />
                  By{' '}
                  <Link href={reporterUrl} className="text-[#fd5202] transition-colors hover:text-white">
                    {authorName}
                  </Link>
                </span>
              )}
              <span className="flex items-center gap-1.5">
                <CalendarDays className="h-4 w-4 text-[#fd5202]" />
                {publishedDate}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-[#fd5202]" />
                {readingTime} min read
              </span>
              {audioTrack ? (
                <AudioTrigger
                  track={audioTrack}
                  variant="button"
                  size="sm"
                  className="cursor-pointer bg-white/10 px-3 py-1 text-[11px] text-white hover:bg-[#fd5202]"
                >
                  Listen
                </AudioTrigger>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
