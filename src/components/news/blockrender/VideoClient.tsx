'use client'

import React, { useEffect, useRef, useState } from 'react'
import { FileText } from 'lucide-react'
import type Hls from 'hls.js'

interface VideoClientProps {
  videoUrl: string
  caption?: string
  autoplay?: boolean
  muted?: boolean
  controls?: boolean
  loop?: boolean
}

const LoadingSkeleton: React.FC = () => (
  <div className="absolute inset-0 z-10">
    <div className="my-8">
      <div className="rounded-lg overflow-hidden shadow-lg bg-gray-100 animate-pulse">
        <div className="aspect-video bg-gray-200 flex items-center justify-center">
          <div className="w-16 h-16 bg-gray-300 rounded-full flex items-center justify-center">
            <div className="w-0 h-0 border-l-[12px] border-l-gray-400 border-y-[8px] border-y-transparent ml-1"></div>
          </div>
        </div>
      </div>
    </div>
  </div>
)

export const VideoClient: React.FC<VideoClientProps> = ({
  videoUrl,
  caption,
  autoplay = false,
  muted = false,
  controls = true,
  loop = false,
}) => {
  const [isLoading, setIsLoading] = useState(true)
  const [hasError, setHasError] = useState(false)
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const isHlsSource = /\.m3u8($|\?)/i.test(videoUrl)

  useEffect(() => {
    if (!isHlsSource) {
      return
    }

    const video = videoRef.current
    if (!video) {
      return
    }

    let hls: Hls | null = null
    let cancelled = false

    const attachNative = () => {
      video.src = videoUrl
      video.load()
    }

    const setup = async () => {
      if (video.canPlayType('application/vnd.apple.mpegurl')) {
        attachNative()
        return
      }

      try {
        const { default: HlsLib } = await import('hls.js')
        if (cancelled) return

        if (!HlsLib.isSupported()) {
          console.warn('HLS.js unsupported, falling back to native playback (may fail).')
          attachNative()
          return
        }

        hls = new HlsLib({ enableWorker: true, backBufferLength: 120 })
        hls.attachMedia(video)
        hls.on(HlsLib.Events.MEDIA_ATTACHED, () => {
          if (!cancelled) {
            hls?.loadSource(videoUrl)
          }
        })
        hls.on(HlsLib.Events.ERROR, (_event, data) => {
          if (data?.fatal) {
            console.error('Fatal HLS error', data)
            hls?.destroy()
            hls = null
            setHasError(true)
            setIsLoading(false)
          }
        })
      } catch (error) {
        console.error('Failed to initialize HLS.js', error)
        attachNative()
      }
    }

    setup()

    return () => {
      cancelled = true
      if (hls) {
        hls.destroy()
        hls = null
      }
    }
  }, [videoUrl, isHlsSource])

  return (
    <figure className="my-8">
      <div className="rounded-lg overflow-hidden shadow-lg bg-black relative">
        {isLoading && !hasError && <LoadingSkeleton />}

        {hasError && (
          <div className="aspect-video bg-gray-100 flex items-center justify-center">
            <div className="text-center text-gray-500">
              <FileText className="h-12 w-12 mx-auto mb-2" />
              <p>Unable to load video</p>
            </div>
          </div>
        )}

        <video
          ref={videoRef}
          src={isHlsSource ? undefined : videoUrl}
          autoPlay={autoplay}
          muted={muted}
          controls={controls}
          loop={loop}
          preload="metadata"
          playsInline
          className={`w-full h-auto transition-opacity duration-300 ${isLoading ? 'opacity-0' : 'opacity-100'}`}
          style={{ aspectRatio: '16 / 9' }}
          onLoadedMetadata={() => {
            setIsLoading(false)
          }}
          onError={() => {
            setIsLoading(false)
            setHasError(true)
          }}
          aria-label={caption ?? 'Video content'}
        >
          {!isHlsSource && <source src={videoUrl} type="video/mp4" />}
          <track
            kind="captions"
            label="Captions"
            srcLang="en"
            src="data:text/vtt;charset=utf-8,WEBVTT"
          />
          Your browser does not support the video tag.
        </video>
      </div>

      {caption && (
        <figcaption className="text-center text-gray-600 mt-3 text-sm">{caption}</figcaption>
      )}
    </figure>
  )
}
