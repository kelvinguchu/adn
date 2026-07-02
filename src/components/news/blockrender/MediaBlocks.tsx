import React, { Suspense } from 'react'
import Image from 'next/image'
import type { Media, HeadlineVideo } from '@/payload-types'
import { FileText } from 'lucide-react'
import { LexicalContent } from './BlockUtils'
import ImageStructuredData from '@/components/structured-data/ImageStructuredData'
import { VideoClient } from './VideoClient'

type MediaValue = Media | string | null
type VideoValue = HeadlineVideo | string | null

const resolvePageUrl = (): string => {
  if (typeof globalThis === 'undefined') {
    return ''
  }

  const location = (globalThis as { location?: Location }).location
  return location?.href ?? ''
}

interface ImageBlockProps {
  image: MediaValue
  altText?: string
}

interface CoverBlockProps {
  image?: MediaValue
  heading?: LexicalContent | string | null
  subheading?: string
  hideTextOverlay?: boolean
}

interface VideoBlockProps {
  video?: VideoValue
  autoplay?: boolean
  muted?: boolean
  controls?: boolean
  loop?: boolean
}

export const ImageBlock: React.FC<ImageBlockProps> = ({ image, altText }) => {
  const imageUrl = typeof image === 'string' ? null : image?.url
  const imageObj = typeof image === 'string' ? null : image
  const alt = altText ?? (typeof image === 'string' ? 'Image' : (imageObj?.alt ?? 'Article image'))

  if (!imageUrl) {
    return (
      <div className="my-8 p-8 border-2 border-dashed border-gray-300 rounded-lg text-center text-gray-500">
        <FileText className="h-12 w-12 mx-auto mb-2 text-gray-400" />
        [Image not available]
      </div>
    )
  }

  return (
    <>
      <figure className="mt-8">
        <Image
          src={imageUrl}
          alt={alt}
          width={imageObj?.width ?? 1200}
          height={imageObj?.height ?? 800}
          className="block w-full h-auto"
        />
        {imageObj?.caption && (
          <figcaption className="text-center text-sm text-gray-600 mt-3">
            {imageObj.caption}
          </figcaption>
        )}
      </figure>
      {imageObj && (
        <ImageStructuredData image={imageObj} pageUrl={resolvePageUrl()} siteName="Dawan Africa" />
      )}
    </>
  )
}

export const CoverBlock: React.FC<CoverBlockProps> = ({
  image,
  heading,
  subheading,
  hideTextOverlay,
}) => {
  const imageUrl = typeof image === 'string' ? null : image?.url
  const imageObj = typeof image === 'string' ? null : image

  // Extract heading text from Lexical data structure if available
  let headingText = 'Article Heading'

  if (heading && typeof heading === 'object') {
    // Try to extract from Lexical structure
    const lexicalHeading = heading
    if (lexicalHeading.root?.children?.[0]) {
      const firstChild = lexicalHeading.root.children[0]
      if (
        'children' in firstChild &&
        firstChild.children?.[0] &&
        'text' in firstChild.children[0]
      ) {
        headingText = String(firstChild.children[0].text)
      }
    }
  } else if (typeof heading === 'string') {
    headingText = heading
  }

  return (
    <div className="my-8 sm:my-10 md:my-12 relative rounded-xl overflow-hidden shadow-xl min-h-[300px] sm:min-h-[400px] md:min-h-[500px]">
      {imageUrl ? (
        // With image
        <>
          <Image
            src={imageUrl}
            alt={imageObj?.alt || headingText}
            fill
            className="object-cover"
            priority
            sizes="(min-width: 1280px) 1200px, 100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
        </>
      ) : (
        // Without image - gradient background
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900 via-indigo-800 to-purple-800"></div>
      )}

      {!hideTextOverlay && (
        <div className="relative z-10 flex flex-col justify-center items-center text-center h-full p-6 sm:p-10 md:p-16">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-6 max-w-3xl drop-shadow-md">
            {headingText}
          </h2>
          {subheading && (
            <p className="text-lg sm:text-xl md:text-2xl text-white/90 max-w-2xl font-light drop-shadow-sm">
              {subheading}
            </p>
          )}
        </div>
      )}

      {/* Visual elements */}
      <div className="absolute bottom-0 left-0 w-full h-8 bg-gradient-to-r from-white/0 via-white/10 to-white/0"></div>

      {/* Structured data for SEO */}
      {imageObj?.filename && (
        <ImageStructuredData image={imageObj} pageUrl={resolvePageUrl()} siteName="Dawan Africa" />
      )}
    </div>
  )
}

// Loading skeleton displayed while video metadata loads
export const VideoSkeleton: React.FC = () => (
  <div className="my-8">
    <div className="rounded-lg overflow-hidden shadow-lg bg-gray-100 animate-pulse">
      <div className="aspect-video bg-gray-200 flex items-center justify-center">
        <div className="w-16 h-16 bg-gray-300 rounded-full flex items-center justify-center">
          <div className="w-0 h-0 border-l-[12px] border-l-gray-400 border-y-[8px] border-y-transparent ml-1"></div>
        </div>
      </div>
    </div>
  </div>
)

// Video block component that handles different video input types
export const VideoBlock: React.FC<VideoBlockProps> = ({
  video,
  autoplay = false,
  muted = false,
  controls = true,
  loop = false,
}) => {
  const videoObj = typeof video === 'string' ? null : video
  const videoUrl = typeof video === 'string' ? video : (videoObj?.url ?? null)
  const caption = videoObj?.description ?? videoObj?.title ?? undefined

  if (!videoUrl) {
    return (
      <div className="my-8 p-6 bg-gray-50 border border-gray-300 rounded-lg text-center">
        <FileText className="h-12 w-12 mx-auto mb-2 text-gray-400" />
        <p className="text-gray-600">Video not available</p>
      </div>
    )
  }

  // Video element handles its own loading states
  return (
    <Suspense fallback={<VideoSkeleton />}>
      <VideoClient
        videoUrl={videoUrl}
        caption={caption}
        autoplay={autoplay}
        muted={muted}
        controls={controls}
        loop={loop}
      />
    </Suspense>
  )
}
