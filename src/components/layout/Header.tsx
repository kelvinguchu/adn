'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { format } from 'date-fns'
import { useSearchParams } from 'next/navigation'
import { BiCalendar, BiSearch, BiMenu, BiX, BiDownload } from 'react-icons/bi'

import { BlogCategory } from '@/payload-types'
import { useAuth } from '@/contexts/AuthContext'
import { useSearchStore } from '@/store/searchStore'
import SocialIcons from './SocialIcons'
import UserAuth from './UserAuth'
import DesktopNav from './DesktopNav'
import CountryTabs, { CountryTabItem } from './CountryTabs'
import MobileSearch from './MobileSearch'
import MobileMenu from './MobileMenu'
import { PushNotificationManager } from '@/components/notifications/PushNotificationManager'
import { useCountryPath } from '@/hooks/useCountryPath'

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[]
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed'
    platform: string
  }>
  prompt(): Promise<void>
}

interface HeaderProps {
  initialCategories?: BlogCategory[]
}

const countries: CountryTabItem[] = [
  { label: 'Somalia', slug: 'somalia', code: 'SO' },
  { label: 'Kenya', slug: 'kenya', code: 'KE' },
  { label: 'Djibouti', slug: 'djibouti', code: 'DJ' },
  { label: 'Ethiopia', slug: 'ethiopia', code: 'ET' },
  { label: 'Eritrea', slug: 'eritrea', code: 'ER' },
]

interface BrandLogo {
  src: string
  alt: string
  width: number
  height: number
}

const DEFAULT_BRAND: BrandLogo = {
  src: '/logo-light.png',
  alt: 'ADN TV News',
  width: 2194,
  height: 354,
}

// per-edition logo shown in the header when viewing a country edition
const COUNTRY_BRAND: Record<string, BrandLogo> = {
  ke: { src: '/country_logos/kenya-light.png', alt: 'ADN Kenya', width: 1712, height: 208 },
  so: { src: '/country_logos/somalia-light.png', alt: 'ADN Somalia', width: 2014, height: 216 },
  dj: { src: '/country_logos/djibouti-light.png', alt: 'ADN Djibouti', width: 2008, height: 213 },
  et: { src: '/country_logos/ethiopia-light.png', alt: 'ADN Ethiopia', width: 2037, height: 216 },
  er: { src: '/country_logos/eritrea-light.png', alt: 'ADN Eritrea', width: 1931, height: 211 },
}

const getInitials = (name?: string | null, email?: string | null): string => {
  if (name) {
    const parts = name.split(' ')
    if (parts.length > 1) {
      const firstInitial = parts[0]?.[0] ?? ''
      const lastPart = parts.at(-1)
      const lastInitial = lastPart ? lastPart[0] : ''
      return `${firstInitial ?? ''}${lastInitial ?? ''}`.toUpperCase()
    }
    return name.substring(0, 2).toUpperCase()
  }
  if (email) {
    return email.substring(0, 2).toUpperCase()
  }
  return 'U'
}

