'use client'

import React from 'react'
import { RotatingAdStack } from './RotatingAdStack'

type PodcastAdAsset = {
  src: string
  href: string
  alt: string
  aspectRatio: string
}

const MIZAAN_PLAYLIST_URL =
  'https://www.youtube.com/playlist?list=PLByp9JewNRAcbPVFh41wUzUzaAUREC9e6'
const ESARIF_URL = 'https://e-sarif.com/'

const PODCAST_ADS: PodcastAdAsset[] = [
  {
    src: '/esarif/Horizontal/eSARIF-USDT to MPESA Exchange.webp',
    href: ESARIF_URL,
    alt: 'eSARIF USDT to M-PESA exchange',
    aspectRatio: '5334 / 688',
  },
  {
    src: '/podcast_ad/the-miizan-horizontal.png',
    href: MIZAAN_PLAYLIST_URL,
    alt: 'Mizaan podcast banner',
    aspectRatio: '3636 / 468',
  },
]

export type PodcastAdProps = {
  className?: string
  imgClassName?: string
}

export function PodcastAd({ className, imgClassName }: Readonly<PodcastAdProps>) {
  return (
    <RotatingAdStack
      assets={PODCAST_ADS}
      className={className}
      renderMode="background"
      imgClassName={imgClassName}
    />
  )
}
