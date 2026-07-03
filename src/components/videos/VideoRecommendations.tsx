import React from 'react'
import { HeadlineVideo } from '@/payload-types'
import { VideoCard } from './VideoCard'

interface VideoRecommendationsProps {
  videos: HeadlineVideo[]
}

export const VideoRecommendations: React.FC<VideoRecommendationsProps> = ({ videos }) => {
  if (videos.length === 0) {
    return (
      <aside className="border border-gray-200 bg-white p-6 text-center">
        <p className="font-display text-[11px] font-bold uppercase tracking-[0.2em] text-[#fd5202]">
          Next Up
        </p>
        <h2 className="mt-2 font-display text-lg font-extrabold uppercase tracking-tight text-[#1a166b]">
          Recommended Videos
        </h2>
        <p className="mt-3 text-sm text-gray-500">
          We will surface suggestions once more videos are available.
        </p>
      </aside>
    )
  }

  return (
    <aside className="mt-6 space-y-4 lg:mt-0">
      <div className="mb-1 flex items-center gap-2.5 border-b-2 border-[#1a166b] pb-2">
        <span className="h-2.5 w-2.5 bg-[#fd5202]" />
        <h2 className="font-display text-sm font-extrabold uppercase tracking-[0.15em] text-[#1a166b]">
          Next Up
        </h2>
        <span className="ml-auto font-display text-[10px] font-bold uppercase tracking-wider text-gray-400">
          {videos.length} picks
        </span>
      </div>
      <div className="space-y-3">
        {videos.map((video) => (
          <VideoCard key={video.id} video={video} variant="list" />
        ))}
      </div>
    </aside>
  )
}
