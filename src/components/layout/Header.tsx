'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { format } from 'date-fns'
import { useSearchParams } from 'next/navigation'
import { BiCalendar, BiSearch, BiMenu, BiX, BiDownload } from 'react-icons/bi'

import { BlogCategory, User as AuthUser } from '@/payload-types'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/contexts/AuthContext'
import { useSearchStore } from '@/store/searchStore'
import SocialIcons from './SocialIcons'
import WeatherDisplay from './WeatherDisplay'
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

  const { countryPath } = useCountryPath()
  const homeHref = countryPath || '/'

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
      globalThis.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt as EventListener)
      globalThis.addEventListener('appinstalled', handleAppInstalled as EventListener)
    }

    return () => {
      if (typeof globalThis.removeEventListener === 'function') {
        globalThis.removeEventListener(
          'beforeinstallprompt',
          handleBeforeInstallPrompt as EventListener,
        )
        globalThis.removeEventListener('appinstalled', handleAppInstalled as EventListener)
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
    <header className="sticky top-0 z-[100] w-full bg-white shadow-sm overflow-x-hidden">
      <div className="border-b border-gray-100">
        <div className="container mx-auto w-full max-w-full px-3 sm:px-4">
          <div className="flex items-center justify-between py-2">
            <div className="lg:hidden">
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="flex h-10 w-10 items-center justify-center rounded-md text-gray-600 transition-colors hover:bg-gray-100 hover:text-[#2aaac6]"
                aria-label="Open main menu"
              >
                {isMenuOpen ? <BiX className="h-5 w-5" /> : <BiMenu className="h-5 w-5" />}
              </button>
            </div>

            <div className="hidden lg:block">
              <Link href={homeHref}>
                <Image
                  src="/logo.png"
                  alt="Dawan Africa"
                  width={200}
                  height={45}
                  className="h-[45px] w-auto"
                />
              </Link>
            </div>

            <div className="flex items-center justify-center space-x-6">
              <div className="lg:hidden">
                <Link href={homeHref}>
                  <Image
                    src="/logo.png"
                    alt="Dawan Africa"
                    width={140}
                    height={32}
                    className="h-[32px] w-auto"
                  />
                </Link>
              </div>

              <div className="hidden md:block">
                <SocialIcons />
              </div>

              <div className="hidden md:flex items-center text-xs text-gray-500">
                <BiCalendar className="mr-1.5 h-3.5 w-3.5" />
                <span>{formattedDate}</span>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="hidden md:block">
                <WeatherDisplay />
              </div>

              <div className="hidden md:block">
                <PushNotificationManager />
              </div>

              {isInstallable && (
                <button
                  onClick={handleInstallClick}
                  className="hidden cursor-pointer md:flex items-center gap-2 px-1 py-1.5 text-gray-600 hover:text-[#2aaac6] hover:bg-gray-100 rounded-md transition-colors"
                >
                  <BiDownload className="h-4 w-4" />
                  <span className="text-xs">Install App</span>
                </button>
              )}

              <UserAuth />

              <div className="lg:hidden">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setSearchOpen(!searchOpen)}
                  className="text-gray-600 hover:text-[#2aaac6]"
                  aria-label="Search"
                >
                  <BiSearch className="h-5 w-5" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="border-b border-gray-100/60 bg-white/95 backdrop-blur">
        <DesktopNav categories={categories} />
        <CountryTabs countries={countries} />
      </div>

      <MobileSearch searchOpen={searchOpen} />

      <MobileMenu
        isMenuOpen={isMenuOpen}
        setIsMenuOpen={setIsMenuOpen}
        categories={categories}
        countries={countries}
        user={user as AuthUser | null | undefined}
        authLoading={authLoading}
        authLogout={authLogout}
        getInitials={getInitials}
        isInstallable={isInstallable}
        handleInstallClick={handleInstallClick}
      />

      <div className="border-t border-gray-100/60 bg-white/95 backdrop-blur">
        <CountryTabs countries={countries} isMobile={true} />
      </div>
    </header>
  )
}

export default Header
