'use client'

import React, { useState } from 'react'
import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { Podcast } from '@/payload-types'
import { PodcastCard } from './PodcastCard'
import { PodcastFiltersSheet } from './PodcastFiltersSheet'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Grid3X3, List, Search, X } from 'lucide-react'

interface PodcastListProps {
  podcasts: Podcast[]
  title?: string
  showFilters?: boolean
  defaultView?: 'grid' | 'list'
  showSearch?: boolean
  className?: string
  allCategories?: { id: string; name: string }[]
  allPlaylists?: { id: string; name: string }[]
}

export const PodcastList: React.FC<PodcastListProps> = ({
  podcasts,
  title = 'Podcasts',
  showFilters = true,
  defaultView = 'grid',
  showSearch = true,
  className = '',
  allCategories = [],
  allPlaylists = [],
}) => {
  const router = useRouter()
  const searchParams = useSearchParams()
  const pathname = usePathname()

  const [viewMode, setViewMode] = useState<'grid' | 'list'>(defaultView)
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '')

  // Get current filter values from URL
  const searchTerm = searchParams.get('search') || ''
  const selectedCategory = searchParams.get('category') || 'all'
  const selectedSeries = searchParams.get('playlist') || 'all'
  const sortBy =
    (searchParams.get('sort') as 'newest' | 'oldest' | 'popularity' | 'duration') || 'newest'

  // Update URL when filters change
  const updateFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    if (value && value !== 'all') {
      params.set(key, value)
    } else {
      params.delete(key)
    }
    // Reset page to 1 when filtering
    params.delete('page')
    router.push(`${pathname}?${params.toString()}`)
  }

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    updateFilter('search', searchInput.trim())
  }

  const handleClearSearch = () => {
    setSearchInput('')
    updateFilter('search', '')
  }

  const clearFilters = () => {
    setSearchInput('')
    router.push(pathname)
  }

  const hasActiveFilters = Boolean(
    searchTerm || selectedCategory !== 'all' || selectedSeries !== 'all',
  )

  return (
    <div className={`bg-white min-h-screen ${className}`}>
      <div className="container mx-auto w-full px-4 py-6">
        {/* Header */}
        <div className="mb-8">
          {/* Mobile Layout */}
          <div className="lg:hidden">
            {/* Title and Switcher on same line */}
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-2xl font-bold text-[#fd5202]">{title}</h1>

              {/* View Mode Switcher */}
              <div className="flex items-center rounded-lg border border-slate-200 bg-white p-1 shadow-sm">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setViewMode('grid')}
                  className={`h-8 px-3 rounded-md transition-all duration-200 ${
                    viewMode === 'grid'
                      ? 'bg-[#fd5202] text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <Grid3X3 className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setViewMode('list')}
                  className={`h-8 px-3 rounded-md transition-all duration-200 ${
                    viewMode === 'list'
                      ? 'bg-[#fd5202] text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <List className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Search Bar below */}
            {showSearch && (
              <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                  <Input
                    type="text"
                    placeholder="Search podcasts..."
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    className="pl-10 pr-10 h-10 border-slate-200 focus:border-[#fd5202] focus:ring-[#fd5202]/20 rounded-lg"
                  />
                  {searchInput && (
                    <button
                      type="button"
                      onClick={handleClearSearch}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-[#fd5202] transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <Button
                  type="submit"
                  className="h-10 px-3 bg-[#fd5202] hover:bg-[#fd5202]/90 text-white rounded-lg"
                >
                  <Search className="w-4 h-4" />
                </Button>
              </form>
            )}
          </div>

          {/* Desktop Layout */}
          <div className="hidden lg:flex lg:items-center justify-between gap-6">
            <h1 className="text-3xl font-bold text-[#fd5202]">{title}</h1>

            <div className="flex items-center gap-4">
              {/* Search Bar */}
              {showSearch && (
                <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                    <Input
                      type="text"
                      placeholder="Search podcasts..."
                      value={searchInput}
                      onChange={(e) => setSearchInput(e.target.value)}
                      className="pl-10 pr-10 h-10 w-64 border-slate-200 focus:border-[#fd5202] focus:ring-[#fd5202]/20 rounded-lg"
                    />
                    {searchInput && (
                      <button
                        type="button"
                        onClick={handleClearSearch}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-[#fd5202] transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <Button
                    type="submit"
                    className="h-10 px-3 bg-[#fd5202] hover:bg-[#fd5202]/90 text-white rounded-lg"
                  >
                    <Search className="w-4 h-4" />
                  </Button>
                </form>
              )}

              {/* View Mode Switcher */}
              <div className="flex items-center rounded-lg border border-slate-200 bg-white p-1 shadow-sm">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setViewMode('grid')}
                  className={`h-8 px-3 rounded-md transition-all duration-200 ${
                    viewMode === 'grid'
                      ? 'bg-[#fd5202] text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <Grid3X3 className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setViewMode('list')}
                  className={`h-8 px-3 rounded-md transition-all duration-200 ${
                    viewMode === 'list'
                      ? 'bg-[#fd5202] text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <List className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Results */}
        <div
          className={
            viewMode === 'grid'
              ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4'
              : 'space-y-3'
          }
        >
          {podcasts.map((podcast) => (
            <PodcastCard
              key={podcast.id}
              podcast={podcast}
              variant={viewMode === 'list' ? 'compact' : 'default'}
            />
          ))}
        </div>

        {/* Empty State */}
        {podcasts.length === 0 && (
          <div className="text-center py-12">
            <p className="text-slate-500">No podcasts found</p>
            {hasActiveFilters && (
              <Button onClick={clearFilters} variant="outline" className="mt-4">
                Clear filters
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Floating Filter Button */}
      {showFilters && (
        <PodcastFiltersSheet
          categories={allCategories}
          series={allPlaylists}
          searchTerm={searchTerm}
          setSearchTerm={(term) => updateFilter('search', term)}
          selectedCategory={selectedCategory}
          setSelectedCategory={(cat) => updateFilter('category', cat)}
          selectedSeries={selectedSeries}
          setSelectedSeries={(series) => updateFilter('playlist', series)}
          sortBy={sortBy}
          setSortBy={(sort) => updateFilter('sort', sort)}
          clearFilters={clearFilters}
          hasActiveFilters={hasActiveFilters}
        />
      )}
    </div>
  )
}
