'use client'

import React from 'react'
import { RotatingAdStack } from './RotatingAdStack'

type ManualAdVariant = 'horizontal' | 'rectangle' | 'square' | 'banner'

type ManualAdAsset = {
  src: string
  href: string
  alt: string
}

const ESARIF_URL = 'https://e-sarif.com/'

const AD_IMAGES: Record<ManualAdVariant, ManualAdAsset[]> = {
  horizontal: [
    {
      src: '/esarif/Horizontal/eSARIF-USDT to MPESA Exchange Detailed.webp',
      href: ESARIF_URL,
      alt: 'eSARIF USDT to M-PESA exchange',
    },
  ],
  rectangle: [],
  square: [],
  banner: [
    {
      src: '/esarif/Horizontal/eSARIF-Deposit to USDT from MPESA.webp',
      href: ESARIF_URL,
      alt: 'eSARIF deposit to USDT from M-PESA',
    },
    {
      src: '/podcast_ad/key-message.png',
      href: 'https://keymessage.so/',
      alt: 'Key Message banner ad',
    },
    {
      src: '/bananapay_ad/bananapay.gif',
      href: 'https://www.bananapays.com/',
      alt: 'Bananapays banner ad',
    },
  ],
}

export type ManualAdProps = {
  variant: ManualAdVariant
  className?: string
  imgClassName?: string
}

export function ManualAd({ variant, className, imgClassName }: Readonly<ManualAdProps>) {
  const candidates = AD_IMAGES[variant] || []

  return (
    <RotatingAdStack
      assets={candidates}
      className={className}
      imgClassName={imgClassName}
    />
  )
}
