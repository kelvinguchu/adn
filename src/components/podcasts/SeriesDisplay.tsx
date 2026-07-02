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
import { Badge } from '@/components/ui/badge'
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
    <div className="relative bg-white rounded-3xl border-0 shadow-xl shadow-slate-200/50 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-[#fd5202]/5 via-transparent to-slate-50/30" />

      {/* Series Header */}
      <div className="relative">
        {/* Background Image */}
        {seriesCoverImage && (
          <div className="absolute inset-0 h-40">
            <Image
              src={seriesCoverImage}
              alt={series.name}
              fill
              className="object-cover opacity-10 blur-sm"
              sizes="100vw"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-slate-900/20 to-white" />
          </div>
        )}

        <div className="relative p-8 pb-6">
          <div className="flex items-start gap-6">
            {/* Series Cover */}
            <div className="flex-shrink-0">
              <div className="relative w-24 h-24 rounded-2xl overflow-hidden shadow-2xl shadow-slate-900/20">
                {seriesCoverImage ? (
                  <Image
                    src={seriesCoverImage}
                    alt={series.name}
                    fill
                    className="object-cover"
                    sizes="96px"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#fd5202]/20 via-[#fd5202]/10 to-[#fd5202]/5 flex items-center justify-center">
                    <Music className="w-10 h-10 text-[#fd5202]" />
                  </div>
                )}
              </div>
            </div>

            {/* Series Info */}
            <div className="flex-grow min-w-0">
              <div className="flex items-start justify-between mb-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <Badge className="bg-[#fd5202]/10 text-[#fd5202] border-[#fd5202]/20 font-medium">
                      Podcast Series
                    </Badge>
                  </div>

                  <h2 className="text-2xl font-bold text-slate-900 leading-tight">
                    <Link
                      href={`/podcasts/series/${series.slug}`}
                      className="hover:text-[#fd5202] transition-colors duration-300"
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
                  className="flex items-center gap-2 h-10 px-4 rounded-full bg-slate-100/80 backdrop-blur-sm text-slate-600 hover:bg-[#fd5202]/10 hover:text-[#fd5202] transition-all duration-300"
                >
                  {isExpanded ? (
                    <>
                      Hide Episodes <ChevronDown className="w-4 h-4" />
                    </>
                  ) : (
                    <>
                      Show Episodes <ChevronRight className="w-4 h-4" />
                    </>
                  )}
                </Button>
              </div>

              {/* Series Stats */}
              <div className="flex flex-wrap items-center gap-6 text-sm">
                <div className="flex items-center gap-2 text-slate-600">
                  <div className="w-2 h-2 rounded-full bg-[#fd5202]" />
                  <span className="font-medium">{seriesEpisodes.length} episodes</span>
                </div>

                {latestEpisode && (
                  <div className="flex items-center gap-2 text-slate-600">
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
        <div className="relative">
          <div className="px-8 pb-2">
            <div className="h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent" />
          </div>

          <div className="space-y-2">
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
                  className="group mx-6 rounded-2xl border border-slate-200/60 hover:border-[#fd5202]/30 hover:shadow-lg hover:shadow-[#fd5202]/10 bg-white/60 backdrop-blur-sm transition-all duration-300"
                >
                  <div className="p-5">
                    <div className="flex items-center gap-4">
                      {/* Episode Number */}
                      <div className="flex-shrink-0 w-10 h-10 rounded-full bg-[#fd5202]/10 flex items-center justify-center">
                        <span className="text-sm font-bold text-[#fd5202]">
                          {podcast.episodeNumber || seriesEpisodes.length - index}
                        </span>
                      </div>

                      {/* Episode Cover */}
                      <div className="flex-shrink-0">
                        <div className="relative w-16 h-16 rounded-xl overflow-hidden shadow-md">
                          {coverImageUrl ? (
                            <Image
                              src={coverImageUrl}
                              alt={podcast.title}
                              fill
                              className="object-cover group-hover:scale-110 transition-transform duration-300"
                              sizes="64px"
                            />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-br from-[#fd5202]/20 via-[#fd5202]/10 to-[#fd5202]/5 flex items-center justify-center">
                              <Headphones className="w-6 h-6 text-[#fd5202]" />
                            </div>
                          )}

                          {/* Play overlay */}
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                            <div className="w-6 h-6 rounded-full bg-white/90 flex items-center justify-center">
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
                      <div className="flex-grow min-w-0 space-y-2">
                        <div className="flex items-start justify-between gap-3">
                          <h4 className="font-semibold text-slate-900 text-base line-clamp-2 leading-tight group-hover:text-[#fd5202] transition-colors duration-300">
                            <Link
                              href={`/podcasts/${podcast.slug}`}
                              className="hover:text-[#fd5202] transition-colors duration-300"
                            >
                              {podcast.title}
                            </Link>
                          </h4>

                          <div className="flex items-center gap-2 flex-shrink-0" />
                        </div>

                        <div className="flex items-center gap-4 text-sm text-slate-500">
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
                          <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed">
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
                    className="text-slate-600 hover:text-[#fd5202] h-11 px-8 rounded-full hover:bg-[#fd5202]/10 transition-all duration-300"
                  >
                    Show less
                  </Button>
                </div>
              ) : (
                <div className="text-center">
                  <Button
                    onClick={() => setShowAll(true)}
                    className="bg-[#fd5202] hover:bg-[#fd5202]/90 text-white h-11 px-8 rounded-full shadow-lg hover:shadow-xl hover:shadow-[#fd5202]/30 transition-all duration-300"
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
