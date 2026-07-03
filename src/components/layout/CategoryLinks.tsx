'use client'

import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { motion } from 'framer-motion'
import { BlogCategory } from '@/payload-types'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useCountryPath } from '@/hooks/useCountryPath'

interface CategoryLinksProps {
  categories: BlogCategory[]
  isMobile?: boolean
  onLinkClick?: () => void
}

interface CategoryItem {
  id: string
  href: string
  text: string
  type: 'category' | 'static'
}

const prioritizedCategoryNames: string[] = [
  'Politics',
  'Business',
  'Opinion',
  'Sports',
  'Culture & Living',
  'Explainers',
]

const FILTERED_NAMES = new Set(['Popular News', 'Recent News'])
const skeletonPlaceholderKeys = ['one', 'two', 'three'] as const

const CategoryLinks: React.FC<CategoryLinksProps> = (props) => {
  const { categories, isMobile = false, onLinkClick } = props
  const scrollMaskRef = useRef<HTMLDivElement>(null)
  const scrollContentRef = useRef<HTMLDivElement>(null)
  const [isClient, setIsClient] = useState(false)
  const [scrollPosition, setScrollPosition] = useState(0)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)
  const { countryPath } = useCountryPath()

  useEffect(() => {
    setIsClient(true)
  }, [])

  const buildCategoryHref = useCallback(
    (slug: string) => {
      if (!countryPath) {
        return `/categories/${slug}`
      }

      return `${countryPath}/categories/${slug}`
    },
    [countryPath],
  )

  const handleMobileLinkClick = useCallback(() => {
    if (onLinkClick) {
      onLinkClick()
    }
  }, [onLinkClick])

  const renderLink = (
    href: string,
    text: string,
    icon?: React.ReactNode,
    isButton = !isMobile,
    key?: string,
  ) => {
    const commonClasses = isMobile
      ? 'group flex items-center justify-between gap-2 border-b border-white/[0.06] px-4 py-3 text-white/80 hover:bg-white/[0.04] hover:text-white uppercase text-sm font-bold tracking-wide transition-colors'
      : 'relative text-white/70 hover:text-white hover:bg-transparent rounded-none whitespace-nowrap shrink-0 uppercase text-[13px] font-semibold tracking-wide after:absolute after:inset-x-3 after:bottom-1 after:h-[2px] after:origin-left after:scale-x-0 after:bg-[#fd5202] after:transition-transform after:duration-200 hover:after:scale-x-100'

    const content = icon ? (
      <span className="flex items-center">
        {icon}
        {text}
      </span>
    ) : (
      text
    )

    if (isButton && !isMobile) {
      return (
        <Button key={key} variant="ghost" asChild className={commonClasses}>
          <Link href={href} onClick={handleMobileLinkClick}>
            {content}
          </Link>
        </Button>
      )
    }

    return (
      <Link key={key} href={href} className={commonClasses} onClick={handleMobileLinkClick}>
        <span className="flex items-center gap-2">
          {icon}
          {text}
        </span>
        <ChevronRight className="h-4 w-4 shrink-0 text-white/25 transition-all group-hover:translate-x-0.5 group-hover:text-[#fd5202]" />
      </Link>
    )
  }

  const renderCategoryLinkNode = (category: BlogCategory, forMobile: boolean) =>
    renderLink(buildCategoryHref(category.slug), category.name, undefined, !forMobile, category.id)

  const orderedDynamicCategoriesData = useMemo(() => {
    const data: BlogCategory[] = []
    const processedCategoryIds = new Set<string>()

    for (const name of prioritizedCategoryNames) {
      const category = categories.find((cat) => cat.name === name)
      if (
        category &&
        !processedCategoryIds.has(category.id) &&
        !FILTERED_NAMES.has(category.name) &&
        category.name.toLowerCase() !== 'blockchain' &&
        category.slug !== 'blockchain'
      ) {
        data.push(category)
        processedCategoryIds.add(category.id)
      }
    }

    for (const category of categories) {
      if (
        !processedCategoryIds.has(category.id) &&
        !FILTERED_NAMES.has(category.name) &&
        category.name.toLowerCase() !== 'blockchain' &&
        category.slug !== 'blockchain'
      ) {
        data.push(category)
      }
    }

    return data
  }, [categories])

  const allItems = useMemo<CategoryItem[]>(() => {
    const homeHref = countryPath || '/'

    return [
      { id: 'home', href: homeHref, text: 'Home', type: 'static' },
      ...orderedDynamicCategoriesData.map((cat) => ({
        id: cat.id,
        href: buildCategoryHref(cat.slug),
        text: cat.name,
        type: 'category' as const,
      })),
      { id: 'podcasts', href: '/podcasts', text: 'Podcasts', type: 'static' },
      { id: 'videos', href: '/videos', text: 'Videos', type: 'static' },
      { id: 'blockchain', href: '/blockchain', text: 'Blockchain', type: 'static' },
    ]
  }, [orderedDynamicCategoriesData, buildCategoryHref, countryPath])

  const updateScrollState = useCallback(() => {
    const mask = scrollMaskRef.current
    const content = scrollContentRef.current

    if (!mask || !content) {
      setCanScrollLeft(false)
      setCanScrollRight(false)
      return
    }

    const maxScroll = Math.max(0, content.scrollWidth - mask.clientWidth)
    setCanScrollLeft(scrollPosition > 4)
    setCanScrollRight(scrollPosition < maxScroll - 4)
  }, [scrollPosition])

  const clampScrollPosition = useCallback((nextPosition: number) => {
    const mask = scrollMaskRef.current
    const content = scrollContentRef.current
    if (!mask || !content) {
      return 0
    }
    const maxScroll = Math.max(0, content.scrollWidth - mask.clientWidth)
    return Math.max(0, Math.min(nextPosition, maxScroll))
  }, [])

  const scrollBy = useCallback(
    (direction: 'left' | 'right') => {
      const mask = scrollMaskRef.current
      if (!mask) {
        return
      }
      const delta = Math.max(120, Math.round(mask.clientWidth * 0.6))
      const targetPosition = direction === 'left' ? scrollPosition - delta : scrollPosition + delta
      const clamped = clampScrollPosition(targetPosition)
      if (clamped !== scrollPosition) {
        setScrollPosition(clamped)
      }
    },
    [clampScrollPosition, scrollPosition],
  )

  useLayoutEffect(() => {
    if (isMobile || !isClient) return

    updateScrollState()

    const resizeObserver = new ResizeObserver(() => {
      setScrollPosition((prev) => clampScrollPosition(prev))
      updateScrollState()
    })

    const mask = scrollMaskRef.current
    const content = scrollContentRef.current

    if (mask) {
      resizeObserver.observe(mask)
    }
    if (content) {
      resizeObserver.observe(content)
    }

    return () => {
      resizeObserver.disconnect()
    }
  }, [clampScrollPosition, isClient, isMobile, updateScrollState])

  useEffect(() => {
    if (isMobile || !isClient) return
    setScrollPosition(0)
  }, [allItems, isClient, isMobile])

  useEffect(() => {
    updateScrollState()
  }, [scrollPosition, updateScrollState])

  if (isMobile) {
    const homeHref = countryPath || '/'
    const mobileDynamicCategoryLinks = orderedDynamicCategoriesData.map((cat) =>
      renderCategoryLinkNode(cat, true),
    )
    return (
      <>
        <div className="mb-3 flex items-center gap-2 px-4">
          <span className="h-3.5 w-1.5 bg-[#fd5202]" />
          <span className="font-display text-[11px] font-bold uppercase tracking-[0.22em] text-white/45">
            Browse
          </span>
        </div>

        {renderLink(homeHref, 'Home', undefined, false, 'mobile-home')}

        {orderedDynamicCategoriesData.length === 0 &&
          categories.length > 0 &&
          skeletonPlaceholderKeys.map((key) => (
            <Skeleton
              key={`mobile-cat-skeleton-loading-${key}`}
              className="mx-4 my-2 h-8 rounded-[3px] bg-white/10"
            />
          ))}
        {orderedDynamicCategoriesData.length === 0 &&
          categories.length === 0 &&
          skeletonPlaceholderKeys.map((key) => (
            <Skeleton
              key={`mobile-no-cat-skeleton-loading-${key}`}
              className="mx-4 my-2 h-8 rounded-[3px] bg-white/10"
            />
          ))}

        {mobileDynamicCategoryLinks}

        {renderLink('/podcasts', 'Podcasts', undefined, false, 'mobile-podcasts')}
        {renderLink('/videos', 'Videos', undefined, false, 'mobile-videos')}
        {renderLink('/blockchain', 'Blockchain', undefined, false, 'mobile-blockchain')}
      </>
    )
  }

  const skeletonLinks =
    orderedDynamicCategoriesData.length === 0 && categories.length === 0
      ? skeletonPlaceholderKeys.map((key) => (
          <Skeleton
            key={`desktop-no-cat-skeleton-loading-${key}`}
            className="h-9 w-20 rounded-md shrink-0"
          />
        ))
      : []

  if (!isClient) {
    return (
      <div className="flex items-center min-w-max">
        {allItems.map((item) => (
          <React.Fragment key={`ssr-${item.id}`}>
            {renderLink(item.href, item.text, undefined, true, item.id)}
          </React.Fragment>
        ))}
        {skeletonLinks}
      </div>
    )
  }

  return (
    <div className="relative w-full">
      <button
        type="button"
        onClick={() => scrollBy('left')}
        className={`hidden md:flex absolute left-0 top-1/2 z-20 h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-[#151257] shadow-md ring-1 ring-white/25 transition-opacity duration-200 hover:bg-[#100d45] ${
          canScrollLeft ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        aria-label="Scroll left"
      >
        <ChevronLeft className="h-4 w-4 text-white" />
      </button>
      <button
        type="button"
        onClick={() => scrollBy('right')}
        className={`hidden md:flex absolute right-0 top-1/2 z-20 h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-[#151257] shadow-md ring-1 ring-white/25 transition-opacity duration-200 hover:bg-[#100d45] ${
          canScrollRight ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        aria-label="Scroll right"
      >
        <ChevronRight className="h-4 w-4 text-white" />
      </button>

      <div
        className="pointer-events-none absolute left-0 top-0 z-10 hidden h-full w-20 bg-linear-to-r from-[#1a166b] from-50% to-transparent transition-opacity duration-200 md:block"
        style={{ opacity: canScrollLeft ? 1 : 0 }}
      />
      <div
        className="pointer-events-none absolute right-0 top-0 z-10 hidden h-full w-20 bg-linear-to-l from-[#1a166b] from-50% to-transparent transition-opacity duration-200 md:block"
        style={{ opacity: canScrollRight ? 1 : 0 }}
      />

      <div ref={scrollMaskRef} className="relative w-full overflow-hidden">
        <motion.div
          ref={scrollContentRef}
          className="flex items-center gap-0"
          animate={{ x: -scrollPosition }}
          transition={{ type: 'spring', stiffness: 320, damping: 40, mass: 0.8 }}
        >
          {allItems.map((item) => (
            <React.Fragment key={item.id}>
              {renderLink(item.href, item.text, undefined, true, item.id)}
            </React.Fragment>
          ))}
          {skeletonLinks.length > 0 && (
            <div className="flex items-center gap-0">{skeletonLinks}</div>
          )}
        </motion.div>
      </div>
    </div>
  )
}

export default CategoryLinks
