import Image from 'next/image'
import { User, Building2, Calendar } from 'lucide-react'

import type { AdnpediaEntry } from '@/payload-types'
import { getMediaUrl, getMediaAlt } from '@/utils/media'

interface HeroProps {
  entry: AdnpediaEntry
}

export function Hero({ entry }: Readonly<HeroProps>) {
  const imageUrl = getMediaUrl(entry.primaryImage)
  const isPerson = entry.entryType === 'person'

  return (
    <header className="overflow-hidden rounded-[3px] border border-gray-200 bg-white">
      <div className="h-1 w-full bg-[#fd5202]" />
      <div className="lg:flex lg:h-[400px]">
        {/* Image Section */}
        {imageUrl && (
          <div className="relative h-64 w-full sm:h-80 lg:h-full lg:w-1/2">
            <Image
              src={imageUrl}
              alt={getMediaAlt(entry.primaryImage, entry.name)}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
              priority
            />
          </div>
        )}

        {/* Content Section */}
        <div className="space-y-5 p-6 lg:flex lg:w-1/2 lg:flex-col lg:justify-center lg:p-12">
          {/* Kicker */}
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5 rounded-[2px] bg-[#fd5202] px-2.5 py-1 font-display text-[11px] font-bold uppercase tracking-wide text-white">
              {isPerson ? (
                <>
                  <User className="h-3.5 w-3.5" />
                  <span>Person</span>
                </>
              ) : (
                <>
                  <Building2 className="h-3.5 w-3.5" />
                  <span>Business</span>
                </>
              )}
            </span>
            <span className="font-display text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">
              ADNpedia
            </span>
          </div>

          {/* Title */}
          <h1 className="font-serif text-3xl font-black leading-[1.05] tracking-tight text-[#1a166b] sm:text-4xl lg:text-5xl">
            {entry.name}
          </h1>

          {/* Published Date */}
          {entry.publishedDate && (
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <Calendar className="h-4 w-4 text-[#fd5202]" />
              <span>
                Published{' '}
                {new Date(entry.publishedDate).toLocaleDateString(undefined, {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </span>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
