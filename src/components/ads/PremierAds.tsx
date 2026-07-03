'use client'

import { RotatingAdStack } from './RotatingAdStack'

export type PremierAdProps = {
  className?: string
  imgClassName?: string
}

export function PremierAd({ className, imgClassName }: Readonly<PremierAdProps>) {
  return (
    <RotatingAdStack
      assets={[]}
      className={className}
      imgClassName={imgClassName}
    />
  )
}
