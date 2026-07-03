'use client'

import React from 'react'
import './loader.css'

interface LoadingProps {
  fullScreen?: boolean
  message?: string
}

export const Loading: React.FC<LoadingProps> = ({
  fullScreen = false,
  message = 'Loading article...',
}) => {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-4 ${fullScreen ? 'fixed inset-0 z-50 bg-white/85 backdrop-blur-sm' : 'py-8'}`}
    >
      <div className="adn-loader" aria-hidden>
        <span />
        <span />
        <span />
        <span />
        <span />
      </div>
      {message && (
        <p className="font-display text-xs font-bold uppercase tracking-[0.2em] text-[#1a166b]/70">
          {message}
        </p>
      )}
    </div>
  )
}
