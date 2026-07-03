'use client'

import React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Music, PlayCircle } from 'lucide-react'
import { PlaylistWithCount } from '@/lib/podcast-actions'

interface PlaylistGridProps {
  playlists: PlaylistWithCount[]
}

export const PlaylistGrid: React.FC<PlaylistGridProps> = ({ playlists }) => {
  if (playlists.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-[3px] bg-[#1a166b]">
          <Music className="h-8 w-8 text-[#fd5202]" />
        </div>
        <h3 className="font-display text-xl font-extrabold uppercase tracking-tight text-[#1a166b]">
          No playlists found
        </h3>
        <p className="mt-2 text-gray-500">There are currently no podcast playlists available.</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
      {playlists.map((playlist) => {
        const imageUrl =
          typeof playlist.image === 'object' && playlist.image?.url ? playlist.image.url : null

        return (
          <Link
            key={playlist.id}
            href={`/podcasts?playlist=${playlist.id}`}
            className="group flex items-center overflow-hidden rounded-[3px] bg-white shadow-[0_2px_10px_rgba(26,22,107,0.07)] transition-shadow hover:shadow-[0_8px_22px_rgba(26,22,107,0.14)]"
          >
            <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden sm:h-24 sm:w-24">
              {imageUrl ? (
                <Image
                  src={imageUrl}
                  alt={playlist.name}
                  fill
                  sizes="(max-width: 640px) 80px, 96px"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-[#1a166b]/5">
                  <span className="font-display text-sm font-extrabold uppercase text-[#fd5202]">
                    ADN
                  </span>
                </div>
              )}
            </div>

            <div className="flex min-w-0 flex-1 flex-col justify-center p-3">
              <h3 className="line-clamp-2 font-serif text-sm font-bold leading-[1.2] text-[#1a166b] transition-colors group-hover:text-[#fd5202] sm:text-base">
                {playlist.name}
              </h3>
              <div className="mt-1.5 flex items-center gap-1.5 font-display text-[10px] font-bold uppercase tracking-wider text-[#fd5202]">
                <PlayCircle className="h-3 w-3" />
                <span>
                  {playlist.count} {playlist.count === 1 ? 'episode' : 'episodes'}
                </span>
              </div>
            </div>
          </Link>
        )
      })}
    </div>
  )
}
