'use client'

import React from 'react'
import clsx from 'clsx'

export type RotatingAdStackAsset = {
  src: string
  href: string
  alt: string
  aspectRatio?: string
}

export type RotatingAdStackProps = {
  assets: readonly RotatingAdStackAsset[]
  className?: string
  imgClassName?: string
  backgroundClassName?: string
  badgeLabel?: string
  renderMode?: 'image' | 'background'
  rotationIntervalMs?: number
}

const DEFAULT_ROTATION_INTERVAL_MS = 8000

function usePreloadAdImages(assets: readonly RotatingAdStackAsset[]) {
  React.useEffect(() => {
    const preloadedImages = assets.map((asset) => {
      const image = new globalThis.Image()
      image.decoding = 'async'
      image.src = encodeURI(asset.src)
      return image
    })

    return () => {
      preloadedImages.forEach((image) => {
        image.onload = null
        image.onerror = null
      })
    }
  }, [assets])
}

function useRotatingAdIndex(total: number, rotationIntervalMs: number) {
  // Deterministic first render (index 0) so SSR and hydration match;
  // the random starting ad is picked after mount in the effect below.
  const [activeIndex, setActiveIndex] = React.useState(0)

  React.useEffect(() => {
    if (total <= 0) {
      setActiveIndex(0)
      return
    }

    setActiveIndex(Math.floor(Math.random() * total))
  }, [total])

  React.useEffect(() => {
    if (total <= 1) return

    const intervalId = globalThis.setInterval(() => {
      setActiveIndex((currentIndex) => (currentIndex + 1) % total)
    }, rotationIntervalMs)

    return () => globalThis.clearInterval(intervalId)
  }, [rotationIntervalMs, total])

  return activeIndex
}

export function RotatingAdStack({
  assets,
  className,
  imgClassName,
  backgroundClassName,
  badgeLabel = 'Ad',
  renderMode = 'image',
  rotationIntervalMs = DEFAULT_ROTATION_INTERVAL_MS,
}: Readonly<RotatingAdStackProps>) {
  usePreloadAdImages(assets)
  const activeIndex = useRotatingAdIndex(assets.length, rotationIntervalMs)

  if (!assets.length) {
    return null
  }

  return (
    <div
      className={clsx('relative grid w-full overflow-hidden bg-white shadow-sm', className)}
      data-nosnippet
    >
      <span className="absolute right-2 top-2 z-20 rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
        {badgeLabel}
      </span>
      {assets.map((asset, index) => {
        const isActive = index === activeIndex

        return (
          <a
            key={asset.src}
            href={asset.href}
            target="_blank"
            rel="sponsored noopener noreferrer"
            aria-label={asset.alt}
            aria-hidden={!isActive}
            tabIndex={isActive ? undefined : -1}
            className={clsx(
              'relative col-start-1 row-start-1 block transition-opacity duration-1000 ease-in-out',
              isActive ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0',
            )}
            style={{ willChange: 'opacity' }}
          >
            {renderMode === 'background' ? (
              <span
                aria-hidden="true"
                className={clsx(
                  'block w-full bg-contain bg-center bg-no-repeat',
                  backgroundClassName,
                  imgClassName,
                )}
                style={{
                  backgroundImage: `url("${encodeURI(asset.src)}")`,
                  ...(asset.aspectRatio ? { aspectRatio: asset.aspectRatio } : {}),
                }}
              />
            ) : (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={encodeURI(asset.src)}
                  alt={isActive ? asset.alt : ''}
                  loading={isActive ? 'eager' : 'lazy'}
                  decoding="async"
                  className={clsx('h-auto w-full object-contain rounded-none', imgClassName)}
                />
              </>
            )}
          </a>
        )
      })}
    </div>
  )
}
