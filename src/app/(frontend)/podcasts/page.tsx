import React, { Suspense } from 'react'
import type { Metadata } from 'next'
import { PodcastList } from '@/components/podcasts/PodcastList'
import { PlaylistGrid } from '@/components/podcasts/PlaylistGrid'
import { Skeleton } from '@/components/ui/skeleton'
import siteConfig, { sharedMetadata } from '@/app/shared-metadata'
import ErrorFallback from '@/components/ErrorFallback'
import { getPodcasts, getCategories, getPlaylists, getPlaylistById } from '@/lib/podcast-actions'

export const metadata: Metadata = {
  ...sharedMetadata,
  title: 'Podcasts | ADN TV News - African Voices & Stories',
  description:
    'Listen to engaging podcasts featuring African voices, stories, and perspectives. In-depth discussions on politics, culture, business, and current affairs across the continent.',
  openGraph: {
    ...sharedMetadata.openGraph,
    title: 'Podcasts | ADN TV News - African Voices & Stories',
    description:
      'Listen to engaging podcasts featuring African voices, stories, and perspectives. In-depth discussions on politics, culture, business, and current affairs across the continent.',
    url: new URL('/podcasts', siteConfig.url).toString(),
    type: 'website',
    images: [
      {
        url: '/logo.png',
        width: 1200,
        height: 630,
        alt: 'ADN TV News - African Podcasts & Audio Stories',
      },
    ],
  },
  twitter: {
    ...sharedMetadata.twitter,
    title: 'Podcasts | ADN TV News - African Voices & Stories',
    description:
      'Listen to engaging podcasts featuring African voices, stories, and perspectives. In-depth discussions on politics, culture, business, and current affairs across the continent.',
    images: ['/logo.png'],
  },
  keywords: [
    'African podcasts',
    'East Africa podcasts',
    'Somalia podcasts',
    'Kenya podcasts',
    'Ethiopia podcasts',
    'African voices',
    'African stories',
    'African politics podcast',
    'African business podcast',
    'Horn of Africa',
    'ADN TV News',
    'African perspectives',
  ],
  alternates: {
    canonical: new URL('/podcasts', siteConfig.url).toString(),
  },
}

export const revalidate = 60

interface PodcastsPageProps {
  searchParams?: Promise<{
    search?: string
    page?: string
    category?: string
    playlist?: string
    sort?: string
  }>
}

const PodcastsPageSkeleton = () => {
  return (
    <div className="container mx-auto px-4 py-6 md:pt-4 md:pb-12 ">
      <div className="mb-6 sm:mb-8 md:mb-10">
        <Skeleton className="h-8 w-48 mb-2 rounded" />
        <Skeleton className="h-5 w-96 rounded" />
      </div>

      <div className="bg-gray-50 rounded-lg p-4 mb-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
          <Skeleton className="h-10 rounded" />
          <Skeleton className="h-10 rounded" />
          <Skeleton className="h-10 rounded" />
          <Skeleton className="h-10 rounded" />
        </div>
        <Skeleton className="h-10 w-full rounded" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {Array.from({ length: 8 }, (_, i) => `skeleton-${Math.random()}-${i}`).map((id) => (
          <div key={id} className="space-y-3">
            <Skeleton className="aspect-square rounded-lg" />
            <Skeleton className="h-4 w-3/4 rounded" />
            <Skeleton className="h-3 w-1/2 rounded" />
          </div>
        ))}
      </div>
    </div>
  )
}

export default async function PodcastsPage({ searchParams }: Readonly<PodcastsPageProps>) {
  const resolvedSearchParams = searchParams ? await searchParams : {}
  const page = Number.parseInt(resolvedSearchParams.page ?? '1', 10)
  const searchTerm = resolvedSearchParams.search ?? ''
  const category = resolvedSearchParams.category ?? 'all'
  const playlist = resolvedSearchParams.playlist ?? 'all'
  const sortBy = resolvedSearchParams.sort ?? 'newest'

  // If we are on the root page without any filters, show the playlists grid
  const isRootPage =
    !resolvedSearchParams.playlist && !resolvedSearchParams.search && !resolvedSearchParams.category

  if (isRootPage) {
    try {
      const playlists = await getPlaylists()
      return (
        <main className="bg-[#f4f4f7] min-h-screen">
          <div className="container mx-auto px-4 py-8 sm:py-10">
            <div className="mb-6 flex items-center gap-3 sm:mb-8">
              <span className="h-8 w-1.5 bg-[#fd5202]" />
              <h1 className="font-display text-2xl font-extrabold uppercase tracking-tight text-[#1a166b] sm:text-3xl md:text-4xl">
                Podcast Playlists
              </h1>
            </div>
            <PlaylistGrid playlists={playlists} />
          </div>
        </main>
      )
    } catch (error) {
      console.error('Error loading playlists:', error)
      // Fallback to podcast list if playlists fail
    }
  }

  let pageTitle = 'Podcasts'
  if (playlist && playlist !== 'all') {
    const playlistData = await getPlaylistById(playlist)
    if (playlistData) {
      pageTitle = playlistData.name
    }
  }

  try {
    const [podcastsData, categories, playlists] = await Promise.all([
      getPodcasts({
        page,
        limit: 20,
        searchTerm,
        category,
        playlist,
        sortBy,
      }),
      getCategories(),
      getPlaylists(),
    ])

    return (
      <main className="bg-[#f4f4f7] min-h-screen">
        <Suspense fallback={<PodcastsPageSkeleton />}>
          <PodcastList
            podcasts={podcastsData.docs}
            title={pageTitle}
            showFilters={true}
            showSearch={true}
            className="w-full"
            allCategories={categories.map((c) => ({ id: c.id, name: c.name }))}
            allPlaylists={playlists.map((p) => ({ id: p.id, name: p.name }))}
          />
        </Suspense>

        {podcastsData.totalPages > 1 && (
          <div className="mt-12 flex justify-center">
            <p className="text-sm text-gray-600">
              Page {podcastsData.page} of {podcastsData.totalPages} • {podcastsData.totalDocs} total
              episodes
            </p>
          </div>
        )}
      </main>
    )
  } catch (error) {
    console.error('Error loading podcasts:', error)

    return (
      <main className="bg-[#f4f4f7] min-h-screen">
        <ErrorFallback
          title="Podcasts Unavailable"
          message="We're having trouble loading the podcast content. Please try again later."
        />
      </main>
    )
  }
}
