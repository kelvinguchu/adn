'use client'

import React, { useEffect } from 'react'
import { useAudioPlayer, AudioTrack } from '@/contexts/AudioPlayerContext'
import { Play, Pause, Volume2 } from 'lucide-react'

type TriggerSize = 'sm' | 'md' | 'lg'

const SIZE_CLASSES: Record<TriggerSize, string> = {
  sm: 'h-8 w-8 text-sm',
  md: 'h-10 w-10 text-base',
  lg: 'h-12 w-12 text-lg',
}

const ICON_SIZE_CLASSES: Record<TriggerSize, string> = {
  sm: 'h-3 w-3',
  md: 'h-4 w-4',
  lg: 'h-5 w-5',
}

type MinimalTriggerProps = {
  onClick: () => void
  className: string
  size: TriggerSize
  isCurrentlyPlaying: boolean
  label: React.ReactNode
}

const MinimalTriggerButton: React.FC<MinimalTriggerProps> = ({
  onClick,
  className,
  size,
  isCurrentlyPlaying,
  label,
}) => (
  <button
    onClick={onClick}
    className={`inline-flex items-center space-x-2 text-[#fd5202] hover:text-[#c43d02] transition-colors ${className}`}
    title={isCurrentlyPlaying ? 'Pause audio' : 'Play audio'}
  >
    {isCurrentlyPlaying ? (
      <Pause className={ICON_SIZE_CLASSES[size]} />
    ) : (
      <Play className={ICON_SIZE_CLASSES[size]} />
    )}
    {label ? (
      <span className="font-display text-sm font-bold uppercase tracking-wide">{label}</span>
    ) : null}
  </button>
)

type IconTriggerProps = {
  onClick: () => void
  className: string
  size: TriggerSize
  isCurrentlyPlaying: boolean
}

const IconTriggerButton: React.FC<IconTriggerProps> = ({
  onClick,
  className,
  size,
  isCurrentlyPlaying,
}) => (
  <button
    onClick={onClick}
    className={`inline-flex items-center justify-center ${SIZE_CLASSES[size]} bg-[#fd5202] hover:bg-[#c43d02] text-white rounded-full transition-all hover:scale-105 ${className}`}
    title={isCurrentlyPlaying ? 'Pause audio' : 'Play audio'}
  >
    {isCurrentlyPlaying ? (
      <Pause className={ICON_SIZE_CLASSES[size]} />
    ) : (
      <Play className={`${ICON_SIZE_CLASSES[size]} ml-0.5`} />
    )}
  </button>
)

type DefaultTriggerProps = {
  onClick: () => void
  className: string
  size: TriggerSize
  isCurrentlyPlaying: boolean
  isCurrentTrack: boolean
  label: React.ReactNode
}

const DefaultTriggerButton: React.FC<DefaultTriggerProps> = ({
  onClick,
  className,
  size,
  isCurrentlyPlaying,
  isCurrentTrack,
  label,
}) => (
  <button
    onClick={onClick}
    className={`inline-flex items-center space-x-2 px-4 py-2 bg-[#fd5202] hover:bg-[#c43d02] text-white rounded-[3px] transition-all hover:scale-105 ${className}`}
  >
    <Volume2 className={ICON_SIZE_CLASSES[size]} />
    <span className="font-display text-sm font-bold uppercase tracking-wide">{label}</span>
    {isCurrentTrack ? (
      <div className="flex items-center space-x-1">
        <div
          className={`h-1 w-1 bg-white rounded-full ${isCurrentlyPlaying ? 'animate-pulse' : ''}`}
        />
        <div
          className={`h-1 w-1 bg-white rounded-full ${
            isCurrentlyPlaying ? 'animate-pulse delay-75' : ''
          }`}
        />
        <div
          className={`h-1 w-1 bg-white rounded-full ${
            isCurrentlyPlaying ? 'animate-pulse delay-150' : ''
          }`}
        />
      </div>
    ) : null}
  </button>
)

interface AudioTriggerProps {
  track: AudioTrack
  variant?: 'button' | 'icon' | 'minimal'
  size?: 'sm' | 'md' | 'lg'
  className?: string
  children?: React.ReactNode
  showTitle?: boolean
}

export const AudioTrigger: React.FC<AudioTriggerProps> = ({
  track,
  variant = 'button',
  size = 'md',
  className = '',
  children,
  showTitle = false,
}) => {
  const {
    currentTrack,
    isPlaying,
    isPlayerVisible,
    setCurrentTrack,
    togglePlayPause,
    showPlayer,
    prefetchTrack,
  } = useAudioPlayer()

  useEffect(() => {
    prefetchTrack(track)
  }, [prefetchTrack, track])

  const isCurrentTrack = currentTrack?.id === track.id
  const isCurrentlyPlaying = isCurrentTrack && isPlaying

  const handleClick = () => {
    if (isCurrentTrack) {
      if (!isPlayerVisible) {
        showPlayer()
      }
      togglePlayPause()
    } else {
      // If it's a different track, set it as current with auto-play, and show player
      setCurrentTrack(track, true) // auto-play enabled
      showPlayer()
    }
  }

  const minimalLabel = children ?? (showTitle ? track.title : 'Listen')
  const defaultLabel = children ?? (isCurrentlyPlaying ? 'Pause' : 'Listen')

  switch (variant) {
    case 'minimal':
      return (
        <MinimalTriggerButton
          onClick={handleClick}
          className={className}
          size={size}
          isCurrentlyPlaying={Boolean(isCurrentlyPlaying)}
          label={minimalLabel}
        />
      )
    case 'icon':
      return (
        <IconTriggerButton
          onClick={handleClick}
          className={className}
          size={size}
          isCurrentlyPlaying={Boolean(isCurrentlyPlaying)}
        />
      )
    default:
      return (
        <DefaultTriggerButton
          onClick={handleClick}
          className={className}
          size={size}
          isCurrentlyPlaying={Boolean(isCurrentlyPlaying)}
          isCurrentTrack={Boolean(isCurrentTrack)}
          label={defaultLabel}
        />
      )
  }
}
