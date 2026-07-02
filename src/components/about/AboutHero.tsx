import React from 'react'
import { BiBuildings, BiGlobe, BiTargetLock } from 'react-icons/bi'

export const AboutHero: React.FC = () => {
  return (
    <section className="relative overflow-hidden h-screen flex items-center">
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: 'url(/logo.png)',
        }}
      />

      <div className="absolute inset-0 bg-black/50"></div>

      <div className="container mx-auto px-4 relative z-10 h-full flex items-center">
        <div className="max-w-6xl mx-auto w-full">
          <div className="text-center mb-8">
            <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6 sm:p-8 shadow-2xl">
              <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl xl:text-5xl font-bold text-white mb-6 leading-tight drop-shadow-lg">
                About{' '}
                <span className="text-[#fd5202] relative">
                  ADN TV News
                  <div className="absolute -bottom-1 left-0 right-0 h-0.5 bg-[#fd5202] opacity-90 rounded-full shadow-lg shadow-[#fd5202]/50"></div>
                </span>
              </h1>

              <div className="max-w-4xl mx-auto space-y-4">
                <p className="text-sm sm:text-base md:text-lg lg:text-xl text-[#fd5202] font-semibold leading-relaxed drop-shadow-md">
                  Africa&apos;s Stories, Told Boldly
                </p>
                <p className="text-xs sm:text-sm md:text-base text-gray-100 leading-relaxed max-w-2xl mx-auto drop-shadow-sm">
                  A dynamic media company established in 2023, dedicated to covering the Horn of
                  Africa region with comprehensive news, in-depth analysis, and cultural stories
                  that matter.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:gap-4 max-w-4xl mx-auto mb-6">
            <div className="bg-white/15 backdrop-blur-2xl border border-white/30 rounded-xl p-3 sm:p-4 text-center group hover:bg-white/25 hover:shadow-xl hover:shadow-[#fd5202]/20 hover:border-[#fd5202]/40 transition-all duration-500 hover:scale-105">
              <div className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 bg-[#fd5202]/20 backdrop-blur-sm rounded-full flex items-center justify-center mx-auto mb-2 group-hover:bg-[#fd5202]/30 transition-all duration-300 shadow-lg shadow-[#fd5202]/20">
                <BiGlobe className="h-4 w-4 sm:h-5 sm:w-5 md:h-6 md:w-6 text-[#fd5202] drop-shadow-sm" />
              </div>
              <h3 className="text-xs sm:text-sm md:text-base font-bold text-white mb-1 drop-shadow-md">
                Multi-Platform
              </h3>
              <p className="text-xs text-gray-200 drop-shadow-sm hidden sm:block">
                3 Major Platforms
              </p>
            </div>

            <div className="bg-white/15 backdrop-blur-2xl border border-white/30 rounded-xl p-3 sm:p-4 text-center group hover:bg-white/25 hover:shadow-xl hover:shadow-[#fd5202]/20 hover:border-[#fd5202]/40 transition-all duration-500 hover:scale-105">
              <div className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 bg-[#fd5202]/20 backdrop-blur-sm rounded-full flex items-center justify-center mx-auto mb-2 group-hover:bg-[#fd5202]/30 transition-all duration-300 shadow-lg shadow-[#fd5202]/20">
                <BiTargetLock className="h-4 w-4 sm:h-5 sm:w-5 md:h-6 md:w-6 text-[#fd5202] drop-shadow-sm" />
              </div>
              <h3 className="text-xs sm:text-sm md:text-base font-bold text-white mb-1 drop-shadow-md">
                Multi-Language
              </h3>
              <p className="text-xs text-gray-200 drop-shadow-sm hidden sm:block">3 Languages</p>
            </div>

            <div className="bg-white/15 backdrop-blur-2xl border border-white/30 rounded-xl p-3 sm:p-4 text-center group hover:bg-white/25 hover:shadow-xl hover:shadow-[#fd5202]/20 hover:border-[#fd5202]/40 transition-all duration-500 hover:scale-105">
              <div className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 bg-[#fd5202]/20 backdrop-blur-sm rounded-full flex items-center justify-center mx-auto mb-2 group-hover:bg-[#fd5202]/30 transition-all duration-300 shadow-lg shadow-[#fd5202]/20">
                <BiBuildings className="h-4 w-4 sm:h-5 sm:w-5 md:h-6 md:w-6 text-[#fd5202] drop-shadow-sm" />
              </div>
              <h3 className="text-xs sm:text-sm md:text-base font-bold text-white mb-1 drop-shadow-md">
                Established
              </h3>
              <p className="text-xs text-gray-200 drop-shadow-sm hidden sm:block">2023</p>
            </div>
          </div>

          <div className="text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-[#fd5202]/20 to-[#fd5202]/10 backdrop-blur-xl border border-[#fd5202]/40 rounded-full shadow-lg shadow-[#fd5202]/30 hover:shadow-xl hover:shadow-[#fd5202]/40 transition-all duration-300">
              <div className="w-1.5 h-1.5 bg-[#fd5202] rounded-full animate-pulse shadow-sm shadow-[#fd5202]/50"></div>
              <span className="text-xs sm:text-sm text-white font-medium drop-shadow-sm">
                Est. 2023 • Horn of Africa
              </span>
              <div className="w-1.5 h-1.5 bg-[#fd5202] rounded-full animate-pulse shadow-sm shadow-[#fd5202]/50"></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
