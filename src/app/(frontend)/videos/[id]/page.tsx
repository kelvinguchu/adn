import React from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { VideoHero } from '@/components/videos/VideoHero'
import { VideoRecommendations } from '@/components/videos/VideoRecommendations'
import { getVideoById, getVideos } from '@/lib/video-actions'
import siteConfig, { sharedMetadata } from '@/app/shared-metadata'

interface VideoDetailPageProps {
  readonly params: Promise<{ readonly id: string }>
}

export async function generateMetadata({ params }: VideoDetailPageProps): Promise<Metadata> {
  const { id } = await params
  const video = await getVideoById(id)

  if (!video) {
    return {
      ...sharedMetadata,
      title: 'Video not found | ADN TV News',
      robots: { index: false, follow: false },
    }
  }

  const description = video.description ?? 'Watch the latest episode from ADN TV News.'

  return {
    ...sharedMetadata,
    title: `${video.title} | Videos`,
    description,
    openGraph: {
      ...sharedMetadata.openGraph,
      title: `${video.title} | Videos`,
      description,
      url: new URL(`/videos/${video.id}`, siteConfig.url).toString(),
      type: 'video.other',
      images: video.thumbnailURL
        ? [
            {
              url: video.thumbnailURL,
              width: 1280,
              height: 720,
              alt: video.title,
            },
          ]
        : sharedMetadata.openGraph?.images,
    },
  }
}

export default async function VideoDetailPage({ params }: VideoDetailPageProps) {
  const { id } = await params
  const video = await getVideoById(id)

  if (!video) {
    notFound()
  }

  const recommendationsResponse = await getVideos({ limit: 6 })
  const recommendations = recommendationsResponse.docs
    .filter((item) => item.id !== video.id)
    .slice(0, 5)

  return (
    <main className="min-h-screen bg-[#f4f4f7] pb-16">
      {/* Video section - edge-to-edge on mobile */}
      <div className="lg:container lg:mx-auto lg:px-4 lg:pt-6">
        <div className="flex flex-col lg:grid lg:gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
          <VideoHero video={video} />

          {/* Recommendations - add padding on mobile since video is edge-to-edge */}
          <div className="px-4 lg:px-0">
            <VideoRecommendations videos={recommendations} />
          </div>
        </div>
      </div>
    </main>
  )
}
