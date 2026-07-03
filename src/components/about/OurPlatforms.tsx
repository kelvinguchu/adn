import React from 'react'
import Link from 'next/link'
import { Square, Circle, Triangle, ArrowRight } from 'lucide-react'

const platforms = [
  {
    name: 'Placeholder One',
    tag: 'Label',
    description:
      'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore.',
    displayUrl: 'example.com',
    icon: <Square className="h-7 w-7" />,
  },
  {
    name: 'Placeholder Two',
    tag: 'Label',
    description:
      'Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo.',
    displayUrl: 'example.com',
    icon: <Circle className="h-7 w-7" />,
  },
  {
    name: 'Placeholder Three',
    tag: 'Label',
    description:
      'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla.',
    displayUrl: 'example.com',
    icon: <Triangle className="h-7 w-7" />,
  },
]

export const OurPlatforms: React.FC = () => {
  return (
    <section className="bg-[#f4f4f7] py-14 sm:py-20">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-6xl">
          <div className="mb-8 flex items-center gap-3 sm:mb-10">
            <span className="h-8 w-1.5 bg-[#fd5202]" />
            <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight text-[#1a166b] sm:text-3xl">
              Section Heading
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-3">
            {platforms.map((platform) => (
              <div
                key={platform.name}
                className="group flex h-full flex-col bg-white p-6 shadow-[0_2px_10px_rgba(26,22,107,0.07)] transition-shadow hover:shadow-[0_10px_28px_rgba(26,22,107,0.15)]"
              >
                <div className="mb-5 flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center bg-[#fd5202] text-white transition-colors group-hover:bg-[#c43d02]">
                    {platform.icon}
                  </div>
                  <span className="font-display text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400">
                    {platform.tag}
                  </span>
                </div>

                <h3 className="mb-3 font-serif text-xl font-bold text-[#1a166b] transition-colors group-hover:text-[#fd5202]">
                  {platform.name}
                </h3>
                <p className="mb-6 flex-grow text-sm leading-relaxed text-gray-600">
                  {platform.description}
                </p>

                <Link
                  href="#"
                  className="mt-auto inline-flex items-center justify-between border-t border-gray-100 pt-4 font-display text-xs font-bold uppercase tracking-wide text-[#fd5202] transition-colors hover:text-[#c43d02]"
                >
                  {platform.displayUrl}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            ))}
          </div>

          <div className="mt-10 flex flex-col items-start gap-3 border-l-[3px] border-[#fd5202] bg-[#1a166b] p-8 sm:mt-12">
            <h3 className="font-display text-xl font-extrabold uppercase tracking-tight text-white sm:text-2xl">
              Placeholder Heading
            </h3>
            <p className="max-w-2xl text-sm leading-relaxed text-white/70 sm:text-base">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor
              incididunt ut labore et dolore magna aliqua.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
