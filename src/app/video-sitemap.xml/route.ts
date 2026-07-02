import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@/payload.config'
import { siteConfig } from '@/app/shared-metadata'
import type { HeadlineVideo, Podcast } from '@/payload-types'
import { isBuildSkippingDb } from '@/lib/build-flags'

export const revalidate = 3600

const escapeXml = (str: string): string =>
  str
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')

// Helper to ensure URL is absolute
const ensureAbsoluteUrl = (url: string, baseUrl: string): string => {
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url
  }
  // Handle relative URLs
  if (url.startsWith('/')) {
    return `${baseUrl}${url}`
  }
  return `${baseUrl}/${url}`
}

const getMediaUrl = (video: HeadlineVideo, baseUrl: string): string | null => {
  // HeadlineVideos have url field for the video content
  if (video.url) {
    return ensureAbsoluteUrl(video.url, baseUrl)
  }
  return null
}

const getThumbnailUrl = (video: HeadlineVideo, baseUrl: string): string | null => {
  if (video.thumbnailURL) {
    return ensureAbsoluteUrl(video.thumbnailURL, baseUrl)
  }

  // Fallback: try to get thumbnail from the thumbnail relation
  if (typeof video.thumbnail === 'object' && video.thumbnail) {
    const media = video.thumbnail
    if (media.url) {
      return ensureAbsoluteUrl(media.url, baseUrl)
    }
    if (media.filename) {
      return `${baseUrl}/api/media/file/${encodeURIComponent(media.filename)}`
    }
  }

  return null
}

const getPodcastThumbnailUrl = (podcast: Podcast, baseUrl: string): string | null => {
  // Try coverImage first
  if (typeof podcast.coverImage === 'object' && podcast.coverImage) {
    const media = podcast.coverImage
    if (media.url) {
      return ensureAbsoluteUrl(media.url, baseUrl)
    }
    if (media.filename) {
      return `${baseUrl}/api/media/file/${encodeURIComponent(media.filename)}`
    }
  }

  return null
}

const getPodcastMediaUrl = (podcast: Podcast, baseUrl: string): string | null => {
  if (typeof podcast.media === 'object' && podcast.media) {
    const asset = podcast.media
    if (asset.url) {
      return ensureAbsoluteUrl(asset.url, baseUrl)
    }
  }
  return null
}

const generateHeadlineVideoEntry = (video: HeadlineVideo, baseUrl: string): string | null => {
  const pageUrl = `${baseUrl}/videos/${video.id}`
  const thumbnailUrl = getThumbnailUrl(video, baseUrl)
  const contentUrl = getMediaUrl(video, baseUrl)

  // Google requires at least thumbnail_loc and content_loc (actual video URL)
  // We MUST have both a valid thumbnail AND a valid content URL
  if (!thumbnailUrl || !contentUrl) return null

  const title = escapeXml(video.title || 'Untitled Video')
  const description = escapeXml(video.description || video.title || 'Video from Dawan Africa')

  let videoTags = `
      <video:thumbnail_loc>${escapeXml(thumbnailUrl)}</video:thumbnail_loc>
      <video:title>${title}</video:title>
      <video:description>${description}</video:description>
      <video:content_loc>${escapeXml(contentUrl)}</video:content_loc>`

  // Add view count if available
  if (video.views && video.views > 0) {
    videoTags += `
      <video:view_count>${video.views}</video:view_count>`
  }

  // Publication date
  videoTags += `
      <video:publication_date>${new Date(video.createdAt).toISOString()}</video:publication_date>`

  // Family friendly - assuming all content is family friendly
  videoTags += `
      <video:family_friendly>yes</video:family_friendly>`

  // Live status
  videoTags += `
      <video:live>no</video:live>`

  // Uploader info
  videoTags += `
      <video:uploader info="${escapeXml(baseUrl)}">Dawan Africa</video:uploader>`

  return `  <url>
    <loc>${escapeXml(pageUrl)}</loc>
    <video:video>${videoTags}
    </video:video>
  </url>`
}

const generatePodcastVideoEntry = (podcast: Podcast, baseUrl: string): string | null => {
  // Only include video-type podcasts
  if (podcast.mediaType !== 'video') return null

  const pageUrl = `${baseUrl}/podcasts/${podcast.slug}`
  const thumbnailUrl = getPodcastThumbnailUrl(podcast, baseUrl)
  const contentUrl = getPodcastMediaUrl(podcast, baseUrl)

  // Google requires at least thumbnail_loc and content_loc (actual video URL)
  // We MUST have both a valid thumbnail AND a valid content URL
  if (!thumbnailUrl || !contentUrl) return null

  const title = escapeXml(podcast.title || 'Untitled Podcast')
  const description = escapeXml(podcast.description || podcast.title || 'Podcast from Dawan Africa')

  let videoTags = `
      <video:thumbnail_loc>${escapeXml(thumbnailUrl)}</video:thumbnail_loc>
      <video:title>${title}</video:title>
      <video:description>${description}</video:description>
      <video:content_loc>${escapeXml(contentUrl)}</video:content_loc>`

  // Add play count if available
  if (podcast.playCount && podcast.playCount > 0) {
    videoTags += `
      <video:view_count>${podcast.playCount}</video:view_count>`
  }

  // Publication date
  const pubDate = podcast.publishedAt || podcast.createdAt
  videoTags += `
      <video:publication_date>${new Date(pubDate).toISOString()}</video:publication_date>`

  // Family friendly - assuming all content is family friendly
  videoTags += `
      <video:family_friendly>yes</video:family_friendly>`

  // Live status
  videoTags += `
      <video:live>no</video:live>`

  // Uploader info - use host name if available
  const host = podcast.peopleInvolved?.find((p) => p.role === 'host')
  const uploaderName = host?.name || 'Dawan Africa'
  videoTags += `
      <video:uploader info="${escapeXml(baseUrl)}">${escapeXml(uploaderName)}</video:uploader>`

  return `  <url>
    <loc>${escapeXml(pageUrl)}</loc>
    <video:video>${videoTags}
    </video:video>
  </url>`
}

export async function GET() {
  // Check if we're in Docker build mode with dummy DB
  if (isBuildSkippingDb) {
    return new NextResponse(
      '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>',
      {
        headers: { 'Content-Type': 'application/xml' },
      },
    )
  }

  const payload = await getPayload({ config })
  const baseUrl = siteConfig.url

  try {
    // Fetch all headline videos
    const headlineVideosResponse = await payload.find({
      collection: 'headlineVideos',
      limit: 50000,
    })

    // Fetch all published video-type podcasts
    const podcastsResponse = await payload.find({
      collection: 'podcasts',
      where: {
        and: [{ isPublished: { equals: true } }, { mediaType: { equals: 'video' } }],
      },
      limit: 50000,
    })

    const headlineVideoEntries = headlineVideosResponse.docs
      .map((video) => generateHeadlineVideoEntry(video, baseUrl))
      .filter((entry): entry is string => entry !== null)

    const podcastVideoEntries = podcastsResponse.docs
      .map((podcast) => generatePodcastVideoEntry(podcast, baseUrl))
      .filter((entry): entry is string => entry !== null)

    const allEntries = [...headlineVideoEntries, ...podcastVideoEntries].join('\n')

    const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">
${allEntries}
</urlset>`

    return new NextResponse(sitemap, {
      headers: {
        'Content-Type': 'application/xml',
        'Cache-Control': 'public, max-age=3600, s-maxage=3600',
      },
    })
  } catch (error) {
    console.error('Error generating video sitemap:', error)
    return new NextResponse('Error generating video sitemap', { status: 500 })
  }
}
