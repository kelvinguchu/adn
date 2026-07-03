'use client'

import React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { format } from 'date-fns'
import { BiLogOut, BiCalendar, BiDownload, BiX } from 'react-icons/bi'
import { BlogCategory, User } from '@/payload-types'
import { Skeleton } from '@/components/ui/skeleton'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import CategoryLinks from './CategoryLinks'
import SocialIcons from './SocialIcons'
import WeatherDisplay from './WeatherDisplay'
import type { CountryTabItem } from './CountryTabs'
import { PushNotificationManager } from '@/components/notifications/PushNotificationManager'

interface BrandLogo {
  src: string
  alt: string
  width: number
  height: number
}

interface MobileMenuProps {
  isMenuOpen: boolean
  setIsMenuOpen: (isOpen: boolean) => void
  categories: BlogCategory[]
  countries: CountryTabItem[]
  brand: BrandLogo
  homeHref: string
  user: User | null | undefined
  authLoading: boolean
  authLogout: () => void
  getInitials: (name?: string | null, email?: string | null) => string
  isInstallable: boolean
  handleInstallClick: () => void
}

const SectionHeader: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="mb-3 flex items-center gap-2 px-4">
    <span className="h-3.5 w-1.5 bg-[#fd5202]" />
    <span className="font-display text-[11px] font-bold uppercase tracking-[0.22em] text-white/45">
      {children}
    </span>
  </div>
)

const MobileMenu: React.FC<MobileMenuProps> = ({
  isMenuOpen,
  setIsMenuOpen,
  categories,
  countries,
  brand,
  homeHref,
  user,
  authLoading,
  authLogout,
  getInitials,
  isInstallable,
  handleInstallClick,
}) => {
  const router = useRouter()

  if (!isMenuOpen) {
    return null
  }

  const closeMenu = () => setIsMenuOpen(false)

  const handleMobileCountrySelect = (country: CountryTabItem) => {
    closeMenu()
    router.push(`/${country.slug}`)
  }

  let authSectionContent
  if (authLoading) {
    authSectionContent = <Skeleton className="h-11 w-full rounded-[3px] bg-white/10" />
  } else if (user) {
    authSectionContent = (
      <div className="flex items-center gap-3">
        <Link
          href="/account"
          onClick={closeMenu}
          className="flex min-w-0 flex-1 items-center gap-3 rounded-[3px] border border-white/10 bg-white/[0.03] px-3 py-2.5 transition-colors hover:border-[#fd5202]"
        >
          <Avatar className="h-8 w-8 border border-white/20">
            <AvatarImage
              src={
                user.profilePicture &&
                typeof user.profilePicture === 'object' &&
                user.profilePicture.url
                  ? user.profilePicture.url
                  : undefined
              }
              alt={user.name ?? 'User'}
            />
            <AvatarFallback className="bg-[#fd5202] text-[11px] font-bold text-white">
              {getInitials(user.name, user.email)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <span className="block text-[10px] font-bold uppercase tracking-widest text-[#fd5202]">
              Account
            </span>
            <span className="block truncate text-sm font-semibold text-white">
              {user.name ?? user.email?.split('@')[0]}
            </span>
          </div>
        </Link>
        <button
          onClick={() => {
            authLogout()
            closeMenu()
          }}
          aria-label="Log out"
          className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-[3px] border border-white/10 text-white/70 transition-colors hover:border-[#fd5202] hover:text-[#fd5202]"
        >
          <BiLogOut className="h-5 w-5" />
        </button>
      </div>
    )
  } else {
    authSectionContent = (
      <div className="grid grid-cols-2 gap-2">
        <Link
          href="/login"
          onClick={closeMenu}
          className="rounded-[3px] border border-white/20 px-3 py-3 text-center font-display text-sm font-bold uppercase tracking-wide text-white transition-colors hover:border-white hover:bg-white/10"
        >
          Login
        </Link>
        <Link
          href="/register"
          onClick={closeMenu}
          className="rounded-[3px] bg-[#fd5202] px-3 py-3 text-center font-display text-sm font-bold uppercase tracking-wide text-white transition-colors hover:bg-[#c43d02]"
        >
          Register
        </Link>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-[110] flex flex-col bg-[#1a166b] font-display text-white lg:hidden">
      {/* Masthead */}
      <div className="flex shrink-0 items-center justify-between border-b-2 border-[#fd5202] bg-[#151257] px-4 py-3">
        <Link href={homeHref} onClick={closeMenu} aria-label={`${brand.alt} home`}>
          <Image
            src={brand.src}
            alt={brand.alt}
            width={brand.width}
            height={brand.height}
            className="h-8 w-auto max-w-[200px] object-contain object-left"
          />
        </Link>
        <button
          onClick={closeMenu}
          aria-label="Close menu"
          className="flex h-9 items-center gap-1.5 rounded-[2px] border border-white/15 px-3 font-display text-xs font-bold uppercase tracking-wide text-white/80 transition-colors hover:border-[#fd5202] hover:text-[#fd5202]"
        >
          <BiX className="h-5 w-5" />
          Close
        </button>
      </div>

      {/* Scrollable body */}
      <div className="flex-1 overflow-y-auto overscroll-contain">
        {/* Primary nav */}
        <div className="py-4">
          <CategoryLinks categories={categories} isMobile onLinkClick={closeMenu} />
        </div>

        {/* Editions */}
        {countries.length > 0 && (
          <div className="border-t border-white/10 py-4">
            <SectionHeader>Editions</SectionHeader>
            <div className="grid grid-cols-2 gap-2 px-4">
              {countries.map((country) => (
                <button
                  key={country.slug}
                  type="button"
                  onClick={() => handleMobileCountrySelect(country)}
                  className="group flex items-center justify-between rounded-[3px] border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm font-bold uppercase tracking-wide text-white/75 transition hover:border-[#fd5202] hover:text-white"
                >
                  <span className="truncate">{country.label}</span>
                  {country.code && (
                    <span className="ml-2 shrink-0 text-[11px] font-black tracking-widest text-[#fd5202]">
                      {country.code}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Connect */}
        <div className="space-y-5 border-t border-white/10 py-4">
          <div className="flex items-center gap-2 px-4 text-sm text-white/60">
            <BiCalendar className="h-4 w-4 text-[#fd5202]" />
            <span className="uppercase tracking-wide">{format(new Date(), 'EEEE, MMMM d, yyyy')}</span>
          </div>

          <div className="px-4">
            <WeatherDisplay />
          </div>

          <div>
            <SectionHeader>Notifications</SectionHeader>
            <div className="px-4">
              <PushNotificationManager />
            </div>
          </div>

          <div>
            <SectionHeader>Follow</SectionHeader>
            <div className="px-4">
              <SocialIcons className="flex items-center gap-5" iconSize={22} />
            </div>
          </div>

          {isInstallable && (
            <div className="px-4">
              <button
                onClick={() => {
                  handleInstallClick()
                  closeMenu()
                }}
                className="flex w-full items-center justify-center gap-2 rounded-[3px] bg-[#fd5202] px-4 py-3 font-display text-sm font-bold uppercase tracking-wide text-white transition-colors hover:bg-[#c43d02]"
              >
                <BiDownload className="h-5 w-5" />
                <span>Install ADN TV News App</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Sticky auth footer */}
      <div className="shrink-0 border-t border-white/10 bg-[#151257] p-4">{authSectionContent}</div>
    </div>
  )
}

export default MobileMenu