const Header: React.FC<HeaderProps> = ({ initialCategories = [] }) => {
  const { user, isLoading: authLoading, logout: authLogout } = useAuth()
  const searchParams = useSearchParams()
  const { setSearchTerm, setSearchField } = useSearchStore()

  useEffect(() => {
    const urlSearch = searchParams.get('search') ?? ''
    const urlSearchField = searchParams.get('searchField') ?? 'name'

    if (urlSearch) {
      setSearchTerm(urlSearch)
      setSearchField(urlSearchField)
    }
  }, [searchParams, setSearchTerm, setSearchField])

  const categories = initialCategories
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)

  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [isInstallable, setIsInstallable] = useState(false)

  const { countryPath, countryCode } = useCountryPath()
  const homeHref = countryPath || '/'

  // keep the edition's logo while browsing that edition — including non-country pages
  // like /account — by using the persisted country preference, not just the current URL
  const brand = (countryCode && COUNTRY_BRAND[countryCode]) || DEFAULT_BRAND

  const today = new Date()
  const formattedDate = format(today, 'EEEE, MMMM d, yyyy')

  useEffect(() => {
    if (typeof globalThis === 'undefined') {
      return
    }

    const mediaQuery =
      typeof globalThis.matchMedia === 'function'
        ? globalThis.matchMedia('(display-mode: standalone)')
        : null

    if (mediaQuery?.matches) {
      setIsInstallable(false)
      return
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e as BeforeInstallPromptEvent)
      setIsInstallable(true)
    }

    const handleAppInstalled = () => {
      setDeferredPrompt(null)
      setIsInstallable(false)
    }

    if (typeof globalThis.addEventListener === 'function') {
      globalThis.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
      globalThis.addEventListener('appinstalled', handleAppInstalled)
    }

    return () => {
      if (typeof globalThis.removeEventListener === 'function') {
        globalThis.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
        globalThis.removeEventListener('appinstalled', handleAppInstalled)
      }
    }
  }, [])

  const handleInstallClick = async () => {
    if (!deferredPrompt) return

    try {
      await deferredPrompt.prompt()
      const choiceResult = await deferredPrompt.userChoice

      if (choiceResult.outcome === 'accepted') {
        setDeferredPrompt(null)
        setIsInstallable(false)
      }
    } catch (error) {
      console.error('Install prompt error:', error)
    }
  }

  return (
    <header className="sticky top-0 z-[100] w-full overflow-x-hidden font-display">
      {/* Tier 1 — utility strip (hidden on mobile; its contents live in the mobile menu) */}
      <div className="hidden border-b border-white/10 bg-[#151257] text-white/85 md:block">
        <div className="container mx-auto px-3 sm:px-4">
          <div className="flex h-9 items-center gap-3 text-xs">
            <div className="hidden shrink-0 items-center gap-1.5 md:flex">
              <BiCalendar className="h-3.5 w-3.5 text-[#fd5202]" />
              <span className="uppercase tracking-wide">{formattedDate}</span>
            </div>
            <span className="hidden h-4 w-px bg-white/20 md:block" />

            <div className="min-w-0 flex-1">
              <CountryTabs countries={countries} />
            </div>

            <div className="flex shrink-0 items-center gap-4">
              <div className="hidden md:block">
                <SocialIcons />
              </div>
              <span className="hidden h-4 w-px bg-white/20 md:block" />
              <div className="hidden md:block">
                <PushNotificationManager />
              </div>

              {isInstallable && (
                <button
                  onClick={handleInstallClick}
                  className="hidden cursor-pointer items-center gap-1.5 rounded-[2px] px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-white/85 transition-colors hover:bg-white/10 hover:text-white md:flex"
                >
                  <BiDownload className="h-4 w-4" />
                  <span>Install App</span>
                </button>
              )}

              <UserAuth />
            </div>
          </div>
        </div>
      </div>

      {/* Tier 2 — brand + primary nav */}
      <div className="bg-[#1a166b] shadow-[0_2px_20px_rgba(18,16,63,0.35)]">
        <div className="container mx-auto px-3 sm:px-4">
          <div className="flex items-center gap-4 py-3 lg:gap-8">
            <Link href={homeHref} className="min-w-0 shrink" aria-label={`${brand.alt} home`}>
              <Image
                src={brand.src}
                alt={brand.alt}
                width={brand.width}
                height={brand.height}
                priority
                className="h-7 w-auto max-w-[150px] object-contain object-left sm:h-8 sm:max-w-[240px] lg:h-10 lg:max-w-none"
              />
            </Link>

            <div className="hidden min-w-0 flex-1 lg:block">
              <DesktopNav categories={categories} />
            </div>

            <div className="ml-auto flex items-center gap-1 lg:hidden">
              <button
                onClick={() => setSearchOpen(!searchOpen)}
                className="flex h-10 w-10 items-center justify-center rounded-[3px] text-white/80 transition-colors hover:bg-white/10 hover:text-white"
                aria-label="Search"
              >
                <BiSearch className="h-5 w-5" />
              </button>
              <div className="md:hidden">
                <UserAuth />
              </div>
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="flex h-10 w-10 items-center justify-center rounded-[3px] text-white/80 transition-colors hover:bg-white/10 hover:text-white"
                aria-label="Open main menu"
              >
                {isMenuOpen ? <BiX className="h-6 w-6" /> : <BiMenu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      <MobileSearch searchOpen={searchOpen} />

      <MobileMenu
        isMenuOpen={isMenuOpen}
        setIsMenuOpen={setIsMenuOpen}
        categories={categories}
        countries={countries}
        brand={brand}
        homeHref={homeHref}
        user={user}
        authLoading={authLoading}
        authLogout={authLogout}
        getInitials={getInitials}
        isInstallable={isInstallable}
        handleInstallClick={handleInstallClick}
      />
    </header>
  )
}

export default Header
