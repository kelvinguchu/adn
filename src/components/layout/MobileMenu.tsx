'use client'

import React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { format } from 'date-fns'
import { BiLogOut, BiCalendar, BiDownload } from 'react-icons/bi'
import { BlogCategory, User } from '@/payload-types'
import { Skeleton } from '@/components/ui/skeleton'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import CategoryLinks from './CategoryLinks'
import SocialIcons from './SocialIcons'
import WeatherDisplay from './WeatherDisplay'
import type { CountryTabItem } from './CountryTabs'
import { PushNotificationManager } from '@/components/notifications/PushNotificationManager'

interface MobileMenuProps {
  isMenuOpen: boolean
  setIsMenuOpen: (isOpen: boolean) => void
  categories: BlogCategory[]
  countries: CountryTabItem[]
  user: User | null | undefined
  authLoading: boolean
  authLogout: () => void
  getInitials: (name?: string | null, email?: string | null) => string
  isInstallable: boolean
  handleInstallClick: () => void
}

const MobileMenu: React.FC<MobileMenuProps> = ({
  isMenuOpen,
  setIsMenuOpen,
  categories,
  countries,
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

  const handleMobileCountrySelect = (country: CountryTabItem) => {
    setIsMenuOpen(false)
    router.push(`/${country.slug}`)
  }

  let authSectionContent
  if (authLoading) {
    authSectionContent = <Skeleton className="h-10 w-full rounded-md mt-1" />
  } else if (user) {
    authSectionContent = (
      <>
        <Link
          href="/account"
          className="flex items-center px-3 py-2 rounded-md text-gray-700 hover:bg-gray-50 hover:text-[#2aaac6]"
          onClick={() => setIsMenuOpen(false)}
        >
          <Avatar className="h-6 w-6 mr-2 border border-slate-200">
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
            <AvatarFallback className="text-[10px] font-medium bg-slate-100 text-slate-500">
              {getInitials(user.name, user.email)}
            </AvatarFallback>
          </Avatar>
          <span className="truncate max-w-[200px]">{user.name ?? user.email?.split('@')[0]}</span>
        </Link>
        <button
          className="text-left flex w-full px-3 py-2 rounded-md text-gray-700 hover:bg-gray-50 hover:text-red-500"
          onClick={() => {
            authLogout()
            setIsMenuOpen(false)
          }}
        >
          <BiLogOut className="h-5 w-5 mr-2" />
          Logout
        </button>
      </>
    )
  } else {
    authSectionContent = (
      <>
        <Link
          href="/login"
          className="block px-3 py-2 rounded-md text-gray-700 hover:bg-gray-50 hover:text-[#2aaac6]"
          onClick={() => setIsMenuOpen(false)}
        >
          Login
        </Link>
        <Link
          href="/register"
          className="block px-3 py-2 rounded-md text-gray-700 hover:bg-gray-50 hover:text-[#2aaac6]"
          onClick={() => setIsMenuOpen(false)}
        >
          Register
        </Link>
      </>
    )
  }

  return (
    <div className="lg:hidden border-t z-50 border-gray-200 bg-white fixed top-[55px] left-0 right-0 bottom-0 overflow-y-auto">
      <div className="container mx-auto px-4 py-4 pb-20">
        <nav className="flex flex-col space-y-2 pt-4">
          <CategoryLinks
            categories={categories}
            isMobile={true}
            onLinkClick={() => setIsMenuOpen(false)}
          />

          {countries.length > 0 && (
            <div className="border-t mt-4 pt-4 space-y-3">
              <div className="text-sm font-semibold uppercase tracking-wide text-gray-500 px-3">
                Countries
              </div>
              <div className="px-3">
                <div className="grid grid-cols-2 gap-2">
                  {countries.map((country) => (
                    <button
                      key={country.slug}
                      type="button"
                      onClick={() => handleMobileCountrySelect(country)}
                      className="rounded-md border border-gray-200 px-3 py-2 text-sm font-semibold uppercase text-gray-600 transition hover:border-[#2aaac6] hover:text-[#2aaac6]"
                    >
                      {country.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="border-t mt-4 pt-4 space-y-3">
            <div className="flex items-center px-3 py-2 text-sm text-gray-600">
              <BiCalendar className="mr-2 h-4 w-4" />
              <span>{format(new Date(), 'EEEE, MMMM d, yyyy')}</span>
            </div>

            <div className="px-3 py-2">
              <WeatherDisplay />
            </div>

            <div className="px-3 py-2">
              <div className="text-sm text-gray-600 mb-2">Notifications</div>
              <PushNotificationManager />
            </div>

            <div className="px-3 py-2">
              <div className="text-sm text-gray-600 mb-2">Follow Us</div>
              <SocialIcons className="flex items-center space-x-4" iconSize={20} />
            </div>

            {isInstallable && (
              <div className="px-3 py-2">
                <button
                  onClick={() => {
                    handleInstallClick()
                    setIsMenuOpen(false)
                  }}
                  className="flex items-center gap-2 w-full px-4 py-3 bg-[#2EC6FE] text-white rounded-md hover:bg-[#26a8d1] transition-colors"
                >
                  <BiDownload className="h-5 w-5" />
                  <span className="font-medium">Install Dawan Africa App</span>
                </button>
              </div>
            )}
          </div>

          <div className="pt-2 pb-1 border-t mt-2">{authSectionContent}</div>
        </nav>
      </div>
    </div>
  )
}

export default MobileMenu
