'use client'

import React from 'react'

const ROTATION_INTERVAL_MS = 7000
const FADE_DURATION_MS = 500

const getNextIndex = (currentIndex: number, total: number) => (currentIndex + 1) % total

export function useRotatingAdAsset<T>(assets: readonly T[]) {
  const [assetIndex, setAssetIndex] = React.useState<number | null>(null)
  const [isVisible, setIsVisible] = React.useState(false)
  const assetIndexRef = React.useRef<number | null>(null)

  const updateAssetIndex = React.useCallback((nextIndex: number) => {
    assetIndexRef.current = nextIndex
    setAssetIndex(nextIndex)
  }, [])

  React.useEffect(() => {
    if (!assets.length) {
      assetIndexRef.current = null
      setAssetIndex(null)
      setIsVisible(false)
      return
    }

    const initialIndex = Math.floor(Math.random() * assets.length)
    let timeoutId: ReturnType<typeof globalThis.setTimeout> | undefined

    updateAssetIndex(initialIndex)
    setIsVisible(true)

    if (assets.length === 1) {
      return
    }

    const intervalId = globalThis.setInterval(() => {
      setIsVisible(false)

      timeoutId = globalThis.setTimeout(() => {
        const currentIndex = assetIndexRef.current ?? initialIndex
        const nextIndex = getNextIndex(currentIndex, assets.length)

        updateAssetIndex(nextIndex)
        setIsVisible(true)
      }, FADE_DURATION_MS)
    }, ROTATION_INTERVAL_MS)

    return () => {
      globalThis.clearInterval(intervalId)

      if (timeoutId !== undefined) {
        globalThis.clearTimeout(timeoutId)
      }
    }
  }, [assets, updateAssetIndex])

  return {
    asset: assetIndex === null ? null : assets[assetIndex],
    isVisible,
  }
}
