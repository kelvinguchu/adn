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
}

const CountryTabs: React.FC<CountryTabsProps> = ({ countries }) => {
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

  const renderCountryButton = (country: CountryTabItem) => {
    const { label, slug } = country
    const isActive = isCountryActive(slug)
    const isLoading = isCountryLoading(slug)

    const baseClasses =
      'relative flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] transition-colors duration-200'
    const activeClasses = 'bg-[#fd5202] text-white'
    const loadingClasses = 'cursor-wait bg-white/10 text-white/40'
    const defaultClasses = 'text-white/60 hover:bg-white/10 hover:text-white'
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
        className={`${baseClasses} ${stateClass} ${cursorClass}`.trim()}
        disabled={isLoading}
        aria-pressed={isActive}
      >
        {isLoading && <BiLoaderAlt className="h-3 w-3 animate-spin" />}
        <span>{label}</span>
      </button>
    )
  }

  return (
    <div className="flex items-center gap-2 font-display">
      <span className="hidden shrink-0 items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#fd5202] xl:flex">
        Editions
      </span>
      <div className="no-scrollbar flex items-center gap-1 overflow-x-auto">
        {countries.map((country) => renderCountryButton(country))}
      </div>
    </div>
  )
}

export default CountryTabs
