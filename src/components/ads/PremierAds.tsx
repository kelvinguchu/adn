'use client'

import React from 'react'
import { RotatingAdStack, RotatingAdStackAsset } from './RotatingAdStack'

type UserOS = 'ios' | 'android' | 'macos' | 'windows' | 'linux'

function useUserOS(): UserOS {
  const [os, setOs] = React.useState<UserOS>('windows')

  React.useEffect(() => {
    const ua = navigator.userAgent || ''
    const platform =
      (navigator as { userAgentData?: { platform?: string } }).userAgentData?.platform || ''

    if (/iPad|iPhone|iPod/.test(ua) || (platform === 'MacIntel' && navigator.maxTouchPoints > 1)) {
      setOs('ios')
    } else if (/android/i.test(ua)) {
      setOs('android')
    } else if (/Mac/i.test(platform)) {
      setOs('macos')
    } else if (/Linux/i.test(platform)) {
      setOs('linux')
    } else {
      setOs('windows')
    }
  }, [])

  return os
}

type PremierAdAsset = {
  src: string
  alt: string
  href: string | null // null = OS-dependent
  iosHref?: string
  androidHref?: string
}

const PREMIER_AD_IMAGES: PremierAdAsset[] = [
  {
    src: '/premier_ads/premier_yiksi_wallet.jpeg',
    alt: 'Yiksi Wallet',
    href: null,
    iosHref: 'https://apps.apple.com/pw/app/yiksi-wallet/id6741709118',
    androidHref: 'https://play.google.com/store/apps/details?id=com.app.yiksiWallet&pli=1',
  },
  {
    src: '/premier_ads/premier_taran_app.jpeg',
    alt: 'Taran App',
    href: null,
    iosHref: 'https://apps.apple.com/ke/app/taran-app/id6737471388',
    androidHref: 'https://play.google.com/store/apps/details?id=com.app.taran&hl=en',
  },
  {
    src: '/premier_ads/premier_bank.jpeg',
    alt: 'Premier Bank',
    href: 'https://www.premierbank.so/',
  },
  {
    src: '/premier_ads/premier_electronis.jpeg',
    alt: 'Premier Bank Electronics',
    href: 'https://www.premierbank.so/',
  },
  {
    src: '/premier_ads/premier_mastercard.jpeg',
    alt: 'Premier Bank Mastercard',
    href: 'https://www.premierbank.so/',
  },
  {
    src: '/premier_ads/premier_multiple_cards.jpeg',
    alt: 'Premier Bank Cards',
    href: 'https://www.premierbank.so/',
  },
]

function resolveHref(asset: PremierAdAsset, os: UserOS): string {
  if (asset.href) {
    return asset.href
  }

  // App-specific ads: iOS devices get Apple Store, everything else gets Play Store
  if (os === 'ios' || os === 'macos') {
    return asset.iosHref ?? 'https://www.premierbank.so/'
  }
  // android, windows, linux
  return asset.androidHref ?? 'https://www.premierbank.so/'
}

export type PremierAdProps = {
  className?: string
  imgClassName?: string
}

export function PremierAd({ className, imgClassName }: Readonly<PremierAdProps>) {
  const os = useUserOS()
  const assets = React.useMemo<RotatingAdStackAsset[]>(
    () =>
      PREMIER_AD_IMAGES.map((asset) => ({
        src: asset.src,
        alt: asset.alt,
        href: resolveHref(asset, os),
      })),
    [os],
  )

  return (
    <RotatingAdStack
      assets={assets}
      className={className}
      imgClassName={imgClassName}
    />
  )
}
