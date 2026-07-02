'use client'

import React, { useEffect, useState } from 'react'
import { BiLoaderAlt } from 'react-icons/bi'
import { usePathname, useRouter } from 'next/navigation'

export interface CountryTabItem {
  label: string
  slug: string
  code?: string
}

interface CountryTabsProps {
  countries: CountryTabItem[]
  isMobile?: boolean
}

const CountryTabs: React.FC<CountryTabsProps> = ({ countries, isMobile = false }) => {
  const router = useRouter()
  const pathname = usePathname()
  const [loadingCountry, setLoadingCountry] = useState<string | null>(null)

  useEffect(() => {
    if (loadingCountry) {
      const activeSlug = pathname?.split('/').find((segment) => segment.length > 0) ?? ''
      if (activeSlug === loadingCountry) {
        setLoadingCountry(null)
      }
    }
  }, [pathname, loadingCountry])

  useEffect(() => {
    const prefetchRoutes = () => {
      for (const country of countries) {
        router.prefetch(`/${country.slug}`)
      }
    }

    prefetchRoutes()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (countries.length === 0) {
    return null
  }

  const handleCountryClick = (slug: string) => {
    const destination = `/${slug}`
    setLoadingCountry(slug)
    router.push(destination)
  }

  const isCountryActive = (slug: string) => {
    const pathSegments = pathname?.split('/').filter(Boolean) ?? []
    const activeSlug = pathSegments[0]
    return activeSlug === slug
  }

  const isCountryLoading = (slug: string) => {
    return loadingCountry === slug
  }

  const renderCountryButton = (country: CountryTabItem, compact = false) => {
    const { label, slug } = country
    const isActive = isCountryActive(slug)
    const isLoading = isCountryLoading(slug)
    const paddingClasses = compact ? 'px-3 py-1 text-xs' : 'px-4 py-1 text-sm'
    const spacingClasses = compact ? 'gap-1.5' : 'gap-2'
    const labelClasses = compact ? 'text-[11px]' : 'text-[13px]'

    const widthClasses = compact ? 'min-w-0' : ''

    const baseClasses = `relative flex items-center justify-center ${spacingClasses} whitespace-nowrap rounded-none ${paddingClasses} font-semibold uppercase tracking-wide transition-colors duration-200 border-b-2`
    const activeClasses = 'text-[#2aaac6] border-[#2aaac6]'
    const loadingClasses = 'cursor-wait text-slate-400 border-transparent'
    const defaultClasses =
      'text-slate-500 border-transparent hover:text-slate-900 hover:border-slate-200'
    const cursorClass = isLoading ? 'cursor-wait' : 'cursor-pointer'

    const stateClass = (() => {
      if (isLoading) {
        return loadingClasses
      }

      if (isActive) {
        return activeClasses
      }

      return defaultClasses
    })()

    return (
      <button
        key={slug}
        type="button"
        onClick={() => handleCountryClick(slug)}
        className={`${baseClasses} ${stateClass} ${widthClasses} ${cursorClass}`.trim()}
        disabled={isLoading}
        aria-pressed={isActive}
      >
        <span className={`flex items-center ${spacingClasses}`}>
          {isLoading && <BiLoaderAlt className="h-3 w-3 animate-spin" />}
          <span className={labelClasses}>{label}</span>
        </span>
      </button>
    )
  }

  if (isMobile) {
    return (
      <div className="w-full border-t border-gray-100 bg-white px-3 py-2 sm:px-4 lg:hidden">
        <div className="mx-auto flex min-h-[36px] w-full max-w-6xl items-center justify-center">
          <div className="w-full overflow-x-auto">
            <div className="flex min-w-full items-center justify-center gap-3 md:gap-4">
              {countries.map((country) => renderCountryButton(country, true))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="hidden w-full border-t border-gray-100 bg-white px-4 py-2 lg:block">
      <div className="mx-auto w-full max-w-6xl">
        <div className="overflow-x-auto">
          <div className="flex min-w-max items-center justify-center gap-3">
            {countries.map((country) => renderCountryButton(country))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default CountryTabs
