import React from 'react'
import { HeadlineVideo } from '@/payload-types'
import { VideoCard } from './VideoCard'

interface VideoRecommendationsProps {
  videos: HeadlineVideo[]
}

export const VideoRecommendations: React.FC<VideoRecommendationsProps> = ({ videos }) => {
  if (videos.length === 0) {
    return (
      <aside className="rounded-3xl border border-gray-100 bg-white p-6 text-center shadow-md">
        <p className="text-xs font-semibold uppercase tracking-wide text-[#fd5202]">Next up</p>
        <h2 className="mt-2 text-lg font-bold text-gray-900">Recommended Videos</h2>
        <p className="mt-3 text-sm text-gray-500">
          We will surface suggestions once more videos are available.
        </p>
      </aside>
    )
  }

  return (
    <aside className="mt-6 lg:mt-0 space-y-4 rounded-3xl border border-gray-100 bg-white p-4 shadow-md">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-[#fd5202]">Next up</p>
          <h2 className="text-lg font-bold text-gray-900">Recommended Videos</h2>
        </div>
        <span className="text-xs text-gray-500">{videos.length} picks</span>
      </div>
      <div className="space-y-3">
        {videos.map((video) => (
          <VideoCard key={video.id} video={video} variant="list" />
        ))}
      </div>
    </aside>
  )
}
