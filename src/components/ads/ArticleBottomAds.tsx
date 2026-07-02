'use client'

import React from 'react'
import clsx from 'clsx'

type ArticleBottomAdAsset = {
  src: string
  href: string
  alt: string
}

const ROTATION_INTERVAL_MS = 8000
const ESARIF_URL = 'https://e-sarif.com/'
const KEY_MESSAGE_URL = 'https://keymessage.so/'
const THE_SITREP_PLAYLIST_URL =
  'https://youtube.com/playlist?list=PLxYtMeiX3GOVy4jfU8lew7djiMar9kr_v&si=xIpurMfGyRatdpb7'

const AD_SLOTS: ArticleBottomAdAsset[][] = [
  [
    {
      src: '/podcast_ad/the-strep-podcast.png',
      href: THE_SITREP_PLAYLIST_URL,
      alt: 'The Sitrep podcast ad',
    },
    {
      src: '/esarif/Portrait/eSARIF-Deposit from MPESA.webp',
      href: ESARIF_URL,
      alt: 'eSARIF deposit from M-PESA',
    },
  ],
  [
    {
      src: '/podcast_ad/key-message-square-ad.png',
      href: KEY_MESSAGE_URL,
      alt: 'Key Message ad',
    },
    {
      src: '/esarif/Portrait/eSARIF-USDT Exchange to MPESA.webp',
      href: ESARIF_URL,
      alt: 'eSARIF USDT exchange to M-PESA',
    },
  ],
]

function usePreloadAdImages(assets: readonly ArticleBottomAdAsset[]) {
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

function useRotatingAdIndex(total: number) {
  const [activeIndex, setActiveIndex] = React.useState(() =>
    total > 0 ? Math.floor(Math.random() * total) : 0,
  )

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
    }, ROTATION_INTERVAL_MS)

    return () => globalThis.clearInterval(intervalId)
  }, [total])

  return activeIndex
}

function ArticleBottomAdSlot({ assets }: Readonly<{ assets: ArticleBottomAdAsset[] }>) {
  usePreloadAdImages(assets)
  const activeIndex = useRotatingAdIndex(assets.length)

  if (!assets.length) {
    return null
  }

  return (
    <div className="relative aspect-[2250/2501] w-full overflow-hidden bg-white shadow-sm">
      <span className="absolute right-2 top-2 z-20 rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
        Ad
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
              'absolute inset-0 block bg-contain bg-center bg-no-repeat transition-opacity duration-1000 ease-in-out',
              isActive ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0',
            )}
            style={{
              backgroundImage: `url("${encodeURI(asset.src)}")`,
              willChange: 'opacity',
            }}
          />
        )
      })}
    </div>
  )
}

export function ArticleBottomAds({ className }: Readonly<{ className?: string }>) {
  return (
    <aside
      aria-label="Sponsored advertisements"
      data-nosnippet
      className={clsx('grid gap-6 sm:grid-cols-2', className)}
    >
      {AD_SLOTS.map((assets, index) => (
        <ArticleBottomAdSlot key={index} assets={assets} />
      ))}
    </aside>
  )
}
