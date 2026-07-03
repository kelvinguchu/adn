'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'
import type Hls from 'hls.js'
import { HeadlineVideo } from '@/payload-types'
import { formatTimeAgo } from '@/utils/dateUtils'
import { ChevronDown, ChevronUp, ThumbsUp, Eye } from 'lucide-react'
import { RichTextRenderer } from '@/components/news/blockrender/RichTextRenderer'
import { useAuth } from '@/contexts/AuthContext'
import { useRouter } from 'next/navigation'
import { MediaShare } from '../news/MediaShare'

interface VideoHeroProps {
  video: HeadlineVideo
}

interface LexicalNode {
  type?: string
  text?: string
  children?: LexicalNode[]
}

const extractTextFromLexical = (node: unknown): string => {
  if (!node || typeof node !== 'object') return ''
  const lexicalNode = node as LexicalNode

  if (lexicalNode.type === 'text') {
    return lexicalNode.text || ''
  }
  if (lexicalNode.children && Array.isArray(lexicalNode.children)) {
    return lexicalNode.children.map(extractTextFromLexical).join('')
  }
  return ''
}

const extractTextFromDescription = (description: unknown): string => {
  if (!description) return ''
  if (typeof description === 'string') {
    try {
      const parsed = JSON.parse(description)
      if (parsed?.root) {
        return extractTextFromLexical(parsed.root)
      }
    } catch {
      // Not JSON, treat as string. Remove HTML tags if any.
      return description.replaceAll(/<[^>]*>?/gm, '')
    }
    return description
  }

  const descObj = description as { root?: unknown }
  if (typeof description === 'object' && descObj.root) {
    return extractTextFromLexical(descObj.root)
  }
  return ''
}

