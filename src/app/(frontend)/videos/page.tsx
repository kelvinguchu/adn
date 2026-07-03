import React from 'react'
import type { Metadata } from 'next'
import { VideoSearchBar } from '@/components/videos/VideoSearchBar'
import { VideoCard } from '@/components/videos/VideoCard'
import { getVideos } from '@/lib/video-actions'
import siteConfig, { sharedMetadata } from '@/app/shared-metadata'

export const metadata: Metadata = {
  ...sharedMetadata,
  title: 'Videos ',
  description:
    'Stream the latest video explainers, interviews, and reports from across the continent.',
  openGraph: {
    ...sharedMetadata.openGraph,
    title: 'Videos ',
    description:
      'Stream the latest video explainers, interviews, and reports from across the continent.',
    url: new URL('/videos', siteConfig.url).toString(),
    type: 'website',
  },
  alternates: {
    canonical: new URL('/videos', siteConfig.url).toString(),
  },
}

export const revalidate = 60

interface VideosPageProps {
  searchParams?: Promise<{
    search?: string
  }>
}

export default async function VideosPage({ searchParams }: Readonly<VideosPageProps>) {
  const resolvedParams = searchParams ? await searchParams : {}
  const searchTerm = resolvedParams.search ?? ''

  const videos = await getVideos({ searchTerm, limit: 24 })

  return (
    <main className="min-h-screen bg-[#f4f4f7] pb-16">
      <section className="bg-[#1a166b]">
        <div className="container mx-auto flex flex-col gap-6 px-4 py-10 sm:py-14 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <span className="mb-3 flex items-center gap-2 font-display text-[11px] font-bold uppercase tracking-[0.25em] text-[#fd5202]">
              <span className="h-2 w-2 bg-[#fd5202]" />
              Watch
            </span>
            <h1 className="font-display text-4xl font-extrabold uppercase leading-[0.95] tracking-tight text-white sm:text-5xl md:text-6xl">
              Videos
            </h1>
            <p className="mt-4 max-w-xl text-sm text-white/60 sm:text-base">
              In-depth visual explainers, interviews, and on-the-ground reportage.
            </p>
          </div>
          <div className="w-full lg:max-w-md">
            <VideoSearchBar defaultValue={searchTerm} />
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 pt-8 sm:pt-10">
        {videos.docs.length === 0 ? (
          <div className="border border-dashed border-gray-300 bg-white p-12 text-center">
            <p className="font-display text-lg font-extrabold uppercase tracking-tight text-[#1a166b]">
              No videos yet
            </p>
            <p className="mt-2 text-sm text-gray-500">
              Try a different search or check back soon for fresh coverage.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 sm:gap-6 xl:grid-cols-3">
            {videos.docs.map((video) => (
              <VideoCard key={video.id} video={video} />
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
