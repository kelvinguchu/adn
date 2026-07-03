'use client'

import { RotatingAdStack } from './RotatingAdStack'

type ManualAdVariant = 'horizontal' | 'rectangle' | 'square' | 'banner'

export type ManualAdProps = {
  variant: ManualAdVariant
  className?: string
  imgClassName?: string
}

export function ManualAd({ variant, className, imgClassName }: Readonly<ManualAdProps>) {
  return (
    <RotatingAdStack
      assets={[]}
      className={className}
      imgClassName={imgClassName}
    />
  )
}
