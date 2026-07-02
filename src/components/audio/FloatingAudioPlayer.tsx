'use client'

import React, { useEffect, useState } from 'react'
import { useAudioPlayer } from '@/contexts/AudioPlayerContext'
import {
  X,
  Minimize2,
  Maximize2,
  Music,
  Play,
  Pause,
  Volume2,
  VolumeX,
  SkipBack,
  SkipForward,
} from 'lucide-react'
import Link from 'next/link'

export const FloatingAudioPlayer: React.FC = () => {
  const {
    currentTrack,
    isPlayerVisible,
    isMinimized,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    togglePlayPause,
    seekTo,
    setVolume,
    toggleMute,
    toggleMinimize,
    hidePlayer,
    shouldAutoPlayRef,
  } = useAudioPlayer()

  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  // Format time helper
  const isKnown = (value?: string | null) => {
    if (!value) return false
    const normalized = value.trim().toLowerCase()
    return normalized !== '' && normalized !== 'unknown'
  }

  const formatTime = (time: number): string => {
    if (Number.isNaN(time)) return '0:00'
    const minutes = Math.floor(time / 60)
    const seconds = Math.floor(time % 60)
    return `${minutes}:${seconds.toString().padStart(2, '0')}`
  }

  // Progress bar handler
  const handleProgressClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const percent = (e.clientX - rect.left) / rect.width
    const newTime = percent * duration
    seekTo(newTime)
  }

  const handleProgressKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault()
      seekTo(Math.max(0, currentTime - 5))
    }
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault()
      seekTo(Math.min(duration, currentTime + 5))
    }
  }

  // Volume bar handler
  const handleVolumeClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const percent = (e.clientX - rect.left) / rect.width
    setVolume(percent)
  }

  const handleVolumeKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault()
      setVolume(Math.max(0, volume - 0.1))
    }
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault()
      setVolume(Math.min(1, volume + 0.1))
    }
  }

  // Skip functions (placeholder for future playlist functionality)
  const handleSkipBack = () => {
    seekTo(Math.max(0, currentTime - 15))
  }

  const handleSkipForward = () => {
    seekTo(Math.min(duration, currentTime + 15))
  }

  // Don't render on server or if no track is loaded
  if (!isMounted || !currentTrack || !isPlayerVisible) {
    return null
  }

  // Show playing indicator immediately if auto-play has been requested
  const isActive = isPlaying || shouldAutoPlayRef.current
  const displayTitle = isKnown(currentTrack.title) ? currentTrack.title : ''
  const displayArtist = isKnown(currentTrack.artist) ? currentTrack.artist : ''
  const displayArticleSlug = isKnown(currentTrack.articleSlug) ? currentTrack.articleSlug : ''

  return (
    <>
      {/* Floating Player */}
      <div
        className={`fixed bottom-4 right-4 z-50 bg-white rounded-lg shadow-2xl border border-gray-200 transition-all duration-300 ${
          isMinimized ? 'w-16 h-16' : 'w-80 sm:w-96'
        }`}
      >
        {isMinimized ? (
          // Minimized view
          <div className="w-full h-full flex items-center justify-center">
            <button
              onClick={togglePlayPause}
              className="w-12 h-12 flex items-center justify-center bg-[#2aaac6] hover:bg-[#238ca3] text-white rounded-lg transition-colors"
            >
              {isActive ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-0.5" />}
            </button>
            <button
              onClick={toggleMinimize}
              className="absolute -top-2 -right-2 w-6 h-6 bg-gray-600 hover:bg-gray-700 text-white rounded-full flex items-center justify-center transition-colors"
            >
              <Maximize2 className="w-3 h-3" />
            </button>
          </div>
        ) : (
          // Full view
          <div className="p-4">
            {/* Header with controls */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2">
                <Music className="w-4 h-4 text-[#2aaac6]" />
                <span className="text-xs text-gray-500 font-medium">Now Playing</span>
              </div>
              <div className="flex items-center space-x-1">
                <button
                  onClick={toggleMinimize}
                  className="w-7 h-7 flex items-center justify-center hover:bg-gray-100 rounded transition-colors"
                >
                  <Minimize2 className="w-4 h-4 text-gray-600" />
                </button>
                <button
                  onClick={hidePlayer}
                  className="w-7 h-7 flex items-center justify-center hover:bg-gray-100 rounded transition-colors"
                >
                  <X className="w-4 h-4 text-gray-600" />
                </button>
              </div>
            </div>

            {/* Track info */}
            <div className="mb-3">
              {displayTitle && (
                <h3 className="font-medium text-gray-900 text-sm line-clamp-2 leading-tight">
                  {displayTitle}
                </h3>
              )}
              {displayArtist && <p className="text-xs text-gray-500 mt-1">{displayArtist}</p>}
              {displayArticleSlug && (
                <Link
                  href={`/news/${displayArticleSlug}`}
                  className="text-xs text-[#2aaac6] hover:text-[#238ca3] mt-1 inline-block"
                >
                  View Article →
                </Link>
              )}
            </div>

            {/* Progress bar */}
            <div className="mb-3">
              <button
                type="button"
                aria-label="Seek through audio"
                className="relative w-full h-2 bg-gray-200 rounded-full cursor-pointer p-0"
                onClick={handleProgressClick}
                onKeyDown={handleProgressKeyDown}
              >
                <div
                  className="h-full bg-[#2aaac6] rounded-full transition-all duration-150"
                  style={{ width: `${duration ? (currentTime / duration) * 100 : 0}%` }}
                />
              </button>
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <button
                  onClick={handleSkipBack}
                  className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 rounded transition-colors"
                >
                  <SkipBack className="w-4 h-4 text-gray-600" />
                </button>

                <button
                  onClick={togglePlayPause}
                  className="w-10 h-10 flex items-center justify-center bg-[#2aaac6] hover:bg-[#238ca3] text-white rounded-full transition-colors"
                >
                  {isActive ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
                </button>

                <button
                  onClick={handleSkipForward}
                  className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 rounded transition-colors"
                >
                  <SkipForward className="w-4 h-4 text-gray-600" />
                </button>
              </div>

              {/* Volume control */}
              <div className="flex items-center space-x-2">
                <button
                  onClick={toggleMute}
                  className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 rounded transition-colors"
                >
                  {isMuted || volume === 0 ? (
                    <VolumeX className="w-4 h-4 text-gray-600" />
                  ) : (
                    <Volume2 className="w-4 h-4 text-gray-600" />
                  )}
                </button>
                <button
                  type="button"
                  aria-label="Adjust volume"
                  className="relative w-16 h-2 bg-gray-200 rounded-full cursor-pointer p-0"
                  onClick={handleVolumeClick}
                  onKeyDown={handleVolumeKeyDown}
                >
                  <div
                    className="h-full bg-[#2aaac6] rounded-full transition-all duration-150"
                    style={{ width: `${volume * 100}%` }}
                  />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  )
}
