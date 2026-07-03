'use client'

import { useEffect, useMemo, useState } from 'react'
import { usePathname } from 'next/navigation'

const COUNTRY_CODE_TO_PATH = {
  ke: '/ke',
  so: '/so',
  dj: '/dj',
  et: '/et',
  er: '/er',
} as const

type CountryCode = keyof typeof COUNTRY_CODE_TO_PATH
type CountryPath = (typeof COUNTRY_CODE_TO_PATH)[CountryCode]

type NullableCountryPath = CountryPath | ''
type NullableCountryCode = CountryCode | null

const COUNTRY_PATH_TO_CODE: Record<CountryPath, CountryCode> = {
  '/ke': 'ke',
  '/so': 'so',
  '/dj': 'dj',
  '/et': 'et',
  '/er': 'er',
}

const COUNTRY_SEGMENT_TO_CODE: Record<string, CountryCode> = {
  ke: 'ke',
  kenya: 'ke',
  so: 'so',
  somalia: 'so',
  dj: 'dj',
  djibouti: 'dj',
  et: 'et',
  ethiopia: 'et',
  er: 'er',
  eritrea: 'er',
}

const COOKIE_NAME = 'preferred-country-path'
const COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24
const COOKIE_ATTRIBUTES = `;path=/;max-age=${COOKIE_MAX_AGE_SECONDS};samesite=lax`

const isSupportedCountryPath = (value: string): value is CountryPath => {
  switch (value) {
    case '/ke':
    case '/so':
    case '/dj':
    case '/et':
    case '/er':
      return true
    default:
      return false
  }
}

const readPreferredCountryPath = (): NullableCountryPath => {
  if (typeof document === 'undefined') {
    return ''
  }

  const cookiePattern = new RegExp(`(?:^|;\\s*)${COOKIE_NAME}=([^;]*)`)
  const match = cookiePattern.exec(document.cookie)

  if (!match) {
    return ''
  }

  const decoded = decodeURIComponent(match[1])
  const normalized = decoded.trim().toLowerCase()

  if (isSupportedCountryPath(normalized)) {
    return normalized
  }

  const mappedCode = COUNTRY_SEGMENT_TO_CODE[normalized]
  if (mappedCode) {
    return COUNTRY_CODE_TO_PATH[mappedCode]
  }

  return ''
}

const writePreferredCountryPath = (value: CountryPath) => {
  if (typeof document === 'undefined') {
    return
  }

  const normalized = value.toLowerCase()
  document.cookie = `${COOKIE_NAME}=${encodeURIComponent(normalized)}${COOKIE_ATTRIBUTES}`
}

const clearPreferredCountryPath = () => {
  if (typeof document === 'undefined') {
    return
  }

  document.cookie = `${COOKIE_NAME}=;path=/;max-age=0;samesite=lax`
}

export interface CountryPathState {
  countryPath: NullableCountryPath
  countryCode: NullableCountryCode
  detectedPath: NullableCountryPath
  setCountryPath: (value: NullableCountryPath) => void
}

export const useCountryPath = (): CountryPathState => {
  const pathname = usePathname()
  // Start empty so the first client render matches the server (which has no cookie);
  // the preferred-country cookie is read after mount in the effect below to avoid a
  // hydration mismatch on the header nav/logo hrefs.
  const [storedPath, setStoredPath] = useState<NullableCountryPath>('')

  // The shared header lives in a static layout, so `usePathname()` (and the cookie) can
  // differ between the server HTML and the first client render. Resolve the country only
  // after mount so SSR and hydration always agree, then update client-side.
  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    setMounted(true)
  }, [])

  const rawDetectedPath = useMemo<NullableCountryPath>(() => {
    if (!pathname) {
      return ''
    }

    const normalizedPath = pathname.replace(/^\/+/, '')
    const [firstSegment] = normalizedPath.split('/')

    if (!firstSegment) {
      return ''
    }

    const segment = firstSegment.toLowerCase()
    const mappedCode = COUNTRY_SEGMENT_TO_CODE[segment]

    if (mappedCode) {
      return COUNTRY_CODE_TO_PATH[mappedCode]
    }

    return ''
  }, [pathname])

  useEffect(() => {
    if (rawDetectedPath) {
      if (storedPath !== rawDetectedPath) {
        setStoredPath(rawDetectedPath)
        writePreferredCountryPath(rawDetectedPath)
      }
      return
    }

    if (storedPath) {
      return
    }

    const cookieValue = readPreferredCountryPath()

    if (cookieValue) {
      setStoredPath(cookieValue)
    }
  }, [rawDetectedPath, storedPath])

  // Before mount both the server and the client render an empty (country-less) state.
  const detectedPath: NullableCountryPath = mounted ? rawDetectedPath : ''
  const countryPath = mounted ? rawDetectedPath || storedPath : ''
  const countryCode: NullableCountryCode = countryPath ? COUNTRY_PATH_TO_CODE[countryPath] : null

  const setCountryPath = (value: NullableCountryPath) => {
    if (!value) {
      setStoredPath('')
      clearPreferredCountryPath()
      return
    }

    const normalized = value.toLowerCase()

    if (isSupportedCountryPath(normalized)) {
      setStoredPath(normalized)
      writePreferredCountryPath(normalized)
      return
    }

    const mappedCode = COUNTRY_SEGMENT_TO_CODE[normalized]
    if (mappedCode) {
      const path = COUNTRY_CODE_TO_PATH[mappedCode]
      setStoredPath(path)
      writePreferredCountryPath(path)
      return
    }

    setStoredPath('')
    clearPreferredCountryPath()
  }

  return {
    countryPath,
    countryCode,
    detectedPath,
    setCountryPath,
  }
}
