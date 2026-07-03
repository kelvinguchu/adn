'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Podcast, PodcastPlaylist } from '@/payload-types'
import {
  ChevronDown,
  ChevronRight,
  Play,
  Calendar,
  Headphones,
  Users,
  Pause,
  Music,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { AudioTrigger } from '@/components/audio/AudioTrigger'
import type { AudioTrack } from '@/contexts/AudioPlayerContext'
import {
  getPodcastCoverImage,
  getPodcastAudioUrl,
  formatPeopleInvolved,
  sortPodcastsBySeries,
} from '@/utils/podcastUtils'
import { formatTimeAgo } from '@/utils/dateUtils'
import { useAudioPlayer } from '@/contexts/AudioPlayerContext'

interface SeriesDisplayProps {
  series: PodcastPlaylist
  podcasts: Podcast[]
  defaultExpanded?: boolean
  showAllEpisodes?: boolean
  maxEpisodesPreview?: number
}

export const SeriesDisplay: React.FC<SeriesDisplayProps> = ({
  series,
  podcasts,
  defaultExpanded = false,
  showAllEpisodes = false,
  maxEpisodesPreview = 5,
}) => {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded || showAllEpisodes)
  const [showAll, setShowAll] = useState(showAllEpisodes)
  const { currentTrack, isPlaying } = useAudioPlayer()

  // Filter and sort episodes for this series
  const seriesEpisodes = sortPodcastsBySeries(
    podcasts.filter(
      (podcast) =>
        typeof podcast.playlist === 'object' &&
        podcast.playlist?.id === series.id &&
        podcast.isPublished,
    ),
  )

  const displayedEpisodes = showAll ? seriesEpisodes : seriesEpisodes.slice(0, maxEpisodesPreview)
  const hasMoreEpisodes = seriesEpisodes.length > maxEpisodesPreview

  // Calculate series stats
  // Duration removed from Podcast type
  const latestEpisode = seriesEpisodes.at(-1)
  const firstEpisode = seriesEpisodes[0]

  // Get representative cover image (from latest episode or first episode)
  const seriesCoverImage = getPodcastCoverImage(latestEpisode || firstEpisode)

  if (seriesEpisodes.length === 0) {
    return null
  }

  return (
    <div className="overflow-hidden rounded-[3px] border border-gray-200 bg-white shadow-[0_2px_10px_rgba(26,22,107,0.07)]">
      {/* Series Header */}
      <div className="border-t-2 border-[#fd5202] bg-[#f4f4f7]">
        <div className="p-6 sm:p-8">
          <div className="flex items-start gap-5">
            {/* Series Cover */}
            <div className="flex-shrink-0">
              <div className="relative h-20 w-20 overflow-hidden rounded-[3px] sm:h-24 sm:w-24">
                {seriesCoverImage ? (
                  <Image
                    src={seriesCoverImage}
                    alt={series.name}
                    fill
                    className="object-cover"
                    sizes="96px"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-[#1a166b]">
                    <Music className="h-10 w-10 text-[#fd5202]" />
                  </div>
                )}
              </div>
            </div>

            {/* Series Info */}
            <div className="min-w-0 flex-grow">
              <div className="mb-3 flex items-start justify-between gap-3">
                <div className="space-y-2">
                  <span className="inline-flex rounded-[2px] bg-[#fd5202] px-2.5 py-1 font-display text-[11px] font-bold uppercase tracking-wide text-white">
                    Podcast Series
                  </span>

                  <h2 className="font-serif text-xl font-bold leading-tight text-[#1a166b] sm:text-2xl">
                    <Link
                      href={`/podcasts/series/${series.slug}`}
                      className="transition-colors hover:text-[#fd5202]"
                    >
                      {series.name}
                    </Link>
                  </h2>
                </div>

                {/* Expand/Collapse Button */}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsExpanded(!isExpanded)}
                  className="flex h-9 flex-shrink-0 items-center gap-2 rounded-[3px] bg-white px-3 font-display text-xs font-bold uppercase tracking-wide text-gray-600 transition-all hover:bg-[#fd5202]/10 hover:text-[#fd5202]"
                >
                  {isExpanded ? (
                    <>
                      Hide <ChevronDown className="w-4 h-4" />
                    </>
                  ) : (
                    <>
                      Episodes <ChevronRight className="w-4 h-4" />
                    </>
                  )}
                </Button>
              </div>

              {/* Series Stats */}
              <div className="flex flex-wrap items-center gap-5 text-sm">
                <div className="flex items-center gap-2 text-gray-600">
                  <span className="h-1.5 w-1.5 bg-[#fd5202]" />
                  <span className="font-medium">{seriesEpisodes.length} episodes</span>
                </div>

                {latestEpisode && (
                  <div className="flex items-center gap-2 text-gray-600">
                    <Calendar className="w-4 h-4 text-[#fd5202]" />
                    <span>
                      Latest: {formatTimeAgo(latestEpisode.publishedAt || latestEpisode.createdAt)}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Episodes List */}
      {isExpanded && (
        <div className="border-t border-gray-200">
          <div className="space-y-2 py-2">
            {displayedEpisodes.map((podcast, index) => {
              const coverImageUrl = getPodcastCoverImage(podcast)
              const audioUrl = getPodcastAudioUrl(podcast)
              const peopleInvolved = formatPeopleInvolved(podcast.peopleInvolved)
              const isCurrentTrack = currentTrack?.id === `podcast-${podcast.id}`

              // Create AudioTrack for this episode
              const audioTrack: AudioTrack | null = audioUrl
                ? {
                    id: `podcast-${podcast.id}`,
                    title: podcast.title,
                    artist: peopleInvolved,
                    src: audioUrl,
                    duration: undefined, // Duration removed
                    thumbnail: coverImageUrl || undefined,
                  }
                : null

              return (
                <div
                  key={podcast.id}
                  className="group mx-4 rounded-[3px] border border-gray-200 bg-white transition-all duration-300 hover:border-[#fd5202]/40 hover:shadow-[0_2px_10px_rgba(26,22,107,0.07)]"
                >
                  <div className="p-4 sm:p-5">
                    <div className="flex items-center gap-4">
                      {/* Episode Number */}
                      <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-[2px] bg-[#1a166b]">
                        <span className="font-display text-sm font-bold text-white">
                          {podcast.episodeNumber || seriesEpisodes.length - index}
                        </span>
                      </div>

                      {/* Episode Cover */}
                      <div className="flex-shrink-0">
                        <div className="relative h-16 w-16 overflow-hidden rounded-[3px]">
                          {coverImageUrl ? (
                            <Image
                              src={coverImageUrl}
                              alt={podcast.title}
                              fill
                              className="object-cover transition-transform duration-300 group-hover:scale-110"
                              sizes="64px"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center bg-[#1a166b]">
                              <Headphones className="h-6 w-6 text-[#fd5202]" />
                            </div>
                          )}

                          {/* Play overlay */}
                          <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-white/90">
                              {isCurrentTrack && isPlaying ? (
                                <Pause className="w-3 h-3 text-[#fd5202]" />
                              ) : (
                                <Play className="w-3 h-3 text-[#fd5202] ml-0.5" />
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Episode Info */}
                      <div className="min-w-0 flex-grow space-y-2">
                        <div className="flex items-start justify-between gap-3">
                          <h4 className="line-clamp-2 font-serif text-base font-bold leading-tight text-[#1a166b] transition-colors duration-300 group-hover:text-[#fd5202]">
                            <Link
                              href={`/podcasts/${podcast.slug}`}
                              className="transition-colors duration-300 hover:text-[#fd5202]"
                            >
                              {podcast.title}
                            </Link>
                          </h4>

                          <div className="flex items-center gap-2 flex-shrink-0" />
                        </div>

                        <div className="flex items-center gap-4 text-sm text-gray-500">
                          <div className="flex items-center gap-1">
                            <Users className="w-3 h-3" />
                            <span className="truncate max-w-32">{peopleInvolved}</span>
                          </div>

                          <div className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            <span>{formatTimeAgo(podcast.publishedAt || podcast.createdAt)}</span>
                          </div>

                          {podcast.playCount && podcast.playCount > 0 && (
                            <div className="flex items-center gap-1">
                              <Headphones className="w-3 h-3" />
                              <span>{podcast.playCount.toLocaleString()}</span>
                            </div>
                          )}
                        </div>

                        {podcast.description && (
                          <p className="line-clamp-2 text-sm leading-relaxed text-gray-600">
                            {podcast.description}
                          </p>
                        )}
                      </div>

                      {/* Play Controls */}
                      <div className="flex-shrink-0">
                        {audioTrack && <AudioTrigger track={audioTrack} variant="icon" size="sm" />}
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Show More/Less Buttons */}
          {hasMoreEpisodes && (
            <div className="p-6 pt-4">
              {showAll ? (
                <div className="text-center">
                  <Button
                    variant="ghost"
                    onClick={() => setShowAll(false)}
                    className="h-11 rounded-[3px] px-8 font-display text-xs font-bold uppercase tracking-wide text-gray-600 transition-all hover:bg-[#fd5202]/10 hover:text-[#fd5202]"
                  >
                    Show less
                  </Button>
                </div>
              ) : (
                <div className="text-center">
                  <Button
                    onClick={() => setShowAll(true)}
                    className="h-11 rounded-[3px] bg-[#fd5202] px-8 font-display text-xs font-bold uppercase tracking-wide text-white transition-all hover:bg-[#c43d02]"
                  >
                    Show {seriesEpisodes.length - maxEpisodesPreview} more episodes
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
