'use client'

import { RotatingAdStack } from './RotatingAdStack'

export type PodcastAdProps = {
  className?: string
  imgClassName?: string
}

export function PodcastAd({ className, imgClassName }: Readonly<PodcastAdProps>) {
  return (
    <RotatingAdStack
      assets={[]}
      className={className}
      renderMode="background"
      imgClassName={imgClassName}
    />
  )
}
