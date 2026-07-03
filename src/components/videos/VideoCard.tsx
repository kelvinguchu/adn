'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { Play, ThumbsUp } from 'lucide-react'
import { HeadlineVideo } from '@/payload-types'
import { formatTimeAgo } from '@/utils/dateUtils'
import { useAuth } from '@/contexts/AuthContext'

interface VideoCardProps {
  video: HeadlineVideo
  variant?: 'grid' | 'list'
}

const truncate = (text?: string | null, maxLength: number = 120) => {
  if (!text) return ''
  if (text.length <= maxLength) return text
  return `${text.slice(0, maxLength).trim()}...`
}

export const VideoCard: React.FC<VideoCardProps> = ({ video, variant = 'grid' }) => {
  const router = useRouter()
  const { user: currentUser } = useAuth()
  const href = `/videos/${video.id}`
  const publishedAgo = formatTimeAgo(video.createdAt)
  const description = truncate(video.description, variant === 'list' ? 80 : 120)

  const getThumbnailUrl = () => {
    if (typeof video.thumbnail === 'object' && video.thumbnail !== null) {
      return video.thumbnail.sizes?.thumbnail?.url || video.thumbnail.url || ''
    }
    return video.thumbnailURL || ''
  }

  const thumbnail = getThumbnailUrl()

  const [isLiked, setIsLiked] = useState(false)
  const [likeCount, setLikeCount] = useState(video.likes || 0)
  const [isUpdatingLike, setIsUpdatingLike] = useState(false)

  useEffect(() => {
    if (currentUser && video) {
      const likedVideoIds =
        currentUser.likedVideos?.map((v) => (typeof v === 'string' ? v : v.id)) || []
      setIsLiked(likedVideoIds.includes(video.id))
    } else {
      setIsLiked(false)
    }
  }, [currentUser, video])

  const handleToggleLike = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    if (!currentUser) {
      const currentPath =
        typeof globalThis.location === 'undefined' ? '/videos' : globalThis.location.pathname
      router.push('/login?redirect_to=' + encodeURIComponent(currentPath))
      return
    }
    if (isUpdatingLike) return

    setIsUpdatingLike(true)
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
      setLikeCount(data.likeCount)
      setIsLiked(data.liked)
    } catch (error) {
      console.error('Error toggling like:', error)
      setIsLiked(previousLiked)
      setLikeCount(previousCount)
    } finally {
      setIsUpdatingLike(false)
    }
  }

  const placeholder = (
    <div className="flex h-full w-full items-center justify-center bg-[#1a166b]/5">
      <span className="font-display text-lg font-extrabold uppercase text-[#fd5202]">ADN</span>
    </div>
  )

  if (variant === 'list') {
    return (
      <div className="group relative flex overflow-hidden rounded-[3px] bg-white shadow-[0_2px_10px_rgba(26,22,107,0.07)] transition-shadow hover:shadow-[0_8px_22px_rgba(26,22,107,0.14)]">
        <Link href={href} className="flex flex-1">
          <div className="relative aspect-video w-40 flex-shrink-0 overflow-hidden">
            {thumbnail ? (
              <Image src={thumbnail} alt={video.title} fill sizes="160px" className="object-cover" />
            ) : (
              placeholder
            )}
            <div className="absolute inset-0 bg-black/20" />
            <span className="absolute inset-0 flex items-center justify-center">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#fd5202] text-white">
                <Play className="h-4 w-4 fill-white" />
              </span>
            </span>
          </div>
          <div className="flex min-w-0 flex-col gap-1 p-3">
            <span className="font-display text-[10px] font-bold uppercase tracking-wider text-[#fd5202]">
              {publishedAgo}
            </span>
            <h3 className="line-clamp-2 font-serif text-sm font-bold leading-[1.2] text-[#1a166b] transition-colors group-hover:text-[#fd5202]">
              {video.title}
            </h3>
          </div>
        </Link>
        <button
          onClick={handleToggleLike}
          disabled={isUpdatingLike}
          className="absolute bottom-2 right-2 z-10 cursor-pointer rounded-[3px] p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-[#fd5202]"
        >
          <ThumbsUp className={`h-4 w-4 ${isLiked ? 'fill-[#fd5202] text-[#fd5202]' : ''}`} />
        </button>
      </div>
    )
  }

  return (
    <div className="group relative flex h-full flex-col overflow-hidden rounded-[3px] bg-white shadow-[0_2px_10px_rgba(26,22,107,0.07)] transition-shadow duration-300 hover:shadow-[0_10px_28px_rgba(26,22,107,0.16)]">
      <Link href={href} className="flex flex-1 flex-col">
        <div className="relative aspect-video w-full overflow-hidden">
          {thumbnail ? (
            <Image
              src={thumbnail}
              alt={video.title}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 100vw"
            />
          ) : (
            placeholder
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent" />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#fd5202] text-white shadow-lg transition-transform duration-300 group-hover:scale-110">
              <Play className="h-6 w-6 fill-white" />
            </div>
          </div>
        </div>
        <div className="flex flex-1 flex-col p-4">
          <span className="mb-1.5 block font-display text-[10px] font-bold uppercase tracking-wider text-[#fd5202]">
            {publishedAgo}
          </span>
          <h3 className="font-serif text-lg font-bold leading-[1.18] text-[#1a166b] transition-colors group-hover:text-[#fd5202]">
            {video.title}
          </h3>
          {description && (
            <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-gray-600">{description}</p>
          )}
        </div>
      </Link>
      <div className="mt-auto flex items-center justify-between border-t border-gray-100 px-4 py-2.5">
        <span className="font-display text-[10px] font-bold uppercase tracking-wider text-gray-400">
          ADN Video
        </span>
        <button
          onClick={handleToggleLike}
          disabled={isUpdatingLike}
          className="flex items-center gap-1 rounded-[3px] px-2 py-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-[#fd5202]"
        >
          <ThumbsUp className={`h-4 w-4 ${isLiked ? 'fill-[#fd5202] text-[#fd5202]' : ''}`} />
          <span className="text-xs font-bold">{likeCount}</span>
        </button>
      </div>
    </div>
  )
}