export const VideoHero: React.FC<VideoHeroProps> = ({ video }) => {
  const router = useRouter()
  const { user: currentUser, isLoading: isLoadingUser } = useAuth()
  const publishedAgo = formatTimeAgo(video.createdAt)
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const videoUrl = video.url ?? ''
  const isHlsSource = useMemo(() => /\.m3u8($|\?)/i.test(videoUrl), [videoUrl])
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false)

  // View counting state
  const [hasCountedView, setHasCountedView] = useState(false)
  const [viewCount, setViewCount] = useState(video.views || 0)

  // Like state
  const [isLiked, setIsLiked] = useState(false)
  const [likeCount, setLikeCount] = useState(video.likes || 0)
  const [isUpdatingLike, setIsUpdatingLike] = useState(false)
  const [shareUrl, setShareUrl] = useState('')

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setShareUrl(window.location.href)
    }
  }, [])

  useEffect(() => {
    if (currentUser && video) {
      const likedVideoIds =
        currentUser.likedVideos?.map((v) => (typeof v === 'string' ? v : v.id)) || []
      setIsLiked(likedVideoIds.includes(video.id))
    } else {
      setIsLiked(false)
    }
  }, [currentUser, video])

  const handleTimeUpdate = () => {
    if (!videoRef.current || hasCountedView) return

    if (videoRef.current.currentTime > 10) {
      setHasCountedView(true)
      fetch(`/api/videos/${video.id}/increment-views`, { method: 'POST' })
        .then((res) => res.json())
        .then((data) => {
          if (data.success) {
            setViewCount(data.viewCount)
          }
        })
        .catch((err) => console.error('Failed to increment view count', err))
    }
  }

  const handleToggleLike = async () => {
    if (!currentUser) {
      router.push('/login?redirect_to=' + encodeURIComponent(globalThis.location.pathname))
      return
    }
    if (isUpdatingLike) return

    setIsUpdatingLike(true)
    // Optimistic update
    const previousLiked = isLiked
    const previousCount = likeCount
    setIsLiked(!previousLiked)
    setLikeCount((prev) => (previousLiked ? Math.max(0, prev - 1) : prev + 1))

    try {
      const res = await fetch(`/api/videos/${video.id}/like`, { method: 'POST' })
      const data = await res.json()
      if (!data.success) {
        throw new Error(data.error || 'Failed to toggle like')
      }
      // Sync with server response if needed, but optimistic update is usually enough
      setLikeCount(data.likeCount)
      setIsLiked(data.liked)
    } catch (error) {
      console.error('Error toggling like:', error)
      // Rollback
      setIsLiked(previousLiked)
      setLikeCount(previousCount)
    } finally {
      setIsUpdatingLike(false)
    }
  }

  useEffect(() => {
    const element = videoRef.current
    if (!element || !videoUrl) {
      return
    }

    let hls: Hls | null = null
    let cancelled = false

    const loadNativeSource = () => {
      if (element.src !== videoUrl) {
        element.src = videoUrl
        element.load()
      }
    }

    if (isHlsSource && !element.canPlayType('application/vnd.apple.mpegurl')) {
      ;(async () => {
        try {
          const { default: Hls } = await import('hls.js')
          if (cancelled) return

          if (!Hls.isSupported()) {
            loadNativeSource()
            return
          }

          hls = new Hls({ enableWorker: true, backBufferLength: 90 })
          hls.attachMedia(element)
          hls.on(Hls.Events.MEDIA_ATTACHED, () => {
            if (!cancelled) {
              hls?.loadSource(videoUrl)
            }
          })
          hls.on(Hls.Events.ERROR, (_event, data) => {
            if (data?.fatal) {
              console.error('Fatal HLS error in VideoHero', data)
              hls?.destroy()
              hls = null
            }
          })
        } catch (error) {
          console.error('Unable to initialize HLS.js in VideoHero', error)
          loadNativeSource()
        }
      })()
    } else {
      loadNativeSource()
    }

    return () => {
      cancelled = true
      if (hls) {
        hls.destroy()
        hls = null
      }
    }
  }, [videoUrl, isHlsSource])

  const fullText = useMemo(() => extractTextFromDescription(video.description), [video.description])

  const descriptionContent = useMemo(() => {
    if (typeof video.description === 'string') {
      try {
        const parsed = JSON.parse(video.description)
        if (parsed?.root) return parsed
      } catch {
        // ignore
      }
    }
    return video.description
  }, [video.description])

  return (
    <div className="flex flex-col gap-4">
      {/* Video Player Container - Edge-to-edge on mobile, contained on desktop */}
      <div className="sticky top-[105px] lg:top-0 z-50 lg:relative aspect-video w-full overflow-hidden bg-black lg:rounded-[3px]">
        {video.url ? (
          <video
            ref={videoRef}
            controls
            autoPlay
            poster={video.thumbnailURL ?? undefined}
            className="h-full w-full object-contain"
            src={!isHlsSource && videoUrl ? videoUrl : undefined}
            playsInline
            onTimeUpdate={handleTimeUpdate}
          >
            <track kind="captions" label="Hidden captions" src="data:text/vtt,%20" default />
            Your browser does not support embedded videos.
          </video>
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[#1a166b] font-display text-sm font-bold uppercase tracking-widest text-white/60">
            Video unavailable
          </div>
        )}
      </div>

      {/* Video Info - Add padding on mobile */}
      <div className="w-full px-4 lg:px-0">
        <h1 className="line-clamp-2 font-serif text-2xl font-black leading-tight tracking-tight text-[#1a166b] sm:text-3xl">
          {video.title}
        </h1>

        <div className="mt-3 flex flex-wrap items-center gap-3">
          <span className="flex items-center gap-1.5 font-display text-[11px] font-bold uppercase tracking-wider text-gray-500">
            <Eye className="h-4 w-4 text-[#fd5202]" />
            {viewCount} Views
          </span>
          <button
            onClick={handleToggleLike}
            disabled={isUpdatingLike || isLoadingUser}
            className={`flex items-center gap-1.5 rounded-[3px] px-3 py-1.5 font-display text-xs font-bold uppercase tracking-wide transition-colors ${
              isLiked
                ? 'bg-[#fd5202]/10 text-[#fd5202]'
                : 'text-gray-500 hover:bg-gray-100 hover:text-[#fd5202]'
            }`}
          >
            <ThumbsUp className={`h-4 w-4 ${isLiked ? 'fill-current' : ''}`} />
            {likeCount}
          </button>
          <MediaShare
            title={video.title}
            url={shareUrl}
            description={fullText}
            buttonVariant="ghost"
            buttonSize="sm"
            className="gap-1.5 rounded-[3px] hover:bg-gray-100"
            showLabel={true}
            iconSize={16}
          />
        </div>

        {/* Description Box */}
        <div className="mt-5 border-l-[3px] border-[#fd5202] bg-[#f4f4f7] p-4 text-sm text-gray-700">
          <div className="mb-2 font-display text-[11px] font-bold uppercase tracking-wider text-[#fd5202]">
            {publishedAgo}
          </div>

          {isDescriptionExpanded ? (
            <div className="article-content animate-in fade-in duration-300">
              <RichTextRenderer content={descriptionContent} />
              <button
                onClick={() => setIsDescriptionExpanded(false)}
                className="mt-3 flex items-center gap-1 font-display text-xs font-bold uppercase tracking-wide text-[#fd5202] hover:underline"
              >
                Show less <ChevronUp className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div>
              <p className="line-clamp-3 leading-relaxed text-gray-700">
                {fullText || 'No description available.'}
              </p>
              {fullText.length > 50 && (
                <button
                  onClick={() => setIsDescriptionExpanded(true)}
                  className="mt-1.5 inline-flex items-center gap-0.5 font-display text-xs font-bold uppercase tracking-wide text-[#fd5202] hover:underline"
                >
                  Show more <ChevronDown className="h-3 w-3" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
