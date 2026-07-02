import React from 'react'
import type { Metadata } from 'next'
import { AboutHero } from '@/components/about/AboutHero'
import { AboutContent } from '@/components/about/AboutContent'
import { OurPlatforms } from '@/components/about/OurPlatforms'

export const metadata: Metadata = {
  title: 'About Us - ADN TV News',
  description:
    'Learn about ADN TV News, a dynamic media company established in 2023, dedicated to covering the Horn of Africa region with comprehensive news, analysis, and cultural stories.',
  openGraph: {
    title: 'About Us - ADN TV News',
    description:
      "Africa's Stories, Told Boldly. Learn about our mission, platforms, and commitment to connecting communities across languages and borders.",
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'About Us - ADN TV News',
    description:
      'Learn about ADN TV News and our mission to inform, engage, and connect communities across the Horn of Africa.',
  },
  keywords: [
    'ADN TV News',
    'Horn of Africa news',
    'East Africa media',
    'African journalism',
    'Somalia news',
    'Kenya news',
    'Ethiopia news',
    'African perspective',
    'media company',
    'news organization',
    'African stories',
  ],
}

export default function AboutPage() {
  return (
    <div className="min-h-screen">
      <AboutHero />

      <AboutContent />

      <OurPlatforms />
    </div>
  )
}
