'use client'

import React from 'react'

interface ErrorFallbackProps {
  title?: string
  message?: string
  onRetry?: () => void
}

export default function ErrorFallback({
  title = 'Something went wrong',
  message = 'We encountered an error. Please try again later.',
  onRetry,
}: ErrorFallbackProps) {
  const handleRetry = () => {
    if (onRetry) {
      onRetry()
    } else {
      globalThis.location.reload()
    }
  }

  return (
    <div className="container mx-auto px-4 py-12 sm:py-16 md:py-20">
      <div className="mx-auto max-w-md text-center">
        <span className="mb-4 inline-flex items-center gap-2 font-display text-[11px] font-bold uppercase tracking-[0.25em] text-[#fd5202]">
          <span className="h-2 w-2 bg-[#fd5202]" />
          Error
        </span>
        <h1 className="mb-3 font-serif text-2xl font-black tracking-tight text-[#1a166b]">
          {title}
        </h1>
        <p className="mb-6 text-gray-600">{message}</p>
        <button
          onClick={handleRetry}
          className="rounded-[3px] bg-[#fd5202] px-5 py-2.5 font-display text-xs font-bold uppercase tracking-wide text-white transition-colors hover:bg-[#c43d02]"
        >
          Retry
        </button>
      </div>
    </div>
  )
} 