import React from 'react'

export const AboutHero: React.FC = () => {
  return (
    <section className="relative overflow-hidden bg-[#1a166b]">
      {/* oversized faint wordmark */}
      <span
        aria-hidden
        className="pointer-events-none absolute -right-6 bottom-0 select-none font-display text-[22vw] font-black leading-[0.7] tracking-tighter text-white/[0.04]"
      >
        ADN
      </span>

      <div className="container relative z-10 mx-auto px-4 py-20 sm:py-28">
        <div className="max-w-4xl">
          <span className="mb-4 flex items-center gap-2 font-display text-[11px] font-bold uppercase tracking-[0.3em] text-[#fd5202]">
            <span className="h-2 w-2 bg-[#fd5202]" />
            About Us
          </span>
          <h1 className="font-serif text-4xl font-black leading-[1.02] tracking-tight text-white sm:text-6xl md:text-7xl">
            About ADN TV News
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-white/70 sm:text-lg">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor
            incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud
            exercitation ullamco laboris nisi ut aliquip ex ea commodo.
          </p>
        </div>
      </div>

      <div className="h-1 w-full bg-[#fd5202]" />
    </section>
  )
}
