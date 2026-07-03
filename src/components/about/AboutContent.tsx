import React from 'react'
import { Square, Circle, Triangle, Hexagon } from 'lucide-react'

const pillars = [
  {
    icon: <Square className="h-7 w-7" />,
    title: 'Placeholder One',
    description:
      'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt.',
  },
  {
    icon: <Circle className="h-7 w-7" />,
    title: 'Placeholder Two',
    description:
      'Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip.',
  },
  {
    icon: <Triangle className="h-7 w-7" />,
    title: 'Placeholder Three',
    description:
      'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat.',
  },
  {
    icon: <Hexagon className="h-7 w-7" />,
    title: 'Placeholder Four',
    description:
      'Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt.',
  },
]

export const AboutContent: React.FC = () => {
  return (
    <section className="bg-white py-14 sm:py-20">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-5xl">
          {/* Mission */}
          <div className="mb-14 sm:mb-20">
            <div className="mb-5 flex items-center gap-3">
              <span className="h-8 w-1.5 bg-[#fd5202]" />
              <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight text-[#1a166b] sm:text-3xl">
                Section Heading
              </h2>
            </div>
            <p className="max-w-3xl font-serif text-xl font-medium leading-relaxed text-[#1a166b] sm:text-2xl">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor
              incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam.
            </p>
          </div>

          {/* Placeholder grid */}
          <div className="mb-14 sm:mb-20">
            <div className="mb-6 flex items-center gap-3">
              <span className="h-8 w-1.5 bg-[#fd5202]" />
              <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight text-[#1a166b] sm:text-3xl">
                Section Heading
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {pillars.map((pillar) => (
                <div
                  key={pillar.title}
                  className="group border-t-[3px] border-[#fd5202] bg-[#f4f4f7] p-5 transition-colors hover:bg-white hover:shadow-[0_8px_24px_rgba(26,22,107,0.1)]"
                >
                  <div className="mb-4 text-[#fd5202]">{pillar.icon}</div>
                  <h3 className="mb-2 font-serif text-lg font-bold text-[#1a166b]">{pillar.title}</h3>
                  <p className="text-sm leading-relaxed text-gray-600">{pillar.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Callout */}
          <div className="relative overflow-hidden bg-[#1a166b] p-8 sm:p-12">
            <span
              aria-hidden
              className="pointer-events-none absolute -right-4 -top-6 select-none font-display text-[10rem] font-black leading-none text-white/[0.04]"
            >
              ”
            </span>
            <span className="mb-3 flex items-center gap-2 font-display text-[11px] font-bold uppercase tracking-[0.25em] text-[#fd5202]">
              <span className="h-2 w-2 bg-[#fd5202]" />
              Section Heading
            </span>
            <p className="max-w-3xl font-serif text-xl font-medium leading-relaxed text-white sm:text-2xl">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor
              incididunt ut labore et dolore magna aliqua.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
