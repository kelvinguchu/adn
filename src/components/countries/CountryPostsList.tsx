'use client'

import React, { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, ListFilter, Search, X } from 'lucide-react'

import { NewsCard } from '@/components/news/NewsCard'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { BlogPost } from '@/payload-types'

interface CountryPostsListProps {
  countrySlug: string
  countryName: string
  initialPosts: BlogPost[]
  headingTitle?: string
  headingSubtitle?: string
  searchPlaceholder?: string
}

const POSTS_PER_PAGE = 20

type SortOption = '-createdAt' | 'createdAt' | 'name' | '-name'

const scrollToTop = () => {
  if (typeof globalThis !== 'undefined' && typeof globalThis.scrollTo === 'function') {
    globalThis.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

const collectSearchableFields = (post: BlogPost): string[] => {
  const fields: string[] = []

  const append = (value: unknown) => {
    if (typeof value === 'string' && value.trim().length > 0) {
      fields.push(value)
    }
  }

  append(post.name)
  append(post.slug)

  if (Array.isArray(post.categories)) {
    for (const category of post.categories) {
      if (!category) {
        continue
      }

      if (typeof category === 'string') {
        append(category)
        continue
      }

      if (typeof category === 'object') {
        append((category as { name?: string }).name)
      }
    }
  }

  return fields
}

const sortByFactory = (sortBy: SortOption) => {
  return (a: BlogPost, b: BlogPost) => {
    const getDate = (post: BlogPost) => new Date(post.createdAt ?? 0).getTime()
    const getName = (post: BlogPost) => (post.name ?? '').toLowerCase()

    switch (sortBy) {
      case 'createdAt':
        return getDate(a) - getDate(b)
      case '-createdAt':
        return getDate(b) - getDate(a)
      case 'name':
        return getName(a).localeCompare(getName(b))
      case '-name':
        return getName(b).localeCompare(getName(a))
      default:
        return 0
    }
  }
}

const filterPosts = (posts: BlogPost[], term: string) => {
  if (!term) {
    return posts
  }

  const normalizedTerm = term.trim().toLowerCase()

  return posts.filter((post) => {
    const candidateFields = collectSearchableFields(post)
    return candidateFields.some((field) => field.toLowerCase().includes(normalizedTerm))
  })
}

const CountryPostsList: React.FC<CountryPostsListProps> = ({
  countrySlug,
  countryName,
  initialPosts,
  headingTitle,
  searchPlaceholder,
}) => {
  const [searchInput, setSearchInput] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [sortBy, setSortBy] = useState<SortOption>('-createdAt')
  const [currentPage, setCurrentPage] = useState(1)

  useEffect(() => {
    setSearchInput('')
    setSearchTerm('')
    setSortBy('-createdAt')
    setCurrentPage(1)
  }, [countrySlug])

  const filteredPosts = useMemo(() => {
    return filterPosts(initialPosts, searchTerm)
  }, [initialPosts, searchTerm])

  const sortedPosts = useMemo(() => {
    const comparator = sortByFactory(sortBy)
    return [...filteredPosts].sort(comparator)
  }, [filteredPosts, sortBy])

  const totalPages = Math.max(1, Math.ceil(sortedPosts.length / POSTS_PER_PAGE))

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages)
    }
  }, [currentPage, totalPages])

  const paginatedPosts = useMemo(() => {
    const startIndex = (currentPage - 1) * POSTS_PER_PAGE
    return sortedPosts.slice(startIndex, startIndex + POSTS_PER_PAGE)
  }, [currentPage, sortedPosts])

  const handleSearchSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextTerm = searchInput.trim()
    setSearchTerm(nextTerm)
    setCurrentPage(1)
  }

  const handleClearSearch = () => {
    setSearchInput('')
    setSearchTerm('')
    setCurrentPage(1)
  }

  const handleSortChange = (value: SortOption) => {
    setSortBy(value)
    setCurrentPage(1)
  }

  const goToPreviousPage = () => {
    setCurrentPage((prev) => Math.max(1, prev - 1))
    scrollToTop()
  }

  const goToNextPage = () => {
    setCurrentPage((prev) => Math.min(totalPages, prev + 1))
    scrollToTop()
  }

  const title = headingTitle ?? `${countryName} News`
  const searchPlaceholderText =
    searchPlaceholder ?? `Search articles in ${countryName.toLowerCase()}…`

  return (
    <div>
      <section className="border-b border-gray-200 bg-white">
        <div className="container mx-auto flex flex-col gap-4 px-4 py-6 md:flex-row md:items-end md:justify-between md:gap-6 md:py-7">
          <div className="flex items-center gap-3">
            <span className="h-9 w-1.5 shrink-0 bg-[#fd5202]" />
            <div>
              <span className="block font-display text-[10px] font-bold uppercase tracking-[0.25em] text-[#fd5202]">
                {countryName} Edition
              </span>
              <h1 className="font-display text-2xl font-extrabold uppercase leading-none tracking-tight text-[#1a166b] sm:text-3xl">
                {title}
              </h1>
            </div>
          </div>

          <div className="flex w-full items-center gap-2 md:w-auto">
            <form onSubmit={handleSearchSubmit} className="min-w-0 flex-1 md:w-64 md:flex-none">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <Input
                  name="search"
                  type="text"
                  placeholder={searchPlaceholderText}
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  className="h-10 w-full rounded-[3px] border-gray-200 bg-white pl-9 pr-9 text-sm focus-visible:ring-1 focus-visible:ring-[#fd5202]"
                />
                {searchInput && (
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#fd5202]"
                    aria-label="Clear search"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            </form>
            <Select value={sortBy} onValueChange={(value: SortOption) => handleSortChange(value)}>
              <SelectTrigger className="h-10 w-[132px] shrink-0 rounded-[3px] border-gray-200 bg-white text-sm sm:w-40">
                <ListFilter className="mr-1.5 h-4 w-4 shrink-0 text-gray-400" />
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="-createdAt">Newest First</SelectItem>
                <SelectItem value="createdAt">Oldest First</SelectItem>
                <SelectItem value="name">Alphabetical (A-Z)</SelectItem>
                <SelectItem value="-name">Alphabetical (Z-A)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-6 sm:py-8 md:py-10">
        {paginatedPosts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 md:gap-8">
          {paginatedPosts.map((post) => (
            <NewsCard key={post.id} post={post} showCategories={false} />
          ))}
        </div>
      ) : (
        <div className="text-center py-6 sm:py-8 md:py-10">
          <p className="text-lg sm:text-xl text-gray-500">No articles found for this selection.</p>
          {searchTerm && (
            <p className="text-sm text-gray-400 mt-2">
              Try adjusting your search or sorting preferences.
            </p>
          )}
        </div>
      )}

      {totalPages > 1 && paginatedPosts.length > 0 && (
        <div className="mt-8 sm:mt-10 md:mt-12 flex justify-center items-center gap-2 sm:gap-4">
          <Button
            variant="outline"
            size="sm"
            onClick={goToPreviousPage}
            disabled={currentPage === 1}
            className="h-9 w-9 sm:h-10 sm:w-10 p-0 rounded-[3px] border-gray-200 hover:border-[#fd5202] hover:bg-white hover:text-[#fd5202]"
          >
            <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
          </Button>
          <span className="font-display text-xs font-bold uppercase tracking-wide text-[#1a166b]">
            Page {currentPage} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={goToNextPage}
            disabled={currentPage === totalPages}
            className="h-9 w-9 sm:h-10 sm:w-10 p-0 rounded-[3px] border-gray-200 hover:border-[#fd5202] hover:bg-white hover:text-[#fd5202]"
          >
            <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5" />
          </Button>
        </div>
      )}
      </div>
    </div>
  )
}

export default CountryPostsList
