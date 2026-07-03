'use client'

import React from 'react'
import Image from 'next/image'
import type { Podcast, BlogCategory, PodcastPlaylist } from '@/payload-types'
import { Headphones, Users, Calendar, Share2, Heart } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { VisuallyHidden } from '@radix-ui/react-visually-hidden'
import {
  getPodcastDisplayTitle,
  getPodcastCoverImage,
  formatPeopleInvolved,
} from '@/utils/podcastUtils'

// URL sanitizer helper to prevent XSS attacks
const safeHref = (url: string): string => {
  if (!url || typeof url !== 'string') {
    return '#'
  }

  const trimmedUrl = url.trim()

  // Allow relative paths (starting with / or ./ or ../)
  if (trimmedUrl.startsWith('/') || trimmedUrl.startsWith('./') || trimmedUrl.startsWith('../')) {
    return trimmedUrl
  }

  // Allow fragment links
  if (trimmedUrl.startsWith('#')) {
    return trimmedUrl
  }

  try {
    const parsedUrl = new URL(trimmedUrl)
    const allowedProtocols = ['http:', 'https:', 'mailto:', 'tel:']

    if (allowedProtocols.includes(parsedUrl.protocol)) {
      return trimmedUrl
    }
  } catch {
    // Invalid URL format
  }

  // Fallback to safe anchor for any non-allowed or malformed URL
  return '#'
}

