import React from 'react'
import Link from 'next/link'
import { RadioTower } from 'lucide-react'
import { BlogPost } from '@/payload-types'

interface NewsTickerProps {
  posts: BlogPost[]
}

export const NewsTicker: React.FC<NewsTickerProps> = ({ posts }) => {
  if (!posts || posts.length === 0) return null

  const items = posts.slice(0, 12)
  // duplicated once so the -50% translate loops seamlessly
  const loop = [...items, ...items]

  return (
    <div className="relative flex items-stretch overflow-hidden border-b border-white/10 bg-[#151257] font-display">
      <div className="z-10 flex shrink-0 items-center gap-1.5 bg-[#fd5202] px-3 sm:px-4">
        <RadioTower className="h-3.5 w-3.5 text-white" />
        <span className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-white sm:text-xs">
          Breaking
        </span>
      </div>

      <div className="relative flex-1 overflow-hidden">
        {/* fade edges */}
        <div className="pointer-events-none absolute right-0 top-0 z-10 h-full w-10 bg-gradient-to-l from-[#151257] to-transparent" />
        <div className="flex w-max animate-ticker items-center whitespace-nowrap py-2">
          {loop.map((post, i) => (
            <Link
              key={`${post.id}-${i}`}
              href={`/news/${post.slug}`}
              className="flex items-center text-xs font-semibold text-white/80 transition-colors hover:text-[#fd5202] sm:text-sm"
            >
              <span className="mx-4 h-1 w-1 shrink-0 rounded-full bg-[#fd5202]" />
              {post.name}
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