interface PodcastDetailsSheetProps {
  podcast: Podcast
  trigger: React.ReactNode
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

const formatDate = (dateString: string) => {
  try {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  } catch {
    return 'Invalid date'
  }
}

type PodcastCategoryEntry = NonNullable<Podcast['categories']>[number]

const isCategoryDoc = (category: PodcastCategoryEntry): category is BlogCategory =>
  typeof category === 'object' && category !== null

const isPlaylistDoc = (playlist: Podcast['playlist']): playlist is PodcastPlaylist =>
  typeof playlist === 'object' && playlist !== null

export const PodcastDetailsSheet: React.FC<PodcastDetailsSheetProps> = ({
  podcast,
  trigger,
  open,
  onOpenChange,
}) => {
  const coverImageUrl = getPodcastCoverImage(podcast)
  const displayTitle = getPodcastDisplayTitle(podcast)
  const peopleInvolved = formatPeopleInvolved(podcast.peopleInvolved)
  const categories = podcast.categories
  const playlistDoc = isPlaylistDoc(podcast.playlist) ? podcast.playlist : null

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetTrigger asChild>{trigger}</SheetTrigger>
      <SheetContent
        side="right"
        className="w-[95vw] min-w-[95vw] lg:w-[40vw] lg:min-w-[40vw] p-0 max-w-none"
      >
        <SheetHeader>
          <VisuallyHidden>
            <SheetTitle>{displayTitle} - Podcast Details</SheetTitle>
          </VisuallyHidden>
        </SheetHeader>

        <div className="flex flex-col h-full">
          <ScrollArea className="flex-1 h-full">
            <div className="space-y-8 pb-20">
              <div className="relative h-64 overflow-hidden">
                {coverImageUrl ? (
                  <>
                    <Image
                      src={coverImageUrl}
                      alt={displayTitle}
                      fill
                      className="object-cover object-center"
                      sizes="(max-width: 1024px) 95vw, 40vw"
                    />
                    <div className="absolute inset-0 bg-[#1a166b]/85" />
                    <div className="absolute inset-0 bg-linear-to-t from-[#151257] via-[#1a166b]/40 to-transparent" />
                  </>
                ) : (
                  <div className="absolute inset-0 bg-[#1a166b]" />
                )}
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#fd5202]" />

                <div className="absolute top-6 left-6 right-6 flex justify-between items-start">
                  {podcast.episodeNumber && (
                    <div className="rounded-[2px] bg-[#fd5202] px-3 py-1.5">
                      <span className="font-display text-xs font-bold uppercase tracking-wide text-white">
                        EP. {podcast.episodeNumber}
                      </span>
                    </div>
                  )}

                  {podcast.publishedAt && (
                    <div className="rounded-[2px] border border-white/20 bg-black/30 px-3 py-1.5 backdrop-blur-xl">
                      <div className="flex items-center gap-2 text-sm text-white/90">
                        <Calendar className="w-4 h-4" />
                        {formatDate(podcast.publishedAt)}
                      </div>
                    </div>
                  )}
                </div>

                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <h1 className="mb-2 font-serif text-3xl font-black leading-tight text-white lg:text-4xl">
                    {displayTitle}
                  </h1>
                  {peopleInvolved && (
                    <p className="text-lg font-medium text-white/80">{peopleInvolved}</p>
                  )}
                </div>
              </div>

              <div className="px-6 space-y-8">
                <div className="grid grid-cols-2 gap-4">
                  {podcast.playCount && Number(podcast.playCount) > 0 ? (
                    <div className="rounded-[3px] border border-gray-200 border-t-2 border-t-[#fd5202] bg-white p-6">
                      <Headphones className="mb-3 h-7 w-7 text-[#fd5202]" />
                      <div className="mb-1 font-display text-[11px] font-bold uppercase tracking-wide text-gray-400">
                        Total Plays
                      </div>
                      <div className="text-2xl font-black text-[#1a166b]">
                        {Number(podcast.playCount).toLocaleString()}
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-[3px] border border-gray-200 border-t-2 border-t-[#fd5202] bg-white p-6">
                      <Heart className="mb-3 h-7 w-7 text-[#fd5202]" />
                      <div className="mb-1 font-display text-[11px] font-bold uppercase tracking-wide text-gray-400">
                        Likes
                      </div>
                      <div className="text-2xl font-black text-[#1a166b]">{podcast.likes || 0}</div>
                    </div>
                  )}
                </div>

                <div className="flex gap-4">
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-12 w-12 rounded-[3px] border-gray-200 text-[#fd5202] transition-all duration-300 hover:border-[#fd5202] hover:bg-[#fd5202]/10"
                    aria-label="Share episode"
                  >
                    <Share2 className="w-5 h-5" />
                  </Button>
                </div>

                <Separator className="bg-gray-200" />

                {peopleInvolved && peopleInvolved.trim() !== '' && (
                  <div className="rounded-[3px] border border-gray-200 bg-[#f4f4f7] p-6">
                    <div className="flex items-start gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[2px] bg-[#1a166b]">
                        <Users className="w-6 h-6 text-[#fd5202]" />
                      </div>
                      <div>
                        <h3 className="mb-1 font-display text-sm font-bold uppercase tracking-wide text-[#1a166b]">
                          Contributors
                        </h3>
                        <p className="text-lg font-medium text-gray-700">{peopleInvolved}</p>
                      </div>
                    </div>
                  </div>
                )}

                {categories && categories.length > 0 && (
                  <div>
                    <div className="mb-4 flex items-center gap-2.5">
                      <span className="h-5 w-1.5 bg-[#fd5202]" />
                      <h3 className="font-display text-sm font-bold uppercase tracking-wide text-[#1a166b]">
                        Categories
                      </h3>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {categories.map((category, index) => {
                        const label = isCategoryDoc(category)
                          ? category.name || 'Category'
                          : String(category)
                        const categoryKey = isCategoryDoc(category)
                          ? `category-${category.id ?? index}`
                          : `category-${index}-${label}`

                        return (
                          <Badge
                            key={categoryKey}
                            className="rounded-[2px] border-[#fd5202]/30 bg-[#fd5202]/10 px-3 py-1.5 text-sm font-semibold text-[#fd5202] transition-all duration-300 hover:bg-[#fd5202]/20"
                          >
                            {label}
                          </Badge>
                        )
                      })}
                    </div>
                  </div>
                )}

                {podcast.description && podcast.description.trim() !== '' && (
                  <div className="rounded-[3px] border border-gray-200 border-l-[3px] border-l-[#fd5202] bg-white p-6">
                    <div className="mb-4 flex items-center gap-2.5">
                      <span className="h-5 w-1.5 bg-[#fd5202]" />
                      <h3 className="font-display text-sm font-bold uppercase tracking-wide text-[#1a166b]">
                        About This Episode
                      </h3>
                    </div>
                    <p className="text-lg leading-relaxed text-gray-700">{podcast.description}</p>
                  </div>
                )}

                {playlistDoc && (
                  <div className="rounded-[3px] border border-gray-200 bg-[#f4f4f7] p-6">
                    <h3 className="mb-3 font-display text-sm font-bold uppercase tracking-wide text-[#1a166b]">
                      Playlist
                    </h3>
                    <div className="rounded-[3px] border border-gray-200 bg-white p-4">
                      <p className="font-serif text-lg font-bold text-[#fd5202]">{playlistDoc.name}</p>
                      {/* Playlist description removed */}
                    </div>
                  </div>
                )}

                <div className="rounded-[3px] bg-[#1a166b] p-6 text-white">
                  <h3 className="mb-4 font-display text-sm font-bold uppercase tracking-wide text-white/70">
                    Episode Metadata
                  </h3>
                  <div className="grid grid-cols-1 gap-3 text-sm">
                    {podcast.publishedAt && (
                      <div className="flex justify-between items-center py-2 border-b border-white/10">
                        <span className="text-white/50">Published</span>
                        <span className="font-semibold text-white">
                          {formatDate(podcast.publishedAt)}
                        </span>
                      </div>
                    )}
                    {Number(podcast.playCount) > 0 && (
                      <div className="flex justify-between items-center py-2 border-b border-white/10">
                        <span className="text-white/50">Total Plays</span>
                        <span className="font-semibold text-white">
                          {Number(podcast.playCount).toLocaleString()}
                        </span>
                      </div>
                    )}
                    {podcast.episodeNumber && (
                      <div className="flex justify-between items-center py-2">
                        <span className="text-white/50">Episode Number</span>
                        <span className="font-semibold text-white">#{podcast.episodeNumber}</span>
                      </div>
                    )}
                  </div>
                </div>

                {podcast.externalLinks && podcast.externalLinks.length > 0 && (
                  <div className="rounded-[3px] border border-gray-200 bg-white p-6">
                    <div className="mb-4 flex items-center gap-2.5">
                      <span className="h-5 w-1.5 bg-[#fd5202]" />
                      <h3 className="font-display text-sm font-bold uppercase tracking-wide text-[#1a166b]">
                        Related Links
                      </h3>
                    </div>
                    <div className="space-y-3">
                      {podcast.externalLinks.map((link, index) => (
                        <div
                          key={link.id ?? `${link.url}-${index}`}
                          className="rounded-[3px] border border-gray-200 bg-[#f4f4f7] p-4"
                        >
                          <a
                            href={safeHref(link.url)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold text-[#fd5202] transition-colors hover:text-[#c43d02]"
                          >
                            {link.title}
                          </a>
                          {link.description && (
                            <p className="mt-1 text-sm text-gray-600">{link.description}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </ScrollArea>
        </div>
      </SheetContent>
    </Sheet>
  )
}
